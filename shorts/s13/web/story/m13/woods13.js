// s13 "Don't Blink" - THE WOODS AT NIGHT (web/story/m13/woods13.js). Sets part.
// Big trees (#12's giant trunk kit: bark, buttress roots, leaf crowns) + lake pines / oaks / birches between them, bushes, logs,
// mushrooms along the PATH (SET.L13.PATH, the woods edge z -45 to the ramp top z -136.5), lanterns nailed on the trunks facing the
// path (#12 t12_trunk_lantern) and glowing lantern posts every ~13 (practical lights), and the MIST: soft low sprites on the
// forest floor (y 0.3..1.2), kept off the hole, the tunnel trench and the path's walking strip near the faces lens spot.
// Rules: nothing within 5.5 of the path centre line; giants >= 28 from the hole centre; nothing on the tunnel trench (x 29..45,
// |z - TZ| < 5); nothing in the town (z > -46); the tower's line of sight from the street (SET.L13.SIGHT) is kept free of
// anything taller than it (the street camera sees the tower top over the trees: line 0).
//   ST.mist13 (the sprite group: SET.mist13(on) shows / hides it; on by default), SET.woodsTrees (the giants)
export function woods13(E, ST, U) {
  const { THREE, v3, PI, world, SET } = E;
  const { M, mesh, merge, sm, puffTex } = U;
  const H = (a, b) => E.hash(a, b);
  const L = SET.L13, HC = L.HC, TW = L.TW, depth = SET.depth13, MAP = SET.MAP, pathX = L.pathX;
  // the sight line from the town street (0, 3, 10) to the tower top (TW + 22): trees whose top would cut it are kept low / out
  const S0 = v3(0, 3.0, 10), S1 = TW.clone().add(v3(0, 21, 0));
  const sightY = (x, z) => { const u = (S0.z - z) / (S0.z - S1.z); if (u < 0 || u > 1) return 999; const sx = S0.x + (S1.x - S0.x) * u; return { y: S0.y + (S1.y - S0.y) * u, d: Math.abs(x - sx), w: u }; };
  L.SIGHT = { S0, S1, sightY };
  const occ = [];
  const ok = (x, z, rad, h) => { if (z > -46) return false;
    if (z < -40 && z > -142 && Math.abs(x - pathX(z)) < 5.5 + rad) return false;
    if (Math.hypot(x - HC.x, z - HC.z) < 31 + rad * 0.5) return false;
    if (z > -142 && z < -128 && Math.abs(x) < 9 + rad) return false;                      // the ramp approach
    if (x > 28 - rad && x < 46 + rad && Math.abs(z - L.TZ) < 5 + rad) return false;      // the tunnel trench
    if (Math.hypot(x - TW.x, z - TW.z) < 8 + rad) return false;
    { const sg = sightY(x, z); if (sg !== 999 && h > sg.y - 2 && sg.d < (h > 30 ? 24 + sg.w * 14 : 10 + sg.w * 8) + rad * 0.3) return false; }
    for (const o of occ) if (Math.hypot(x - o.x, z - o.z) < o.r + rad) return false; return true; };
  const claim = (x, z, r) => occ.push({ x, z, r });
  // ------------------------------------------------------------------------------------------------ the giants (#12 kit)
  SET.woodsTrees = [];
  const giant = (x, z, r, top, lod) => { if (!ok(x, z, r * 2.6, top)) return null; claim(x, z, r * 2.4);
    const T = SET.kit.tree(x, z, r, { top, lod }); let ymin = 9; for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI; ymin = Math.min(ymin, depth(x + Math.sin(a) * r * 1.8, z + Math.cos(a) * r * 1.8), depth(x + Math.sin(a) * r, z + Math.cos(a) * r)); }
    T.g.position.y = ymin - 0.08; SET.woodsTrees.push(T);
    if (T.crown) T.crown.traverse(n => { if (n.isMesh) n.castShadow = false; });   // night woods: the leaf crowns do not black out the floor (trunks still cast)
    return T; };
  // along the path: giants 7-16 off it on both sides, every ~9 along
  for (let k = 0; k < 22; k++) { const z = -52 - k * 4.4, s = k % 2 ? 1 : -1, off = 7.5 + H(k, 1) * 8, x = pathX(z) + s * off; giant(x, z + (H(k, 2) - 0.5) * 2, 1.5 + H(k, 3) * 1.1, 44 + H(k, 4) * 12, 0); }
  // round the clearing (r 30-60), then the deeper woods (lod)
  for (let k = 0; k < 70; k++) { const a = H(k, 31) * 2 * PI, r = 29 + H(k, 32) * 40; giant(HC.x + Math.sin(a) * r, HC.z + Math.cos(a) * r, 1.4 + H(k, 33) * 1.2, 44 + H(k, 34) * 12, r > 48 ? 1 : 0); }
  for (let k = 0; k < 60; k++) { const x = -95 + H(k, 51) * 190, z = -50 - H(k, 52) * 190; if (Math.abs(x - pathX(z)) < 20 && z > -140) continue; giant(x, z, 1.4 + H(k, 53) * 1.3, 42 + H(k, 54) * 14, 1); }
  // ------------------------------------------------------------------------------------------------ the small trees + undergrowth (lake kit)
  const small = [['nt_pine_tall', 2.0, 1.4, 8.9], ['nt_pine_tall', 2.6, 1.6, 8.9], ['nt_oak', 1.6, 1.2, 7.3], ['nt_birch', 1.7, 1.0, 9], ['nt_oak2', 1.6, 1.2, 8]];
  let ns = 0;
  for (let k = 0; k < 420 && ns < 150; k++) { const x = -100 + H(k, 61) * 200, z = -48 - H(k, 62) * 200, [n, s0, ds, h0] = small[k % small.length], s = s0 + H(k, 63) * ds;
    if (!ok(x, z, 2.2 * s / 2, h0 * s)) continue; claim(x, z, 1.6 * s / 2); E.place(n, v3(x, depth(x, z) - 0.1, z), H(k, 64) * 6, s); ns++; }
  // a dark far ring of pines (the fog swallows them: a tree line, no empty horizon)
  for (let k = 0; k < 90; k++) { const a = k / 90 * 2 * PI + H(k, 71) * 0.05, r = 112 + H(k, 72) * 30, x = HC.x + Math.sin(a) * r, z = HC.z + 20 + Math.cos(a) * r * 1.15; if (z > -60) continue;
    E.place('nt_pine_tall', v3(x, depth(x, z) - 0.1, z), H(k, 73) * 6, 3.4 + H(k, 74) * 1.6); }
  // undergrowth: bushes, ferns (grass tufts), logs, mushrooms near the path edges and round the clearing
  for (let k = 0; k < 260; k++) { const z = -48 - H(k, 81) * 120, side = H(k, 82) < 0.5 ? -1 : 1, x = (z > -140 ? pathX(z) : 0) + side * (6 + H(k, 83) * 22);
    const pick = k % 7, n = ['nt_bush_round', 'nt_grass_tuft', 'nt_mushrooms', 'nt_bush_round', 'nt_grass_tuft', 'nt_log', 'nt_bush_flower'][pick], rad = pick === 5 ? 1.8 : pick === 0 || pick === 3 ? 1.2 : 0.5;
    if (!ok(x, z, rad, 1.5)) continue; claim(x, z, rad * 0.8); E.place(n, v3(x, depth(x, z) - (pick === 5 ? 0.15 : 0.03), z), H(k, 84) * 6, pick === 1 || pick === 4 ? 1.6 : pick === 2 ? 1.3 : 0.9 + H(k, 85) * 0.5); }
  for (let k = 0; k < 90; k++) { const a = H(k, 91) * 2 * PI, r = 17 + H(k, 92) * 10, x = HC.x + Math.sin(a) * r, z = HC.z + Math.cos(a) * r; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.5) continue;
    const pick = k % 4, n = ['nt_grass_tuft', 'nt_mushrooms', 'nt_bush_round', 'nt_grass_tuft'][pick]; if (Math.hypot(x - TW.x, z - TW.z) < 6.5) continue; if (x > 28 && Math.abs(z - L.TZ) < 5) continue;
    const y = depth(x, z); if (y > 0.4 || y < -0.3) continue; E.place(n, v3(x, y - 0.03, z), H(k, 93) * 6, pick === 2 ? 0.8 : 1.4); }
  // ------------------------------------------------------------------------------------------------ path lights
  // lanterns nailed on the giants nearest the path (facing it) + glowing lantern posts beside the path every ~13
  MAP.PathLanterns = [];
  for (const T of SET.woodsTrees) { const pz = T.z, px = pz > -142 ? pathX(pz) : 0; const d = Math.abs(T.x - px); if (d > 13 || pz > -48 || pz < -132) continue;
    const a = Math.atan2(px - T.x, 0.001), y = 3.4 + H(T.x, 7) * 0.6, p = v3(T.x + Math.sin(a) * (T.r - 0.12), T.g.position.y + y, T.z + Math.cos(a) * (T.r - 0.12));
    E.place('t12_trunk_lantern', p, a, 1.3); SET.prac13(p.clone().add(v3(Math.sin(a) * 0.9, -0.2, 0)), { I: 9, d: 15, tag: 'trunk' }); MAP.PathLanterns.push(p); }
  for (let k = 0; k < 7; k++) { const z = -50 - k * 13, s = k % 2 ? 1 : -1, x = pathX(z) + s * 3.4, p = v3(x, depth(x, z), z); SET.lantern(p, s > 0 ? -PI / 2 : PI / 2, 1.2); SET.prac13(p.clone().add(v3(0, 2.9, 0)), { I: 12, d: 18, tag: 'post' }); MAP.PathLanterns.push(p); }
  // ------------------------------------------------------------------------------------------------ the MIST (low soft sprites)
  const mistM = new THREE.SpriteMaterial({ map: puffTex('206,218,240'), transparent: true, depthWrite: false, opacity: 0.3, fog: true });
  const mist = ST.mist13 = new THREE.Group(); mist.name = 'Mist13'; world.add(mist);
  let nm = 0; for (let k = 0; k < 600 && nm < 170; k++) { const z = -44 - H(k, 101) * 150, x = (z > -140 ? pathX(z) : 0) + (H(k, 102) - 0.5) * 70;
    if (Math.hypot(x - HC.x, z - HC.z) < 16) continue; if (x > 28 && x < 46 && Math.abs(z - L.TZ) < 4) continue;
    const s = new THREE.Sprite(mistM); const w = 7 + H(k, 103) * 7; s.scale.set(w, w * 0.28, 1); s.position.set(x, depth(x, z) + 0.45 + H(k, 104) * 0.6, z); s.renderOrder = 3; mist.add(s); nm++; }
  SET.mist13 = on => { mist.visible = on; };
  return SET.woodsTrees;
}
