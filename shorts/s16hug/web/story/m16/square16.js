// s16 "Hug Before Midnight" - THE TOWN SQUARE (design part r1: layout + dressing; docs/STAGING.md "Square layout").
// World: y 0 = the square's cobbles. +Z = south (the default lens looks north at the tower). Units: scene units (R6 adult ~2.2).
//   PLAZA x -22..22, z -24..22 (cobbles + snow). THE CLOCK TOWER at MAP.Tower (0, 0, -27), front (clock face S) looking south.
//   Houses all round (lit windows, snow roofs): north row either side of the tower, west row x -30 (facing east), east row x +30
//   (facing west), south row z +33 (facing north). Lantern posts, benches, stalls on the edges; snowy pines in the corners; a big
//   lit New Year tree NE. FESTOON STRING LIGHTS from the tower's clock stage out to the house eaves (a canopy over the square) +
//   lamp-to-lamp strings + #12 paper-lantern strings.
//   Anchors (SET.MAP): Tower, Face (the S clock face centre, world), Bell, Family (this year's hug spot), Leo (his statue), Fenn,
//   RestroomDoor, Phone, Sneeze, DadLY (where Dad stood last year = where Leo pushed Mia), Firework (last year's skid end),
//   FwSky (the fireworks' sky area centre).
//   SET.clock(h, m)       set the tower hands (all four faces) to h:m (m fractional; 11:58 -> 12:00). SET.clockAt(T0, T1, t)
//                         sweeps 11:58 at T0 -> 12:00 at T1 (pure function of t).
//   SET.bell(t, t0)       swing the bell for a chime struck at t0 (decaying swing), or still.
//   SET.festoon(A, B, o)  a sagging festoon of bulbs from A to B (world): o.n bulbs, o.sag, o.cols.
import { snowGround, snowCapWorld, snowFall } from './snow16.js';
import { sky14 } from '../m14/sky14.js';   // #14's painted night sky (no blurred sphere clouds; the moon disc follows the lens)
import { crowd16 } from './crowd16.js';

export const SQUARE_ASSETS = ['t16_clock_tower', 't16_mitten', 't16_phone', 't16_tp_roll', 'st_lamp_classic', 'fs_stall', 't14_town_breadstall',
  't14_town_lantern', 'st_trashcan', 'fs_picnic_table', 't12_home', 't12_shop', 'nt_pine_tall', 'st_bench_park', 't12_market', 'st_hedge'];

export function square16(E, ST) {
  const { THREE, PI, v3, world, SET, place } = E;
  const MAP = SET.MAP;
  const has = n => !!E.G[n];
  const P = (n, x, z, ry = 0, s = 1, o = {}) => has(n) ? place(n, v3(x, o.y ?? 0, z), ry, s, null, { shadow: true, ...o }) : null;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const SQ = new THREE.Group(); SQ.name = 'Square16'; world.add(SQ);
  // ------------------------------------------------------------------------------------------------ anchors
  Object.assign(MAP, {
    Tower: v3(0, 0, -27), Family: v3(-5, 0, 8), Leo: v3(8, 0, -6), DadLY: v3(3, 0, -14.5), Fenn: v3(-17.2, 0, -14.6),
    RestroomDoor: v3(-18.6, 0, -16.2), Phone: v3(-12, 0, -2), Sneeze: v3(-3.5, 0, -13.5), Firework: v3(2.5, 0, 0.5), FwSky: v3(0, 30, -55),
    Stub: v3(-5, 0, 8),
  });
  // ------------------------------------------------------------------------------------------------ ground
  // the slush lanes: the walking lines between the stalls / the tower door / the south street (snow trodden thin there)
  snowGround(E, { size: 170, seg: 170, plaza: [-22, -24, 22, 22], base: 0.3,
    lanes: [[0, 22, 0, -22, 4.5], [-22, 4, 22, 4, 3.5], [-5, 8, 8, -6, 3.0], [-18, -15, 0, 0, 2.6], [0, -22, 20, -22, 2.2]] });
  // a kerb ring round the plaza (stone, snow on top via snowCap)
  { const kerbM = M(0xa8a6a2, { roughness: 0.95 }), PL = [-22.4, -24.4, 22.4, 22.4], h = 0.18, w = 0.45;
    const seg = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); const n = Math.max(1, Math.round(L / 1.2));
      for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, b = new THREE.Mesh(new THREE.BoxGeometry(L / n - 0.04, h, w), kerbM);
        b.position.set(x0 + (x1 - x0) * u, h / 2, z0 + (z1 - z0) * u); b.rotation.y = -Math.atan2(z1 - z0, x1 - x0); b.castShadow = b.receiveShadow = true; SQ.add(b); } };
    // gaps for the streets (south centre, the west / east lanes)
    seg(PL[0], PL[1], PL[0], -2.5); seg(PL[0], 9.5, PL[0], PL[3]); seg(PL[2], PL[1], PL[2], -2.5); seg(PL[2], 9.5, PL[2], PL[3]);
    seg(PL[0], PL[3], -4, PL[3]); seg(4, PL[3], PL[2], PL[3]); }
  // ------------------------------------------------------------------------------------------------ the clock tower
  const tower = P('t16_clock_tower', MAP.Tower.x, MAP.Tower.z, 0, 1);
  SET.tower = tower;
  if (tower) { tower.updateMatrixWorld(true);
    const hands = []; tower.traverse(n => { const m = /^(HourHand|MinuteHand)_([SNEW])$/.exec(n.name); if (m) hands.push({ n, kind: m[1], q0: n.quaternion.clone() }); });
    ST.hands = hands; ST.bell = tower.getObjectByName('BellPivot'); if (ST.bell) ST.bellQ0 = ST.bell.quaternion.clone();
    const fs = tower.getObjectByName('FaceS'); MAP.Face = fs ? fs.getWorldPosition(v3(0, 0, 0)) : v3(0, 17.8, -24);
    const ba = tower.getObjectByName('BellAt'); MAP.Bell = ba ? ba.getWorldPosition(v3(0, 0, 0)) : v3(0, 23.5, -27);
    // the clock face light: a warm practical in front of the S face (the dial reads at night) + the belfry lamp
    const fl = new THREE.PointLight(0xffd8a0, 60, 14, 2); fl.position.copy(MAP.Face).add(v3(0, -1.6, 2.2)); SQ.add(fl);
    const bl = new THREE.PointLight(0xffc070, 40, 10, 2); bl.position.copy(MAP.Bell).add(v3(0, 0.3, 0)); SQ.add(bl); }
  const _qz = new THREE.Quaternion(), _z = v3(0, 0, 1);
  SET.clock = (h, m) => { const mins = (h % 12) * 60 + m;
    for (const H of ST.hands || []) { const a = H.kind === 'HourHand' ? mins / 720 * 2 * PI : (m / 60) * 2 * PI;
      H.n.quaternion.copy(H.q0).multiply(_qz.setFromAxisAngle(_z, -a)); } };
  SET.clockAt = (T0, T1, t) => { const u = Math.min(1, Math.max(0, (t - T0) / Math.max(0.01, T1 - T0))); SET.clock(11, 58 + 2 * u); };
  SET.bell = (t, t0) => { if (!ST.bell) return; const a = t0 === undefined || t < t0 ? 0 : 0.42 * Math.sin((t - t0) * 2 * PI / 1.6) * Math.exp(-(t - t0) * 0.9);
    ST.bell.quaternion.copy(ST.bellQ0).multiply(_qz.setFromAxisAngle(v3(1, 0, 0), a)); };
  SET.clock(11, 58);
  // ------------------------------------------------------------------------------------------------ houses (lit windows)
  const HOUSES = [
    // north row either side of the tower (facing south)
    ['house_b', -14.5, -33, 0], ['house_c', 14.5, -33, 0], ['house_a', -28, -36, 0.25], ['house_d', 28, -36, -0.25],
    // west row (facing east)
    ['house_a', -31, -17, PI / 2], ['t12_shop', -30, -2.5, PI / 2], ['house_d', -31, 13, PI / 2], ['house_b', -31, 28, PI / 2],
    // east row (facing west)
    ['house_c', 31, -17, -PI / 2], ['house_b', 31, -2.5, -PI / 2], ['t12_home', 31, 13, -PI / 2], ['house_a', 31, 28, -PI / 2],
    // south row (facing north), the street gap at x 0
    ['house_d', -15, 33, PI], ['house_c', 15, 33, PI], ['house_a', -29, 40, PI - 0.3], ['house_b', 29, 40, PI + 0.3],
  ];
  SET.houses16 = HOUSES.map(([n, x, z, ry]) => P(n, x, z, ry, 1));
  // ------------------------------------------------------------------------------------------------ lamps, benches, stalls, trees
  const LAMPS = [[-11, -19], [11, -19], [-20.5, -9], [20.5, -9], [-20.5, 11], [20.5, 11], [-7, 20.5], [7, 20.5], [-3.5, -21], [3.5, -21]];
  SET.lamps16 = LAMPS.map(([x, z]) => P('st_lamp_classic', x, z, 0, 1));
  for (const [x, z, ry] of [[-13, -19.6, 0], [13, -19.6, 0], [-21.2, -5.5, PI / 2], [21.2, 6.5, -PI / 2], [-10.5, 21.2, PI], [10.5, 21.2, PI]]) P('st_bench_park', x, z, ry, 1);
  // stalls (hot cocoa / pretzels / lanterns) on the edges, each with a warm lamp + a little glow
  const STALLS = [['fs_stall', -19.5, 4.5, PI / 2], ['t12_market', 19.8, -3.0, -PI / 2], ['t14_town_breadstall', -12.5, 19.6, PI], ['fs_stall', 13.5, 19.4, PI], ['t12_market', 18.5, -17.5, -PI / 2 + 0.3]];
  STALLS.forEach(([n, x, z, ry]) => { P(n, x, z, ry, 1);
    const l = new THREE.PointLight(0xffb468, 22, 9, 2); l.position.set(x + Math.sin(ry) * 1.6, 2.4, z + Math.cos(ry) * 1.6); SQ.add(l); });
  for (const [x, z] of [[-17.5, 7.6], [16.2, 19.8], [-15.5, 19.9], [19.9, -0.2]]) P('st_trashcan', x, z, 0, 1);
  for (const [x, z, ry] of [[-17.5, 0.8, PI / 2], [17.8, 2.3, -PI / 2]]) P('fs_picnic_table', x, z, ry, 1);
  // pines (snow via snowCap), corners + between houses
  const PINES = [[-24.5, -25.5, 1.0], [24.5, -25.5, 1.05], [-24.5, 24.5, 0.9], [24.5, 24.5, 0.95], [-23.5, -30, 1.15], [23.5, -30, 1.2],
    [-36, -6, 1.2], [36, 6, 1.2], [-7.5, 38, 1.1], [7.5, 38, 1.1], [-40, 22, 1.3], [40, -26, 1.3]];
  PINES.forEach(([x, z, s], k) => P('nt_pine_tall', x, z, k * 1.3, s));
  // the big New Year tree (NE corner of the plaza): a tall pine wrapped in a spiral of warm bulbs, a star on top
  const NYT = v3(17.5, 0, -12.5);
  { const tr = P('nt_pine_tall', NYT.x, NYT.z, 0.4, 1.55); MAP.NYTree = NYT.clone();
    const bulbs = []; const hT = 12.8, r0 = 3.4;
    for (let k = 0; k < 140; k++) { const u = k / 140, y = 1.2 + u * (hT - 2), r = r0 * (1 - u * 0.92) + 0.25, a = u * 7 * 2 * PI;
      bulbs.push([NYT.x + Math.cos(a) * r, y, NYT.z + Math.sin(a) * r, k % 4]); }
    addBulbs(bulbs, 0.11);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), M(0xffe08a, { emissive: 0xffc040, emissiveIntensity: 2.2 }));
    star.position.set(NYT.x, hT + 0.6, NYT.z); star.scale.set(1, 1.3, 0.45); SQ.add(star);
    const sl = new THREE.PointLight(0xffc880, 30, 12, 2); sl.position.set(NYT.x - 2.5, 3.5, NYT.z + 2.5); SQ.add(sl); }
  // ------------------------------------------------------------------------------------------------ string lights
  function addBulbs(list, r = 0.09) {
    const COLS = [0xfff0c8, 0xffc870, 0xff7a5a, 0x9ad8ff];
    const geo = new THREE.SphereGeometry(r, 8, 6);
    COLS.forEach((c, ci) => { const L = list.filter(b => b[3] === ci); if (!L.length) return;
      const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: ci === 3 ? 1.6 : 2.4, roughness: 0.4, name: 'Bulb' });
      const im = new THREE.InstancedMesh(geo, m, L.length); const mm = new THREE.Matrix4();
      L.forEach((b, k) => { mm.makeTranslation(b[0], b[1], b[2]); im.setMatrixAt(k, mm); }); im.userData.noSnow = true; im.name = 'Bulbs'; SQ.add(im); });
  }
  const wireM = M(0x1e1a18, { roughness: 0.7 });
  SET.festoon = (A, B, o = {}) => { const n = o.n ?? Math.round(A.distanceTo(B) / 0.9), sag = o.sag ?? 0.9, pts = [];
    for (let k = 0; k <= 32; k++) { const u = k / 32; pts.push(A.clone().lerp(B, u).add(v3(0, -sag * Math.sin(PI * u), 0))); }
    const cu = new THREE.CatmullRomCurve3(pts); const tube = new THREE.Mesh(new THREE.TubeGeometry(cu, 48, 0.025, 4, false), wireM); tube.userData.noSnow = true; SQ.add(tube);
    const bl = []; for (let k = 0; k < n; k++) { const p = cu.getPoint((k + 0.5) / n); bl.push([p.x, p.y - 0.14, p.z, o.mono ?? (k % (o.cols ?? 4))]); }
    addBulbs(bl); return tube; };
  // the canopy: from the clock stage's front corners (y 15.8) out to the eaves of the houses / the lamp tops round the plaza
  const T0 = MAP.Tower, ST1 = [v3(T0.x - 3.1, 15.6, T0.z + 3.1), v3(T0.x + 3.1, 15.6, T0.z + 3.1)];
  const ENDS = [[-26, 6.5, -17], [-25.5, 6.5, -2.5], [-26, 6.5, 13], [-15, 6.8, 28], [-5, 5.6, 22.5], [5, 5.6, 22.5], [15, 6.8, 28], [26, 6.5, 13], [25.5, 6.5, -2.5], [26, 6.5, -17]];
  ENDS.forEach(([x, y, z], k) => SET.festoon(x < 0 ? ST1[0] : ST1[1], v3(x, y, z), { sag: 2.2 + (k % 3) * 0.4, mono: (k % 2) ? undefined : 0 }));
  // lamp-to-lamp strings round the plaza edge (4.2 high) + a few cross strings over the stalls
  const ring = [[-20.5, -9], [-20.5, 11], [-7, 20.5], [7, 20.5], [20.5, 11], [20.5, -9], [11, -19], [-11, -19]];
  for (let k = 0; k < ring.length; k++) { const a = ring[k], b = ring[(k + 1) % ring.length]; if (k === 2) continue;
    SET.festoon(v3(a[0], 4.15, a[1]), v3(b[0], 4.15, b[1]), { sag: 0.7 }); }
  // #12 paper lanterns over the south street entrance + across the west lane
  if (SET.kit && SET.kit.lanternString) { SET.kit.lanternString(v3(-7, 4.2, 20.5), v3(7, 4.2, 20.5), { n: 7, sag: 0.6 });
    SET.kit.lanternString(v3(-20.5, 4.2, -9), v3(-20.5, 4.2, 11), { n: 9, sag: 0.7 }); }
  // ------------------------------------------------------------------------------------------------ the town beyond (no empty horizon)
  // a second ring of houses (rooftops + lit windows over the first row), pine belts, then snowy hills all round (r 70-150)
  const RING2 = [['house_c', -46, -20, PI / 2 + 0.2], ['house_a', -48, 2, PI / 2], ['house_b', -46, 24, PI / 2 - 0.2], ['house_d', 46, -22, -PI / 2 - 0.2],
    ['house_a', 48, 2, -PI / 2], ['house_c', 46, 24, -PI / 2 + 0.2], ['house_d', -16, 52, PI], ['house_b', 16, 52, PI], ['house_a', 0, 58, PI],
    ['house_c', -14, -52, 0.1], ['house_a', 14, -52, -0.1], ['house_b', -40, -46, 0.6], ['house_d', 40, -46, -0.6], ['house_b', -40, 46, PI - 0.6], ['house_c', 40, 46, PI + 0.6],
    ['t12_cabin_a', 0, -48, 0], ['t12_cabin_b', -28, -56, 0.3], ['t12_cabin_c', 28, -56, -0.3]];
  RING2.forEach(([n, x, z, ry]) => P(n, x, z, ry, 1));
  for (let k = 0; k < 64; k++) { const a = k / 64 * 2 * PI + E.hash(k, 9) * 0.08, r = 60 + 14 * E.hash(k, 3);
    P('nt_pine_tall', Math.sin(a) * r, Math.cos(a) * r, k, 1.1 + 0.6 * E.hash(k, 5), { shadow: false }); }
  { const g = new THREE.RingGeometry(74, 260, 96, 6); g.rotateX(-PI / 2); const pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x);
      pa.setY(i, Math.max(0, (r - 74) / 90) * (14 + 10 * Math.sin(a * 3 + 1) + 7 * Math.sin(a * 7 + 2) + 4 * Math.sin(a * 13))); }
    g.computeVertexNormals(); const hm = new THREE.Mesh(g, M(0xdfe6f2, { roughness: 0.9, name: 'SnowHills' })); hm.userData.noSnow = true; hm.receiveShadow = true; SQ.add(hm);
    for (let k = 0; k < 90; k++) { const a = k / 90 * 2 * PI + E.hash(k, 21) * 0.05, r = 95 + 40 * E.hash(k, 22), x = Math.sin(a) * r, z = Math.cos(a) * r;
      const rr = Math.hypot(x, z), aa = Math.atan2(z, x), y = Math.max(0, (rr - 74) / 90) * (14 + 10 * Math.sin(aa * 3 + 1) + 7 * Math.sin(aa * 7 + 2) + 4 * Math.sin(aa * 13));
      P('nt_pine_tall', x, z, k, 1.6 + 0.8 * E.hash(k, 23), { y: y - 0.5, shadow: false }); } }
  // ------------------------------------------------------------------------------------------------ the sky + the crowd module
  sky14(E, ST);
  crowd16(E, ST);
  // ------------------------------------------------------------------------------------------------ snow on everything + falling snow
  snowCapWorld(world);
  ST.snowFall = snowFall(E, { n: 2400, box: [40, 24, 40] });
  return SQ;
}
