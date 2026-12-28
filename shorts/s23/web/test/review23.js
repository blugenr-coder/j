// s23 REVIEW 0 (automatic model review 1: WORLD + CREATURE + PROPS together). Builds m23/world23.js + m23/creature23.js on the
// real town (STUB hidden) and stages the creature beats at the STAGING.md lenses (docs/STAGING.md D), so creature-vs-set problems
// show (wings in houses / lamps, talons under the cobbles, the parrot in the nest, on the bakery roof, the worm in its hole).
//   TEST=review23 STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
//   TEST=review23 LINES=a-b node src/qa22.js
// Every measure prints 'R23 <key> ...' (console.warn): clash = the worst parrot mesh below a roof (x beyond the walks) / inside a
// small set piece (lamp, sign, pole) box, ground = the lowest creature point vs the street.
import { world23, LAYOUT23 } from '../story/m23/world23.js';
import { creatures23 } from '../story/m23/creature23.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  const T23 = world23(E); const { PAR, WORM } = creatures23(E, T23);
  const tn = SET.tn, L = LAYOUT23, T0 = tn(0, 0, 0), LOG = {};
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('R23', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const r2 = x => +x.toFixed(2);
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const S = (id, p, ry, o = {}) => { if (!CH[id]) return; E.S(id, p, ry, { t: 1, face: 'normal', calm: true, ...o }); if (SET.groundFeet) SET.groundFeet(id, () => p.y); };
  const G = 0.02;
  // small upright set pieces (lamps, signs, poles, mailbox): their boxes, for the clash check
  const small = []; for (const c of T23.root.children) { if (!c.visible) continue; const b = new THREE.Box3().setFromObject(c); const s = b.getSize(v3());
    if (s.x < 2.6 && s.z < 2.6 && s.y > 1.2 && s.y < 9) small.push({ b, n: c.name || c.type }); }
  const clash = (key) => { PAR.root.updateMatrixWorld(true); let roof = null, piece = null, low = Infinity;
    PAR.root.traverse(n => { if (!n.isMesh || !n.visible || !n.geometry || !n.geometry.attributes.position || n.geometry.attributes.position.count === 0) return; const b = new THREE.Box3().setFromObject(n); if (b.isEmpty()) return;
      low = Math.min(low, b.min.y - T0.y);
      for (const x of [b.min.x, b.max.x]) { const lx = x - T0.x, lz = (b.min.z + b.max.z) / 2 - T0.z; if (Math.abs(lx) < 8.4) continue; const ry = SET.roofY23(lx, lz); if (ry == null) continue;
        const d = ry - (b.min.y - T0.y); if (d > 0 && (!roof || d > roof.d)) roof = { d: r2(d), mesh: n.name, x: r2(lx), z: r2(lz), y: r2(b.min.y - T0.y), roof: r2(ry) }; }
      for (const s of small) if (s.b.intersectsBox(b)) { const ib = s.b.clone().intersect(b), d = Math.min(...ib.getSize(v3()).toArray()); if (!piece || d > piece.d) piece = { d: r2(d), mesh: n.name, piece: s.n, at: ib.getCenter(v3()).sub(T0).toArray().map(r2) }; } });
    let vlow = Infinity, vmesh = ''; const pv = v3(); PAR.root.traverse(n => { if (!n.isMesh || !n.visible || !n.geometry || !n.geometry.attributes.position) return; const pa = n.geometry.attributes.position;
      for (let k = 0; k < pa.count; k += 2) { pv.fromBufferAttribute(pa, k).applyMatrix4(n.matrixWorld); const y = pv.y - T0.y - SET.gh23(pv.z - T0.z); if (y < vlow) { vlow = y; vmesh = n.name; } } });
    once('clash' + key, { roof, piece, lowest: r2(low), vertexLowAboveGround: r2(vlow), at: vmesh, guard: r2(PAR.lastGuard || 0) }); };
  // the net knots inside a parrot mesh (each mesh's own geometry box in its local frame, shrunk 2 cm): count + worst depth
  const netCheck = (key) => { const N = T23.netNodes; if (!N) return; let cnt = 0, worst = 0; const ms = []; PAR.root.traverse(n => { if (n.isMesh && n.geometry && n.geometry.attributes.position && n.geometry.attributes.position.count) { n.geometry.boundingBox || n.geometry.computeBoundingBox(); ms.push([n, n.matrixWorld.clone().invert()]); } });
    const lp = v3(); for (const row of N) for (const p of row) for (const [n, inv] of ms) { lp.copy(p).applyMatrix4(inv); const b = n.geometry.boundingBox; if (b.containsPoint(lp)) { const s = n.matrixWorld.getMaxScaleOnAxis(); const d = Math.min(lp.x - b.min.x, b.max.x - lp.x, lp.y - b.min.y, b.max.y - lp.y, lp.z - b.min.z, b.max.z - lp.z) * s; if (d > 0.02) { cnt++; worst = Math.max(worst, d); } } }
    once('net' + key, { knotsInside: cnt, worst: r2(worst) }); };
  // the bakery roof top under (x, z) (town-local), a raycast down on the bakery
  const rc = new THREE.Raycaster(); const bakeryTop = (x, z) => { if (!T23.bakery) return null; T23.bakery.updateMatrixWorld(true); rc.set(tn(x, 40, z), v3(0, -1, 0)); const h = rc.intersectObject(T23.bakery, true)[0]; return h ? h.point.y - T0.y : null; };
  { const env = []; for (let ax = 8.2; ax <= 18.01; ax += 0.4) { let m = -1; for (let z = -14; z <= 124; z += 0.5) for (const sx of [-1, 1]) { const y = SET.roofY23(sx * ax, z); if (y != null) m = Math.max(m, y - SET.gh23(z)); } env.push([r2(ax), r2(m)]); }
    once('roofEnv', env); }
  // the registered floor under (x, z) (town frame): feet go ON it (the nest blankets, the bakery step, the sidewalk curbs)
  const rcG = new THREE.Raycaster(); const gy = (x, z, from = 40) => { rcG.set(tn(x, from, z), v3(0, -1, 0)); const h = rcG.intersectObjects(T23.floors.filter(f => f.visible !== false), true)[0]; return h ? h.point.y - T0.y : 0; };
  const views = {
    // 0 HOOK (line 0): Pike stopped mid-stride half-turned, front foot over the AJAR cover, the parrot diving at him from the church
    0: { look: 'fdusk', wide: 50, fov: 72, P: t => tn(-6.6, 8, 31 + t * 0.4), L: () => tn(1.2, 2.4, 48.5), run(t) {
        SET.net23({ visible: false }); SET.netAnchors23 && SET.netAnchors23(0); SET.cover23(L.named.pike, 0.1, v3(0.7, 0, 0.7).normalize());
        S('pike', tn(0.35, G, 44.2), -1.25, { face: 'scared' }); S('baker', tn(9.6, gy(9.6, 65.2), 65.2), -PI / 2, { face: 'scared' });
        PAR.pose(PAR.dive({ from: tn(0, 30, -30), to: tn(0.2, 0, 45.4) }, 0.86)); clash(0); } },
    // 1 LANDED in the nest on the tower top (line 1), low from the square
    1: { look: 'fdusk', wide: 60, fov: 85, P: t => tn(4, L.HS + 1.0, -20), L: () => tn(0, 30, -42), run(t) { SET.net23({ visible: false });
        PAR.pose(PAR.perch({ p: SET.MAP.Perch23, ry: PI, t, tail: { pitch: 0.85, fan: 0.3 } })); clash(1); S('dan', tn(1.5, L.HS + G, -23), PI + 0.5); } },
    // 2 HEAD CLOSE on the tower (line 7): tilted down at the street, one eye narrowed
    2: { look: 'fdusk', wide: 40, fov: 60, P: t => tn(5.5, 34.5, -29.5 + t * 0.1), L: () => tn(0, 36, -34.5), run(t) { SET.net23({ visible: false });
        PAR.pose(PAR.tiltDown(1.4, 0, { p: SET.MAP.Perch23, ry: PI, eye: 'L', tail: { pitch: 0.85, fan: 0.3 } })); clash(2); } },
    // 3 STRIKE on Zoe's cover (line 10), street level
    3: { look: 'fdusk', wide: 40, fov: 85, P: t => tn(3.2, 1.6, 97), L: () => tn(0, 4.0, 86), run(t) { SET.net23({ visible: false });
        PAR.pose(PAR.strike({ at: tn(0, 0, L.named.zoe), ry: PI, t }, 1)); clash(3); SET.fx23.sparks(tn(0, G + 0.05, L.named.zoe), 0.12, 0); } },
    // 4 STRIKE on Mia's cover (line 13) by the bakery, Daniel + Mia in front of it
    4: { look: 'fdusk', wide: 40, fov: 85, P: t => tn(-3.5, 2.2, 66), L: () => tn(0, 3.2, 55), run(t) { SET.net23({ visible: false });
        PAR.pose(PAR.strike({ at: tn(0, 0, L.named.mia - 0.4), ry: PI, t }, 1)); clash(4); S('dan', tn(-0.9, G, 59.6), 0.2, { face: 'scared' }); S('mia', tn(0.75, G, 59.2), 0.4, { face: 'scared' }); } },
    // 5 THE DIVE down the street at Daniel (line 23), over his shoulder
    5: { look: 'fsunset', wide: 80, fov: 85, P: t => tn(0.9, 2.6, 107.5), L: () => tn(0, 6, 80), run(t) {
        PAR.pose(PAR.dive({ from: SET.MAP.Perch23, to: tn(0, 0, 100) }, 0.82)); clash(5); S('dan', tn(0.2, G, 104), 0, { face: 'scared' }); } },
    // 6 NETTED (line 25): the dropped net on the parrot between Daniel and the church, the claw pushing out at Daniel
    6: { look: 'fsunset', wide: 40, fov: 70, P: t => tn(4.5, 1.6, 109), L: () => tn(-0.3, 2.4, 98), run(t) { SET.netAnchors23 && SET.netAnchors23(0);
        S('dan', tn(0.1, G, 104), 0, { face: 'scared' }); CH.dan && CH.dan.g.updateMatrixWorld(true);
        const chest = SET.partBox ? SET.partBox('dan', 'Torso').c.clone().add(v3(0, 0, -1.1)) : tn(0, 1.4, 102.9);
        PAR.pose(PAR.netThrash(2.0, { p: tn(0, 0, 93.4), ry: PI, t0: 1.6, fast: 0.3, side: 'R', target: chest })); clash(6);
        const fit = SET.netFit23(PAR.box()); fit.size[1] = Math.min(fit.size[1], 2 * (103.2 - (fit.c.z - T0.z))); once('fit6', { c: fit.c.clone().sub(T0).toArray().map(r2), size: fit.size.map(r2) });
        SET.net23({ c: fit.c, size: fit.size, drape: { target: PAR.root, skip: [PAR.N.LegR.foot], pad: 0.2 } }); netCheck(6); } },
    // 7 THE REVEAL (line 27): the worm risen out of cover 105.8 behind Daniel's heels, the netted parrot beyond
    7: { look: 'fsunset', wide: 50, fov: 85, P: t => tn(6.8, 1.3, 111.5), L: () => tn(-0.6, 5.6, 99.5), run(t) { SET.netAnchors23 && SET.netAnchors23(0);
        SET.cover23(L.named.dan, 1); S('dan', tn(0.1, G, 103.9), 0, { face: 'scared' });
        PAR.pose(PAR.netThrash(1.0, { p: tn(0, 0, 93.4), ry: PI, side: 'R' })); clash(7);
        { const fit = SET.netFit23(PAR.box()); fit.size[1] = Math.min(fit.size[1], 2 * (103.2 - (fit.c.z - T0.z))); SET.net23({ c: fit.c, size: fit.size, drape: { target: PAR.root, pad: 0.2 } }); netCheck(7); }
        if (WORM) WORM.pose({ base: SET.coverC23 ? SET.coverC23(L.named.dan) : tn(0, 0, L.named.dan), rise: 1, mouth: 1, lean: v3(0, 0, -1.2), aim: tn(0, 2, 103), bend: 0.25 }); } },
    // 8 THE BURST (line 32): up with Daniel on the claw, the worm biting the air under his sneakers
    8: { look: 'fsunset', wide: 50, fov: 85, P: t => tn(7.5, 1.4, 112), L: () => tn(-0.5, 7.0, 101), run(t) { SET.netAnchors23 && SET.netAnchors23(0); SET.net23({ visible: false });
        SET.cover23(L.named.dan, 1); const b = PAR.burst(1.6, 0.4, { p: tn(0, 0, 103), ry: PI, h: 9, dur: 2.6 }); PAR.pose(b.pose); clash(8);
        if (WORM) WORM.pose({ base: SET.coverC23 ? SET.coverC23(L.named.dan) : tn(0, 0, L.named.dan), rise: 0.8, mouth: 0.05 }); } },
    // 9 THE NEST (line 33): the interior with the parrot standing at the back
    9: { look: 'fdusk', wide: 30, fov: 72, P: t => tn(4.5 + t * 0.2, L.nest.floor + 4.6, -34.5), L: () => tn(-0.4, L.nest.floor + 1.2, -43), run(t) { SET.net23({ visible: false }); SET.nestInside23(1);
        S('mia', tn(-0.7, gy(-0.7, -41.0, L.nest.floor + 1.5), -41.0), 0.6, { face: 'happy', armsUp: 1 }); S('zoe', tn(3.0, gy(3.0, -40.2, L.nest.floor + 1.5), -40.2), 0.3, { face: 'happy' }); S('pike', tn(-2.4, gy(-2.4, -40.2, L.nest.floor + 1.5), -40.2), 0.8, { face: 'happy' });
        { const out = {}; const ms = []; const chm = new Set(); for (const id of Object.keys(CH)) CH[id].g.traverse(n => chm.add(n)); E.scene.traverseVisible(n => { if (n.isMesh && !n.isSkinnedMesh && !chm.has(n)) ms.push(n); });
          for (const [k, x, z] of [['mia', -0.7, -41.0], ['zoe', 1.4, -40.6], ['pike', -2.4, -40.2]]) { const hs = []; for (const [dx, dz] of [[0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]]) { rcG.set(tn(x + dx, L.nest.floor + 1.2, z + dz), v3(0, -1, 0)); const h = rcG.intersectObjects(ms, false)[0]; if (h) hs.push([h.object.name || h.object.parent?.name, r2(h.point.y - T0.y)]); } out[k] = hs; }
          once('standProbe', out); }
        { const out = []; for (const pt of [0.32, 0.45, 0.6, 0.75]) { PAR.pose(PAR.perch({ p: tn(0.4, L.nest.floor, -45.4), ry: PI + 0.3, t, pitch: pt, tail: { pitch: 0.5, fan: 0.3 } })); PAR.root.updateMatrixWorld(true);
            let lo = 1e9, at = ''; const pv = v3(); PAR.root.traverse(n => { if (!n.isMesh || !n.visible || !n.geometry.attributes.position) return; const pa = n.geometry.attributes.position; for (let k = 0; k < pa.count; k += 3) { pv.fromBufferAttribute(pa, k).applyMatrix4(n.matrixWorld); if (pv.y < lo) { lo = pv.y; at = n.name; } } });
            out.push([pt, r2(lo - T0.y - L.nest.floor), at]); } once('nestPitch', out); }
        PAR.pose(PAR.perch({ p: tn(0.4, L.nest.floor, -45.4), ry: PI + 0.3, t, pitch: 0.45, floorY: L.nest.floor, tail: { pitch: 0.5, fan: 0.3 } })); clash(9); once('nestLift', r2(PAR.lastLift || 0)); } },
    // 10 THE BREAD (line 35): perched on the bakery roof, leaning down to the baker's biggest loaf, day, bars on the covers
    10: { look: 'fday', wide: 50, fov: 80, P: t => tn(-4.5, 2.4, 55.5), L: () => tn(9, 5.2, 66), run(t) { SET.net23({ visible: false }); SET.netAnchors23 && SET.netAnchors23(0); SET.bars23(1);
        const top = bakeryTop(15.2, 66), top2 = bakeryTop(13.9, 66); once('bakeryTop', { x15_2: top && r2(top), x13_9: top2 && r2(top2) });
        S('baker', tn(8.1, gy(8.1, 66.2), 66.2), -PI / 2, { face: 'happy', armsUp: 1 }); S('pike', tn(8.0, gy(8.0, 63.5), 63.5), -PI / 2 - 0.3, { face: 'happy' });
        const loafP = tn(8.6, 3.0, 66.2);
        { const out = []; for (const tp of [0.6, 0.9, 1.22, 1.5, 1.8]) { PAR.pose(PAR.bread(2.0, { p: tn(15.2, (top ?? 6), 66), ry: PI / 2, loaf: loafP, depth: 0.8, t0: 0.5, tail: { pitch: tp, fan: 0.35 } }));
            let lo = 1e9; PAR.N.Tail.traverse(n => { if (n.isMesh) lo = Math.min(lo, new THREE.Box3().setFromObject(n).min.y - T0.y); }); out.push([tp, r2(lo)]); } once('tailProbe', out); }
        PAR.pose(PAR.bread(2.0, { p: tn(12.6, (top ?? 6), 66), ry: PI / 2, loaf: loafP, depth: 0.8, t0: 0.5 })); clash(10); } },
    // 11 THE WAVE (line 36): from behind the parrot on the tower down the street
    11: { look: 'fdusk', wide: 120, fov: 80, P: t => tn(3, 37.5, -52), L: () => tn(0, 4, 40), run(t) { SET.net23({ visible: false });
        PAR.pose(PAR.call(2.0, 1.5, 1.2, { p: SET.MAP.Perch23, ry: PI, tail: { pitch: 0.85, fan: 0.3 } })); clash(11); } },
    // 12 OVERHEAD REPLAY (line 34): top-down at Pike's cover, open, the worm's mouth coming up, the parrot over him
    12: { look: 'fdusk', wide: 40, fov: 70, P: t => tn(0.6, 30, 46.5), L: () => tn(0, 0, 45.2), run(t) { SET.net23({ visible: false }); SET.netAnchors23 && SET.netAnchors23(0);
        SET.cover23(L.named.pike, 1); S('pike', tn(0.35, G, 43.8), 0, { face: 'scared' });
        if (WORM) WORM.pose({ base: SET.coverC23 ? SET.coverC23(L.named.pike) : tn(0, 0, L.named.pike), rise: 0.12, mouth: 1 });
        PAR.pose(PAR.dive({ from: tn(0, 30, -30), to: tn(0.2, 0, 44.4) }, 0.9)); clash(12); } },
    // 13 CARRYING MIA UP (line 15), POV up the street from z 58
    13: { look: 'fdusk', wide: 80, fov: 70, P: t => tn(-0.4, 2.0, 58), L: () => tn(0, 16, 0), run(t) { SET.net23({ visible: false });
        PAR.pose(PAR.carry({ p: tn(0, 14, 8), ry: 0, t: 1.0, pitch: 0.85 })); clash(13); } },
    // 14 THE STEEPLE THROUGH THE WINDOW (line 9), the snap zoom, beak open
    14: { look: 'froom', wide: 60, fov: 14, P: () => SET.MAP.Win23.clone().add(v3(-0.1, 0.1, 1.4)), L: () => tn(0, 31.5, -42), run(t) { SET.net23({ visible: false }); if (T23.homeSash) T23.homeSash.visible = false;
        PAR.pose(PAR.call(2.0, 1.6, 1.2, { p: SET.MAP.Perch23, ry: PI, tail: { pitch: 0.85, fan: 0.3 } })); } },
    // 15 CAST PROPS close (cast23 pools) on the cobbles + the t23_loaf of the nest, day
    15: { look: 'fday', wide: 10, fov: 40, P: () => tn(1.8, 1.4, 51.2), L: () => tn(0, 0.3, 48.6), run(t) { SET.net23({ visible: false }); const y = G + 0.13, Q = new THREE.Quaternion();
        if (SET.propAt23) { SET.propAt23('briefcase', tn(-0.8, y + 0.3, 48.2), Q); SET.propAt23('shoe', tn(0.2, y + 0.05, 49.2), Q); SET.propAt23('breadbag', tn(0.7, y + 0.3, 48.0), Q); SET.propAt23('loaf', tn(-0.3, y + 0.2, 47.4), Q); SET.propAt23('pack', tn(-1.0, y + 0.4, 47.0), Q); }
        SET.prop23('loaf', { p: tn(0.9, G, 49.3), ry: 0.6 }); } },
    // 16 WORLD bread props close (t23_loaf, t23_bigloaf, t23_breadbag) on the cobbles, day
    16: { look: 'fday', wide: 10, fov: 40, P: () => tn(1.6, 1.35, 50.9), L: () => tn(0, 0.25, 48.6), run(t) { SET.net23({ visible: false });
        SET.prop23('loaf', { p: tn(0.55, G, 49.0), ry: 0.9 }); SET.prop23('bigloaf', { p: tn(-0.5, G, 48.3), ry: 0.25 }); SET.prop23('breadbag', { p: tn(0.6, G, 47.7), ry: -0.4 }); } },
    // 17 the NEST rim perch from the square (line 1 lens) + 18 from the street (line 9-ish wide)
    17: { look: 'fdusk', wide: 60, fov: 85, P: t => tn(4, L.HS + 1.0, -20), L: () => tn(0, 30, -42), run(t) { SET.net23({ visible: false });
        PAR.pose(PAR.perch({ p: SET.MAP.Perch23, ry: PI, t, look: [0.35, 0], tail: { pitch: 0.85, fan: 0.3 } })); clash(17); } },
    // 20 TIME SWEEP (no picture needed): every street flight beat posed every 1/20 s, the worst roof clash (vertex below
    // SET.roofY23 beyond |x| 8.4) and the lowest vertex vs the street, with the guards on
    20: { look: 'fdusk', wide: 60, fov: 60, P: () => tn(0, 30, 130), L: () => tn(0, 5, 60), run(t) { SET.net23({ visible: false }); if (LOG.sweep) return;
        const pv = v3(); const meas = () => { PAR.root.updateMatrixWorld(true); let roof = 0, low = Infinity; PAR.root.traverse(n => { if (!n.isMesh || !n.visible || !n.geometry.attributes.position) return; const pa = n.geometry.attributes.position;
            for (let k = 0; k < pa.count; k += 4) { pv.fromBufferAttribute(pa, k).applyMatrix4(n.matrixWorld); const lx = pv.x - T0.x, lz = pv.z - T0.z, y = pv.y - T0.y; low = Math.min(low, y - SET.gh23(lz));
              if (Math.abs(lx) > 8.4) { const ry = SET.roofY23(lx, lz); if (ry != null && ry - y > roof) roof = ry - y; } } }); return [roof, low]; };
        const out = {}; const run = (name, f, n) => { let wr = 0, wl = Infinity, at = 0, g = 0, lift = 0, pg = null, pl = null, dg = 0, dl = 0; for (let i = 0; i <= n; i++) { PAR.pose(f(i / n)); const [r, l] = meas(); if (r > wr) { wr = r; at = i / n; } wl = Math.min(wl, l);
            const cg = PAR.lastGuard || 0, cl = PAR.lastLift || 0; g = Math.max(g, cg); lift = Math.max(lift, cl); if (pg !== null) { dg = Math.max(dg, Math.abs(cg - pg)); dl = Math.max(dl, Math.abs(cl - pl)); } pg = cg; pl = cl; }
          out[name] = { roof: r2(wr), at: r2(at), low: r2(wl), guard: r2(g), lift: r2(lift), maxStepGuard: r2(dg), maxStepLift: r2(dl), step: r2(1 / n) }; };
        run('diveNestPike', u => PAR.dive({ from: SET.MAP.Perch23, to: tn(0.2, 0, 45.4) }, u), 60);
        run('diveNestDan', u => PAR.dive({ from: SET.MAP.Perch23, to: tn(0, 0, 100) }, u), 60);
        run('strikeZoe', u => PAR.strike({ at: tn(0, 0, L.named.zoe), ry: PI, t: u * 2 }, u), 40);
        run('strikeMia', u => PAR.strike({ at: tn(0, 0, L.named.mia ?? 60), ry: PI, t: u * 2 }, u), 40);
        run('burstDan', u => PAR.burst(u * 4, 0.4, { p: tn(0, 0, 103), ry: PI, h: 9, dur: 2.6 }).pose, 80);
        run('carryUp', u => PAR.carry({ p: tn(0, 9 + u * 18, 100 - u * 130), ry: PI, t: u * 6, pitch: 0.85 }), 80);
        LOG.sweep = 1; console.warn('R23 sweep', JSON.stringify(out)); } },
    19: { look: 'fdusk', wide: 60, fov: 70, P: t => tn(-17, L.HS + 6, -22), L: () => tn(0, 16, -50), run(t) { SET.net23({ visible: false }); } },
    18: { look: 'fdusk', wide: 60, fov: 60, P: t => tn(5.5, 33, -26), L: () => tn(0, 32, -38), run(t) { SET.net23({ visible: false });
        PAR.pose(PAR.tiltDown(1.4, 0, { p: SET.MAP.Perch23, ry: PI, eye: 'L', tail: { pitch: 0.85, fan: 0.3 } })); clash(18); } },
  };
  const DUR = 4;
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'r23', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      SET.worldReset23(); hideAll(); PAR.reset(); if (WORM) WORM.reset(); PAR.root.userData.qaHeldBy = null;
      const t = (u ?? 0.5) * DUR;
      try { v.run(t); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 700)); }
      const P = v.P(t), Lk = v.L(t); SB.P = P.toArray(); SB.L = Lk.toArray();
      look(v.look, Lk); shadowWide(v.wide || 26); cam();
    };
    T.SUB[i] = [SB];
  }
}
