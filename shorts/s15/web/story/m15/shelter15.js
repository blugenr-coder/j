// s15 "Every Raindrop = 1 Year" - THE STORM SHELTER (web/story/m15/shelter15.js). Sets part. Lines 27-28 (across the street,
// its red lamp), 36-39 (inside: "Mom yanked us inside. Soaking wet. Face to face." ... the hug).
// ONE BUILDING, in the town, across the street from the home (west side, MAP.Shelter): a concrete bunker half under an earth
// mound, its HEAVY STEEL DOOR on the street face (x -6.9) under a concrete canopy with a yellow SHELTER sign and a red lamp. The
// interior is REAL and behind that door (so a lens inside looks out through the open door at the real street, the rain and the
// home with its roof gone): a dry, warm-lit concrete room (inner x -14.8 .. -7.2, z HZ +-2.6, ceiling 3.3; Mia / Daniel at 22 =
// 2.46 + hair fit with room to spare), benches along both side walls, shelves of jars + folded blankets + a first-aid box on the
// back wall, crates / barrels / water cans in the corners, a caged ceiling bulb + a lantern on a crate (warm practicals), a
// small high window beside the door with rain running down it (SET.rain15.glass), a rug, a wet patch inside the door.
//   SET.shelterDoor15(k)   k 0 = shut .. 1 = wide open (swings OUT to the street, hinge on the +Z post, ~105 deg), a pure function
//                          of k; o.rattle (0..1) a heavy-door shudder (the clang). reset(): shut.
//   SET.shelterPane15(k)   the high window's drops (k = rain intensity, 'drizzle' | 'storm' | 0..1); call it in shelter shots.
//   MAP.Shelter (the building centre on the ground), MAP.ShelterDoor (outside, in front of the door), MAP.ShelterDoorIn (inside,
//   1.2 in from the door), MAP.ShelterIn (the middle of the room), MAP.ShelterBenchL / R ({ p: seat-top centre, ry: sitting faces }),
//   MAP.ShelterHinge (the hinge foot).
export function shelter15(E, ST, U, R, HZ) {
  const { THREE, v3, PI, world, SET } = E;
  const MAP = SET.MAP, H = (a, b) => E.hash(a, b);
  const { M, merge } = U;
  const XF = -6.9, XB = -15.1, ZW = 2.9, HT = 3.6, TW = 0.3, YF = 0.04;   // outer front / back x, half width, outer height, wall, floor top
  const DW = 0.82, DH = 2.62;                                              // door half width, door height
  const ix0 = XB + TW, ix1 = XF - TW, iz0 = HZ - ZW + TW, iz1 = HZ + ZW - TW, ceilY = HT - TW;
  MAP.Shelter = v3((XF + XB) / 2, 0, HZ); MAP.ShelterDoor = v3(XF + 0.15, 0, HZ); MAP.ShelterDoorIn = v3(XF - 1.4, 0, HZ);
  MAP.ShelterIn = v3((ix0 + ix1) / 2, 0, HZ); MAP.ShelterHinge = v3(XF + 0.07, 0, HZ + DW);
  // ---------------------------------------------------------------------------------------------- materials
  const concT = U.stoneTex ? U.stoneTex(7) : null;
  const concM = M(0x8e8e88, { map: concT, roughness: 0.95 }), concIn = M(0xc4bcae, { roughness: 0.92 });
  // (review 1) the floor was dirtTex (a cratered sand / moon look): now poured concrete slabs, ~1.4 m joints + a fine speckle
  const floorT = E.canvasTex(256, 256, (g, w) => { g.fillStyle = '#c9c3b8'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 1400; i++) { const v = 150 + Math.floor(90 * H(i, 201)); g.fillStyle = `rgba(${v},${v - 4},${v - 10},0.35)`; g.fillRect(H(i, 202) * w, H(i, 203) * w, 2, 2); }
    g.strokeStyle = 'rgba(70,64,56,0.55)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, w - 3); });
  floorT.colorSpace = THREE.SRGBColorSpace; floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(5.8, 4.1);
  const floorM = M(0xb0a99c, { map: floorT, roughness: 0.8 });
  const steel = M(0x56606c, { roughness: 0.42, metalness: 0.65 }), steelD = M(0x2a2e34, { metalness: 0.7, roughness: 0.4 }), earth = M(0x4e5a3a, { roughness: 1 });
  const woodT = U.grainTex ? U.grainTex(31, [170, 120, 76]) : null; const wood = M(0xa87a50, { map: woodT, roughness: 0.8 }), woodD = M(0x6a4a2e, { roughness: 0.85 });
  const L = [];
  const bx = (w, h, d, x, y, z, m, L2 = L) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); L2.push([g, m]); return g; };
  // ---------------------------------------------------------------------------------------------- the shell (outside concrete, inside paint)
  // front wall (x XF-TW .. XF) with the door opening (z HZ +- DW, y < DH) and the high window (z HZ + 1.75 +- 0.38, y 2.15 .. 2.85)
  const WZ = HZ + 1.75, WW = 0.38, WY0 = 2.15, WY1 = 2.85;
  const fx = XF - TW / 2;
  bx(TW, HT, (HZ - DW) - (HZ - ZW), fx, HT / 2, (HZ - ZW + HZ - DW) / 2, concM);                 // left of the door
  bx(TW, HT - DH, 2 * DW, fx, (DH + HT) / 2, HZ, concM);                                          // over the door
  bx(TW, HT, WZ - WW - (HZ + DW), fx, HT / 2, (HZ + DW + WZ - WW) / 2, concM);                    // door .. window
  bx(TW, HT, HZ + ZW - (WZ + WW), fx, HT / 2, (WZ + WW + HZ + ZW) / 2, concM);                   // window .. corner
  bx(TW, WY0, 2 * WW, fx, WY0 / 2, WZ, concM); bx(TW, HT - WY1, 2 * WW, fx, (WY1 + HT) / 2, WZ, concM);
  bx(XF - XB, HT, TW, (XF + XB) / 2, HT / 2, HZ - ZW + TW / 2, concM); bx(XF - XB, HT, TW, (XF + XB) / 2, HT / 2, HZ + ZW - TW / 2, concM);   // side walls
  bx(TW, HT, 2 * ZW, XB + TW / 2, HT / 2, HZ, concM);                                             // back wall
  bx(XF - XB + 0.2, TW, 2 * ZW + 0.2, (XF + XB) / 2, HT - TW / 2, HZ, concM);                    // roof slab
  bx(XF - XB - 0.02, YF, 2 * ZW - 0.02, (XF + XB) / 2, YF / 2, HZ, floorM);                      // floor slab (top YF)
  // the inside paint (a thin skin on every inner face, so the room reads warm + clean, not raw stone)
  const sk = 0.02;
  bx(sk, ceilY - YF, (HZ - DW) - iz0, ix1 - sk / 2, (ceilY + YF) / 2, (iz0 + HZ - DW) / 2, concIn);
  bx(sk, ceilY - DH, 2 * DW, ix1 - sk / 2, (DH + ceilY) / 2, HZ, concIn);
  bx(sk, ceilY - YF, (WZ - WW) - (HZ + DW), ix1 - sk / 2, (ceilY + YF) / 2, (HZ + DW + WZ - WW) / 2, concIn);
  bx(sk, ceilY - YF, iz1 - (WZ + WW), ix1 - sk / 2, (ceilY + YF) / 2, (WZ + WW + iz1) / 2, concIn);
  bx(sk, WY0 - YF, 2 * WW, ix1 - sk / 2, (WY0 + YF) / 2, WZ, concIn); bx(sk, ceilY - WY1, 2 * WW, ix1 - sk / 2, (WY1 + ceilY) / 2, WZ, concIn);
  bx(ix1 - ix0, ceilY - YF, sk, (ix0 + ix1) / 2, (ceilY + YF) / 2, iz0 + sk / 2, concIn); bx(ix1 - ix0, ceilY - YF, sk, (ix0 + ix1) / 2, (ceilY + YF) / 2, iz1 - sk / 2, concIn);
  bx(sk, ceilY - YF, iz1 - iz0, ix0 + sk / 2, (ceilY + YF) / 2, HZ, concIn);
  bx(ix1 - ix0, sk, iz1 - iz0, (ix0 + ix1) / 2, ceilY - sk / 2, HZ, concIn);
  // a dado stripe (painted green band at 1.1) + skirting: a public shelter look
  const band = M(0x5f8a6a, { roughness: 0.85 });
  bx(ix1 - ix0 - 0.04, 1.1, 0.012, (ix0 + ix1) / 2, YF + 0.55, iz0 + 0.03, band); bx(ix1 - ix0 - 0.04, 1.1, 0.012, (ix0 + ix1) / 2, YF + 0.55, iz1 - 0.03, band);
  bx(0.012, 1.1, iz1 - iz0 - 0.04, ix0 + 0.03, YF + 0.55, HZ, band);
  // the door jamb (steel frame round the opening, both faces), the threshold
  for (const s of [-1, 1]) bx(TW + 0.1, DH + 0.1, 0.1, fx, (DH + 0.1) / 2, HZ + s * (DW + 0.05), steel);
  bx(TW + 0.1, 0.1, 2 * DW + 0.2, fx, DH + 0.05, HZ, steel); bx(TW + 0.2, 0.05, 2 * DW, fx, 0.025, HZ, steelD);
  // the window frame + bars (glass is the pane)
  for (const s of [-1, 1]) bx(TW + 0.04, WY1 - WY0 + 0.08, 0.05, fx, (WY0 + WY1) / 2, WZ + s * (WW + 0.02), steel);
  bx(TW + 0.04, 0.05, 2 * WW + 0.1, fx, WY0, WZ, steel); bx(TW + 0.04, 0.05, 2 * WW + 0.1, fx, WY1, WZ, steel);
  for (const dz of [-0.13, 0.13]) { const g = new THREE.CylinderGeometry(0.018, 0.018, WY1 - WY0, 6); g.translate(XF - 0.05, (WY0 + WY1) / 2, WZ + dz); L.push([g, steelD]); }
  // the canopy over the door (deep concrete hood on two brackets), the earth mound over the back half
  bx(0.9, 0.22, 2.9, XF + 0.42, 3.0, HZ, concM);
  for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(0.75, 0.12, 0.12); g.rotateZ(-0.6); g.translate(XF + 0.3, 2.72, HZ + s * 1.3); L.push([g, steel]); }
  { const g = new THREE.SphereGeometry(4.6, 28, 12, 0, 2 * PI, 0, PI / 2); g.scale(1.05, 0.62, 0.66); g.translate(-12.4, HT - 0.55, HZ); L.push([g, earth]); }
  { const sh = new THREE.Shape(); sh.moveTo(XB, 0); sh.lineTo(XB, HT + 0.3); sh.lineTo(XB - 3.4, 0); sh.lineTo(XB, 0);   // the mound's back slope (a wedge behind the back wall)
    const g = new THREE.ExtrudeGeometry(sh, { depth: 2 * ZW + 0.4, bevelEnabled: false }); g.translate(0, 0, HZ - ZW - 0.2); L.push([g, earth]); }
  // a vent pipe on the mound
  { const g = new THREE.CylinderGeometry(0.12, 0.12, 1.4, 10); g.translate(-12.8, HT + 1.6, HZ - 1.2); L.push([g, steelD]); const c = new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10); c.translate(-12.8, HT + 2.35, HZ - 1.2); L.push([c, steelD]); }
  // two concrete posts + sandbags either side of the door (outside)
  for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let q = 0; q < 3 - r; q++) {
    const g = new THREE.SphereGeometry(0.28, 10, 6); g.scale(1.35, 0.55, 0.85); g.translate(XF + 0.4, 0.16 + r * 0.27, HZ + s * (1.35 + q * 0.5 + r * 0.25)); L.push([g, M(0x9a8a62, { roughness: 1 })]); }
  merge(L, world, { name: 'Shelter15' });
  // ---------------------------------------------------------------------------------------------- THE HEAVY DOOR (hinge rig)
  const door = new THREE.Group(); door.name = 'ShelterDoor15'; door.position.set(XF + 0.07, 0, HZ + DW); world.add(door);
  { const D = [];
    bx(0.14, DH - 0.03, 2 * DW - 0.04, 0, (DH - 0.03) / 2 + 0.01, -DW, steel, D);
    for (const y of [0.42, DH / 2, DH - 0.42]) for (const s of [-1, 1]) bx(0.05, 0.14, 2 * DW - 0.12, s * 0.09, y, -DW, steel, D);   // bands, both faces
    for (const s of [-1, 1]) { const g = new THREE.TorusGeometry(0.17, 0.025, 6, 16); g.rotateY(PI / 2); g.translate(s * 0.16, 1.25, -2 * DW + 0.34); D.push([g, steelD]);
      const hub = new THREE.CylinderGeometry(0.04, 0.04, 0.14, 8); hub.rotateZ(PI / 2); hub.translate(s * 0.12, 1.25, -2 * DW + 0.34); D.push([hub, steelD]);
      for (const a of [0, PI / 2]) { const sp = new THREE.BoxGeometry(0.02, 0.34, 0.02); sp.rotateX(a); sp.translate(s * 0.16, 1.25, -2 * DW + 0.34); D.push([sp, steelD]); } }   // the locking wheel, both faces
    for (const y of [0.35, DH - 0.35]) { const g = new THREE.CylinderGeometry(0.06, 0.06, 0.32, 8); g.translate(0.02, y, 0); D.push([g, steelD]); }   // hinges
    for (let r = 0; r < 6; r++) for (const s of [-1, 1]) for (const z of [-0.12, -2 * DW + 0.12]) { const g = new THREE.SphereGeometry(0.022, 6, 4); g.translate(s * 0.115, 0.25 + r * 0.42, z); D.push([g, steelD]); }   // rivets, both edges, both faces
    merge(D, door, { name: 'ShelterDoorSlab15' }); }
  let doorK = 0;
  SET.shelterDoor15 = (k = 1, o = {}) => { doorK = Math.max(0, Math.min(1, k)); const r = o.rattle ? o.rattle * 0.025 * Math.sin(E.T * 61) : 0; door.rotation.y = -doorK * 1.83 + r; };
  ST.reset13.push(() => { door.rotation.y = 0; doorK = 0; });
  // ---------------------------------------------------------------------------------------------- the sign + the red lamp + light
  const sign = E.canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#d8b020'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#ffd23a'; g.font = 'bold 86px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SHELTER', w / 2, h / 2 + 4); });
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshStandardMaterial({ map: sign, emissive: 0xffffff, emissiveMap: sign, emissiveIntensity: 0.4, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
  sm.position.set(XF + 0.88, 3.0, HZ); sm.rotation.y = PI / 2; world.add(sm);
  { const lampG = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff5040 })); lampG.position.set(XF + 0.2, 2.35, HZ - 1.25); lampG.name = 'Glow'; world.add(lampG);
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.3, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0x2a2e34, wireframe: true })); cage.position.copy(lampG.position); world.add(cage); }
  SET.prac13(v3(XF + 0.5, 2.3, HZ - 1.2), { c: 0xff7a5a, I: 6, d: 9, tag: 'shelter' });
  SET.prac13(v3(XF + 0.9, 2.7, HZ + 0.4), { c: 0xffd8a0, I: 4, d: 7, tag: 'shelterSign' });
  // ---------------------------------------------------------------------------------------------- inside: dressing
  const IL = [];
  const seatY = YF + 0.62;
  for (const s of [-1, 1]) { const z = s < 0 ? iz0 + 0.33 : iz1 - 0.33;   // benches along both side walls: plank seat + back rail on concrete feet
    bx(5.2, 0.08, 0.58, -11.6, seatY, z, wood, IL); bx(5.2, 0.06, 0.06, -11.6, seatY - 0.05, z - s * 0.26, woodD, IL);
    for (const x of [-13.8, -11.6, -9.4]) bx(0.2, seatY - YF - 0.04, 0.46, x, (seatY + YF) / 2 - 0.02, z, concIn, IL);
    bx(5.2, 0.16, 0.05, -11.6, seatY + 0.62, s < 0 ? iz0 + 0.04 : iz1 - 0.04, wood, IL); }
  MAP.ShelterBenchL = { p: v3(-11.6, seatY + 0.04, iz0 + 0.33), ry: 0 }; MAP.ShelterBenchR = { p: v3(-11.6, seatY + 0.04, iz1 - 0.33), ry: PI };
  // the shelves on the back wall: 3 boards on brackets, jars, folded blankets (stacked boxes), cans, a first-aid box
  const shelfX = ix0 + 0.24;
  for (const [i, y] of [[0, 1.05], [1, 1.75], [2, 2.45]]) { bx(0.42, 0.05, 3.6, shelfX, y, HZ, wood, IL); for (const z of [HZ - 1.6, HZ, HZ + 1.6]) bx(0.36, 0.18, 0.04, shelfX - 0.02, y - 0.11, z, steelD, IL);
    for (let k = 0; k < 7; k++) { const z = HZ - 1.6 + k * 0.53 + (H(i, k) - 0.5) * 0.1, kind = Math.floor(H(i * 9 + k, 3) * 4);
      if (kind === 0 || kind === 1) { const r = 0.08 + 0.02 * H(k, i), h = 0.2 + 0.08 * H(k, i + 4); const g = new THREE.CylinderGeometry(r, r, h, 10); g.translate(shelfX, y + 0.025 + h / 2, z); IL.push([g, M([0xd8a040, 0xb84a3a, 0x8aa050, 0xe0c890][(i + k) % 4], { roughness: 0.35, transparent: true, opacity: 0.92 })]);
        const lid = new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.03, 10); lid.translate(shelfX, y + 0.04 + h, z); IL.push([lid, M(0xc8b070, { metalness: 0.5, roughness: 0.4 })]); }
      else if (kind === 2) { for (let q = 0; q < 3; q++) bx(0.34, 0.07, 0.42, shelfX, y + 0.06 + q * 0.075, z, M([0x7a8ab0, 0xb07a6a, 0x9aa878][(k + q) % 3], { roughness: 1 }), IL); }
      else { const g = new THREE.CylinderGeometry(0.06, 0.06, 0.14, 10); g.translate(shelfX, y + 0.095, z); IL.push([g, M(0xb8bcc0, { metalness: 0.6, roughness: 0.35 })]); } } }
  bx(0.06, 0.4, 0.5, ix0 + 0.03, 2.0, HZ + 2.1, M(0xf2f0ea), IL);                                        // first-aid box (wall)
  { const c = E.canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#d02a2a'; g.fillRect(24, 10, 16, 44); g.fillRect(10, 24, 44, 16); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.34), new THREE.MeshStandardMaterial({ map: c, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(ix0 + 0.065, 2.0, HZ + 2.1); m.rotation.y = PI / 2; world.add(m); }
  // water cans in the back corner (blue jerrycans), a stack of crates, blankets on the benches
  for (let k = 0; k < 3; k++) bx(0.3, 0.46, 0.18, ix0 + 0.3, YF + 0.23, iz0 + 0.95 + k * 0.22, M(0x3a6ab0, { roughness: 0.5 }), IL);
  merge(IL, world, { name: 'ShelterIn15' });
  if (E.G.st_crates) E.place('st_crates', v3(ix1 - 0.9, YF, iz0 + 0.65), 0.2, 0.7);
  if (E.G.bt2_barrels) E.place('bt2_barrels', v3(ix0 + 0.75, YF, iz1 - 0.8), 0.6, 0.62);
  if (E.G.gd_blanket_drape) { E.place('gd_blanket_drape', v3(-13.3, seatY + 0.35, iz0 + 0.38), 0, 0.42); E.place('gd_blanket_drape', v3(-9.6, seatY + 0.35, iz1 - 0.38), PI, 0.42); }
  // the rug, the wet patch inside the door (darker, glossy, polygon-offset decal)
  { const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), M(0x8a3a34, { roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 })); rug.rotation.x = -PI / 2; rug.position.set(-11.4, YF + 0.004, HZ); world.add(rug);
    const wetT = E.canvasTex(128, 128, (g, w) => { const rg = g.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); rg.addColorStop(0, 'rgba(255,255,255,0.85)'); rg.addColorStop(0.6, 'rgba(255,255,255,0.5)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, w); });
    const wet = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.0), new THREE.MeshStandardMaterial({ color: 0x3a3a3a, alphaMap: wetT, transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0.1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    wet.rotation.x = -PI / 2; wet.position.set(ix1 - 0.75, YF + 0.006, HZ); world.add(wet); }
  // the light: a caged bulb on the ceiling + a lantern on the crates (warm practicals, the rshelter look's key is soft)
  { const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe2b0 })); bulb.name = 'Glow'; bulb.position.set(-11.2, ceilY - 0.32, HZ); world.add(bulb);
    const cage = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), new THREE.MeshStandardMaterial({ color: 0x2a2e34, wireframe: true })); cage.position.copy(bulb.position); world.add(cage);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 5), steelD); cord.position.set(-11.2, ceilY - 0.12, HZ); world.add(cord);
    SET.prac13(v3(-11.2, ceilY - 0.45, HZ), { c: 0xffcf98, I: 9, d: 11, tag: 'shelterBulb', pri: 2 });
    if (E.G.bt_lantern) { E.place('bt_lantern', v3(ix1 - 0.85, YF + 0.62, iz0 + 0.6), 0.3, 0.9); SET.prac13(v3(ix1 - 0.85, YF + 1.05, iz0 + 0.6), { c: 0xffb468, I: 4, d: 6, tag: 'shelterLantern', pri: 2 }); }
    SET.prac13(v3(-13.6, 2.6, HZ), { c: 0xffd2a0, I: 5, d: 8, tag: 'shelterBack', pri: 2 }); }
  // the high window's pane (drops on the glass, seen from inside: it looks out east, +X)
  const pane = R.glass({ c: v3(XF - TW + 0.03, (WY0 + WY1) / 2, WZ), n: v3(1, 0, 0), w: 2 * WW - 0.04, h: WY1 - WY0 - 0.06, seed: 9 });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2 * WW, WY1 - WY0), new THREE.MeshStandardMaterial({ color: 0x9ab0c8, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, depthWrite: false }));
  glass.position.set(XF - TW / 2, (WY0 + WY1) / 2, WZ); glass.rotation.y = PI / 2; world.add(glass);
  SET.shelterPane15 = (k = 'storm') => pane.set(k);
  // no rain inside (the canopy too)
  R.cover(XB - 0.1, XF + 0.86, HZ - ZW - 0.1, HZ + ZW + 0.1, HT + 0.05);
  // (review 1) a drip curtain off the canopy's front edge: from inside, the storm reads THROUGH the open door (the far street rain alone
  // is too thin to see at 8+ m under the warm rshelter exposure); outside it is the gutter the twins run through
  R.edge(XF + 0.84, HZ - 1.4, HZ + 1.4, 2.9);
  R.solid(XB, XF, HZ - ZW, HZ + ZW);
  return { door };
}
