// s20 WORLD PROOF (web/story/m20/world20.js): builds square20 + world20 (+ roles20 for the Brick kids in the wall) and replaces
// lines 0..N with fixed test lenses (sets.js untouched). Run:
//   TEST=world20 STILLS=<dir> SHOTS=0,1,...,15 FRAC=0.5 node src/render.js stills 540 960
//    0 the square by day looking N: the Door, bunting, the fountain jets, the ridge with its crags + 3 Stompers on the crest
//    1 the fountain close by day: the curtains, the top jet, ripples + a splash (line 17's)
//    2 NIGHT 1 (HALF moon + halo): the wall, a Brick kid in a gap, sandbags, the lamps; the Door behind with a popped nail on the cobbles
//    3 DAY 2: the Door bulging, light in the gaps (line 19-20)
//    4 NIGHT 2 (THREE-QUARTER): the Door spitting three nails (mid-flight, one stuck in a lamp post), the leak pulsing (line 22)
//    5 NIGHT 3 (FULL): the Door WHITE-HOT (rays, the blazing opening) behind Daniel (line 28)
//    6 NIGHT 3: the Door EXPLODED (planks mid-flight) + the light column bending to Daniel (line 31)
//    7 NIGHT 3: the planks landed + the GiantTrace climbing out of the carving (line 35)
//    8 the flattened house + the WELCOME mat (line 1)
//    9 Daniel's bedroom: the standing mirror (a real Reflector) with Daniel + Mom in front of it (line 9)
//   10 the birthday (line 10): the banners on the Door path lamps, the hay cart, bunting
//   11 NIGHT 3 shattered wall (line 25 on): rubble + footing stubs, debris + dust mid-burst, the hay cart
//   12 MORNING (fsun): the wall cleared, the NEW door x 2 with a nail popping, the pale full moon (line 36-37)
//   13 the hook cut: the night ridge with the crags + three Stompers + the FULL moon (line 0)
//   14 dust + debris + gravel helpers by day (a Stomper footstep ring + chunks)
//   15 the morning looking N at the wall line (giant Daniel's seat) with the pale moon (line 36)
import { world20 } from '../story/m20/world20.js';
import { roles20 } from '../story/m20/roles20.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH } = E;
  world20(E, {}); roles20(E);
  const sq = SET.sq, MAP = SET.MAP, LOG = {};
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;
  const stand = (id, p, P, o = {}) => { if (!CH[id]) return; S(id, p, o.yaw ?? face(p, P), { t: o.t || 0, face: o.face || 'normal', calm: true, ...(o.pose || {}) });
    if (SET.role20) SET.role20(id, o.role || null, o.ro || {});
    if (o.scale) CH[id].g.scale.setScalar(o.scale);
    if (SET.groundFeet && !o.noGround) SET.groundFeet(id); };
  const DZ = -12;
  const views = {
    0: { look: 'fday', P: sq(4.0, 2.4, 9.0), L: sq(-0.5, 5.5, -14), run(t) { SET.marks20('day1'); stand('dan', sq(2.2, 0.02, 1.0), sq(0, 2, DZ), { t }); } },
    1: { look: 'fday', P: sq(5.6, 2.6, 13.8), L: sq(0, 2.0, 7), run(t) { SET.marks20('day1'); SET.splash20(sq(-1.6, 0.6, 9.6), 0.32, 1); } },
    2: { look: 'fnight', night: 1, moon: 0.5, P: sq(5.2, 1.7, -3.6), L: sq(0.4, 2.2, -12), run(t) { SET.marks20('night1');
        const gp = MAP.WallGaps.find(p => Math.abs(p.x - sq(3, 0, 0).x) < 1); if (gp) stand('v28', gp.clone(), gp.clone().add(v3(0, 0, 10)), { yaw: PI, t, role: 'brick' });
        stand('mayor', sq(1.6, 0.02, -8.4), sq(9, 2, -3), { t }) ;
        SET.doorRig20(t, { pops: [{ k: 7, t0: t - 2, to: sq(1.2, 0.02, -8.9) }], creak: 0.3 }); } },
    3: { look: 'fday', P: sq(3.2, 1.7, -5.8), L: sq(-0.3, 2.4, DZ), run(t) { SET.marks20('day2'); SET.doorRig20(t, { bulge: 1, leak: 0.9, gone: [7] });
        stand('dan', sq(1.6, 0.02, -8.5), sq(0, 2, DZ), { t }); } },
    4: { look: 'fnight', night: 1, moon: 0.75, P: sq(3.4, 2.2, -7.0), L: sq(-0.4, 2.5, DZ), run(t) { SET.marks20('night2');
        const lp = sq(6, 2.1, -12.5);
        SET.doorRig20(t, { bulge: 1, leak: 2.2 + 1.4 * Math.sin(t * 7), gone: [7], pops: [{ k: 2, t0: t - 0.12, to: sq(-5, 1.0, -2), stick: true, dur: 0.3 }, { k: 11, t0: t - 0.5, to: lp.clone().add(v3(-0.09, 0, 0)), stick: true, dur: 0.25 }, { k: 16, t0: t - 0.08, to: sq(4, 1.5, 0), stick: true, dur: 0.3 }] }); } },
    5: { look: 'fnight', night: 0.6, moon: 1, P: sq(3.0, 1.4, -1.5), L: sq(-0.2, 2.6, DZ), run(t) { SET.marks20('night3');
        SET.doorRig20(t, { bulge: 0.9, leak: 4, hot: 1.2, rays: 1, gone: [2, 7, 11, 16] });
        stand('dan', sq(1.2, 0.02, -6.5), sq(3, 1, 4), { t, pose: { walk: 2.0, run: 1 } }); } },
    6: { look: 'fnight', night: 0.6, moon: 1, P: sq(11, 2.4, -1), L: sq(0, 2.8, -9), run(t) { SET.marks20('night3');
        SET.doorRig20(t, { explode: t - 0.38, hot: 1.2, gone: [2, 7, 11, 16] });
        stand('dan', sq(3.5, 0.02, -2.5), sq(0, 2, DZ), { t });
        SET.column20(1, MAP.DoorLight, sq(3.5, 1.45, -2.5), t, { bend: 1.5 });
        SET.dust20(sq(0, 0.3, -11), 0.38, { n: 18, r: 4, size: 2.4, rise: 1.6, life: 2.4, layer: 'wood', seed: 4 }); } },
    7: { look: 'fnight', night: 0.6, moon: 1, P: sq(2.4, 2.2, -2.4), L: sq(0.6, 5.0, DZ), run(t) { SET.marks20('night3'); SET.wall20('shattered');
        SET.doorRig20(t, { explode: t - 5, trace: 0.62 }); } },
    8: { look: 'fday', P: sq(-20.6, 3.4, -11.6), L: sq(-28.4, 0.3, -16.4), run(t) { SET.marks20('day1'); } },
    9: { look: 'froom', P: null, L: null, run(t) { const Mr = MAP.Mirror20; if (!Mr) return;
        stand('dan', Mr.dan, Mr.p, { t, face: 'normal' }); stand('mom', Mr.mom, Mr.p, { t: t + 0.4, face: 'happy' }); } },
    10: { look: 'fday', P: sq(-9, 3.0, 9), L: sq(-2, 3.2, -8), run(t) { SET.marks20('day1'); SET.banners20On = true;
        stand('mia', sq(-4.5, 0.02, -2), sq(-9, 2, 9), { t, face: 'happy' }); } },
    11: { look: 'fnight', night: 0.8, moon: 1, P: sq(-2, 3.2, -10), L: sq(-10, 1.5, -27), run(t) { SET.marks20('night3'); SET.wall20('shattered');
        SET.debris20(sq(-8, 1.6, -29), 0.55, { n: 24, kinds: ['ChStone', 'ChBrick', 'ChCoping'], speed: 7, up: 5, dir: v3(0.1, 0, 1), seed: 9 });
        SET.dust20(sq(-8, 0.2, -28.5), 0.55, { n: 22, r: 5, size: 3, rise: 2, life: 2.6, seed: 5 }); } },
    12: { look: 'fsun', P: sq(4.5, 2.0, 10), L: sq(0, 6.0, DZ), run(t) { SET.marks20('morning'); SET.morning20(true); if (SET.moon20) SET.moon20(1, { day: true });
        SET.newDoorRig20(t, { creak: 0.5, pops: [{ k: 7, t0: t - 0.35, to: sq(2.2, 0.02, -6.5), h: 1.2 }] });
        stand('mia', sq(0.6, 0.02, -7.4), sq(4.5, 2, 10), { t, face: 'happy' }); } },
    13: { look: 'fnight', moon: 1, P: sq(10, 60, -150), L: sq(4, SET.ridgeY(4, -283) + 16, -283), run(t) { SET.marks20('hook', { glow: 1.6 }); } },
    14: { look: 'fday', P: sq(17, 2.4, 11), L: sq(6, 1.5, -1), run(t) { SET.marks20('day1');
        SET.dust20(sq(6, 0.02, -1), 0.45, { n: 20, r: 5.5, size: 2.6, rise: 0.9, life: 2.2, ring: true, seed: 2 });
        SET.debris20(sq(6, 0.3, -1), 0.5, { n: 16, kinds: ['ChCobble', 'ChRock'], speed: 5, up: 4, seed: 3 });
        SET.gravel20(sq(11.5, 1.4, 4), 0.25, { seed: 11 }); stand('dan', sq(12, 0.02, 4.5), sq(6, 1, -1), { t, face: 'scared' }); } },
    16: { look: 'fsun', P: sq(2.0, 1.9, -3.0), L: sq(0, 1.8, -8.5), run(t) { SET.marks20('morning'); SET.morning20(true); stand('dan', sq(0, 0.02, -7.0), sq(2, 2, -3), { t, face: 'happy' }); stand('mia', sq(1.2, 0.02, -6.4), sq(2, 2, -3), { t, face: 'happy' }); } },
    // 18: the CLIP lens (62.5 .. 66.4): the whole door arc in 3.9 s: nail pop, bulge + leak rising, three nails fire, white-hot,
    // the burst (planks fly + land, wood dust), the column; the fountain + bunting run behind
    18: { look: 'fnight', night: 0.6, moon: 1, P: sq(6.5, 2.2, -2.0), L: sq(0, 2.6, DZ), run(t) { SET.marks20('night3'); const u = t;
        const sm = (a, b) => Math.min(1, Math.max(0, (u - a) / (b - a)));
        SET.doorRig20(t, { pops: [{ k: 7, t0: 0.2, to: sq(1.4, 0.02, -9.2) }, { k: 2, t0: 1.5, to: sq(-3, 0.02, -7) }, { k: 11, t0: 1.65, to: sq(3.5, 0.02, -6.8) },
            { k: 16, t0: 1.8, to: sq(6, 2.1, -12.5), stick: true }],
          bulge: sm(0.4, 1.6), leak: 4 * sm(0.8, 2.6), creak: sm(0.5, 2.4) * 0.8, hot: 1.2 * sm(2.0, 2.8), rays: sm(2.2, 2.8), explode: 2.9 });
        if (u > 2.9) { SET.dust20(sq(0, 0.6, DZ + 0.8), t - 2.9, { layer: 'wood', n: 16, r: 3 }); SET.column20(1, MAP.DoorLight, sq(3.0, 1.45, -4.5), t, { bend: 1.5 }); }
        stand('dan', sq(3.0, 0.02, -4.5), sq(0, 2, DZ), { t, face: u > 2.8 ? 'scared' : 'normal' }); } },
    17: { look: 'froom', P: null, L: null, wide: 1, run(t) { views[9].run(t); } },
    15: { look: 'fsun', P: sq(3, 3.0, 2), L: sq(-2, 14, -40), run(t) { SET.marks20('morning'); SET.morning20(true); if (SET.moon20) SET.moon20(1, { day: true }); } },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'w', P: (v.P || v3()).toArray(), L: (v.L || v3()).toArray(), drift: v.drift || 0 };
    T.SHOTS[i] = (u, tt) => {
      SET.world20Reset(tt);
      look(v.look, v.L || MAP.Bedroom20);
      SET.night20(v.night || 0); if (v.moon && SET.moon20) SET.moon20(v.moon); SET.ridgeNight20(v.look === 'fnight' ? 0.5 : 1);
      SET.doorLight20(0);
      v.run(tt);
      if (v.P) cam(); else { const Mr = MAP.Mirror20, c = E.camera, f = MAP.BedroomFloor20;
        if (v.wide) { c.position.set(Mr.p.x + 7.6, f + 2.3, Mr.p.z + 3.2); c.lookAt(Mr.p.x + 0.6, f + 1.2, Mr.p.z - 0.6); }
        else { c.position.set(Mr.p.x + 0.9, f + 1.75, Mr.p.z + 2.7); c.lookAt(Mr.p.x + 1.1, f + 1.35, Mr.p.z - 0.3); }
        c.fov = 85; c.updateProjectionMatrix(); E.CUR.camDone = true; }
      SET.world20After(tt);
      if (!LOG[i]) { LOG[i] = 1; const h = k => { const c = CH[k]; if (!c || !c.g.visible) return '-'; const b = new THREE.Box3().setFromObject(c.g); return (b.max.y - b.min.y).toFixed(2) + '@' + (b.min.y - (SET.gy ? SET.gy(c.g.position.x, c.g.position.z) : 0)).toFixed(3); };
        console.warn('VIEW', i, 'dan', h('dan'), 'mom', h('mom'), 'mia', h('mia'), 'v28', h('v28'), 'mayor', h('mayor'), 'cam', E.camera.position.toArray().map(x => x.toFixed(1)).join(','));
        if (i === '9' && MAP.Mirror20) console.warn('MIRROR', MAP.Mirror20.p.toArray().map(x => x.toFixed(2)).join(','), 'floor', MAP.BedroomFloor20); }
    };
    T.SUB[i] = [SB];
  }
}
