// s13 SETS SHEET (sets part, not story): fixed lenses on every set + the collapse rig + the props. No cast (empty sets).
// Stills: TEST=sets13 STILLS=<dir> SHOTS=0,1,...,42 FRAC=0.5 node src/render.js stills 540 960
// Collapse clip: TEST=sets13 T0=<line 40 start> T1=... node src/render_range.js video 360 640 24 (line 40 = the drop, k by time)
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET } = E;
  const L = SET.L13, HC = L.HC, TW = L.TW, MAP = SET.MAP, d = SET.depth13;
  const V = (look_, P, Lk, fn, o = {}) => ({ look: look_, P, L: Lk, fn: fn || (() => {}), ...o });
  const ring = t => SET.bellRing(t);
  // a camera dist away from target, h above it, at the first bearing (from a0, 16 tries) whose whole sight line stays >= 0.8 above ground
  const safe = (tg, dist, h, a0 = 2.4) => { for (let k = 0; k < 32; k++) { const a = a0 + k * PI / 8, hh = k < 16 ? h : h * 0.5, p = [tg.x + Math.sin(a) * dist, tg.y + hh, tg.z + Math.cos(a) * dist];
      let ok = true; for (let j = 0; j <= 10; j++) { const f = j / 10, x = p[0] + (tg.x - p[0]) * f * 0.8, z = p[2] + (tg.z - p[2]) * f * 0.8, y = p[1] + (tg.y + 1 - p[1]) * f * 0.8; if (d(x, z) > y - 0.45) { ok = false; break; } }
      if (ok && wreck) { const o = v3(...p), dir = v3(tg.x, tg.y + 1, tg.z).sub(o), len = dir.length(); dir.normalize();
        const hit = new THREE.Raycaster(o, dir, 0.05, len - 1.6).intersectObject(wreck, true).find(x => x.object.visible); if (hit) ok = false; }
      if (ok) return p; } return [tg.x, tg.y + h + 4, tg.z + 2]; };

  const P = SET.props13;
  const FS = MAP.FacesSpot;
  let wreck = null;
  // the wreck, posed at k 1, for the bell-close cameras (the frame's reset restores the tower)
  SET.towerDrop(1); SET.tower13.updateMatrixWorld(true); wreck = SET.tower13;
  const views = {
    0: V('bwoods', [HC.x - 22, 21, HC.z + 26], [HC.x + 3, -2, HC.z - 1], ring, { fill: 0.8 }),
    1: V('bwoods', [HC.x - 8.5, 3.4, HC.z + 15.5], [HC.x + 6, 2.5, HC.z - 3], ring),
    2: V('bwoods', [HC.x + 31, 3.2, HC.z + 12], [HC.x + 15, 7.5, HC.z - 1], ring, { fill: 1.2 }),
    3: V('bwoods', [TW.x - 6.0, 15.6, TW.z + 5.5], [TW.x, 14.6, TW.z], ring, { fill: 1.0 }),
    4: V('bwoods', [L.TX1 + 6, 2.6, L.TZ + 5], [L.TX1 - 3, -0.5, L.TZ], null),
    5: V('bwoods', [L.TX1 + 2.5, 2.2, L.TZ + 1.0], [L.TXP, -2.0, L.TZ], () => SET.tunnel13.lid(1)),
    6: V('bwoods', [L.TXP - 0.8, L.TFLOOR + 1.7, L.TZ + 0.3], [24, L.TFLOOR + 1.2, L.TZ - 0.1], null),
    7: V('bwoods', [20.6, -1.6, L.TZ + 2.6], [15.5, -2.6, L.TZ - 0.8], null),
    8: V('bwoods', [L.pathX(-70) + 0.5, 1.9, -70], [L.pathX(-90), 1.6, -90], null),
    9: V('bwoods', [L.pathX(-60) - 9, 9, -60], [L.pathX(-85), 0.5, -85], null),
    10: V('bwoods', [FS.x, FS.y + 2.0, FS.z + 4.3], [FS.x, FS.y + 1.7, FS.z], null),
    11: V('bwoods', [HC.x - 20, 13, HC.z + 22], [HC.x + 7, 2, HC.z - 1], () => SET.towerDrop(0.3), { fill: 1.0 }),
    12: V('bwoods', [HC.x - 20, 13, HC.z + 22], [HC.x + 7, 2, HC.z - 1], () => SET.towerDrop(0.6), { fill: 1.0 }),
    13: V('bwoods', [HC.x - 20, 13, HC.z + 22], [HC.x + 7, 2, HC.z - 1], () => SET.towerDrop(0.74), { fill: 1.0 }),
    14: V('bwoods', safe(MAP.BellRest, 7.5, 1.5), [MAP.BellRest.x, MAP.BellRest.y + 0.8, MAP.BellRest.z], () => SET.towerDrop(0.9), { fill: 1.0 }),
    15: V('bwoods', [HC.x - 20, 13, HC.z + 22], [HC.x + 7, 2, HC.z - 1], () => SET.towerDrop(1.0), { fill: 0.8 }),
    16: V('bwoods', [HC.x - 2, 3.0, HC.z - 10], [MAP.Cart.x - 2, 0.8, MAP.Cart.z], null),
    17: V('bnight', [0, 3.0, 10], [8, 9, -150], null),
    18: V('bwoods', [FS.x + 1.6, FS.y + 1.3, FS.z + 2.4], [FS.x, FS.y + 0.7, FS.z], () => {
      P.shovelAt(0, v3(FS.x - 0.9, FS.y, FS.z), v3(0.15, 1, 0).normalize(), v3(0, 0, 1)); P.sackAt(0, v3(FS.x, FS.y, FS.z - 0.2), 0.4); P.lanternAt(0, v3(FS.x + 0.8, FS.y, FS.z), { I: 6 });
      P.gold(0, v3(FS.x + 0.35, FS.y + 0.06, FS.z + 0.6)); P.gold(1, v3(FS.x + 0.5, FS.y + 0.06, FS.z + 0.7)); }),
    19: V('bwoods', safe(MAP.BellRest, 7.0, 1.4), [MAP.BellRest.x, MAP.BellRest.y + 0.8, MAP.BellRest.z], () => SET.towerDrop(0.79), { fill: 1.0 }),
    20: V('bwoods', [HC.x - 2, 5, HC.z + 40], [HC.x + 6, 6, HC.z], ring),
    21: V('bnight', [0.5, 2.0, 30], [0, 2.4, 0], null),
    22: V('bnight', [MAP.HomeDoor.x - 6, 2.2, MAP.HomeDoor.z + 3], [MAP.HomeDoor.x + 2, 2.6, MAP.HomeDoor.z], null),
    23: V('bnight', [-6, 18, 30], [3, 4, -30], null),
    24: V('bhome', [MAP.BedDan.p.x + 2.2, 2.7, MAP.Bedroom.z + 4.5], [MAP.BedDan.p.x - 2.0, 1.0, MAP.Bedroom.z - 4], null),
    25: V('bhome', [MAP.Bedroom.x - 4.5, 2.2, MAP.Bedroom.z + 0.6], [MAP.Bedroom.x - 11, 3.0, MAP.Bedroom.z + 0.2], null),
    26: V('bday', [MAP.KitchenTable.p.x, 2.0, MAP.KitchenTable.p.z + 4.2], [MAP.KitchenTable.p.x, 1.3, MAP.KitchenTable.p.z], null),
    27: V('bday', [MAP.KitchenTable.p.x + 2.5, 2.2, MAP.KitchenTable.p.z + 4.5], [MAP.KitchenTable.p.x - 1, 1.6, MAP.Kitchen.z - 6], null),
    28: V('bday', [0.5, 2.2, 25], [0, 2.2, -5], null),
    29: V('bdawn', [-3, 3.2, 12], [3, 2.0, -8], null),
    30: V('bnight', [-2, 2.4, -18], [0, 2.4, -60], null),
    31: V('bhome', [MAP.BedDan.p.x - 1.2, 2.6, MAP.Bedroom.z + 1.0], [MAP.BedDan.p.x, 1.0, MAP.BedDan.p.z - 0.5], null),
  };
  // review13_0 close checks: the cart, the cracked bell from above, a heap shovel, a terrace ladder, the tower footings, the window from the bed
  { const C = MAP.Cart, hp = L.heaps[0], hx = HC.x + hp[0] + 0.6, hz = HC.z + hp[1] - 0.4, R = MAP.BellRest, th = -1.75, lr = L.Rh(th) * 0.87, lx = HC.x + Math.sin(th) * lr, lz = HC.z + Math.cos(th) * lr;
    views[32] = V('bwoods', [C.x + 3.2, C.y + 2.2, C.z + 3.4], [C.x, C.y + 0.9, C.z], null);
    views[33] = V('bwoods', [R.x + 2.5, R.y + 4.6, R.z + 4.2], [R.x, R.y + 1.0, R.z], () => SET.towerDrop(0.88), { fill: 1.0 });
    views[34] = V('bwoods', [hx + 2.4, d(hx, hz) + 1.6, hz + 2.6], [hx, d(hx, hz) + 0.6, hz], null);
    views[35] = V('bwoods', [lx + 3.5, d(lx, lz) + 1.5, lz + 2.0], [lx, d(lx, lz) - 0.6, lz], null);
    views[36] = V('bwoods', [TW.x - 6, 1.6, TW.z + 6.5], [TW.x - 2, 0.8, TW.z + 2], ring);
    views[37] = V('bhome', [MAP.BedDan.p.x - 0.3, 1.5, MAP.BedDan.p.z + 1.2], [MAP.BedroomWindow.x, MAP.BedroomWindow.y, MAP.BedroomWindow.z], ring); }
  // the collapse clips: lines 40-41 run the rig k 0 -> 1 over their length (ringing before it starts); line 42 = the bell crack close
  const tl = E.TIMING.timing, c0 = tl[40].start, c2 = tl[42].start, c3 = E.TOTAL;
  const drop = () => { const t = E.T, k = (t - c0 - 0.5) / (c2 - c0 - 1.2); if (k <= 0) SET.bellRing(t); else SET.towerDrop(Math.min(1, k)); };
  views[40] = views[41] = V('bwoods', [HC.x - 20, 13, HC.z + 22], [HC.x + 7, 2, HC.z - 1], drop, { fill: 1.0 });
  views[42] = V('bwoods', safe(MAP.BellRest, 7.5, 1.5), [MAP.BellRest.x, MAP.BellRest.y + 1.3, MAP.BellRest.z], () => SET.towerDrop(0.62 + 0.38 * (E.T - c2) / (c3 - c2)), { fill: 1.0 });
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v3(...v.L); look(v.look, f); v.fn(t); E.CUR.fill = v.fill ?? 0.55; E.warm.position.copy(f).add(v3(1.5, 2.5, 2.5)); E.warm.intensity = v.warm ?? 0; cam(); };
    T.SUB[i] = [{ tag: 'v', P: v.P, L: v.L, drift: 0 }];
  }
}
