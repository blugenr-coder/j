// s22 ROOT-CAUSE FIX CHECK (web/story/cast22.js + the web/scene.js reach / postPose changes; docs/QA_22.md). Fixed lenses on the stub
// street replace lines 0..13. Run BEFORE (every fix off) and AFTER:
//   FIX22=0 TEST=roots22 STILLS=<dir>/before SHOTS=0,1,2,3,4,5,6,7 FRAC=0.5 node src/render.js stills 540 960
//           TEST=roots22 STILLS=<dir>/after  SHOTS=0,1,2,3,4,5,6,7 FRAC=0.5 node src/render.js stills 540 960
//   QA demo (lines 8-13: deliberate overlap, float, sink, lens in a house, near clip, overexposure, a flash frame, a snap):
//   TEST=roots22 LINES=8-13 IMG=1 node src/qa22.js
// Lines: 0 stIn reach at a loaf on a table (#21 B01 / B05)   1 reach2 targets ON the torso (#20 F03)   2 foldArms (#19 F09)
//        3 / 4 a hand-over one frame before / after its midpoint (#20 F06: the hard switch)   5 sit with the chair not there yet (#19 F07)
//        6 a 1.35 rad bend head-on + a 1.0 rad head turn side-on (#21 B09 / B13)   7 a rug flush with the sidewalk, grazing (#19 F04)
//        8 QA: Mia inside Daniel, Mom 15 cm in the air, Dad 8 cm into the sidewalk   9 QA: the lens inside a house
//        10 QA: the lens 6 cm from Daniel's face (near clip)   11 QA: a white sheet filling half the frame (overexposure)
//        12 QA: one frame of a different shot (flash)   13 QA: a hand-over in real time (hard switch -> snap; eased with the fix)
// Every check prints 'CHK <line> ...' (console.warn).
export default function (E, T) {
  const { v3, PI, look, SET, CH, THREE, cam, world, place } = E;
  const LOG = {}; const chk = (i, what, v) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); };
  const O = SET.MAP.Stub.clone();   // (0, 0.12, 0): the north sidewalk
  const G = (x, z) => v3(O.x + x, SET.gy(O.x + x, O.z + z), O.z + z);
  const arr = p => p.toArray();
  // ---- props made once (shown per line)
  const table = place('bt2_kitchen_table', G(0, -0.45), 0, 0.62); const tb = new THREE.Box3().setFromObject(table); table.position.y += O.y - tb.min.y; table.updateMatrixWorld(true);
  const TB = new THREE.Box3().setFromObject(table); chk('init', 'table box', [arr(TB.min).map(x => +x.toFixed(2)), arr(TB.max).map(x => +x.toFixed(2))]);
  const rug = place('in_rug', G(0, 0.2), 0, 1); { const b = new THREE.Box3().setFromObject(rug); rug.position.y += O.y - b.max.y; rug.updateMatrixWorld(true); chk('init', 'rug h', +(b.max.y - b.min.y).toFixed(4)); }   // top face exactly ON the sidewalk top
  const rug2 = place('in_rug', G(2.6, 0.2), 0.3, 1); { const b = new THREE.Box3().setFromObject(rug2); rug2.position.y += O.y - b.min.y; rug2.updateMatrixWorld(true); }   // bottom flush
  const walk = world.getObjectByName('stub_walk_n');
  chk('init', 'groundSafe22', SET.groundSafe22 ? SET.groundSafe22([walk], [rug2]) : 'n/a');
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); sheet.name = 'qa_white_sheet'; world.add(sheet);
  // a cobbled slab whose TOP is exactly the sidewalk top (the #19 porch step on the lawn): z-fights from a far, low lens without the fix
  const roadM = world.getObjectByName('stub_road').material; const slab = new THREE.Mesh(new THREE.BoxGeometry(5, 0.12, 2.0), roadM); slab.name = 'qa_flush_slab';
  slab.position.copy(G(-9, -0.1)).setY(0.06); world.add(slab);
  const PROPS = [table, rug, rug2, sheet, slab];
  const only = (...show) => { for (const p of PROPS) p.visible = show.includes(p); };
  const SB = {}; const V = (i, fn) => { const sb = { tag: 'r22', P: [0, 1.6, 3], L: [0, 1.2, 0], drift: 0 }; SB[i] = sb;
    T.SHOTS[i] = (u, tt) => { only(); look('fday', O); const r = fn(tt, u) || {}; sb.P = r.P; sb.L = r.L; cam(); }; T.SUB[i] = [sb]; };
  const st = (id, p, ry, t, face = 'normal', o = {}) => { E.S(id, p, ry, { t, face, calm: true, ...o }); SET.groundFeet(id); return CH[id]; };
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const clashes = (i, ids) => { for (const id of ids) chk(i, 'limbClash22 ' + id, SET.limbClash22 ? SET.limbClash22(id) : SET.selfClash(id)); };

  // 0: stIn reach AT the loaf on the table (the old engine reach = both arms 2.5 rad, straight up)
  V(0, (t) => { only(table); const top = TB.max.y, loafP = v3(0.05, top + 0.1, TB.max.z - 0.22); SET.flyingLoaf(loafP, v3(0, 0, 0), 0);
    const p = G(0, TB.max.z + 0.3); st('dan', p, 0, 1.2, 'friendly', { reach: 1, reachAt: loafP });
    chk(0, 'hands->loaf', ['ArmL', 'ArmR'].map(k => +SET.hand('dan', k).distanceTo(loafP).toFixed(3))); clashes(0, ['dan']);
    return { P: [2.4, 2.0, -2.2], L: [0, 0.95, -0.2] }; });
  // 1: both hands aimed at the own torso centre (the #20 forearms through the belly)
  V(1, (t) => { st('mom', G(0, 0), PI, 1.1, 'normal'); const T0 = SET.partBox('mom', 'Torso').c, rt = v3(1, 0, 0);
    SET.reach2('mom', 'ArmL', T0.clone().addScaledVector(rt, 0.15).add(v3(0, -0.1, 0.05))); SET.reach2('mom', 'ArmR', T0.clone().addScaledVector(rt, -0.15).add(v3(0, -0.15, 0.05)));
    E.SET.hands && SET.hands('mom', 'fist', 'fist'); clashes(1, ['mom']); return { P: [1.2, 1.75, 2.6], L: [0, 1.25, 0] }; });
  // 2: folded arms (cast19 SET.foldArms)
  V(2, (t) => { SET.foldArms('dad', G(0, 0), PI, 1.3, {}); clashes(2, ['dad']); return { P: [1.25, 1.85, 2.7], L: [0, 1.35, 0] }; });
  // 3 / 4: the hand-over frozen one frame either side of its midpoint (u 0.49 / 0.51 = 1/30 s apart for a 1 s hand-over)
  const handOver = (u, t) => { st('dad', G(-0.62, 0), -PI / 2, 1.0, 'happy'); st('mia', G(0.62, 0), PI / 2, 1.4, 'happy');
    const dH = SET.torsoFrame22('dad'); SET.reach2('dad', 'ArmR', dH.c.clone().addScaledVector(dH.F, 0.5).add(v3(0, -0.4, 0.22)));
    const loaf = SET.flyingLoaf(SET.hand('dad', 'ArmR'), v3(0, 0, 0), 0); const mT = SET.torsoFrame22('mia'), meet = dH.c.clone().lerp(mT.c, 0.5).setY(mT.c.y - 0.08).add(v3(0, 0, 0.3)); SET.handOver22(loaf, 'dad', 'ArmR', 'mia', 'ArmL', u, { meet }); return loaf; };
  V(3, (t) => { const l = handOver(0.49, t); chk(3, 'loaf', arr(l.getWorldPosition(v3())).map(x => +x.toFixed(3))); return { P: [-0.9, 2.1, 3.3], L: [0, 1.05, 0] }; });
  V(4, (t) => { const l = handOver(0.51, t); chk(4, 'loaf', arr(l.getWorldPosition(v3())).map(x => +x.toFixed(3))); return { P: [-0.9, 2.1, 3.3], L: [0, 1.05, 0] }; });
  // 5: Mia sits on a seat that is still 0.7 m away (the chair slides in later)
  V(5, (t) => { const seat = G(0, 0).add(v3(0, 1.1, 0)), now = G(0.7, -0.05).add(v3(0, 1.1, 0)); SET.chair(now, PI);
    SET.sitOn('mia', seat, PI, 1.0, { face: 'happy', seatNow: now, standAt: G(-0.15, 0.55) }); chk(5, 'mia foot y', +(SET.footY('mia') - O.y).toFixed(3));
    return { P: [2.2, 1.9, 3.0], L: [0.3, 1.05, 0] }; });
  // 6: a 1.35 rad bow facing the lens (Daniel) + a 1.0 rad head turn seen side-on (Mia)
  V(6, (t) => { st('dan', G(-0.7, 0), PI, 1.0, 'happy'); SET.bend('dan', 1.35); SET.groundFeet('dan');
    st('mia', G(0.9, 0.2), -PI / 2, 1.2, 'happy'); CH.mia.P.Head.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -1.0, 0)));
    return { P: [0.1, 1.6, 3.3], L: [0.1, 1.05, 0] }; });
  // 7: the rug whose top is flush with the sidewalk, from a grazing low lens
  V(7, (t) => { only(rug, rug2, slab); return { P: [4.5, 0.55, 1.9], L: [-9, 0.1, -0.1] }; });

  // ---- QA demo lines
  V(8, (t) => { st('dan', G(0, 0), PI, 1.0, 'normal'); st('mia', G(0.2, 0.1), PI, 1.3, 'happy');
    st('mom', G(2.0, 0), PI, 1.1, 'normal'); CH.mom.g.position.y += 0.15; st('dad', G(-2.0, 0), PI, 1.4, 'normal'); CH.dad.g.position.y -= 0.08;
    return { P: [0, 1.75, 5.4], L: [0, 1.0, 0] }; });
  V(9, (t) => { st('dan', G(0, 0), PI, 1.0, 'normal'); const hs = []; world.traverse(n => { if (/^house_a/.test(n.name) && !hs.length) hs.push(n); });
    let c = v3(-28, 2.2, -19); if (hs.length) { const b = new THREE.Box3().setFromObject(hs[0]); c = b.getCenter(v3()); chk(9, 'house', [hs[0].name, arr(b.min).map(x => +x.toFixed(1)), arr(b.max).map(x => +x.toFixed(1))]); }
    return { P: arr(c), L: arr(c.clone().add(v3(0, 0, 5))) }; });
  V(10, (t) => { st('dan', G(0, 0), PI, 1.0, 'normal'); const h = head('dan'); return { P: arr(h.clone().add(v3(0, 0.02, 0.06 + 0.25))), L: arr(h) }; });
  V(11, (t) => { only(sheet); st('dan', G(0, 0), PI, 1.0, 'happy'); sheet.position.copy(G(-0.9, 0.6).add(v3(0, 1.3, 0))); sheet.rotation.set(0, 0, 0); return { P: [0, 1.6, 3.6], L: [0, 1.2, 0] }; });
  V(12, (t) => { st('dan', G(0, 0), PI, 1.0, 'happy'); const FF = Math.round((E.shotStart(12) + 1.0) * E.FPS); if (Math.round(E.T * E.FPS) === FF) return { P: [7, 3, -12], L: [-20, 3, -19] };
    return { P: [0.4, 1.6, 3.4], L: [0, 1.15, 0] }; });
  V(13, (t) => { handOver(Math.max(0, Math.min(1, (t - 1.0) / 1.0)), t); return { P: [-0.9, 2.1, 3.3], L: [0, 1.05, 0] }; });
}
