// s15 "Every Raindrop = 1 Year" - THE STORY SETS (web/story/m15/sets15.js). Sets part, called by world15.js after the town, the
// arcades and the interiors exist. Every rig here is a PURE FUNCTION of its argument (a rig time / a level); ST.reset13 hooks put
// everything back every frame, so a shot that does not ask gets the resting state.
//
//   MR. HOBBS' HAT (3)      ho_tophat lying UPSIDE DOWN on the wet cobbles at MAP.Hat (crown down, opening up, a slight tip),
//                           by the first puddle. SET.hat15(fill, o): fill 0..1 = the rain water inside spreading over the
//                           opening (the model's brim is a solid disc); rain-drop ripples on the water (pure of E.T, o.k = rain intensity, 0 = calm).
//                           Rest: fill 0.35, ripples on. MAP.HatTop = the opening's centre (a lens target for the overhead).
//   THE CEILING CRACK (15)  SET.crack15(dt): dt = seconds since 'cracked' (< 0 = intact). A branching crack grows out from the
//                           point over Daniel's pillow (MAP.Crack) in 0.7 s (revealed along its length: alphaTest on an ordered
//                           alpha map, no pop), a damp stain spreads round it, three plaster flakes fall beside the bed (floor),
//                           and from 0.6 s a drop swells at the crack. Rest: no crack.
//   THE FAT DROP (16-17)    SET.fatDrop15(dt, o): dt = seconds since 'fell'. dt < 0 (from -0.9): the bead hangs at the crack and
//                           swells; 0 .. o.dur (0.9): it falls straight down (gravity curve, stretched along the fall) to o.to
//                           (default MAP.FatDropTo = 0.18 above Daniel's face on his pillow); returns { p, u (0..1), done }. After
//                           done it is hidden (the shot does the splash / shimmer). o.to = Mia's arm point on line 17.
//   THE LIVING ROOM (11-13, 24)  s8's gd_living_room at MAP.Living (360, 0, 0): couch, coffee table, rug, a floor lamp + the
//                           ceiling lamp, a sideboard under THE BABY PHOTOS (3 frames on the back wall, MAP.Photos[i] = { p (the
//                           photo centre), n (its normal), w, h }) and THE RADIO on the sideboard (MAP.Radio). The room's own two
//                           old photos get baby photos too. Rain falls in the front yard outside its windows.
//                           SET.photos15 = { stage: [fn x3], tex: [], set(i, tex), bake(i) }: the photos are BAKED at boot
//                           (ST.boot15, after the cast) from the 3D babies: baby Daniel (age 1, glasses) + "the little girl" = Mia
//                           at 6 holding his hand (garden, the stoop, the arcade). The cast part may replace stage[i] in cast15()
//                           (it runs first); each stage(E) places the characters (S(), SET.age15 ...) and returns { cam, look }.
//   THE RADIO (13)          procedural 50s set (arched cream cabinet, speaker grille, glowing tuning dial with a needle, two
//                           knobs). SET.radio15(k, o): k 0..1 the dial glow + a warm light (talking: o.talk pulses it on E.T).
//                           A second one on the kitchen counter (MAP.RadioKitchen), the same rig.
//   THE PORCH               at the home's door: the raincoat hook (bt2_raincoat_hook: "Mom grabbed her raincoat") on the front
//                           wall (MAP.CoatHook), an umbrella stand with furled umbrellas, a warm porch lamp (practical).
//   UMBRELLAS EVERYWHERE    furled umbrellas hung on arcade posts and in stands by the doors (static dressing; the held / open /
//                           flying umbrella is SET.fx15.umbrella). MAP.Walk15 = the townspeople's spots: [{ a, b, open, side }]
//                           (arcade lanes: umbrella closed on the arm; street crossings: open).
//   THE FLASHBACK YARD (20-21)  the home's front garden by day (look rflash): a baby blanket on the lawn, a rubber duck, a ball, a
//                           toy bucket. MAP.FlashYard (world15), MAP.FlashCrawl = { a (under the roofed path), b (out in the open) }.
export function sets15(E, ST, U, R) {
  const { THREE, v3, PI, world, SET } = E;
  const MAP = SET.MAP, H = (a, b) => E.hash(a, b), HZ = SET.HZ;
  const { M, merge } = U;
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const sm = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lb = ob => { ob.updateMatrixWorld(true); return new THREE.Box3().setFromObject(ob); };
  const ringT = E.canvasTex(128, 128, (g, w) => { g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 7; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 8, 0, 2 * PI); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 22, 0, 2 * PI); g.stroke(); });

  // ================================================================================================ MR. HOBBS' HAT
  {
    MAP.Hat = v3(0.5, 0, -12.75);
    const HS = 0.62;                                                  // (review 1) at scale 1 the brim was 1.2 m wide: a giant's hat next to a 1.95 boy
    const hat = E.place('ho_tophat', v3(0, 0, 0), 0, HS); hat.name = 'HobbsHat15';
    // measure the crown (its outer radius in the middle of its height) on the upright model
    let rIn = 0.26, hH = 0.64; { const b = lb(hat); hH = b.max.y - b.min.y; let rmax = 0;
      hat.traverse(n => { if (!n.isMesh) return; const P = n.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) * HS - b.min.y; if (y > hH * 0.3 && y < hH * 0.75) rmax = Math.max(rmax, Math.hypot(P.getX(i), P.getZ(i))); } });
      rmax *= HS; if (rmax > 0.06) rIn = rmax - 0.02; }
    // the model closes its opening with a lining disc (HatInside): opened up (hidden) and the felt made two-sided, so the
    // crown reads as a hollow cup the rain fills
    hat.traverse(n => { if (!n.isMesh) return; const ms = (Array.isArray(n.material) ? n.material : [n.material]).map(m => { const c = m.clone(); if (/HatInside/.test(m.name)) c.visible = false; else c.side = THREE.DoubleSide; return c; });
      n.material = Array.isArray(n.material) ? ms : ms[0]; });
    const tip = 0.07, by0 = lb(hat).min.y;
    hat.rotation.set(PI + tip, 0.4, 0); hat.position.set(MAP.Hat.x, 0, MAP.Hat.z); hat.updateMatrixWorld(true);
    const b1 = lb(hat); hat.position.y += 0.022 - b1.min.y;          // the crown rests on the cobbles (street top 0.025)
    hat.updateMatrixWorld(true);
    // the axis: from the crown (bottom) to the opening (top), world
    const axB = v3(0, (by0 + hH * 0.93) / HS, 0).applyMatrix4(hat.matrixWorld), axT = v3(0, (by0 + hH * 0.03) / HS, 0).applyMatrix4(hat.matrixWorld);   // (upside down: the crown top is down)
    MAP.HatTop = axT.clone();
    const wM = new THREE.MeshStandardMaterial({ color: 0x1e2a36, roughness: 0.04, metalness: 0.35, envMapIntensity: 1.4, transparent: true, opacity: 0.92 });
    const water = new THREE.Mesh(new THREE.CircleGeometry(1, 28), wM); water.rotation.x = -PI / 2; water.name = 'HatWater15'; world.add(water);
    const rM = new THREE.MeshBasicMaterial({ map: ringT, transparent: true, depthWrite: false, opacity: 0.7, color: 0xcfdcf0, polygonOffset: true, polygonOffsetFactor: -4 });
    const rings = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), rM.clone()); m.rotation.x = -PI / 2; m.renderOrder = 6; world.add(m); return m; });
    // (the model's brim is a SOLID disc over the opening, so the water cannot sink inside it: it lies on the brim's top within the
    //  crown's radius, a dark wet pool that SPREADS with fill (r 0.35 -> 1 x the crown) and brims over at 1)
    const brimTop = lb(hat).max.y + 0.004;
    SET.hat15 = (fill = 0.35, o = {}) => { const f = clamp01(fill), c = axT.clone(); c.y = brimTop;
      water.position.copy(c); const r = rIn * (0.35 + 0.65 * f); water.scale.setScalar(r); wM.polygonOffset = true; wM.polygonOffsetFactor = -3;
      const k = o.k ?? 0.8;
      rings.forEach((m, i) => { const P = 0.55 + 0.17 * i, ph = (E.T / P + H(i, 5)) % 1, n = Math.floor(E.T / P + H(i, 5));
        const a = H(i * 31 + n, 7) * 2 * PI, d = Math.sqrt(H(i * 37 + n, 8)) * r * 0.55;
        m.position.set(c.x + Math.cos(a) * d, c.y + 0.004, c.z + Math.sin(a) * d); const s = (0.04 + ph * r * 0.9); m.scale.set(s, s, 1);
        m.material.opacity = 0.75 * (1 - ph) * clamp01(k * 1.4); m.visible = k > 0.02; });
      return { top: c }; };
    ST.reset13.push(() => SET.hat15(0.35, { k: 0 }));
    SET.hat15Obj = hat;
  }

  // ================================================================================================ THE CEILING CRACK + THE FAT DROP
  if (MAP.BedDan) {
    const bd = MAP.BedDan, CY = 5.455;
    const C = MAP.Crack = v3(bd.head.x, CY, bd.head.z + 0.45);
    MAP.FatDropTo = v3(bd.head.x, bd.head.y + 0.42, bd.head.z + 0.45);
    // the crack: ordered alpha (bright = early) + a dark colour, drawn once
    const segs = []; { const walk = (x, y, a, len, w, s0, depth, seed) => { let px = x, py = y, s = s0;
        const n = Math.round(len / 9); for (let i = 0; i < n; i++) { a += (H(seed, i) - 0.5) * 0.9; const nx = px + Math.cos(a) * 9, ny = py + Math.sin(a) * 9; s += 9;
          segs.push([px, py, nx, ny, Math.max(1, w * (1 - i / n)), s]); px = nx; py = ny;
          if (depth < 2 && H(seed, i + 50) < 0.13) walk(px, py, a + (H(seed, i + 60) < 0.5 ? 1 : -1) * (0.6 + 0.5 * H(seed, i + 70)), len * 0.45, w * 0.6, s, depth + 1, seed * 3 + i); } };
      for (let k = 0; k < 5; k++) walk(256, 256, k * 2 * PI / 5 + H(k, 90) * 0.8, 150 + 80 * H(k, 91), 7, 0, 0, 100 + k); }
    const smax = Math.max(...segs.map(s => s[5]));
    const crackA = E.canvasTex(512, 512, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.lineCap = 'round';
      for (const [x0, y0, x1, y1, w, s] of segs) { const v = Math.round(255 * (1 - 0.97 * s / smax)); g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } });
    crackA.colorSpace = THREE.NoColorSpace;
    const crackM = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.9, alphaMap: crackA, alphaTest: 0.999, transparent: false, polygonOffset: true, polygonOffsetFactor: -4, side: THREE.DoubleSide });
    const crack = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), crackM); crack.rotation.x = PI / 2; crack.position.copy(C); crack.visible = false; crack.name = 'Crack15'; world.add(crack);
    SET.crack15m = crack;
    const stainT = E.canvasTex(256, 256, (g, w) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, w); for (let k = 0; k < 6; k++) { const x = w / 2 + (H(k, 3) - 0.5) * 70, y = w / 2 + (H(k, 4) - 0.5) * 70, r = 50 + 60 * H(k, 5);
        const rg = g.createRadialGradient(x, y, 4, x, y, r); rg.addColorStop(0, 'rgba(255,255,255,0.55)'); rg.addColorStop(0.8, 'rgba(255,255,255,0.25)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, w); } });
    const stainM = new THREE.MeshStandardMaterial({ color: 0x4a3a2a,   // (review 1: 0x7a6a50 vanished on the tan ceiling)
      alphaMap: stainT, transparent: true, opacity: 0, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide });
    const stain = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), stainM); stain.rotation.x = PI / 2; stain.position.copy(C).y -= 0.001; stain.visible = false; world.add(stain);
    const flakeM = M(0xeee8dc, { roughness: 0.95 });
    const flakes = [0, 1, 2].map(i => { const g = new THREE.BoxGeometry(0.16 + 0.08 * H(i, 1), 0.035, 0.12 + 0.06 * H(i, 2)); const m = new THREE.Mesh(g, flakeM); m.visible = false; m.castShadow = true; world.add(m); return m; });
    const dropM = new THREE.MeshStandardMaterial({ color: 0xbfdcff, roughness: 0.02, metalness: 0.2, emissive: 0x2a4a70, emissiveIntensity: 0.6, transparent: true, opacity: 0.9, envMapIntensity: 2 });
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), dropM); drop.visible = false; drop.name = 'FatDrop15'; world.add(drop);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); glint.position.set(-0.03, 0.035, 0.05); drop.add(glint);
    const bedHalf = (bd.w || 1.4) / 2 / 0.8 + 0.35;
    SET.crack15 = (dt) => { if (!(dt >= 0)) return; const k = sm(0, 0.7, dt) * 0.985 + 0.012 * clamp01(dt / 0.05);
      crack.visible = true; crackM.alphaTest = Math.max(0.004, 1 - k); stain.visible = true; stainM.opacity = 0.75 * sm(0.2, 2.2, dt); stain.scale.setScalar(0.4 + 0.6 * sm(0.1, 2.2, dt));
      flakes.forEach((m, i) => { const t0 = 0.12 + 0.17 * i, tau = dt - t0; if (tau < 0) return; m.visible = true;
        const side = i % 2 ? 1 : -1, x = C.x + side * (bedHalf + 0.15 * H(i, 9)), z = C.z + (H(i, 10) - 0.5) * 0.8, y0 = CY - 0.04, yL = 0.02, tf = Math.sqrt(2 * (y0 - yL) / 12);
        const u = Math.min(tau, tf), p = u / tf;
        m.position.set(C.x + (x - C.x) * p, Math.max(yL, y0 - 6 * u * u), C.z + (z - C.z) * p); m.rotation.set(u * 9 * (H(i, 11) - 0.3), u * 4, u * 7 * (H(i, 12) - 0.5)); if (tau >= tf) m.rotation.set(0, H(i, 13) * 3, 0); });
      if (dt > 0.6) { const g = sm(0.6, 1.8, dt); drop.visible = true; drop.position.set(C.x, CY - 0.02 - 0.06 * g, C.z); drop.scale.set(0.35 + 0.5 * g, (0.35 + 0.5 * g) * (1 + 0.25 * g), 0.35 + 0.5 * g); } };
    SET.fatDrop15 = (dt, o = {}) => { const to = o.to || MAP.FatDropTo, dur = o.dur ?? 0.9, y0 = CY - 0.12;
      if (dt < -0.9) return { p: v3(C.x, y0, C.z), u: 0, done: false };
      drop.visible = true;
      if (dt < 0) { const g = 1 + dt / 0.9; drop.position.set(C.x, y0 + 0.03 * (1 - g) + 0.008 * Math.sin(E.T * 23), C.z); drop.scale.set(0.85 + 0.15 * g, (0.85 + 0.15 * g) * (1.1 + 0.25 * g), 0.85 + 0.15 * g); return { p: drop.position.clone(), u: 0, done: false }; }
      const u = clamp01(dt / dur), e = u * u;
      drop.position.set(C.x + (to.x - C.x) * e, y0 + (to.y - y0) * e, C.z + (to.z - C.z) * e); drop.scale.set(1 - 0.18 * u, 1 + 1.3 * u, 1 - 0.18 * u);
      drop.lookAt(drop.position.clone().add(v3(to.x - C.x, 0.0001, to.z - C.z))); drop.rotation.set(0, 0, 0);
      if (u >= 1) drop.visible = false;
      return { p: drop.position.clone(), u, done: u >= 1 }; };
    ST.reset13.push(() => { crack.visible = stain.visible = drop.visible = false; crack.position.copy(C); for (const f of flakes) f.visible = false; });
  }

  // ================================================================================================ THE RADIO (factory)
  const radioDial = new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffb050, emissiveIntensity: 0.5, roughness: 0.4,
    map: E.canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#f4dca0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a4a20'; g.lineWidth = 2; g.strokeRect(3, 3, w - 6, h - 6);
      g.fillStyle = '#5a3a18'; g.font = 'bold 18px DejaVu Sans, sans-serif'; g.textAlign = 'center';
      for (let i = 0; i < 7; i++) { const x = 22 + i * 35; g.fillRect(x, 18, 2, i % 2 ? 10 : 16); g.fillText(String(55 + i * 20), x, 62); }
      g.fillStyle = '#c0281e'; g.fillRect(150, 10, 5, h - 20); }) });
  const radios = [];
  const makeRadio = (p, ry, s = 1) => { const L = [], G = new THREE.Group(); G.position.copy(p); G.rotation.y = ry; G.scale.setScalar(s); world.add(G);
    const W = 0.78, Hh = 0.42, D = 0.3;
    const cab = M(0xe8d8b8, { roughness: 0.35 }), trim = M(0x8a3a2a, { roughness: 0.4 }), knobM = M(0x3a2a20, { roughness: 0.3 }), chrome = M(0xd0d4d8, { metalness: 0.8, roughness: 0.25 });
    const bx = (w, h, d, x, y, z, m) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); L.push([g, m]); };
    bx(W, Hh, D, 0, 0.04 + Hh / 2, 0, cab);
    { const g = new THREE.CylinderGeometry(W / 2, W / 2, D, 28, 1, false, -PI / 2, PI); g.rotateX(PI / 2); g.rotateZ(0); g.scale(1, 0.32, 1); g.translate(0, 0.04 + Hh, 0); L.push([g, cab]); }
    bx(W + 0.02, 0.035, D + 0.02, 0, 0.04 + 0.018, 0, trim);                                   // base trim
    for (const s2 of [-1, 1]) bx(0.08, 0.04, 0.22, s2 * (W / 2 - 0.08), 0.02, 0, knobM);         // feet
    // the grille (left), the dial (right), knobs, a chrome strip
    const grT = E.canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1e14'; for (let y = 10; y < h - 6; y += 12) g.fillRect(8, y, w - 16, 6); });
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.3), new THREE.MeshStandardMaterial({ map: grT, roughness: 0.8 })); gr.position.set(-0.17, 0.04 + Hh * 0.52, D / 2 + 0.002); G.add(gr);
    const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.105), radioDial); dial.position.set(0.2, 0.04 + Hh * 0.68, D / 2 + 0.003); G.add(dial);
    for (const x of [0.12, 0.28]) { const g = new THREE.CylinderGeometry(0.035, 0.04, 0.05, 14); g.rotateX(PI / 2); g.translate(x, 0.04 + Hh * 0.3, D / 2 + 0.02); L.push([g, knobM]); }
    bx(W * 0.96, 0.018, 0.01, 0, 0.04 + Hh * 0.9, D / 2 + 0.002, chrome);
    U.merge(L, G, { name: 'Radio15' });
    radios.push({ G, top: v3(0, 0.04 + Hh + W * 0.16, 0), dialP: dial });
    return G; };
  const radioLight = { k: 0.25 };
  SET.radio15 = (k = 1, o = {}) => { const pulse = o.talk ? 0.75 + 0.25 * Math.sin(E.T * 17) * Math.sin(E.T * 5.3) : 1; radioLight.k = k;
    radioDial.emissiveIntensity = 0.35 + 1.7 * k * pulse;
    if (k > 0.05) for (const r of radios) { r.dialP.updateMatrixWorld(true); const p = r.dialP.getWorldPosition(v3()); SET.light13(p.add(v3(0, 0.1, 0)), { c: 0xffb460, I: 2.2 * k * pulse, d: 3.2, pri: 2 }); } };
  ST.reset13.push(() => { radioDial.emissiveIntensity = 0.5; radioLight.k = 0.25; });

  // ================================================================================================ THE LIVING ROOM (+ the baby photos)
  {
    const L0 = MAP.Living = v3(360, 0, 0);
    const RS = 0.75;                                       // s8's room is built for bigger avatars: 0.75 = ceiling 3.94 over Daniel's 1.95
    const lr = E.place('gd_living_room', L0.clone(), 0, RS); SET.livingRoom = lr;
    const Lp = (x, z, y = 0) => v3(L0.x + x * RS, L0.y + y, L0.z + z * RS);
    const BW = -6.38 * RS;                                 // the back wall's inner face (local z)
    MAP.LivingBox = { x0: L0.x - 7.83 * RS, x1: L0.x + 7.83 * RS, z0: L0.z + BW, z1: L0.z + 6.18 * RS, ceil: 5.25 * RS };
    const couch = E.place('gd_couch', Lp(0.2, 2.2), PI, 0.62);
    E.place('gd_coffee_table', Lp(0.2, -0.6), 0, 0.6);
    E.place('in_rug', Lp(0.2, 0.0, 0.012), 0, 1.15);
    E.place('in_lamp_floor', Lp(-5.9, -5.6), 0.3, 0.9);
    E.place('in_plant_pot', Lp(5.9, -5.7), 0.5, 0.9);
    E.place('in_bookshelf_full', Lp(7.83 - 0.4, -2.6), -PI / 2, 0.95);
    if (E.G.in_ceiling_lamp) E.place('in_ceiling_lamp', Lp(0.2, 0.4, 5.25 * RS), 0, 0.8);
    MAP.LivingCouch = { p: Lp(0.2, 2.2, 0), ry: PI, o: couch };
    // the sideboard under the photos (a long low cabinet: drawers, brass pulls, legs), THE RADIO on it
    const sideTop = 1.12, SW2 = 3.6, SD = 0.56, sz = L0.z + BW + SD / 2 + 0.02;
    { const L = [], wd = M(0x7a5234, { map: U.grainTex ? U.grainTex(41, [150, 100, 64]) : null, roughness: 0.6 }), br = M(0xc8a050, { metalness: 0.8, roughness: 0.3 });
      const bx = (w, h, d, x, y, z, m) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); L.push([g, m]); };
      bx(SW2, 0.08, SD + 0.04, L0.x, sideTop - 0.04, sz, wd); bx(SW2 - 0.06, 0.78, SD, L0.x, sideTop - 0.08 - 0.39, sz, wd);
      for (const sx of [-1, 1]) for (const sz2 of [-1, 1]) bx(0.07, 0.28, 0.07, L0.x + sx * (SW2 / 2 - 0.12), 0.14, sz + sz2 * (SD / 2 - 0.08), wd);
      for (let k = 0; k < 4; k++) { const x = L0.x - SW2 / 2 + SW2 * (k + 0.5) / 4; bx(SW2 / 4 - 0.06, 0.7, 0.02, x, sideTop - 0.47, sz + SD / 2 + 0.005, M(0x8a6040, { roughness: 0.55 })); bx(0.2, 0.03, 0.03, x, sideTop - 0.2, sz + SD / 2 + 0.03, br); }
      U.merge(L, world, { name: 'Sideboard15' }); }
    makeRadio(v3(L0.x + 1.0, sideTop, sz + 0.02), -0.18, 0.9);
    MAP.Radio = v3(L0.x + 1.0, sideTop + 0.28, sz + 0.02);
    // a vase + a small lamp on the sideboard
    { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.34, 14), M(0x3a6a8a, { roughness: 0.3 })); v.position.set(L0.x - 1.3, sideTop + 0.17, sz); world.add(v); }
    // THE BABY PHOTOS: three frames over the sideboard (the middle one bigger: line 24 pushes into it)
    const fr0 = E.place('frame', v3(0, -400, 0), 0, 1); const fb = lb(fr0); fr0.parent.remove(fr0);
    const fw = fb.max.x - fb.min.x, fh = fb.max.y - fb.min.y;
    MAP.Photos = [];
    const frames = [];
    for (const [i, x, sc] of [[0, -1.62, 0.46], [1, 0, 0.58], [2, 1.62, 0.46]]) { const y = 2.3 + (i === 1 ? 0.08 : 0);
      const f = E.place('frame', v3(L0.x + x, y - ((fb.min.y + fb.max.y) / 2 + 400) * sc, L0.z + BW + 0.012 - fb.min.z * sc), 0, sc, null, { clone: true });
      let ph = null; f.traverse(n => { if (n.isMesh && n.material.name === 'Photo') { n.material = n.material.clone(); ph = n.material; } });
      frames.push({ f, ph }); MAP.Photos.push({ p: v3(L0.x + x, y, L0.z + BW + 0.1), n: v3(0, 0, 1), w: fw * sc, h: fh * sc, o: f }); }
    // the room's own two old (s8) photo frames on the back wall would crowd ours: hidden (their materials only: the wall stays)
    const roomPh = []; lr.traverse(n => { if (n.isMesh) { const ms = Array.isArray(n.material) ? n.material : [n.material]; ms.forEach((m, j) => { if (/^(Photo_kids|Photo_lake|FrameWood|MatBoard)$/.test(m.name)) { const c = m.clone(); c.visible = false; if (Array.isArray(n.material)) n.material[j] = c; else n.material = c; } }); } });
    const P15 = SET.photos15 = { frames, tex: [], baked: [], stage: [] };
    // a print-shop "levels": a bake at boot comes out dark (no after() fill yet), so the canvas is lifted by a gamma that puts its
    // mean luma near 0.53 (deterministic: a pure function of the pixels)
    const levels = tex => { const c = tex.image; if (!c || !c.getContext) return; const g = c.getContext('2d'), id = g.getImageData(0, 0, c.width, c.height), d = id.data;
      let sum = 0; for (let k = 0; k < d.length; k += 4) sum += 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]; const mean = sum / (d.length / 4) / 255;
      const gam = Math.max(0.38, Math.min(1, Math.log(0.53) / Math.log(Math.max(0.02, mean)))); if (gam > 0.98) return;
      const lut = new Uint8ClampedArray(256); for (let v = 0; v < 256; v++) lut[v] = 255 * Math.pow(v / 255, gam);
      for (let k = 0; k < d.length; k += 4) { d[k] = lut[d[k]]; d[k + 1] = lut[d[k + 1]]; d[k + 2] = lut[d[k + 2]]; } g.putImageData(id, 0, 0); tex.needsUpdate = true; };
    P15.set = (i, tex) => { levels(tex); P15.tex[i] = tex; const fr = frames[i]; if (fr && fr.ph) { tex.flipY = false; fr.ph.map = tex; fr.ph.color && fr.ph.color.set(0xffffff); fr.ph.needsUpdate = true; }
    };
    // default stages (the cast part may replace them): the babies by id if the cast made them, else Daniel at 1 / Mia at 6
    const babyIds = () => { const C = E.CH; const d = ['babyDan', 'danBaby', 'dan1', 'baby_dan'].find(k => C[k]) || 'dan', m = ['babyMia', 'miaBaby', 'mia6', 'girlMia', 'baby_mia'].find(k => C[k]) || 'mia'; return { d, m }; };
    const pair = (pd, ry, holdSide = 1) => { const { d, m } = babyIds(); const toC = ry;
      E.S(d, pd, toC, { t: 0.3, face: 'happy', calm: true }); if (d === 'dan') SET.age15('dan', 1);
      const right = v3(Math.cos(ry), 0, -Math.sin(ry));                    // the character's screen-left neighbour sits at -right
      const pm = pd.clone().addScaledVector(right, holdSide * 0.78);
      E.S(m, pm, toC, { t: 1.1, face: 'happy', calm: true }); if (m === 'mia') SET.age15('mia', 6);
      // hand in hand: his arm up toward her, hers down to his hand
      if (SET.reach) { const armD = holdSide > 0 ? 'ArmR' : 'ArmL', armM = holdSide > 0 ? 'ArmL' : 'ArmR';
        const sh = E.CH[d].P[armD].getWorldPosition(v3()), mid = pd.clone().lerp(pm, 0.5); mid.y = sh.y + 0.08;
        const hd = SET.reach(d, armD, mid); SET.reach(m, armM, hd); }
      return { d, m }; };
    const Y = MAP.FlashYard || v3(7.5, 0, HZ + 2.6);
    P15.stage = [
      () => { const p = v3(Y.x - 0.6, 0, Y.z + 0.7); pair(p, PI / 2 + 0.25, -1); return { cam: v3(Y.x - 3.6, 1.05, Y.z + 1.6), at: v3(Y.x - 0.2, 0.75, Y.z + 0.6), look: 'rgrey' }; },
      () => { const p = v3(10.0, 0.3, HZ - 0.45); pair(p, PI / 2 + 0.05, 1); return { cam: v3(7.3, 1.2, HZ - 0.25), at: v3(10.0, 1.0, HZ - 0.1), look: 'rgrey' }; },
      () => { const p = v3(6.0, 0, HZ - 7.5); pair(p, PI / 2 - 0.35, 1); return { cam: v3(3.2, 1.25, HZ - 6.4), at: v3(6.1, 0.8, HZ - 7.3), look: 'rgrey' }; } ];
    P15.bake = i => { const st = P15.stage[i]; if (!st || !E.bakePhoto) return null;
      // bakePhoto(stage, camPos, camLook, o): the stage function returns its own lens, so run it once to learn it, then bake
      let lens = null; if (E.resetChar) E.allChars.forEach(E.resetChar);
      try { lens = st(E); } catch (e) { console.warn('photos15: stage', i, e.message); return null; }
      if (E.resetChar) E.allChars.forEach(E.resetChar);
      const tex = E.bakePhoto(() => st(E), lens.cam, lens.at, { look: lens.look || 'rgrey', sepia: false, w: 640, h: 480, fov: lens.fov || 40 });
      P15.set(i, tex); P15.baked[i] = true; return tex; };
    ST.boot15 = ST.boot15 || [];
    ST.boot15.push(() => { for (let i = 0; i < 3; i++) if (!P15.baked[i]) P15.bake(i); });
    // rain in the front yard (seen through the windows), none inside
    R.cover(L0.x - 7, L0.x + 7, L0.z - 5.8, L0.z + 5.0, 99);
  }

  // ================================================================================================ THE KITCHEN RADIO
  if (MAP.Kitchen) { const K0 = MAP.Kitchen;
    // the counter's working top (a ray down at its front edge finds the worktop, not the wall cupboards)
    const rc = new THREE.Raycaster(v3(K0.x + 1.6, 2.2, K0.z - 6.5 + 0.55), v3(0, -1, 0)); const objs = []; world.children.forEach(o => { if (o.position.x > K0.x - 9 && o.position.x < K0.x + 9 && Math.abs(o.position.z - K0.z) < 9) objs.push(o); });
    const hit = rc.intersectObjects(objs, true).find(h => h.point.y > 0.6);
    const y = hit ? hit.point.y : 1.3;
    makeRadio(v3(K0.x + 1.6, y, K0.z - 6.5 + 0.42), 0.12, 0.85); MAP.RadioKitchen = v3(K0.x + 1.6, y + 0.3, K0.z - 6.5 + 0.42); }

  // ================================================================================================ UMBRELLAS (static dressing)
  const furled = (c) => { const L = [], cm = M(c, { roughness: 0.55 }), sh = M(0x2a2a2e, { metalness: 0.6, roughness: 0.35 }), hd = M(0x5a3a22, { roughness: 0.5 });
    { const g = new THREE.CylinderGeometry(0.012, 0.012, 1.0, 6); g.translate(0, 0.5, 0); L.push([g, sh]); }                  // shaft (tip at y 0)
    { const g = new THREE.CylinderGeometry(0.018, 0.075, 0.62, 10); g.translate(0, 0.42, 0); L.push([g, cm]); }               // the furled canopy
    { const g = new THREE.CylinderGeometry(0.06, 0.018, 0.12, 10); g.translate(0, 0.79, 0); L.push([g, cm]); }
    { const g = new THREE.TorusGeometry(0.07, 0.018, 6, 14, PI); g.rotateZ(PI); g.translate(0.07, 1.0, 0); L.push([g, hd]); }  // the J hook
    { const g = new THREE.CylinderGeometry(0.018, 0.018, 0.08, 6); g.translate(0, 0.96, 0); L.push([g, hd]); }
    { const g = new THREE.CylinderGeometry(0.03, 0.032, 0.04, 8); g.translate(0, 0.73, 0); L.push([g, M(0xd0c080, { roughness: 0.5 })]); }   // strap
    return L; };
  const UCOL = [0x15161c, 0xb8322a, 0x2a4a8a, 0x2f6a4a, 0xd8a032, 0x6a3a6a, 0x2a2a30, 0xc85a2a];
  const umbAll = [];
  const putUmb = (p, tilt, ry, ci) => { for (const [g, m] of furled(UCOL[ci % UCOL.length])) { const gg = g.clone(); gg.rotateZ(tilt); gg.rotateY(ry); gg.translate(p.x, p.y, p.z); umbAll.push([gg, m]); } };
  const stand = (p, n, seed) => { const g = new THREE.CylinderGeometry(0.17, 0.15, 0.5, 14, 1, true); g.translate(p.x, p.y + 0.25, p.z); umbAll.push([g, M(0x3a4a5a, { metalness: 0.5, roughness: 0.4, side: THREE.DoubleSide })]);
    const b = new THREE.CylinderGeometry(0.15, 0.15, 0.02, 14); b.translate(p.x, p.y + 0.01, p.z); umbAll.push([b, M(0x2a3440)]);
    for (let k = 0; k < n; k++) { const a = k * 2.1 + seed, r = 0.07; putUmb(v3(p.x + Math.cos(a) * r, p.y + 0.02, p.z + Math.sin(a) * r), 0.1 + 0.06 * H(k, seed), a, Math.floor(H(k, seed + 1) * 8)); } };
  // hung on arcade posts (by the hook, the tip clear of the sidewalk): every ~3rd post on both sides
  { let j = 0; for (const a of SET.arcade || []) { for (let pz = a.z1 - 0.2; pz > a.z0 + 0.1; pz -= 3.3) { j++; if (H(j, 21) > 0.36) continue;
      const x = a.s * (4.48 + 0.21); const top = v3(x, 2.0 + 0.1 * H(j, 22), pz);       // the hook hangs over a nail 2.0 up the post (behind it, sidewalk side)
      const nail = new THREE.CylinderGeometry(0.012, 0.012, 0.26, 5); nail.rotateZ(PI / 2); nail.translate(a.s * (4.48 + 0.15), top.y + 0.04, pz); umbAll.push([nail, M(0x2a2a2e)]);
      putUmb(v3(top.x, top.y - 1.02, top.z), 0, a.s > 0 ? PI : 0, j); } } }
  // stands by the front gates of the houses (on the sidewalk side of each garden path)
  for (const h of SET.townHouses || []) { if (H(Math.round(h.z * 3), 23) > 0.7) continue; stand(v3(h.side * 7.15, 0.02, h.z + 1.25), 2 + Math.floor(H(Math.round(h.z), 24) * 3), Math.round(h.z)); }
  // THE PORCH: the home's stand (Mom's big black one is the held prop: SET.fx15.umbrella), the coat hook, a porch lamp
  if (SET.homeHouse) { const st = SET.homeHouse.getObjectByName('Stoop'), sb2 = st ? lb(st) : null;
    const sy = sb2 ? 0.3 : 0.3, sx = 9.9;
    stand(v3(sx, sy, HZ + 1.1), 3, 7);
    MAP.UmbrellaStand = v3(sx, sy, HZ + 1.1);
    if (E.G.bt2_raincoat_hook) { const hk = E.place('bt2_raincoat_hook', v3(10.12, -0.25, HZ - 1.85), -PI / 2, 0.8); SET.coatHook = hk; MAP.CoatHook = v3(10.0, 1.6, HZ - 1.85); }
    const lampG = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd8a0 })); lampG.name = 'Glow'; lampG.position.set(10.05, 2.85, HZ + 1.05); world.add(lampG);
    SET.prac13(v3(9.8, 2.7, HZ + 0.9), { c: 0xffc488, I: 6, d: 8, tag: 'porch' }); }
  merge(umbAll, world, { name: 'Umbrellas15' });
  // the townspeople's spots: arcade lanes (closed umbrellas on the arm) and street crossings (open)
  MAP.Walk15 = [];
  for (const s of [-1, 1]) for (const [z0, z1] of [[-20, -8], [-6, 4], [14, 26], [28, 42]]) MAP.Walk15.push({ a: v3(s * 5.6, 0, z0), b: v3(s * 5.6, 0, z1), open: false, side: s });
  for (const z of [-17, 2.5, 19, 33]) MAP.Walk15.push({ a: v3(-4.6, 0, z), b: v3(4.6, 0, z + 1.2), open: true, side: 0 });

  // ================================================================================================ THE FLASHBACK YARD (day)
  { const Y = MAP.FlashYard || v3(7.5, 0, HZ + 2.6);
    // (review 1) b was x 7.3 = UNDER the east arcade's back edge (it covers x 4.3 .. 7.4): no rain would touch the baby. Now the open lawn
    // (x 7.4 .. 9.4 is open sky between the arcade and the house); a well under the roofed path (z HZ +- 0.95)
    MAP.FlashCrawl = { a: v3(Y.x + 0.4, 0, HZ + 0.45), b: v3(Y.x + 0.8, 0, Y.z + 0.7) };
    const g = new THREE.Group(); g.name = 'FlashYard15'; world.add(g);
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.025, 1.0), M(0xe8c0c8, { map: E.canvasTex(128, 128, (c, w) => { c.fillStyle = '#f4d4dc'; c.fillRect(0, 0, w, w); c.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) if ((i + k) % 2) c.fillRect(i * 16, k * 16, 16, 16); }) }));
    blanket.position.set(Y.x + 0.9, 0.045, Y.z + 1.7); blanket.rotation.y = 0.3; g.add(blanket);
    if (E.G.gd_rubber_duck) E.place('gd_rubber_duck', v3(Y.x + 0.7, 0.06, Y.z + 1.5), 0.8, 0.35, null, { parent: g });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 10), M(0xd8402a, { roughness: 0.5 })); ball.position.set(Y.x + 0.5, 0.165, Y.z + 2.5);   // (review 1: was x 6.3, outside the fence) g.add(ball);
    const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.18, 12, 1, true), M(0x2a8ad8, { side: THREE.DoubleSide })); bk.position.set(Y.x + 1.5, 0.12, Y.z + 1.2); g.add(bk);
    const bkb = new THREE.Mesh(new THREE.CircleGeometry(0.1, 12), M(0x2a8ad8)); bkb.rotation.x = -PI / 2; bkb.position.set(Y.x + 1.5, 0.035, Y.z + 1.2); g.add(bkb);
    // (they belong to the past: shown only in the flashback, hidden by default)
    g.visible = false; SET.flashYard15 = (on = true) => { g.visible = on; };
    ST.reset13.push(() => { g.visible = false; }); }
}
