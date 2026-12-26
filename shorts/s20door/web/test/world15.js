// s15 WORLD part set sheet (web/test/world15.js): world15 (land + farm dressing + the six wheeled houses + the bread cart + the
// rock + the settled village) with the convoy crowd and the cloud for scale. Fixed lenses per shot index (not the story's).
// TEST=world15 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
// clip: TEST=world15 T0=<line start> T1=.. node src/render_range.js video 360 640 24  (shot 20 = a tracking lens over lines 0-3)
import * as MO from '../story/m15/motion15.js';
import { buildWorld15 } from '../story/m15/world15.js';
import { buildCloud } from '../story/m15/cloud15.js';
import { buildConvoy } from '../story/m15/convoy15.js';

export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, world, scene, camera } = E;
  const chars = new Set(Object.values(CH).map(c => c.g));
  for (const c of world.children) if (!chars.has(c)) c.visible = false;
  const ST = {}, MOT = MO.makeMotion(E.TIMING), K = MOT.K;
  const W = buildWorld15(E, ST, MOT);
  const CL = buildCloud(E, ST);
  const CV = buildConvoy(E, ST, MOT);
  E.SKIES.dust15 = E.paintSky({ seed: 71, sunAt: v3(28, 34, -40), below: '#c89478', haze: 'rgba(236,170,128,0.9)',
    grad: [[0, '#9c7a78'], [0.45, '#c89a88'], [0.8, '#e6b49a'], [0.93, '#f2c4a4'], [1, '#f4c8a6']],
    glow: [[600, 'rgba(255,196,150,0.45)'], [180, 'rgba(255,226,190,0.6)'], [40, 'rgba(255,246,228,0.95)']],
    clouds: { n: 18, shade: 'rgba(170,120,110,0.6)', body: 'rgba(240,200,180,0.55)', rim: 'rgba(255,220,190,0.6)' }, hills: [['rgba(150,120,110,0.0)', 1, 64, 1]] });
  E.SKIES.blue15 = E.paintSky({ seed: 73, sunAt: v3(28, 34, -40), below: '#cfe0e8', haze: 'rgba(220,236,246,0.85)',
    grad: [[0, '#2a64c4'], [0.5, '#4a8edc'], [0.82, '#7cb4ea'], [0.94, '#b4d6f0'], [1, '#d6e8f4']],
    glow: [[520, 'rgba(255,240,210,0.35)'], [140, 'rgba(255,248,230,0.6)'], [36, 'rgba(255,255,250,1)']],
    clouds: { n: 26, shade: 'rgba(160,176,200,0.9)', body: 'rgba(255,255,255,0.97)', rim: 'rgba(255,246,226,1)' }, hills: [['rgba(150,150,150,0.0)', 1, 64, 1]] });
  E.LOOKS.d15day = { ...E.LOOKS.rday, sky: 'dust15', fog: [0xd8a68a, 60, 520], sun: [0xffdcc0, 2.9, v3(0.35, 0.7, -1)], hemi: [0xf4d4c4, 0x8a6a58, 1.05], exp: 1.0 };
  E.LOOKS.d15blue = { ...E.LOOKS.rblue, sky: 'blue15', fog: [0xd6e2ea, 90, 600], sun: [0xfff4e4, 2.9, v3(0.35, 0.7, -1)] };
  const sky = scene.children.find(n => n.isMesh && n.geometry && n.geometry.type === 'SphereGeometry' && n.material && n.material.side === THREE.BackSide);
  const prev = scene.onBeforeRender; scene.onBeforeRender = (...a) => { if (prev) prev(...a); if (sky) { sky.position.copy(camera.position); sky.updateMatrixWorld(true); } };
  SET.desatWorld();
  // lens in the house frame of a house (id): P / L = [lx, ly, lz] local (deck top = 1.45); or in road coords [o from sTown, x, h]
  const R = (s, x = 0, y = 0) => { const r = MO.roadAt(s, x); return v3(r.x, r.y + y, r.z); };
  const HF = (id, p) => { const h = W.houses.find(q => q.id === id); h.g.updateMatrixWorld(true); return h.g.localToWorld(v3(...p)); };
  const LOG = {};
  const views = {
    0: { look: 'd15day', t: 2.5, P: [9.5, 6.5, 1.6], L: [-14, -1.0, 6.0], cloud: 1, why: 'hook: the town at the lens, houses, cloud' },
    1: { look: 'd15day', t: 30, P: [-14.5, -15.5, 3.2], L: [-16, -3.5, 3.4], why: 'lane A side: A2 / A3 laundry, ladders, wheels' },
    2: { look: 'd15day', t: 30, P: [-2.5, 13.8, 2.0], L: [-6, 4.4, 2.6], why: 'lane B side: B1 / B2 wheels, undercarriage, pans' },
    3: { look: 'd15day', t: 100, house: ['A3', [5.5, 9.5, -9.5], [0, 6.0, 2.0]], why: 'the roof run: A3 ridge board, ladder, A2 beyond' },
    4: { look: 'd15day', t: 30, P: [6.5, 0.35, 1.5], L: [-2, 0.35, 1.2], why: 'between the lanes: A1 / B1 inner wheels side by side' },
    5: { look: 'd15day', t: 52.2, P: [-14, 26, 6.5], L: [-14, 0, 3.0], cloud: 1, why: 'the steepest hill from the side, houses tilted' },
    6: { look: 'd15day', t: 52.2, rock: 1, why: 'the rock on the road' },
    7: { look: 'd15day', t: 13.5, road: [[86, -1.5, 2.4], [86, 15, 1.6]], why: 'farmstead 1 from the road' },
    8: { look: 'd15blue', t: 138, settled: 1, road: [[372, -2.0, 7.5], [396, 0, 2.2]], why: 'line 41: the settled village' },
    9: { look: 'd15blue', t: 138, settled: 1, road: [[386, 3.0, 2.1], [380, -13, 2.6]], why: 'a house set down on its footing' },
    10: { look: 'rnight', t: 33, P: [-27.5, 9.0, 2.4], L: [-32, 4.4, 1.6], cloud: 1, night: 1, why: 'night: the bread cart, lantern' },
    11: { look: 'd15blue', t: 118, P: [-40, -0.5, 4.5], L: [-14, 0, 4.0], why: 'the stopped town under the blue sky' },
    12: { look: 'd15day', t: 30, house: ['A2', [0.0, 8.5, -6.8], [0, 5.5, 1.5]], why: 'A2 roof from behind: board, ladder' },
    13: { look: 'd15day', t: 30, house: ['A3', [-0.5, 2.6, 6.5], [-0.8, 2.4, 2.0]], why: 'A3 porch: rocker, lamp, firewood' },
    14: { look: 'd15day', t: 100, house: ['A3', [3.0, 9.6, -2.5], [0, 7.2, 1.5]], why: 'A3 ridge board close (the roof run)' },
    15: { look: 'd15day', t: 30, house: ['B1', [-6.5, 1.3, 2.0], [-3.6, 1.2, 0.0]], why: 'B1 wheel + undercarriage at ground contact' },
    16: { look: 'd15blue', t: 138, settled: 1, road: [[400, 1.0, 1.7], [403, -16.5, 1.5]], why: 'settled: leaning wheels on A3' },
    17: { look: 'd15day', t: 30, house: ['B3', [4.2, 3.0, 6.4], [0.2, 2.6, 3.6]], why: 'the bakery front' },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'w', P: [0, 0, 0], L: [0, 0, -1], drift: 0 };
    T.SHOTS[i] = (u, tt) => {
      const t = v.t + u * 0.6, sT = MOT.sTown(t);
      W.update(t, { settled: !!v.settled });
      let P, L;
      if (v.house) { CV.update(t, {}); P = HF(v.house[0], v.house[1]); L = HF(v.house[0], v.house[2]); }
      else if (v.rock) { L = R(W.rock.s, W.rock.x, 0.25); P = R(W.rock.s + 2.4, W.rock.x - 1.6, 1.0); }
      else if (v.road) { L = R(MO.sOfU(v.road[1][0]), v.road[1][1], v.road[1][2]); P = R(MO.sOfU(v.road[0][0]), v.road[0][1], v.road[0][2]); }
      else { P = R(sT + v.P[0], v.P[1], v.P[2]); L = R(sT + v.L[0], v.L[1], v.L[2]); }
      P.y = Math.max(P.y, MO.ground(P.x, P.z) + 1.2);
      look(v.look, L); E.CUR.fill = 0.6;
      if (v.settled) CV.update(t, { hideCrowd: true, settled: 1 }); else CV.update(t, { cam: P });
      CL.group ? (CL.group.visible = !!v.cloud) : 0;
      CL.update(t, MOT.sCloud(t), { cam: { position: P }, hide: !v.cloud, sink: MOT.sinkK(t), sun: E.LOOKS[v.look].sun[2], night: v.night ? 1 : 0 });
      for (const id of ['dan', 'mia', 'mom', 'dad']) if (CH[id] && (v.settled || id !== 'dad')) CH[id].g.visible = false;
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      if (!LOG[i]) { LOG[i] = 1; console.warn('W15 shot', i, v.why, 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(',')); }
    };
    T.SUB[i] = [SB];
  }
  // shot 20+: the tracking clip lens (lines 0..3 times): a low lens running ahead of the town, drifting across it
  for (let i = 18; i < 42; i++) {
    const SB = { tag: 'w', P: [0, 0, 0], L: [0, 0, -1], drift: 0 };
    T.SHOTS[i] = (u, tt) => { const t = E.CUR.T - E.TIMING.timing[18].start + 2, sT = MOT.sTown(t); W.update(t, {});
      const k = (t % 8) / 8, P = R(sT + 10 - 26 * k, 13.5 - 3 * Math.sin(k * PI), 3.2 + 1.5 * k), L = R(sT - 6 - 20 * k, 0, 2.6);
      P.y = Math.max(P.y, MO.ground(P.x, P.z) + 1.2); look('d15day', L); E.CUR.fill = 0.6; CV.update(t, { cam: P });
      CL.update(t, MOT.sCloud(t), { cam: { position: P }, hide: false, sink: 0, sun: E.LOOKS.d15day.sun[2] });
      for (const id of ['dan', 'mia', 'mom']) if (CH[id]) CH[id].g.visible = false;
      SB.P = P.toArray(); SB.L = L.toArray(); cam(); };
    T.SUB[i] = [SB];
  }
}
