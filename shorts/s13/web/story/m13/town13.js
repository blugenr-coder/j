// s13 "Don't Blink" - THE TOWN AT NIGHT (web/story/m13/town13.js). Sets part.
// One street along Z (x -4..4, z +46 .. -42) that runs north straight into the woods path (SET.L13.PATH starts at (0, 0, -45)).
// Houses on both sides with their fronts on the street (lake house_a-d + #12's t12 cabins; the family's home = t12_home on the
// east side at z ~8, front door facing west), every 'Window' glows at night (engine), front gardens (picket fences, flower beds,
// planters), cobbles + kerbs, street lamps (st_lamp_classic: halo + ground pool) and lantern posts, paper-lantern strings across
// the street (#12 kit), a little square at the north end (the well, a market stall, a bench, barrels, crates), a wash line,
// back gardens with trees, a south end house closing the street.
//   MAP.Street (0, 0, 0), MAP.HomeDoor (in front of the home's door, on the street side), MAP.HomeRy (the home's facing),
//   MAP.Square (the well square), MAP.StreetNorth (0, 0, -40) (the line walks out of town here), SET.townHouses [{ o, name, side, z }]
export function town13(E, ST, U) {
  const { THREE, v3, PI, world, SET } = E;
  const { M, mesh, merge } = U;
  const H = (a, b) => E.hash(a, b);
  const MAP = SET.MAP, L = SET.L13;
  const lb = ob => { ob.updateMatrixWorld(true); const inv = ob.matrixWorld.clone().invert(), b = new THREE.Box3(), t = new THREE.Box3();
    ob.traverse(n => { if (!n.isMesh) return; if (!n.geometry.boundingBox) n.geometry.computeBoundingBox(); t.copy(n.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, n.matrixWorld)); b.union(t); });
    return b.applyMatrix4(new THREE.Matrix4().makeScale(ob.scale.x, ob.scale.y, ob.scale.z)); };
  // ------------------------------------------------------------------------------------------------ the street
  const Z0 = 46, Z1 = -42, SW = 4;
  { const ct = E.tex('../textures/cobble_col.jpg', 3, (Z0 - Z1) / 3); const g = new THREE.PlaneGeometry(2 * SW, Z0 - Z1); g.rotateX(-PI / 2); g.translate(0, 0.025, (Z0 + Z1) / 2);
    const m = mesh(g, M(0xb8ae9e, { map: ct, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 }), world, false); m.name = 'Street13';
    // the square at the north end (a cobble disc r 9 at (0, -31)), its edge softened by a ring of kerb stones
    const sq = new THREE.CircleGeometry(9, 48); sq.rotateX(-PI / 2); sq.translate(0, 0.022, -31); const uv = sq.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 5, uv.getY(i) * 5);
    const ct2 = E.tex('../textures/cobble_col.jpg', 1, 1); const sm2 = mesh(sq, M(0xb8ae9e, { map: ct2, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3 }), world, false); sm2.name = 'Square13'; }
  // kerbs along both sides (instanced t12_kerb), sidewalk gravel strips (x 4..6.4)
  { const list = []; for (const s of [-1, 1]) for (let z = Z0 - 0.4; z > Z1 + 0.4; z -= 0.66) { if (z < -22.5 && z > -39.5) continue; list.push([s * (SW + 0.05), z, PI / 2 + (H(z, s) - 0.5) * 0.06, 1]); }
    E.inst('t12_kerb', list, { shadow: false });
    for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(2.4, Z0 - Z1); g.rotateX(-PI / 2); g.translate(s * (SW + 1.25), 0.018, (Z0 + Z1) / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1, uv.getY(i) * 30);
      mesh(g, M(0xa49a8a, { map: ST.dirtT13, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 }), world, false).name = 'Sidewalk13'; } }
  // ------------------------------------------------------------------------------------------------ the houses
  // [name, scale, gap after] per side, south -> north. Front = local +Z (lake + t12 kits). East side faces west (ry -PI/2).
  const EAST = [['house_b', 0.9, 2.5], ['t12_cabin_a', 1.05, 3], ['t12_home', 1.0, 3.5], ['house_d', 0.9, 2.5], ['t12_cabin_c', 1.0, 0]];
  const WEST = [['house_a', 0.9, 2.5], ['t12_cabin_b', 1.05, 3], ['house_c', 0.9, 3], ['t12_cabin_a', 1.0, 2.5], ['house_b', 0.9, 0]];
  SET.townHouses = [];
  const FRONT = 9.5;   // the front line (|x| of the porch fronts); front gardens x 6.6 .. 9.5
  const row = (list, side, zStart) => { let z = zStart;
    for (const [n, s, gap] of list) { if (!E.G[n]) continue; const ry = side > 0 ? -PI / 2 : PI / 2, probe = E.place(n, v3(0, -200, 0), 0, s); const b = lb(probe); probe.parent.remove(probe);
      const wid = b.max.x - b.min.x, cxl = (b.max.x + b.min.x) / 2, front = b.max.z;     // local: width along x, the front at max z
      // world: x = side * (FRONT + (front - local z)) ; along the street the local x axis maps to world -z*side... place by centre
      const zc = z - wid / 2;
      const ox = side * (FRONT + front), oz = zc + (side > 0 ? -cxl : cxl);
      const o = E.place(n, v3(ox, 0, oz), ry, s); SET.townHouses.push({ o, name: n, side, z: zc, wid, depth: b.max.z - b.min.z, front: v3(side * FRONT, 0, zc) });
      z -= wid + gap; }
    return z; };
  const eEnd = row(EAST, 1, 40), wEnd = row(WEST, -1, 41);
  const home = SET.townHouses.find(h => h.name === 't12_home');
  if (home) { MAP.HomeDoor = v3(FRONT - 1.4, 0, home.z); MAP.HomeRy = -PI / 2; MAP.Home = home.o.position.clone(); SET.homeHouse = home.o; }
  // a house closing the south end of the street (facing north) + two behind the rows (seen between the houses)
  E.place('house_c', v3(0, 0, Z0 + 10.5), PI, 0.9);
  for (const [n, x, z, ry] of [['t12_cabin_b', 30, 20, -PI / 2], ['house_d', -31, -4, PI / 2], ['t12_cabin_c', 31, -14, -PI / 2]]) E.place(n, v3(x, 0, z), ry, 0.9);
  // ------------------------------------------------------------------------------------------------ front gardens, lamps, strings, props
  const fenceHalf = (() => { const g = E.G.st_picket_fence && E.G.st_picket_fence.scene; if (!g) return 1.5; const b = new THREE.Box3().setFromObject(g); return (b.max.x - b.min.x) / 2; })();
  for (const h of SET.townHouses) { const s = h.side, fx = s * (SW + 2.6);
    // a fence along the front with a gap for the path to the door (the middle 2.4), flower beds either side of the gate
    for (let z = h.z + h.wid / 2 - fenceHalf; z > h.z - h.wid / 2 + fenceHalf - 0.1; z -= 2 * fenceHalf) { if (Math.abs(z - h.z) < 1.2 + fenceHalf) continue; E.place('st_picket_fence', v3(fx, 0, z), PI / 2, 1); }
    E.place('st_flowerbed', v3(s * (SW + 4.2), 0, h.z + 2.9), PI / 2, 0.75); E.place('st_planter', v3(s * (SW + 4.0), 0, h.z - 2.6), 0, 0.85);
    // the path to the door (a strip of cobbles across the verge)
    const g = new THREE.PlaneGeometry(FRONT - SW - 2.4, 1.6); g.rotateX(-PI / 2); g.translate(s * (SW + 2.4 + (FRONT - SW - 2.4) / 2), 0.03, h.z); mesh(g, M(0xb8ae9e, { map: E.tex('../textures/cobble_col.jpg', 0.6, 1.2), polygonOffset: true, polygonOffsetFactor: -3 }), world, false); }
  // street lamps every 14 alternating sides (+ practical lights), lantern posts by some gates
  MAP.StreetLamps = [];
  for (let k = 0; k < 6; k++) { const z = 38 - k * 13, s = k % 2 ? 1 : -1, p = v3(s * (SW + 0.9), 0, z); E.place('st_lamp_classic', p, s > 0 ? -PI / 2 : PI / 2, 1); SET.prac13(p.clone().add(v3(0, 4.2, 0)), { I: 14, d: 20, tag: 'lamp' }); MAP.StreetLamps.push(p); }
  // paper-lantern strings across the street (#12 kit) between the lamp heads, sagging
  if (SET.kit.lanternString) for (let k = 0; k < 5; k++) { const z = 38 - k * 13, s = k % 2 ? 1 : -1; SET.kit.lanternString(v3(s * (SW + 0.9), 4.25, z), v3(-s * (SW + 0.9), 4.25, z - 13), { n: 7, sag: 1.1, c0: k }); }
  // the square: the well, a market stall, a bench, barrels, crates, a lantern post; a wash line between two houses
  MAP.Square = v3(0, 0, -31);
  E.place('t12_well', v3(-4.5, 0, -31.5), 0.3, 1.1); E.place('t12_market', v3(6.2, 0, -28.5), -PI / 2, 1.0); E.place('st_bench_park', v3(-6.8, 0, -25.5), PI / 2, 1);
  E.place('bt2_barrels', v3(6.8, 0, -33.5), 0.4, 0.9); E.place('st_crates', v3(7.4, 0, -25.2), 1.1, 0.9); SET.lantern(v3(-7.2, 0, -35.8), PI / 2, 1.2); SET.prac13(v3(-7.2, 3.0, -35.8), { I: 12, d: 18, tag: 'sq' });
  SET.lantern(v3(7.0, 0, -37.5), -PI / 2, 1.2); SET.prac13(v3(7.0, 3.0, -37.5), { I: 12, d: 18, tag: 'sq' });
  E.place('t12_washline', v3(-15, 0, 24), PI / 2, 1.2); E.place('st_postbox', v3(5.1, 0, 15), -PI / 2, 1); E.place('st_trashcan', v3(-5.3, 0, 3), 0.4, 1);
  E.place('st_bench_park', v3(5.6, 0, -8.5), -PI / 2, 1); E.place('st_crates', v3(-5.6, 0, -14.5), 0.3, 0.8);
  // back gardens: trees, hedges behind the rows; a dark tree line all round (the woods start north of the square)
  for (let k = 0; k < 30; k++) { const s = k % 2 ? 1 : -1, z = 44 - k * 3.1 + H(k, 3) * 2, x = s * (24 + H(k, 4) * 10); E.place(k % 3 ? 'nt_oak' : 'nt_pine_tall', v3(x, 0, z), H(k, 5) * 6, 1.3 + H(k, 6) * 0.8); }
  for (let k = 0; k < 40; k++) { const a = k / 40 * 2 * PI, x = Math.sin(a) * 70, z = 5 + Math.cos(a) * 60; if (z < -40) continue; E.place('nt_pine_tall', v3(x, 0, z), H(k, 8) * 6, 2.6 + H(k, 9)); }
  MAP.Street = v3(0, 0, 0); MAP.StreetNorth = v3(0, 0, -40);
  return SET.townHouses;
}
