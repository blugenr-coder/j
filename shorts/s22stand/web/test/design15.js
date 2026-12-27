// s15 DESIGN PROOF (docs/STAGING.md "Design proof"): fixed lenses on the m15 prototypes (land + road, wheeled houses, runners,
// the red cloud, the murk, the red snow), replacing lines 0..N with test shots. The story sets are NOT touched: this module
// hides the setup stub and builds the m15 pieces itself (the sets part calls the same builders from sets.js later).
// Run: TEST=design15 STILLS=<dir> SHOTS=0,1,2,3 FRAC=0.5 node src/render.js stills 540 960
import * as MO from '../story/m15/motion15.js';
import { buildLand } from '../story/m15/road15.js';
import { buildCloud, buildMurk, buildSnow } from '../story/m15/cloud15.js';
import { buildConvoy } from '../story/m15/convoy15.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const OWN = ['t15_wagon', 't15_wagon_dad', 't15_wheel', 't15_ladder'];
const LOADED = {};
await Promise.all(OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(`../assets/${n}.glb`); } catch (e) { console.warn('design15: no ' + n); } }));

export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, world, scene, camera } = E;
  Object.assign(E.G, LOADED);
  const chars = new Set(Object.values(CH).map(c => c.g));
  for (const c of world.children) if (!chars.has(c)) c.visible = false;   // the setup stub (house, tree, lantern, red wall) + the unused kit
  const ST = {};
  const MOT = MO.makeMotion(E.TIMING), K = MOT.K;
  buildLand(E, ST);
  const CL = buildCloud(E, ST), MU = buildMurk(E, ST), SN = buildSnow(E, ST);
  const CV = buildConvoy(E, ST, MOT);
  // skies: dusty (the cloud's light everywhere) and clear blue (the end)
  E.SKIES.dust15 = E.paintSky({ seed: 71, sunAt: v3(28, 34, -40), below: '#c89478', haze: 'rgba(236,170,128,0.9)',
    grad: [[0, '#9c7a78'], [0.45, '#c89a88'], [0.8, '#e6b49a'], [0.93, '#f2c4a4'], [1, '#f4c8a6']],
    glow: [[600, 'rgba(255,196,150,0.45)'], [180, 'rgba(255,226,190,0.6)'], [40, 'rgba(255,246,228,0.95)']],
    clouds: { n: 18, shade: 'rgba(170,120,110,0.6)', body: 'rgba(240,200,180,0.55)', rim: 'rgba(255,220,190,0.6)' },
    hills: [['rgba(150,120,110,0.0)', 1, 64, 1]] });
  E.SKIES.blue15 = E.paintSky({ seed: 73, sunAt: v3(28, 34, -40), below: '#cfe0e8', haze: 'rgba(220,236,246,0.85)',
    grad: [[0, '#2a64c4'], [0.5, '#4a8edc'], [0.82, '#7cb4ea'], [0.94, '#b4d6f0'], [1, '#d6e8f4']],
    glow: [[520, 'rgba(255,240,210,0.35)'], [140, 'rgba(255,248,230,0.6)'], [36, 'rgba(255,255,250,1)']],
    clouds: { n: 26, shade: 'rgba(160,176,200,0.9)', body: 'rgba(255,255,255,0.97)', rim: 'rgba(255,246,226,1)' },
    hills: [['rgba(150,150,150,0.0)', 1, 64, 1]] });
  E.SKIES.murk15 = E.paintSky({ seed: 75, below: '#6a2418', haze: 'rgba(150,56,40,1)', grad: [[0, '#a2483a'], [0.6, '#8e3628'], [1, '#7e2e22']], hills: [['rgba(0,0,0,0)', 1, 64, 1]] });
  E.LOOKS.d15day = { ...E.LOOKS.rday, sky: 'dust15', fog: [0xd8a68a, 60, 520], sun: [0xffdcc0, 2.9, v3(0.35, 0.7, -1)], hemi: [0xf4d4c4, 0x8a6a58, 1.05], exp: 1.0 };
  E.LOOKS.d15cloud = { ...E.LOOKS.rcloud, sky: 'murk15', fog: [0x7c2a20, 3, 40], sun: [0xff8a68, 1.4, v3(0.1, 1, -0.3)], hemi: [0xff9a80, 0x5a2018, 1.25], exp: 1.15,
    env: [0xd08070, 0x9a4436, 0x3a1612, 0.7] };
  E.LOOKS.d15blue = { ...E.LOOKS.rblue, sky: 'blue15', fog: [0xd6e2ea, 90, 600], sun: [0xfff4e4, 2.9, v3(0.35, 0.7, -1)] };
  // the sky dome follows the lens (the engine's sky sphere sits at the origin; this road runs 800 u from it)
  const sky = scene.children.find(n => n.isMesh && n.geometry && n.geometry.type === 'SphereGeometry' && n.material && n.material.side === THREE.BackSide);
  const prev = scene.onBeforeRender; scene.onBeforeRender = (...a) => { if (prev) prev(...a); if (sky) { sky.position.copy(camera.position); sky.updateMatrixWorld(true); } };
  SET.desatWorld();

  const R = (s, x = 0, y = 0) => { const r = MO.roadAt(s, x); return v3(r.x, r.y + y, r.z); };
  // lens helper: P / L given in road coords [s offset from sTown, x, height above ground]
  const SB = {}, LOG = {};
  const views = {
    // (a) one wheeled house + pushers + runners, scale (low 3/4 front of A2, the town coming at the lens)
    0: { look: 'd15day', t: 30, P: [-24.5, -14.0, 3.4], L: [-15.5, -3.0, 3.0], fill: 0.55 },
    // (b) the red cloud behind the running town in daylight: high wide from ahead of the town, looking back down the road
    1: { look: 'd15day', t: 6, P: [22, -14, 7.0], L: [-30, 4, 26], fill: 0.5 },
    // (c) inside the cloud: Daniel + the dark shape (Grandpa stand-in) in the murk, line 23's time
    2: { look: 'd15cloud', t: 75.5, inside: true, fill: 0.6 },
    // (d) the end: blue sky, red snow falling on the stopped town (line 36 "red snow")
    3: { look: 'd15blue', t: 117.6, P: [-34, 13, 3.2], L: [-14, -3, 3.5], fill: 0.5, snow: 1 },
    // (e) extra: the hook lens (low, at the road, the town running at the lens with the cloud towering behind)
    4: { look: 'd15day', t: 2.5, P: [9.5, 5.5, 1.5], L: [-14, 0.5, 7.5], fill: 0.5, dan: [1.5, 5.0] },
    // (f) the push bar close: A2's two pushers, hands on the grips, the run cycle on the slope (side, waist height)
    5: { look: 'd15day', t: 30, bar: 'A2', fill: 0.6 },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, tt) => {
      const t = v.t + u * 0.6;
      const sT = MOT.sTown(t);
      let P, L;
      if (v.inside) { const sc = MOT.sCloud(t), sd = sc - 6; P = R(sd + 5.4, 3.4, 1.4); L = R(sd - 4.0, 0.9, 1.2); }
      else if (v.bar) { CV.update(t, {}); const h = CV.houses.find(q => q.id === v.bar), F = h.F;
        L = F.pos.clone().addScaledVector(F.Z, -(MO.HOUSE.L / 2 + MO.HOUSE.bar + 0.4)).addScaledVector(F.Y, 1.6);
        P = L.clone().addScaledVector(F.X, 6.0).addScaledVector(F.Z, -3.6); P.y = Math.max(P.y, MO.ground(P.x, P.z) + 2.0); L.y -= 0.3;
        const pu = CV.pushers.filter(q => q.h === h).map(q => q.id + ' ' + CH[q.id].g.position.toArray().map(x => x.toFixed(1)).join(','));
        if (!LOG.bar) { LOG.bar = 1; console.warn('BAR', L.toArray().map(x => x.toFixed(1)).join(','), pu.join(' | ')); } }
      else { P = R(sT + v.P[0], v.P[1], v.P[2]); L = R(sT + v.L[0], v.L[1], v.L[2]); }
      look(v.look, L);
      E.CUR.fill = v.fill ?? 0.6;
      CV.update(t, { hideCrowd: !!v.inside, cam: P });
      CL.update(t, MOT.sCloud(t), { cam: { position: P }, hide: !!v.inside, sink: MOT.sinkK(t), sun: E.LOOKS[v.look].sun[2] });
      if (v.dan) { const a = R(sT + v.dan[0], v.dan[1], 0); const r = MO.roadAt(sT + v.dan[0], v.dan[1]);
        S('dan', a, r.ry + PI, { t, walk: 0, dist: sT + v.dan[0], run: true, amp: 1, face: 'scared', calm: true, headY: 0.9 });
        const m = R(sT + v.dan[0] - 1.6, v.dan[1] + 1.5, 0); S('mia', m, r.ry + PI, { t: t + 0.3, walk: 0, dist: sT + v.dan[0] + 0.7, run: true, amp: 1, face: 'scared', calm: true }); }
      if (v.inside) {   // Daniel walking with the cloud, the shape limping out of the red ahead of him
        const sc = MOT.sCloud(t), sd = sc - 6;
        const a = R(sd, -0.8, 0), b = R(sd - 1.0, -0.8, 0); S('dan', a, Math.atan2(b.x - a.x, b.z - a.z) + PI, { t, face: 'scared', calm: true });
        const g = R(sd - 8.5, 1.8, 0), g2 = R(sd - 7.5, 1.8, 0);
        E.walk('dad', g, g2, 0.5, t, { speed: 3 }); SET.silhouette('dad', 1);
        if (u > 0.45 && !LOG['d' + i]) { LOG['d' + i] = 1; camera.updateMatrixWorld(true); const pr = CH.dad.g.position.clone().add(v3(0, 1.5, 0)).project(camera); console.warn('SHAPE', 'scr', ((pr.x + 1) * 270).toFixed(0), ((1 - pr.y) * 480).toFixed(0), pr.z.toFixed(3), CH.dad.g.visible, CH.dad.g.position.toArray().map(x => x.toFixed(1)).join(','), 'dan', CH.dan.g.position.toArray().map(x => x.toFixed(1)).join(','), 'P', P.toArray().map(x => x.toFixed(1)).join(',')); }
      }
      SB[i].P = P.toArray(); SB[i].L = L.toArray();
      cam();
      const th = MU.update(t, camera, !!v.inside); if (th) SET.flash(th * 0.6);
      if (!LOG[i]) { LOG[i] = 1; camera.updateMatrixWorld(true); const rc = new THREE.Raycaster();
        for (const [px, py] of v.probe || []) { rc.setFromCamera(new THREE.Vector2(px / 540 * 2 - 1, -(py / 960 * 2 - 1)), camera);
          const hit = rc.intersectObjects(world.children, true).find(h => h.object.visible); if (!hit) { console.warn('PROBE', i, px, py, 'none'); continue; }
          let n = hit.object, path = []; while (n && n !== world) { path.push(n.name || n.type); n = n.parent; } console.warn('PROBE', i, px, py, hit.distance.toFixed(1), path.join(' < ')); }
        console.warn('HOUSES', i, CV.houses.map(h => { const b = new THREE.Box3().setFromObject(h.g); return h.id + ' q ' + h.g.quaternion.toArray().map(x => x.toFixed(2)).join(',') + ' box ' + b.min.toArray().map(x => x.toFixed(1)).join(',') + ' / ' + b.max.toArray().map(x => x.toFixed(1)).join(',') + ' n ' + h.g.children.length; }).join(' | '), 'cam', camera.position.toArray().map(x => x.toFixed(1)).join(',')); }
      SN.update(t, camera, v.snow ? MOT.snowK(t) + 0.5 : 0);
      if (ST.landU) ST.landU.uRed.value = v.snow ? 0.35 : 0;
    };
    SB[i] = { tag: 'd', P: [0, 0, 0], L: [0, 0, -1], drift: 0 }; T.SUB[i] = [SB[i]];
  }
}
