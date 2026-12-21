// "THE CLAW" (s7) - ACT 1: lines 0-16 (the rule, the arcade clue, the family, the butter).
// Contract: export default (E) => ({ lines: [0, 16], shots: { i: (u, t, d, i) => {...} }, sub: { i: [sub-shots] }, events(H) {...} })
// Grammar and look: the lake as boat2 rebuilt it (docs/FORMAT.md, LAKE_STYLE.md, ENGINE.md); the cut: docs/shotlist.md act 1.
// THE ONE CHANGE: every camera ~50 % farther than boat2, SAME lens (fov 34-48 here). Faces are authored at r 3.8-5.2 from the
// head (head ~13-15 % of the frame height); the 1 ECU insert of this act is 12b (the bear sliding out of its hoodie).
// Every cut is a WORD (`at:`) and every cue a word / cut (H.W, H.sub, H.crashT): the voice is a Piper placeholder.
//
// HOW THIS FILE TALKS TO sets.js (built in parallel by the sets author):
//  * Places come from the world map of docs/shotlist.md §0.1. Every anchor is looked up first in SET.MAP[name] (a Vector3 or
//    [x, y, z]), then as a node of that name in the world (the GLB empties of docs/ASSETS.md), and only then falls back to the
//    shot-list number (or, where the placeholder world is smaller, to a spot that fits it).
//  * Story props this act animates (the sky claw + cable, the shoe, the cow, the bears, the mini claw, the kitchen hand props,
//    the helmet, the pizza slice, the quarter, the pocket linings) are taken from the agreed GLB (E.G[name], if sets.js loads
//    it) and otherwise built HERE as act-local stand-ins (code meshes). Set pieces (school, Pizza Pete's facade, claw machine,
//    Kyle's yard, the cloud, the kitchen table) are built here ONLY if sets.js does not provide them.
//  * Every object of this file is "frame-gated": drawn only in a frame where one of this act's shots called show(o), so
//    nothing here can leak into acts 2-3. Lights added here are gated the same way.
import * as SETS from './sets.js';
export default function act1(E) {
  const { THREE, v3, PI, S, walk, look, cam: cam0, CH, SET, wd, snap, pop, spr, clamp, lerp, ease, seg, FRAMES, warm, prac, place, G, world,
    canvasTex, planks, std, addBox, face2, CUR, tagIs, subT, rng, hash, scene, tex } = E;
  const DEG = 180 / PI;
  const V = a => (a && a.isVector3) ? a.clone() : v3(a[0], a[1], a[2]);

  // ------------------------------------------------------------------------------------------------ frame gating
  const gate = o => { o.userData._t = -1; Object.defineProperty(o, 'visible', { configurable: true, get() { return o.userData._t === E.T; }, set() {} }); return o; };
  const show = (...os) => { for (const o of os) if (o) o.userData._t = E.T; };
  // hideNow(o): hide a sets.js object in THIS frame only (a chair between the lens and a face, the machine's back glass);
  // the object's own visibility is kept (its setter still works), so no other act is touched
  const hider = o => { if (!o || o.userData._hider) return o; let base = o.visible; o.userData._hider = true; o.userData._hideT = -1;
    Object.defineProperty(o, 'visible', { configurable: true, get() { return base && o.userData._hideT !== E.T; }, set(v) { base = v; } }); return o; };
  const hideNow = (...os) => { for (const o of os) if (o) { hider(o); o.userData._hideT = E.T; } };
  // cam(): the engine's camera, then (in a frame that asked for it) any listed set piece that stands between the lens and a
  // face in frame is hidden for this frame (kitchen chairs round the table): every camera stays hand-placed, this only clears
  const CLEAR = { t: -1, objs: [] }, _rc = new THREE.Raycaster();
  const clearFaces = () => {
    const camera = E.camera; camera.updateMatrixWorld(true); const cp = camera.position, heads = [];
    for (const id of ['dan', 'mia', 'mom', 'kyle']) { const c = CH[id]; if (!c || !c.g.visible || !c.g.userData.active) continue; const h = head(id), q = h.clone().project(camera);
      if (q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1) heads.push(h); }
    for (const o of CLEAR.objs) { if (!o || !o.visible) continue; for (const h of heads) { const d = cp.distanceTo(h); _rc.set(cp, h.clone().sub(cp).normalize()); _rc.far = d - 0.2;
      if (_rc.intersectObject(o, true).length) { hideNow(o); break; } }
      if (o.visible) { const c = o.getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.8, 0)), q = c.clone().project(camera); // a big piece right at the lens
        if (cp.distanceTo(c) < 3.0 && q.z < 1 && Math.abs(q.x) < 1.2 && Math.abs(q.y) < 1.2) hideNow(o); } }
  };
  const cam = () => { cam0(); if (CLEAR.t === E.T) clearFaces(); };
  const glight = L => { let v = 0, tt = -1; Object.defineProperty(L, 'intensity', { configurable: true, get: () => (tt === E.T ? v : 0), set: x => { v = x; tt = E.T; } }); return L; };
  const neonP = glight(new THREE.PointLight(0xff3fa8, 0, 9, 1.6)); scene.add(neonP);     // arcade pink neon
  const neonT = glight(new THREE.PointLight(0x2fe6d8, 0, 7, 1.6)); scene.add(neonT);     // the machine's teal LED key
  const cold = glight(new THREE.PointLight(0x9ab4ff, 0, 18, 1.4)); scene.add(cold);      // steel-blue / violet window fill
  const glowL = glight(new THREE.PointLight(0xffd9a0, 0, 26, 1.3)); scene.add(glowL);    // a warm rim / chrome catch light

  // ------------------------------------------------------------------------------------------------ looks (story looks may not exist yet)
  const LK = n => (E.LOOKS[n] ? n : ({ claw: 'dusk', arcade: 'indoor', cloud_in: 'fog' }[n] || 'day'));
  const FC = (n, fb) => (E.FACES[n] ? n : fb); // a face that may not be made yet (f_puff, f_watch ...)

  // ------------------------------------------------------------------------------------------------ anchors (world map)
  const MAP = SET.MAP || {};
  const nodeAt = n => { const o = world.getObjectByName(n); if (!o) return null; o.updateWorldMatrix(true, false); return o.getWorldPosition(v3(0, 0, 0)); };
  const anchor = (n, fb) => (MAP[n] ? V(MAP[n]) : nodeAt(n) || V(fb));
  const FT = SETS.FOUNTAIN || { x: 0, z: 0, r: 4.6, top: 0.75, water: 0.55 };
  const FC0 = anchor('fountain', [FT.x || 0, 0, FT.z || 0]);
  const RIM_R = FT.r || 4.6, RIM_TOP = FT.top || 0.75;
  const FUNNEL = anchor('cableExit', [0, 32, 0]);
  const KIT = FRAMES.KIT || v3(300, 0, 0), ARC = FRAMES.ARC || v3(340, 0, 0);
  const KL = (x, y, z) => v3(KIT.x + x, KIT.y + y, KIT.z + z), AL = (x, y, z) => v3(ARC.x + x, ARC.y + y, ARC.z + z);
  const loc = (p, O) => [p.x - O.x, p.y - O.y, p.z - O.z];
  const has = n => !!G[n];
  const ml = (n, O, fb) => (MAP[n] ? V(MAP[n]).add(O) : V(fb).add(O)); // sets.js keeps the interiors' MAP spots room-local
  // the rooms: sets.js builds 16 x 13 (kitchen) and 20 x 16 (arcade) shells; the old placeholder room() was 12 x 10 (back z -4.6)
  const KIT_REAL = !!SET.kitchen || has('cw_kitchen_room'), ARC_REAL = !!SET.arcade || has('cw_arcade_room');
  const KBACK = MAP.kCalendar ? V(MAP.kCalendar).z : (KIT_REAL ? -6.45 : -4.43);
  const KWIN = KIT_REAL ? 0.5 : 1.8;
  const TBL = MAP.kTable ? ml('kTable', KIT, [0, 0, 0]) : (has('bt2_kitchen_table') ? KL(0.5, 0, -1.2) : KL(1.2, 0, -1.0));
  const TBL_H = 1.25; // bt2_kitchen_table's top (boat2 measured it: TABLE_H 1.25); the stand-in is built to match
  // the claw machine (feet, facing +Z): MAP.aMachine (-4, 0, -3.6) in the big room; moved forward in a small placeholder room
  const MACH = MAP.aMachine ? ml('aMachine', ARC, [0, 0, 0]) : (ARC_REAL ? AL(-4.0, 0, -3.6) : AL(-3.2, 0, -1.5));
  const M = (x, y, z) => v3(MACH.x + x, MACH.y + y, MACH.z + z);
  const SCHOOL = anchor('school', [-22, 0, -22]), COWSPOT = anchor('cowSpot', [-20, 9.3, -19.6]);
  const PIZZA = anchor('pizza', [-26, 0, -1]);
  const KTAB = anchor('kyleTable', [12.4, 0, 41.6]), KSEAT = anchor('kyleSeat', [11.8, 0, 41.0]);
  // heads (head centre above the feet: ENGINE.md measured heights)
  const HEAD = { dan: 1.81, mia: 1.56, mom: 2.08, kyle: 1.9, c: 2.0 };
  const head = id => { const c = CH[id]; c.g.updateMatrixWorld(true); return c.P.HeadMesh.getWorldPosition(v3(0, 0, 0)); };
  const handPos = (id, side = 'R', d = 1.05) => { const c = CH[id]; c.g.updateMatrixWorld(true); const arm = c.P[side === 'R' ? 'ArmR' : 'ArmL']; return arm.localToWorld(v3(0, -d / c.sc * 0.42, 0)); };
  const keyLight = (p, k = 2.6, off = v3(0.9, 0.7, 1.4)) => { warm.position.copy(p).add(off); warm.intensity = k; };
  const heading = (from, to) => face2(from, to) + PI; // S() ry that faces `to`

  // ------------------------------------------------------------------------------------------------ materials / helpers
  const mesh = (geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0], shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
  const grp = (parent = world, pos = v3(0, 0, 0), ry = 0) => { const g = new THREE.Group(); g.position.copy(pos); g.rotation.y = ry; parent.add(g); return g; };
  const noiseTex = (w, h, base, spots, seed) => canvasTex(w, h, (g) => { const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (const [col, n, sz] of spots) for (let i = 0; i < n; i++) { g.fillStyle = col; g.globalAlpha = 0.25 + 0.5 * r(); g.beginPath(); g.ellipse(r() * w, r() * h, sz * (0.3 + r()), sz * (0.2 + r() * 0.6), r() * 3, 0, 2 * PI); g.fill(); } g.globalAlpha = 1; });
  // a fake chrome: a painted equirect environment (bright sky, dark band, warm horizon) on the claws' materials only
  const chromeEnv = canvasTex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h);
    [[0, '#f4f2ff'], [0.3, '#b8b6d8'], [0.46, '#3a3448'], [0.5, '#ffcf98'], [0.56, '#5a4a52'], [1, '#141018']].forEach(([s, c]) => gr.addColorStop(s, c));
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 7; i++) g.fillRect(i * 37 + 10, 18, 6, 30); });
  chromeEnv.mapping = THREE.EquirectangularReflectionMapping;
  const CHROME = std(0xd4d8de, { metalness: 1, roughness: 0.24, envMap: chromeEnv, envMapIntensity: 1.25 });
  const GUN = std(0x4a4d55, { metalness: 0.8, roughness: 0.4, envMap: chromeEnv, envMapIntensity: 0.6 });
  const RUBBER = std(0x18181a, { roughness: 0.8 });
  const glowM = (c, k = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4 });
  const textTex = (w, h, draw) => canvasTex(w, h, draw);

  // ================================================================================================ STAND-INS
  // ---- the claw (sky claw, and the 1/13 mini claw in the machine): hub at the origin (cable attach point on top), three
  //      prongs on hinges round the hub rim. setOpen(deg): 0 = closed, 38 = rest open. flop: the tips' second joint.
  const makeClaw = (s = 1, cap = 0xb8322c) => {
    const g = new THREE.Group(), hub = new THREE.Group(); g.add(hub); g.scale.setScalar(s);
    mesh(new THREE.CylinderGeometry(0.95, 1.0, 1.2, 28), CHROME, hub, [0, -0.85, 0]);
    mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.18, 28), GUN, hub, [0, -1.45, 0]);
    mesh(new THREE.SphereGeometry(0.85, 24, 12, 0, 2 * PI, 0, PI / 2), std(cap, { roughness: 0.35 }), hub, [0, -0.28, 0]);
    mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 12), GUN, hub, [0, 0.2, 0]);
    const capGlow = glowM(0xffd27a, 1.2);
    for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI; mesh(new THREE.SphereGeometry(0.07, 8, 6), capGlow, hub, [Math.sin(a) * 0.9, -0.42, Math.cos(a) * 0.9]); }
    for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 6), GUN, hub, [Math.sin(a) * 1.0, -1.1, Math.cos(a) * 1.0], [PI / 2, 0, -a]); }
    const prongs = [];
    for (let k = 0; k < 3; k++) {
      const piv = new THREE.Group(); piv.rotation.y = k / 3 * 2 * PI; hub.add(piv);
      const hinge = new THREE.Group(); hinge.position.set(0, -1.5, 0.78); piv.add(hinge);
      mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 12), GUN, hinge, [0, 0, 0], [0, 0, PI / 2]);
      mesh(new THREE.BoxGeometry(0.28, 2.1, 0.28), CHROME, hinge, [0, -1.05, 0.08]);
      const tip = new THREE.Group(); tip.position.set(0, -2.1, 0.08); hinge.add(tip);
      mesh(new THREE.SphereGeometry(0.17, 10, 8), GUN, tip);
      mesh(new THREE.BoxGeometry(0.26, 1.25, 0.26), CHROME, tip, [0, -0.55, -0.14], [0.35, 0, 0]);
      mesh(new THREE.BoxGeometry(0.3, 0.42, 0.3), RUBBER, tip, [0, -1.12, -0.5], [1.1, 0, 0]);
      prongs.push({ hinge, tip });
    }
    g.userData = { hub, prongs, capGlow };
    g.userData.set = (open = 38, flop = 0, t = 0) => prongs.forEach((p, k) => {
      p.hinge.rotation.x = -(open + 6) / DEG + 0.12 * flop * Math.sin(t * 13 + k * 2.1);
      p.tip.rotation.x = (18 + 16 * (1 - open / 55)) / DEG + 0.35 * flop * Math.sin(t * 12.6 + k * 1.7);
    });
    g.userData.set(38);
    return g;
  };
  // the sky claw: sets.js's SET.claw (cw_sky_claw, hidden by default, reset every frame; SET.clawOpen(k) k 1 = 38 deg open,
  // SET.setCable(top)) when it exists; else an act-local stand-in with its own cable
  const SC = SET.claw && SET.clawOpen ? SET.claw : null;
  const CLAW = SC ? null : (() => { const g = makeClaw(1); world.add(g); return gate(g); })();
  const ropeTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#8a8c92'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = 'rgba(30,30,36,0.55)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, y + 4, w, 1); } });
  ropeTex.wrapS = ropeTex.wrapT = THREE.RepeatWrapping;
  const CABLE = SC ? null : gate(mesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 10, 1, true), std(0x9a9ca2, { map: ropeTex, metalness: 0.7, roughness: 0.35, envMap: chromeEnv }), world));
  const cableTo = (a, b) => { const d = b.clone().sub(a), L = d.length(); CABLE.position.copy(a).add(b).multiplyScalar(0.5); CABLE.scale.set(1, L, 1);
    CABLE.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); ropeTex.repeat.set(1, L / 3); show(CABLE); };
  // the claw at hub position p (cable attach point), opening `open` (deg), tilt rx / rz, floppy tips; the cable from o.top
  const claw = (p, open = 38, o = {}) => {
    const t = o.t || 0, fl = o.flop || 0;
    if (SC) {
      SC.visible = true; SC.position.copy(p); SC.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
      SET.clawOpen(open / 38, fl ? [0, 1, 2].map(k => 0.35 * fl * Math.sin(t * 12.6 + k * 1.7) - 0.1 * fl) : 0);
      if (fl) SET.clawProngs.forEach((q, k) => q.rotateX(0.12 * fl * Math.sin(t * 13 + k * 2.1)));
      if (SET.clawGlow && o.glow !== undefined) SET.clawGlow(o.glow);
      if (SET.setCable) SET.setCable(o.top || FUNNEL); return;
    }
    show(CLAW); CLAW.position.copy(p); CLAW.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); CLAW.userData.set(open, fl, t);
    cableTo(o.top || FUNNEL, p.clone().add(v3(0, 0.3, 0)));
    if (CLAW.userData.capGlow) CLAW.userData.capGlow.emissiveIntensity = o.glow ?? 1.2;
  };

  // ---- the storm cloud (cw_storm_cloud is the sets author's; a dark billowed lid at y 32 with the funnel, only if missing)
  const CLOUD = (has('cw_storm_cloud') || SET.cloud) ? null : (() => {
    const g = gate(grp(world, v3(FUNNEL.x, FUNNEL.y, FUNNEL.z))), r = rng(77);
    const cm = new THREE.MeshStandardMaterial({ map: noiseTex(256, 256, '#3a3650', [['#24202e', 70, 22], ['#5d5874', 50, 18], ['#6e5a62', 14, 14]], 5), roughness: 1, emissive: 0x0e0b16 });
    const geo = new THREE.IcosahedronGeometry(1, 2);
    for (let k = 0; k < 70; k++) { const a = r() * 2 * PI, rad = 8 + Math.sqrt(r()) * 64, s = 7 + r() * 9;
      const m = mesh(geo, cm, g, [Math.sin(a) * rad, 3 + r() * 7, Math.cos(a) * rad], [r() * 3, r() * 3, 0], false); m.scale.set(s * 1.4, s * (0.45 + 0.25 * r()), s * 1.4); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI + r() * 0.2, rad = 7.5 + r() * 2; const m = mesh(geo, cm, g, [Math.sin(a) * rad, 1.2 + r() * 2.2, Math.cos(a) * rad], [0, 0, 0], false); m.scale.set(4.5, 2.2 + r(), 4.5); }
    const fun = mesh(new THREE.CylinderGeometry(6, 1.6, 6, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x1a1624, side: THREE.DoubleSide, roughness: 1 }), g, [0, 3.2, 0], [0, 0, 0], false);
    const ring = mesh(new THREE.TorusGeometry(2.2, 0.28, 8, 40), glowM(0xb89cff, 1.1), g, [0, 2.0, 0], [PI / 2, 0, 0], false);
    g.userData = { fun, ring }; return g;
  })();
  const cloud = (k = 1.1) => { if (!CLOUD) return; show(CLOUD); CLOUD.userData.ring.material.emissiveIntensity = k; CLOUD.rotation.y = E.T * 0.02; };

  // ---- the dropped sneaker (the lake's `shoe` if loaded, else a code sneaker 0.51 long), recoloured red
  const SHOE = (() => {
    if (has('shoe')) { const s = place('shoe', v3(0, 0, 0), 0, 1.1, { ShoeUpper: 0xd12a2a }, { clone: true }); return gate(s); }
    const g = gate(grp()); const red = std(0xd12a2a, { roughness: 0.55 }), white = std(0xf2f0ea, { roughness: 0.7 });
    mesh(new THREE.BoxGeometry(0.2, 0.06, 0.52), white, g, [0, 0.03, 0]);
    mesh(new THREE.BoxGeometry(0.19, 0.13, 0.36), red, g, [0, 0.12, 0.06]);
    mesh(new THREE.BoxGeometry(0.18, 0.1, 0.16), red, g, [0, 0.11, -0.17], [0.3, 0, 0]);
    mesh(new THREE.BoxGeometry(0.2, 0.05, 0.08), white, g, [0, 0.07, -0.25]);
    for (let k = 0; k < 3; k++) mesh(new THREE.BoxGeometry(0.15, 0.015, 0.02), white, g, [0, 0.19, -0.02 + k * 0.06]);
    return g;
  })();

  // ---- the flat-roof school (cw_school is the sets author's), only if missing: brick, two rows of windows, parapet, roof clutter
  const SCH = (has('cw_school')) ? null : (() => {
    const g = gate(grp(world, SCHOOL, PI / 4));
    const brick = new THREE.MeshStandardMaterial({ map: canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#9a4a36'; c.fillRect(0, 0, w, h); const r = rng(3);
      for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < w; x += 32) { c.fillStyle = `rgb(${140 + r() * 40},${62 + r() * 20},${46 + r() * 14})`; c.fillRect(x + 1, y + 1, 30, 14); } }), roughness: 0.9 });
    brick.map.wrapS = brick.map.wrapT = THREE.RepeatWrapping; brick.map.repeat.set(4, 2);
    mesh(new THREE.BoxGeometry(26, 9, 16), brick, g, [0, 4.5, 0]);
    const win = new THREE.MeshStandardMaterial({ color: 0x2a3448, emissive: 0xffc070, emissiveIntensity: 0.25, roughness: 0.2 }), trim = std(0xe8e0cc);
    for (let row = 0; row < 2; row++) for (let k = 0; k < 8; k++) { const x = -11 + k * 3.1; mesh(new THREE.BoxGeometry(1.7, 2.2, 0.1), win, g, [x, 2.4 + row * 3.6, 8.02]); mesh(new THREE.BoxGeometry(1.9, 0.18, 0.2), trim, g, [x, 1.25 + row * 3.6, 8.05]); }
    mesh(new THREE.BoxGeometry(3.4, 3.2, 0.3), std(0x3a2a20), g, [0, 1.6, 8.05]);
    const sign = new THREE.MeshStandardMaterial({ map: textTex(512, 96, (c, w, h) => { c.fillStyle = '#f0e8d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#20304a'; c.font = '900 70px Cap'; c.textAlign = 'center'; c.fillText('SCHOOL', w / 2, 74); }) });
    mesh(new THREE.BoxGeometry(6, 1.1, 0.12), sign, g, [0, 3.85, 8.12]);
    const gravel = new THREE.MeshStandardMaterial({ map: noiseTex(256, 256, '#56524e', [['#3a3734', 300, 3], ['#7a746c', 200, 2]], 9), roughness: 1 });
    mesh(new THREE.BoxGeometry(25.6, 0.1, 15.6), gravel, g, [0, 9.02, 0]);
    const par = std(0xcfc6b4, { roughness: 0.85 });
    mesh(new THREE.BoxGeometry(26.4, 0.8, 0.4), par, g, [0, 9.4, 8]); mesh(new THREE.BoxGeometry(26.4, 0.8, 0.4), par, g, [0, 9.4, -8]);
    mesh(new THREE.BoxGeometry(0.4, 0.8, 16), par, g, [13, 9.4, 0]); mesh(new THREE.BoxGeometry(0.4, 0.8, 16), par, g, [-13, 9.4, 0]);
    const metal = std(0x9aa0a6, { metalness: 0.5, roughness: 0.5 });
    mesh(new THREE.BoxGeometry(2.2, 1.2, 1.6), metal, g, [6, 9.6, -3]); mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.2, 10), metal, g, [-5, 9.6, -2]);
    mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.9, 10), metal, g, [-8, 9.5, 3]); mesh(new THREE.BoxGeometry(2.4, 0.5, 2.4), std(0x9ab8d0, { roughness: 0.15 }), g, [9, 9.3, 4]);
    mesh(new THREE.CylinderGeometry(0.08, 0.1, 6, 8), metal, g, [11.5, 12, 6.5]);
    return g;
  })();

  // ---- the cow (cw_cow if loaded, else a blocky Holstein 2.8 long, head top ~2.2; pivots head + jaw; origin at the feet)
  const COW = (() => {
    if (has('cw_cow')) { const c = gate(place('cw_cow', v3(0, 0, 0), 0, 1, null, { clone: true })); c.userData.head = c.getObjectByName('Head'); c.userData.jaw = c.getObjectByName('Jaw'); return c; }
    const g = gate(grp()); const hide = new THREE.MeshStandardMaterial({ map: noiseTex(256, 128, '#f4f2ec', [['#151515', 9, 30], ['#1d1d1d', 6, 18]], 21), roughness: 0.85 });
    const pink = std(0xe8a0a8, { roughness: 0.6 }), dark = std(0x222222), horn = std(0xe8dcc0);
    mesh(new THREE.BoxGeometry(1.15, 1.1, 2.6), hide, g, [0, 1.35, 0.1]);
    for (const [x, z] of [[-0.4, -0.95], [0.4, -0.95], [-0.4, 1.05], [0.4, 1.05]]) { mesh(new THREE.BoxGeometry(0.3, 0.85, 0.3), hide, g, [x, 0.42, z]); mesh(new THREE.BoxGeometry(0.32, 0.14, 0.32), dark, g, [x, 0.07, z]); }
    mesh(new THREE.BoxGeometry(0.5, 0.3, 0.4), pink, g, [0, 0.78, 0.55]);
    const tail = mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), hide, g, [0, 1.35, 1.42], [0.25, 0, 0]);
    const hd = grp(g, v3(0, 1.75, -1.25)); // head pivot (neck)
    const faceT = textTex(256, 256, (c, w, h) => { c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#161616'; c.beginPath(); c.ellipse(70, 60, 70, 60, 0.3, 0, 2 * PI); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(84, 112, 30, 34, 0, 0, 2 * PI); c.ellipse(172, 112, 30, 34, 0, 0, 2 * PI); c.fill();
      c.fillStyle = '#111'; c.beginPath(); c.ellipse(90, 118, 16, 20, 0, 0, 2 * PI); c.ellipse(166, 118, 16, 20, 0, 0, 2 * PI); c.fill(); c.fillStyle = '#fff'; c.fillRect(92, 106, 6, 6); c.fillRect(168, 106, 6, 6); });
    const hm = [hide, hide, hide, hide, new THREE.MeshStandardMaterial({ map: faceT, roughness: 0.8 }), hide];
    mesh(new THREE.BoxGeometry(0.78, 0.75, 0.75), hm, hd, [0, 0.15, -0.3]);
    const jaw = grp(hd, v3(0, -0.12, -0.55)); mesh(new THREE.BoxGeometry(0.62, 0.36, 0.34), pink, jaw, [0, -0.02, -0.12]);
    mesh(new THREE.BoxGeometry(0.66, 0.2, 0.36), pink, hd, [0, 0.0, -0.75]);
    mesh(new THREE.BoxGeometry(0.06, 0.05, 0.02), dark, hd, [-0.14, 0.02, -0.94]); mesh(new THREE.BoxGeometry(0.06, 0.05, 0.02), dark, hd, [0.14, 0.02, -0.94]);
    mesh(new THREE.ConeGeometry(0.07, 0.3, 8), horn, hd, [-0.3, 0.62, -0.2], [0, 0, 0.5]); mesh(new THREE.ConeGeometry(0.07, 0.3, 8), horn, hd, [0.3, 0.62, -0.2], [0, 0, -0.5]);
    mesh(new THREE.BoxGeometry(0.34, 0.14, 0.18), hide, hd, [-0.52, 0.35, -0.2], [0, 0, 0.3]); mesh(new THREE.BoxGeometry(0.34, 0.14, 0.18), hide, hd, [0.52, 0.35, -0.2], [0, 0, -0.3]);
    mesh(new THREE.BoxGeometry(0.06, 0.12, 0.04), std(0xf2c230), hd, [0.66, 0.3, -0.2]);
    g.userData = { head: hd, jaw, tail }; return g;
  })();

  // ---- Pizza Pete's facade on the west of the square (cw_pizza_petes is the sets author's), only if missing; front faces +X
  const PIZ = has('cw_pizza_petes') ? null : (() => {
    const g = gate(grp(world, PIZZA, PI / 2));
    const brick = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7e2e26'; c.fillRect(0, 0, w, h); const r = rng(8);
      for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < w; x += 32) { c.fillStyle = `rgb(${120 + r() * 40},${44 + r() * 16},${36 + r() * 12})`; c.fillRect(x + 1, y + 1, 30, 14); } }), roughness: 0.9 });
    brick.map.wrapS = brick.map.wrapT = THREE.RepeatWrapping; brick.map.repeat.set(3, 1.4);
    mesh(new THREE.BoxGeometry(12, 4.6, 9), brick, g, [0, 2.3, 0]);
    mesh(new THREE.BoxGeometry(12, 4.9, 9), std(0xe8dcc0, { roughness: 0.8 }), g, [0, 7.05, 0]);
    mesh(new THREE.BoxGeometry(12.4, 0.35, 9.4), std(0x6a4a3a), g, [0, 9.6, 0]);
    const win = new THREE.MeshStandardMaterial({ map: textTex(256, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#5a1a6a'); gr.addColorStop(0.5, '#1a6a7a'); gr.addColorStop(1, '#7a1a4a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 5; k++) { c.fillStyle = ['#ff4fb8', '#3ff0e0', '#ffd23f', '#ff4fb8', '#3ff0e0'][k]; c.fillRect(20 + k * 46, 50, 26, 40); } }), emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0.0, roughness: 0.2 });
    win.emissiveMap = win.map; win.emissiveIntensity = 0.9;
    mesh(new THREE.BoxGeometry(4.2, 2.6, 0.1), win, g, [-3.3, 1.9, 4.52]); mesh(new THREE.BoxGeometry(4.2, 2.6, 0.1), win, g, [3.3, 1.9, 4.52]);
    mesh(new THREE.BoxGeometry(1.6, 3.0, 0.12), std(0x2a4a3a), g, [0, 1.5, 4.53]);
    const aw = new THREE.MeshStandardMaterial({ map: textTex(256, 32, (c, w, h) => { for (let k = 0; k < 16; k++) { c.fillStyle = ['#2c8a3c', '#f4f0e4', '#c83030'][k % 3]; c.fillRect(k * 16, 0, 16, h); } }), roughness: 0.8, side: THREE.DoubleSide });
    mesh(new THREE.BoxGeometry(11.6, 0.12, 1.6), aw, g, [0, 3.55, 5.2], [0.35, 0, 0]);
    for (let k = 0; k < 3; k++) for (const x of [-3.6, 0, 3.6]) mesh(new THREE.BoxGeometry(1.6, 1.8, 0.1), new THREE.MeshStandardMaterial({ color: 0x2a3448, emissive: 0xffc070, emissiveIntensity: 0.3, roughness: 0.2 }), g, [x, 6.0 + k * 0 + 0.0, 4.52]);
    const sign = new THREE.MeshStandardMaterial({ map: textTex(512, 160, (c, w, h) => { c.fillStyle = '#1a1420'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd23f'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12);
      c.textAlign = 'center'; c.fillStyle = '#ff4fb8'; c.shadowColor = '#ff4fb8'; c.shadowBlur = 16; c.font = '900 72px Cap'; c.fillText("PIZZA PETE'S", w / 2 + 30, 78);
      c.fillStyle = '#3ff0e0'; c.shadowColor = '#3ff0e0'; c.font = '900 46px Cap'; c.fillText('ARCADE', w / 2 + 30, 136);
      c.strokeStyle = '#ffd23f'; c.shadowColor = '#ffd23f'; c.lineWidth = 7; c.beginPath(); c.moveTo(56, 22); c.lineTo(56, 60); c.moveTo(56, 60); c.lineTo(30, 110); c.moveTo(56, 60); c.lineTo(82, 110); c.moveTo(40, 60); c.lineTo(72, 60); c.stroke(); }), roughness: 0.5 });
    sign.emissive = new THREE.Color(0xffffff); sign.emissiveMap = sign.map; sign.emissiveIntensity = 1.0;
    mesh(new THREE.BoxGeometry(6.4, 2.0, 0.2), sign, g, [0, 7.4, 4.65]);
    return g;
  })();

  // ---- Kyle's front yard on the main street (house_b, fence, lawn, picnic table), only if sets.js has not built it
  const YARD = (SET.kyleHouse || MAP.KyleYard || nodeAt('KyleYard')) ? null : (() => {
    const g = gate(grp());
    const grass = new THREE.MeshStandardMaterial({ map: tex('../textures/grass_col.jpg', 5, 5), color: 0x7fa060, roughness: 1 });
    mesh(new THREE.PlaneGeometry(22, 22), grass, g, [KTAB.x + 2, 0.015, KTAB.z], [-PI / 2, 0, 0], false);
    if (has('house_b')) place('house_b', v3(KTAB.x + 7.5, 0, KTAB.z + 0.4), -PI / 2, 1, null, { parent: g, shadow: true });
    if (has('st_picket_fence')) for (let k = 0; k < 5; k++) place('st_picket_fence', v3(KTAB.x - 4.2, 0, KTAB.z - 6 + k * 2.6), PI / 2, 1, null, { parent: g });
    if (has('st_lamp_classic')) place('st_lamp_classic', v3(KTAB.x - 5.0, 0, KTAB.z + 4.5), 0, 1, null, { parent: g });
    if (has('nt_oak')) place('nt_oak', v3(KTAB.x + 3.5, 0, KTAB.z + 8), 0.5, 0.8, null, { parent: g });
    if (has('nt_bush_round')) { place('nt_bush_round', v3(KTAB.x + 4.2, 0, KTAB.z - 3.6), 0.3, 0.8, null, { parent: g }); place('nt_bush_round', v3(KTAB.x + 4.6, 0, KTAB.z + 4.2), 1.3, 0.7, null, { parent: g }); }
    return g;
  })();
  // the picnic table (fs_picnic_table, 2.1 x 0.97 x 1.62, if sets.js loads it it also places it; else a wooden stand-in)
  const PTAB = has('fs_picnic_table') ? null : (() => {
    const g = gate(grp(world, KTAB, PI / 4)); const wd0 = new THREE.MeshStandardMaterial({ map: planks(0x9a6a40, 4), roughness: 0.85 });
    mesh(new THREE.BoxGeometry(2.2, 0.1, 1.0), wd0, g, [0, 0.98, 0]);
    for (const z of [-0.85, 0.85]) mesh(new THREE.BoxGeometry(2.2, 0.08, 0.36), wd0, g, [0, 0.58, z]);
    for (const x of [-0.85, 0.85]) { mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), wd0, g, [x, 0.48, -0.3], [0.45, 0, 0]); mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), wd0, g, [x, 0.48, 0.3], [-0.45, 0, 0]); mesh(new THREE.BoxGeometry(0.1, 0.08, 2.0), wd0, g, [x, 0.5, 0]); }
    return g;
  })();
  // hot dogs + the leaning tower of 12 plates + bottles (on the picnic table top; table-local)
  const DOGS = (() => {
    const g = gate(grp()); const bun = std(0xd8a060, { roughness: 0.8 }), dog = std(0xb0402c, { roughness: 0.5 }), ket = std(0xd01818, { roughness: 0.3 }), mus = std(0xf2c818, { roughness: 0.3 }), plate = std(0xf8f6f0, { roughness: 0.7 });
    const hot = () => { const h = new THREE.Group(); mesh(new THREE.CapsuleGeometry(0.06, 0.24, 4, 8), bun, h, [0, 0, 0], [0, 0, PI / 2]); mesh(new THREE.CapsuleGeometry(0.035, 0.28, 4, 8), dog, h, [0, 0.04, 0], [0, 0, PI / 2]); mesh(new THREE.BoxGeometry(0.26, 0.012, 0.02), mus, h, [0, 0.08, 0]); return h; };
    const tower = grp(g, v3(0.55, 1.03, 0.2));
    for (let k = 0; k < 12; k++) { const p = mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.035, 18), plate, tower, [0.012 * k * k * 0.08, k * 0.05, 0.004 * k], [0, 0, 0.012 * k]); if (k % 3 === 0) mesh(new THREE.BoxGeometry(0.12, 0.004, 0.04), ket, p, [0.03, 0.02, 0]); }
    const held = hot(); g.add(held); const onTable = hot(); onTable.position.set(-0.3, 1.08, -0.1); g.add(onTable);
    const b1 = mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.3, 10), ket, g, [-0.65, 1.18, 0.25]); const b2 = mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.3, 10), mus, g, [-0.5, 1.18, 0.3]);
    g.userData = { held, tower, onTable, b1, b2 }; return g;
  })();

  // ---- the claw machine (cw_claw_machine is the sets author's; a full stand-in here if missing). Local: feet at MACH, front +Z.
  const machNode = n => world.getObjectByName(n);
  const MACHINE = ARC_REAL && nodeAt('cw_claw_machine') !== null ? null : (has('cw_claw_machine') ? null : (() => {
    const g = gate(grp(world, MACH)); const red = std(0xc8282c, { roughness: 0.32 }), cream = std(0xf2e8d2, { roughness: 0.5 });
    mesh(new THREE.BoxGeometry(1.3, 1.15, 1.3), red, g, [0, 0.575, 0]);
    mesh(new THREE.BoxGeometry(1.34, 0.08, 1.34), CHROME, g, [0, 1.15, 0]); mesh(new THREE.BoxGeometry(1.34, 0.12, 1.34), RUBBER, g, [0, 0.06, 0]);
    mesh(new THREE.BoxGeometry(1.0, 0.5, 0.02), cream, g, [0, 0.42, 0.66]);
    mesh(new THREE.BoxGeometry(1.3, 0.1, 0.4), cream, g, [0, 1.06, 0.78]);
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 8), RUBBER, g, [-0.25, 1.2, 0.8]); mesh(new THREE.SphereGeometry(0.05, 10, 8), red, g, [-0.25, 1.3, 0.8]);
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 16), glowM(0xff2a2a, 0.8), g, [0.2, 1.13, 0.82]);
    const coin = glowM(0xffc94a, 0.25); const slotM = mesh(new THREE.BoxGeometry(0.22, 0.28, 0.03), GUN, g, [0.38, 0.8, 0.665]); mesh(new THREE.BoxGeometry(0.03, 0.12, 0.02), coin, g, [0.38, 0.82, 0.68]);
    const slotTxt = new THREE.MeshStandardMaterial({ map: textTex(64, 32, (c, w, h) => { c.fillStyle = '#222'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23f'; c.font = '900 22px Cap'; c.textAlign = 'center'; c.fillText('25c', w / 2, 24); }) });
    mesh(new THREE.PlaneGeometry(0.18, 0.08), slotTxt, g, [0.38, 0.7, 0.684]);
    mesh(new THREE.BoxGeometry(0.4, 0.3, 0.04), RUBBER, g, [-0.35, 0.75, 0.665]); // the prize chute flap
    // the glass box 1.15-2.4
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xe6f4ff, roughness: 0.05, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false });
    for (const [x, z] of [[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]]) mesh(new THREE.BoxGeometry(0.06, 1.25, 0.06), CHROME, g, [x, 1.775, z]);
    const gF = mesh(new THREE.PlaneGeometry(1.24, 1.25), glass, g, [0, 1.775, 0.63], [0, 0, 0], false);
    const gB = mesh(new THREE.PlaneGeometry(1.24, 1.25), glass, g, [0, 1.775, -0.63], [0, 0, 0], false); gB.name = 'GlassBack';
    mesh(new THREE.PlaneGeometry(1.24, 1.25), glass, g, [0.63, 1.775, 0], [0, PI / 2, 0], false); mesh(new THREE.PlaneGeometry(1.24, 1.25), glass, g, [-0.63, 1.775, 0], [0, PI / 2, 0], false);
    const teal = glowM(0x2fe6d8, 1.4);
    for (const z of [-0.6, 0.6]) mesh(new THREE.BoxGeometry(1.2, 0.03, 0.03), teal, g, [0, 2.37, z]);
    for (const x of [-0.6, 0.6]) mesh(new THREE.BoxGeometry(0.03, 0.03, 1.2), teal, g, [x, 2.37, 0]);
    mesh(new THREE.BoxGeometry(1.2, 0.02, 1.2), std(0x221a2a), g, [0, 1.2, 0]);
    // the header: marquee (chasing bulbs) + the small screen
    mesh(new THREE.BoxGeometry(1.36, 0.5, 1.36), red, g, [0, 2.65, 0]);
    const marq = new THREE.MeshStandardMaterial({ map: textTex(512, 128, (c, w, h) => { c.fillStyle = '#2a0c18'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe6f4'; c.shadowColor = '#ff4fb8'; c.shadowBlur = 14; c.font = '900 50px Cap'; c.textAlign = 'center'; c.fillText("PIZZA PETE'S CLAW", w / 2, 78); }), roughness: 0.4 });
    marq.emissive = new THREE.Color(0xffffff); marq.emissiveMap = marq.map; marq.emissiveIntensity = 1.0;
    mesh(new THREE.PlaneGeometry(1.24, 0.2), marq, g, [0, 2.79, 0.685]);
    const bulbs = []; for (let k = 0; k < 14; k++) { const b = mesh(new THREE.SphereGeometry(0.025, 8, 6), glowM(0xffd27a, 1.2), g, [-0.63 + k * 0.097, 2.92, 0.69]); bulbs.push(b); }
    const scr = { c: document.createElement('canvas') }; scr.c.width = 256; scr.c.height = 96; scr.t = new THREE.CanvasTexture(scr.c); scr.t.colorSpace = THREE.SRGBColorSpace;
    const scrM = new THREE.MeshStandardMaterial({ map: scr.t, emissive: 0xffffff, emissiveMap: scr.t, emissiveIntensity: 0.9, roughness: 0.3 });
    const scrMesh = mesh(new THREE.PlaneGeometry(0.62, 0.22), scrM, g, [0, 2.53, 0.685]);
    const pinkN = glowM(0xff3fa8, 1.6); mesh(new THREE.BoxGeometry(1.36, 0.04, 0.04), pinkN, g, [0, 2.42, 0.7]); mesh(new THREE.BoxGeometry(1.36, 0.04, 0.04), pinkN, g, [0, 2.9, 0.7]);
    // the gantry rails
    for (const x of [-0.56, 0.56]) mesh(new THREE.BoxGeometry(0.03, 0.03, 1.2), CHROME, g, [x, 2.34, 0]);
    const gantry = grp(g, v3(0, 2.33, 0)); mesh(new THREE.BoxGeometry(1.14, 0.04, 0.05), CHROME, gantry);
    g.userData = { bulbs, scr, coin, gantry, slot: slotM, screenMesh: scrMesh }; return g;
  })());
  // the screen text ("TRY AGAIN" / "3 TRIES - 25c" / attract)
  let scrLast = '';
  const screen = (txt, col = '#ff4fb8') => { if (!MACHINE) { if (SET.screen && SET._scr !== txt) SET.screen(txt || ' ', col); return; } const s = MACHINE.userData.scr; if (scrLast === txt + col) return; scrLast = txt + col; const c = s.c.getContext('2d');
    c.fillStyle = '#05060c'; c.fillRect(0, 0, 256, 96); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 10; c.font = '900 40px Cap'; c.textAlign = 'center'; c.fillText(txt, 128, 62); s.t.needsUpdate = true; };
  const machineLive = (t, o = {}) => { // marquee chase + screen; o.coin glows the slot
    if (!MACHINE) { screen(o.screen !== undefined ? o.screen : ((Math.floor(t * 1.2) % 2) ? 'INSERT 25c' : 'PLAY!'), o.col || '#3cf0ff'); return; } show(MACHINE); const B = MACHINE.userData.bulbs; B.forEach((b, k) => { b.material.emissiveIntensity = ((k + Math.floor(t * 8)) % 3 === 0) ? 2.2 : 0.35; });
    MACHINE.userData.coin.emissiveIntensity = o.coin ?? 0.25; screen(o.screen || ((Math.floor(t * 1.2) % 2) ? 'INSERT 25c' : 'PLAY!'), o.col);
  };
  // the mini claw (the sky claw at 1/13): the machine's MiniClaw node if sets.js built it, else ours
  const SM = SET.setMini && SET.mini && SET.mini.hub ? SET.mini : null; // the machine's own mini claw (sets.js: gantry, hub, prongs)
  const MINI_HOME = SM ? (SET.machine.updateMatrixWorld(true), SM.hub.getWorldPosition(v3(0, 0, 0))) : null;
  const MINI_NODE = SM ? null : machNode('MiniClaw');
  const MINI = SM || MINI_NODE ? null : gate((() => { const c = makeClaw(1 / 13); world.add(c); return c; })());
  const miniCable = SM ? null : gate(mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), CHROME, world));
  const MINI_TOP = M(0, 2.33, 0);
  const mini = (p, open, o = {}) => { // p: the hub (top of the claw) world position
    if (SM) { // p = where the hub should be: gantry x / z offsets and the drop from its home; open in degrees (38 = rest open)
      SET.setMini(clamp(p.x - MINI_HOME.x, -0.45, 0.45), clamp(p.z - MINI_HOME.z, -0.45, 0.45), clamp(MINI_HOME.y - p.y, 0, 0.85), clamp(open / 38, 0, 1.2), o.flop || 0);
      SM.hub.rotation.set(o.rx || 0, 0, o.rz || 0); return; }
    if (MINI_NODE) { MINI_NODE.parent.updateMatrixWorld(true); MINI_NODE.position.copy(MINI_NODE.parent.worldToLocal(p.clone())); MINI_NODE.rotation.set(o.rx || 0, 0, o.rz || 0); return; }
    show(MINI, miniCable); MINI.position.copy(p); MINI.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); MINI.userData.set(open, o.flop || 0, o.t || 0);
    const top = v3(p.x, MINI_TOP.y, p.z), L = top.y - p.y; miniCable.position.copy(top).add(p).multiplyScalar(0.5); miniCable.scale.set(1, Math.max(0.01, L), 1);
    if (MACHINE) MACHINE.userData.gantry.position.z = p.z - MACH.z;
  };

  // ---- teddy bears in tiny hoodies (cw_bear if loaded; else a plush 0.3 u bear with a separate hoodie). Origin at the feet.
  const furTex = c => noiseTex(64, 64, c, [['rgba(0,0,0,0.25)', 60, 3], ['rgba(255,255,255,0.25)', 40, 2]], c.length);
  const makeBear = (fur = '#b8875a', hood = 0xd02a2a) => {
    if (has('cw_bear')) { const b = place('cw_bear', v3(0, 0, 0), 0, 1, null, { clone: true }); b.traverse(n => { if (n.isMesh && n.material.name === 'HoodiePaint') n.material.color.set(hood); if (n.isMesh && n.material.name === 'Fur') n.material.color.set(fur); });
      const hd = b.getObjectByName('Hoodie'); b.userData = { hoodie: hd, hoodie0: hd.position.clone(), armL: b.getObjectByName('ArmL'), armR: b.getObjectByName('ArmR'), body: b, armSign: 1 }; return b; }
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, map: furTex(fur), roughness: 0.95 }), dk = std(0x1a1210, { roughness: 0.3 }), muz = std(0xe8d0b0, { roughness: 0.9 });
    const sph = new THREE.SphereGeometry(1, 14, 10);
    const bm = mesh(sph, fm, body, [0, 0.1, 0]); bm.scale.set(0.075, 0.09, 0.065);
    const hd = mesh(sph, fm, body, [0, 0.235, 0]); hd.scale.set(0.07, 0.065, 0.062);
    for (const x of [-0.05, 0.05]) { const e = mesh(sph, fm, body, [x, 0.29, 0]); e.scale.setScalar(0.024); }
    const mz = mesh(sph, muz, body, [0, 0.222, 0.05]); mz.scale.set(0.03, 0.022, 0.02);
    mesh(new THREE.SphereGeometry(0.009, 6, 5), dk, body, [0, 0.232, 0.069]);
    for (const x of [-0.026, 0.026]) mesh(new THREE.SphereGeometry(0.009, 6, 5), dk, body, [x, 0.252, 0.056]);
    const arm = side => { const p = new THREE.Group(); p.position.set(0.07 * side, 0.15, 0); body.add(p); const a = mesh(sph, fm, p, [0.012 * side, -0.045, 0]); a.scale.set(0.024, 0.05, 0.024); return p; };
    const armL = arm(-1), armR = arm(1);
    for (const x of [-0.04, 0.04]) { const l = mesh(sph, fm, body, [x, 0.025, 0.015]); l.scale.set(0.028, 0.03, 0.035); }
    // the tiny hoodie: a shell over the body + a hood on the back of the head
    const hoodie = new THREE.Group(); g.add(hoodie); const hm = std(hood, { roughness: 0.85 });
    const sh = mesh(sph, hm, hoodie, [0, 0.11, 0]); sh.scale.set(0.082, 0.082, 0.072);
    const hh = mesh(new THREE.SphereGeometry(1, 12, 8, 0, 2 * PI, 0, PI * 0.6), hm, hoodie, [0, 0.235, -0.012], [-0.6, 0, 0]); hh.scale.set(0.078, 0.07, 0.07);
    mesh(new THREE.TorusGeometry(0.03, 0.007, 6, 12), hm, hoodie, [0, 0.27, -0.06], [0.3, 0, 0]); // the hood's loop (what the prong hooks)
    g.userData = { hoodie, hoodie0: v3(0, 0, 0), armL, armR, body, armSign: -1 }; return g;
  };
  const heroRest = () => { const B = HERO.userData; HERO.position.copy(HERO_P); HERO.rotation.set(-0.25, 0.1, 0.05); B.hoodie.position.copy(B.hoodie0); if (B.armL) B.armL.rotation.z = 0; if (B.armR) B.armR.rotation.z = 0; };
  const HERO_P = M(0.05, 1.38, 0.38);
  const SLOT_P = SET.mini && SET.mini.coin ? (SET.machine.updateMatrixWorld(true), SET.mini.coin.getWorldPosition(v3(0, 0, 0))) : M(0.38, 0.82, 0.69);
  const SCREEN_P = (() => { let p = null; if (SET.machine) SET.machine.traverse(n => { if (!p && n.isMesh && n.material && n.material.name === 'ScreenLive') p = new THREE.Box3().setFromObject(n).getCenter(v3(0, 0, 0)); }); return p || M(0, 2.53, 0.685); })(); // the hero bear: front of the pile, nearest the front glass (where the pile is low)
  const HERO = gate((() => { const b = makeBear('#b8875a', 0xd02a2a); world.add(b); return b; })());
  const PILE = has('cw_claw_machine') ? null : (() => {
    const g = gate(grp(world, M(0, 1.2, 0))); const r = rng(31), FUR = ['#b8875a', '#8a5a3a', '#e8d2b0', '#c89a6a'], HOOD = [0xd02a2a, 0x2c9a3c, 0xf08a1a, 0x8a3ac8, 0xf2c818, 0x2a8ad8];
    for (let k = 0; k < 26; k++) { const b = makeBear(FUR[k % 4], HOOD[k % 6]); const x = -0.48 + (k % 6) * 0.19 + (r() - 0.5) * 0.06, z = -0.45 + Math.floor(k / 6) * 0.21 + (r() - 0.5) * 0.06;
      b.position.set(x, (k % 3) * 0.04 + r() * 0.05, z); b.rotation.set((r() - 0.5) * 1.2, r() * 6, (r() - 0.5) * 1.2); g.add(b); }
    return g;
  })();
  const pile = () => { if (PILE) show(PILE); };

  // ---- the stool (cw_stool, else chrome + red vinyl, seat 0.75), arcade cabinets + neon for the placeholder room
  const STOOL = SET.stool ? null : has('cw_stool') ? gate(place('cw_stool', M(0, 0, 1.5), 0, 1, null, { clone: true })) : (() => {
    const g = gate(grp(world, M(0, 0, 1.5))); mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 8), CHROME, g, [0, 0.36, 0]); mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.05, 18), CHROME, g, [0, 0.03, 0]);
    mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.12, 20), std(0xc82a2a, { roughness: 0.3 }), g, [0, 0.72, 0]); mesh(new THREE.TorusGeometry(0.22, 0.015, 6, 18), CHROME, g, [0, 0.35, 0], [PI / 2, 0, 0]); return g; })();
  // arcade dressing until cw_arcade_room / cw_arcade_cabinet exist: cabinets along the walls, neon strips, a pizza counter
  const AW = ARC_REAL ? 10 : 5.6, AB = ARC_REAL ? -8 : -4.6;   // half width, back wall z of the room in use
  const ARCDRESS = (has('cw_arcade_room') || has('cw_arcade_cabinet')) ? null : (() => {
    const g = gate(grp(world, ARC)); const r = rng(5);
    const cab = (x, z, ry, col) => { const c = grp(g, v3(x, 0, z), ry); mesh(new THREE.BoxGeometry(1.0, 2.5, 0.9), std(col, { roughness: 0.4 }), c, [0, 1.25, 0]);
      const sc = textTex(128, 96, (q, w, h) => { q.fillStyle = '#05050a'; q.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { q.fillStyle = ['#3ff0e0', '#ff4fb8', '#ffd23f'][i % 3]; q.fillRect(r() * w, r() * h, 10, 10); } });
      const m = new THREE.MeshStandardMaterial({ map: sc, emissive: 0xffffff, emissiveMap: sc, emissiveIntensity: 0.9 }); mesh(new THREE.PlaneGeometry(0.7, 0.55), m, c, [0, 1.75, 0.46], [-0.2, 0, 0]);
      mesh(new THREE.BoxGeometry(1.0, 0.3, 0.2), glowM(col, 0.6), c, [0, 2.35, 0.4]); mesh(new THREE.BoxGeometry(0.9, 0.12, 0.5), std(0x1a1a22), c, [0, 1.15, 0.55]); };
    const CC = [0x2a4ad0, 0xd08a1a, 0x8a2ad0, 0x1a9a5a, 0xd02a6a, 0x2aa8c8];
    for (let k = 0; k < 6; k++) cab(-AW + 0.6, AB + 2.2 + k * 1.3, PI / 2, CC[k % 6]);           // along the left wall
    for (let k = 0; k < 7; k++) cab(-AW + 2.8 + k * 1.25, AB + 0.6, 0, CC[(k + 2) % 6]);        // along the back wall
    for (let k = 0; k < 4; k++) cab(AW - 0.6, AB + 2.4 + k * 1.3, -PI / 2, CC[(k + 4) % 6]);    // the right wall, back half
    // the pizza counter (right, front half) with a warm lamp and a menu board
    mesh(new THREE.BoxGeometry(1.2, 1.3, 5.0), std(0x8a3a2a, { roughness: 0.6 }), g, [AW - 1.2, 0.65, AB + 10.5]); mesh(new THREE.BoxGeometry(1.4, 0.1, 5.2), std(0xe8dcc0), g, [AW - 1.2, 1.35, AB + 10.5]);
    const menu = new THREE.MeshStandardMaterial({ map: textTex(256, 160, (q, w, h) => { q.fillStyle = '#1a1410'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffd23f'; q.font = '900 30px Cap'; q.textAlign = 'center'; q.fillText('PIZZA', w / 2, 40); q.fillStyle = '#f4f0e4'; q.font = '700 20px Cap'; ['SLICE ....... 2.50', 'WHOLE ...... 12.00', 'SODA ........ 1.00'].forEach((l, i) => q.fillText(l, w / 2, 80 + i * 26)); }), emissive: 0xffffff, emissiveIntensity: 0.4 });
    menu.emissiveMap = menu.map; mesh(new THREE.PlaneGeometry(2.6, 1.6), menu, g, [AW - 0.1, 3.4, AB + 10.5], [0, -PI / 2, 0], false);
    const np = glowM(0xff3fa8, 2.0), nt = glowM(0x2fe6d8, 2.0), ny = glowM(0xffd23f, 1.6);
    mesh(new THREE.BoxGeometry(2 * AW - 0.6, 0.07, 0.07), np, g, [0, 4.2, AB + 0.2]); mesh(new THREE.BoxGeometry(2 * AW - 0.6, 0.07, 0.07), nt, g, [0, 4.6, AB + 0.2]);
    mesh(new THREE.BoxGeometry(0.07, 0.07, -2 * AB - 0.6), np, g, [-AW + 0.2, 4.2, 0]); mesh(new THREE.BoxGeometry(0.07, 0.07, -2 * AB - 0.6), ny, g, [AW - 0.2, 4.6, 0]);
    const mural = new THREE.MeshStandardMaterial({ roughness: 0.9, map: textTex(1024, 128, (q, w, h) => { q.fillStyle = '#3a1a3a'; q.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { q.fillStyle = ['#ff4fb8', '#3ff0e0', '#ffd23f', '#7b5cff'][i % 4]; q.beginPath(); q.arc(r() * w, r() * h, 6 + r() * 16, 0, 2 * PI); q.fill(); } q.fillStyle = '#ffd23f'; q.font = '900 70px Cap'; q.textAlign = 'center'; q.fillText("PIZZA PETE'S ARCADE", w / 2, 92); }) });
    mesh(new THREE.PlaneGeometry(2 * AW - 1, 1.0), mural, g, [0, 5.3, AB + 0.17], [0, 0, 0], false);
    return g;
  })();
  // an act-local front wall + street window for the shots that look toward the arcade's open front (the real WallFront stays hidden)
  const ARCFRONT = (() => { const g = gate(grp(world, ARC)); const wm = std(0x4a2a4a, { roughness: 0.85 }), F = -AB;
    mesh(new THREE.BoxGeometry(2 * AW, 6.5, 0.3), wm, g, [-AW / 2 - 2.2, 3.25, F + 0.15]).scale.x = (AW - 2.2) / AW;
    mesh(new THREE.BoxGeometry(2 * AW, 6.5, 0.3), wm, g, [AW / 2 + 2.2, 3.25, F + 0.15]).scale.x = (AW - 2.2) / AW;
    mesh(new THREE.BoxGeometry(4.4, 1.2, 0.3), wm, g, [0, 0.6, F + 0.15]); mesh(new THREE.BoxGeometry(4.4, 2.3, 0.3), wm, g, [0, 5.35, F + 0.15]);
    const sq = new THREE.MeshBasicMaterial({ fog: false, map: textTex(256, 160, (q, w, h) => { const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6a6aa8'); gr.addColorStop(0.6, '#e8a878'); gr.addColorStop(1, '#5a4a48'); q.fillStyle = gr; q.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) { q.fillStyle = ['#7a4a3a', '#c8b898', '#5a6a8a'][i % 3]; q.fillRect(i * 44, 70 + (i % 2) * 10, 40, 90); q.fillStyle = '#ffd890'; q.fillRect(i * 44 + 8, 90, 8, 10); q.fillRect(i * 44 + 24, 90, 8, 10); } }) });
    mesh(new THREE.PlaneGeometry(4.4, 3.0), sq, g, [0, 2.7, F + 0.5], [0, PI, 0], false);
    return g; })();
  // the sticker on the glass "3 TRIES - 25c"
  const STICKER = gate(mesh(new THREE.PlaneGeometry(0.36, 0.3), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, map: textTex(240, 200, (c, w, h) => {
    c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 26); c.fill(); c.strokeStyle = '#c8282c'; c.lineWidth = 8; c.stroke();
    c.fillStyle = '#c8282c'; c.textAlign = 'center'; c.font = '900 110px Cap'; c.fillText('3', w / 2, 112); c.font = '900 34px Cap'; c.fillStyle = '#1a1420'; c.fillText('TRIES - 25c', w / 2, 168); }) }), world, [0, 0, 0], [0, 0, 0], false));
  STICKER.position.copy(M(-0.33, 1.42, 0.645));
  const QUARTER = gate(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.01, 18), std(0xd8dce0, { metalness: 0.9, roughness: 0.3, envMap: chromeEnv }), world, [0, 0, 0], [PI / 2, 0, 0]));
  // the pocket linings (two white cloth tabs at his hoodie pocket, on Daniel's torso part)
  const POCKETS = (() => { const g = gate(new THREE.Group()); const tor = CH.dan && CH.dan.P.Torso; if (tor) tor.add(g); const cm = std(0xf4f2ee, { roughness: 0.95 });
    for (const x of [-0.55, 0.55]) mesh(new THREE.BoxGeometry(0.42, 0.55, 0.06), cm, g, [x, -1.15, -0.55], [0.15, 0, 0]); return g; })();

  // ---- kitchen props: the CLAW DAY calendar, the buttered raincoat laid flat, the butter tub, the spatula, cereal, helmet, chairs
  const CAL = gate(mesh(new THREE.PlaneGeometry(0.95, 1.25), new THREE.MeshStandardMaterial({ roughness: 0.9, map: textTex(380, 500, (c, w, h) => {
    c.fillStyle = '#f6f1e4'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a5ac8'; c.fillRect(0, 0, w, 150);
    c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(190, 18); c.lineTo(190, 60); c.moveTo(190, 60); c.lineTo(150, 128); c.moveTo(190, 60); c.lineTo(230, 128); c.strokeStyle = '#ffd23f'; c.lineWidth = 10; c.stroke();
    c.fillStyle = '#fff'; c.font = '900 34px Cap'; c.textAlign = 'left'; c.fillText('OCTOBER', 18, 46);
    c.strokeStyle = '#b8b0a0'; c.lineWidth = 2; for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { c.strokeRect(10 + k * 51, 170 + r * 62, 51, 62); c.fillStyle = '#666'; c.font = '700 16px Cap'; c.fillText(String(r * 7 + k + 1), 14 + k * 51, 188 + r * 62); }
    c.strokeStyle = '#e01818'; c.lineWidth = 7; c.beginPath(); c.ellipse(10 + 3 * 51 + 25, 170 + 2 * 62 + 31, 40, 36, -0.1, 0, 2 * PI); c.stroke();
    c.fillStyle = '#e01818'; c.font = '900 34px Cap'; c.save(); c.translate(150, 470); c.rotate(-0.08); c.fillText('CLAW DAY!!', 0, 0); c.restore(); }) }), world, [0, 0, 0], [0, 0, 0], false));
  CAL.position.copy(KL(-2.6, 2.7, KBACK + 0.03));
  const yellow = std(0xf2c230, { roughness: 0.45 }), butterGloss = std(0xffe9a0, { roughness: 0.12, emissive: 0x332200 });
  const COAT = (() => { // laid flat, front up; origin at the collar centre on the table top; length along +Z
    if (has('cw_raincoat_flat')) return gate(place('cw_raincoat_flat', v3(0, 0, 0), 0, 1, null, { clone: true }));
    const g = gate(new THREE.Group()); world.add(g);
    const body = new THREE.Shape(); body.moveTo(-0.32, 0); body.lineTo(0.32, 0); body.lineTo(0.42, 0.95); body.lineTo(-0.42, 0.95); body.lineTo(-0.32, 0);
    const bg = new THREE.ExtrudeGeometry(body, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); bg.rotateX(PI / 2);
    mesh(bg, yellow, g, [0, 0.07, 0]);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.62, 0.06, 0.2), yellow, g, [s * 0.6, 0.05, 0.16], [0, s * 0.35, 0]);
    mesh(new THREE.BoxGeometry(0.5, 0.06, 0.14), std(0xe0b020, { roughness: 0.45 }), g, [0, 0.08, -0.03]);
    for (let k = 0; k < 3; k++) mesh(new THREE.BoxGeometry(0.05, 0.04, 0.12), std(0x1a1a1a), g, [0.03, 0.1, 0.2 + k * 0.25]);
    const gloss = []; const r = rng(12);
    for (let k = 0; k < 9; k++) { const m = mesh(new THREE.SphereGeometry(1, 10, 6), butterGloss, g, [(r() - 0.5) * 0.6, 0.1, 0.12 + r() * 0.75], [0, r() * 3, 0], false); m.scale.set(0.09 + r() * 0.08, 0.012, 0.03 + r() * 0.03); gloss.push(m); }
    g.userData = { gloss }; return g;
  })();
  const TUB = (() => {
    if (has('cw_butter_tub')) { const t = gate(place('cw_butter_tub', v3(0, 0, 0), 0, 1, null, { clone: true })); t.userData = { full: t.getObjectByName('Full'), empty: t.getObjectByName('Empty') }; return t; }
    const g = gate(new THREE.Group()); world.add(g);
    const lab = new THREE.MeshStandardMaterial({ roughness: 0.5, map: textTex(256, 64, (c, w, h) => { c.fillStyle = '#ffd84a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8282c'; c.font = '900 40px Cap'; c.textAlign = 'center'; c.fillText('BUTTER', w / 2, 46); }) });
    mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.2, 20, 1, true), lab, g, [0, 0.1, 0]); mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.01, 20), std(0xf2f0e8), g, [0, 0.005, 0]);
    const full = mesh(new THREE.SphereGeometry(0.17, 16, 8, 0, 2 * PI, 0, PI / 2), std(0xffe18a, { roughness: 0.25 }), g, [0, 0.16, 0]); full.scale.y = 0.5;
    const empty = new THREE.Group(); g.add(empty); for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(0.05, 0.08, 0.01), std(0xffe18a, { roughness: 0.2 }), empty, [Math.sin(k * 1.6) * 0.17, 0.12, Math.cos(k * 1.6) * 0.17], [0, k * 1.6, 0]);
    g.userData = { full, empty }; return g;
  })();
  const tubState = full => { if (TUB.userData.full) TUB.userData.full.visible = full; if (TUB.userData.empty) TUB.userData.empty.visible = !full; };
  const SPAT = has('cw_spatula') ? gate(place('cw_spatula', v3(0, 0, 0), 0, 1, null, { clone: true })) : (() => {
    const g = gate(new THREE.Group()); world.add(g); mesh(new THREE.BoxGeometry(0.04, 0.3, 0.03), std(0x9a6a3a), g, [0, -0.1, 0]); mesh(new THREE.BoxGeometry(0.13, 0.16, 0.012), CHROME, g, [0, -0.32, 0]);
    mesh(new THREE.BoxGeometry(0.1, 0.06, 0.02), butterGloss, g, [0, -0.36, 0.01]); return g; })();
  const CEREAL = (() => {
    const g = gate(new THREE.Group()); world.add(g); const bowl = std(0x3a7ad8, { roughness: 0.3 });
    mesh(new THREE.SphereGeometry(0.17, 18, 10, 0, 2 * PI, PI / 2, PI / 2), bowl, g, [0, 0.16, 0], [0, 0, 0]).material.side = THREE.DoubleSide;
    mesh(new THREE.CircleGeometry(0.15, 18), std(0xf8f6ee, { roughness: 0.3 }), g, [0, 0.12, 0], [-PI / 2, 0, 0], false);
    const r = rng(2); for (let k = 0; k < 14; k++) mesh(new THREE.TorusGeometry(0.018, 0.008, 5, 10), std(['#f0a020', '#e04040', '#40a040'][k % 3] === undefined ? 0xf0a020 : [0xf0a020, 0xe04040, 0x40a040][k % 3]), g, [(r() - 0.5) * 0.2, 0.13, (r() - 0.5) * 0.2], [PI / 2, 0, r()], false);
    const box = new THREE.MeshStandardMaterial({ roughness: 0.6, map: textTex(128, 192, (c, w, h) => { c.fillStyle = '#e83a2a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23f'; c.font = '900 30px Cap'; c.textAlign = 'center'; c.fillText('LOOPY', w / 2, 40); c.fillText('O\'S', w / 2, 72);
      c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 130, 34, 0, 2 * PI); c.fill(); c.fillStyle = '#f0a020'; c.beginPath(); c.arc(64, 130, 22, 0, 2 * PI); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 130, 10, 0, 2 * PI); c.fill(); }) });
    mesh(new THREE.BoxGeometry(0.32, 0.48, 0.12), [std(0xe83a2a), std(0xe83a2a), std(0xe83a2a), std(0xe83a2a), box, box], g, [-0.42, 0.24, -0.1], [0, 0.3, 0]);
    const spoon = grp(g); mesh(new THREE.BoxGeometry(0.02, 0.008, 0.2), CHROME, spoon, [0, 0, 0.1]); const sb = mesh(new THREE.SphereGeometry(0.03, 10, 6), CHROME, spoon, [0, 0, 0.22]); sb.scale.y = 0.35;
    const ring = mesh(new THREE.TorusGeometry(0.018, 0.008, 5, 10), std(0xf0a020), spoon, [0, 0.012, 0.22], [PI / 2, 0, 0], false);
    g.userData = { spoon, ring }; return g;
  })();
  const HELMET = (() => { // fitted to Daniel's head mesh (HeadMesh-local units), orange, vents, a strap clear of the glasses
    const hm = CH.dan && CH.dan.P.HeadMesh; if (!hm) return null; if (!hm.geometry.boundingBox) hm.geometry.computeBoundingBox();
    const bb = hm.geometry.boundingBox, c = bb.getCenter(v3(0, 0, 0)), sz = bb.getSize(v3(0, 0, 0)), R0 = Math.max(sz.x, sz.z) * 0.62;
    const g = gate(new THREE.Group()); hm.add(g); g.position.set(c.x, c.y + sz.y * 0.12, c.z);
    if (has('cw_bike_helmet')) { place('cw_bike_helmet', v3(0, 0, 0), 0, 1, null, { parent: g }); return g; }
    const om = std(0xf07a1a, { roughness: 0.3 });
    const sh = mesh(new THREE.SphereGeometry(R0, 24, 12, 0, 2 * PI, 0, PI * 0.52), om, g, [0, 0, 0]); sh.scale.set(1, 0.92, 1.08);
    for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(R0 * 0.16, R0 * 0.05, R0 * 1.3), std(0x2a2a2a), g, [(k - 1.5) * R0 * 0.3, R0 * 0.88, 0], [0, 0, (k - 1.5) * 0.25]);
    mesh(new THREE.TorusGeometry(R0 * 1.0, R0 * 0.05, 6, 30, PI * 2), std(0x2a2a2a), g, [0, R0 * 0.03, 0], [PI / 2, 0, 0]);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(R0 * 0.06, sz.y * 0.75, R0 * 0.06), std(0x1a1a1a), g, [s * R0 * 0.98, -sz.y * 0.38, R0 * 0.1]);
    return g;
  })();
  const PIZ_SLICE = (() => { const hm = CH.mia && CH.mia.P.HeadMesh; if (!hm) return null; if (!hm.geometry.boundingBox) hm.geometry.computeBoundingBox();
    const bb = hm.geometry.boundingBox, c = bb.getCenter(v3(0, 0, 0)), sz = bb.getSize(v3(0, 0, 0)); const g = gate(new THREE.Group()); hm.add(g);
    g.position.set(c.x, c.y - sz.y * 0.22, bb.min.z - sz.z * 0.02); // the head mesh faces -Z
    const sh = new THREE.Shape(); sh.moveTo(-0.35, 0); sh.lineTo(0.35, 0); sh.lineTo(0, -0.9); sh.lineTo(-0.35, 0);
    const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false }); const s = sz.x * 0.75;
    const sl = mesh(sg, std(0xf2b040, { roughness: 0.6 }), g, [0, 0, 0], [-PI / 2 - 0.25, PI, 0]); sl.scale.setScalar(s);
    mesh(new THREE.BoxGeometry(0.75 * s, 0.1 * s, 0.14 * s), std(0xc87a3a), g, [0, 0, 0]);
    for (const [x, z] of [[0.1, -0.35], [-0.12, -0.25], [0.02, -0.6]]) mesh(new THREE.CylinderGeometry(0.08 * s, 0.08 * s, 0.03 * s, 10), std(0xb02a20), g, [x * s, 0.05 * s, z * s]);
    return g; })();
  const chairGeo = (() => { const wd0 = std(0x6a9a8a, { roughness: 0.55 }); return (pos, ry) => { const g = gate(grp(world, pos, ry));
    mesh(new THREE.BoxGeometry(0.8, 0.08, 0.8), wd0, g, [0, 0.75, 0]); for (const [x, z] of [[-0.34, -0.34], [0.34, -0.34], [-0.34, 0.34], [0.34, 0.34]]) mesh(new THREE.BoxGeometry(0.07, 0.75, 0.07), wd0, g, [x, 0.375, z]);
    for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), wd0, g, [-0.3 + k * 0.2, 1.2, -0.36]); mesh(new THREE.BoxGeometry(0.8, 0.1, 0.08), wd0, g, [0, 1.65, -0.36]); return g; }; })();
  const DAN_SEAT0 = MAP.kDanSeat ? ml('kDanSeat', KIT, [0, 0, 0]) : TBL.clone().add(v3(0.1, 0, -0.8));
  const KCH = SET.kChairs || null; // sets.js: [0] Daniel's (far side), [1] right, [2] left, [3] near side (its back to the lens)
  const CH_DAN = KCH ? null : chairGeo(DAN_SEAT0, PI);  // Daniel's seat on the far side, facing +Z (the chair's back at -Z)
  const CH_JUMP = has('cw_kitchen_chair') ? gate(place('cw_kitchen_chair', KL(-1.3, 0, 1.3), 0.4, 1, null, { clone: true, shadow: true }))
    : chairGeo(KL(-1.3, 0, 1.3), 0.4);                                // the chair pulled out that Mia jumps off (line 8)
  const CH_MIA = KCH ? null : chairGeo(TBL.clone().add(v3(-0.75, 0, 1.15)), 0);   // Mia's seat on the near side, back to us (line 16)
  const TABLE = (has('bt2_kitchen_table') || KIT_REAL) ? null : (() => { const g = gate(grp(world, TBL)); const tw = new THREE.MeshStandardMaterial({ map: planks(0xa87a4a, 6), roughness: 0.6 });
    mesh(new THREE.BoxGeometry(2.5, 0.1, 1.6), tw, g, [0, TBL_H - 0.05, 0]); for (const [x, z] of [[-1.1, -0.65], [1.1, -0.65], [-1.1, 0.65], [1.1, 0.65]]) mesh(new THREE.BoxGeometry(0.12, TBL_H - 0.1, 0.12), tw, g, [x, (TBL_H - 0.1) / 2, z]);
    const cloth = new THREE.MeshStandardMaterial({ roughness: 0.9, map: textTex(64, 64, (c, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#f4f0e8' : '#d8483a'; c.fillRect(x * 8, y * 8, 8, 8); } }) });
    cloth.map.wrapS = cloth.map.wrapT = THREE.RepeatWrapping; cloth.map.repeat.set(2, 1.3); mesh(new THREE.BoxGeometry(1.0, 0.012, 1.62), cloth, g, [0.2, TBL_H + 0.006, 0]);
    return g; })();
  // the cloud seen through the kitchen window on Claw Day morning (15a): a painted card far outside
  const WINCLOUD = gate(mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshBasicMaterial({ transparent: true, fog: false, map: textTex(512, 200, (c, w, h) => {
    const r = rng(4); for (let k = 0; k < 60; k++) { const x = r() * w, y = 30 + r() * 90, s = 20 + r() * 50; const gr = c.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, 'rgba(40,34,58,0.95)'); gr.addColorStop(1, 'rgba(40,34,58,0)'); c.fillStyle = gr; c.fillRect(x - s, y - s, s * 2, s * 2); }
    const gr = c.createLinearGradient(0, 120, 0, 200); gr.addColorStop(0, 'rgba(255,170,110,0.0)'); gr.addColorStop(1, 'rgba(255,170,110,0.0)'); c.fillStyle = gr; c.fillRect(0, 120, w, 80); }) }), world, [0, 0, 0], [0, 0, 0], false));
  // cw_kitchen_room paints its own sunny street behind the window (in the back wall mesh, z -8.7): the card goes just behind
  // the window opening, in front of that painted street, so the storm cloud fills the top of the window
  WINCLOUD.position.copy(KIT_REAL ? KL(KWIN, 3.9, -7.3) : KL(KWIN, 9, KBACK - 16)); if (KIT_REAL) WINCLOUD.scale.setScalar(0.17);

  // ------------------------------------------------------------------------------------------------ the cast's spots
  const DAN_SEAT = DAN_SEAT0, MIA_SEAT = KCH ? KCH[3].position.clone().add(KIT).add(v3(0, 0, 0.05)) : TBL.clone().add(v3(-0.75, 0, 1.1));
  const STOOL_P = M(0, 0, 1.5), DAN_ARC = M(1.45, 0, 2.1);       // Mia on the stool in front of the machine; Daniel beside her
  // 13a near-far: the lens on Mia's left (-X, the open floor), Daniel deeper in the frame beside the machine, a little off her line
  const A13 = (() => { const cam = STOOL_P.clone().add(v3(-2.5, 1.35, 1.4)), away = STOOL_P.clone().sub(cam).setY(0).normalize(), perp = v3(-away.z, 0, away.x);
    const dan = STOOL_P.clone().add(away.clone().multiplyScalar(2.4)).add(perp.clone().multiplyScalar(1.0)).setY(0); return { cam, dan }; })();
  // 14a: in front of Daniel's face, swung 50 deg toward the open room so Mia is clear of the line
  const A14 = (() => { const f = STOOL_P.clone().sub(DAN_ARC).setY(0).normalize(), a = Math.atan2(f.z, f.x) - 0.87, dir = v3(Math.cos(a), 0, Math.sin(a));
    const cam = DAN_ARC.clone().add(dir.multiplyScalar(4.6)); cam.y = 1.25; return { cam }; })();
  const MOM_KIT = TBL.clone().add(v3(-0.25, 0, -1.25));            // Mom at the far side of the table (line 5)
  const MOM_CTR = KL(-0.4, 0, KBACK + 1.9);
  const MOM16 = KL(-0.8, 0, KBACK + 2.0), DAN16 = KL(1.6, 0, 0.6);  // 16: Mom by the counter, Daniel at the near right corner of the table                         // Mom at the counter, turned to us (15-16)
  const KIDS = SET.KIDS && SET.KIDS.length >= 8 ? SET.KIDS.slice(0, 8) : ['c3', 'c10', 'c13', 'c17', 'c21', 'c7', 'c8', 'c15']; // sets.js kids c24..; else kid-ish bodies scaled down
  const kidScale = id => (SET.KIDS && SET.KIDS.includes(id) ? 1 : ['c7', 'c8', 'c15'].includes(id) ? 0.8 : 0.92);
  const SK = (id, p, ry, o) => { const c = S(id, p, ry, o); c.g.scale.setScalar(kidScale(id)); return c; };
  // register the stand-ins for cues.js (its sound sources: SET handles / node names), only where sets.js has none
  const reg = (k, o, name) => { if (!o) return; if (name && !o.name) o.name = name; if (SET[k] === undefined) SET[k] = o; };
  reg('clawMachine', MACHINE, 'ClawMachine'); reg('miniClaw', MINI, 'MiniClaw'); reg('heroBear', HERO, 'HeroBear'); reg('shoe', SHOE, 'Shoe');
  reg('school', SCH, 'School'); reg('cow', COW, 'Cow'); reg('raincoatFlat', COAT, 'RaincoatFlat'); reg('butterTub', TUB, 'ButterTub');
  reg('spatula', SPAT, 'Spatula'); reg('cereal', CEREAL, 'Cereal'); reg('kitchenChair', CH_JUMP, 'KitchenChair'); reg('pizzaPetes', PIZ, 'PizzaPetes');
  if (MACHINE) { MACHINE.userData.slot.name = 'CoinSlot'; MACHINE.userData.screenMesh.name = 'Screen'; }

  // Kyle at his picnic table: he faces the table (KFWD), the lens works across it
  const KFWD = KTAB.clone().sub(KSEAT).setY(0).normalize(), KSIDE = v3(-KFWD.z, 0, KFWD.x);
  // placed set pieces of the given assets standing within r of p (sets.js's world): a tree in the way of a lens is hidden for
  // that shot only (hideNow). The ring pine at (11.9, 43.4) stands over Kyle's picnic table: hidden in line 6.
  const placedNear = (p, r, names) => { const geo = new Set(); for (const n of names) if (G[n] && G[n].scene) G[n].scene.traverse(m => { if (m.isMesh) geo.add(m.geometry); });
    const out = []; for (const o of world.children) { if (!o.isObject3D) continue; const q = o.position; if (Math.hypot(q.x - p.x, q.z - p.z) > r) continue;
      let hit = false; o.traverse(m => { if (!hit && m.isMesh && geo.has(m.geometry)) hit = true; }); if (hit) out.push(o); } return out; };
  const BENCH_DROP = 0.28; // the sit clip is made for a 0.75 chair; the picnic bench is lower
  const KYLE_TREES = placedNear(KSEAT, 7, ['nt_pine_tall', 'nt_oak', 'nt_oak2', 'nt_birch']).filter(o => Math.hypot(o.position.x - KSEAT.x, o.position.z - KSEAT.z) < 4.5);
  const PT_TOP = has('fs_picnic_table') ? Math.max(0.8, E.assetH('fs_picnic_table')) : 0.98;
  function placeDogs() { const U = DOGS.userData; DOGS.position.set(0, 0, 0); DOGS.rotation.set(0, 0, 0);
    U.tower.position.copy(KSEAT).addScaledVector(KFWD, 0.62).addScaledVector(KSIDE, 0.5).setY(PT_TOP + 0.02);
    U.onTable.position.copy(KSEAT).addScaledVector(KFWD, 0.55).addScaledVector(KSIDE, -0.3).setY(PT_TOP + 0.05);
    U.b1.position.copy(KSEAT).addScaledVector(KFWD, 0.85).addScaledVector(KSIDE, -0.6).setY(PT_TOP + 0.15);
    U.b2.position.copy(KSEAT).addScaledVector(KFWD, 0.9).addScaledVector(KSIDE, -0.45).setY(PT_TOP + 0.15); }
  // the claw's path in the hook (line 0) and in the facts (line 3): hub height over the fountain
  const H_HOOK = (k) => lerp(29, 20, k); // 0b: lowering 29 -> 20
  // the pendulum of last year's swing (4a): pivot in the cloud, the hub sweeping right -> left over the kids
  const SWING_PIV = v3(1.5, 32, 6);

  // ================================================================================================ SHOTS
  const shots = {
    // 0 --- the hook: the town under the cloud; the giant claw comes down; CRASH on "grab"
    0: (u, t, d) => {
      look(LK('claw'), FC0); cloud(1.1 + 0.4 * Math.sin(t * 3));
      const st = CUR.st;
      if (tagIs('grab')) { const k = clamp(st / 0.8); claw(v3(0.2, 15.5 - 1.2 * k, 0.3), lerp(38, 56, ease(clamp(st / 0.35))), { t, rz: 0.03 * Math.sin(t * 1.3) }); glowL.position.set(4, 8, 8); glowL.intensity = 3; cam(); return; }
      if (tagIs('giant')) { const k = clamp(st / (CUR.d - subT('giant'))); claw(v3(0.2, H_HOOK(k), 0.3), 38, { t, rz: 0.04 * Math.sin(t * 0.9), rx: 0.02 * Math.sin(t * 1.1) }); glowL.position.set(6, 18, 10); glowL.intensity = 4; cam(); return; }
      claw(v3(0.2, 30.5 - 0.6 * clamp(t / 1.5), 0.3), 38, { t }); // 0a: the claw just showing out of the funnel
      for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI + 0.3, p = v3(FC0.x + Math.sin(a) * (RIM_R + 2.2), 0, FC0.z + Math.cos(a) * (RIM_R + 2.2)); S('c' + k, p, heading(p, FC0), { t, lookAt: v3(0, 20, 0), lookW: 0.8 }); }
      cam();
    },
    // 1 --- it rises away into the cloud with whatever it took; "you never come back": one small sneaker drops and bounces
    1: (u, t, d) => {
      look(LK('claw'), FC0); cloud(1.0);
      if (tagIs('shoe')) {
        const s0 = subT('shoe'), st = t - s0, tB = wd('back', 0, 0.75) - s0; // it lands on "back"
        const dir = v3(Math.sin(0.33), 0, Math.cos(0.33)), stop = FC0.clone().add(dir.clone().multiplyScalar(RIM_R + 1.0)), from = stop.clone().add(dir.clone().multiplyScalar(0.9)).add(v3(0.25, 0, 0));
        let y, k;
        if (st < tB) { const f = clamp(st / tB); y = 2.6 * (1 - f * f) + 0.0; k = 0; }
        else { const b = st - tB; y = Math.abs(Math.sin(b * 9)) * 0.28 * Math.exp(-b * 5.5); k = clamp(b / 0.55); }
        const p = from.clone().lerp(stop, ease(k)); p.y = y + 0.02;
        show(SHOE); SHOE.position.copy(p); SHOE.rotation.set(st < tB ? st * 6 : 0.15 * Math.sin((st - tB) * 9) * Math.exp(-(st - tB) * 4), 0.33 + PI / 2 + 0.6 * ease(k), st < tB ? st * 3 : 0);
        cam(); return;
      }
      const k = clamp(t / (subT('shoe') || d)); claw(v3(0.2, lerp(14, 27, ease(k)), -0.6), 0, { t, rz: 0.04 * Math.sin(t * 2) }); // closed tight, reeled in
      glowL.position.set(5, 10, 8); glowL.intensity = 3;
      cam();
    },
    // 2 --- "three tries" (the sticker on the glass) / "just like the claw machine at Pizza Pete's"
    2: (u, t, d) => {
      look(LK('arcade'), MACH); machineLive(t, { screen: '3 TRIES - 25c', col: '#ffd23f' }); pile(); show(STICKER, STOOL, ARCDRESS);
      mini(M(0.1, 2.0 + 0.03 * Math.sin(t * 2), 0.05), 38, { t, rz: 0.06 * Math.sin(t * 1.7) }); arcLights();
      if (tagIs('machine')) S('c4', AL(4.4, 0, 3.4), PI * 0.75, { t, hold: 0.4, calm: true }); // somebody at the counter, back to us
      cam();
    },
    // 3 --- "weak grip": the claw rattling as it rises, prongs floppy / "they wobble" / match cut to the mini claw
    3: (u, t, d) => {
      if (tagIs('mini')) { look(LK('arcade'), MACH); machineLive(t); pile(); show(STOOL, ARCDRESS); arcLights();
        mini(M(0.1, 2.02, 0.05), 32, { t, rz: 0.1 * Math.sin(t * 9), rx: 0.05 * Math.sin(t * 7), flop: 0.5 }); cam(); return; }
      look(LK('claw'), FC0); cloud(0.9); cold.position.set(6, 6, 12); cold.intensity = 6; // the cold "facts" fill from below
      if (tagIs('wobble')) { claw(v3(0.2, 16.2, 0.2), 34, { t, rz: 0.11 * Math.sin(t * 8.5), rx: 0.05 * Math.sin(t * 6.3), flop: 0.6 }); glowL.position.set(8, 18, 6); glowL.intensity = 4; cam(); return; }
      const k = clamp(t / subT('wobble')); claw(v3(0.2, lerp(15.2, 17.4, k), 0.2), 30, { t, flop: 1.0, rz: 0.04 * Math.sin(t * 6) });
      glowL.position.set(6, 12, 10); glowL.intensity = 3.5; cam();
    },
    // 4 --- last year (memory grade): it swung at the kids and missed every one; dropped a cow on the school roof; "the cow was fine"
    4: (u, t, d) => {
      CUR.memory = true;
      if (tagIs('cow')) { // 4c on the roof: the cow stands, shakes her head, chews, blinks at the lens on "fine"
        look(LK('day'), COWSPOT); if (SCH) show(SCH); const s0 = subT('cow'), st = t - s0, up = snap(st / 1, 0.05, 3, 0.6);
        show(COW); COW.position.copy(COWSPOT); COW.rotation.set(0, PI * 0.25 + PI, 0); COW.rotation.z = 0.5 * (1 - Math.min(1, up));
        const hd = COW.userData.head, jw = COW.userData.jaw; if (hd) hd.rotation.set(0, 0.35 * Math.sin(st * 9) * Math.exp(-st * 2.5), 0); if (jw) jw.rotation.x = 0.18 * Math.max(0, Math.sin(st * 11));
        claw(COWSPOT.clone().add(v3(0.6, 9 + st * 3, 0.4)), 40, { t, top: COWSPOT.clone().add(v3(0.6, 30, 0.4)) });
        cam(); return;
      }
      if (tagIs('school')) { // 4b: the claw over the school holding the cow by her back, wobbles, lets go on "roof"
        look(LK('day'), COWSPOT); if (SCH) show(SCH);
        const s0 = subT('school'), st = t - s0, tR = wd('roof', 0, 0.8) - s0 - 0.25, drop = st - tR;
        const hub = COWSPOT.clone().add(v3(0.8 - 0.25 * st, 6.4 - 0.5 * Math.min(st, tR), 0.6)), top = COWSPOT.clone().add(v3(1.5, 30, 1.0));
        claw(hub, drop > 0 ? lerp(12, 45, clamp(drop / 0.2)) : 12, { t, rz: 0.1 * Math.sin(st * 7), top, flop: 0.3 });
        show(COW); let cp = hub.clone().add(v3(0, -4.6, 0)), rz = 0.15 * Math.sin(st * 7);
        if (drop > 0) { const f = clamp(drop / 0.42); cp = cp.clone().lerp(COWSPOT, f * f); rz = lerp(rz, 1.25, f); if (f >= 1) { const b = drop - 0.42; cp.y = COWSPOT.y + Math.abs(Math.sin(b * 10)) * 0.25 * Math.exp(-b * 6); } }
        COW.position.copy(cp); COW.rotation.set(0, PI * 0.25 + PI, rz);
        cam(); return;
      }
      // 4a: the swing over the kids, last year (no butter)
      look(LK('day'), v3(1, 0, 4)); const sw = clamp(t / subT('school')), ang = lerp(0.42, -0.34, sw), L = 28.4;
      const hub = SWING_PIV.clone().add(v3(Math.sin(ang) * L, -Math.cos(ang) * L + 0.9, 0)); // the prongs skim just over their heads
      claw(hub, 44, { t, rz: -ang * 0.6, top: SWING_PIV });
      const SP = [[0.2, 4.0], [1.6, 5.2], [3.0, 3.8], [-1.0, 5.6], [4.2, 5.0], [2.4, 6.6], [-0.4, 7.2], [5.2, 6.8]];
      KIDS.forEach((id, k) => { const p = v3(FC0.x + SP[k][0] + RIM_R - 3.6, 0, FC0.z + SP[k][1] + RIM_R - 3.6), near = Math.abs(hub.x - p.x) < 2.6;
        const duck = snap(sw, 0.3 + 0.06 * (p.x - 3) / -4, 5, 0.45) * (1 - snap(sw, 0.75 + k * 0.02, 3, 0.6));
        SK(id, p, heading(p, v3(7, 0, 12)) + (hash(k, 3) - 0.5) * 0.8, { t, scared: 0.8 * clamp(duck), face: duck > 0.3 ? 'scared' : (sw > 0.7 ? 'happy' : 'normal'), lookAt: hub, lookW: 0.7 });
        CH[id].g.position.y -= 0.25 * clamp(duck) * (near ? 1 : 0.6); });
      cam();
    },
    // 5 --- the calendar / moms smear butter on our raincoats / a pinch: too slippery to grab
    5: (u, t, d) => {
      look('office', TBL); kitchen();
      const coatP = TBL.clone().add(v3(-0.05, TBL_H, -0.55)); show(COAT); COAT.position.copy(coatP); COAT.rotation.set(0, 0, 0);
      show(TUB); tubState(true); TUB.position.copy(TBL).add(v3(0.85, TBL_H, -0.3));
      if (tagIs('cal')) { keyLight(KL(-2.6, 2.7, KBACK + 1.8), 2.2, v3(0, 0.6, 0)); cam(); return; }
      const st = CUR.st, mh = MOM_KIT.clone().setY(HEAD.mom);
      if (tagIs('pinch')) { // the pinch: her fingers squirt off the glossy coat (spring pop) and she laughs
        const tG = wd('grab', 0, 0.85) - subT('pinch'), slip = pop(st - tG + 0.12, 5, 0.4);
        S('mom', MOM_KIT, PI, { t, face: st > tG ? 'happy' : 'normal', act: [[0, 'hold', { upper: true, w: 0.7 }]], reach: 0.55 - 0.45 * slip, headX: 0.35, lookAt: coatP, lookW: 0.6 });
        keyLight(coatP, 2.4, v3(0.6, 1.2, 1.6)); cam(); return;
      }
      const stroke = Math.sin(st * 7);
      S('mom', MOM_KIT, PI, { t, face: 'happy', hold: 0.75 + 0.2 * stroke, headX: 0.32, lookAt: coatP, lookW: 0.5, calm: true });
      CH.mom.g.updateMatrixWorld(true); show(SPAT); SPAT.position.copy(handPos('mom', 'R', 1.0)); SPAT.rotation.set(-0.9 + 0.3 * stroke, PI, 0.2);
      keyLight(mh, 2.6, v3(1.0, 0.6, 2.0)); cam();
    },
    // 6 --- Kyle eats twelve hot dogs for breakfast / so he's too heavy to lift (the bench bows, he burps)
    6: (u, t, d) => {
      look('morning', KTAB); if (YARD) show(YARD); if (PTAB) show(PTAB); show(DOGS); placeDogs(); hideNow(...KYLE_TREES);
      const ry = heading(KSEAT, KTAB), seat = KSEAT;
      if (tagIs('up')) {
        const s0 = subT('up'), st = t - s0, tL = wd('lift', 0, 0.85) - s0, up = snap(st / 1, 0.05, 2.6, 0.6);
        const p = seat.clone().sub(KFWD.clone().multiplyScalar(0.5 * Math.min(1, up)));
        S('kyle', p, ry, { t, sit: up < 0.45, face: st > tL ? 'happy' : FC('f_puff', 'normal'), hold: 0.35 * (1 - up), act: st > tL ? [[tL, 'laugh', { upper: true, w: 0.7 }]] : undefined, lookAt: 'cam', lookW: 0.3 });
        if (up < 0.45) CH.kyle.g.position.y -= BENCH_DROP;
        DOGS.userData.held.visible = false; DOGS.userData.tower.rotation.z = 0.03 * Math.sin(st * 3);
        keyLight(seat.clone().setY(2.0), 1.4, KFWD.clone().multiplyScalar(1.6).add(v3(0, 0.8, 0))); cam(); return;
      }
      const st = CUR.st, bite = (st % 0.9) / 0.9, chew = Math.sin(st * 16);
      S('kyle', seat, ry, { t, sit: true, face: FC('f_puff', bite < 0.5 ? 'happy' : 'normal'), hold: 0.55 + 0.3 * Math.max(0, Math.sin(bite * PI)), headX: -0.05 * chew, lookAt: 'cam', lookW: 0.25 });
      CH.kyle.g.position.y -= BENCH_DROP; CH.kyle.g.updateMatrixWorld(true); DOGS.userData.held.visible = true; const hp = handPos('kyle', 'R', 1.0); DOGS.userData.held.position.copy(hp); DOGS.userData.held.rotation.set(0, ry + 0.6, 0);
      keyLight(seat.clone().setY(1.8), 1.6, KFWD.clone().multiplyScalar(1.6).add(v3(0, 0.8, 0))); cam();
    },
    // 7 --- "Me? I'm the most careful kid in town." (Daniel in a bike helmet) / "I wear a helmet to eat cereal."
    7: (u, t, d) => {
      look('office', TBL); kitchen(); show(CEREAL, HELMET); CEREAL.position.copy(DAN_SEAT).add(v3(0, TBL_H, 0.6)); CEREAL.rotation.y = 0;
      const tC = wd('careful', 0, 0.4);
      if (tagIs('spoon')) {
        const s0 = subT('spoon'), st = t - s0, rise = clamp(st / (CUR.d - s0));
        S('dan', DAN_SEAT, PI, { t, sit: true, face: 'normal', hold: 0.25 + 0.55 * ease(rise), headX: 0.12 - 0.1 * rise, calm: true });
        CH.dan.g.updateMatrixWorld(true); const hp = handPos('dan', 'R', 1.0); const sp = CEREAL.userData.spoon; sp.position.copy(CEREAL.worldToLocal(hp.clone())); sp.rotation.set(-0.3, PI, 0);
        keyLight(head('dan'), 2.6, v3(1.4, 0.4, 1.6)); cam(); return;
      }
      S('dan', DAN_SEAT, PI, { t, sit: true, face: t > tC ? 'happy' : 'normal', hold: 0.5, calm: true, lookAt: 'cam', lookW: 0.4 * snap(t / d, tC / d, 3, 0.6) });
      CH.dan.g.updateMatrixWorld(true); const hp = handPos('dan', 'R', 1.0); const sp = CEREAL.userData.spoon; sp.position.copy(CEREAL.worldToLocal(hp.clone())); sp.rotation.set(-1.2, PI, 0);
      keyLight(head('dan'), 2.4, v3(1.2, 0.4, 1.8)); cam();
    },
    // 8 --- "My little sister, Mia," (she runs through, a slice in her mouth) / "is not careful." (she jumps off a chair)
    8: (u, t, d) => {
      look('office', TBL); kitchen(); show(CEREAL, HELMET); CEREAL.position.copy(DAN_SEAT).add(v3(0, TBL_H, 0.6));
      const mh = () => head('mia');
      if (tagIs('jump')) {
        show(CH_JUMP); const s0 = subT('jump'), st = t - s0, dd = CUR.d - s0, top = CH_JUMP.position.clone().add(v3(0, 0.75, 0)), land = KL(-0.9, 0, 2.7);
        const f = clamp((st - 0.08) / 0.42), p = top.clone().lerp(land, f); p.y = lerp(0.75, 0, f) + 0.9 * Math.sin(PI * f);
        const crouch = f >= 1 ? pop(st - 0.5, 4, 0.5) : 0;
        S('mia', p, heading(top, land), { t, face: 'happy', armsUp: f > 0 && f < 1 ? 0.7 : 0.2 * (1 - crouch), fall: f > 0 && f < 1 ? 0.5 : 0, cower: false, scared: 0.0 });
        CH.mia.g.position.y -= 0.25 * crouch; CH_JUMP.rotation.x = -0.25 * snap(st / dd, 0.1, 4, 0.5);
        S('dan', DAN_SEAT, PI, { t, sit: true, face: 'shock', scared: 0.35 * snap(st / dd, 0.15, 5, 0.45), lookAt: mh(), lookW: 0.9 });
        keyLight(KL(-1.0, 1.6, 2.2), 2.2, v3(0.8, 1.0, 2.0)); cam(); return;
      }
      const s1 = subT('jump') || d, k = clamp(t / s1), a = KL(-3.6, 0, 0.8), b = KL(1.6, 0, 3.0);
      walk('mia', a, b, k, t, { speed: 15, face: 'happy' }); show(PIZ_SLICE);
      S('dan', DAN_SEAT, PI, { t, sit: true, face: 'worried', hold: 0.3, lookAt: mh(), lookW: 0.95 });
      keyLight(CH.mia.g.position.clone().setY(1.6), 2.0, v3(1.2, 0.8, 1.6)); cam();
    },
    // 9 --- Pizza Pete's on the square (the neon claw sign) / she spent my quarters (OTS, the quarter, the slot on "machine")
    9: (u, t, d) => {
      if (!tagIs('arc')) {
        look(LK('day'), PIZZA); if (PIZ) show(PIZ);
        walk('c0', PIZZA.clone().add(v3(4.5, 0, 6)), PIZZA.clone().add(v3(4.2, 0, -3)), clamp(t / 1.4), t, { speed: 7 });
        walk('c1', PIZZA.clone().add(v3(6.0, 0, -4)), PIZZA.clone().add(v3(6.3, 0, 4)), clamp(t / 1.4), t, { speed: 7 });
        cam(); return;
      }
      look(LK('arcade'), MACH); pile(); show(STOOL, ARCDRESS, STICKER); arcLights();
      const s0 = subT('arc'), st = t - s0, tM = wd('machine', 0, 0.8) - s0, tQ = 0.45, turn = snap(st, tM - 0.35, 3, 0.6);
      machineLive(t, { coin: st > tM ? 2.2 * Math.exp(-(st - tM) * 2) + 0.3 : 0.25 });
      mini(M(0.1, 2.02, 0.05), 38, { t });
      const dh = DAN_ARC.clone().setY(HEAD.dan), mp = STOOL_P.clone();
      S('mia', mp, lerp(heading(mp, DAN_ARC), 0, Math.min(1, turn)), { t, sit: true, face: 'normal', reach: turn > 0.2 ? 0.0 : 0.0, point: turn > 0.3 ? 0.8 : 0, hold: turn < 0.3 ? 0.55 : 0, lookAt: turn > 0.4 ? M(0.38, 0.8, 0.7) : dh, lookW: 0.9 });
      const sigh = pop(st - 0.1, 3, 0.5);
      S('dan', DAN_ARC, heading(DAN_ARC, mp), { t, face: 'sad', hold: st < tQ + 0.3 ? 0.6 : 0, headX: 0.12 * sigh, lookAt: head('mia'), lookW: 0.8 });
      CH.dan.g.position.y -= 0.03 * sigh;
      // the quarter: from Daniel's hand into her palm, then into the slot on "machine"
      show(QUARTER); CH.mia.g.updateMatrixWorld(true);
      const qa = handPos('dan', 'R', 1.0), qb = handPos('mia', 'R', 1.0), slot = SET.mini && SET.mini.coin ? SET.mini.coin.getWorldPosition(v3(0, 0, 0)) : M(0.38, 0.82, 0.69);
      if (st < tQ) QUARTER.position.copy(qa); else if (st < tQ + 0.25) { const f = (st - tQ) / 0.25; QUARTER.position.copy(qa).lerp(qb, f); QUARTER.position.y += 0.2 * Math.sin(PI * f); }
      else if (st < tM) QUARTER.position.copy(qb).lerp(slot, clamp((st - (tM - 0.4)) / 0.4)); else QUARTER.visible = false, QUARTER.userData._t = -1;
      QUARTER.rotation.set(PI / 2, st * 3, 0);
      cam();
    },
    // 10 --- the prizes were teddy bears in tiny hoodies (through the glass, held reveal onto the hero bear in red)
    10: (u, t, d) => {
      look(LK('arcade'), MACH); machineLive(t); pile(); show(STICKER, ARCDRESS); arcLights(); neonT.position.copy(M(0, 2.1, 0.4)); neonT.intensity = 4;
      mini(M(0.1 + 0.25 * Math.sin(t * 0.6), 2.06, 0.05), 38, { t });
      show(HERO); heroRest();
      cam();
    },
    // 11 --- she never won one ("TRY AGAIN", the claw comes up empty) / and she never cried (Mia THROUGH the glass, watching)
    11: (u, t, d) => {
      look(LK('arcade'), MACH); pile(); show(STOOL, ARCDRESS, HERO); arcLights(); heroRest();
      const fl = Math.floor(t * 4) % 2;
      machineLive(t, { screen: fl ? 'TRY AGAIN' : '', col: '#ff3030' });
      const up = clamp(t / 1.2); mini(M(0.12, lerp(1.62, 2.06, ease(up)), 0.1), lerp(14, 2, up), { t, rz: 0.08 * Math.sin(t * 5) });
      if (tagIs('mia')) {
        hideNow(GLASS_BACK); // hidden for this shot: the lens stands behind the machine
        // QA_STORY: f_watch (dot eyes) made her look like another girl; her own calm face, the one she wears watching the sky
        // claw in 29-30 ("Mia didn't scream"), so the clue and its echo match
        S('mia', STOOL_P, 0, { t, sit: true, face: 'normal', calm: true, lookAt: M(0.12, 1.9, 0.1), lookW: 1 });
        S('dan', DAN_ARC, heading(DAN_ARC, STOOL_P), { t, face: 'normal', calm: true, lookAt: M(0.1, 1.9, 0), lookW: 0.6 });
        // QA_STORY: the teal LED key (3.5 at 0.4 m from her face) and the pink neon blew her face out to white on "never cried":
        // the LED goes back inside the glass, the pink is softer and a warm low key from above the pile lights her calm face
        neonP.position.copy(M(0.0, 2.9, 2.2)); neonP.intensity = 2.4; neonT.position.copy(M(0.0, 2.3, 0.1)); neonT.intensity = 1.4;
        glowL.position.copy(STOOL_P.clone().lerp(M(0.1, 2.4, 0), 0.5).setY(2.5)); glowL.intensity = 1.6;
      }
      cam();
    },
    // 12 --- the grab by the hood (through the front glass) / the bear slides right out of its hoodie / "Arms up."
    12: (u, t, d) => {
      look(LK('arcade'), MACH); machineLive(t); pile(); show(ARCDRESS); arcLights(); neonT.position.copy(M(0.2, 2.0, 0.6)); neonT.intensity = 4;
      show(HERO); const B = HERO.userData, base = HERO_P, h0 = B.hoodie0, sgn = B.armSign;
      const tS = wd('slid', 0, 0.6), tA = wd('arms', 0, 0.85), tH = wd('hood', 0, 0.45);
      // the mini claw: drops onto the hero bear (0-0.8 s), hooks the hood (on "hood"), lifts it back to the top, wobbles;
      // the bear slides out of its hoodie on "slid" (the hoodie stays in the claw) and drops onto the pile, arms up on "arms"
      const HOOK = 0.55;  // hub above the bear's feet when the tips close round the hood loop (tips 0.33 under the hub, loop 0.22 up)
      // QA_STORY: the claw lifted the bear only ~0.16 m (hub home 2.06), so on "slid ... Arms up" the bear landed right under its
      // hoodie and the two overlapped (the clue did not read as "the bear slid out"). It now lifts to just under the gantry
      // (+0.42 above the hook height) so the empty hoodie hangs in the claw with a clear gap over the bear, arms up, below
      const hubLo = base.y + HOOK, hubHi = Math.min(M(0, 2.3, 0).y, Math.max(MINI_HOME ? MINI_HOME.y : hubLo + 0.25, hubLo + 0.42));
      const drop = ease(clamp(t / 0.8)), lift = ease(clamp((t - tH) / 0.6));
      const hubY = lerp(lerp(hubHi, hubLo, drop), hubHi, lift), hub = v3(base.x, hubY, base.z - 0.04), wob = 0.12 * Math.sin(t * 7) * clamp((t - tH) / 0.3);
      mini(hub, t < tH - 0.1 ? 38 : lerp(38, 6, clamp((t - tH + 0.1) / 0.2)), { t, rz: wob, rx: 0.4 * wob });
      if (t < tH) { HERO.position.copy(base); HERO.rotation.set(-0.25, 0.1, 0.05); B.hoodie.position.copy(h0); }
      else {
        const held = v3(base.x, hubY - HOOK, base.z); // where the bear hangs from the claw
        HERO.position.copy(base.clone().lerp(held, lift)); HERO.rotation.set(lerp(-0.25, 0, lift), 0.1, wob * 0.8);
        const sl = clamp((t - tS) / Math.max(0.2, tA - tS)), fallF = clamp((t - tA) / 0.3);
        if (t > tS) { // the body slides down out of the hoodie, the hoodie stays with the claw, then the body drops to the pile
          const bodyY = held.y - 0.2 * ease(sl) - (held.y - 0.2 - base.y) * fallF * fallF;
          HERO.position.y = fallF >= 1 ? base.y + Math.abs(Math.sin((t - tA - 0.3) * 12)) * 0.05 * Math.exp(-(t - tA - 0.3) * 6) : bodyY;
          B.hoodie.position.set(h0.x, h0.y + (held.y - HERO.position.y), h0.z);
          const au = ease(sl); if (B.armL) B.armL.rotation.z = sgn * 2.6 * au; if (B.armR) B.armR.rotation.z = -sgn * 2.6 * au;
        } else { B.hoodie.position.copy(h0); if (B.armL) B.armL.rotation.z = 0; if (B.armR) B.armR.rotation.z = 0; }
      }
      cam();
    },
    // 13 --- Mia clapped like it was her birthday (near-far: Mia claps on the stool, Daniel behind facepalms)
    13: (u, t, d) => {
      look(LK('arcade'), MACH); machineLive(t); pile(); show(STOOL, ARCDRESS, STICKER); arcLights();
      mini(M(0.1, 2.06, 0.05), 38, { t, rz: 0.05 * Math.sin(t * 3) });
      const camP = A13.cam, mp = STOOL_P, dp = A13.dan;
      const tB = wd('birthday', 0, 0.75), fp = snap(t / d, 0.18, 4, 0.5), slide = clamp((t - 0.7) / 0.7);
      S('mia', mp, heading(mp, camP) + 0.35, { t, sit: true, face: 'happy', clap: 1, lookAt: M(0.1, 1.7, 0), lookW: 0.4 });
      CH.mia.g.position.y += 0.05 * Math.abs(Math.sin(t * 9));
      // the facepalm: no such R6 clip; 'drink' brings his right hand up to his face, head down (from 'birthday' on)
      S('dan', dp, heading(dp, mp), { t, face: 'sad', calm: true, act: [[0, 'idle', {}], [Math.max(0.1, tB - 0.5), 'drink', { upper: true, w: 1 }]], headX: 0.3 * fp, lookAt: head('mia'), lookW: 0.5 * (1 - fp) });
      neonP.position.copy(dp.clone().add(v3(-0.5, 3.2, -1.6))); neonP.intensity = 4;
      // QA: arcLights' teal LED key sat 0.3 m from Mia's face on the stool and dyed her skin teal and her shirt green; in 13 it
      // goes back inside the machine's glass and a warm key lights her from the lens side
      neonT.position.copy(M(0, 2.3, 0.1)); neonT.intensity = 1.6; glowL.position.copy(mp.clone().lerp(camP, 0.45).setY(2.6)); glowL.intensity = 2.2; cam();
    },
    // 14 --- "Mia, you're cheering for the BEAR?" (CRASH, the pockets inside out) / "That was my lunch money!" (OTS onto Mia)
    14: (u, t, d) => {
      look(LK('arcade'), MACH); machineLive(t); pile(); show(STOOL, ARCDRESS, STICKER); arcLights();
      mini(M(0.1, 2.06, 0.05), 38, { t });
      const tB = wd('bear', 0, 0.45), pk = pop(t - tB + 0.06, 5, 0.45);
      const dp = DAN_ARC, mp = STOOL_P;
      S('dan', dp, heading(dp, mp) - 0.25, { t, talk: true, face: FC('f_c_angry_open', 'shock'), lookAt: head('mia'), lookW: 0.75 });
      if (t > tB - 0.06) { show(POCKETS); POCKETS.scale.setScalar(Math.max(0.01, Math.min(1.15, pk))); }
      S('mia', mp, tagIs('mia') ? heading(mp, dp) : 0.2, { t, sit: true, face: 'normal', calm: true, hold: tagIs('mia') ? 0.5 * snap(CUR.st, 0.2, 3, 0.6) : 0, lookAt: tagIs('mia') ? head('dan') : M(0.1, 1.9, 0), lookW: 1 }); // QA: in 14b she looks up at him (her face was turned to the machine, away from the OTS)
      neonP.position.copy(dp.clone().add(v3(-0.6, 3.0, -2.2))); neonP.intensity = 5; cam();
    },
    // 15 --- Claw Day morning (the cloud through the window, the light draining) / Mom scrapes the empty tub / ONE raincoat
    15: (u, t, d) => {
      look('office', MOM_CTR); kitchen(); show(WINCLOUD, CAL); const k = clamp(t / d);
      E.sun.intensity *= lerp(1, 0.35, k); E.sun.color.lerp(new THREE.Color(0x9a88d8), k); cold.position.copy(KL(KWIN, 2.6, KBACK + 1.2)); cold.color.set(0xa898ff); cold.intensity = 5 * k + 1.5;
      warm.position.copy(KL(0.5, 4.6, 0)); warm.intensity = 1.6; // the warm ceiling lamp
      const coatP = TBL.clone().add(v3(-0.05, TBL_H, -0.55)); show(COAT, TUB); COAT.position.copy(coatP); tubState(false);
      if (tagIs('one')) { TUB.position.copy(TBL).add(v3(0.55, TBL_H, 0.1)); TUB.rotation.set(0, 0, PI / 2 - 0.2); TUB.position.y += 0.17; cam(); return; }
      TUB.rotation.set(0, 0, 0);
      if (tagIs('mom')) {
        const st = CUR.st, show2 = snap(st / 1, 0.55, 4, 0.5);
        S('mom', MOM_CTR, PI + 0.2, { t, face: 'worried', hold: 0.8, headX: 0.25 * (1 - show2), lookAt: 'cam', lookW: 0.3 * show2 });
        CH.mom.g.updateMatrixWorld(true); const hl = handPos('mom', 'L', 1.0), hr = handPos('mom', 'R', 1.0);
        TUB.position.copy(hl).add(v3(0, -0.12, 0)); TUB.rotation.set(-0.9 * show2, 0, 0); show(SPAT); SPAT.position.copy(hr); SPAT.rotation.set(-1.3 + 0.4 * Math.sin(st * 14) * (1 - show2), PI, 0);
        keyLight(MOM_CTR.clone().setY(HEAD.mom), 2.2, v3(0.8, 0.6, 1.8)); cam(); return;
      }
      TUB.position.copy(TBL).add(v3(0.85, TBL_H, -0.3));
      S('mom', KL(-2.6, 0, KBACK + 1.3), 0, { t, hold: 0.6, headX: 0.3, calm: true }); // at the counter, her back to us
      cam();
    },
    // 16 --- Mom looked at me (OTS onto Mom). I looked at Mia (he turns his head down to her: profile with the glasses)
    16: (u, t, d) => {
      look('office', MOM_CTR); kitchen(true); E.sun.intensity *= 0.4; E.sun.color.set(0x9a88d8); cold.position.copy(KL(KWIN, 2.6, KBACK + 1.2)); cold.color.set(0xa898ff); cold.intensity = 6;
      warm.position.copy(KL(0.5, 4.6, 0.5)); warm.intensity = 1.8;
      const coatP = TBL.clone().add(v3(-0.05, TBL_H, -0.55)); show(COAT, CH_MIA, CEREAL); COAT.position.copy(coatP); CEREAL.position.copy(MIA_SEAT).add(v3(0, TBL_H, -0.62));
      const tI = wd('i', 0, 0.55), tMi = wd('mia', 0, 0.85), turn = snap(t / d, (tI - 0.05) / d, 3, 0.55);
      const momP = MOM16, danP = DAN16;
      S('mom', momP, heading(momP, danP), { t, face: 'sad', calm: true, lookAt: danP.clone().setY(HEAD.dan), lookW: 1 });
      const mh = MIA_SEAT.clone().setY(1.2);
      S('dan', danP, heading(danP, momP), { t, face: t > tMi ? 'normal' : 'worried', calm: true, lookAt: turn > 0.02 ? mh : momP.clone().setY(HEAD.mom), lookW: 1 });
      S('mia', MIA_SEAT, 0, { t, sit: true, face: 'happy', hold: 0.5 + 0.25 * Math.max(0, Math.sin(t * 5)), calm: true });
      keyLight(momP.clone().setY(HEAD.mom), 2.0, v3(0.6, 0.4, 1.6)); cam();
    },
  };
  // -------- small helpers the shots use
  function kitchen(keepNear = false) { if (TABLE) show(TABLE); show(CH_DAN, CAL); if (KCH && !keepNear) hideNow(KCH[3]); // the near chair's back would block the lens
    CLEAR.t = E.T; CLEAR.objs = KCH ? KCH.slice(1, keepNear ? 3 : 4) : [CH_MIA]; }
  function arcLights() { show(ARCFRONT); neonP.position.copy(M(1.6, 3.2, 1.0)); neonP.intensity = 3.5; neonT.position.copy(M(0, 1.9, 1.3)); neonT.intensity = 2.6; prac.intensity = 0; }
  function armTo(id, side, up, out) { const c = CH[id], P = c.P[side === 'R' ? 'ArmR' : 'ArmL']; P.rotation.set(0, 0, 0); P.quaternion.setFromEuler(new THREE.Euler(up, 0, side === 'R' ? out : -out)); }
  // the arcade machine's GlassBack hiding (11b): a gated visibility on the real node (only in the frames 11b marks)
  const GLASS_BACK = (MACHINE && MACHINE.getObjectByName('GlassBack')) || (SET.mini && SET.mini.glassBack) || machNode('GlassBack');

  // ================================================================================================ SUB-SHOTS (camera)
  // Distances AUTHORED for the zoomed-out cut: r = h_mesh / (2 h tan(fov/2)); Daniel 0.46, Mia 0.41, Kyle ~0.50, Mom ~0.535.
  const kl = p => loc(p, KIT), al = p => loc(p, ARC);
  const H = (p, id, dy = 0) => [p.x, p.y + HEAD[id] + dy, p.z];
  const azF = (ry, arel = 0) => ry * DEG + 180 + arel; // the yaw that sees the face of someone with heading ry
  const cowHead = COWSPOT.clone().add(v3(-0.75, 1.9, -0.75));
  const tblTop = TBL.clone().setY(TBL_H);
  const danSeatHead = DAN_SEAT.clone().setY(1.48);    // Daniel seated: head centre (measured)
  const sub = {
    0: [
      { P: [75, 26, 95], P1: [70, 24.5, 90], L: [0, 4, 0], L1: [-2, 5, 0], fov: 44, roll: [0, 1.5] },                                   // 0a aerial: the town under the cloud lid
      { at: 'giant', tag: 'giant', P: [6.5, 1.1, 15], L: [0, 19.5, 0], L1: [0, 18, 0], push: 0.06, fov: 44 },                            // 0b low on the square, looking up: the claw comes down
      { at: 'grab', tag: 'grab', P: [2.6, 0.7, 7.2], L: [0.2, 12.8, 0.3], push: 0.02, fov: 40, crash: 0.3, crashAt: 'grab' },           // 0c straight up under it: CRASH on "grab"
    ],
    1: [
      { P: [4.0, 0.5, 10.5], L: [0, 11, -1], L1: [0, 13.5, -1], push: 0.05, fov: 44 },                                                    // 1a low on the stones: it rises away into the funnel
      { at: 'never', tag: 'shoe', L: (() => { const dir = v3(Math.sin(0.33), 0, Math.cos(0.33)); const p = FC0.clone().add(dir.multiplyScalar(RIM_R + 1.15)); return [p.x, 0.3, p.z]; })(),
        a: 0.33 * DEG + 28, e: 9, r: 2.5, fov: 38, crash: 0.25 },                                                                           // 1b insert: the sneaker drops and bounces (CRASH on the cut)
    ],
    2: [
      { fr: 'ARC', L: al(M(-0.33, 1.42, 0.64)), a: 8, e: -5, r: 2.4, push: 0.1, fov: 38 },                                               // 2a insert: "3 TRIES - 25c" on the glass
      { at: 'just', tag: 'machine', fr: 'ARC', P: al(M(1.55, 1.0, 5.6)), L: al(M(0, 1.75, 0)), push: 0.08, roll: [0, 1.5], fov: 40 },  // 2b the machine, low, the room round it
    ],
    3: [
      { P: [2.0, 1.2, 12.0], L: [0.2, 14.6, 0.2], L1: [0.2, 16.0, 0.2], push: 0.06, roll: [0, -1.5], fov: 40 },                          // 3a low, looking up: the prongs flop (clear of the lantern strings)
      { at: 'they', tag: 'wobble', P: [6.5, 17.2, 5.0], L: [0.2, 14.8, 0.2], push: 0.08, fov: 40 },                                       // 3b in the air beside it: "they wobble"
      { at: 'arcade', tag: 'mini', fr: 'ARC', L: al(M(0.1, 1.86, 0.05)), a: 38, e: 7, r: 0.62, push: 0.08, fov: 40 },                   // 3c match cut: the mini claw, same framing
    ],
    4: [
      { P: [-2.0, 2.2, 15.0], L: [3.2, 2.8, 6.0], L1: [2.0, 3.0, 6.0], fov: 44, roll: [0, 2] },                                            // 4a last year: the swing over the kids (clear of the lamp post)
      { at: 'dropped', tag: 'school', P: [COWSPOT.x + 8.5, COWSPOT.y + 2.9, COWSPOT.z + 11.1], L: [COWSPOT.x + 0.5, COWSPOT.y + 2.0, COWSPOT.z + 0.4], push: 0.06, fov: 42 }, // 4b over the roof: the cow drops onto it
      { at: 'the#1', tag: 'cow', P: [COWSPOT.x + 7.05, COWSPOT.y + 3.2, COWSPOT.z + 5.6], L: [COWSPOT.x, COWSPOT.y + 1.3, COWSPOT.z], push: 0.08, fov: 40 }, // 4c the cow on the roof, fine (whole cow + the roof)
    ],
    5: [
      { tag: 'cal', fr: 'KIT', L: [-2.6, 2.7, KBACK + 0.03], a: 4, e: -6, r: 2.6, push: 0.1, fov: 36 },                                    // 5a insert: CLAW DAY on the calendar
      { at: 'moms', tag: 'mom', fr: 'KIT', L: kl(MOM_KIT.clone().setY(HEAD.mom - 0.2)), a: azF(PI, 22), e: 3, r: 7.0, push: 0.08, fov: 40 }, // 5b Mom butters the coat (head ~16 %)
      { at: 'slippery', tag: 'pinch', fr: 'KIT', P: [3.3, 1.9, 1.8], L: [0.4, 1.55, -2.05], push: 0.1, fov: 40 },                    // 5c the pinch: her fingers squirt off the glossy coat (~20 %)
    ],
    6: [
      { tag: 'eat', P: (() => { const p = KSEAT.clone().addScaledVector(KFWD, 4.3).addScaledVector(KSIDE, 0.9); return [p.x, 1.45, p.z]; })(), L: [KSEAT.x, 1.38, KSEAT.z], push: 0.08, fov: 44 }, // 6a Kyle eats across the table (head ~14 %)
      { at: 'so', tag: 'up', P: (() => { const p = KSEAT.clone().addScaledVector(KFWD, 5.6).addScaledVector(KSIDE, -2.0); return [p.x, 0.55, p.z]; })(), L: (() => { const p = KSEAT.clone().addScaledVector(KFWD, -0.3); return [p.x, 1.45, p.z]; })(), push: 0.06, fov: 44 }, // 6b he heaves himself up (full figure)
    ],
    7: [
      { tag: 'dan', fr: 'KIT', L: kl(danSeatHead.clone().add(v3(0, -0.25, 0))), a: 4, e: 7, r: 4.6, push: 0.08, fov: 40 },                // 7a meet Daniel: helmet, glasses, blue hoodie (14 %)
      { at: 'helmet', tag: 'spoon', fr: 'KIT', L: kl(danSeatHead.clone().add(v3(0, -0.12, 0))), a: 52, e: 7, r: 3.9, push: 0.06, roll: [0, 1], fov: 36 }, // 7b side 3/4: one ring on the spoon (~18 %)
    ],
    8: [
      { tag: 'run', fr: 'KIT', P: [4.4, 1.3, 4.7], L: [-1.0, 1.4, 1.8], trk: ['mia', [0, 1.35, 0], 0.85], push: 0.06, fov: 44 },          // 8a Mia runs through at us (tracking)
      { at: 'not', tag: 'jump', fr: 'KIT', P: [-1.0, 0.75, 7.0], L: [-0.3, 1.6, 0.8], push: 0.06, fov: 44 },                                // 8b she jumps off the chair; Daniel flinches behind
    ],
    9: [
      { P: [PIZZA.x + 15, 1.2, PIZZA.z + 5], L: [PIZZA.x + 4.6, 6.2, PIZZA.z], push: 0.08, fov: 44 },                                       // 9a Pizza Pete's on the square
      // QA: was an OTS 2 m behind Daniel (his back of head 30 % + the blue shoulder boxes over half the frame, Mia's face turned
      // away to the slot). Now from the machine's open right side, 5.7 m off: Mia's face (14.7 %) to the slot, Daniel beside her
      { at: 'quarters', tag: 'arc', fr: 'ARC', P: al(STOOL_P.clone().add(v3(5.05, 2.0, -2.6))),
        L: al(STOOL_P.clone().lerp(DAN_ARC, 0.6).setY(1.42)), L1: al(SLOT_P.clone().lerp(STOOL_P.clone().setY(1.4), 0.35)), fov: 40 },                                                          // 9b OTS behind Daniel onto Mia, then the slot
    ],
    10: [
      { fr: 'ARC', L: al(M(0, 1.6, 0)), L1: al(HERO_P.clone().add(v3(0, 0.15, 0))), a: 4, e: 7, r: 3.0, push: 0.15, fov: 38 },                           // 10a the pile of bears through the glass -> the red one
    ],
    11: [
      { fr: 'ARC', L: al(SCREEN_P.clone().lerp(M(0.1, 2.0, 0.1), 0.5)), a: -12, e: 4, r: 2.9, push: 0.08, fov: 38 },                    // 11a TRY AGAIN on the screen, the claw comes up empty above it
      // QA_STORY: the lens 0.8 m to the right (was x 0.1): the empty claw hung right over her face; now it hangs beside it
      { at: 'and', tag: 'mia', fr: 'ARC', P: al(M(0.9, 2.2, ARC_REAL ? -2.6 : -1.9)), L: al(STOOL_P.clone().setY(1.5)), push: 0.06, fov: 40 }, // 11b Mia through the glass box, watching the claw
    ],
    12: [
      { fr: 'ARC', L: al(HERO_P.clone().add(v3(0, 0.3, 0))), a: 0, e: -2, r: 2.0, push: 0.1, fov: 38 },                                                    // 12a the claw grabs the bear by its hood
      { at: 'slid', tag: 'slid', fr: 'ARC', L: al(HERO_P.clone().add(v3(0, 0.45, 0))), a: 10, e: 2, r: 1.1, push: 0.06, fov: 34 },                         // 12b ECU insert (1 of 3): it slides out of the hoodie
      // QA_STORY: framed 0.15 higher and 0.35 farther for the higher lift: the claw with the empty hoodie AND the bear below
      { at: 'arms', tag: 'arms', fr: 'ARC', L: al(HERO_P.clone().add(v3(0, 0.45, 0))), a: 4, e: 6, r: 1.65, push: -0.12, fov: 34 },                         // 12c "Arms up": pull out, the empty hoodie in the claw
    ],
    13: [
      // QA: the lens was 2.8 m from Mia (21.6 %, her clapping arm boxes over the frame and in front of Daniel's face); now
      // 4.4 m off and a little to the right: Mia 14.4 % claps, Daniel 9.5 % behind her facepalms, both clear
      { fr: 'ARC', P: al(STOOL_P.clone().add(v3(-3.3, 1.6, 2.64))), L: al(STOOL_P.clone().lerp(A13.dan, 0.45).setY(1.55)), L1: al(STOOL_P.clone().lerp(A13.dan, 0.5).setY(1.6)), push: 0.06, roll: [0, 1.5], fov: 44 }, // 13a near-far: Mia claps, Daniel facepalms behind
    ],
    14: [
      { fr: 'ARC', P: al(A14.cam), L: al(DAN_ARC.clone().setY(1.45)), fov: 40, crash: 0.25, crashAt: 'bear' }, // 14a Daniel, CRASH on "BEAR"
      // QA: was 2.9 m behind him (back of head 20-24 %, the blue arm boxes over the lower half): now 4.3 m behind his right
      // shoulder and above it (his head 15 % at the left edge, her face 12 % clear, looking up at him)
      { at: 'that', tag: 'mia', fr: 'ARC', P: al(STOOL_P.clone().add(v3(5.65, 2.6, -0.6))),
        L: al(STOOL_P.clone().add(v3(0.05, 1.3, 0))), push: 0.06, fov: 40 },                                                                              // 14b OTS (his left shoulder) onto Mia, palm up
    ],
    15: [
      { tag: 'win', fr: 'KIT', P: [KWIN + 0.9, 2.1, 2.2], L: [KWIN, 3.3, KBACK], push: 0.08, fov: 44 },                              // 15a Claw Day: the cloud through the window
      { at: 'mom', tag: 'mom', fr: 'KIT', P: kl(MOM_CTR.clone().add(v3(1.1, 2.55, 6.3))), L: kl(MOM_CTR.clone().setY(HEAD.mom - 0.3)), push: 0.08, fov: 40 }, // 15b Mom scrapes the empty tub (over the table, ~16 %)
      { at: 'one', tag: 'one', fr: 'KIT', L: kl(tblTop.clone().add(v3(-0.05, 0.05, -0.2))), a: 15, e: 45, r: 3.0, push: 0.1, fov: 40 },  // 15c ONE buttered coat
    ],
    16: [
      // QA: was 1.8 m behind his head (the back of his head 41 % of the frame, a black blob over the right half): now 4.2 m
      // back over his right shoulder (his head 19 % in the lower-left corner, Mom 9 % centred, the table and the one coat)
      { fr: 'KIT', P: kl(DAN16.clone().add(v3(2.57, 2.3, 3.26))), L: kl(MOM16.clone().add(v3(0.4, 1.95, 0.85))), push: 0.08, fov: 36 },   // 16a OTS (his right shoulder) onto Mom
      // QA_STORY: was a single on Daniel (he turned his head down to the left, to a Mia who was never in the frame on "I looked at
      // Mia"). Now from over Mom's head at the counter (her view): Daniel looks down at Mia, Mia grins over her cereal, the one
      // buttered coat on the table between them · dan ~15 %, mia ~13 %
      { at: 'i', tag: 'look', fr: 'KIT', P: kl(DAN16.clone().add(v3(-1.99, 3.4, -4.56))), L: kl(DAN16.clone().add(v3(-0.59, 1.15, -0.26))), push: 0.05, fov: 40 }, // 16b he looks down at Mia
    ],
  };

  // SOUND: cues.js owns every cue (it gates each object sound on its source being in frame and ignores act cues), so this
  // act pushes none; its stand-ins are registered below under the SET handles / node names cues.js looks for.
  return { lines: [0, 16], shots, sub };
}
