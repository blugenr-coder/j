// s20 DESIGN PROOF (docs/STAGING.md "3. Design proof"): builds the design block-in (m20/square20.js: the square, the Old Door, the
// fountain, flat-roof houses, the wall + sandbags, the flattened house, the ridge, the moon phases, block-out Stompers; m20/roles20.js:
// the four role bodies; sets.js untouched) and replaces lines 0..N with fixed test lenses. Run:
//   TEST=design20 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9,10,11 FRAC=0.5 node src/render.js stills 540 960
//   (a) 0 the square by day looking north: the Old Door + carving, Kyle (Brick) out of the door, Daniel + Mia, the ridge behind
//       1 the carving close (line 8): four bodies + the fifth panel's two giant feet
//   (b) 2 NIGHT 1, HALF moon: the wall, Brick kids standing in its gaps, sandbags, a Stomper reaching over, two on the ridge
//   (c) 3 by day: a block-out Stomper (25.6 m) next to a 2-storey house (8.8) + R6s for scale
//   (d) 4 the four role bodies side by side: BRICK / STILT / STRETCH / PUFF
//       5 the hook frame 0: a kid mid-step through the Old Door (red flash)   6 the hook cut: three Stompers up on the crest, FULL moon
//       7 NIGHT 3 scale: giant Daniel x25 next to a Stomper + the houses      8 Kyle's eye line from the fist: the Door + carving
//       9 the shadow sightline: low behind the Door looking south, Daniel running, the Door light behind him
//      10 the layout from above (day)   11 the flattened house + the WELCOME mat (line 1)
//      12 (debug) the line 28 staging from a high lens: the Door light pool + Daniel + the Stomper + the south row
import { square20 } from '../story/m20/square20.js';
import { roles20 } from '../story/m20/roles20.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH } = E;
  square20(E, {}); roles20(E);
  if (SET.desatWorld) SET.desatWorld();
  const sq = SET.sq, MAP = SET.MAP, LOG = {};
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;   // rotY 0 faces -Z: turn to look at P
  const stand = (id, p, P, o = {}) => { S(id, p, o.yaw ?? face(p, P), { t: o.t || 0, face: o.face || 'normal', calm: true, ...(o.pose || {}) });
    if (o.role) SET.role20(id, o.role, o.ro || {}); else if (SET.role20) SET.role20(id, null);
    if (o.scale) CH[id].g.scale.setScalar(o.scale);
    if (SET.groundFeet && !o.noGround) SET.groundFeet(id); if (o.lift) CH[id].g.position.y += o.lift;
    if (o.role === 'puff') { const g = CH[id].g; g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g); g.position.y += p.y + (o.ro && o.ro.float || 0) - b.min.y; } };
  const DOORZ = -12, W = sq(0, 0, 0);
  const views = {
    0: { look: 'fday', P: sq(3.4, 2.1, -1.2), L: sq(-0.2, 3.6, -14), run(t) { SET.marks20('day1');
        stand('v29', sq(0.3, 0.32, DOORZ + 1.4), sq(3, 2, -1), { face: 'happy', t, role: 'brick' });
        stand('dan', sq(1.9, 0.02, -5.6), sq(0, 2, DOORZ), { face: 'normal', t: t + 0.4 });
        stand('mia', sq(3.0, 0.02, -4.6), sq(0, 2, DOORZ), { face: 'happy', t: t + 0.8 });
        stand('v30', sq(-0.6, 0.02, DOORZ - 2.4), sq(0, 2, 0), { face: 'normal', t: t + 1.2 });
        stand('v31', sq(0.5, 0.02, DOORZ - 4.0), sq(0, 2, 0), { face: 'worried', t: t + 1.5 });
        stand('v3', sq(-4.2, 0.02, -6.5), sq(0, 2, DOORZ), { t: t + 0.3 }); stand('v7', sq(-5.6, 0.02, -4.8), sq(0, 2, DOORZ), { t: t + 0.6 }); } },
    1: { look: 'fday', P: sq(0.7, 3.5, -6.2), L: sq(0.15, 4.85, -12.4), run(t) { SET.marks20('day1'); } },
    2: { look: 'fnight', night: 1, moon: 0.5, P: sq(12, 1.9, -15), L: sq(11, 7.5, -42), run(t) { SET.marks20('night1');
        const g = MAP.WallGaps; const near = g.filter(p => Math.abs(p.x - sq(0, 0, 0).x) < 20);
        near.forEach((p, k) => stand(['v28', 'v30', 'v31', 'v32'][k], p.clone(), p.clone().add(v3(0, 0, 10)), { yaw: PI, face: 'normal', t: t + k, role: 'brick' }));
        const st = SET.stompers20[2]; SET.stomperPose20(st, { p: sq(23, 0, -49), yaw: -0.35, reach: 0.6 });
        stand('dan', sq(10.6, 0.02, -20.5), sq(16, 3, -40), { face: 'brave', t }); } },
    3: { look: 'fday', P: sq(-10, 5.0, 22), L: sq(22, 9.0, -1), run(t) { SET.marks20('day1'); for (const l of SET.lanterns20) l.visible = false;
        const st = SET.stompers20[3]; SET.stomperPose20(st, { p: sq(21, 0.02, 0), yaw: -PI / 2 - 0.25 }); SET.stomperGlow20(0.5);
        stand('dan', sq(11.5, 0.02, 9.5), sq(-10, 2, 22), { face: 'scared', t }); stand('v29', sq(13.1, 0.02, 10.4), sq(-10, 2, 22), { face: 'scared', t: t + 0.5, role: 'brick' });
        stand('dad', sq(10.1, 0.02, 10.6), sq(-10, 2, 22), { face: 'scared', t: t + 0.9 }); stand('mia', sq(11.3, 0.02, 11.6), sq(-10, 2, 22), { face: 'scared', t: t + 1.3 }); } },
    4: { look: 'fday', P: sq(0.4, 3.6, 28), L: sq(0, 4.2, 14), run(t) { SET.marks20('day1'); for (const l of SET.lanterns20) l.visible = false;
        stand('v28', sq(-4.4, 0.02, 15), sq(0, 2, 28), { face: 'proud', t, role: 'brick' });
        stand('v33', sq(-1.5, 0.02, 14), sq(0, 2, 28), { face: 'happy', t: t + 0.5, role: 'stilt', ro: { leg: 7.0 } });
        stand('v34', sq(1.5, 0.02, 15), sq(0, 2, 28), { face: 'happy', t: t + 1, role: 'stretch', ro: { ext: 2.2 }, pose: { armsUp: 1 } });
        stand('v35', sq(4.6, 0.02, 15), sq(0, 2, 28), { face: 'happy', t: t + 1.5, role: 'puff', ro: { float: 0.7 } }); } },
    5: { look: 'fday', P: sq(2.6, 1.55, DOORZ + 4.4), L: sq(-0.2, 2.3, DOORZ), run(t) { SET.marks20('day1');
        stand('v30', sq(0.1, 0.32, DOORZ + 0.1), sq(2.6, 1, DOORZ + 5), { face: 'happy', t, pose: { walk: 1.2 }, role: 'brick' });
        stand('v31', sq(-0.6, 0.02, DOORZ - 2.6), sq(0, 1, 0), { t: t + 1 });
        SET.flash && SET.flash(0.35); E.red.intensity = 22; E.red.distance = 12; E.red.position.copy(sq(0, 2.2, DOORZ + 0.6)); } },
    6: { look: 'fnight', moon: 1, P: sq(8, 52, -168), L: sq(4, SET.ridgeY(4, -283) + 13, -283), run(t) { SET.marks20('hook', { glow: 1.6 }); } },
    7: { look: 'fnight', night: 1, moon: 1, P: sq(5, 2.4, 40), L: sq(0, 26, -10), run(t) { for (const l of SET.lanterns20) l.visible = false;
        const st = SET.stompers20[0]; SET.stomperPose20(st, { p: sq(13, 0.02, -18), yaw: -0.6 }); SET.stomperGlow20(1.0);
        stand('dan', sq(-2, 0.02, -10), sq(5, 3, 40), { face: 'happy', t, scale: 25 });
        stand('v29', sq(3, 0.02, 16), sq(5, 3, 40), { face: 'happy', t, role: 'brick' }); } },
    8: { look: 'fnight', night: 1, moon: 1, P: sq(1.0, 10.5, -1.0), L: sq(0, 4.4, -12.2), run(t) { for (const l of SET.lanterns20) l.visible = false;
        const st = SET.stompers20[1]; SET.stomperPose20(st, { p: sq(9, 0.02, 12), yaw: PI + 0.5, reach: 0.4 }); SET.stomperGlow20(1.0);
        stand('dan', sq(0.6, 0.02, -6), sq(1, 2, 10), { face: 'brave', t, pose: { walk: 2.0, run: 1 } }); } },
    9: { look: 'fnight', night: 0.3, moon: 1, P: sq(3.2, 1.0, -17.5), L: sq(8, 4.5, 26), run(t) {
        stand('dan', sq(2, 0.02, -5), sq(21.5, 2, 6), { face: 'brave', t, pose: { walk: 2.0, run: 1 } }); for (const l of SET.lanterns20) l.visible = false;
        const st = SET.stompers20[1]; SET.stomperPose20(st, { p: sq(21.5, 0.02, 6), yaw: -PI / 2, reach: 0.3 }); SET.stomperGlow20(1.0);
        SET.doorState20({ hot: 1.2, leak: 4, bulge: 0.8 });
        SET.doorLight20(600, sq(13, 6, 29.5)); SET.doorSpot20.decay = 1.3; } },
    12: { look: 'fnight', night: 0.3, moon: 1, P: sq(-22, 26, -16), L: sq(9, 2, 20), run(t) { views[9].run(t); } },
    10: { look: 'fday', P: sq(-60, 95, 80), L: sq(0, 0, -20), run(t) { SET.marks20('day2'); stand('dan', sq(0, 0.02, 0), sq(0, 0, 10), { t }); } },
    11: { look: 'fday', P: sq(-22.5, 4.6, -13.8), L: sq(-31, 0.3, -18.6), run(t) { SET.marks20('day1');
        stand('dan', sq(-24.6, 0.02, -15.6), sq(-31, 0, -18), { face: 'scared', t }); } },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'd', P: v.P.toArray(), L: v.L.toArray(), drift: 0 };
    T.SHOTS[i] = (u, tt) => {
      look(v.look, v.L);
      SET.night20(v.night || 0); if (v.moon && SET.moon20) SET.moon20(v.moon); SET.ridgeNight20(v.look === 'fnight' ? 0.5 : 1);
      SET.doorState20({}); for (const l of SET.lanterns20) l.visible = true;
      SET.doorLight20(0);
      v.run(tt);
      cam();
      if (!LOG[i]) { LOG[i] = 1; const h = k => { const c = CH[k]; if (!c || !c.g.visible) return '-'; const b = new THREE.Box3().setFromObject(c.g); return (b.max.y - b.min.y).toFixed(2) + '@' + (b.min.y - (SET.gy ? SET.gy(c.g.position.x, c.g.position.z) : 0)).toFixed(3); };
        const sb = SET.stompers20.filter(s => s.visible).map(s => { const b = new THREE.Box3().setFromObject(s); return (b.max.y - b.min.y).toFixed(1) + '@' + (b.min.y - sq(0, 0, 0).y - SET.ridgeY(s.position.x - sq(0, 0, 0).x, s.position.z - sq(0, 0, 0).z)).toFixed(2); });
        let mp = '-'; if (E.moon && E.moon.visible) { E.moon.updateMatrixWorld(true); const q = E.moon.getWorldPosition(v3()).project(E.camera); mp = q.x.toFixed(2) + ',' + q.y.toFixed(2); }
        console.warn('VIEW', i, 'moon', mp, 'dan', h('dan'), 'mia', h('mia'), 'v29', h('v29'), 'v33', h('v33'), 'v35', h('v35'), 'stompers', sb.join(' '));
        if (i === '0') { const d = SET.door20; const b = new THREE.Box3().setFromObject(d); console.warn('DOOR box', b.min.toArray().map(x => x.toFixed(2)).join(','), b.max.toArray().map(x => x.toFixed(2)).join(','), 'bonk', MAP.DoorBonk && MAP.DoorBonk.y.toFixed(2), 'carve5', MAP.DoorCarve[5] && MAP.DoorCarve[5].toArray().map(x => x.toFixed(2)).join(','));
          for (const n of SET.houses20.slice(0, 3)) { const hb = new THREE.Box3().setFromObject(n); console.warn('HOUSE', n.name, (hb.max.y - hb.min.y).toFixed(2), 'x', (hb.max.x - hb.min.x).toFixed(1), 'z', (hb.max.z - hb.min.z).toFixed(1)); }
          const c = CH.v29; const J = []; c.g.traverse(n => { if (/_joint$/.test(n.name)) J.push(n.name.replace(/^.*?_(\w+_joint)$/, '$1') + '<' + (n.parent ? n.parent.name.slice(-14) : '')); }); console.warn('JOINTS', J.join(' | ')); } }
    };
    T.SUB[i] = [SB];
  }
}
