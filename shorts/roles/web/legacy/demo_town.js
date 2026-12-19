// The old town street + square from video #3, kept ONLY as the set of the engine v2 demo reel (web/demo.js, ?demo=1).
// The story (video #4) never loads this file: its sets are in web/story/common.js.
export const ASSETS = ['house_a', 'house_b', 'house_c', 'house_d', 'townhall', 'st_hydrant', 'st_trashcan', 'st_stopsign', 'st_postbox', 'st_planter',
  'st_picket_fence', 'st_gate', 'st_lamp_classic', 'st_bench_park', 'st_hedge', 'st_flowerbed', 'st_crates', 'nt_oak', 'nt_oak2', 'nt_birch', 'nt_pine_tall',
  'nt_bush_round', 'nt_bush_flower', 'nt_grass_tuft', 'nt_log', 'in_corkboard'];
export const AVATARS = ['av2_daniel', 'av2_mom', 'av2_friend', 'av2_sophie', 'm_mailbox'];
export function build(E) {
  const { THREE, PI, v3, tex, place, P, inst, std, addBox, canvasTex, world, PR, fence, gate, setGround } = E;
  // ground height: the sidewalks are 0.16 kerbs (z 0.55..2.05 and 5.95..7.45), no kerb across the square
  setGround((x, z) => (Math.abs(z - 1.3) < 0.75 || Math.abs(z - 6.7) < 0.75) && x > -80 && x < 60 && (x < -29 || x > -5) ? 0.16 : 0);
  buildTown();
  return {};
  function buildTown() {
    // the ground (a ShapeGeometry: the demo's crust patches it by that type)
    const sh = new THREE.Shape([new THREE.Vector2(-230, -210), new THREE.Vector2(330, -210), new THREE.Vector2(330, 210), new THREE.Vector2(-230, 210)]);
    const gt = tex('../textures/grass_col.jpg', 1 / 8.36, 1 / 8.36);
    const ground = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ map: gt, color: 0x9fbf78, roughness: 1 }));
    ground.rotation.x = -PI / 2; ground.receiveShadow = true; world.add(ground);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(260, 4), new THREE.MeshStandardMaterial({ map: tex('../textures/asphalt_col.jpg', 65, 1), color: 0x9a9690, roughness: 1 }));
    road.rotation.x = -PI / 2; road.position.set(50, 0.02, 4); road.receiveShadow = true; world.add(road);
    for (const z of [1.3, 6.7]) for (const [x0, x1] of [[-80, -29], [-5, 60]]) {
      const L = x1 - x0, sw = new THREE.Mesh(new THREE.BoxGeometry(L, 0.16, 1.5), new THREE.MeshStandardMaterial({ map: tex('../textures/concrete_col.jpg', L / 2.67, 0.6), color: 0xd8d2c8, roughness: 1 }));
      sw.position.set((x0 + x1) / 2, 0.08, z); sw.receiveShadow = true; world.add(sw);
    }
    const LOUVER = { house_a: [132, 24, 20], house_b: [44, 82, 55], house_c: [93, 117, 93], house_d: [22, 22, 24] };
    const house = (x, z, v) => {
      const rc = {}; if (v[2]) rc.Wall = v[2]; if (v[3]) rc.Shutter = v[3]; if (v[4]) rc.DoorPaint = v[4];
      const o = place(v[0], v3(x, 0, z), PI, 1, rc, { clone: true, shadow: true }); if (v[1]) o.scale.x = -1;
      if (v[3]) {
        const c = new THREE.Color(v[3]), a = LOUVER[v[0]]; c.convertLinearToSRGB();
        const k = [c.r * 255 / Math.max(a[0], 18), c.g * 255 / Math.max(a[1], 18), c.b * 255 / Math.max(a[2], 18)].map(q => Math.pow(Math.min(q, 6), 2.2));
        o.traverse(n => { if (n.isMesh && n.material.name === 'Louver') n.material.color.setRGB(k[0], k[1], k[2]); });
      }
      return o;
    };
    const HV = { [-44]: ['house_c', 1, 0xfff4ea, null, 0x2f4a6a], [-5]: ['house_d', 1, 0xfff2c8, 0x6a5a20, 0xd8a020], 8: ['house_a', 0, null, null, null],
      23: ['house_c', 0, 0xd8dcd0, 0x3a3a3a, 0x5a2a1a], 35: ['house_b', 1, 0xfff0f0, 0x2a4a6a, 0x6a2a2a], 47: ['house_d', 0, 0xfffaf0, 0x5a2a1a, 0x2a4a3a] };
    for (const x of [-44, -5, 8, 23, 35, 47]) { const o = house(x, 13, HV[x]); if (x === 8) PR.danHouse = o; if (x === -5) PR.ruizHouse = o; if (x === 23) PR.kapHouse = o; }
    const BV = [['house_b', 1, 0xe8e2d4], ['house_a', 1, 0xe4ece4, 0x2a4a3a, 0x2a3a5a], ['house_c', 1, 0xfff0e6], ['house_d', 0, 0xfff8f0, 0x6a2a20], ['house_a', 0, 0xfff4f4, 0x1a1a1a, 0x1a2a4a], ['house_b', 0, 0xe0e8f0, 0x3a2a5a]];
    [-24, -10, 4, 18, 32, 46].forEach((x, i) => house(x, 30, BV[i]));
    place('townhall', v3(-17, 0, 15), PI, 1.6, null, { shadow: true });
    dressSquare2(); dressStreet2();
  }
  function dressSquare2() {
    const cob = new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 24 / 2.5, 13.6 / 2.5), roughness: 0.95, color: 0xd8cfc0, polygonOffset: true, polygonOffsetFactor: -1 });
    const sq = new THREE.Mesh(new THREE.PlaneGeometry(24, 13.6), cob); sq.rotation.x = -PI / 2; sq.position.set(-17, 0.03, 2.8); sq.receiveShadow = true; world.add(sq);
    const sq2 = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.2), new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 13 / 2.5, 3.2 / 2.5), roughness: 0.95, color: 0xd8cfc0, polygonOffset: true, polygonOffsetFactor: -1 }));
    sq2.rotation.x = -PI / 2; sq2.position.set(-17.6, 0.032, 10.6); sq2.receiveShadow = true; world.add(sq2);
    const edge = std(0x8a8680, { roughness: 1 });
    for (const x of [-29.1, -4.9]) addBox(world, [0.25, 0.04, 13.6], [x, 0.02, 2.8], edge);
    for (const [x, z, ry] of [[-28.2, -3.2, 0.4], [-5.8, -3.2, -0.4], [-28.2, 8.8, 2.7], [-5.8, 8.8, -2.7]]) P('st_lamp_classic', x, z, ry);
    P('st_bench_park', -22.6, -2.6, 0.5); P('st_bench_park', -11.4, -2.6, -0.5); P('st_bench_park', -21.6, 8.6, PI - 0.3); P('st_bench_park', -12.3, 9.15, PI + 0.4);
    P('st_planter', -25.4, -3.4, 0.03, 0.85); P('st_planter', -8.6, -3.5, -0.05, 0.85); P('st_flowerbed', -20.9, 9.9, 0, 0.8); P('st_flowerbed', -13.3, 10.0, 0.08, 0.75);
    P('st_postbox', -7.4, 8.4, -0.2); P('st_trashcan', -9.0, -3.1, 0.3);
    const nb = new THREE.Group(); nb.position.set(-25.6, 0, 8.6); nb.rotation.y = 0.4 + PI; world.add(nb); // notice board: the town's rules
    addBox(nb, [0.12, 2.3, 0.12], [-0.85, 1.15, -0.05], std(0x5a3d22)); addBox(nb, [0.12, 2.3, 0.12], [0.85, 1.15, -0.05], std(0x5a3d22));
    place('in_corkboard', v3(0, 1.55, 0), 0, 1, null, { parent: nb });
    const note = (l, col, x, y, rz) => addBox(nb, [0.5, 0.36, 0.01], [x, y, 0.1], new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(240, 170, (g, w, h) => {
      g.fillStyle = '#f4eedf'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.textAlign = 'center'; g.font = '900 34px Cap'; l.forEach((s, i) => g.fillText(s, w / 2, 48 + i * 44)); }) }), [0, 0, rz]);
    note(['SHOP HOURS', '11 - 12'], '#1a3a6a', -0.45, 1.95, -0.04); note(['ONE', 'A NIGHT'], '#8a1a1a', 0.42, 1.9, 0.05); note(['LOST CAT', '2 YEARS REWARD'], '#1a1a1a', 0, 1.35, 0.02);
    PR.pigeons = new THREE.Group(); world.add(PR.pigeons);
    const pg = std(0x8a8c94), pk = std(0xe0a040);
    for (const [x, z, ry] of [[-14.2, 7.6, 0.4], [-19.9, 7.2, 2.2], [-15.6, -1.95, -0.8], [-20.6, -1.1, 1.1], [-12.9, 0.8, 3.0], [-22.2, 4.9, 2.0]]) {
      const b = new THREE.Group(); b.position.set(x, 0.03, z); b.rotation.y = ry; PR.pigeons.add(b);
      addBox(b, [0.14, 0.13, 0.26], [0, 0.12, 0], pg); addBox(b, [0.1, 0.1, 0.1], [0, 0.23, 0.12], pg); addBox(b, [0.03, 0.03, 0.06], [0, 0.22, 0.2], pk); addBox(b, [0.12, 0.03, 0.12], [0, 0.12, -0.17], std(0x6a6c74), [0.3, 0, 0]);
    }
  }
  function dressStreet2() {
    for (const [x, z, ry, rz] of [[-38.5, 1.0, 0.1, 0], [1.2, 1.0, -0.08, 0], [12.8, 1.0, 0.04, 0], [25.0, 1.0, 0.3, 0.07], [37.6, 1.0, -0.15, 0], [-0.7, 6.9, PI - 0.1, 0], [29.0, 6.9, PI + 0.2, 0], [49.5, 6.9, PI, 0], [-36.0, 6.9, PI + 0.1, 0]]) P('st_lamp_classic', x, z, ry, 1, { rz });
    P('st_stopsign', -2.8, 6.95, PI - 0.08); P('st_hydrant', 19.4, 1.9, 0.6); P('st_hydrant', -33.5, 1.9, 2.1);
    P('nt_oak', -17.8, 24, 0.4, 1.15); P('nt_pine_tall', 40.5, 20, 0.3, 1.1); P('nt_pine_tall', -38, 21.5, 2.0, 1.1); P('nt_oak2', 14.4, 22.5, 1.1, 0.92); P('nt_birch', 27.4, 19.6, 1.3);
    // Odell (x -44), Ruiz (-5), Daniel (8), Kaplan (23), the baker (35), the mailman (47)
    fence(-48.9, 7.62, 0, 0.7); fence(-46.1, 7.62, 0.02, 0.68, { rz: 0.03 }); PR.odellGate = gate(-44, 7.62, 0); P('nt_log', -47.7, 8.7, 0.08, 0.8);
    fence(-8.1, 7.62, 0, 0.7); PR.ruizGate = gate(-5, 7.62, 0); fence(-1.9, 7.62, 0, 0.7);
    P('nt_bush_flower', -7.6, 8.6, 1.2, 0.8); P('nt_bush_flower', -2.6, 8.7, 2.2, 0.75); P('st_flowerbed', -3.6, 8.9, 0.02, 0.6);
    fence(5.95, 7.62, 0, 0.7); fence(3.1, 7.62, 0.01, 0.68); fence(10.05, 7.62, 0, 0.7); fence(12.4, 7.62, 0, 0.4);
    PR.danGate = gate(8, 7.62, 0);
    place('m_mailbox', v3(6.4, 0.16, 7.1), PI + 0.06, 0.36); P('st_trashcan', 11.9, 8.75, 0.3); P('st_flowerbed', 4.6, 8.85, 0.04, 0.82);
    addBox(world, [1.2, 0.02, 0.7], [8, 0.46, 8.75], std(0x7a2424, { roughness: 1 })); // welcome mat
    fence(18.2, 7.62, 0, 0.4); fence(20.4, 7.62, 0.01, 0.7); PR.kapGate = gate(23, 7.62, 0); fence(25.6, 7.62, -0.01, 0.7);
    P('st_crates', 38.6, 8.6, 0.2, 0.62); P('st_planter', 32.2, 8.35, 0.1, 0.85, { y: 0.45 }); fence(41.6, 7.62, 0.01, 0.6); PR.bakerGate = gate(35, 7.62, 0);
    P('st_hedge', 44.0, 8.2, 0); P('nt_bush_flower', 49.9, 8.7, 2.2, 0.7); P('st_trashcan', 50.6, 8.8, -0.4); PR.mailGate = gate(47, 7.62, 0);
    for (const [x, ry] of [[-2.5, 0.02], [0.3, -0.03], [3.1, 0.01], [5.9, 0.04], [8.7, -0.02], [11.5, 0.03], [14.3, 0], [17.1, -0.04], [19.9, 0.02], [22.7, 0.05], [25.5, -0.01], [28.3, 0.02],
      [-31.0, 0.03], [-33.8, -0.02], [-36.6, 0.01], [-39.4, 0.04], [-42.2, -0.03], [-45.0, 0.02]]) P('st_hedge', x, -2.2, ry, 1.05);
    inst('nt_oak', [[-1, -6.5, 0.3, 1.1], [9, -7.5, 1.2, 1.0], [21, -6.2, 2.0, 1.15], [33, -8, 0.6, 1.0], [-34, -7, 2.4, 1.05], [-46, -6.4, 0.9, 1.1], [45, -7.2, 1.7, 1.0]], { shadow: true });
    inst('nt_oak2', [[4, -9.5, 0.8, 1.0], [15, -10.5, 2.6, 1.05], [27, -9.5, 1.1, 0.95], [-12, -9.5, 0.3, 1.1], [-24, -10, 1.9, 1.0], [-40, -10.5, 2.9, 1.05], [52, -10, 0.2, 1.0]], { shadow: true });
    inst('nt_pine_tall', [[-6, -12, 0.4, 1.1], [-18, -13, 1.4, 1.2], [-30, -12.5, 2.2, 1.1], [10, -13, 0.9, 1.15], [24, -14, 2.7, 1.1], [38, -12, 1.2, 1.2], [-52, -12, 0.5, 1.1], [58, -13, 2.0, 1.1], [70, 2, 0.4, 1.2], [72, 8, 1.4, 1.1], [-62, 3, 2.2, 1.2]]);
    inst('nt_grass_tuft', [[-45.4, 8.0, 0.3, 1.2], [-43.1, 9.0, 1.0, 1.3], [2.3, 7.95, 4.4, 0.8], [6.9, 8.0, 0.6, 0.6], [13.2, 8.0, 2.2, 0.8], [27.4, 8.0, 3.7, 0.9], [39.8, 8.1, 1.2, 1.0], [45.6, 8.0, 5.0, 0.8]]);
  }
}
