// s20 REVIEW 0 (auto model review: WORLD + THE OLD DOOR + THE STOMPERS + THE GROW) from the STAGING.md angles, on the full stack
// (cast20 from sets.js + world20 (-> square20) + stompers20). Fixed lenses replace lines 0..N:
//   TEST=rev20_0 STILLS=<dir> SHOTS=0,...,17 FRAC=0.5 node src/render.js stills 540 960
//    0 hook frame 0: a kid mid-step through the Door + red flash (line 0 A) | 1 the hook cut: Stompers rising on the crest, FULL moon (0 B)
//    2 the flattened house + WELCOME mat (1 B) | 3 the square from the south: Door + carving + ridge (2) | 4 the carving, panel 5 (8)
//    5 night 1: the reach over the wall, HALF moon (16) | 6 night 2: the pound, sandbags, 3/4 moon (21) | 7 night 3: five coming down (24)
//    8 the grab: Kyle in the fist, low under the arm (26) | 9 the shadow shot (28) | 10 the Door exploded + the column (31)
//   11 the grow k 0.3 low (32) | 12 the grow done, wide from the south (32) | 13 the giant where the wall was (35)
//   14 morning: the giant sitting, Kyle on his shoulder (36) | 15 the new door + Mia (37) | 16 day 2: the Door bulging, Daniel mopping (19)
//   17 night 1: the Brick kids asleep in the wall (7)
import { world20 } from '../story/m20/world20.js';
import { roles20 } from '../story/m20/roles20.js';
import { stompers20 } from '../story/m20/stompers20.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, camera } = E;
  world20(E, {}); if (!SET.role20) roles20(E); stompers20(E);
  const sq = SET.sq, MAP = SET.MAP, LOG = {}, ST = SET.stompers20;
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;
  const fl = p => { p = p.clone(); p.y = SET.gy(p.x, p.z); return p; };
  const stand = (id, p, P, o = {}) => { if (!CH[id]) return; S(id, p, o.yaw ?? face(p, P), { t: o.t || 0, face: o.face || 'normal', calm: true, ...(o.pose || {}) });
    SET.role20(id, o.role || null, o.ro || {}); if (SET.groundFeet && !o.noGround) SET.groundFeet(id); };
  const lens = (P, L, fov = 85) => { camera.up.set(0, 1, 0); camera.position.copy(P); camera.lookAt(L); camera.fov = fov; camera.updateProjectionMatrix(); };
  const wallTopAt = x => { let best = null; for (const w of SET.walls20) { const b = new THREE.Box3().setFromObject(w); if (x >= b.min.x - 0.5 && x <= b.max.x + 0.5) best = b; } return best ? v3(x, best.max.y, best.max.z) : sq(x, 4, -28.4); };
  const DOOR = { p: sq(0, 0.32, -12), ry: 0 };   // facing OUT (+Z)
  const chest = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.P.Torso.getWorldPosition(v3()); };
  const views = {
    0: { look: 'fday', run(t) { SET.marks20('day1');
        SET.walkThrough20('v30', DOOR, 0.5, t, { face: 'brave' }); SET.role20('v30', null);
        SET.roleFlash20(sq(0, 1.4, -11.6), 'brick', 0.35);
        [['k1', -15.2], ['k2', -16.6], ['k3', -18.0]].forEach(([id, z], i) => stand(id, sq(0.2 * (i % 2), 0.02, z), sq(0, 1, 0), { t: t + i }));
        stand('dan', sq(-1.2, 0.02, -19.4), sq(0, 1, 0), { t });
        return [sq(2.6, 1.55, -7.6), sq(-0.2, 2.2, -12)]; } },
    1: { look: 'fnight', moon: 1, run(t) { SET.marks20('hook', { glow: 1.6 }); const L2 = SET.S20.MARKS.hook;
        L2.forEach(([x, z], k) => { const p = sq(x, 0, z); p.y = SET.gy20(p.x, p.z); SET.stompRise20(ST[k], { p, yaw: (k - 1) * 0.2, t: 0.9 + 0.2 * k, dur: 1.2 }); });
        return [sq(8, SET.ridgeY(8, -168) + 18, -168), sq(4, SET.ridgeY(4, -283) + 16, -283)]; } },
    2: { look: 'fday', run(t) { SET.marks20('day1'); return [sq(-22.5, 4.6, -13.8), MAP.WelcomeMat.clone()]; } },
    3: { look: 'fday', run(t) { SET.marks20('day1'); stand('dan', sq(2.4, 0.02, -6), sq(3.4, 2, -1.2), { t });
        return [sq(3.4, 2.1, -1.2), sq(0, 4.2, -14)]; } },
    4: { look: 'fday', run(t) { SET.marks20('day1'); const p5 = MAP.DoorCarve ? MAP.DoorCarve[5] : sq(1.72, 4.97, -11.5);
        return [sq(0.9, 4.2, -8.2), p5.clone().add(v3(-0.3, 0, 0))]; } },
    5: { look: 'fnight', moon: 0.5, night: 1, run(t) { SET.marks20('night1'); const s = ST[2]; const top = wallTopAt(sq(12, 0, 0).x);
        SET.stompReach20(s, { p: sq(13, 0, -36.5), yaw: -0.1, t: 1.9, wallTop: top, target: top.clone().add(v3(-1, 4.0, 3.5)), glow: 1 });
        const g = MAP.WallGaps.filter(p => Math.abs(p.x - sq(12, 0, 0).x) < 14); g.forEach((p, k) => stand(['v28', 'v30', 'v31'][k], p.clone(), p.clone().add(v3(0, 0, 10)), { yaw: PI, t: t + k, role: 'brick' }));
        stand('dan', sq(9, 0.02, -19), sq(12, 4, -30), { face: 'brave', t });
        return [sq(12, 1.9, -15).add(v3(-4, 0.6, 7)), sq(12, 8, -33)]; } },
    6: { look: 'fnight', moon: 0.75, night: 1, run(t) { SET.marks20('night2'); const top = wallTopAt(sq(-10, 0, 0).x);
        SET.stompPound20(ST[1], { p: sq(-10, 0, -41), yaw: 0, t: 0.75, target: top, hits: [0.8, 1.9] });
        const top2 = wallTopAt(sq(20, 0, 0).x); SET.stompPound20(ST[2], { p: sq(20, 0, -42), yaw: -0.1, t: 1.3, target: top2, hits: [0.8, 1.9] });
        const g = MAP.WallGaps.filter(p => Math.abs(p.x - sq(-8, 0, 0).x) < 14); g.forEach((p, k) => stand(['v28', 'v30', 'v31'][k], p.clone(), p.clone().add(v3(0, 0, 10)), { yaw: PI, t: t + k, role: 'brick', ro: { crack: 1 } }));
        stand('dan', MAP.Sandbags[1].p.clone().add(v3(-1.6, 0, 1.6)), sq(9, 1, -40), { face: 'scared', t });
        return [sq(6, 2.2, -12), sq(2, 8, -40)]; } },
    7: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { t: 2.2 });
        return [sq(2.5, 1.7, 3), sq(0, 14, -60)]; } },
    8: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { walk: false }); const s = ST[0];
        const r = SET.stompGrab20(s, { p: sq(13, 0.02, 3), yaw: PI, t: 2.2, kid: 'v29', kidAt: sq(13, 0.02, -6) });
        LOG.C = r.C; return [sq(3, 1.5, 15), r.C.clone().add(v3(0, -3, 0))]; } },
    9: { look: 'fnight', moon: 1, night: 0.3, run(t) { SET.marks20('night3', { walk: false }); ST.forEach(s => (s.visible = false));
        stand('dan', sq(2, 0.02, -6), sq(18, 2, 29), { face: 'brave', t, pose: { walk: 2.0, run: 1 } }); SET.bunting20On = false;
        SET.stompHoldAt20(ST[1], { p: sq(21.5, 0.02, 6), yaw: -PI / 2, t: 1, wrist: sq(15, 14, 3), kid: 'v29' });
        SET.doorRig20(t, { hot: 1.2, leak: 4, bulge: 0.8, rays: 1, gone: [2, 7, 11, 16] });
        SET.giantShadow20(1, { aim: sq(16, 5, 30) });
        return [sq(3.2, 1.0, -17.5), sq(8, 4.5, 26)]; } },
    10: { look: 'fnight', moon: 1, night: 0.6, run(t) { SET.marks20('night3', { walk: false }); ST.forEach(s => (s.visible = false)); SET.wall20('shattered');
        SET.doorRig20(t, { explode: t - 0.38, hot: 1.2, gone: [2, 7, 11, 16] });
        stand('dan', sq(8, 0.02, -2), sq(0, 2, -12), { face: 'shock', t });
        SET.column20(1, MAP.DoorLight, chest('dan'), t, { bend: 1.5 });
        SET.dust20(sq(0, 0.3, -11), 0.38, { n: 18, r: 4, size: 2.4, rise: 1.6, life: 2.4, layer: 'wood', seed: 4 });
        return [sq(-9, 2.0, 9), sq(3, 3.0, -7)]; } },
    11: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { walk: false }); SET.wall20('shattered'); SET.bunting20On = false;
        SET.stompHoldAt20(ST[0], { p: sq(14, 0.02, -10), yaw: -0.9, t: 1, wrist: sq(8, 14, -6), kid: 'v29' });
        const r = SET.grow20('dan', sq(0, 0.02, -2), PI, 0.3, t); LOG.grow11 = r && r.s;
        return [sq(2.5, 1.2, 8), sq(0, 9, -2)]; } },
    12: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { walk: false }); SET.wall20('shattered'); SET.bunting20On = false;
        SET.stompHoldAt20(ST[0], { p: sq(14, 0.02, -10), yaw: -0.9, t: 1, wrist: sq(8, 14, -6), kid: 'v29' });
        const r = SET.grow20('dan', sq(-2, 0.02, -8), PI, 1, t); LOG.grow12 = r && r.s;
        return [sq(5, 2.4, 40), sq(0, 26, -10)]; } },
    13: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { walk: false }); ST.forEach(s => (s.visible = false)); SET.wall20('shattered'); SET.bunting20On = false;
        SET.doorRig20(t, { explode: t - 6, gone: [2, 7, 11, 16] });
        const r = SET.grow20('dan', sq(0, 0.02, -31), PI, 1, t, { face: 'happy' });
        return [sq(6, 2.4, 22), sq(0, 30, -30)]; } },
    14: { look: 'fsun', run(t) { SET.marks20('morning'); SET.morning20(true); SET.moon20(1, { day: true }); SET.bunting20On = false;
        SET.hoodie20('crop', { rig: false }); SET.sitCross20('dan', sq(0, 0, -42).setY(SET.gy(sq(0, 0, -42).x, sq(0, 0, -42).z)), PI, t, { s: 25 });
        SET.role20('v29', 'brick'); SET.shoulderRide20('v29', 'dan', t, { offer: 0.6 });
        return [sq(4, 2.2, 14), sq(0, 22, -40)]; } },
    15: { look: 'fsun', run(t) { SET.marks20('morning'); SET.morning20(true); SET.moon20(1, { day: true });
        SET.newDoorRig20(t, { creak: 0.5, pops: [{ k: 7, t0: t - 0.35, to: sq(2.2, 0.02, -6.5), h: 1.2 }] });
        SET.skip20('mia', sq(0.3, 0.02, -8.2), 0, 0, t, { face: 'grin' });
        return [sq(2.2, 1.6, -3.2), sq(0, 3.6, -12)]; } },
    16: { look: 'fday', run(t) { SET.marks20('day2'); SET.doorRig20(t, { bulge: 1, leak: 0.9, gone: [7] });
        SET.hoodie20('baggy'); SET.mopping20('dan', fl(sq(2.2, 0, -8.0)), PI + 0.5, t);
        return [sq(4.6, 1.0, -3.4), sq(0, 3.4, -12)]; } },
    18: { look: 'fnight', moon: 1, run(t) { SET.marks20('hook', { glow: 1.6 }); const L2 = SET.S20.MARKS.hook;
        L2.forEach(([x, z], k) => { const p = sq(x, 0, z); p.y = SET.gy20(p.x, p.z); SET.stompRise20(ST[k], { p, yaw: (k - 1) * 0.2, t: 0.9 + 0.2 * k, dur: 1.2 }); });
        const [mx, mz] = L2[1]; const a = 21 * PI / 180, d = 58, lx = mx + Math.sin(a) * d, lz = mz + Math.cos(a) * d, cy = SET.ridgeY(mx, mz);
        LOG.hook = [lx.toFixed(1), (cy + 12).toFixed(1), lz.toFixed(1), 'ground', SET.ridgeY(lx, lz).toFixed(1)].join(' ');
        return [sq(lx, Math.max(cy + 12, SET.ridgeY(lx, lz) + 3), lz), sq(mx - 4, cy + 21, mz)]; } },
    20: { look: 'fnight', moon: 1, night: 0.6, run(t) { SET.marks20('night3', { walk: false }); ST.forEach(s => (s.visible = false)); SET.wall20('shattered'); SET.bunting20On = false;
        SET.doorRig20(t, { explode: t - 5, trace: 1, gone: [2, 7, 11, 16] });
        return [sq(3.5, 1.8, 2), sq(1.6, 9.5, -12)]; } },
    19: { look: 'fnight', moon: 1, night: 0.3, run(t) { views[9].run(t); return [sq(-6, 5, -8), sq(16, 6, 30)]; } },
    17: { look: 'fnight', moon: 0.5, night: 1, run(t) { SET.marks20('night1');
        const g = MAP.WallGaps.filter(p => Math.abs(p.x - sq(-8, 0, 0).x) < 14); g.forEach((p, k) => stand(['v28', 'v30', 'v31'][k], p.clone(), p.clone().add(v3(0, 0, 10)), { yaw: PI, t: t + k, role: 'brick', face: 'closed' }));
        LOG.g17 = g.map(p => (p.x - MAP.Sq.x).toFixed(0)).join(','); return [sq(-4, 1.7, -21), sq(-15, 1.6, -29)]; } },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, tt) => {
      SET.world20Reset(tt);
      look(v.look, sq(0, 3, 0));
      SET.night20(v.night || 0); if (v.moon && SET.moon20) SET.moon20(v.moon); SET.ridgeNight20(v.look === 'fnight' ? 0.5 : 1);
      SET.doorLight20(0);
      const [P, L] = v.run(tt);
      cam(); lens(P, L, v.fov || 85);
      SET.world20After(tt);
      if (!LOG[i]) { LOG[i] = 1; const out = [];
        for (const s of ST) { if (!s.visible) continue; s.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(s); out.push(`${s.name} h ${(bb.max.y - bb.min.y).toFixed(1)} lo ${(bb.min.y - SET.gy20(s.position.x, s.position.z)).toFixed(2)}`); }
        for (const id of ['dan', 'v29', 'v30', 'mia']) { const c = CH[id]; if (!c || !c.g.visible) continue; const b = new THREE.Box3().setFromObject(c.g); out.push(`${id} h ${(b.max.y - b.min.y).toFixed(2)} feet ${(b.min.y - SET.gy(c.g.position.x, c.g.position.z)).toFixed(3)}`); }
        console.warn('VIEW', i, out.join(' | '), LOG.grow11 ? 'g11 ' + LOG.grow11.toFixed(2) : '', LOG.grow12 ? 'g12 ' + LOG.grow12.toFixed(2) : '', LOG.hook || '', LOG.g17 || '', 'cam', camera.position.toArray().map(x => x.toFixed(1)).join(',')); }
    };
    T.SUB[i] = [{ tag: 'r', P: [0, 3, 20], L: [0, 3, 0], drift: 0 }];
  }
}
