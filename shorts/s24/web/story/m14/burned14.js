// s14 "Never Climb the Mountain" - THE BURNED HALF, redone with modelled assets (web/story/m14/burned14.js). Props part of the
// visual redo (docs/audit14/REDO_PLAN.md V4, AUDIT_14 line 3 "a single cabin stands in for burned houses", "grey tubes with a
// floating pink disc"). Called by props14.js (which world14.js runs after the blockout town is placed and BEFORE town14.js).
// Static set dressing; the only thing that changes per frame is nothing (the embers are a constant faint emissive).
//
//   HOUSES      the blockout's charred clones of the lake houses (SET.townHouses entries with burned: true, west side x -13) are
//               hidden and replaced, at the same z, by bpy models of houses that BURNED: t14_prop_burned_house_a (a collapsed log
//               cabin, chimney standing), _b (a two-storey shell, its floor fallen into a slope), _c (burnt to the ground, roof caved
//               in on the rubble) (src/models/t14_prop_burned.py). Their entries get burned: false + charred: true, so town14.js's
//               old code-primitive rafters / rubble / pickets are not added on top. SET.burnedHouses = the new groups.
//   FENCES      t14_prop_burned_fence sections along the yard fronts (x -7.4), with gaps at the old paths; t14_prop_rubble heaps
//               by the fronts; a few t14_prop_dead_tree.
//   THE SWING   the MELTED SWING SET (t14_prop_swing: the sagging bar, a buckled leg, fused chains, one seat hanging, one melted
//               into a puddle) at MAP.Swing inside SET.swing (the blockout's tubes in it are hidden; SET.swing keeps its position /
//               turn). An ash yard under it (cinders, a soot ring) and the 1976 plaque (t14_prop_plaque) at the yard's street edge:
//               MAP.Plaque (its plate's centre, world; look at it from +X).
// Nothing here moves an anchor (MAP.Swing, the house z's, the street) or touches the living half (town14v.js).
export const BURNED14_ASSETS = ['t14_prop_burned_house_a', 't14_prop_burned_house_b', 't14_prop_burned_house_c', 't14_prop_burned_fence',
  't14_prop_rubble', 't14_prop_dead_tree', 't14_prop_plaque', 't14_prop_swing'];

export function burned14(E, ST) {
  const { THREE, PI, v3, world, SET, place } = E;
  const MAP = SET.MAP, H = (a, b) => E.hash(a, b);
  const has = n => !!E.G[n];
  const W = new THREE.Group(); W.name = 'burned14'; world.add(W);
  const P = (n, x, z, ry, s = 1, o = {}) => has(n) ? place(n, v3(x, o.y ?? 0, z), ry, s, null, { parent: W, ...o }) : null;
  // charred materials: a little less environment sheen (soot is matte). (No live embers: the fire was fifty years ago.)
  const emberize = ob => ob && ob.traverse(n => { if (!n.isMesh) return; const ms = Array.isArray(n.material) ? n.material : [n.material];
    for (const m of ms) { 
      if (/^Char|^Soot|^Ash|BurntBark/.test(m.name)) m.envMapIntensity = 0.6; } });

  // ------------------------------------------------------------------------------------------------ the houses
  SET.burnedHouses = [];
  const VAR = ['t14_prop_burned_house_a', 't14_prop_burned_house_b', 't14_prop_burned_house_c', 't14_prop_burned_house_a', 't14_prop_burned_house_b', 't14_prop_burned_house_c'];
  const burnedEntries = (SET.townHouses || []).filter(h => h.burned);
  burnedEntries.forEach((h, i) => { const name = VAR[i % VAR.length]; if (!has(name)) return;
    h.o.visible = false; h.burned = false; h.charred = true;
    const mirror = i % 2 === 1, s = name.endsWith('_c') ? 1.15 : 1.1;
    const g = P(name, -14.2 + (H(i, 5) - 0.5) * 0.8, h.z + (H(i, 6) - 0.5) * 0.8, PI / 2 + (H(i, 7) - 0.5) * 0.16, s, { shadow: true });
    if (mirror) g.scale.z *= -1;   // (three flips the winding for a negative determinant)
    emberize(g); SET.burnedHouses.push(g); h.o2 = g;
    // the yard front: charred fence sections either side of the old path (gap round z = h.z), rubble by the front
    P('t14_prop_burned_fence', -7.4, h.z - 2.9, PI / 2 + (H(i, 8) - 0.5) * 0.1, 0.95);
    if (i % 3 !== 1) P('t14_prop_burned_fence', -7.4, h.z + 2.9, PI / 2 + (H(i, 9) - 0.5) * 0.1, 0.95);
    if (i % 2 === 0) P('t14_prop_rubble', -9.4, h.z + 1.4 * (H(i, 10) - 0.5) + 2.0, H(i, 11) * 6, 0.9);
  });
  // (the gap house slot z -13.5 = the swing yard; its yard gets the plaque + fences on either side of the swing)
  // dead trees at the backs of the yards
  for (const [x, z, s, r] of [[-19.5, -42.5, 1.05, 0.4], [-21, -19.5, 1.2, 2.1], [-18.5, 3.8, 0.95, 4.2], [-20, 15.5, 1.15, 1.0]]) P('t14_prop_dead_tree', x, z, r, s, { shadow: true });

  // ------------------------------------------------------------------------------------------------ the melted swing set
  if (SET.swing && has('t14_prop_swing')) { const sw = SET.swing;
    for (const c of sw.children) c.visible = false;
    const g = place('t14_prop_swing', v3(0, 0, 0), 0, 1.0, null, { parent: sw, shadow: true }); g.name = 'MeltedSwing14'; SET.swingModel = g;
    // the ash yard under it: a soft soot ring + cinders (a decal on the scorched ground)
    const at = E.canvasTex(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(14,12,11,0.9)'); gr.addColorStop(0.55, 'rgba(26,22,20,0.7)'); gr.addColorStop(1, 'rgba(30,26,24,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 500; k++) { const a = H(k, 31) * 2 * PI, r = Math.sqrt(H(k, 32)) * w * 0.45, x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r * 0.7, l = H(k, 33) < 0.5 ? 120 : 8;
        c.fillStyle = `rgba(${l},${l - 4},${l - 8},${0.35 + 0.4 * H(k, 34)})`; c.fillRect(x, y, 1 + 3 * H(k, 35), 1 + 2 * H(k, 36)); } });
    const ash = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 4.6), new THREE.MeshStandardMaterial({ map: at, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    ash.rotation.x = -PI / 2; ash.position.y = 0.012; ash.receiveShadow = true; sw.add(ash);
    // the plaque at the yard's street edge (faces the street, +X)
    const pq = P('t14_prop_plaque', -8.3, -10.6, PI / 2 - 0.25, 1.0); MAP.Plaque = v3(-8.3 + 0.33 * Math.cos(-0.25) * 1, 0.52, -10.6);
    P('t14_prop_burned_fence', -7.4, -17.2, PI / 2 + 0.05, 0.95); P('t14_prop_rubble', -10.2, -17.8, 1.3, 0.75);
    emberize(sw); emberize(pq); }
  for (const c of W.children) emberize(c);
  return W;
}
