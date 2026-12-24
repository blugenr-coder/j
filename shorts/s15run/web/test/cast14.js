// s14 CAST CHECK (cast part): the lineup, faces and the pose sheet for web/story/cast14.js. Fixed lenses replacing lines 0-..
// Run: TEST=cast14 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
//   0-3 lineup (front / 3/4 night / profile / back)   4-6 faces + the eyebrows   7-8 Dad's apron walking / sitting
//   9-13 beds (kiss goodnight, tuck in, asleep)   14-15 warm feet   16-18 the path (hike + flashlight, footprints)
//   19 the slip   20 Mia in the red dragon's claw   21 Mia riding the blue dragon   22 eating bread   23 basket + laughing
//   24 porch hug + wave   25 sneeze + glowing hands   26 townspeople   Contact checks print 'CHK <view> ...' (console.warn).
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH, THREE } = E;
  window.E14 = E;
  const LOG = {}; const chk = (i, what, list) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${list && list.length ? JSON.stringify(list) : 'clear'}`); };
  // a test bedroom floor + two beds in the open street south of the square (test only)
  const Z0 = 8, FL = 0;
  const bedM = new THREE.MeshStandardMaterial({ color: 0x9a6a3e, roughness: 0.8 }), matM = new THREE.MeshStandardMaterial({ color: 0xf0ece4, roughness: 0.95 }), pilM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  const mkBed = (x, z) => { const g = new THREE.Group(); g.position.set(x, FL, z);
    const box = (sx, sy, sz, px, py, pz, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    box(2.1, 0.5, 3.4, 0, 0.35, 0, bedM); box(2.0, 0.42, 3.3, 0, 0.79, 0, matM); box(2.1, 1.5, 0.15, 0, 0.75, -1.72, bedM); box(1.2, 0.2, 0.55, 0, 1.1, -1.35, pilM);
    E.world.add(g); return { p: v3(x, 1.0, z), ry: 0, len: 3.3, w: 2.0, floor: FL, g }; };
  const BED1 = mkBed(-2.2, Z0), BED2 = mkBed(2.2, Z0);
  const beds = on => { BED1.g.visible = BED2.g.visible = on; };
  const show = (d, p, ry, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(o); return d; };
  const ALL = ['dan', 'mia', 'mom', 'dad'];
  const line4 = (t, ry, o = {}) => { const xs = [-2.4, -0.9, 0.6, 2.3];
    ALL.forEach((id, k) => S(id, v3(xs[k], 0, Z0), ry, { t: t + k, face: (o.f || {})[id] || 'normal', calm: true })); };
  const V = {};
  V[0] = { look: 'mday', P: [0, 1.5, Z0 + 6.8], L: [0, 1.3, Z0], fn: t => line4(t, PI) };
  V[1] = { look: 'mnight', P: [-3.4, 1.7, Z0 + 5.4], L: [0, 1.3, Z0], fn: t => { line4(t, PI); SET.lantern(v3(-3.6, 0, Z0 + 2.2), 0, 1); } };
  V[2] = { look: 'mday', P: [0, 1.5, Z0 + 6.8], L: [0, 1.3, Z0], fn: t => line4(t, -PI / 2) };
  V[3] = { look: 'mday', P: [0, 1.5, Z0 - 6.8], L: [0, 1.3, Z0], fn: t => line4(t, PI) };
  // faces: close on heads (u cycles nothing: one frame); 4 brows: Daniel (brows added), Dad (burnt + flour), Daniel at the end (burnt), Mia laughing
  V[4] = { look: 'mday', P: [0.15, 2.0, Z0 + 3.4], L: [0.15, 1.85, Z0], fn: t => {
    S('dan', v3(-1.6, 0, Z0), PI, { t, face: 'happy', calm: true });
    S('dad', v3(-0.1, 0, Z0 - 0.3), PI, { t, face: 'happy', calm: true });
    S('mia', v3(1.35, 0, Z0 + 0.2), PI, { t, face: 'laugh', calm: true }); } };
  V[5] = { look: 'mday', P: [-0.05, 1.9, Z0 + 4.2], L: [-0.05, 1.8, Z0], fn: t => {
    // Daniel's faces in a row (glasses always): spicy, sneeze, chew, fright, proud (burnt brows on the last)
    S('dan', v3(-1.9, 0, Z0), PI, { t, face: 'spicy', calm: true }); S('t4', v3(-0.65, 0, Z0), PI, { t, face: 'sneeze', calm: true });
    S('mia', v3(0.6, 0, Z0), PI, { t, face: 'chew', calm: true }); S('t5', v3(1.85, 0, Z0), PI, { t, face: 'fright', calm: true }); S('dad', v3(3.2, 0, Z0 - 0.4), PI, { t, face: 'kiss', calm: true }); } };
  V[6] = { look: 'mdawn', P: [0.35, 2.55, Z0 + 1.6], L: [0, 2.45, Z0], fn: t => { S('dad', v3(0, 0, Z0), PI, { t, face: 'happy', calm: true }); } };
  V[27] = { look: 'mdawn', P: [0.3, 2.0, Z0 + 1.55], L: [0, 1.95, Z0], fn: t => { S('dan', v3(0, 0, Z0), PI, { t, face: 'proud', calm: true }); SET.brows('dan', 'burnt'); } };
  V[28] = { look: 'mdawn', P: [0.3, 2.0, Z0 + 1.55], L: [0, 1.95, Z0], fn: t => { S('dan', v3(0, 0, Z0), PI, { t, face: 'normal', calm: true }); } };
  // Dad's apron: walking (side), sitting
  V[7] = { look: 'mday', P: [4.2, 1.4, Z0], L: [0, 1.2, Z0], fn: t => { E.walk('dad', v3(0, 0, Z0 - 3), v3(0, 0, Z0 + 3), 0.5 + 0.05 * t, t, { speed: 6, calm: true, face: 'happy' }); } };
  V[8] = { look: 'mday', P: [3.0, 1.6, Z0 + 2.6], L: [0, 1.1, Z0], fn: t => { SET.chair(v3(0, 1.05, Z0), PI); SET.sitOn('dad', v3(0, 1.05, Z0), PI, t, { face: 'happy' }); } };
  // beds
  const B1 = () => BED1, B2 = () => BED2;
  V[9] = { look: 'mhome', P: [-6.2, 2.6, Z0 + 1.2], L: [-2.2, 1.4, Z0 - 0.8], fn: t => { beds(true); const r = SET.kissGoodnight('dad', 'mia', B1(), 1, t, { side: 1, check: true }); chk(9, 'kiss th ' + r.th.toFixed(2), r.clash); } };
  V[10] = { look: 'mhome', P: [-4.5, 2.4, Z0 - 0.3], L: [-1.9, 1.55, Z0 - 1.0], fn: t => { beds(true); SET.kissGoodnight('dad', 'mia', B1(), 1, t, { side: 1 }); } };
  V[11] = { look: 'mhome', P: [5.6, 3.2, Z0 + 2.6], L: [2.2, 1.3, Z0 - 0.3], fn: t => { beds(true); const r = SET.tuckIn14('dad', 'dan', B2(), 1, t, { side: -1, check: true }); chk(11, 'tuck th ' + r.th.toFixed(2), r.clash); } };
  V[12] = { look: 'mhome', P: [0.6, 2.4, Z0 + 3.2], L: [2.2, 1.3, Z0], fn: t => { beds(true); SET.tuckIn14('dad', 'dan', B2(), 0.3, t, { side: -1 }); } };
  V[13] = { look: 'mhome', P: [0, 4.6, Z0 + 4.4], L: [0, 1.0, Z0 - 0.4], fn: t => { beds(true); SET.sleepIn('mia', B1(), t); SET.sleepIn('dan', B2(), t, { face: 'fright', headY: -0.5 }); } };
  // warm feet
  V[14] = { look: 'mhome', P: [4.6, 1.8, Z0], L: [0, 1.25, Z0], fn: t => { const r = SET.warmFeet('dad', 'mia', v3(0, 0, Z0 + 0.6), 0, t, { check: true }); chk(14, 'warm', r.clash); } };
  V[15] = { look: 'mhome', P: [-2.6, 2.4, Z0 - 3.0], L: [0, 1.25, Z0 - 0.6], fn: t => SET.warmFeet('dad', 'mia', v3(0, 0, Z0 + 0.6), 0, t) };
  // the path: hike with the flashlight; footprints past the sign
  const PA = u => SET.path.at(u);
  V[16] = { look: 'mpath', P: null, L: null, fn: t => { const A = PA(0.03), B = PA(0.06); SET.hike('dan', A, B, 0.5, t, { flash: true, at: PA(0.075) }); } };
  V[17] = { look: 'mnight', P: null, L: null, fn: t => { const A = PA(0.0), B = PA(0.02); SET.hike('dan', A, B, 0.3, t, { flash: true, at: PA(0.045), face: 'brave' }); } };
  V[18] = { look: 'mnight', P: null, L: null, fn: t => { S('mia', PA(0.12), PI, { t, calm: true, face: 'happy' }); SET.teddy('mia', 'ArmL'); } };
  // the slip (in the street, facing +X; a 'lip' at x 0)
  V[19] = { look: 'mday', P: [1.6, 1.6, Z0 + 6], L: [1.2, 0.8, Z0], fn: t => { SET.slipOff('mia', v3(-1.2, 0, Z0), v3(1, 0, 0), 0.15, t); SET.slipOff('t5', v3(1.6, 0, Z0), v3(1, 0, 0), 0.6, t, { drop: 0.6 }); } };
  // the dragons
  const DRG = () => SET.dragons;
  V[20] = { look: 'mnight', P: [7.0, 6.2, Z0 - 6], L: [0.8, 5.4, Z0 - 18], fn: t => { const d = show(DRG().dad, v3(0, 0, Z0 - 20), 0, { t, clawR: { reach: 0.6, up: 1, close: 0.7 }, wing: 0.4, look: [-0.2, 0.25] });
    const r = SET.inClaw('mia', d, t, { check: true }); chk(20, 'claw lift ' + r.lift.toFixed(2), r.depth ? [r.depth] : []); } };
  V[21] = { look: 'mdawn', P: [3.6, 44.6, Z0 - 0.5], L: [0.2, 43.4, Z0 - 3], fn: t => { const d = show(DRG().dan, v3(0, 42, Z0 - 3), PI / 2, { t, fly: 1, wing: 1, flap: t * 5, brows: 0 });
    const r = SET.rideDragon('mia', d, t, { wave: 1, check: true }); chk(21, 'ride lift ' + r.lift.toFixed(2) + ' legs ' + r.legs, r.depth ? [r.depth] : []); } };
  V[29] = { look: 'mdawn', P: [-2.6, 46.0, Z0 - 1.0], L: [0.2, 43.4, Z0 - 3], fn: t => { const d = show(DRG().dan, v3(0, 42, Z0 - 3), PI / 2, { t, fly: 1, wing: 1, flap: t * 5, brows: 0 }); SET.rideDragon('mia', d, t, { wave: 0 }); } };
  // bread
  V[22] = { look: 'mdawn', P: [0.2, 1.75, Z0 + 3.6], L: [0, 1.5, Z0], fn: t => { SET.eatBread('dan', v3(-0.9, 0, Z0), PI + 0.25, t, { burnt: true, brows: 'burnt', k: 1 }); SET.eatBread('mia', v3(0.9, 0, Z0), PI - 0.25, t, { steam: 1, ph: 0.6 }); } };
  V[23] = { look: 'mdawn', P: [0, 1.8, Z0 + 5.0], L: [0, 1.3, Z0], fn: t => { S('dad', v3(-1.2, 0, Z0), PI + 0.3, { t, calm: true, face: 'happy' }); SET.aim('dad', 'ArmR', 0.15, 0, 0.12); SET.holdBasket('dad', { arm: 'ArmR', steam: 1, t });
    SET.laughing('mia', v3(1.2, 0, Z0 + 0.3), PI - 0.6, t, { point: 1, at: CH.dad.P.HeadMesh.getWorldPosition(v3()) }); S('mom', v3(3, 0, Z0 - 1), PI, { t, calm: true, face: 'happy', hold: 1 }); SET.holdBread('mom', 'ArmR', { steam: 1, t }); } };
  // porch hug + wave
  V[24] = { look: 'mdawn', P: [-2.6, 1.8, Z0 + 3.0], L: [0, 1.4, Z0], fn: t => { const r = SET.porchHug('mom', 'dan', v3(0, 0, Z0), PI, t, { check: true, sf: 'proud', bf: 'laugh' }); SET.brows('dan', 'burnt'); chk(24, 'hug', r.clash); SET.waveBye('dad', v3(2.4, 0, Z0 - 0.6), PI - 0.3, t); } };
  // the sneeze (dt sweep across three Daniels is not possible: one Daniel at dt 0.05 + glowing hands on t4 stand-in)
  V[25] = { look: 'mnight', P: [0, 1.8, Z0 + 3.4], L: [0, 1.5, Z0], fn: t => { S('dan', v3(-0.9, 0, Z0), PI, { t, calm: true, face: 'fright' }); SET.sneeze('dan', 0.04);
    S('t4', v3(1.0, 0, Z0), PI, { t, calm: true, face: 'shock', armsUp: 0.6 }); SET.glowHands('t4', 1, t); S('mia', v3(2.4, 0, Z0 + 0.4), PI, { t, calm: true, face: 'happy' }); SET.teddy('mia', 'ArmL'); } };
  V[26] = { look: 'mday', P: [0, 1.5, Z0 + 7.2], L: [0, 1.3, Z0], fn: t => { ['t1', 't2', 't3', 't4', 't5', 't6'].forEach((id, k) => S(id, v3(-3 + k * 1.2, 0, Z0), PI, { t: t + k, face: 'happy', calm: true })); } };
  V[30] = { look: 'mnight', P: [1.2, 1.5, Z0 + 5.5], L: [1.6, 1.0, Z0], fn: t => { S('dan', v3(-1.2, 0, Z0), -PI / 2, { t, calm: true, face: 'brave' }); SET.aim('dan', 'ArmR', 1.25, 0, 0.05); SET.flashlight('dan', 'ArmR', { at: v3(4, 0, Z0) }); } };
  V[31] = { look: 'mnight', P: [-0.2, 1.75, Z0 + 1.6], L: [-1.0, 1.35, Z0], fn: V[30].fn };
  for (const [i, v] of Object.entries(V)) {
    T.SHOTS[i] = (u, t) => { beds(false); const f = v.L ? v3(...v.L) : (v.Lf ? v.Lf() : v3(0, 1, 0)); look(v.look, f); v.fn(t); E.CUR.fill = v.fill ?? 0.7;
      E.warm.position.copy(f).add(v3(-1.5, 2.5, 3)); E.warm.intensity = v.warm ?? 2.5; cam(); };
    if (v.P) T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
  // dragon lenses from the sockets (pose once at the test's start)
  { const d = SET.dragons.dad; d.g.position.set(0, 0, Z0 - 20); d.g.rotation.set(0, 0, 0); d.pose({ t: 0, clawR: { reach: 0.6, up: 1, close: 0.7 }, wing: 0.4, look: [-0.2, 0.25] });
    const pm = d.palm('R').p; T.SUB[20] = [{ tag: 'd', P: pm.clone().add(v3(4.2, 1.6, 5.2)).toArray(), L: pm.clone().add(v3(0, 0.6, 0)).toArray(), drift: 0 }];
    V[32] = { look: 'mnight', fn: V[20].fn }; T.SHOTS[32] = (u, t) => { beds(false); look('mnight', pm); V[20].fn(t); E.CUR.fill = 0.7; cam(); };
    T.SUB[32] = [{ tag: 'd', P: pm.clone().add(v3(-3.2, 2.4, 3.6)).toArray(), L: pm.clone().add(v3(0, 0.5, 0)).toArray(), drift: 0 }];
    const b = SET.dragons.dan; b.g.position.set(0, 42, Z0 - 3); b.g.rotation.set(0, PI / 2, 0); b.pose({ t: 0, fly: 1, wing: 1, flap: 0, brows: 0 });
    const bp = b.back().p; T.SUB[21] = [{ tag: 'd', P: bp.clone().add(v3(0.5, 1.2, 5.0)).toArray(), L: bp.clone().add(v3(0, 0.5, 0)).toArray(), drift: 0 }];
    T.SUB[29] = [{ tag: 'd', P: bp.clone().add(v3(-3.0, 2.2, -3.4)).toArray(), L: bp.clone().add(v3(0, 0.5, 0)).toArray(), drift: 0 }];
    d.g.visible = b.g.visible = false; }
  // path lenses (from SET.path)
  const lens = (i, P, L) => { T.SUB[i] = [{ tag: 'd', P: P.toArray(), L: L.toArray(), drift: 0 }]; const fn = V[i].fn;
    T.SHOTS[i] = (u, t) => { beds(false); look(V[i].look, L); fn(t); E.CUR.fill = 0.7; E.warm.position.copy(L).add(v3(-1.5, 2.5, 3)); E.warm.intensity = 2.5; cam(); }; };
  { const a = PA(0.045), b = PA(0.075); lens(16, a.clone().add(v3(-2.6, 2.2, 3.4)), a.clone().add(v3(0, 1.2, 0)));
    const c = PA(0.006); lens(17, c.clone().add(v3(2.2, 1.6, -2.6)).setY(E.gy(c.x + 2.2, c.z - 2.6) + 1.6), c.clone().add(v3(0, 1.2, 0)));
    const d = PA(0.0); lens(18, d.clone().add(v3(1.8, 1.3, 4.0)).setY(1.3), PA(0.03).add(v3(0, 0.2, 0))); }
}
