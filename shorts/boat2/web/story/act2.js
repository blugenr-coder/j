// "Dad's New Boat" — act 2: lines 20-39 (thrown into the sea, the tarp, DANIEL, the deal, the thing under the water, the rope).
// Contract: export default (E) => ({ lines: [20, 39], shots, sub, events(H) })  (docs/ENGINE.md; the cut is docs/shotlist.md)
//  20 Mia screamed. She bit the guard who grabbed me.   21 I looked at Mom.   22 "I'm sorry," she said.
//  23 Two fishermen grabbed my arms and legs and swung me over the edge.   24 "One, two, three!"
//  25 My glasses flew off, and I hit the freezing black water.   26 I came up, coughing.
//  27 And right then, the wind ripped the tarp off Dad's new boat.   28 On the side, in fresh white paint, it said... DANIEL.
//  29 That's the deal in this town.   30 Give the sea your kid, and the town gives you a brand new boat.
//  31 The mayor didn't pick me.   32 My parents did. They sold me for a boat.   33 That's why Mom wouldn't look at me.
//  34 That's why the mayor didn't need the bowl.   35 Then something huge moved under my feet.   36 It was bigger than the whole dock.
//  37 And it was coming up.   38 Then a rope splashed down right next to me.
//  39 While everyone was watching me, Mia had climbed onto Dad's new boat.
//
// The lake grammar (docs/LAKE_STYLE.md): close / medium-close shots, low angles, near-face + far-face two-shots, linear push-ins,
// crash zooms only on story words, cuts on the user's words (never on seconds), warm practicals by the faces.
//
// WORLD CONTRACT (what this act reads from sets.js; every piece has a fallback so a frame never breaks):
//   spots (SET.spots[name] = [x, y, z] / Vector3, or a GLB empty of that name anywhere in the world):
//     DanielSpot, MayorSpot (the mayor's feet on the podium), EdgeSpot, SplashSpot, NewBoatMoor, RailSpotF, BowTip, SternTip
//   SET.deckY (pier deck height, 1.6)   SET.boat (bt2_boat_new root; else found through its NameF_* / BowTip nodes)
//   SET.tarp (bt2_boat_tarp root: morphs Billow / Peel / Fly, Tie_0..7)   SET.bowl (bt2_name_bowl)   SET.key (bt2_boat_key)
//   SET.photoWall (an Object3D on the harbour-office wall, +Z of it = out of the wall: the 5 frames of 30b go there)
//   G.bt_glasses, G.bt2_monster_body, G.bt2_monster_eye, G.bt_monster_shadow (used when sets.js loads them)
//   sets.reset() must put back what this act moves: tarp morphs / visibility, the name meshes, bowl and key transforms.
// Fallbacks built here (only when the piece is missing; act-2-only: they are invisible on every other line): a timber pier +
// pier head, Dad's boat with DANIEL on both sides, the tarp, the bowl, the key. Always built here (this act's own effects):
// the glasses, the splash, the throw rope, the contract, the photo wall prints, the underwater rig, the creature's eye/body/shadow.

export default function act2(E) {
  const { THREE, v3, PI, S, look, cam, CH, SET, wd, spr, pop, clamp, lerp, ease, seg, world, warm, CUR, tagIs, face2, G,
    place, canvasTex, std, planks, tex, TRACK, camera, LOOKS, bakePhoto, FRAMES, hash } = E;
  const DEG = 180 / PI, DY = SET.deckY ?? 1.6;
  let FORCE = false; // true while this act bakes its photographs at boot (CUR.i is 0 then)
  const ACT = () => FORCE || (CUR.i >= 20 && CUR.i <= 39);
  // act-2-only objects: three.js reads .visible every render; this getter hides them on every line outside 20-39
  const gate = (o, f = () => true) => { Object.defineProperty(o, 'visible', { get: () => ACT() && f(), set() {}, configurable: true }); return o; };

  // ======================================================================================= 0. the set's pieces, by name
  world.updateMatrixWorld(true);
  const NAMED = {}; world.traverse(o => { if (o.name && !NAMED[o.name]) NAMED[o.name] = o; });
  const byName = n => NAMED[n] || null;
  const rootOf = o => { while (o && o.parent && o.parent !== world) o = o.parent; return o; };
  const spot = (n, fb) => {
    const s = SET.spots && SET.spots[n]; if (s) return s.isVector3 ? s.clone() : v3(s[0], s[1], s[2]);
    const o = byName(n); return o ? o.getWorldPosition(v3(0, 0, 0)) : v3(fb[0], fb[1], fb[2]);
  };
  const HAVE_PIER = !!(SET.pier || SET.pierHead || G.bt2_pier_head || byName('MayorSpot') || byName('DanielSpot') || byName('EdgeSpot'));
  const FB = new THREE.Group(); FB.name = 'act2_fallbacks'; world.add(FB); gate(FB);
  const OWN = new THREE.Group(); OWN.name = 'act2_props'; world.add(OWN); gate(OWN);

  // ---------- layout (shotlist §0.1; the sets' empties win when they exist) ----------
  const LY = {
    dan: spot('DanielSpot', [2.2, DY, -40.8]), mayor: spot('MayorSpot', [0, DY + 0.9, -43.8]),
    edge: spot('EdgeSpot', [5, DY, -45]), splash: spot('SplashSpot', [5.5, 0, -48.2]), moor: spot('NewBoatMoor', [10.6, 0, -41.5]),
  };
  LY.splash.y = 0;
  const HEADY = { dan: 1.8, mia: 1.52, mom: 2.04, dad: 2.16, mayor: 2.22 }; // head centre above the feet (ENGINE.md)
  const hy = id => HEADY[id] ?? 2.0;
  const faceTo = (a, b) => face2(a, b) + PI; // ry that turns a character at a to look at b
  const A = p => [p.x, p.y, p.z];
  const headAt = (id, feet) => v3(feet.x, feet.y + hy(id), feet.z);
  // orbit spec around a target: arel = yaw relative to the subject's facing ry (0 = in front of the face, + = toward their left)
  const orb = (tgt, ry, arel, e, r, o = {}) => ({ L: A(tgt), a: ry * DEG + 180 + arel, e, r, ...o });
  // over-the-shoulder / near-far: the camera `back` behind the near head on the line to the far point, `side` to the right of
  // that line (side > 0: the near head sits screen-left, < 0: screen-right), `up` above it; it looks at a point `mix` of the
  // way from the far point back toward the near head (so both are in frame)
  const ots = (near, far, back = 1.0, side = 0.6, up = 0.1, { mix = 0.25, ...o } = {}) => {
    const d = far.clone().sub(near).setY(0).normalize(), r = v3(-d.z, 0, d.x);
    return { P: A(near.clone().addScaledVector(d, -back).addScaledVector(r, side).add(v3(0, up, 0))), L: A(far.clone().lerp(near, mix)), ...o };
  };
  // the fallback pier head: x -8..8, z -38..-45 (the edge row stands at z -44.6)
  const ZE = LY.edge.z;            // the south edge of the pier head
  const XE = LY.edge.x;

  // ======================================================================================= 1. fallback set pieces
  if (!HAVE_PIER) {
    const deckM = new THREE.MeshStandardMaterial({ map: planks(0x8a6a4a, 7), roughness: 0.8 }); deckM.map.wrapS = deckM.map.wrapT = THREE.RepeatWrapping;
    const pileM = std(0x5a4636, { roughness: 0.9 }), wetM = std(0x2c3a2a, { roughness: 0.35 }), beamM = std(0x6a5038, { roughness: 0.85 });
    const deck = (x0, x1, z0, z1) => {
      const w = x1 - x0, d = z1 - z0, g = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, Math.abs(d)), deckM.clone());
      g.material.map = deckM.map.clone(); g.material.map.repeat.set(w / 4, Math.abs(d) / 4); g.material.map.needsUpdate = true;
      g.position.set((x0 + x1) / 2, DY - 0.15, (z0 + z1) / 2); g.castShadow = g.receiveShadow = true; FB.add(g);
      for (const x of [x0 + 0.1, x1 - 0.1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, Math.abs(d)), beamM); k.position.set(x, DY + 0.1, (z0 + z1) / 2); k.castShadow = true; FB.add(k); }
    };
    deck(-4, 4, -6, -38); deck(-8, 8, -38, ZE);
    const kz = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 0.2), beamM); kz.position.set(0, DY + 0.1, ZE + 0.1); FB.add(kz);
    const pile = (x, z) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, DY + 3, 10), pileM); p.position.set(x, (DY - 3) / 2, z); p.castShadow = true; FB.add(p);
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.255, 0.8, 10), wetM); w.position.set(x, -0.2, z); FB.add(w);
    };
    for (let z = -8; z > -38; z -= 4) { pile(-3.8, z); pile(3.8, z); pile(0, z); }
    for (let x = -7.8; x <= 7.9; x += 3.9) { pile(x, ZE + 0.2); pile(x, -41.5); pile(x, -38.2); }
    // cross-bracing under the head (seen from the water in 23b, 26, 30a, 33)
    for (let x = -7.8; x < 7.8; x += 3.9) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 4.4), beamM); b.position.set(x + 1.95, DY - 0.9, ZE + 0.2); b.rotation.set(0, PI / 2, 0.45); FB.add(b); }
  }

  // ---------- Dad's new boat: the real one (bt2_boat_new) or a fallback hull ----------
  const nameMeshes = side => { const out = []; for (const L of 'DANIEL') { const o = byName(`Name${side}_${L}`); if (o) out.push(o); } return out; };
  let boatRoot = SET.boat || SET.boatNew || rootOf(byName('NameF_D') || byName('BowTip') || byName('RailSpotF'));
  let NAME = null, TARP = SET.tarp || rootOf(byName('Tie_0')) || null, fbBoat = false;
  const BOW = v3(0, 0, -1);
  if (boatRoot) {
    const bt = byName('BowTip'), st = byName('SternTip');
    if (bt && st) { BOW.copy(bt.getWorldPosition(v3(0, 0, 0)).sub(st.getWorldPosition(v3(0, 0, 0)))).setY(0).normalize(); }
  } else {
    fbBoat = true; boatRoot = buildBoat(); boatRoot.position.copy(LY.moor); FB.add(boatRoot);
  }
  // which side carries the readable name: the one facing open water (away from the pier head's centre line x = 0)
  const SIDE = v3(-BOW.z, 0, BOW.x); // starboard (right of the bow)
  const oc = v3(LY.moor.x, 0, LY.moor.z); if (SIDE.dot(oc.clone().sub(v3(0, 0, oc.z))) < 0) SIDE.negate();
  NAME = { meshes: [...nameMeshes('F'), ...nameMeshes('B')].concat(fbBoat ? boatRoot.userData.names : []) };
  const nameCentre = () => { // world centre of the open-water side's name (computed each use: the boat bobs)
    const bb = new THREE.Box3(); let n = 0;
    for (const m of NAME.meshes) { m.updateWorldMatrix(true, false); const c = new THREE.Box3().setFromObject(m).getCenter(v3(0, 0, 0)); if (c.clone().sub(boatRoot.getWorldPosition(v3(0, 0, 0))).dot(SIDE) > 0) { bb.expandByPoint(c); n++; } }
    return n ? bb.getCenter(v3(0, 0, 0)) : LY.moor.clone().addScaledVector(SIDE, 1.52).setY(0.78);
  };
  const BOATC = LY.moor.clone(); // the hull's mid-ship at the waterline
  const NC0 = nameCentre();      // the name at rest
  const railF = spot('RailSpotF', A(LY.moor.clone().addScaledVector(BOW, 3.1).setY(1.25)));
  if (!TARP) { TARP = buildTarp(boatRoot); FB.add(TARP); }
  if (!(SET.podium || G.bt2_podium || byName('MayorSpot'))) buildPodium(); // the mayor's stand (fallback)
  world.updateMatrixWorld(true);

  // ---------- the bowl, the key (sets' or ours) ----------
  const BOWL = SET.bowl || (G.bt2_name_bowl ? place('bt2_name_bowl', v3(0, 0, 0), 0, 1, null, { parent: OWN }) : buildBowl());
  const KEY = SET.key || (G.bt2_boat_key ? place('bt2_boat_key', v3(0, 0, 0), 0, 1, null, { parent: OWN }) : buildKey());

  // ======================================================================================= 2. this act's own props
  // the glasses (bt_glasses if sets.js loads it, else a code pair: thick black round frames)
  const GLASSES = G.bt_glasses ? place('bt_glasses', v3(0, 0, 0), 0, 0.95, null, { parent: OWN }) : (() => {
    const g = new THREE.Group(), m = std(0x111111, { roughness: 0.3 }), lm = new THREE.MeshStandardMaterial({ color: 0xcfe8ff, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.35 });
    for (const s of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.017, 8, 24), m); r.position.x = s * 0.105; g.add(r);
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.08, 20), lm); l.position.x = s * 0.105; g.add(l);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.22), m); arm.position.set(s * 0.19, 0.01, 0.1); g.add(arm);
    }
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.014, 0.014), m); br.position.y = 0.03; g.add(br); OWN.add(g); return g;
  })();
  GLASSES.visible = false;

  // splashes: a crown of droplets, a white column, a foam ring and mist; splash(group, dt, size) poses one at dt after impact
  const dropT = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(240,250,255,0.85)'); r.addColorStop(1, 'rgba(220,240,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const sheetT = canvasTex(128, 256, (g, w, h) => { // a ragged white sheet of water (the column)
    for (let k = 0; k < 60; k++) { const x = w / 2 + (hash(k, 1) - 0.5) * w * 0.7 * (1 - hash(k, 2) * 0.4), y = h * (0.15 + 0.85 * hash(k, 3)), r = 6 + 16 * hash(k, 4) * (y / h);
      const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(255,255,255,0.95)'); rg.addColorStop(1, 'rgba(230,245,255,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  });
  const ringT = canvasTex(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, w * 0.28, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.55, 'rgba(255,255,255,0.9)'); r.addColorStop(0.75, 'rgba(240,248,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w);
    g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 90; k++) { const a = hash(k, 7) * 2 * PI, d = w * (0.3 + 0.2 * hash(k, 8)); g.beginPath(); g.arc(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d, 3 + 7 * hash(k, 9), 0, 2 * PI); g.fill(); } });
  const mkSplash = (n) => {
    const g = new THREE.Group(), dm = new THREE.SpriteMaterial({ map: dropT, transparent: true, depthWrite: false, fog: true });
    g.userData.drops = []; for (let k = 0; k < n; k++) { const s = new THREE.Sprite(dm); g.add(s); g.userData.drops.push(s); }
    const col = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: sheetT, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true }));
    const col2 = col.clone(); col2.rotation.y = PI / 2; g.add(col, col2); g.userData.cols = [col, col2];
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringT, transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -3 }));
    ring.rotation.x = -PI / 2; ring.position.y = 0.05; g.add(ring); g.userData.ring = ring; g.userData.noRefl = true; E.tagged.push(g);
    OWN.add(g); g.visible = false; return g;
  };
  const SPL = mkSplash(70), SPL2 = mkSplash(26);
  function splash(g, pos, dt, size = 1) {
    if (dt < 0 || dt > 2.6) { g.visible = false; return; }
    g.visible = true; g.position.set(pos.x, 0, pos.z);
    g.userData.drops.forEach((s, k) => { // ballistic droplets: launched in a crown, falling back under gravity
      const a = hash(k, 11) * 2 * PI, v = (2.2 + 3.2 * hash(k, 12)) * size, up = (3.0 + 4.5 * hash(k, 13)) * size, t0 = hash(k, 14) * 0.12, tt = dt - t0;
      const y = up * tt - 4.9 * tt * tt; if (tt < 0 || y < -0.05) { s.visible = false; return; }
      s.visible = true; const sp = v * 0.32 * tt * (0.6 + 0.4 * hash(k, 15)); s.position.set(Math.cos(a) * (0.25 * size + sp), y, Math.sin(a) * (0.25 * size + sp));
      s.scale.setScalar((0.06 + 0.12 * hash(k, 16)) * size * (1 - 0.4 * clamp(tt)));
    });
    const h = size * 2.6 * Math.sin(PI * clamp(dt / 0.9)) * (dt < 0.9 ? 1 : 0); // the column rises and falls back in 0.9 s
    g.userData.cols.forEach(c => { c.visible = h > 0.05; c.scale.set(size * (0.9 + 0.5 * clamp(dt / 0.9)), Math.max(0.01, h), 1); c.position.y = h / 2; c.material.opacity = 1 - clamp((dt - 0.5) / 0.4); });
    const r = g.userData.ring; r.scale.setScalar(size * (0.8 + 2.6 * Math.sqrt(clamp(dt / 2.4)))); r.material.opacity = 0.9 * (1 - clamp(dt / 2.6));
  }

  // the throw rope (38-39): a sagging tube with a twisted-rope texture, rebuilt each frame
  const ropeT = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#b89a62'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,50,25,0.75)'; g.lineWidth = 7; for (let y = -w; y < h + w; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + w * 0.9); g.stroke(); } g.strokeStyle = 'rgba(255,240,200,0.35)'; g.lineWidth = 3; for (let y = -w + 8; y < h + w; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + w * 0.9); g.stroke(); } });
  ropeT.wrapS = ropeT.wrapT = THREE.RepeatWrapping;
  const ROPE = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ map: ropeT, roughness: 0.85 })); ROPE.castShadow = true; ROPE.visible = false; OWN.add(ROPE);
  function rope(pts, r = 0.035) {
    ROPE.geometry.dispose(); const c = new THREE.CatmullRomCurve3(pts); ROPE.geometry = new THREE.TubeGeometry(c, 48, r, 7, false);
    ropeT.repeat.set(1, c.getLength() * 4); ROPE.visible = true;
  }

  // the contract (32): Dad's paper, folded in two halves on a hinge
  const contractT = canvasTex(512, 720, (g, w, h) => {
    g.fillStyle = '#efe6cf'; g.fillRect(0, 0, w, h); for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(120,90,40,${0.03 * hash(k, 1)})`; g.fillRect(hash(k, 2) * w, hash(k, 3) * h, 2 + 30 * hash(k, 4), 1 + 3 * hash(k, 5)); }
    g.fillStyle = '#1c1712'; g.textAlign = 'center'; g.font = '900 54px Cap'; g.fillText('PICKING DAY', w / 2, 92); g.fillText('AGREEMENT', w / 2, 150);
    g.fillRect(60, 178, w - 120, 5); g.font = '800 40px Cap'; g.fillText('ONE (1) NEW BOAT', w / 2, 262);
    g.font = '700 30px Cap'; g.fillStyle = '#3a3026'; g.fillText('in exchange for our child', w / 2, 318);
    g.fillStyle = '#1c1712'; g.font = '900 46px Cap'; g.fillText('FOR:', w / 2 - 120, 410); g.font = '900 72px Cap'; g.fillText('DANIEL', w / 2 + 70, 416);
    g.strokeStyle = '#1c1712'; g.lineWidth = 3; g.beginPath(); g.moveTo(70, 560); g.lineTo(300, 560); g.stroke();
    g.lineWidth = 5; g.beginPath(); g.moveTo(80, 550); g.bezierCurveTo(120, 470, 150, 600, 180, 520); g.bezierCurveTo(200, 480, 230, 590, 280, 530); g.stroke(); // Dad's signature
    g.font = '700 24px Cap'; g.textAlign = 'left'; g.fillText('signed: father', 74, 594);
    g.strokeStyle = '#8a1f1a'; g.fillStyle = 'rgba(160,30,26,0.85)'; g.beginPath(); g.arc(400, 570, 62, 0, 2 * PI); g.fill(); g.fillStyle = '#efe6cf'; g.font = '900 22px Cap'; g.textAlign = 'center'; g.fillText('TOWN', 400, 562); g.fillText('SEAL', 400, 590);
  });
  const PAPER = new THREE.Group(); OWN.add(PAPER); PAPER.visible = false;
  const paperM = new THREE.MeshStandardMaterial({ map: contractT, roughness: 0.9, side: THREE.DoubleSide });
  const ptop = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.295), paperM.clone()), pbot = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.295), paperM.clone());
  ptop.material.map = contractT.clone(); ptop.material.map.repeat.set(1, 0.5); ptop.material.map.offset.set(0, 0.5); ptop.material.map.needsUpdate = true;
  pbot.material.map = contractT.clone(); pbot.material.map.repeat.set(1, 0.5); pbot.material.map.offset.set(0, 0); pbot.material.map.needsUpdate = true;
  const hinge = new THREE.Group(); ptop.position.y = 0.1475; hinge.add(ptop); pbot.position.y = -0.1475; PAPER.add(pbot, hinge); ptop.castShadow = pbot.castShadow = true;

  // the photo wall (30b): five sepia prints of the past Picking Days, each a father beside a new boat with his kid's name
  const KIDS = ['TOM', 'LILY', 'SAM', 'EMMA', 'ROSE'], YEARS = [1990, 1997, 2004, 2011, 2018];

  // the underwater rig (35b, 37): a bright rippling surface seen from below, light shafts, bubbles, a fog-coloured dome
  const UW = buildUnder();
  // Daniel's own bubble trail (25 under): rings with a glint, like the rig's
  const BUB = (() => { const bt = canvasTex(32, 32, (c, w) => { c.strokeStyle = 'rgba(230,255,255,0.95)'; c.lineWidth = 2.5; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 3, 0, 2 * PI); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(w * 0.3, w * 0.28, 4, 4); });
    const m = new THREE.SpriteMaterial({ map: bt, transparent: true, depthWrite: false, fog: true }); const a = []; for (let k = 0; k < 40; k++) { const b = new THREE.Sprite(m); b.visible = false; OWN.add(b); a.push(b); } return a; })();
  if (!LOOKS.under) LOOKS.under = { sky: 'night', fog: [0x0c4650, 0.5, 30], hemi: [0x86dce6, 0x04161a, 1.0], sun: [0xbfeeff, 1.5, v3(12, 60, 8)], exp: 1.12, night: false, water: 0x7a7080, amb: 'under',
    grade: 'saturate(1.18) contrast(1.14) brightness(1.02)', bloom: [0.6, 3.0, 0.7], waterLook: { deep: 0x0a2a34, shallow: 0x2a6a70, foam: 0xbfe0e8, glint: 0, fmin: 0.4, fmax: 0.9 } };
  // the creature, in pieces only (shotlist continuity): its body under Daniel (35b), its shadow (36), its eye (37)
  const BODY = G.bt2_monster_body ? place('bt2_monster_body', v3(0, -5, 0), 0, 1, null, { parent: OWN, shadow: false }) : buildBody();
  const SHADOW = buildShadow();
  const EYE = G.bt2_monster_eye ? place('bt2_monster_eye', v3(0, -6, 0), 0, 1, null, { parent: OWN, shadow: false }) : buildEye();
  const EYEP = { lt: byName('LidTop') || EYE.userData.lidT, lb: byName('LidBottom') || EYE.userData.lidB, pu: byName('Pupil') || EYE.userData.pupil };

  // a tracker the camera can follow (sub-shot trk: ['a2', ...]): moved by the shots onto the point the camera should hold
  const TRK = new THREE.Object3D(); OWN.add(TRK); TRACK.a2 = TRK;

  // ======================================================================================= 3. staging helpers
  const SEA = { danW: LY.splash.clone() };                      // where Daniel treads water after the throw
  SEA.danW2 = v3(LY.splash.x + 1.6, 0, LY.splash.z + 0.5);      // a little nearer the bow (27-30, 38): the hull behind him
  const WATERY = 0.5;                                           // Daniel's head centre above the water when he treads
  const inWater = (p, bob = 0) => v3(p.x, WATERY - hy('dan') + bob, p.z);
  const bob = t => 0.05 * Math.sin(t * 2.3) + 0.03 * Math.sin(t * 3.7 + 1);
  const Q = new THREE.Quaternion(), EU = new THREE.Euler(), MB = new THREE.Matrix4();
  const addRot = (ch, k, x, y = 0, z = 0) => { Q.setFromEuler(EU.set(x, y, z)); ch.P[k].quaternion.premultiply(Q); };
  // tread water: arms out at the surface sculling, legs pedalling under it (after S(): adds on top of the pose)
  const tread = (ch, t, k = 1) => {
    const s = Math.sin(t * 5.2), c = Math.sin(t * 5.2 + 1.3);
    addRot(ch, 'ArmL', 0.5 * k, 0.25 * s * k, -1.05 * k - 0.12 * s * k); addRot(ch, 'ArmR', 0.5 * k, -0.25 * s * k, 1.05 * k + 0.12 * s * k);
    addRot(ch, 'LegL', 0.35 * c * k + 0.2, 0, -0.08); addRot(ch, 'LegR', -0.35 * c * k + 0.2, 0, 0.08);
  };
  // orient a character's whole body: up = the direction of its head, fwd = where its face points (lying, carried, falling)
  const orient = (ch, up, fwd) => {
    const u = up.clone().normalize(), f = fwd.clone().sub(u.clone().multiplyScalar(fwd.dot(u))).normalize(), back = f.clone().negate(), right = f.clone().cross(u).normalize();
    MB.makeBasis(right, u, back); ch.g.quaternion.setFromRotationMatrix(MB);
  };
  const handOf = (id, side = 'R', d = 1.85) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.P[side === 'R' ? 'ArmR' : 'ArmL'].localToWorld(v3(0, -d, 0)); };
  const headOf = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.P.Head.localToWorld(v3(0, 0.6, 0)); };
  const fillFace = (p, k = 2.6) => { warm.position.copy(p); warm.intensity = k; }; // the warm bounce by a face (the lake's practical; distance left at the engine's 18)

  // the townsfolk. Front rows of the Picking Day crowd (facing the podium, -Z) and the row along the south edge (looking down)
  const ROWS = [];
  { const r = E.rng(20); let n = 0;
    for (let row = 0; row < 4; row++) for (let k = 0; k < 7; k++) {
      const x = -5.2 + k * 1.55 + (row % 2) * 0.7 + (r() - 0.5) * 0.4, z = -39.2 + row * 1.15 + (r() - 0.5) * 0.35;
      if (row === 0 && x > -3.6 && x < 3.6) continue; // the family and Daniel stand there
      ROWS.push({ id: 'c' + (n++ % 36), p: v3(x, DY, z), ry: (r() - 0.5) * 0.3 });
    }
  }
  const EDGE_ROW = [];
  { const r = E.rng(39); const xs = [-6.4, -5.3, -4.1, -3.0, -1.9, -0.7, 0.5, 1.6, 2.6, 6.1, 7.2]; xs.forEach((x, k) => EDGE_ROW.push({ id: 'c' + (24 + k), p: v3(x + (r() - 0.5) * 0.3, DY, ZE + 0.55 + (r() - 0.5) * 0.25), ry: (r() - 0.5) * 0.4 })); }
  const MOM_E = v3(XE - 1.5, DY, ZE + 1.0), DAD_E = v3(XE - 0.6, DY, ZE + 0.45); // Mom and Dad at the edge above Daniel (32-33, 39)
  // where the current sub-shot puts the camera at its start (push ignored): townsfolk standing on it are left out
  const camOf = () => { const sb = CUR.sub && CUR.sub.s; if (!sb) return null; const O = sb.fr ? FRAMES[sb.fr] : null, L = v3(...sb.L).add(O || v3(0, 0, 0));
    if (sb.a === undefined) return sb.P ? { P: v3(...sb.P).add(O || v3(0, 0, 0)), L } : null;
    const a = sb.a * PI / 180, e = sb.e * PI / 180; return { P: v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(sb.r).add(L), L }; };
  const inLens = (p, c) => { // standing on the camera, or in the near part of its line of sight to the subject
    const dx = c.L.x - c.P.x, dz = c.L.z - c.P.z, l2 = dx * dx + dz * dz || 1, u = ((p.x - c.P.x) * dx + (p.z - c.P.z) * dz) / l2;
    const d = Math.hypot(p.x - c.P.x - u * dx, p.z - c.P.z - u * dz);
    return (Math.hypot(p.x - c.P.x, p.z - c.P.z) < 1.4 || (u > 0 && u < 0.8 && d < 0.6)) && c.P.y < p.y + 2.8; };
  const crowd = (list, t, o = {}) => { const cp = camOf(); list.forEach((c, k) => {
    if (o.skip && o.skip(c, k)) return;
    if (cp && inLens(c.p, cp)) return; // a townsperson on the lens or blocking the subject is left out of this shot
    S(c.id, c.p, o.ry !== undefined ? o.ry : c.ry, { t, face: o.face ? o.face(k) : 'normal', lookAt: o.lookAt, lookW: 0.8, calm: o.calm, armsUp: o.armsUp ? o.armsUp(k) : 0, headX: o.headX || 0 });
  }); };
  // the family and the guard on the pier head, Picking Day (20-22)
  const MIA0 = v3(-0.4, DY, LY.dan.z + 0.4), MOM0 = v3(-1.4, DY, LY.dan.z + 0.4), DAD0 = v3(-2.8, DY, LY.dan.z + 0.4), GUARD0 = v3(LY.dan.x + 0.7, DY, LY.dan.z + 0.9);
  // 20b: the camera looks along BF (yaw 214), BR is screen-right; BC the middle of the three
  const BF = v3(-0.64, 0, -0.77), BR = v3(0.77, 0, -0.64), BC = LY.dan.clone().add(v3(0.6, 0, 0.3)); // yaw 40
  const FISH1_0 = v3(LY.dan.x + 2.5, DY, LY.dan.z - 1.6), FISH2_0 = v3(LY.dan.x + 3.4, DY, LY.dan.z - 0.8);
  // the throw: Daniel is held face-out over the edge, head to fish1 (west), feet to fish2 (east)
  const HOLD = v3(XE - 0.1, DY + 1.25, ZE - 0.35);              // his body centre over the edge
  const F1E = v3(XE - 1.0, DY, ZE + 0.35), F2E = v3(XE + 0.8, DY, ZE + 0.35);
  const swingZ = t => 0.42 * Math.sin(2 * PI * 0.9 * t);       // the pendulum (0.9 Hz) toward the sea and back
  // tarp morphs (real tarp) or the fallback's transform
  const morph = (o, name, v) => o.traverse(n => { if (n.morphTargetDictionary && n.morphTargetDictionary[name] !== undefined) { n.morphTargetInfluences[n.morphTargetDictionary[name]] = v; n.frustumCulled = false; } });
  function tarpState(k, t) { // k: 0 rest .. 1 gone; t: seconds (flutter)
    if (!TARP) return;
    if (TARP.userData.fb) { // the fallback: billows, peels up from the bow side, flies off up and to the west
      const b = seg(k, 0, 0.3), f = seg(k, 0.3, 1);
      TARP.position.copy(TARP.userData.home).add(v3(-6 * f * f, 0.2 * b + 7 * f * f + 0.6 * f, -1.5 * f));
      TARP.rotation.set(0.7 * f + 0.06 * b * Math.sin(t * 17), 0, -1.4 * f * f + 0.25 * f);
      TARP.scale.set(1, 1 + 0.25 * b * (0.6 + 0.4 * Math.sin(t * 13)) - 0.5 * f, 1);
      TARP.userData.vis = k < 0.999;
    } else {
      morph(TARP, 'Billow', clamp(k / 0.3) * (1 - seg(k, 0.6, 1))); morph(TARP, 'Peel', seg(k, 0.2, 0.6)); morph(TARP, 'Fly', seg(k, 0.5, 1));
      for (let j = 0; j < 8; j++) { const tie = byName('Tie_' + j); if (tie) tie.visible = k < 0.05 + j * 0.02; }
      TARP.visible = k < 0.999;
    }
  }
  const showName = on => NAME.meshes.forEach(m => m.visible = on);
  const drips = buildDrips(); // fresh paint running down under the letters (28b)
  FORCE = true; const WALL = buildPhotoWall(); FORCE = false; // (bakes 5 prints at boot)

  // ======================================================================================= 4. the shots
  const DAN = CH.dan;
  const FLY_GLASSES = false; // 25a: the fly-off glasses prop (off: Daniel keeps his glasses on in every shot)
  const shots = {
    // 20 "Mia screamed. She bit the guard who grabbed me."
    20: (u, t) => {
      look('day', LY.dan); tarpState(0, t); showName(false);
      const tBit = wd('bit'), tGrab = wd('grabbed'), sc = 0.3 * spr(t - wd('screamed'), 6, 0.45) * (1 - spr(t - 0.9, 3, 0.6));
      if (tagIs('scream')) {
        S('mia', MIA0, faceTo(MIA0, LY.dan), { t, face: 'f_c_scream', armsUp: sc, headX: -0.18 * spr(t - 0.1, 5), lookAt: headAt('dan', LY.dan) });
        S('mom', MOM0, faceTo(MOM0, MIA0) + 0.5, { t, face: 'sad', reach: 0.25, lookAt: headAt('mia', MIA0) });
        S('dan', LY.dan, faceTo(LY.dan, MIA0) + 0.4, { t, face: 'scared', lookAt: headAt('mia', MIA0), calm: true });
        crowd(ROWS, t, { face: k => k % 3 ? 'worried' : 'normal', lookAt: headAt('mia', MIA0) });
        fillFace(headAt('mia', MIA0).add(v3(1.1, 0.2, -1.0)), 2.2);
      } else { // the guard has Daniel by the arm, Mia sinks her teeth into the guard's other hand
        // laid out on the camera's axes (BF into the frame, BR screen-right): Daniel right, the guard behind in the middle, Mia front-left
        const pull = 0.25 * spr(t - tGrab + 0.3, 4, 0.5);
        const gp = BC.clone().addScaledVector(BF, 0.6).addScaledVector(BR, 0.05);
        const dp = BC.clone().addScaledVector(BR, 0.75).addScaledVector(BF, 0.05).lerp(gp, pull * 0.6), mp = BC.clone().addScaledVector(BR, -0.7).addScaledVector(BF, -0.25);
        const jerk = pop(t - tBit - 0.08, 7, 0.4), camP = BC.clone().addScaledVector(BF, -5);
        S('dan', dp, faceTo(dp, camP.clone().addScaledVector(BR, -1.5)), { t, face: 'scared', scared: 0.55, lookAt: headAt('mia', mp), headX: -0.1 });
        S('guard', gp, faceTo(gp, dp) - 0.55, { t, face: t > tBit + 0.08 ? 'f_c_angry_open' : 'normal', point: 1, reach: 0.25 * (1 - jerk), lookAt: headAt('mia', mp), headX: -0.15 * jerk });
        addRot(CH.guard, 'Torso', 0.18 * jerk, 0.2 * jerk, 0); addRot(CH.guard, 'ArmL', 0.9 - 0.5 * jerk, 0, -0.3);
        S('mia', mp, faceTo(mp, gp) + 0.5, { t, face: 'f_c_scream', reach: 0.5, headX: 0.45 * spr(t - tBit + 0.12, 7, 0.4), lookAt: handOf('guard', 'L') });
        addRot(CH.mia, 'Torso', -0.25 * spr(t - tBit + 0.12, 7, 0.4), 0, 0);
        crowd(ROWS, t, { face: k => k % 2 ? 'worried' : 'normal', lookAt: headAt('mia', mp) });
        fillFace(gp.clone().add(v3(-1.2, 2.2, -1.6)), 2.0);
      }
      cam();
    },
    // 21 "I looked at Mom."  near: Daniel's head (right third) turning to her; far: Mom, front row
    21: (u, t) => {
      look('day', LY.dan); tarpState(0, t); showName(false);
      const turn = spr(t - wd('looked') + 0.05, 4.5, 0.5);
      S('dan', LY.dan, faceTo(LY.dan, MOM0) + 0.55, { t, face: 'scared', lookAt: headAt('mom', MOM0), lookW: 0.25 + 0.75 * turn, calm: true });
      S('mom', MOM0, faceTo(MOM0, LY.dan), { t, face: 'sad', lookAt: headAt('dan', LY.dan), lookW: 0.9, calm: true });
      S('mia', MIA0.clone().add(v3(-0.5, 0, 0.6)), faceTo(MIA0, LY.dan), { t, face: 'scared', lookAt: headAt('dan', LY.dan) });
      S('dad', DAD0, faceTo(DAD0, LY.mayor) + 0.3, { t, face: 'normal', headX: 0.25 });
      crowd(ROWS, t, { face: k => k % 3 ? 'worried' : 'normal', lookAt: headAt('dan', LY.dan) });
      fillFace(headAt('mom', MOM0).add(v3(1.4, 0.3, -0.8)), 2.4);
      cam();
    },
    // 22 "I'm sorry," she said.   Mom close, low; tears on "sorry", eyes down on "said"
    22: (u, t) => {
      look('day', MOM0); tarpState(0, t); showName(false);
      S('mom', MOM0, faceTo(MOM0, LY.dan), { t, talk: 0.6, face: t > wd('sorry') ? 'f_c_cry' : 'sad', headX: 0.3 * spr(t - wd('said'), 4, 0.5), lookAt: headAt('dan', LY.dan), lookW: 1 - spr(t - wd('said'), 4, 0.5), calm: true });
      crowd(ROWS, t, { face: k => k % 3 ? 'worried' : 'normal', lookAt: headAt('mom', MOM0) });
      S('dad', DAD0, faceTo(DAD0, LY.mayor) + 0.3, { t, face: 'normal', headX: 0.3 });
      fillFace(headAt('mom', MOM0).add(v3(1.2, 0.1, -0.6)), 2.8);
      cam();
    },
    // 23 "Two fishermen grabbed my arms and legs and swung me over the edge."
    23: (u, t) => {
      look('day', LY.edge); tarpState(0, t); showName(false);
      const tg = wd('grabbed'), tl = wd('legs'), lift = spr(t - tl + 0.1, 4.2, 0.55);
      if (tagIs('grab')) { // seen from the crowd side, looking out to sea: they come at him from the edge, his face to us
        const D0 = D23, cp = D0.clone().add(v3(0.5, 0, 4.3));
        const f1 = D0.clone().add(v3(-1.9, 0, -1.2)).lerp(D0.clone().add(v3(-0.8, 0, -0.45)), spr(t - tg + 0.35, 4, 0.6));
        const f2 = D0.clone().add(v3(1.9, 0, -1.1)).lerp(D0.clone().add(v3(0.85, 0, -0.4)), spr(t - tg + 0.2, 4, 0.6));
        if (lift < 0.02) S('dan', D0, faceTo(D0, cp), { t, face: 'scared', scared: 0.6, kick: t, lookAt: headAt('fish1', f1), lookW: 0.6 });
        else { // lifted: tipped back to horizontal (head to fish1, west), face to us, legs kicking
          const c = D0.clone().add(v3(0.05, 0.25 + 1.0 * lift, -0.2));
          S('dan', c, 0, { t, face: 'scared', fall: 0.4, kick: t }); const up = v3(0, 1, 0).lerp(v3(-1, 0.2, 0), clamp(lift)); orient(DAN, up, v3(0.1, -0.15, 1));
          DAN.g.position.copy(c).addScaledVector(up.normalize(), -1.0);
        }
        S('fish1', f1, faceTo(f1, D0), { t, face: 'normal', reach: 0.55 * spr(t - tg, 6, 0.45), lookAt: headAt('dan', D0) });
        S('fish2', f2, faceTo(f2, D0), { t, face: 'normal', reach: 0.5 * spr(t - tg - 0.1, 6, 0.45), lookAt: headAt('dan', D0), lookW: 0.5 });
        S('guard', D0.clone().add(v3(2.6, 0, -1.6)), faceTo(D0.clone().add(v3(2.6, 0, -1.6)), D0), { t, face: 'normal', lookAt: headAt('dan', D0) });
        fillFace(headAt('dan', D0).add(v3(0.4, 0.2, 1.6)), 2.4);
      } else { // over the edge, swinging (from the water)
        heldOverEdge(t - CUR.sub.t0, t, 1);
        crowd(EDGE_ROW, t, { face: k => k % 2 ? 'worried' : 'f_c_shock', lookAt: HOLD, ry: undefined, skip: c => Math.abs(c.p.x - XE) < 1.6 });
      }
      cam();
    },
    // 24 "One, two, three!"   Daniel's POV swinging (fish1 counts), then CRASH on Daniel at "three"
    24: (u, t) => {
      look('day', LY.edge); tarpState(0, t); showName(false);
      const t3 = wd('three'), rel = spr(t - t3 - 0.45, 5, 0.6); // the release: the last ~0.2 s of the line
      // (pov: fish1 counts INTO the lens, which is where Daniel's eyes are in this shot)
      const swP = Math.sin(2 * PI * 0.9 * (t + 1.2)), f1c = F1E.clone().add(v3(-0.45 + 0.25 * swP, hy('fish1') - 0.3, 0.15 * swingZ(t + 1.2) - 2.2));
      heldOverEdge(t + 1.2, t, 1, tagIs('pov') ? 0 : rel, 1, tagIs('ecu') ? 0.5 : 0, tagIs('pov') ? f1c : null);
      crowd(EDGE_ROW, t, { face: k => k % 2 ? 'worried' : 'f_c_shock', lookAt: HOLD, skip: c => Math.abs(c.p.x - XE) < 1.6 });
      if (tagIs('pov')) {
        DAN.g.visible = false; cam(); // Daniel is the camera: from his head, up at fish1, swinging with him
        const sw = Math.sin(2 * PI * 0.9 * (t + 1.2)), hp = headOf('dan'), f = headOf('fish1');
        // FIX 24: the camera sat 0.75 from Daniel's head, under fish1's chest: his tan shirt filled the bottom 2/3 and hid his
        // counting face. Now from out over the water where Daniel's head swings, 1.6 in front of fish1 and only 0.45 under his
        // eyes (still a low angle): the chest drops out of the line, his face is a clean CU, the swing still sways the lens
        camera.position.copy(f).add(v3(-0.45 + 0.25 * sw, -0.3 + 0.08 * Math.abs(sw), -2.2 - 0.12 * sw));
        camera.lookAt(f.clone().add(v3(-0.05 + 0.1 * sw, -0.16, 0))); camera.rotateZ((3 * sw) * PI / 180);
        fillFace(f.clone().add(v3(0.3, -0.3, -1.2)), 2.6);
      } else {
        fillFace(headOf('dan').add(v3(0.4, -0.4, -1.2)), 2.4);
        cam();
      }
    },
    // 25 "My glasses flew off, and I hit the freezing black water."
    25: (u, t) => {
      look('day', LY.splash); tarpState(0, t); showName(false);
      const tf = wd('flew'), th = wd('hit') - 0.02;
      if (tagIs('fall')) {
        // the throw: an arc from the edge out over the water, tumbling from horizontal to feet-down (slow motion)
        const k = clamp((t + 0.25) / (th + 0.25)), P0 = HOLD.clone().add(v3(0.3, 0.9, -0.9)), P1 = v3(LY.splash.x, 1.0, LY.splash.z);
        const c = P0.clone().lerp(P1, k); c.y = lerp(P0.y, P1.y, k * k) + 0.6 * Math.sin(PI * k);
        const up = v3(-1, 0.25, 0).lerp(v3(0.1, 1, 0.15), ease(clamp(k * 1.3))).normalize();
        S('dan', c, 0, { t, face: t > tf ? 'f_c_terror' : 'scared', fall: 1, armsUp: 0.4 }); orient(DAN, up, v3(0, -0.35, -1));
        DAN.g.position.copy(c).addScaledVector(up, -1.0);
        const h = DAN.g.position.clone().addScaledVector(up, hy('dan')); TRK.position.copy(h);
        // FIX 25 / glasses rule: Daniel ALWAYS wears his glasses (the user's rule; they are drawn into every face now), so the
        // separate fly-off pair is not shown: it read as a second pair spinning off a boy who still had his on.
        // Set FLY_GLASSES = true to bring the prop back.
        if (FLY_GLASSES && t > tf) { // the glasses come off his face toward the lens, spinning
          const g = clamp((t - tf) / 0.9), from = h.clone().add(v3(0, -0.1, -0.3));
          GLASSES.visible = g < 1; GLASSES.position.copy(from).add(v3(0.55 * g, -1.2 * g * g + 0.5 * g, -1.6 * g));
          GLASSES.rotation.set(9 * g, 6 * g, 3 * g); GLASSES.scale.setScalar(G.bt_glasses ? 0.95 : 1);
        }
        fillFace(h.clone().add(v3(0.3, -0.6, -1.4)), 2.6);
      } else if (tagIs('splash')) { // the splash: he goes in feet first right next to the tarped boat (CRASH + FLASH on "hit")
        const dt = t - th;
        splash(SPL, LY.splash, dt, 1.0);
        if (dt < 0.35) { const y = lerp(1.0, -2.6, clamp(dt / 0.35)); S('dan', v3(LY.splash.x, y - 1.0, LY.splash.z), 0.3, { t, face: 'f_c_terror', armsUp: 0.7 }); }
      } else { // FIX 25 (sub 25c, on 'black'): "black water" was the splash shot left running after he was gone: ~1 s of a grey, flat
        // frame (bubbles over the dark backlit pier). Now UNDER the surface (the 35b/37 rig): he plunges down through his own
        // bubble trail, arms flung up, eyes wide behind his glasses; the bright rippled surface and light shafts above him,
        // the water falling off to near-black below. A cold key from above and a soft fill from the lens keep his face clear.
        const p = LY.splash, k = CUR.su, dt = t - th;
        look('under', p); UW.on(p, t); CUR.fill = 0.6;
        const y = -0.9 - 1.5 * (1 - Math.exp(-2.2 * (dt - 0.25))) - 0.35 * k;  // still sinking, slowing in the cold
        const c = v3(p.x, y - hy('dan'), p.z);
        S('dan', c, 0.3, { t, face: 'f_c_terror', armsUp: 0.85, kick: t * 0.6, headX: -0.15 }); addRot(DAN, 'Torso', -0.12, 0, 0);
        TRK.position.set(p.x, y + 0.05, p.z);
        // his own bubbles: a burst off the plunge, rising past his face
        BUB.forEach((b, j) => { const ph = (dt * (0.9 + 0.5 * hash(j, 21)) + hash(j, 22) * 0.6) % 1.2;
          b.visible = true; b.position.set(p.x + (hash(j, 23) - 0.5) * 1.1 + 0.08 * Math.sin(t * 4 + j), y - 0.9 + 2.6 * ph, p.z + (hash(j, 24) - 0.5) * 0.9 + 0.35);
          b.scale.setScalar(0.03 + 0.09 * hash(j, 25)); });
        warm.color.set(0xe6e0d2); fillFace(v3(p.x + 0.9, y + 1.6, p.z + 1.4), 2.6); // the cold light from the surface, in front of him
      }
      cam();
    },
    // 26 "I came up, coughing."   he bursts up into the frame, coughs three times; the pier's underside behind him
    26: (u, t) => {
      look('day', LY.splash); tarpState(0, t); showName(false);
      const tu = wd('up') - 0.08, tc = wd('coughing'), rise = spr(t - tu, 5, 0.42), p = SEA.danW;
      const cough = [0, 0.28, 0.55].reduce((a, d) => a + pop(t - tc - d, 9, 0.35) * (1 - spr(t - tc - d - 0.12, 7, 0.6)), 0);
      S('dan', inWater(p, -1.6 * (1 - rise) + bob(t)), 0.15, { t, face: t > tc + 0.6 ? 'f_c_worried' : 'f_c_terror', headX: 0.35 * cough, lookAt: 'cam', lookW: 0.35 });
      tread(DAN, t, rise); addRot(DAN, 'Torso', 0.2 * cough, 0, 0);
      splash(SPL2, p, t - tu - 0.05, 0.45);
      crowd(EDGE_ROW, t, { face: k => k % 2 ? 'worried' : 'normal', lookAt: headAt('dan', inWater(p)) });
      fillFace(headAt('dan', inWater(p)).add(v3(0.5, 0.3, -1.4)), 3.2);
      cam();
    },
    // 27 "And right then, the wind ripped the tarp off Dad's new boat."
    27: (u, t) => {
      look('day', tagIs('gust') ? LY.dan : BOATC); showName(false);
      const tr = wd('ripped'), tb = wd('boat'), k = clamp((t - tr + 0.1) / (tb - tr + 0.25));
      tarpState(tagIs('gust') ? 0 : k, t);
      if (tagIs('gust')) { // the crowd at the edge in a sudden gust: hands to hats, leaning into it
        const g = spr(t - 0.05, 4, 0.5);
        crowd(EDGE_ROW, t, { face: k2 => k2 % 3 ? 'worried' : 'f_c_shock', lookAt: v3(-20, 6, -60), armsUp: k2 => (k2 % 3 === 1 ? 0.45 * g : 0), headX: 0.12 * g });
        crowd(ROWS, t, { face: k2 => k2 % 2 ? 'worried' : 'normal', lookAt: v3(-20, 6, -60), armsUp: k2 => (k2 % 4 === 0 ? 0.4 * g : 0) });
        S('mom', MOM_E, faceTo(MOM_E, v3(-20, 0, -60)), { t, face: 'sad', armsUp: 0.25 * g, lookAt: v3(-10, 4, -60) });
        S('dad', DAD_E, faceTo(DAD_E, v3(-20, 0, -60)), { t, face: 'normal', lookAt: v3(-10, 4, -60) });
        for (const c of [...EDGE_ROW, ...ROWS]) addRot(CH[c.id], 'Torso', 0.06 * g * Math.sin(t * 9 + c.p.x), 0.1 * g, 0.05 * g);
        fillFace(v3(XE - 2.2, DY + 1.7, ZE - 2.2), 3.6);
      } else { // FIX 27: was an OTS behind his head in the water, straight into the sun: the backlit tarp was a black blob that
        // filled the frame and never read as a tarp coming off. Now a high 3/4 from the pier-head corner (sub 27b), the sun
        // from the right: the blue tarp billows, peels up and sails off to the right, and Dad's green hull comes out under it.
        // (Daniel still treads water by the bow: small, beyond the boat, as in 28a.)
        const p = SEA.danW2;
        S('dan', inWater(p, bob(t)), faceTo(p, BOATC), { t, face: 'f_c_worried', lookAt: BOATC.clone().setY(1.4) }); tread(DAN, t, 0.8);
        fillFace(BOATC.clone().add(v3(-3.2, 3.2, 2.5)), 3.0); // warm bounce on the camera side of the tarp and hull
      }
      cam();
    },
    // 28 "On the side, in fresh white paint, it said... DANIEL."
    28: (u, t) => {
      look('day', BOATC); tarpState(1, t); showName(true);
      if (tagIs('look')) {
        const p = SEA.danW2, up = spr(t - 0.15, 4, 0.5);
        S('dan', inWater(p, bob(t)), faceTo(p, BOATC) + 0.4, { t, face: 'f_c_worried', lookAt: NC0.clone().setY(2.2), lookW: 0.3 + 0.7 * up }); tread(DAN, t, 0.8);
        fillFace(headAt('dan', inWater(p)).add(v3(-1.2, 0.2, -0.6)), 2.6);
      }
      drips.update(tagIs('paint') ? CUR.st : 2 + CUR.st);
      cam();
    },
    // 29 "That's the deal in this town."   near: Dad (3/4 back); far: the mayor; the key changes hands on "deal"
    29: (u, t) => {
      look('day', LY.mayor); tarpState(1, t); showName(true);
      const td = wd('deal'), give = spr(t - td + 0.15, 4.5, 0.5);
      const mp = MP29, dp = DP29;
      S('mayor', mp, faceTo(mp, dp), { t, face: 'f_c_smug', point: 0.65 + 0.15 * give, lookAt: headAt('dad', dp) });
      S('dad', dp, faceTo(dp, mp) + 0.12, { t, face: 'normal', point: 0.35 + 0.35 * give, headX: 0.35, lookAt: handOf('mayor') });
      const hm = handOf('mayor'), hd = handOf('dad'); KEY.visible = true; KEY.position.copy(hm.lerp(hd, 0.5 + 0.5 * give)).add(v3(0, -0.05, 0)); KEY.rotation.set(0.3, t * 0.4, 0.9 + 0.3 * Math.sin(t * 6) * (1 - give)); TRK.position.copy(KEY.position);
      crowd(ROWS, t, { face: () => 'normal', lookAt: headAt('mayor', mp), skip: c => c.p.z < -40 });
      fillFace(headAt('mayor', mp).add(v3(0.4, -0.2, 1.4)), 1.8);
      cam();
    },
    // 30 "Give the sea your kid, and the town gives you a brand new boat."
    30: (u, t) => {
      if (tagIs('photos')) { look('day', WALL.focus); WALL.light(); cam(); return; }
      look('day', LY.splash); tarpState(1, t); showName(true);
      const p = SEA.danW;
      S('dan', inWater(p, bob(t)), 0.15, { t, face: 'f_c_worried', lookAt: 'cam', lookW: 0.2 }); tread(DAN, t, 0.8);
      crowd(EDGE_ROW, t, { face: () => 'normal', lookAt: headAt('dan', inWater(p)), calm: true });
      S('mom', MOM_E, faceTo(MOM_E, p), { t, face: 'sad', lookAt: headAt('dan', inWater(p)), calm: true });
      S('dad', DAD_E, faceTo(DAD_E, p), { t, face: 'normal', lookAt: headAt('dan', inWater(p)), calm: true });
      fillFace(headAt('dan', inWater(p)).add(v3(0.4, 0.2, -1.4)), 3.0);
      cam();
    },
    // 31 "The mayor didn't pick me."   on the podium, the full bowl under his arm, patting it
    31: (u, t) => {
      look('day', LY.mayor); tarpState(1, t); showName(true);
      const pat = Math.max(0, Math.sin((t - wd('pick')) * 11)) * seg(t, wd('didn\'t'), wd('me') + 0.3);
      S('mayor', LY.mayor, PI, { t, face: 'f_c_smug', hold: 0.7, lookAt: v3(LY.dan.x, DY + 1.8, LY.dan.z + 3) });
      addRot(CH.mayor, 'ArmR', -0.3 * pat, 0, 0);
      BOWL.visible = true; BOWL.position.copy(handOf('mayor', 'L', 1.6)).add(v3(0.25, -0.1, 0.12)); BOWL.rotation.set(0, 0.4, 0);
      crowd(ROWS, t, { face: () => 'normal', lookAt: headAt('mayor', LY.mayor), skip: c => c.p.z > -37 });
      fillFace(headAt('mayor', LY.mayor).add(v3(0.5, -0.4, 1.5)), 2.2);
      cam();
    },
    // 32 "My parents did. They sold me for a boat."
    32: (u, t) => {
      look('day', DAD_E); tarpState(1, t); showName(true);
      const tdid = wd('did'), fold = spr(t - tdid, 4, 0.55);
      const dh = headAt('dan', inWater(SEA.danW));
      const e32 = tagIs('edge'); // QA_STORY: on "parents" both faces read (Dad's arm lower, Mom's head up)
      S('dad', DAD_E, faceTo(DAD_E, SEA.danW), { t, face: 'normal', hold: e32 ? 0.2 : 0.55, headX: 0.45, lookAt: dh, lookW: 0.7, calm: true });
      S('mom', MOM_E, faceTo(MOM_E, SEA.danW) - 0.2, { t, face: 'sad', headX: e32 ? 0.08 : 0.35, lookAt: dh, lookW: 0.7, calm: true });
      crowd(EDGE_ROW, t, { face: () => 'normal', lookAt: dh, calm: true, skip: c => Math.abs(c.p.x - XE) < 2.6 });
      const hp = handOf('dad', 'R', 1.75);
      if (tagIs('paper')) { // the paper opens in the wind, held up in Dad's fingers: the deal in writing
        const op = spr(CUR.st - 0.05, 3.5, 0.5); PAPER.visible = true; PAPER.position.copy(PAPER_AT); PAPER.lookAt(PAPER_CAM);
        hinge.rotation.x = -(1 - op) * 2.6 + 0.04 * Math.sin(t * 7); PAPER.rotation.z += 0.03 * Math.sin(t * 3.1);
        DAD_FINGERS(t);
      } else { PAPER.visible = true; PAPER.position.copy(hp).add(v3(0, 0.05, 0)); PAPER.lookAt(hp.clone().add(v3(0, 0.2, -1))); hinge.rotation.x = -2.7 * fold - 0.15; }
      fillFace(headAt('dad', DAD_E).add(v3(0.2, -0.6, -1.6)), 3.4);
      cam();
    },
    // 33 "That's why Mom wouldn't look at me."   near: Daniel's wet face; far: Mom on the edge turning away on "look"
    33: (u, t) => {
      look('day', MOM_E); tarpState(1, t); showName(true);
      const tl = wd('look'), away = spr(t - tl + 0.05, 4.5, 0.5), p = SEA.danW;
      S('dan', inWater(p, bob(t)), faceTo(p, MOM_E), { t, face: 'f_c_worried', lookAt: headAt('mom', MOM_E) }); tread(DAN, t, 0.7);
      S('mom', MOM_E, faceTo(MOM_E, p) + 1.3 * away, { t, face: 'f_c_cry', headX: 0.3 + 0.2 * away, lookAt: headAt('dan', inWater(p)), lookW: 1 - away, reach: 0, point: 0 });
      addRot(CH.mom, 'ArmR', 1.9 * away, 0, -0.35 * away); // a hand to her mouth
      const D33 = DAD_E.clone().add(v3(1.5, 0, 0.35)); // Dad a step aside: nothing between Daniel and Mom
      S('dad', D33, faceTo(D33, p), { t, face: 'normal', headX: 0.4, calm: true });
      crowd(EDGE_ROW, t, { face: () => 'normal', lookAt: headAt('dan', inWater(p)), calm: true, skip: c => Math.abs(c.p.x - XE) < 2.6 });
      fillFace(headAt('mom', MOM_E).add(v3(0.0, -0.8, -1.6)), 2.6);
      cam();
    },
    // 34 "That's why the mayor didn't need the bowl."   he sets it down on the podium rail without looking, dusts his gloves
    34: (u, t) => {
      look('day', LY.mayor); tarpState(1, t); showName(true);
      const tn = wd('need'), down = spr(t - tn + 0.25, 4, 0.55), dust = seg(t, tn + 0.35, 2) * Math.sin((t - tn) * 18);
      S('mayor', LY.mayor, PI + 0.15, { t, face: 'f_c_smug', hold: 0.75 - 0.35 * down, lookAt: v3(LY.dan.x + 2, DY + 1.0, ZE - 3), lookW: 0.8 });
      if (down > 0.9) { addRot(CH.mayor, 'ArmL', 0.08 * dust, 0, 0); addRot(CH.mayor, 'ArmR', -0.08 * dust, 0, 0); }
      BOWL.visible = true; BOWL.position.copy(handOf('mayor', 'L', 1.6).add(v3(0.25, -0.1, 0.2)).lerp(BOWL_REST, clamp(down))); BOWL.rotation.set(0, 0.4, 0);
      crowd(ROWS, t, { face: () => 'normal', lookAt: headAt('mayor', LY.mayor), skip: c => c.p.z > -37 });
      fillFace(headAt('mayor', LY.mayor).add(v3(-0.4, -0.6, 1.6)), 2.2);
      cam();
    },
    // 35 "Then something huge moved under my feet."   the light falls; under the water the thing slides under his legs
    35: (u, t) => {
      tarpState(1, t); showName(true);
      const p = SEA.danW;
      if (tagIs('freeze')) {
        look('dusk', p);
        S('dan', inWater(p, 0.4 * bob(t)), 0.6, { t, face: 'f_c_worried', headX: 0.45 * spr(t - 0.1, 4, 0.5) }); tread(DAN, t, 0.5);
        fillFace(headAt('dan', inWater(p)).add(v3(-0.4, 0.3, -1.4)), 2.8);
      } else {
        look('under', p); UW.on(p, t);
        S('dan', inWater(p, 0.4 * bob(t)), 0.6, { t, face: 'f_c_terror', kick: t }); tread(DAN, t, 1.3);
        // the body: 40 u long, sliding from right to left under him, close enough to fill the frame
        const k = CUR.su; BODY.visible = true; BODY.position.set(p.x + lerp(14, -12, k), -6.2, p.z + 7.0); BODY.rotation.set(0, 0.12, 0.04 * Math.sin(t * 2)); undulate(BODY, t);
      }
      cam();
    },
    // 36 "It was bigger than the whole dock,"   FIX 36: was straight down onto 30+ heads, the T of the pier, the boat and a shadow
    // half out of frame: a jumbled pattern. Now a high 3/4 from out east (pitch ~60, the camera's up along -x): the pier head
    // runs UP the portrait frame, its edge row of townsfolk a line of heads, Daniel a blue dot in the water beside it, and the
    // creature's shadow slides up the frame next to it and under it, head first, clearly longer than the whole pier head.
    // Only the edge row, Mom and Dad stand there (the back rows were the jumble); the sea is lightened and its sky mirror cut.
    36: (u, t) => {
      look('dusk', LY.edge); tarpState(1, t); showName(true);
      const p = SEA.danW;
      S('dan', inWater(p, bob(t)), 0.5, { t, face: 'f_c_terror', headX: 0.4 }); tread(DAN, t, 1);
      crowd(EDGE_ROW, t, { face: () => 'f_c_shock', lookAt: headAt('dan', inWater(p)) });
      S('mom', MOM_E, faceTo(MOM_E, p), { t, face: 'f_c_cry' }); S('dad', DAD_E, faceTo(DAD_E, p), { t, face: 'shock' });
      SHADOW.visible = true; SHADOW.position.set(XE + lerp(5, -11, u), 0.07, ZE - 3.4); SHADOW.rotation.set(-PI / 2, 0, PI + 0.04);
      for (const w of E.WATERS) { const q = w.material.uniforms; q.uDeep.value.set(0x2c6a78); q.uShallow.value.set(0x5aa6a8); q.uFmin.value = 0.08; } // a lighter sea: the dark shape reads
      cam();
    },
    // 37 "and it was coming up."   the eye rises out of the dark; the lids open on "coming", the pupil narrows on "up"
    37: (u, t) => {
      const p = SEA.danW; look('under', p); UW.on(p, t, true);
      const tc = wd('coming'), tu = wd('up'), open = spr(t - tc + 0.05, 4, 0.5), nar = spr(t - tu, 5, 0.5);
      EYE.visible = true; EYE.position.set(p.x, lerp(-14, -9.6, ease(u)), p.z + 1); EYE.rotation.set(-0.12, 0, 0);
      TRK.position.copy(EYE.position).add(v3(0, 0.1, 1.6));
      if (EYEP.lt) EYEP.lt.rotation.x = (EYE.userData.lidT ? 1.65 : -1.25) * open; // (the fallback lid opens with +; a real bt2_monster_eye LidTop is guessed at -: re-check when it lands) if (EYEP.lb) EYEP.lb.rotation.x = 1.1 * open;
      if (EYEP.pu) EYEP.pu.scale.x = lerp(1, 0.32, nar);
      cam();
    },
    // 38 "Then a rope splashed down right next to me."
    38: (u, t) => {
      look('dusk', SEA.danW2); tarpState(1, t); showName(true);
      const p = SEA.danW2, ts = wd('splashed') - 0.05, tn = wd('next');
      if (tagIs('spin')) {
        S('dan', inWater(p, bob(t)), 0.75 - 1.5 * (1 - ease(clamp(t / 0.55))), { t, face: 'f_c_terror', look: 1 }); tread(DAN, t, 1.2); // spins round to face us (FIX 38: 1.5 rad in 0.55 s, was 2.4 in 0.7: his arm no longer crosses his face on the cut)
        fillFace(headAt('dan', inWater(p)).add(v3(-0.8, 0.2, -1.2)), 3.0);
      } else {
        // FIX 38: he reached for the rope with BOTH arms straight at the lens and the rope ran across his face: from 'next' on
        // two big arm boxes and the rope covered him. Now the rope lands at his RIGHT side (the boat side), he turns his head
        // to it and grabs it with his right hand only, out to the side (screen-left); his left arm keeps sculling; the camera
        // is in front of him, a little to his left, so face, hand and rope all read
        const ry = RY38, rt = v3(Math.cos(ry), 0, -Math.sin(ry)), fw = v3(-Math.sin(ry), 0, -Math.cos(ry));
        const end = p.clone().addScaledVector(rt, 0.95).addScaledVector(fw, 0.25), grab = spr(t - tn + 0.1, 5, 0.5), dt = t - ts;
        S('dan', inWater(p, bob(t)), ry, { t, face: 'f_c_terror', lookAt: end.clone().setY(0.35), lookW: 0.6 }); tread(DAN, t, 1);
        addRot(DAN, 'ArmR', 0.35 * grab, 0, 0.55 * grab); // the right arm swings on out to the side, to the rope (not across his face)
        const hand = handOf('dan', 'R'), top = railF.clone().add(v3(-0.3, 1.0, -0.2));
        const fall = clamp(dt / 0.25), tip = dt < 0 ? top.clone().lerp(end, 0.6).setY(top.y - 0.4) : end.clone().lerp(hand, grab).setY(lerp(lerp(2.5, 0.02, fall), hand.y, grab));
        rope([top, top.clone().lerp(tip, 0.4).add(v3(0, -0.6 * (1 - grab), 0)), top.clone().lerp(tip, 0.75).add(v3(0, -0.5 * (1 - grab), 0)), tip, tip.clone().add(v3(0.25, 0, 0.15))]);
        splash(SPL2, end, dt, 0.35);
        fillFace(headAt('dan', inWater(p)).add(v3(0.6, 0.3, -1.4)), 3.0);
      }
      cam();
    },
    // 39 "While everyone was watching me, Mia had climbed onto Dad's new boat."
    39: (u, t) => {
      look('dusk', tagIs('wall') ? LY.edge : railF); tarpState(1, t); showName(true);
      const p = SEA.danW2, dh = headAt('dan', inWater(p));
      if (tagIs('wall')) {
        crowd(EDGE_ROW, t, { face: k => (k % 4 === 1 ? 'worried' : 'f_c_shock'), lookAt: dh });
        S('mom', MOM_E, faceTo(MOM_E, p), { t, face: 'f_c_cry', lookAt: dh }); S('dad', DAD_E, faceTo(DAD_E, p), { t, face: 'shock', lookAt: dh });
        S('mayor', v3(XE - 2.2, DY, ZE + 1.7), faceTo(v3(XE - 2.2, 0, ZE), p), { t, face: 'normal', lookAt: dh });
        S('fish1', v3(XE + 1.9, DY, ZE + 0.5), faceTo(v3(XE + 1.9, 0, ZE), p), { t, face: 'normal', lookAt: dh });
        S('fish2', v3(XE - 4.2, DY, ZE + 0.6), faceTo(v3(XE - 4.2, 0, ZE), p), { t, face: 'normal', lookAt: dh });
        fillFace(v3(XE - 2.2, DY + 1.3, ZE - 1.6), 4.0);
      } else { // Mia at the bow rail, rope in both hands, hauling: she sneaked aboard while they all watched him
        const mp = railF.clone();
        S('mia', mp, faceTo(mp, p) - 0.25, { t, face: 'f_c_brave', reach: 0.75, headX: 0, lookAt: dh, lookW: 0.35 });
        addRot(CH.mia, 'Torso', -0.12, 0, 0);
        const hand = handOf('mia', 'R', 1.7), end = inWater(p).add(v3(0.2, hy('dan') + 0.1, 0.1));
        rope([hand, hand.clone().lerp(end, 0.3).add(v3(0, -0.25, 0)), hand.clone().lerp(end, 0.7).add(v3(0, -0.35, 0)), end]);
        S('dan', inWater(p, bob(t)), faceTo(p, mp), { t, face: 'f_c_worried', reach: 0.9, lookAt: headAt('mia', mp) });
        fillFace(headAt('mia', mp).add(v3(-0.6, -0.4, -1.4)), 3.0);
      }
      cam();
    },
  };

  // ---------- Daniel held over the edge by fish1 (head end) and fish2 (feet end); `rel` lifts him out (the throw) ----------
  function heldOverEdge(ts, t, k = 1, rel = 0, talk1 = 0, tilt = 0, f1look = null) { // tilt: head end raised (0.5 = ~35 deg) so a close face reads upright-ish
    const sz = swingZ(ts), c = HOLD.clone().add(v3(0, 0.15 * Math.abs(sz) + 1.4 * rel, sz - 1.2 * rel));
    const up = v3(-1, 0.12 + tilt, 0).normalize();
    S('dan', c, 0, { t, face: 'scared', fall: 0.35, kick: t * 1.3 }); orient(DAN, up, v3(0, -0.25, -1));
    DAN.g.position.copy(c).addScaledVector(up, -1.0);
    const lean = 0.18 * sz;
    S('fish1', F1E.clone().add(v3(0, 0, 0.15 * sz)), 0.08, { t, face: 'normal', hold: 1, talk: talk1, lookAt: f1look || headOf('dan') }); addRot(CH.fish1, 'Torso', -0.12 + lean, 0, 0);
    S('fish2', F2E.clone().add(v3(0, 0, 0.15 * sz)), -0.1, { t, face: 'normal', hold: 1, headX: 0.3 }); addRot(CH.fish2, 'Torso', -0.12 + lean, 0, 0);
    TRK.position.copy(DAN.g.position).addScaledVector(up, hy('dan'));
  }
  // 32b: the paper held in front of Dad's chest, the camera 0.9 u in front of it
  const PAPER_AT = v3(DAD_E.x + 0.15, DY + 1.55, DAD_E.z - 0.62), PAPER_CAM = PAPER_AT.clone().add(v3(-0.05, 0.1, -1.3));
  function DAD_FINGERS(t) { /* Dad's hands come up holding the paper's bottom corners (his arms point at it) */
    addRot(CH.dad, 'ArmR', 0.25, 0, 0); addRot(CH.dad, 'ArmL', 1.35, 0, 0.1);
  }
  const BOWL_REST = v3(LY.mayor.x - 0.25, LY.mayor.y + 0.95, LY.mayor.z + 0.7); // the podium rail in front of him

  // ======================================================================================= 5. the cut (sub-shots on words)
  const danH = headAt('dan', LY.dan), miaH = headAt('mia', MIA0), momH = headAt('mom', MOM0);
  const wH = (p, dy = 0) => v3(p.x, WATERY + dy, p.z);   // Daniel's head in the water
  const ryF = (a, b) => faceTo(a, b);
  const nc = NC0, ncOut = nc.clone().addScaledVector(SIDE, 1); // a point just off the name, open water side
  const sideA = Math.atan2(SIDE.x, SIDE.z) * DEG;              // engine yaw of the name side's outward normal
  const D23 = v3(XE - 1.3, DY, ZE + 2.2);
  const RY38 = 0.785; // 38b: Daniel's heading in the water: he faces the lens (SW, the low sun on him), the bow rail where the rope comes from is behind him
  const MP29 = v3(LY.mayor.x + 0.2, DY, LY.mayor.z + 1.15), DP29 = v3(MP29.x - 0.15, DY, MP29.z + 1.3); // 29: the mayor, down off the podium, and Dad
  const sub = {
    20: [
      { tag: 'scream', ...orb(miaH, ryF(MIA0, LY.dan), 12, -14, 2.2), fov: 36, crash: 0.3, crashAt: 'screamed' },          // CU Mia, low: CRASH on "screamed"
      { at: 'She', tag: 'bite', L: A(BC.clone().add(v3(0, 1.45, 0))), a: 40, e: -8, r: 4.2, fov: 42, push: 0.1 },  // MS: the guard has him, Mia bites
    ],
    21: [ // near: Daniel's head big in the right third, turning; far: Mom
      { ...ots(danH, momH, 1.5, 0.85, -0.05, { mix: 0.3 }), fov: 40, push: 0.1 },
    ],
    22: [{ ...orb(momH, ryF(MOM0, LY.dan), -15, -10, 2.6), fov: 38, push: 0.08 }],                                       // CU Mom, low
    23: [
      { tag: 'grab', P: A(D23.clone().add(v3(0.5, 1.0, 4.3))), L: A(D23.clone().add(v3(0, 1.3, -0.3))), fov: 44, push: 0.1 },  // MS, low, from the crowd: they grab him
      { at: 'swung', tag: 'swing', P: [XE - 0.2, 0.5, ZE - 4.6], L: A(HOLD.clone().add(v3(0, 0.3, 0))), fov: 44, push: 0.1, roll: [0, 2] }, // from the water, up
    ],
    24: [
      { tag: 'pov', L: A(HOLD), P: A(HOLD.clone().add(v3(0, 0, -1))), fov: 36 },                                              // Daniel's POV (set in the shot)
      { at: 'three', tag: 'ecu', ...orb(HOLD.clone().add(v3(-0.75, 0.3, 0)), 0, 5, -8, 2.4), trk: ['a2', [0, 0, 0], 0.7], fov: 36, crash: 0.3 }, // CRASH, ECU
    ],
    25: [
      { tag: 'fall', L: A(LY.splash), trk: ['a2', [0, 0, 0], 1], a: 175, e: -20, r: 2.6, fov: 40, push: 0.06, roll: [0, 3] }, // low, against the sky: the glasses
      { at: 'hit', tag: 'splash', L: [LY.splash.x, 0.9, LY.splash.z], a: 118, e: -3, r: 4.6, fov: 42, crash: 0.3 },     // water level: CRASH on "hit" (FIX 25: from the south-east, the sun behind the lens: the splash and the pier lit, not a black backlit pier over grey water)
      { at: 'black', tag: 'under', L: [LY.splash.x, -1.6, LY.splash.z], trk: ['a2', [0, -0.3, 0], 0.8], a: 0.3 * DEG + 180 + 15, e: 9, r: 2.5, fov: 40, push: 0.1, roll: [0, -2] }, // FIX 25: UNDER on 'black' (the splash keeps 'hit ... freezing'), a CU as he sinks
    ],
    26: [{ ...orb(wH(SEA.danW), 0.15, 10, -3, 2.2), fov: 38, push: 0.08 }],                                          // CU at the water, he surfaces
    27: [
      { tag: 'gust', L: [XE - 2.4, DY + 1.9, ZE + 0.6], a: 160, e: -8, r: 5.0, pan: 8, fov: 46, roll: [0, -2] },              // the crowd in the gust, low from the water
      { at: 'ripped', tag: 'rip', P: [BOATC.x - 8.1, 5.5, BOATC.z + 12.0], L: [BOATC.x + 1.0, 3.6, BOATC.z - 1.0], fov: 46, push: 0.06 }, // FIX 27: from the pier-head corner, high, the sun from the right: the blue tarp peels up and flies off to the right, the green hull comes out under it
    ],
    28: [
      { tag: 'look', ...orb(wH(SEA.danW2), ryF(SEA.danW2, BOATC) + 0.4, 30, -6, 3.2), fov: 42, push: 0.08 },                  // MCU: he looks up at the hull
      { at: 'fresh', tag: 'paint', L: A(nc.clone().add(v3(0, -0.42, 0)).addScaledVector(BOW, 0.5)), L1: A(nc.clone().add(v3(0, -0.28, 0)).addScaledVector(BOW, 0.5)), a: sideA, e: 2, r: 2.6, fov: 34 }, // ECU: wet paint
      { at: 'said', tag: 'name', L: A(nc.clone().addScaledVector(BOW, 1.2)), L1: A(nc), a: sideA - 25, e: 4, r: 12.5, fov: 40, push: 0.04, crash: 0.3, crashAt: 'DANIEL' }, // CRASH on the name
    ],
    29: [
      { tag: 'two', L: A(MP29.clone().lerp(DP29, 0.5).add(v3(0, 1.75, 0))), a: -72, e: -6, r: 4.4, fov: 44, push: 0.12 }, // near Dad + far mayor
      { at: 'deal', tag: 'key', L: A(v3(MP29.x - 0.05, DY + 1.2, MP29.z + 0.65)), trk: ['a2', [0, -0.13, 0], 1], a: -88, e: -8, r: 0.8, fov: 34, push: 0.1 }, // insert: the key into Dad's palm (QA_LOOK: closer, and aimed under it so the key sits above the caption band)
    ],
    30: [
      { tag: 'sea', ...orb(wH(SEA.danW), 0.15, -15, -4, 4.4), fov: 46, push: 0.08 },                                         // Daniel alone + his reflection, the faces above
      { at: 'town', tag: 'photos', fr: 'A2WALL', L: [-1.9, 2.25, 0], L1: [1.9, 2.25, 0], P: [-0.9, 2.15, 3.6], P1: [0.9, 2.15, 3.35], fov: 36, roll: [0, 1.5] }, // the photo wall
    ],
    31: [{ ...orb(headAt('mayor', LY.mayor).add(v3(0, -0.35, 0)), PI, 25, -14, 3.6), fov: 42, push: 0.08 }],               // MCU mayor, low
    32: [
      { tag: 'edge', P: [DAD_E.x - 1.7, DY + 1.55, DAD_E.z - 3.7], L: A(headAt('dad', DAD_E).lerp(headAt('mom', MOM_E), 0.5).add(v3(0, -0.3, 0))), fov: 44, push: 0.1 },  // up from the water: Dad AND Mom (QA_STORY: was aimed at Dad, Mom's face out of frame on "parents")
      { at: 'sold', tag: 'paper', P: A(PAPER_CAM), L: A(PAPER_AT), fov: 34, crash: 0.15 },                                      // ECU: the contract, CRASH
    ],
    33: [{ ...orb(headAt('mom', MOM_E).add(v3(0, -0.1, 0)), faceTo(MOM_E, SEA.danW), 50, -24, 3.3), fov: 40, push: 0.12 }], // QA_LOOK: was near-Daniel/far-Mom (Mom a small figure, Daniel out of frame); now LOW from the water up at Mom, she turns away on 'look'
    34: [{ ...orb(BOWL_REST.clone().add(v3(0, 1.15, 0)), PI + 0.15, -20, -12, 4.0), fov: 40, push: 0.12 }],                // the bowl set down, the mayor above
    35: [
      { tag: 'freeze', ...orb(wH(SEA.danW), 0.6, -10, -2, 2.2), fov: 38, push: 0.06 },                                        // CU, the light gone orange
      { at: 'moved', tag: 'under', P: [SEA.danW.x + 0.6, -2.2, SEA.danW.z - 6.0], L: [SEA.danW.x, -2.7, SEA.danW.z + 2.0], fov: 50, push: 0.08 }, // under: his legs above, the body sliding past below
    ],
    36: [{ P: [XE + 17.5, 34, ZE - 3.6], L: [XE - 3.5, 0, ZE - 1.8], fov: 54, push: -0.08 }], // FIX 36: high 3/4 from the east, the pier head runs up the frame, the shadow slides up beside and under it, longer than it                                     // TEST
    37: [{ P: [SEA.danW.x + 0.4, -9.0, SEA.danW.z + 9.0], L: [SEA.danW.x, -10, SEA.danW.z + 2], trk: ['a2', [0, 0, 0], 1], fov: 38, push: 0.15, crash: 0.35, crashAt: 'up' }], // the eye, CRASH on "up"
    38: [
      { tag: 'spin', ...orb(wH(SEA.danW2), 0.4, 20, -3, 2.2), fov: 38, push: 0.08 },                                         // CU, panic
      { at: 'splashed', tag: 'rope', ...orb(wH(SEA.danW2, -0.1).add(v3(Math.cos(RY38) * 0.4, 0.05, -Math.sin(RY38) * 0.4)), RY38, 12, -2, 3.5), fov: 44, crash: 0.25 }, // FIX 38: the rope lands at his right side, he grabs it out to the side
    ],
    39: [
      { tag: 'wall', P: [XE - 2.2, 0.55, ZE - 4.4], L: [XE - 2.2, DY + 1.95, ZE + 0.6], fov: 46, push: 0.08, roll: [0, 1.5] },  // the wall of faces looking down
      { at: 'Mia', tag: 'mia', L: A(headAt('mia', railF).add(v3(0, -0.2, 0))), a: Math.atan2(SEA.danW2.x - railF.x, SEA.danW2.z - railF.z) * DEG - 10, e: -6, r: 3.0, fov: 42, crash: 0.25, push: 0.04 }, // Mia at the bow rail, from the water off the bow
    ],
  };

  // ======================================================================================= 6. sound beats (on words, sources on screen)
  function events(H) {
    H.push(H.W(20, 'screamed'), 'gasp', { g: 0.4 }); H.push(H.W(20, 'bit') + 0.08, 'hit', { g: 0.3 });
    for (const d of [0.1, 0.42, 0.8, 1.15]) H.push(H.sub(23, 0) + 0.44 + d, 'step', { s: 'wood', g: 0.5 });
    for (let k = 0; k < 4; k++) H.push(H.sub(23, 1) + 0.1 + k / 1.8, 'swish', { g: 0.35 });                       // each swing, bodies on screen
    for (let k = 0; k < 3; k++) H.push(H.sub(24, 0) + 0.25 + k / 1.8, 'swish', { g: 0.3 });
    H.push(H.at(24, 0.93), 'whoosh', { g: 0.6 });                                                                // the release (24b, on screen)
    H.push(H.W(25, 'flew'), 'whoosh', { g: 0.35 });                                                              // the glasses (25a)
    H.push(H.W(25, 'hit'), 'splash', { g: 1.0 }); H.push(H.W(25, 'hit'), 'sting');                               // FLASH 5
    H.push(H.W(26, 'up'), 'splash_s', { g: 0.7 }); H.push(H.W(26, 'coughing'), 'gasp', { g: 0.5 });
    H.push(H.sub(27, 0), 'gust', { g: 0.8, dur: 2.6 });                                                          // (port from boat audio.py)
    H.push(H.W(27, 'ripped'), 'tarp_rip', { g: 0.9 }); H.push(H.W(27, 'ripped') - 0.2, 'tarp_flap', { g: 0.6 }); H.push(H.W(27, 'tarp'), 'whoosh', { g: 0.5 });
    H.push(H.W(28, 'daniel') - 0.12, 'zoom'); H.push(H.W(28, 'daniel'), 'sting');                                // FLASH 6
    H.push(H.sub(28, 2), 'drone', { g: 0.5, dur: 3.4 });
    H.push(H.W(29, 'deal'), 'chime', { g: 0.2 });                                                                // the key jingle (on screen)
    H.push(H.sub(32, 1) + 0.05, 'swish', { g: 0.3 }); H.push(H.W(32, 'sold'), 'sting');                          // the paper, FLASH 7
    H.push(H.W(34, 'need') + 0.12, 'knock_glass', { g: 0.4 });                                                   // the bowl on the rail
    H.push(H.sub(35, 1), 'rumble', { g: 0.8 }); H.push(H.sub(35, 1), 'drone', { g: 0.6, dur: 4.2 }); H.push(H.sub(35, 1) + 0.1, 'bubbles', { g: 0.5 });
    H.push(H.sub(36, 0) + 0.25, 'gasp', { g: 0.45 }); H.push(H.sub(36, 0), 'rumble', { g: 0.6 });
    H.push(H.sub(37, 0), 'bubbles', { g: 0.5 }); H.push(H.sub(37, 0) + 0.1, 'growl', { g: 0.7 }); H.push(H.W(37, 'up'), 'sting');  // FLASH 8
    H.push(H.W(38, 'splashed'), 'rope_slap', { g: 0.7 }); H.push(H.W(38, 'splashed'), 'splash_s', { g: 0.5 }); H.push(H.W(38, 'next'), 'rope_grab', { g: 0.6 });
    H.push(H.sub(39, 1), 'boat_creak', { g: 0.5 }); H.push(H.sub(39, 1) + 0.3, 'rope_creak', { g: 0.5 });
  }

  // ======================================================================================= 7. builders (fallbacks + own props)
  function buildBoat() { // a wooden sloop, LOA 9, beam 3, bow -Z: planked green hull, cream sheer strake, cabin, mast, furled sail
    const g = new THREE.Group(); g.userData.names = [];
    const LOA = 9, B = 1.5, N = 28, M = 10, pos = [], idx = [], uv = [];
    const half = z => { const s = z / (LOA / 2); return B * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, -s), 2.2)), 0.6) * (s > 0 ? 1 - 0.18 * s * s : 1); };
    const sheer = z => 1.05 + 0.45 * Math.pow(Math.max(0, -z / (LOA / 2)), 2) + 0.1 * Math.pow(Math.max(0, z / (LOA / 2)), 2);
    for (let i = 0; i <= N; i++) { const z = LOA / 2 - LOA * i / N; for (let j = 0; j <= M; j++) { const a = j / M, y = lerp(-0.55, sheer(z), a), hw = half(z) * Math.pow(Math.sin(PI / 2 * (0.25 + 0.75 * a)), 0.7); pos.push(hw, y, z); uv.push(i / N, a); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const hullT = canvasTex(1024, 256, (c, w, h) => { // planks: deep green, cream sheer strake, oxblood boot-top, dark antifouling
      c.fillStyle = '#1f4a3a'; c.fillRect(0, 0, w, h); for (let k = 0; k < 9; k++) { c.fillStyle = `rgba(0,0,0,${0.12 + 0.06 * hash(k, 3)})`; c.fillRect(0, h * k / 9, w, 2); c.fillStyle = `rgba(255,255,255,${0.04 * hash(k, 5)})`; c.fillRect(0, h * k / 9 + 3, w, h / 9 - 6); }
      c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h * 0.1); c.fillStyle = '#5a3a24'; c.fillRect(0, h * 0.1, w, 5);
      c.fillStyle = '#6a2420'; c.fillRect(0, h * 0.62, w, h * 0.06); c.fillStyle = '#20262a'; c.fillRect(0, h * 0.68, w, h * 0.32);
    });
    for (const sgn of [1, -1]) {
      const geo = new THREE.BufferGeometry(), p2 = pos.slice(); for (let k = 0; k < p2.length; k += 3) p2[k] *= sgn;
      geo.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv.map((x, k) => (k % 2 ? 1 - x : x)), 2));
      geo.setIndex(sgn > 0 ? idx : idx.map((x, k) => idx[k - (k % 3) + [0, 2, 1][k % 3]])); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: hullT, roughness: 0.35, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; g.add(m);
      // DANIEL, fresh white brushed capitals on this side, mid-hull
      const nameT = canvasTex(1024, 192, (c, w, h) => {
        c.clearRect(0, 0, w, h); c.fillStyle = '#f6f3ea'; c.font = '900 150px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DANIEL', w / 2, h * 0.47);
        c.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 260; k++) { c.fillStyle = `rgba(0,0,0,${0.25 * hash(k, 21)})`; c.fillRect(hash(k, 22) * w, hash(k, 23) * h, 30 + 60 * hash(k, 24), 2); }
        c.globalCompositeOperation = 'source-over'; c.fillStyle = '#f6f3ea'; for (let k = 0; k < 12; k++) { const x = w * (0.17 + 0.66 * hash(k, 31)); c.fillRect(x, h * 0.82, 5, h * (0.06 + 0.12 * hash(k, 32))); c.beginPath(); c.arc(x + 2.5, h * (0.88 + 0.12 * hash(k, 32)), 4, 0, 2 * PI); c.fill(); }
      });
      const nm = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.75), new THREE.MeshStandardMaterial({ map: nameT, transparent: true, roughness: 0.2, polygonOffset: true, polygonOffsetFactor: -2 }));
      nm.position.set(sgn * (half(0) + 0.02), 0.74, 0); nm.rotation.y = sgn * PI / 2; g.add(nm); g.userData.names.push(nm);
    }
    const deck = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); for (let i = 0; i <= N; i++) { const z = LOA / 2 - LOA * i / N; s[i ? 'lineTo' : 'moveTo'](half(z) * 0.97, z); } for (let i = N; i >= 0; i--) { const z = LOA / 2 - LOA * i / N; s.lineTo(-half(z) * 0.97, z); } return s; })()),
      new THREE.MeshStandardMaterial({ map: planks(0xb89060, 3), roughness: 0.7 }));
    deck.rotation.x = PI / 2; deck.position.y = 1.0; deck.receiveShadow = true; g.add(deck);
    const rail = std(0x6a3a20, { roughness: 0.4 }), brass = std(0xc8a050, { metalness: 0.7, roughness: 0.3 });
    for (const sgn of [1, -1]) for (let i = 0; i < N; i++) { const z0 = LOA / 2 - LOA * i / N, z1 = z0 - LOA / N, a = v3(sgn * half(z0), sheer(z0) + 0.05, z0), b = v3(sgn * half(z1), sheer(z1) + 0.05, z1);
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, a.distanceTo(b) + 0.02), rail); r.position.copy(a).lerp(b, 0.5); r.lookAt(b); g.add(r); }
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.95, 2.2), std(0xefe6cf, { roughness: 0.5 })); cab.position.set(0, 1.45, 0.6); cab.castShadow = true; g.add(cab);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.1, 2.35), rail); roof.position.set(0, 1.97, 0.6); g.add(roof);
    for (const sgn of [1, -1]) for (const z of [0.1, 1.1]) { const pt = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 8, 18), brass); pt.position.set(sgn * 1.01, 1.5, z); pt.rotation.y = PI / 2; g.add(pt); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), std(0x2a3640, { name: 'Window', roughness: 0.1 })); gl.material.name = 'Window'; gl.position.set(sgn * 1.015, 1.5, z); gl.rotation.y = sgn * PI / 2; g.add(gl); }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 8.2, 10), std(0xc89a62, { roughness: 0.45 })); mast.position.set(0, 5.1, -0.9); mast.castShadow = true; g.add(mast);
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.2, 8), mast.material); boom.rotation.x = PI / 2; boom.position.set(0, 2.55, 1.1); g.add(boom);
    const sail = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 4.0, 10), std(0xefe6cf, { roughness: 0.9 })); sail.rotation.x = PI / 2; sail.position.set(0, 2.78, 1.1); sail.castShadow = true; g.add(sail);
    for (let k = 0; k < 5; k++) { const tie = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 6, 14), std(0x8a6a40)); tie.position.set(0, 2.72, 1.1 - 1.6 + k * 0.8); g.add(tie); }
    for (const z of [-1.6, 0.6, 2.6]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.55, 12), std(0xf4f4f0)); f.position.set(-half(z) - 0.12, 0.55, z); g.add(f); }
    g.userData.half = half; g.userData.sheer = sheer; g.userData.LOA = LOA; return g;
  }
  function buildTarp(boat) { // a faded navy canvas tent over the hull (only when sets.js has none): rests, billows, peels, flies
    const bb = new THREE.Box3().setFromObject(boat), c = bb.getCenter(v3(0, 0, 0)), sz = bb.getSize(v3(0, 0, 0));
    const tT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3d5a80'; g.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(${hash(k, 1) > 0.5 ? '255,255,255' : '0,0,20'},${0.05 + 0.06 * hash(k, 2)})`; g.fillRect(0, hash(k, 3) * h, w, 3 + 18 * hash(k, 4)); } for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(246,243,234,0.5)'; g.beginPath(); g.ellipse(w * (0.3 + 0.4 * hash(k, 6)), h * (0.55 + 0.2 * hash(k, 7)), 10 + 14 * hash(k, 8), 4, 0, 0, 2 * PI); g.fill(); } g.fillStyle = '#c8a050'; for (let x = 16; x < w; x += 42) { g.beginPath(); g.arc(x, 10, 5, 0, 2 * PI); g.fill(); } });
    tT.wrapS = tT.wrapT = THREE.RepeatWrapping; tT.repeat.set(3, 1);
    const alongZ = sz.z >= sz.x, L = (alongZ ? sz.z : sz.x) + 0.3, W = (alongZ ? sz.x : sz.z) + 0.35, Ht = Math.min(sz.y, 3.0);
    const geo = new THREE.CylinderGeometry(1, 1, L, 28, 8, true, PI / 2, PI); // a half tube, axis = local y, arch toward local -z
    const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const y = p.getY(k), e = Math.pow(Math.abs(y) / (L / 2), 4); p.setX(k, p.getX(k) * (1 - 0.4 * e) + 0.03 * Math.sin(y * 3.1 + p.getZ(k) * 5)); p.setZ(k, p.getZ(k) * (1 - 0.25 * e) * (1 + 0.04 * Math.sin(y * 4.3 + 1))); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tT, roughness: 0.95, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true;
    m.rotation.x = PI / 2; m.scale.set(W / 2, 1, Ht); // the tube lies along +Z, the arch up
    const g = new THREE.Group(); g.add(m); g.position.set(c.x, 0.15, c.z); if (!alongZ) g.rotation.y = PI / 2;
    g.userData.home = g.position.clone(); g.userData.fb = true; g.userData.vis = true; gate(g, () => g.userData.vis);
    return g;
  }
  function buildPodium() { // two fish crates and a plank top, a dark green cloth, a brass rail (only when sets.js has none)
    const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ map: planks(0x9a7a52, 5), roughness: 0.8 }), cloth = std(0x1f4a2e, { roughness: 0.95 }), brass = std(0xc8a050, { metalness: 0.7, roughness: 0.3 });
    const b = (sz, ps, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(...sz), m); o.position.set(...ps); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    b([1.6, 0.42, 1.0], [0, 0.21, 0], wood); b([1.5, 0.4, 0.95], [0.02, 0.62, 0.01], wood); b([1.7, 0.08, 1.1], [0, 0.86, 0], wood);
    b([1.72, 0.7, 0.04], [0, 0.5, 0.56], cloth); b([1.2, 0.05, 0.05], [0, 1.85, 0.62], brass);
    for (const x of [-0.58, 0.58]) b([0.05, 1.0, 0.05], [x, 1.35, 0.62], brass);
    g.position.set(LY.mayor.x, DY, LY.mayor.z); FB.add(g);
  }
  function buildBowl() { // a glass fishbowl full of folded name slips (only when sets.js has none)
    const g = new THREE.Group(); const pts = []; for (let k = 0; k <= 16; k++) { const a = -PI / 2 + PI * 0.82 * k / 16; pts.push(new THREE.Vector2(0.5 * Math.cos(a) + (k > 14 ? 0.04 : 0), 0.42 + 0.42 * Math.sin(a))); }
    const glass = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshStandardMaterial({ color: 0xdff4ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
    g.add(glass); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.03, 8, 32), new THREE.MeshStandardMaterial({ color: 0xeefaff, roughness: 0.05, transparent: true, opacity: 0.6 })); rim.rotation.x = PI / 2; rim.position.y = 0.775; g.add(rim);
    const sm = [0xf4eedf, 0xe8dcc4, 0xfaf6ea].map(c => std(c, { roughness: 0.9 }));
    for (let k = 0; k < 70; k++) { const a = hash(k, 1) * 2 * PI, r = 0.4 * Math.sqrt(hash(k, 2)), y = 0.08 + 0.5 * hash(k, 3); if (r > 0.5 * Math.cos(Math.asin(clamp((y - 0.42) / 0.42, -1, 1))) - 0.06) continue; const s = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.012, 0.07), sm[k % 3]); s.position.set(Math.cos(a) * r, y, Math.sin(a) * r); s.rotation.set(hash(k, 4) * 3, hash(k, 5) * 3, hash(k, 6) * 3); g.add(s); }
    OWN.add(g); g.visible = false; return g;
  }
  function buildKey() { // a brass key on a cork float tag
    const g = new THREE.Group(), br = std(0xc8a050, { metalness: 0.8, roughness: 0.25 });
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 16), br); g.add(bow);
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.12, 0.01), br); sh.position.y = -0.09; g.add(sh);
    for (const y of [-0.13, -0.11]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.01), br); b.position.set(0.018, y, 0); g.add(b); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 14), br); ring.position.y = 0.06; g.add(ring);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 12), std(0xc89060, { roughness: 0.95 })); cork.position.set(0, 0.15, 0); g.add(cork);
    g.scale.setScalar(1.3); OWN.add(g); g.visible = false; return g;
  }
  function buildPhotoWall() { // the harbour office's front wall: weathered boards, five framed sepia prints, an empty sixth hook
    FRAMES.A2WALL = FRAMES.A2WALL || v3(380, 0, 40);
    const O = FRAMES.A2WALL, g = new THREE.Group(); g.position.copy(O); world.add(g); gate(g);
    const wallM = new THREE.MeshStandardMaterial({ map: planks(0x7a6a58, 11), roughness: 0.85 }); wallM.map.wrapS = wallM.map.wrapT = THREE.RepeatWrapping; wallM.map.repeat.set(2, 1);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(9, 5, 0.2), wallM); wall.position.set(0, 2.5, -0.1); wall.receiveShadow = true; g.add(wall);
    const trim = std(0xe8e0cc, { roughness: 0.6 }); for (const y of [0.2, 4.6]) { const t = new THREE.Mesh(new THREE.BoxGeometry(9, 0.16, 0.12), trim); t.position.set(0, y, 0.05); g.add(t); }
    const xs = [-2.9, -1.45, 0, 1.45, 2.9], ys = [2.45, 2.1, 2.5, 2.15, 2.4];
    // the prints: each a different father on the same pier beside a new boat with his child's name on the hull
    const prints = KIDS.map((n, k) => {
      const dad = 'c' + [4, 9, 14, 20, 27][k], cap = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#1f4a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f6f3ea'; c.font = '900 74px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, w / 2, h / 2 + 4); });
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.75), new THREE.MeshStandardMaterial({ map: cap, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -4 }));
      const nc0 = NC0.clone().addScaledVector(SIDE, 0.04), wasName = NAME.meshes.map(m => m.visible);
      const tex2 = bakePhoto(() => {
        plate.position.copy(nc0); plate.lookAt(nc0.clone().add(SIDE)); world.add(plate); NAME.meshes.forEach(m => m.visible = false); tarpState(1, 0);
        const fp = BOATC.clone().addScaledVector(SIDE, 0.3).addScaledVector(BOW, -1.6 + k * 0.4).setY(1.02);
        S(dad, fp, Math.atan2(-SIDE.x, -SIDE.z) + PI + (hash(k, 3) - 0.5) * 0.5, { t: k, face: k % 2 ? 'happy' : 'normal', hold: k === 2 ? 0.5 : 0 });
      }, NC0.clone().addScaledVector(SIDE, 9.5).addScaledVector(BOW, 1.2 - k * 0.3).setY(1.7 + 0.2 * k), NC0.clone().addScaledVector(BOW, 0.2).setY(1.55), { look: 'day', fov: 40, w: 520, h: 640 });
      world.remove(plate); NAME.meshes.forEach((m, j) => m.visible = wasName[j]); if (TARP.userData.fb) TARP.userData.vis = true;
      return tex2;
    });
    const frameM = std(0x2a1a10, { roughness: 0.5 }), mat = std(0xf2ead6, { roughness: 0.9 });
    prints.forEach((tx, k) => {
      const f = new THREE.Group(); f.position.set(xs[k], ys[k], 0.02); f.rotation.z = (hash(k, 9) - 0.5) * 0.08; g.add(f);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.42, 0.08), frameM); f.add(fr);
      const mt = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.28), mat); mt.position.z = 0.042; f.add(mt);
      const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.06), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 })); ph.position.z = 0.046; f.add(ph);
      const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.11), new THREE.MeshStandardMaterial({ roughness: 0.8, map: canvasTex(256, 40, (c, w, h) => { c.fillStyle = '#e8dcbc'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a1e12'; c.font = '800 26px Cap'; c.textAlign = 'center'; c.fillText(`${YEARS[k]} · ${KIDS[k]}`, w / 2, 29); }) }));
      lbl.position.set(0, -0.86, 0.02); f.add(lbl);
      const nail = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), std(0x444444, { metalness: 0.6 })); nail.position.set(0, 0.86, 0.02); f.add(nail);
    });
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 12, PI), std(0x333333, { metalness: 0.6 })); hook.position.set(4.25, 3.3, 0.05); hook.rotation.z = PI; g.add(hook); // the empty sixth hook
    const ghost = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.42), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.12 })); ghost.position.set(4.25, 2.45, 0.005); g.add(ghost); // a clean patch where a frame will go
    allCharsReset();
    return { focus: O.clone().add(v3(0, 2, 2)), light: () => fillFace(O.clone().add(v3(0.5, 3.6, 3.2)), 3.2) };
  }
  function allCharsReset() { E.allChars.forEach(E.resetChar); }
  function buildDrips() { // three fresh drips that run down from the bottoms of the letters, glossy white
    const m = new THREE.MeshStandardMaterial({ color: 0xf6f3ea, roughness: 0.12 }), list = [];
    for (let k = 0; k < 4; k++) { const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 1, 4, 8), m); OWN.add(d); list.push(d); }
    // under the open-water side's letters (D, N, E, L) when the real name meshes exist, else spaced under the name centre
    const side = NAME.meshes.filter(m => { m.updateWorldMatrix(true, false); return new THREE.Box3().setFromObject(m).getCenter(v3(0, 0, 0)).sub(boatRoot.getWorldPosition(v3(0, 0, 0))).dot(SIDE) > 0; });
    const pick = side.length >= 6 ? [0, 2, 4, 5].map(k => side[k]) : null, bb = new THREE.Box3(), tmp = v3(0, 0, 0);
    if (pick) return { show() { list.forEach(d => d.visible = false); }, update() {} }; // the real NameF/B letters carry modelled drips
    return { show(on) { list.forEach(d => d.visible = on); if (on) this.update(3); }, update(t) {
      const c = NC0, along = BOW.clone(); list.forEach((d, k) => {
        const len = clamp(0.05 + 0.1 * (t + k * 0.7) * (0.6 + 0.6 * hash(k, 1)), 0.05, 0.32);
        d.visible = true; d.scale.set(1, len, 1);
        if (pick) { pick[k].updateWorldMatrix(true, false); bb.setFromObject(pick[k]); bb.getCenter(tmp);
          const half = 0.5 * (Math.abs(SIDE.x) * (bb.max.x - bb.min.x) + Math.abs(SIDE.z) * (bb.max.z - bb.min.z)); // to the letter's outer face
          d.position.copy(tmp).addScaledVector(SIDE, half).addScaledVector(along, (hash(k, 2) - 0.5) * 0.12); d.position.y = bb.min.y + 0.03 - len / 2;
        } else d.position.copy(c).addScaledVector(along, -1.3 + k * 0.85 + 0.2 * hash(k, 2)).addScaledVector(SIDE, 0.035).add(v3(0, -0.31 - len / 2, 0));
      });
    } };
  }
  function buildUnder() {
    const g = new THREE.Group(); OWN.add(g); let on = false;
    gate(g, () => on);
    const ripT = canvasTex(512, 512, (c, w, h) => { // caustic net seen through the surface from below
      c.fillStyle = '#5fc8cf'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(235,255,255,0.85)';
      for (let k = 0; k < 140; k++) { c.lineWidth = 2 + 5 * hash(k, 1); c.beginPath(); const x = hash(k, 2) * w, y = hash(k, 3) * h, r = 20 + 50 * hash(k, 4); c.ellipse(x, y, r, r * (0.5 + 0.5 * hash(k, 5)), hash(k, 6) * PI, 0, 2 * PI); c.stroke(); }
    });
    ripT.wrapS = ripT.wrapT = THREE.RepeatWrapping; ripT.repeat.set(6, 6);
    const surf = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshBasicMaterial({ map: ripT, color: 0xbff4f8, fog: true })); surf.rotation.x = PI / 2; surf.position.y = -0.02; g.add(surf);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 16), new THREE.MeshBasicMaterial({ color: 0x0c4650, side: THREE.BackSide, fog: false, depthWrite: false })); dome.renderOrder = -0.5; g.add(dome);
    const shT = canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(220,255,255,0.55)'); gr.addColorStop(1, 'rgba(220,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const gx = c.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = gx; c.fillRect(0, 0, w, h); });
    const shafts = []; for (let k = 0; k < 9; k++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.2 + hash(k, 1) * 1.5, 14), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: true })); g.add(s); shafts.push(s); }
    const bT = canvasTex(32, 32, (c, w) => { c.strokeStyle = 'rgba(230,255,255,0.9)'; c.lineWidth = 2.5; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 3, 0, 2 * PI); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(w * 0.3, w * 0.28, 4, 4); });
    const bm = new THREE.SpriteMaterial({ map: bT, transparent: true, depthWrite: false, fog: true }), bubs = []; for (let k = 0; k < 60; k++) { const b = new THREE.Sprite(bm); g.add(b); bubs.push(b); }
    return { on(p, t, deep = false) {
      on = true; g.position.set(0, 0, 0); dome.position.set(p.x, -4, p.z); surf.position.set(p.x, -0.02, p.z); ripT.offset.set(t * 0.03, t * 0.02);
      // (deep: the shafts stay behind the subject, faint, so none crosses the lens)
      shafts.forEach((s, k) => { s.position.set(p.x + (hash(k, 3) - 0.5) * 16, -7, p.z + (hash(k, 4) - 0.5) * 14 - (deep ? 9 : 0)); s.rotation.set(0.25 * (hash(k, 5) - 0.5), hash(k, 6) * PI, 0.18 + 0.05 * Math.sin(t * 0.7 + k)); s.material.opacity = (0.5 + 0.3 * Math.sin(t * 1.3 + k * 2)) * (deep ? 0.35 : 1); });
      bubs.forEach((b, k) => { const per = 2.5 + 2 * hash(k, 7), ph = ((t + hash(k, 8) * per) % per) / per, x = (hash(k, 9) - 0.5) * (deep ? 6 : 3), z = (hash(k, 10) - 0.5) * (deep ? 6 : 3);
        b.position.set(p.x + x + 0.15 * Math.sin(t * 3 + k), lerp(deep ? -12 : -3.5, -0.1, ph), p.z + z + (deep ? 3 : 0)); b.scale.setScalar(0.04 + 0.1 * hash(k, 11)); });
    } , reset() { on = false; } };
  }
  function undulate(o, t) { for (let k = 0; k < 10; k++) { const s = o.getObjectByName ? o.getObjectByName('Seg_' + k) : null; if (s) s.rotation.y = 0.12 * Math.sin(t * 1.6 - k * 0.7); } if (o.userData.und) o.userData.und(t); }
  function buildBody() { // the creature's underwater silhouette: a 40 u serpentine body with a spined ridge and fins (seen through fog)
    const g = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ color: 0x16262a, roughness: 0.35 }), belly = std(0x2a3a36, { roughness: 0.5 });
    const pts = []; for (let k = 0; k <= 20; k++) pts.push(v3(-20 + 2 * k, 0, 0));
    const curve = new THREE.CatmullRomCurve3(pts); const geo = new THREE.TubeGeometry(curve, 120, 1, 16, false);
    const base = geo.attributes.position.array.slice();
    const prof = x => { const s = (x + 20) / 40; return 2.6 * Math.pow(Math.sin(PI * Math.min(1, s * 1.15)), 0.6) * (s < 0.12 ? 0.6 + 3.3 * s : 1) + 0.15; };
    const mesh = new THREE.Mesh(geo, skin); g.add(mesh);
    const spines = []; for (let k = 0; k < 26; k++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.6 + 1.4 * hash(k, 1), 6), belly); g.add(sp); spines.push(sp); }
    const fins = [1, -1].map(s => { const f = new THREE.Mesh(new THREE.ConeGeometry(2.6, 7, 3), skin); f.scale.set(1, 1, 0.2); g.add(f); return { f, s }; });
    g.userData.und = t => {
      const p = geo.attributes.position; for (let k = 0; k < p.count; k++) { const x = base[k * 3], wv = Math.sin(x * 0.22 - t * 1.6) * 1.6; const r = prof(x); p.setXYZ(k, x, base[k * 3 + 1] * r, base[k * 3 + 2] * r * 0.8 + wv); }
      p.needsUpdate = true; geo.computeVertexNormals();
      spines.forEach((sp, k) => { const x = -16 + k * 1.3, r = prof(x); sp.position.set(x, r * 0.95, Math.sin(x * 0.22 - t * 1.6) * 1.6); sp.rotation.set(0, 0, -0.5); });
      fins.forEach(({ f, s }) => { const x = 8; f.position.set(x, -0.6, Math.sin(x * 0.22 - t * 1.6) * 1.6 + s * 2.8); f.rotation.set(s * 1.2, 0, PI / 2 + 0.3 * Math.sin(t * 2 + s)); });
    };
    g.userData.und(0); OWN.add(g); g.visible = false; return g;
  }
  function buildShadow() { // a dark shape under the surface, longer than the pier head (36)
    const t2 = G.bt_monster_shadow ? null : canvasTex(512, 160, (c, w, h) => {
      const gr = c.createRadialGradient(w * 0.45, h / 2, 4, w * 0.45, h / 2, w * 0.5); gr.addColorStop(0, 'rgba(2,8,14,0.92)'); gr.addColorStop(0.55, 'rgba(4,10,18,0.75)'); gr.addColorStop(1, 'rgba(4,10,18,0)');
      c.save(); c.scale(1, 0.32); c.fillStyle = gr; c.beginPath(); c.arc(w * 0.45, h / 2 / 0.32, w * 0.5, 0, 2 * PI); c.fill(); c.restore();
      c.fillStyle = 'rgba(3,9,16,0.6)'; c.beginPath(); c.moveTo(w * 0.05, h * 0.5); c.lineTo(w * 0.0, h * 0.2); c.lineTo(w * 0.12, h * 0.5); c.lineTo(w * 0.0, h * 0.8); c.fill(); // the tail
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w * 0.62, h * 0.5 + s * h * 0.28, w * 0.12, h * 0.08, s * 0.5, 0, 2 * PI); c.fill(); } // fins
    });
    const s = G.bt_monster_shadow ? place('bt_monster_shadow', v3(0, 0.07, 0), 0, 1, null, { parent: OWN }) :
      new THREE.Mesh(new THREE.PlaneGeometry(44, 14), new THREE.MeshBasicMaterial({ map: t2, transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -4 }));
    if (!G.bt_monster_shadow) OWN.add(s); s.userData.noRefl = true; E.tagged.push(s); s.visible = false; return s;
  }
  function buildEye() { // one huge eye in a patch of barnacled skin: glossy amber-green iris, a slit pupil, wet lids
    const g = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ color: 0x0c1517, roughness: 0.55 });
    const patch = new THREE.Mesh(new THREE.SphereGeometry(3.2, 32, 20), skin); patch.scale.set(1, 0.68, 0.45); g.add(patch);
    const irisT = canvasTex(512, 512, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, 10, w / 2, w / 2, w / 2); gr.addColorStop(0, '#f8e070'); gr.addColorStop(0.35, '#c8a030'); gr.addColorStop(0.7, '#5a8a3a'); gr.addColorStop(0.95, '#1a2a16'); gr.addColorStop(1, '#0a120a'); c.fillStyle = gr; c.fillRect(0, 0, w, w);
      c.strokeStyle = 'rgba(40,30,10,0.5)'; for (let k = 0; k < 120; k++) { const a = hash(k, 1) * 2 * PI; c.lineWidth = 1 + 2 * hash(k, 2); c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 40, w / 2 + Math.sin(a) * 40); c.lineTo(w / 2 + Math.cos(a + 0.1) * w * 0.48, w / 2 + Math.sin(a + 0.1) * w * 0.48); c.stroke(); } });
    const eye = new THREE.Mesh(new THREE.SphereGeometry(1.2, 40, 28), new THREE.MeshStandardMaterial({ map: irisT, emissive: 0xffe9a0, emissiveIntensity: 0.9, emissiveMap: irisT, roughness: 0.08 }));
    eye.rotation.x = PI / 2; eye.position.z = 0.9; g.add(eye);
    const pupil = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x020202 })); pupil.scale.set(0.22, 0.95, 1); pupil.position.z = 2.11; const pw = new THREE.Group(); pw.add(pupil); g.add(pw);
    const lid = s => { const pv = new THREE.Group(); pv.position.z = 0.9; const m = new THREE.Mesh(new THREE.SphereGeometry(1.28, 32, 16, 0, 2 * PI, 0, PI / 2), skin); m.rotation.x = s > 0 ? PI / 2 : -PI / 2; pv.add(m); g.add(pv); return pv; };
    const lidT = lid(1), lidB = lid(-1);
    for (let k = 0; k < 40; k++) { const a = hash(k, 3) * 2 * PI, r = 1.6 + 1.2 * hash(k, 4); const b = new THREE.Mesh(new THREE.ConeGeometry(0.12 + 0.12 * hash(k, 5), 0.25, 6), std(0x8a8a78, { roughness: 0.7 })); b.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.68, 1.0 + 0.3 * hash(k, 6)); b.rotation.x = PI / 2; g.add(b); }
    g.userData = { lidT, lidB, pupil: pw }; OWN.add(g); g.visible = false; return g;
  }

  // every frame of every act-2 line starts from a clean slate of this act's own props (the sets' props are reset by sets.reset)
  function prelude(i) {
    UW.reset(); BUB.forEach(b => b.visible = false); GLASSES.visible = false; SPL.visible = SPL2.visible = false; ROPE.visible = false; PAPER.visible = false;
    BODY.visible = false; EYE.visible = false; SHADOW.visible = false; drips.show(i >= 28);
    if (!SET.bowl) BOWL.visible = false; if (!SET.key) KEY.visible = false;
  }
  for (const k of Object.keys(shots)) { const f = shots[k]; shots[k] = (u, t, d, i) => { prelude(+k); f(u, t, d, i); }; }

  // handles for the sound cues (cues.js SRC): names no other act reads, set only if free, so the act-2 sources are found
  for (const [k, o] of [['nameBowl', BOWL], ['contract', PAPER], ['paper', PAPER], ['glasses', GLASSES], ['eye', EYE], ['monsterEye', EYE],
    ['monsterBody', BODY], ['shadow', SHADOW], ['splash', SPL], ['rope', ROPE]]) if (o && !SET[k]) SET[k] = o;

  return { lines: [20, 39], shots, sub, events };
}
