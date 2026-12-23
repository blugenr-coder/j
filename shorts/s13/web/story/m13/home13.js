// s13 "Don't Blink" - THE INTERIORS (web/story/m13/home13.js). Sets part. Far from the town so nothing outside leaks in.
// BEDROOM (night, look 'bhome'): s8's gd_upstairs model (MAP.Bedroom = its origin (300, 0, 0)); the room used is DANIEL'S room of
//   that model (local x -11 .. -0.2, z -6 .. 6, navy-and-white stripe paper, the window in the end wall x -11 looking WEST), made
//   the siblings' shared room: TWO BEDS with their headboards on the back wall (z -6): Mia's by the window (local x -8.8),
//   Daniel's by the door (local x -3.6); a nightstand between them with a table lamp (the warm practical) and a night light, a rug,
//   a wardrobe, a bookshelf, a toy box, a poster, plushies. Out of the window: the town at night (lit windows) and, far off over
//   the trees, THE BELL TOWER (a copy of the real one; SET.bedroomTowerBell = its bell pivot, rings with SET.bellRing).
//   MAP.BedDan / MAP.BedMia = { p (mattress top centre, world), ry (the facing of a body lying in it: head toward the headboard),
//   len (mattress length), w (width), head (the pillow point) }; MAP.BedroomWindow (the window centre, world), MAP.BedroomDoor.
// KITCHEN (day, look 'bday'): s7's cw_kitchen_room shell (MAP.Kitchen = its origin (330, 0, 0); local x -8..8, z -6.5..6.5, the
//   lens side +Z is open), the counter + sink under the sunny window, the fridge, THE TABLE in the middle with two chairs facing each
//   other across it (the staring contests), pancakes on the table (SET.kitchenPancakes: hide it except on the last morning).
//   MAP.KitchenTable = { p (table top centre, world), ry (chair A faces along ry: +X), gap (chair seat centre offset from p), seatY,
//   chairA, chairB (seat-top world points) }.
export function home13(E, ST, U) {
  const { THREE, v3, PI, world, SET } = E;
  const { M, mesh } = U;
  const MAP = SET.MAP;
  const B0 = MAP.Bedroom = v3(300, 0, 0), K0 = MAP.Kitchen = v3(330, 0, 0);
  const lb = ob => { ob.updateMatrixWorld(true); return new THREE.Box3().setFromObject(ob); };
  const topAt = (ob, x, z, y0 = 6) => { const rc = new THREE.Raycaster(v3(x, y0, z), v3(0, -1, 0)); ob.updateMatrixWorld(true); const h = rc.intersectObject(ob, true)[0]; return h ? h.point.y : null; };
  // ------------------------------------------------------------------------------------------------ BEDROOM
  const up = E.place('gd_upstairs', B0.clone(), 0, 1); SET.upstairs = up;
  const B = (x, z, y = 0) => v3(B0.x + x, B0.y + y, B0.z + z);
  const BS = 0.8;
  const beds = {};
  for (const [id, x] of [['mia', -8.8], ['dan', -3.6]]) { const o = E.place('bed', B(x, -6 + 0.05), 0, BS); const b = lb(o);
    o.position.z += (B0.z - 6 + 0.06) - b.min.z; const bb = lb(o), cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
    const top = topAt(o, cx, cz + 0.4) ?? (bb.min.y + 1.0);
    beds[id] = { o, p: v3(cx, top, cz + 0.25), ry: PI, len: (bb.max.z - bb.min.z) * 0.86, w: (bb.max.x - bb.min.x) * 0.8, head: v3(cx, top, bb.min.z + 0.75) }; }
  MAP.BedDan = beds.dan; MAP.BedMia = beds.mia;
  for (const id of ['mia', 'dan']) { const bd = beds[id]; E.place('gd_pillow', v3(bd.head.x, bd.head.y - 0.02, bd.head.z + 0.05), 0, 0.85); }
  // Mia's own duvet (Daniel's is the cast's SET.duvet13: the tuck-in)
  { const bd = beds.mia; E.place('gd_duvet', v3(bd.p.x, bd.p.y - 0.62, bd.p.z + 0.55), 0, 0.82); }
  // the nightstand between the beds + the table lamp (in_lamp_table: the engine's indoor practical) + the night light
  { const x = -6.2, ns = E.place('nightstand', B(x, -6 + 0.75), 0, 0.85); const t = lb(ns).max.y;
    E.place('in_lamp_table', B(x - 0.15, -6 + 0.7, t - B0.y), 0.3, 0.8); E.place('gd_nightlight', B(x + 0.35, -6 + 0.95, t - B0.y), 0.2, 0.7); MAP.Nightstand = B(x, -6 + 0.75, t); }
  E.place('in_rug', B(-5.6, 0.6, 0.01), 0, 1.15);
  E.place('in_wardrobe', B(-9.3, 6 - 0.85), PI, 1.0);
  E.place('in_bookshelf_full', B(-6.4, 6 - 0.45), PI, 0.95);
  E.place('in_toy_box', B(-2.3, 6 - 0.95), PI, 0.85);
  E.place('gd_plush_bear', B(-2.0, 6 - 0.95, 1.05), PI + 0.4, 0.8);
  E.place('gd_plush_bunny', B(-8.2, -3.0, beds.mia.p.y - B0.y + 0.05), 0.3, 0.6);
  if (E.G.in_poster) E.place('in_poster', B(-3.6, -6 + 0.12, 3.4), 0, 0.9);
  MAP.BedroomWindow = B(-11, 0, 2.4); MAP.BedroomDoor = B(-0.2, 0, 0);
  // the view out of the window (west, local -X): a garden, the town's back gardens with lit windows, the woods, THE TOWER far off
  const view = new THREE.Group(); view.position.copy(B0); world.add(view);
  { const g = new THREE.PlaneGeometry(260, 220); g.rotateX(-PI / 2); g.translate(-11 - 130, -0.2, 0); mesh(g, M(0x6a8a4a, { map: E.tex('../textures/grass_col.jpg', 40, 34) }), view, false);
    const I = (n, x, z, ry, s) => E.place(n, v3(B0.x + x, B0.y - 0.2, B0.z + z), ry, s);
    I('st_picket_fence', -15, -2.5, PI / 2, 1); I('st_picket_fence', -15, 1.5, PI / 2, 1); I('nt_oak', -19, -6, 0.4, 1.0); I('nt_bush_round', -14, 4, 0.7, 0.9);
    I('house_d', -40, -16, PI / 2, 0.9); I('t12_cabin_b', -36, 15, PI / 2, 1.0); I('house_a', -58, -13, PI / 2 + 0.3, 0.8); I('st_lamp_classic', -24, 3.5, PI / 2, 1);
    for (let k = 0; k < 34; k++) { const z = -70 + k * 4.2 + E.hash(k, 3) * 2, x = (Math.abs(z) < 14 ? -100 : -72) - E.hash(k, 4) * 30; I('nt_pine_tall', x, z, E.hash(k, 5) * 6, (Math.abs(z) < 14 ? 1.6 : 2.4) + E.hash(k, 6) * 1.2); }
    // THE TOWER beyond the trees (a copy of the real one, its own bell), seen through the window over the treetops
    // review13_0: it stood on the ground plane, so from the room only its legs showed at the window's top edge (its bell and roof
    // were above the frame) and house_a hid the rest: sunk 7.5 (its base is behind the houses and trees anyway) so the bell and
    // the roof sit inside the window, house_a moved out of the sight line; its bell rings with the real one (ST.bellCopies13)
    if (SET.tower13) { const tc = SET.tower13.clone(true); tc.position.set(B0.x - 86, B0.y - 7.7, B0.z - 1.5); tc.quaternion.identity(); world.add(tc);
      tc.traverse(n => { if (n.name === 'BellRope13') n.visible = false; }); SET.bedroomTower = tc;
      const bp = tc.getObjectByName('BellPivot13'); if (bp) { SET.bedroomTowerBell = bp; (ST.bellCopies13 || []).push(bp); }
      SET.prac13(v3(B0.x - 86, B0.y - 7.7 + 10.3, B0.z - 1.5), { I: 10, d: 14, tag: 'bedroomTower' }); } }
  // ------------------------------------------------------------------------------------------------ KITCHEN
  const kr = E.place('cw_kitchen_room', K0.clone(), 0, 1); SET.kitchenRoom = kr;
  kr.traverse(n => { if (n.name === 'WallFront' || n.name === 'WallFrontMesh') n.visible = false; });
  const K = (x, z, y = 0) => v3(K0.x + x, K0.y + y, K0.z + z);
  const counter = E.place('bt2_kitchen_counter', K(0.5, -6.5 + 1.5), 0, 1.0); { const b = lb(counter); counter.position.z += (K0.z - 6.5 + 0.05) - b.min.z; }
  const fr = E.place('cw_fridge', K(-5.6, -6.5 + 1.0), 0, 0.95); { const b = lb(fr); fr.position.z += (K0.z - 6.5 + 0.06) - b.min.z; }
  E.place('in_plant_pot', K(6.6, -5.6), 0.5, 0.9);
  if (E.G.ho_clock_wall) E.place('ho_clock_wall', K(-2.6, -6.5 + 0.12, 3.9), 0, 0.8);
  const TX = -0.6, TZ = 0.6;
  const table = E.place('bt2_kitchen_table', K(TX, TZ), 0, 1.0); const tb = lb(table);
  const ttop = topAt(table, K0.x + TX + 0.9, K0.z + TZ + 0.6) ?? (tb.max.y - 0.25);
  const gap = 1.55, chairA = E.place('cw_kitchen_chair', K(TX - gap, TZ), PI / 2, 1.0), chairB = E.place('cw_kitchen_chair', K(TX + gap, TZ), -PI / 2, 1.0);
  const seat = ch => { const st = ch.getObjectByName('SeatTop'); if (st) { st.updateMatrixWorld(true); return st.getWorldPosition(v3()); } const b = lb(ch); return v3((b.min.x + b.max.x) / 2, b.min.y + 0.75, (b.min.z + b.max.z) / 2); };
  MAP.KitchenTable = { p: v3(K0.x + TX, ttop, K0.z + TZ), ry: PI / 2, gap, seatY: seat(chairA).y, chairA: seat(chairA), chairB: seat(chairB), o: table };
  const pc = E.place('bt2_pancakes', v3(K0.x + TX + 0.05, ttop, K0.z + TZ + 0.55), 0.3, 0.9); SET.kitchenPancakes = pc;
  return { beds };
}
