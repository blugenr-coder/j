// s14 "Never Climb the Mountain" - THE INTERIORS + MOM'S WINDOW (web/story/m14/home14.js). Sets part. Cribbed from s13's
// m13/home13.js (read only). Far from the town so nothing outside leaks in; one group per room so the room can be turned.
//
// BEDROOM (night: look 'mhome'; morning: 'mmorning'): s8's gd_upstairs (DANIEL'S room of it: local x -11 .. -0.2, z -6 .. 6, the
//   window in the end wall local x -11), at MAP.Bedroom (300, 0, 0) and TURNED so the window looks at THE MOUNTAIN (its glow and
//   plume are in the window: lines 6, 12, 13). The siblings' shared room: TWO BEDS, headboards on the back wall (local z -6): Mia's
//   by the window (local x -8.8), Daniel's by the door (local x -3.6); the nightstand between them (table lamp = the warm practical,
//   night light), THE WALL CLOCK above it (SET.bedClock.set('11:59' | '6:00')), rug, wardrobe, bookshelf, toy box, plushies.
//   MAP.BedDan / MAP.BedMia = { p (mattress top centre, world), ry (facing of a body lying in it, head toward the headboard), len,
//   w, head (the pillow point, world) }; MAP.BedroomWindow (the window centre, world), MAP.BedroomDoor, MAP.Nightstand,
//   MAP.BedroomRy (the room's turn: add it to any local facing), SET.bedroomToWorld(x, z, y) (room-local -> world).
//   SET.miaDuvet = Mia's duvet (hide it for "Mia's bed was empty": the empty bed shows the sheet; SET.miaBedEmpty(true) also
//   throws her duvet back and hides her plush).
// KITCHEN (morning: 'mmorning'): s7's cw_kitchen_room at MAP.Kitchen (330, 0, 0) (local x -8..8, z -6.5..6.5, the lens side +Z is
//   open): counter + sink under the window, fridge, wall clock, THE TABLE with two chairs facing along X, a bread basket on the table
//   (SET.kitchenBread: a basket of steaming loaves; SET.kitchenBread.visible) and the burnt loaf on a plate (SET.burntLoaf).
//   MAP.KitchenTable = { p (table top centre), ry, gap, seatY, chairA, chairB }; MAP.KitchenDoor (the back door Dad comes in by).
// MOM'S WINDOW (line 25): a copy of the family home (t12_home x1.2, facing -Z like the real one) at MAP.MomHouse (360, 0, 60) whose
//   right front window is clear glass with a small dark bedroom behind it (a bed under the window, a lamp OFF, a rug): Mom sleeps
//   there. MAP.MomBed = { p, ry, len, w, head }; MAP.MomWindow (the glass centre, world; look at it from -Z). SET.momGlow(k) = the
//   lava's orange glow growing on the house front and the glass (0..1; reset puts 0).
export function home14(E, ST) {
  const { THREE, v3, PI, world, SET } = E;
  const MAP = SET.MAP, H = (a, b) => E.hash(a, b);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.88, ...o });
  const lb = ob => { ob.updateMatrixWorld(true); return new THREE.Box3().setFromObject(ob); };
  const topAt = (ob, x, z, y0 = 6) => { const rc = new THREE.Raycaster(v3(x, y0, z), v3(0, -1, 0)); ob.updateMatrixWorld(true); const h = rc.intersectObject(ob, true)[0]; return h ? h.point.y : null; };
  const RESET = ST.propsReset = ST.propsReset || [];

  // ------------------------------------------------------------------------------------------------ BEDROOM
  const B0 = MAP.Bedroom = v3(300, 0, 0);
  // the window (local -X) faces world +Z (south): the real mountain (north-west of here) stays out of it; a scaled copy of the
  // mountain is set up in the window's view instead (below: SET.bedroomMountain), so it reads as the town's volcano, glowing
  const RY = PI / 2;
  const R = new THREE.Group(); R.name = 'Bedroom14'; R.position.copy(B0); R.rotation.y = RY; world.add(R); R.updateMatrixWorld(true);
  MAP.BedroomRy = RY;
  const BW = (x, z, y = 0) => R.localToWorld(v3(x, y, z));
  SET.bedroomToWorld = BW;
  const pl = (n, x, z, ry = 0, s = 1, y = 0) => E.G[n] ? E.place(n, v3(x, y, z), ry, s, null, { parent: R }) : null;
  const up = pl('gd_upstairs', 0, 0, 0, 1); SET.upstairs = up;
  const BS = 0.8, beds = {};
  // (local-space boxes: the room group is turned, so measure in R's frame)
  const lbl = ob => { R.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(R.matrixWorld).invert(), b = new THREE.Box3();
    ob.updateMatrixWorld(true); ob.traverse(n => { if (n.isMesh) { if (!n.geometry.boundingBox) n.geometry.computeBoundingBox(); const bb = n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld).applyMatrix4(inv); b.union(bb); } }); return b; };
  const topL = (ob, x, z) => { const w = BW(x, z, 6), rc = new THREE.Raycaster(w, v3(0, -1, 0)); ob.updateMatrixWorld(true); const h = rc.intersectObject(ob, true)[0]; return h ? h.point.y : null; };
  for (const [id, x] of [['mia', -8.8], ['dan', -3.6]]) { const o = pl('bed', x, -6 + 0.05, 0, BS); let b = lbl(o);
    o.position.z += (-6 + 0.06) - b.min.z; const bb = lbl(o), cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
    const top = topL(o, cx, cz + 0.4) ?? (bb.min.y + 1.0);
    beds[id] = { o, p: BW(cx, cz + 0.25, top), ry: PI + RY, len: (bb.max.z - bb.min.z) * 0.86, w: (bb.max.x - bb.min.x) * 0.8, head: BW(cx, bb.min.z + 0.75, top), local: { x: cx, z: cz, top, z0: bb.min.z } }; }
  MAP.BedDan = beds.dan; MAP.BedMia = beds.mia;
  for (const id of ['mia', 'dan']) { const L = beds[id].local; pl('gd_pillow', L.x, L.z0 + 0.8, 0, 0.85, L.top - 0.02); }
  { const L = beds.mia.local; SET.miaDuvet = pl('gd_duvet', L.x, L.z + 0.8, 0, 0.82, L.top - 0.62); }
  { const x = -6.2, ns = pl('nightstand', x, -6 + 0.75, 0, 0.85); const t = lbl(ns).max.y;
    pl('in_lamp_table', x - 0.15, -6 + 0.7, 0.3, 0.8, t); pl('gd_nightlight', x + 0.35, -6 + 0.95, 0.2, 0.7, t); MAP.Nightstand = BW(x, -6 + 0.75, t);
    SET.bedClock = SET.clockFace(R, v3(x, 3.05, -6 + 0.08), 0, 0.34); MAP.Clock = BW(x, -6 + 0.1, 3.05); }
  pl('in_rug', -5.6, 0.6, 0, 1.15, 0.01);
  pl('in_wardrobe', -9.3, 6 - 0.85, PI, 1.0);
  pl('in_bookshelf_full', -6.4, 6 - 0.45, PI, 0.95);
  pl('in_toy_box', -2.3, 6 - 0.95, PI, 0.85);
  pl('gd_plush_bear', -2.0, 6 - 0.95, PI + 0.4, 0.8, 1.05);
  SET.miaBunny = pl('gd_plush_bunny', -8.2, -3.0, 0.3, 0.6, beds.mia.local.top + 0.05);
  pl('in_poster', -3.6, -6 + 0.12, 0, 0.9, 3.4);
  MAP.BedroomWindow = BW(-11, 0, 2.4); MAP.BedroomDoor = BW(-0.2, 0, 0);
  // (props redo: AUDIT L13 "nothing marks the bed as Mia's", "25-35 % blank wall") Mia's side: M-I-A bunting over her headboard,
  // a round braided rug, her dollhouse by the window, a mushroom lamp; fairy lights along the back wall over both beds; a wall shelf
  // with books + a little blue toy dragon over Daniel's side; floor toys (blocks, a train, a ball, a top) on the big rug.
  { const mL = beds.mia.local, dL = beds.dan.local;
    pl('t14_prop_bunting_mia', mL.x, -6 + 0.06, 0, 1.55, 2.95);
    pl('t14_prop_fairy_lights', -10.2, -6 + 0.05, 0, 1.0, 3.6); pl('t14_prop_fairy_lights', -7.8, -6 + 0.05, 0, 1.0, 3.6);
    pl('t14_prop_fairy_lights', -5.0, -6 + 0.05, 0, 1.0, 3.6);
    pl('t14_prop_wall_shelf', dL.x + 1.75, -6 + 0.02, 0, 1.0, 2.2);
    pl('t14_prop_rug_round', mL.x + 0.2, mL.z + 2.4, 0, 1.0, 0.012);
    pl('t14_prop_dollhouse', -10.35, -1.6, PI / 2, 1.0);
    pl('t14_prop_toys', -5.4, 1.0, 0.4, 1.0, 0.02);
    pl('t14_prop_kid_lamp', -10.4, -4.6, 0.3, 1.0);
    // (the room's own navy curtains already frame the window)
  }
  // (review14 r2: "huge empty floor + blank ceiling", P8 / P9) the near half of the room (local z 1 .. 5.5) was bare boards: a kid's
  // desk against the door wall (north of the door, z 2.4 .. 3.9) with its reading lamp, books and a volcano drawing, a reading
  // corner (bean bag + floor lamp + a plush) by the bookshelf, a small rag rug by the desk, a robot + an elephant on the floor;
  // a mobile (moon, stars, rocket, two dragons) hangs from the ceiling over Mia's rug. All clear of the beds (z < -2), the door
  // (x -0.2, |z| < 1.5), Dad's walk out (bed -> door) and the act lenses' paths.
  { pl('t14_prop_kid_desk', -0.2 - 0.38, 3.15, -PI / 2, 1.35);
    pl('t14_prop_rag_rug', -1.9, 3.0, PI / 2 + 0.1, 0.55, 0.008);
    pl('t14_prop_beanbag', -3.1, 3.0, PI + 0.7, 1.25);
    pl('in_lamp_floor', -4.2, 3.8, 0.3, 1.0);
    pl('gd_plush_owl', -2.85, 3.25, PI + 0.5, 0.75, 0.62);
    pl('in_toy_box', -9.2, 3.4, PI / 2, 0.75);
    pl('gd_toy_robot', -2.6, 2.2, 0.9, 0.8, 0.0);
    pl('gd_plush_elephant', -9.6, 0.4, 0.6, 0.75, 0.0);
    pl('t14_prop_mobile', -7.6, -0.4, 0.4, 1.3, 5.5); }
  // Mia's bed empty (line 13): her duvet thrown back to the foot of the bed, the bunny gone with her
  SET.miaBedEmpty = (on = true) => { if (SET.miaDuvet) { SET.miaDuvet.position.z = on ? beds.mia.local.z + 1.9 : beds.mia.local.z + 0.8; SET.miaDuvet.scale.z = on ? 0.82 * 0.45 : 0.82; }
    if (SET.miaBunny) SET.miaBunny.visible = !on; };
  if (SET.miaDuvet) { const p0 = SET.miaDuvet.position.clone(), s0 = SET.miaDuvet.scale.clone(); RESET.push(() => { SET.miaDuvet.position.copy(p0); SET.miaDuvet.scale.copy(s0); if (SET.miaBunny) SET.miaBunny.visible = true; }); }
  // the view out of the window (room-local -X): the back garden, a fence, the neighbours' lit windows; the mountain (the real one,
  // world14) stands beyond, centred in the window
  { const I = (n, x, z, ry, s) => pl(n, x, z, ry, s, -0.02);
    I('st_picket_fence', -15, -2.5, PI / 2, 1); I('st_picket_fence', -15, 1.5, PI / 2, 1); I('nt_bush_round', -14, 4, 0.7, 0.9); I('nt_oak', -19, -9, 0.4, 1.0);
    I('house_d', -42, -22, PI / 2, 0.9); I('t12_cabin_b', -38, 20, PI / 2, 1.0); I('house_a', -62, 26, PI / 2 + 0.3, 0.8); I('st_lamp_classic', -24, 3.5, PI / 2, 1);
    for (let k = 0; k < 16; k++) { const z = -70 + k * 9 + H(k, 3) * 3; if (Math.abs(z) < 30) continue; I('nt_pine_tall', -80 - H(k, 4) * 30, z, H(k, 5) * 6, 1.6 + H(k, 6) * 0.8); } }

  // THE MOUNTAIN IN THE WINDOW: the real mountain mesh + its lava pool, scaled 0.3, ~170 out of the window (peak ~14 deg up from
  // the window), its own crater halo, red sky glow and a small plume. SET.bedroomGlow(k): the roar's flare (k 0..1, reset 0).
  { const S = 0.3, tgt = BW(-11 - 170, 0, 0); tgt.y = 0; const off = tgt.clone().sub(MAP.Mtn.clone().multiplyScalar(S));
    const g = new THREE.Group(); g.name = 'BedroomMountain'; g.position.copy(off); g.scale.setScalar(S); world.add(g); SET.bedroomMountain = g;
    g.add(new THREE.Mesh(SET.mountain.geometry, SET.mountain.material));
    const pool = new THREE.Mesh(SET.lavaPool.geometry, SET.lavaPool.material); pool.rotation.x = -PI / 2; pool.position.copy(SET.lavaPool.position); g.add(pool);
    const glowT = E.glowTex([[0, 'rgba(255,170,90,0.9)'], [0.25, 'rgba(255,90,30,0.45)'], [0.6, 'rgba(160,30,10,0.12)'], [1, 'rgba(0,0,0,0)']]);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    const top = tgt.clone().add(v3(0, 138 * S + 4, 0)); halo.position.copy(top); halo.scale.set(34, 22, 1); halo.renderOrder = 3; world.add(halo);
    const skyG = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, opacity: 0.45 }));
    skyG.position.copy(tgt).add(v3(0, 50, 60)); skyG.scale.set(170, 100, 1); skyG.renderOrder = 1; world.add(skyG);
    const lt = new THREE.PointLight(0xff5a1a, 60, 30, 1.5); lt.position.copy(tgt).add(v3(0, 138 * S + 2, 0)); world.add(lt);
    const smT = E.glowTex([[0, 'rgba(70,60,66,0.75)'], [0.5, 'rgba(50,44,50,0.4)'], [1, 'rgba(30,26,30,0)']]); const puffs = [];
    for (let i = 0; i < 8; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smT, transparent: true, depthWrite: false })); sp.renderOrder = 2; world.add(sp); puffs.push({ sp, ph: H(i, 61) }); }
    let glowK = 0;
    SET.bedroomGlow = k => { glowK = k; halo.material.opacity = 0.75 + 0.6 * k; halo.scale.set(34 * (1 + 0.5 * k), 22 * (1 + 0.5 * k), 1); lt.intensity = 60 * (1 + 2 * k); skyG.material.opacity = 0.45 + 0.4 * k; };
    SET.bedroomPlume = t => puffs.forEach(p => { const u = ((t * 0.035 + p.ph) % 1); p.sp.position.copy(top).add(v3((u * 9) * S * 3, u * 24 * (1 + 0.3 * glowK), 0));
      const sc = (5 + u * 16); p.sp.scale.set(sc, sc, 1); const lit = Math.max(0, 1 - u * 1.6); p.sp.material.color.setRGB(0.55 + 0.9 * lit, 0.42 + 0.25 * lit, 0.42 + 0.05 * lit); p.sp.material.opacity = (1 - u) * 0.85; });
    SET.bedroomGlow(0); SET.bedroomPlume(0);
    RESET.push(() => { SET.bedroomGlow(0); SET.bedroomPlume(ST.lavaTime || 0); });
    // the ground out there (the world ground ends at |x|, |z| 450)
    MAP.BedroomView = tgt.clone(); }

  // ------------------------------------------------------------------------------------------------ KITCHEN
  const K0 = MAP.Kitchen = v3(330, 0, 0);
  const kr = E.place('cw_kitchen_room', K0.clone(), 0, 1); SET.kitchenRoom = kr;
  kr.traverse(n => { if (n.name === 'WallFront' || n.name === 'WallFrontMesh') n.visible = false; });
  const K = (x, z, y = 0) => v3(K0.x + x, K0.y + y, K0.z + z);
  const counter = E.place('bt2_kitchen_counter', K(0.5, -6.5 + 1.5), 0, 1.0); { const b = lb(counter); counter.position.z += (K0.z - 6.5 + 0.05) - b.min.z; }
  const fr = E.place('cw_fridge', K(-5.6, -6.5 + 1.0), 0, 0.95); { const b = lb(fr); fr.position.z += (K0.z - 6.5 + 0.06) - b.min.z; }
  E.place('in_plant_pot', K(6.6, -5.6), 0.5, 0.9);
  // (review14: ho_clock_wall is a clockmaker's display rack: up by the ceiling it read as a cabinet floating over the room) a plain
  // kitchen wall clock instead, reading a little after six (the sunrise)
  SET.kitchenClock = SET.clockFace(world, K(-2.6, -6.5 + 0.1, 3.7), 0, 0.42); SET.kitchenClock.set('6:10'); RESET.push(() => SET.kitchenClock.set('6:10'));
  const TX = -0.6, TZ = 0.6;
  const table = E.place('bt2_kitchen_table', K(TX, TZ), 0, 1.0); const tb = lb(table);
  const ttop = topAt(table, K0.x + TX + 0.9, K0.z + TZ + 0.6) ?? (tb.max.y - 0.25);
  const gap = 1.55, chairA = E.place('cw_kitchen_chair', K(TX - gap, TZ), PI / 2, 1.0), chairB = E.place('cw_kitchen_chair', K(TX + gap, TZ), -PI / 2, 1.0);
  const seat = ch => { const st = ch.getObjectByName('SeatTop'); if (st) { st.updateMatrixWorld(true); return st.getWorldPosition(v3()); } const b = lb(ch); return v3((b.min.x + b.max.x) / 2, b.min.y + 0.75, (b.min.z + b.max.z) / 2); };
  MAP.KitchenTable = { p: v3(K0.x + TX, ttop, K0.z + TZ), ry: PI / 2, gap, seatY: seat(chairA).y, chairA: seat(chairA), chairB: seat(chairB), o: table };
  MAP.KitchenDoor = K(7.2, 2.5);
  // the bread basket (a woven bowl + 4 loaves) and the burnt loaf on a plate
  // (props redo) the modelled bread bowl (t14_prop_bread_bowl: wicker, a blue check cloth, four scored loaves) when it is built
  if (E.G.t14_prop_bread_bowl) { const g = new THREE.Group(); g.position.set(K0.x + TX - 0.25, ttop, K0.z + TZ - 0.1); world.add(g); SET.kitchenBread = g;
    E.place('t14_prop_bread_bowl', v3(0, 0, 0), 0.3, 1.0, null, { parent: g, shadow: true }); MAP.KitchenBread = g.position.clone().add(v3(0, 0.3, 0));
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.03, 24), M(0xf2efe8, { roughness: 0.4 })); plate.position.set(K0.x + TX + 0.45, ttop + 0.015, K0.z + TZ + 0.35); world.add(plate);
    const bl = SET.bread({ burnt: 1, s: 0.9 }); bl.position.set(plate.position.x, ttop + 0.03, plate.position.z); bl.rotation.y = 0.5; world.add(bl); SET.burntLoaf = bl; SET.burntPlate = plate; }
  else { const g = new THREE.Group(); g.position.set(K0.x + TX - 0.25, ttop, K0.z + TZ - 0.1); world.add(g); SET.kitchenBread = g;
    const wt = E.canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#a8763e'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 16) { c.fillStyle = (x / 16 + y / 8) % 2 ? '#c8945a' : '#8a5a2c'; c.fillRect(x + 1, y + 1, 14, 6); } });
    wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(4, 1);
    const bw = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.22, 24, 1, true), M(0xffffff, { map: wt, side: THREE.DoubleSide })); bw.position.y = 0.11; bw.castShadow = true; g.add(bw);
    const bb = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), M(0x8a5a2c)); bb.rotation.x = -PI / 2; bb.position.y = 0.01; g.add(bb);
    for (let i = 0; i < 4; i++) { const l = SET.bread({ s: 0.95 }); const a = i / 4 * 2 * PI; l.position.set(Math.cos(a) * 0.14, 0.06 + (i % 2) * 0.05, Math.sin(a) * 0.14); l.rotation.set(0.15 * (i % 2 ? 1 : -1), a + 0.4, 0.25); g.add(l); }
    MAP.KitchenBread = g.position.clone().add(v3(0, 0.3, 0));
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.03, 24), M(0xf2efe8, { roughness: 0.4 })); plate.position.set(K0.x + TX + 0.45, ttop + 0.015, K0.z + TZ + 0.35); world.add(plate);
    const bl = SET.bread({ burnt: 1, s: 0.9 }); bl.position.set(plate.position.x, ttop + 0.03, plate.position.z); bl.rotation.y = 0.5; world.add(bl); SET.burntLoaf = bl; SET.burntPlate = plate; }

  // (props redo: Dad is a BAKER; AUDIT "kitchen sunrise no warm light") the brick bread oven (cracked: OVEN BROKEN) on the left wall,
  // flour sacks + a bread peel beside it, a bread rack of loaves / boules / baguettes on the right wall, a baker's bench with dough,
  // a rolling pin and a cooling loaf, counter clutter (flour canister, crock of spoons, towel, a cut loaf), and a low warm sunrise
  // light through the window over the counter.
  { const KP = (n, x, z, ry, s = 1, y = 0) => E.G[n] ? E.place(n, K(x, z, y), ry, s, null, { shadow: true }) : null;
    KP('t14_prop_oven', -8 + 0.98, -3.2, PI / 2, 1.3);
    KP('t14_prop_flour_sacks', -6.9, -0.6, PI / 2 + 0.3, 1.35);
    { const pe = KP('t14_prop_peel', -7.55, -1.3, PI / 2, 1.2); if (pe) pe.rotateOnWorldAxis(v3(0, 0, 1), 0.15); }
    KP('t14_prop_bread_rack', 8 - 0.45, -3.4, -PI / 2, 1.3); KP('t14_prop_bread_rack', 8 - 0.45, -1.2, -PI / 2, 1.3);
    KP('t14_prop_worktable', 4.9, -6.5 + 0.6, 0, 1.0);
    const cb = lb(counter); KP('t14_prop_counter_set', 2.0, -6.5 + 0.55, 0, 1.0, cb.max.y - 0.02 - K0.y);
    // (review14 r2: "huge empty floor + blank ceiling", P10 / P11) the Welsh dresser of jars + plates on the left wall past the oven,
    // a jar shelf on the back wall by the fridge, a braided rag rug under the table, two more chairs on its far side, stools at the
    // counter, a log basket + broom in the corner, flour dust round the sacks, the hanging pot rack (copper pots, garlic, herbs)
    // from the ceiling between the oven and the table. All off the act paths (the door walk z 2 .. 3.5 at x > 334, the two-shots at
    // x 329 .. 335, z 2 .. 4, their lenses at z > 4.5).
    KP('t14_prop_hutch', -8 + 0.28, 2.5, PI / 2, 1.25);
    KP('t14_prop_log_basket', -7.35, 4.55, 0.4, 1.2);
    KP('t14_prop_jar_shelf', -3.6, -6.5 + 0.02, 0, 1.2, 1.75);
    KP('t14_prop_rag_runner', TX, TZ + 0.1, 0.03, 1.3, 0.006);   // (the oval braided rug read as a target: a woven runner)
    KP('t14_prop_rag_runner', 1.9, 3.4, -0.05, 1.0, 0.007);   // a woven runner under the two-shots' spot (feet on it: no clash)
    KP('in_coat_rack', 7.45, 4.9, -PI / 2, 1.0);
    KP('t14_prop_pot_rack', -4.6, 1.2, PI / 2 + 0.08, 1.15, 5.5);
    for (const dx of [-0.55, 0.55]) E.place('cw_kitchen_chair', K(TX + dx, TZ - 1.2), 0.04 * Math.sign(dx), 1.0);
    for (const x of [1.0, 2.6]) KP('cw_stool', x, -6.5 + 1.75, 0.3 * x, 1.0);
    // the flour dust on the floor round the sacks (soft: a canvas decal, scuffed, with a small shoe print)
    { const ft = E.canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h);
        for (let k = 0; k < 90; k++) { const x = w * (0.5 + (H(k, 31) - 0.5) * 0.8 * H(k, 33)), y = h * (0.5 + (H(k, 32) - 0.5) * 0.8 * H(k, 34)), r = 6 + 26 * H(k, 35) * (1 - 0.6 * Math.hypot(x / w - 0.5, y / h - 0.5));
          const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(250,248,242,${0.2 + 0.35 * H(k, 36)})`); g.addColorStop(1, 'rgba(250,248,242,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
        for (let k = 0; k < 400; k++) { c.fillStyle = `rgba(252,250,246,${0.25 + 0.4 * H(k, 37)})`; const a = H(k, 38) * 6.28, rr = Math.sqrt(H(k, 39)) * w * 0.42; c.fillRect(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr, 1.5, 1.5); }
        c.fillStyle = 'rgba(120,96,70,0.0)'; });
      const fd = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.0), new THREE.MeshStandardMaterial({ map: ft, transparent: true, opacity: 1, emissive: 0x2a2826, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      fd.rotation.x = -PI / 2; fd.position.copy(K(-6.55, -0.7, 0.012)); fd.renderOrder = 1; world.add(fd); }
    const sun = new THREE.PointLight(0xffb070, 0, 14, 1.4); sun.position.copy(K(0.5, -5.2, 3.4)); world.add(sun); SET.kitchenSun = sun;
    SET.kitchenSunK = k => { sun.intensity = 14 * k; }; SET.kitchenSunK(1); RESET.push(() => SET.kitchenSunK(1)); }

  // ------------------------------------------------------------------------------------------------ CEILINGS (review14)
  // AUDIT "interiors spend 25-35 % of the frame on blank ceiling": painted tongue-and-groove boards on both ceilings, exposed
  // beams across them, a paper globe pendant in the bedroom (off: night), two enamel pendants over the kitchen table; the floors'
  // boards a little narrower (the 1 x 1 map stretched them into wide wavy planks)
  { const boardT = (base, groove, n = 16) => { const t = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
        for (let i = 0; i < n; i++) { const x = i * w / n; c.fillStyle = `rgba(255,255,255,${0.04 + 0.05 * H(i, 81)})`; c.fillRect(x + 2, 0, w / n - 4, h);
          c.fillStyle = groove; c.fillRect(x, 0, 2, h); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x + 2, 0, 1, h);
          for (let k = 0; k < 6; k++) { c.fillStyle = 'rgba(120,96,70,0.06)'; c.fillRect(x + 3 + H(i * 7 + k, 82) * (w / n - 6), H(i * 7 + k, 83) * h, 1, 10 + 30 * H(k, i)); } } });
      t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    const beamT = E.canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#7a5434'; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 40; k++) { c.strokeStyle = `rgba(${H(k, 91) < 0.5 ? '50,32,18' : '150,110,70'},0.35)`; c.lineWidth = 1 + H(k, 92); const x = H(k, 93) * w; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 4, h * 0.3, x - 4, h * 0.6, x + (H(k, 94) - 0.5) * 6, h); c.stroke(); } });
    beamT.wrapS = beamT.wrapT = THREE.RepeatWrapping;
    const beamM = M(0xffffff, { map: beamT, roughness: 0.8 });
    const ceilT = boardT('#efe6d6', 'rgba(110,90,70,0.55)'); ceilT.repeat.set(3, 1);
    const kitT = boardT('#f4efe4', 'rgba(120,104,84,0.5)'); kitT.repeat.set(4, 1);
    if (SET.upstairs) SET.upstairs.traverse(n => { if (!n.isMesh) return; const m = n.material;
      if (m && m.name === 'CeilingPlaster' && !m.userData.rv14) { m.map = ceilT; m.needsUpdate = true; m.userData.rv14 = 1; }
      if (m && /^(Dan|Mia|Hall)Floor$/.test(m.name) && m.map && !m.userData.rv14) { m.map.repeat.set(1.6, 1.6); m.userData.rv14 = 1; } });
    if (SET.kitchenRoom) SET.kitchenRoom.traverse(n => { if (!n.isMesh) return; const m = n.material;
      if (m && m.name === 'KitCeiling' && !m.userData.rv14) { m.map = kitT; m.color.set(0xffffff); m.needsUpdate = true; m.userData.rv14 = 1; }
      if (m && m.name === 'KitFloor' && m.map && !m.userData.rv14) { m.map.repeat.set(1.6, 1.6); m.userData.rv14 = 1; } });
    const beam = (parent, w, d, x, y, z, ry = 0) => { const g = new THREE.BoxGeometry(w, 0.26, d); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i) * Math.max(w, d) / 2);
      const b = new THREE.Mesh(g, beamM); b.position.set(x, y, z); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; parent.add(b); return b; };
    // bedroom (room-local; the ceiling underside at y 5.5): four beams across the room (local z -6 .. 6)
    for (const x of [-1.6, -4.3, -7.0, -9.7]) beam(R, 0.24, 11.9, x, 5.5 - 0.13, 0);
    // the paper globe pendant (off) on the ceiling rose (local -5.5, 0): cord + a ribbed paper ball
    { const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.75, 6), M(0xf4f0e8)); cord.position.set(-5.5, 5.5 - 0.375, 0); R.add(cord);
      const pg = new THREE.SphereGeometry(0.42, 24, 16); { const P = pg.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), r = Math.hypot(P.getX(i), P.getZ(i)); const k = 1 + 0.035 * Math.cos(y * 52); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } pg.computeVertexNormals(); }
      const pm = M(0xfbf6ea, { roughness: 0.9, emissive: 0xffe6b8, emissiveIntensity: 0.06 }); const ball = new THREE.Mesh(pg, pm); ball.scale.y = 0.92; ball.position.set(-5.5, 5.5 - 0.75 - 0.38, 0); ball.castShadow = true; R.add(ball);
      const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.05, 16), M(0xf4f0e8)); rose.position.set(-5.5, 5.5 - 0.025, 0); R.add(rose); }
    // kitchen (world; ceiling underside y 5.5, room x -8 .. 8, z -6.5 .. 6.5): beams along Z, two enamel pendants over the table
    for (const x of [-6.0, -2.0, 2.0, 6.0]) beam(world, 0.26, 13.4, K0.x + x, 5.5 - 0.13, K0.z);
    { const shadeM = M(0x2f5a48, { roughness: 0.45, metalness: 0.2, side: THREE.DoubleSide }), inM = M(0xf4efe4, { roughness: 0.5, side: THREE.BackSide }), brassM = M(0xb88a48, { roughness: 0.35, metalness: 0.8 });
      const bulbM = new THREE.MeshStandardMaterial({ color: 0xfff4dc, emissive: 0xffd8a0, emissiveIntensity: 0.9, roughness: 0.3 });
      for (const dx of [-0.75, 0.75]) { const x = K0.x + TX + dx, z = K0.z + TZ, y1 = 3.75;
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 5.5 - y1, 6), M(0x1e1a18)); cord.position.set(x, (5.5 + y1) / 2, z); world.add(cord);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.12, 14), brassM); cap.position.set(x, y1 - 0.02, z); world.add(cap);
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.34, 0.26, 28, 1, true), shadeM); sh.position.set(x, y1 - 0.2, z); sh.castShadow = true; world.add(sh);
        const sh2 = new THREE.Mesh(new THREE.CylinderGeometry(0.069, 0.335, 0.26, 28, 1, true), inM); sh2.position.copy(sh.position); world.add(sh2);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.012, 6, 28), brassM); rim.rotation.x = PI / 2; rim.position.set(x, y1 - 0.33, z); world.add(rim);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), bulbM); bulb.position.set(x, y1 - 0.27, z); world.add(bulb); } }
  }

  // ------------------------------------------------------------------------------------------------ MOM'S WINDOW
  // (the t12_home's windows are panels on a solid wall: nothing behind them) A built front wall in the home's style: horizontal logs
  // with the log ends, a white-trimmed 6-pane window with clear glass, green shutters, a flower box, the eave above; behind it a
  // small dark bedroom: Mom's bed under the window, a nightstand (no lamp: it is OFF), a rug, a dresser. The house faces -Z (the
  // camera looks in from the street side, -Z).
  { const C = MAP.MomHouse = v3(360, 0, 60), fy = 0.36, WX = 0, WY = 2.15, ww = 1.7, wh = 1.75;
    const g = new THREE.Group(); g.position.copy(C); world.add(g); SET.momHouse = g;
    const logT = E.canvasTex(256, 256, (c, w, h) => { const n = 8, lh = h / n;
      for (let i = 0; i < n; i++) { const y = i * lh, gr = c.createLinearGradient(0, y, 0, y + lh); gr.addColorStop(0, '#5a3a22'); gr.addColorStop(0.12, '#a8784a'); gr.addColorStop(0.5, '#c08c58'); gr.addColorStop(0.88, '#8a5e38'); gr.addColorStop(1, '#3e2614');
        c.fillStyle = gr; c.fillRect(0, y, w, lh); for (let k = 0; k < 14; k++) { c.strokeStyle = 'rgba(80,50,28,0.35)'; c.lineWidth = 1.2; const yy = y + 4 + H(i * 31 + k, 1) * (lh - 8); c.beginPath(); c.moveTo(0, yy); c.lineTo(w, yy + (H(k, 2) - 0.5) * 4); c.stroke(); } } });
    logT.wrapS = logT.wrapT = THREE.RepeatWrapping;
    const logM = M(0xffffff, { map: logT, roughness: 0.85 });
    // the wall: a shape with the window hole, uv in units (logs 0.45 high: 8 logs per texture -> repeat 1/3.6 per unit)
    const sh = new THREE.Shape(); sh.moveTo(-5, 0); sh.lineTo(5, 0); sh.lineTo(5, 4.3); sh.lineTo(-5, 4.3); sh.lineTo(-5, 0);
    const hole = new THREE.Path(); hole.moveTo(WX - ww / 2, WY - wh / 2); hole.lineTo(WX - ww / 2, WY + wh / 2); hole.lineTo(WX + ww / 2, WY + wh / 2); hole.lineTo(WX + ww / 2, WY - wh / 2); hole.lineTo(WX - ww / 2, WY - wh / 2); sh.holes.push(hole);
    const wg = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }); { const uv = wg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.6, uv.getY(i) / 3.6); }
    const wall = new THREE.Mesh(wg, logM); wall.position.set(0, fy, -0.3); wall.rotation.y = PI; wall.position.z = 0; wall.castShadow = wall.receiveShadow = true; g.add(wall);
    // (rotation PI: the extrude's front face (+Z) faces -Z; the wall occupies z 0 .. 0.3 inward... flipped: it spans z -0.3 .. 0)
    const trimM = M(0xf2f0ea, { roughness: 0.6 }), shutM = M(0x2f6a52, { roughness: 0.7 }), boxM = M(0x7aa8a0);
    const bx = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const wy = fy + WY;
    bx(ww + 0.3, 0.14, 0.1, WX, wy + wh / 2 + 0.07, -0.34, trimM); bx(ww + 0.45, 0.12, 0.22, WX, wy - wh / 2 - 0.06, -0.4, trimM);       // head + sill
    bx(0.14, wh + 0.28, 0.1, WX - ww / 2 - 0.07, wy, -0.34, trimM); bx(0.14, wh + 0.28, 0.1, WX + ww / 2 + 0.07, wy, -0.34, trimM);       // jambs
    bx(ww, 0.06, 0.05, WX, wy, -0.2, trimM); for (const x of [-ww / 6, ww / 6]) bx(0.05, wh, 0.05, WX + x, wy, -0.2, trimM);           // muntins (6 panes)
    for (const sd of [-1, 1]) { const sht = bx(0.72, wh + 0.1, 0.06, WX + sd * (ww / 2 + 0.52), wy, -0.36, shutM); for (let k = 0; k < 7; k++) bx(0.6, 0.04, 0.03, WX + sd * (ww / 2 + 0.52), wy - wh / 2 + 0.2 + k * 0.24, -0.4, M(0x255844)); }
    const fb = bx(ww + 0.2, 0.3, 0.3, WX, wy - wh / 2 - 0.3, -0.5, boxM);
    for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), M([0xf2a0b8, 0xffffff, 0xf6d070][k % 3])); f.position.set(WX - ww / 2 + 0.15 + k * (ww - 0.1) / 6, wy - wh / 2 - 0.08, -0.5); g.add(f); }
    bx(10.4, 0.3, 1.4, 0, fy + 4.45, -0.55, M(0x9a3a34)); bx(10.4, 0.18, 0.12, 0, fy + 4.28, -1.22, trimM);                           // the eave
    bx(10.4, fy, 1.6, 0, fy / 2, -0.75, M(0x6a5a4a));                                                                                  // the footing
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshStandardMaterial({ color: 0xa8bccc, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false }));
    glass.position.set(WX, wy, -0.15); glass.rotation.y = PI; glass.renderOrder = 3; g.add(glass);
    // the room behind (z 0 .. 4.2, x -3 .. 3), dim plaster, a floor
    const wallT = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b8a898'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { c.fillStyle = 'rgba(150,120,100,0.3)'; c.fillRect(x, 0, 12, h); } });
    wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(3, 1);
    const rm = M(0xffffff, { map: wallT, side: THREE.BackSide });
    const room = new THREE.Mesh(new THREE.BoxGeometry(6, 3.9, 4.2), [rm, rm, M(0xcfc4b6, { side: THREE.BackSide }), M(0x6a4a30, { side: THREE.BackSide }), rm, rm]);
    room.geometry.groups = room.geometry.groups.filter(gr => gr.materialIndex !== 5); room.position.set(0, fy + 1.95, 2.1); g.add(room);
    const bed = E.place('bed', v3(C.x, fy, C.z + 2.0), PI / 2, 0.8); { const bb = lb(bed); bed.position.x += (C.x + 2.9) - bb.max.x; bed.position.z += (C.z + 1.9) - bb.min.z; }
    const b2 = lb(bed), bcx = (b2.min.x + b2.max.x) / 2, bcz = (b2.min.z + b2.max.z) / 2, btop = topAt(bed, bcx, bcz) ?? (b2.min.y + 1);
    MAP.MomBed = { p: v3(bcx, btop, bcz), ry: -PI / 2, len: (b2.max.x - b2.min.x) * 0.86, w: (b2.max.z - b2.min.z) * 0.8, head: v3(b2.max.x - 0.75, btop, bcz) };
    E.place('gd_pillow', v3(b2.max.x - 0.8, btop - 0.02, bcz), PI / 2, 0.85);
    E.place('in_rug', v3(C.x - 0.8, fy + 0.01, C.z + 2.2), 0, 0.8);
    const ns = E.place('nightstand', v3(C.x - 1.6, fy, C.z + 3.7), PI, 0.8); const nt = lb(ns).max.y;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.16, 12), M(0xb8c8d8, { roughness: 0.1, transparent: true, opacity: 0.6 })); cup.position.set(C.x - 1.5, nt + 0.08, C.z + 3.7); world.add(cup);
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.22), M(0x7a2e2a)); book.position.set(C.x - 1.75, nt + 0.03, C.z + 3.65); book.rotation.y = 0.3; world.add(book);
    MAP.MomWindow = v3(C.x + WX, fy + WY, C.z - 0.15);
    // outside: a strip of the street (cobbles) and the garden in front; the lava glow lights the front + leaks in through the glass
    const st = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), M(0x8a8078, { map: E.tex('../textures/cobble_col.jpg', 3, 2.5) })); st.rotation.x = -PI / 2; st.position.set(C.x, 0.01, C.z - 6.6); world.add(st);
    const gl = new THREE.PointLight(0xff6a24, 0, 16, 1.5); gl.position.set(C.x - 0.6, 0.9, C.z - 5.5); world.add(gl);
    const gi = new THREE.PointLight(0xff7a30, 0, 6, 1.8); gi.position.set(C.x + 0.5, fy + 2.4, C.z + 0.8); world.add(gi);
    const moon = new THREE.PointLight(0xa8b8e0, 0.9, 8, 1.6); moon.position.set(C.x - 1.5, fy + 3.2, C.z + 1.0); world.add(moon);   // the room's moonlight fill
    SET.momGlow = k => { gl.intensity = 9 * k; gi.intensity = 1.6 * k; };
    RESET.push(() => SET.momGlow(0)); }
  return { beds };
}
