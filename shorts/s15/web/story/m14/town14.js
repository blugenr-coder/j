// s14 "Never Climb the Mountain" - THE TOWN DRESSING (web/story/m14/town14.js). Sets part. Called by world14.js after the blockout
// town (houses both sides, the street, the home, the bakery shop) is placed. Static set dressing, nothing animated.
//   THE BURNED HALF (x < -5): the charred houses get burnt rafters poking through, fallen charred beams leaning on the walls, soot
//     rubble heaps, broken charred fences; dead black trees; the scorched ground is an ash / soot texture; the OLD LAVA FLOW (50
//     years ago) is a frozen black basalt tongue from the SW gully down into the west half between the charred houses
//     (SET.oldFlow, cold; the flashback's hot copy is SET.oldRiver, erupt14.js). Warm practicals on the street's west kerb
//     (lantern posts) + the moon keep the mean luma >= 65 while the houses read black.
//   THE LIVING HALF (x > 5): picket fences + flower beds + planters in front of the lit houses, barrels / crates, the square's
//     well + cart + benches, a few lake trees.
//   THE BAKERY (t12_shop at (14, 0, 16), front x 11.2): the GROCERIES board is covered by a BAKERY board, the blade sign shows a
//     loaf, the fruit is gone from the crates (empty crates + flour sacks), a cold brick chimney (no smoke), and the OVEN BROKEN
//     sign hangs on the door (SET.ovenSign; MAP.OvenSign = its centre, MAP.BakeryDoor = the door's centre at the step).
import { lavaMat } from './lava14.js';

export function town14(E, ST, U) {
  const { THREE, PI, v3, world, SET, place } = E;
  const MAP = SET.MAP, H = (a, b) => E.hash(a, b);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, ...o });
  const W = new THREE.Group(); W.name = 'town14'; world.add(W);
  const charM = M(0x1e1a18, { roughness: 1 }), charM2 = M(0x2a2320, { roughness: 1 }), emberlessM = M(0x161312, { roughness: 1 });
  const beam = (a, b, w, h, m = charM, parent = W) => { const d = b.clone().sub(a), L = d.length(), g = new THREE.BoxGeometry(w, L, h);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize())); const c = a.clone().add(b).multiplyScalar(0.5);
    const o = new THREE.Mesh(g, m); o.position.copy(c); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };

  // ============================================================================================ THE BURNED HALF
  // the scorched ground: ash grey-brown with soot blotches and pale ash streaks (replaces the flat plate's colour)
  { const t = E.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2a2624'; g.fillRect(0, 0, w, h);   // (review14_0: #6a625b read as snow under the moon; the half is 'still black')
      for (let k = 0; k < 420; k++) { const x = H(k, 1) * w, y = H(k, 2) * h, r = 6 + 40 * H(k, 3) ** 2, l = H(k, 4) < 0.82 ? 0.2 + 0.3 * H(k, 5) : 0.9 + 0.25 * H(k, 5);   // (review14_0: fewer, dimmer ash blotches)
        g.fillStyle = `rgba(${(74 * l) | 0},${(68 * l) | 0},${(64 * l) | 0},0.35)`; g.beginPath(); g.ellipse(x, y, r, r * (0.5 + 0.5 * H(k, 6)), H(k, 7) * 3, 0, 2 * PI); g.fill(); }
      g.strokeStyle = 'rgba(20,16,14,0.5)'; g.lineWidth = 1.5;
      for (let k = 0; k < 60; k++) { let x = H(k, 8) * w, y = H(k, 9) * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (H(k * 7 + j, 10) - 0.5) * 40; y += (H(k * 7 + j, 11) - 0.5) * 40; g.lineTo(x, y); } g.stroke(); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 9);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(70, 90), M(0xffffff, { map: t, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    sc.rotation.x = -PI / 2; sc.position.set(-40.5, 0.004, -14); sc.receiveShadow = true; sc.name = 'ScorchedGround'; W.add(sc);
    // a soft edge strip between the street and the burned half (soot creeping to the kerb)
    const et = E.canvasTex(64, 8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(40,36,34,0)'); gr.addColorStop(1, 'rgba(40,36,34,0.85)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const es = new THREE.Mesh(new THREE.PlaneGeometry(2, 90), new THREE.MeshBasicMaterial({ map: et, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    es.rotation.x = -PI / 2; es.rotation.z = PI; es.position.set(-5.0, 0.006, -14); W.add(es); }
  // hide the blockout's flat scorched plate (world14 made it: the first 70 x 90 plane at (-40, -14)) if present
  world.traverse(n => { if (n.isMesh && n !== W && n.geometry && n.geometry.parameters && n.geometry.parameters.width === 70 && n.position.x === -40) n.visible = false; });

  // the charred houses: rafters through the roof, a fallen beam, rubble heaps, a broken fence
  const burned = (SET.townHouses || []).filter(h => h.burned);
  burned.forEach((h, i) => { const o = h.o; o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o);
    const cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, top = b.max.y, front = b.max.x;
    // the roof burned through: 5-6 bare rafters sticking up out of a dark hole on the street side of the roof
    const hole = new THREE.Mesh(new THREE.CircleGeometry(1, 10), emberlessM); hole.scale.set(1.5, 1.1, 1);
    const ry = H(i, 1) * 0.6 - 0.3, z0 = cz + (H(i, 2) - 0.5) * 2.2;
    for (let k = 0; k < 6; k++) { const z = z0 - 1.5 + k * 0.6, y0 = top - 1.6 - 0.25 * H(i * 9 + k, 3);
      beam(v3(cx + 0.4, y0, z), v3(cx + 1.7 + 0.5 * H(i * 9 + k, 4), y0 + 1.0 + 1.0 * H(i * 9 + k, 5), z + (H(i * 9 + k, 6) - 0.5) * 0.5), 0.16, 0.16, k % 2 ? charM : charM2); }
    beam(v3(cx + 0.5, top - 1.3, z0 - 1.7), v3(cx + 0.6, top - 1.1, z0 + 1.7), 0.18, 0.18);     // the ridge stub
    // a charred beam fallen against the front wall + rubble heaps at its foot
    const fz = cz + (H(i, 7) - 0.5) * 3;
    beam(v3(front + 1.6, 0.05, fz), v3(front - 0.1, 2.2 + H(i, 8), fz + 0.6), 0.22, 0.22);
    for (let k = 0; k < 7; k++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25 + 0.25 * H(i * 13 + k, 9), 0), k % 3 ? charM : M(0x3a3430, { flatShading: true }));
      r.position.set(front + 0.6 + H(i * 13 + k, 10) * 1.4, 0.08, fz - 1 + H(i * 13 + k, 11) * 2); r.scale.y = 0.55; r.rotation.set(H(k, 12) * 3, H(k, 13) * 3, 0); r.castShadow = r.receiveShadow = true; W.add(r); }
    for (let k = 0; k < 4; k++) beam(v3(front + 0.4 + H(i * 5 + k, 14) * 1.6, 0.06, fz - 0.8 + k * 0.5), v3(front + 1.2 + H(i * 5 + k, 15) * 1.4, 0.12, fz - 0.4 + k * 0.5 + H(k, 16) * 0.6), 0.12, 0.1);
    // the broken charred fence along the yard front (x -7.4): pickets of random height, some fallen
    for (let k = 0; k < 11; k++) { const z = h.z - 4.2 + k * 0.8; if (H(i * 17 + k, 17) < 0.18) continue;
      const fallen = H(i * 17 + k, 18) < 0.25, ht = 0.4 + 0.75 * H(i * 17 + k, 19);
      if (fallen) beam(v3(-7.4, 0.05, z), v3(-6.6 - 0.4 * H(k, 20), 0.1, z + 0.3), 0.1, 0.05);
      else beam(v3(-7.4, 0, z), v3(-7.4 + (H(k, 21) - 0.5) * 0.15, ht, z + (H(k, 22) - 0.5) * 0.1), 0.12, 0.05); }
  });
  // dead black trees among the burned houses (not in the swing yard)
  for (const [x, z, s] of [[-8.5, -42, 1.0], [-20, -30, 1.3], [-8.6, -19.5, 0.95], [-19, -5, 1.2], [-8.8, 3.5, 1.05], [-22, 14, 1.4], [-30, -16, 1.5]]) SET.deadTree(v3(x, 0, z), s, Math.round(x * 3 + z));
  // the OLD LAVA FLOW (50 years ago, frozen): a black basalt tongue from the SW gully, across the foot and into the west half
  { const mtnY = SET.mtnY;
    const ctl = [[-10.5, -223], [-21, -205], [-31, -189], [-52, -155], [-73, -121], [-88, -95], [-70, -70], [-48, -50], [-30, -34], [-20, -22], [-15, -12]];
    const route = ctl.map(([x, z]) => v3(x, mtnY(x, z), z)), curve = new THREE.CatmullRomCurve3(route, false, 'centripetal'); SET.oldRoute = curve;
    const N = 500, pos = [], uvs = [], idx = [], wAt = u => 6.5 + 5 * Math.max(0, (u - 0.72) / 0.28);   // widening as it spreads into the town
    for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPointAt(u), tg = curve.getTangentAt(u), sd = v3(tg.z, 0, -tg.x).normalize(), w = wAt(u);
      for (let k = 0; k <= 6; k++) { const s = (k / 6 - 0.5) * 2, q = p.clone().addScaledVector(sd, s * w / 2 * (1 + 0.12 * Math.sin(u * 60 + k)));
        q.y = mtnY(q.x, q.z) + 0.05 + 0.6 * (1 - s * s) * (0.5 + 0.5 * Math.sin(u * 140 + s * 3) ** 2) + 0.12 * Math.sin(u * 410 + k * 1.7); pos.push(q.x, q.y, q.z); uvs.push(k / 6, u); } }
    for (let i = 0; i < N; i++) for (let k = 0; k < 6; k++) { const a = i * 7 + k, b = a + 7; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    // ropy basalt: a dark glassy rock texture with flow ripples (cold), slightly glossy so the moon catches it
    const bt = E.canvasTex(128, 512, (c, w, h) => { c.fillStyle = '#1c1918'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 6) { c.strokeStyle = `rgba(${y % 12 ? 56 : 8},${y % 12 ? 50 : 7},${y % 12 ? 48 : 6},0.6)`; c.lineWidth = 2; c.beginPath(); c.moveTo(0, y);
        for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * 0.05 + y * 0.3) * 4 + (1 - Math.cos(x / w * 2 * PI)) * 6); c.stroke(); } });
    bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(2, 90);
    const m = new THREE.Mesh(g, M(0xffffff, { map: bt, roughness: 0.78, metalness: 0.0, side: THREE.DoubleSide })); m.receiveShadow = true; m.name = 'OldFlow'; W.add(m); SET.oldFlow = m; }
  // lantern posts on the west kerb (they light the burned fronts warm: luma)
  for (const z of [-30, -10, 6]) ST.lantern(v3(-5.2, 0, z), PI / 2, 1.2);

  // ============================================================================================ THE LIVING HALF
  const P = (n, x, z, ry, s = 1, o) => E.G[n] ? place(n, v3(x, 0, z), ry, s, null, o) : null;
  (SET.townHouses || []).filter(h => h.side === 'E').forEach((h, i) => {
    P('st_picket_fence', 7.6, h.z - 2.2, PI / 2, 1); if (h.z < 5) P('st_picket_fence', 7.6, h.z + 2.2, PI / 2, 1);   // (not in front of the bakery)
    P(i % 2 ? 'st_flowerbed' : 'st_planter', 8.8, h.z + (i % 2 ? 1.2 : -1.4), PI / 2, 0.9);
    if (i % 3 === 0) P('bt2_barrels', 9.6, h.z + 3.6, 0.4, 0.8);
    if (i % 3 === 1) P('st_crates', 9.4, h.z - 3.6, 0.2, 0.8);
  });
  P('t12_well', 7.2, -6.5, 0.3, 1.0); P('st_bench_park', 6.6, -1.5, -PI / 2, 1); P('t12_cart', -6.6, 18.5, 0.5, 1.0);
  for (const [x, z, s] of [[18, -42, 1.0], [19, -19, 1.2], [18.5, 4, 1.1], [17, 26, 1.0]]) P('nt_oak', x, z, H(x, z) * 6, s);
  for (const [x, z] of [[9.6, -30], [9.4, -8], [9.6, 2.5]]) P('nt_bush_round', x, z, H(x, z) * 6, 0.8);

  // ============================================================================================ THE BAKERY
  { const bk = SET.bakery; MAP.BakeryDoor = v3(10.6, 0, 14.62);
    // the fruit goes (crates stay empty), the GROCERIES / SHOP lettering goes
    bk.traverse(n => { if (!n.isMesh) return; const mn = n.material.name;
      if (/^(Apple|Orange|Pear|Lemon|Plum)$/.test(mn)) n.visible = false;
      if (mn === 'SignLetters') n.visible = false; });
    // the BAKERY board over the shop's sign board (front x 11.09, y 3.75-4.21, z 14.05-17.95)
    const bt = E.canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3e2bc'; g.font = 'bold 92px DejaVu Sans, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('B A K E R Y', w / 2, h / 2 + 4); g.strokeStyle = '#d8b06a'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); });
    const wood = M(0x5a3a22);
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 3.9), [wood, M(0xffffff, { map: bt }), wood, wood, wood, wood]);   // (index 1 = the -X face: the street side)
    board.position.set(11.04, 3.98, 16.0); W.add(board);
    // the blade sign (x 11.32-11.40, y 3.25-4.07, z 19.05-20.15): a painted loaf on both faces
    const lt = E.canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#efe3c6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c07a34';
      g.beginPath(); g.ellipse(w / 2, h * 0.55, w * 0.36, h * 0.24, 0, 0, 2 * PI); g.fill(); g.fillStyle = '#e8b064';
      g.beginPath(); g.ellipse(w / 2, h * 0.48, w * 0.3, h * 0.13, 0, 0, 2 * PI); g.fill(); g.strokeStyle = '#8a4e1e'; g.lineWidth = 8;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(w * (0.36 + i * 0.12), h * 0.42); g.lineTo(w * (0.42 + i * 0.12), h * 0.6); g.stroke(); }
      g.strokeStyle = '#5a3a22'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); });
    for (const s of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.72), M(0xffffff, { map: lt })); pl.position.set(11.36 + s * 0.05, 3.66, 19.6); pl.rotation.y = s * PI / 2 * -1 + (s > 0 ? PI : 0); W.add(pl); }
    // flour sacks in the empty crates
    // (empty crates: no fruit, no bread)
    // the cold chimney (no smoke: the oven is broken): brick, on the roof's street slope
    const brick = E.canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#7a3e2e'; g.fillRect(0, 0, w, h); g.fillStyle = '#4c2a22';
      for (let y = 0; y < h; y += 16) { g.fillRect(0, y, w, 3); for (let x = (y / 16) % 2 * 16; x < w; x += 32) g.fillRect(x, y, 3, 16); } });
    brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(1, 3);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.0, 0.8), M(0xffffff, { map: brick })); ch.position.set(15.2, 7.9, 14.2); ch.castShadow = true; W.add(ch);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 1.0), M(0x3a3634)); cap.position.set(15.2, 9.45, 14.2); W.add(cap);
    // OVEN BROKEN: a hand-lettered card hanging on the door (door paint x 11.14-11.30, y 0.33-2.97, z 13.91-15.34) on a string
    const ot = E.canvasTex(512, 320, (g, w, h) => { g.fillStyle = '#f4ead2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a5434'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = '#b8322a'; g.font = 'bold 104px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OVEN', w / 2, h * 0.32); g.fillText('BROKEN', w / 2, h * 0.7); });
    const old = SET.ovenSign; if (old) old.visible = false;   // (the blockout's floating board)
    const sg = new THREE.Group(); sg.position.set(11.07, 1.95, 14.62); sg.rotation.y = -PI / 2; W.add(sg);
    const card = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.02), [wood, wood, wood, wood, M(0xffffff, { map: ot, roughness: 0.8 }), wood]); card.rotation.z = 0.04; sg.add(card);
    const strM = M(0x3a2a1e); beam(v3(-0.46, 0.35, 0), v3(0, 0.66, 0), 0.012, 0.012, strM, sg); beam(v3(0.46, 0.35, 0), v3(0, 0.66, 0), 0.012, 0.012, strM, sg);
    const nail = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M(0x888888, { metalness: 0.6 })); nail.position.set(0, 0.66, -0.01); sg.add(nail);
    SET.ovenSign = sg; MAP.OvenSign = v3(11.06, 1.95, 14.62); }
  return W;
}
