// s17 "Silent After Dark" - THE KIDS' BEDROOM (web/story/m17/room17.js). DESIGN part block-in (docs/ASSETS.md "Bedroom").
// s8's gd_upstairs (as #13's bedroom, /home/user/j/shorts/s13/web/story/m13/home13.js): DANIEL'S ROOM of that model (local x -11 ..
// -0.2, z -6 .. 6, the window in the end wall x -11), made the siblings' room, at MAP.Bedroom = (300, 0, 300) (far from the street
// at z -300 and the stub at the origin: nothing leaks in).
//   back wall z -6: Mia's bed (x -8.8, by the window) | THE FIREPLACE t17_fireplace (x -6.2: the chimney opening, the Hark's arm
//   comes out of its firebox, line 19, and pats Mia's pillow next to it, line 20) | Daniel's bed (x -3.6)
//   front wall z +6: THE CLOSET (in_wardrobe x -9.3, its Door_L / Door_R swing: the gorilla-mask jump, line 15), bookshelf, toy box
//   the window (x -11, centre y 2.4): outside it OUR PORCH ROOF (t17_house_e's 'Porch' node, set so its shed roof is just under the
//   sill: Daniel climbs out onto it, line 20) and across the yard + the road the opposite houses with lit windows, a street lamp.
// MAP.BedMia / MAP.BedDan = { p (mattress top centre), head (pillow point), ry, len, w }, MAP.Fireplace = { p (firebox mouth centre
// on the hearth), flue (flue bottom point, where the arm appears) }, MAP.BedroomWindow, MAP.Closet.
export function room17(E, ST) {
  const { THREE, v3, PI, world, SET, place } = E;
  const MAP = SET.MAP;
  const B0 = MAP.Bedroom = v3(300, 0, 300);
  const B = (x, z, y = 0) => v3(B0.x + x, B0.y + y, B0.z + z);
  const lb = ob => { ob.updateMatrixWorld(true); return new THREE.Box3().setFromObject(ob); };
  const topAt = (ob, x, z, y0 = 6) => { const rc = new THREE.Raycaster(v3(x, y0, z), v3(0, -1, 0)); ob.updateMatrixWorld(true); const h = rc.intersectObject(ob, true)[0]; return h ? h.point.y : null; };
  const up = place('gd_upstairs', B0.clone(), 0, 1); SET.upstairs = up;
  // beds (as #13: headboards on the back wall)
  const BS = 0.8, beds = {};
  for (const [id, x] of [['mia', -8.9], ['dan', -3.5]]) { const o = place('bed', B(x, -6 + 0.05), 0, BS); const b = lb(o);
    o.position.z += (B0.z - 6 + 0.06) - b.min.z; const bb = lb(o), cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
    const top = topAt(o, cx, cz + 0.4) ?? (bb.min.y + 1.0);
    beds[id] = { o, p: v3(cx, top, cz + 0.25), ry: PI, len: (bb.max.z - bb.min.z) * 0.86, w: (bb.max.x - bb.min.x) * 0.8, head: v3(cx, top, bb.min.z + 0.75) }; }
  MAP.BedDan = beds.dan; MAP.BedMia = beds.mia;
  for (const id of ['mia', 'dan']) { const bd = beds[id]; const pl = place('gd_pillow', v3(bd.head.x, bd.head.y - 0.02, bd.head.z + 0.05), 0, 0.85); if (id === 'mia') SET.miaPillow = pl; }
  // THE FIREPLACE between the beds (its back on the back wall z -6)
  { const fp = place('t17_fireplace', B(-6.2, -6 + 0.02), 0, 1); SET.fireplace = fp;
    MAP.Fireplace = { p: B(-6.2, -6 + 0.55, 0.1), flue: B(-6.2, -6 + 0.25, 0.95), mouth: B(-6.2, -6 + 0.72, 0.5) }; }
  place('in_rug', B(-5.6, 0.8, 0.01), 0, 1.15);
  const wd = place('in_wardrobe', B(-9.0, 6 - 0.45), PI, 1.0); SET.closet = wd; MAP.Closet = B(-9.0, 6 - 1.4);
  place('in_bookshelf_full', B(-6.4, 6 - 0.3), PI, 0.95);
  place('in_toy_box', B(-2.6, 6 - 0.7), PI, 0.85);
  place('gd_plush_bunny', B(-8.3, -3.2, beds.mia.p.y - B0.y + 0.05), 0.3, 0.6);
  place('in_lamp_table', B(-2.1, -5.4, 0), 0.3, 1.0);
  MAP.BedroomWindow = B(-11, 0, 2.4); MAP.BedroomDoor = B(-0.2, 0, 0);
  // OUTSIDE THE WINDOW (local -X): our porch roof under the sill, the yard, the road, the opposite houses
  { const h = place('t17_house_e', B(-11 + 3.5, 1.6, -2.05), -PI / 2, 1); SET.roomPorch = h;
    h.traverse(n => { if (/^(Body|Roof|Chimney|BedSash)$/.test(n.name)) n.visible = false; });
    const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, ...o });
    const pl = (w, d, x, z, y, m) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const o = new THREE.Mesh(g, m); o.position.copy(B(x, z, y)); o.receiveShadow = true; world.add(o); return o; };
    pl(70, 90, -40, 0, -2.1, M(0x7d9a62, { map: E.tex('../textures/grass_col.jpg', 16, 20) }));
    pl(8, 90, -24, 0, -2.08, M(0x9a9aa2, { map: E.tex('../textures/asphalt_col.jpg', 1.4, 15) }));
    pl(2.5, 90, -19, 0, -2.07, M(0xb8b4ac, { map: E.tex('../textures/concrete_col.jpg', 0.8, 30) }));
    for (const [z, v] of [[-14, 'b'], [-5.5, 'c'], [3, 'a'], [11.5, 'd'], [20, 'b']]) place('t17_house_' + v, B(-38, z, -2.1), PI / 2, 1);
    place('st_lamp_classic', B(-19.5, -4, -2.1), PI / 2, 1); place('st_lamp_classic', B(-28.5, 9, -2.1), -PI / 2, 1);
    for (const z of [-9, 9]) place('st_picket_fence', B(-17.4, z, -2.1), PI / 2, 1);
    for (let k = 0; k < 10; k++) place('nt_pine_tall', B(-52 - E.hash(k, 11) * 10, -30 + k * 6.5, -2.1), E.hash(k, 12) * 6, 1.3 + E.hash(k, 13) * 0.5); }
  return { beds };
}
