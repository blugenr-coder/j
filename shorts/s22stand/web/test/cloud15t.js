// s15 CLOUD PART turnaround (web/story/m15/cloud15.js): fixed lenses on the red cloud, its edge with the dark shape, the inside
// murk + thunder, the sinking, red snow + the sky turning blue, the cloud at night (baker's lantern), the foot / wheel dust.
// The world is built the way design15.js does (hides the setup stub). Run:
//   TEST=cloud15t STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
import * as MO from '../story/m15/motion15.js';
import { buildLand } from '../story/m15/road15.js';
import { buildCloud, buildMurk, buildSnow, buildPuffs, puffEmitters, makeShape, skyTurn, skyTurnReset, skyK } from '../story/m15/cloud15.js';
import { buildConvoy } from '../story/m15/convoy15.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const OWN = ['t15_wagon', 't15_wagon_dad', 't15_wheel', 't15_ladder'];
const LOADED = {};
await Promise.all(OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(`../assets/${n}.glb`); } catch (e) { console.warn('cloud15t: no ' + n); } }));

export default function (E, T, OPT = {}) {
  const { THREE, v3, PI, look, cam, S, SET, CH, world, scene, camera } = E;
  Object.assign(E.G, LOADED);
  const chars = new Set(Object.values(CH).map(c => c.g));
  for (const c of world.children) if (!chars.has(c)) c.visible = false;
  const ST = {};
  const MOT = MO.makeMotion(E.TIMING), K = MOT.K;
  buildLand(E, ST);
  const CL = buildCloud(E, ST), MU = buildMurk(E, ST), SN = buildSnow(E, ST), PU = buildPuffs(E, ST), SH = makeShape(E);
  const CV = buildConvoy(E, ST, MOT);
  const EM = puffEmitters(CV, MOT);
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
  const sky = scene.children.find(n => n.isMesh && n.geometry && n.geometry.type === 'SphereGeometry' && n.material && n.material.side === THREE.BackSide);
  const prev = scene.onBeforeRender; scene.onBeforeRender = (...a) => { if (prev) prev(...a); if (sky) { sky.position.copy(camera.position); sky.updateMatrixWorld(true); } };
  SET.desatWorld();
  const R = (s, x = 0, y = 0) => { const r = MO.roadAt(s, x); return v3(r.x, r.y + y, r.z); };
  const st0 = MU.strikes.find(s => s[0] > 66 && s[0] < 77);
  const SB = {};
  // P / L: [s offset, x, height above ground]; base 'town' (sTown) or 'cloud' (sCloud)
  const views = {
    0: { look: 'd15day', t: 6, P: [22, -14, 7.0], L: [-30, 4, 26] },                       // wide from ahead: town + wall
    1: { look: 'd15day', t: 2.5, P: [9.5, 5.5, 1.5], L: [-14, 0.5, 7.5], probe: [200, 250] },                 // the hook lens
    2: { look: 'd15day', t: 13.6, P: [-28, 6, 2.0], Lc: [18, -2, 1.6], shape: [18, -2], nocrowd: 1 },     // line 3: the dark shape at the edge
    3: { look: 'd15cloud', t: st0 ? st0[0] + 0.05 - 0.27 : 70, inside: true },                     // inside: a thunder strike
    4: { look: 'd15cloud', t: 75.5, inside: true, ishape: true },                            // inside: the shape in the murk
    5: { look: 'd15day', t: (K.sink0 + K.blue) / 2, P: [-14, 8, 2.4], L: [-60, -2, 22] },    // line 36: the wall sinking
    6: { look: 'd15day', t: K.blue + 1.8, P: [-14, 8, 2.4], L: [-60, -2, 14], snow: 1, turn: 1 }, // red snow, blue sky
    7: { look: 'rnight', t: 46, P: [-22, 9, 2.6], L: [-52, 2, 14], night: 1 },              // line 12 night: the lantern
    8: { look: 'd15day', t: 30, P: [-4, 0.8, 0.5], L: [-9, 1.5, 0.6], puffs: 1 },           // the feet + wheels kicking dust
    11: { look: 'd15day', t: 2.5, P: [9.5, 5.5, 1.5], L: [-14, 0.5, 7.5], only: 2 },
    12: { look: 'd15day', t: 2.5, P: [9.5, 5.5, 1.5], L: [-14, 0.5, 7.5], only: 1 },
    13: { look: 'd15day', t: K.sink0 + 0.25 * (K.blue + 0.4 - K.sink0) - 0.3, P: [-6, 6, 3.2], L: [-70, 0, 30] },   // sinking 0.15
    14: { look: 'd15day', t: K.sink0 + 0.55 * (K.blue + 0.4 - K.sink0) - 0.3, P: [-6, 6, 3.2], L: [-70, 0, 30] },   // sinking 0.6
    15: { look: 'd15day', t: K.sink0 + 0.8 * (K.blue + 0.4 - K.sink0) - 0.3, P: [-6, 6, 3.2], L: [-70, 0, 30], snow: 1 }, // 0.9 + snow
    16: { look: 'd15day', t: (MU.strikes.find(s => s[0] > 8 && s[0] < 30) || [9.8])[0] + 0.05 - 0.3, P: [22, -14, 7.0], L: [-30, 4, 26], flicker: 1 },  // a glow inside
    17: { look: 'd15day', t: 30, P: [-1, -7.5, 0.35], L: [-6, -6.5, 0.7], puffs: 1 },        // feet dust, very low
    10: { look: 'd15cloud', t: 75.5, inside: true, ishape: true, nomurk: true },
    9: { look: 'd15day', t: 9.8, P: [-20, 1, 3.0], L: [-60, 0, 45] },                       // line 2: crash toward the folds
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, tt) => {
      skyTurnReset();
      const SID = CH.gpa ? 'gpa' : 'dad';
      const t = v.t + (OPT.rt ? tt : u * 0.6), sT = MOT.sTown(t), sC = MOT.sCloud(t);
      let P, L;
      if (v.inside) { const sd = sC - 6; P = R(sd + 5.4, 3.4, 1.4); L = R(sd - 4.0, 0.9, 1.2); }
      else { P = R(sT + v.P[0], v.P[1], v.P[2]); L = v.Lc ? R(sC + v.Lc[0], v.Lc[1], v.Lc[2]) : R(sT + v.L[0], v.L[1], v.L[2]); }
      look(v.look, L);
      E.CUR.fill = 0.6;
      CV.update(t, { hideCrowd: !!v.inside || !!v.nocrowd, cam: P, skip: v.shape || v.ishape ? ['dad', 'gpa'] : [] });
      const cart = R(sT - 26.5, 4.6, 2.4);
      CL.update(t, sC, { cam: P, hide: !!v.inside, sink: MOT.sinkK(t), sun: E.LOOKS[v.look].sun[2], night: v.night ? 1 : 0, only: v.only, flicker: v.flicker || 0, lamp: v.night ? { p: cart, i: 1.4 } : null });
      if (v.shape) { const g = R(sC + v.shape[0], v.shape[1], 0), g2 = R(sC + v.shape[0] + 1, v.shape[1], 0); E.walk(SID, g, g2, 0.5, t, { speed: 1.6 }); if (SET.darkShape) SET.darkShape(SID, 1); SH.set(SID, 1, t, { position: P }, { haze: 0.3 }); }
      if (v.inside) { const sd = sC - 6;
        const a = R(sd, -0.8, 0), b = R(sd - 1.0, -0.8, 0); S('dan', a, Math.atan2(b.x - a.x, b.z - a.z) + PI, { t, face: 'scared', calm: true });
        if (v.ishape) { const g = R(sd - 9.5, 1.8, 0), g2 = R(sd - 8.5, 1.8, 0); E.walk(SID, g, g2, 0.5, t, { speed: 3 }); if (SET.darkShape) SET.darkShape(SID, 1); SH.set(SID, 1, t, { position: P }); } }
      SB[i].P = P.toArray(); SB[i].L = L.toArray();
      if (v.turn) skyTurn(E, skyK(t, K), { cam: P });
      cam();
      const th = MU.update(t, camera, !!v.inside && !v.nomurk); if (th) SET.flash(th * 0.6);
      const pl = PU.update(t, camera, EM, v.puffs ? 1 : 0.35); if (v.puffs && u > 0.45 && !SB[i].logged) console.warn('PUFFS', pl.length, JSON.stringify(pl.slice(-3).map(e => [e.x.toFixed(1), e.y.toFixed(1), e.z.toFixed(1), e.size.toFixed(2), e.a.toFixed(2)])), 'cam', camera.position.toArray().map(x => x.toFixed(1)).join(','));
      SN.update(t, camera, v.snow ? MOT.snowK(t) + 0.3 : 0);
      if (ST.landU) ST.landU.uRed.value = v.snow ? 0.35 : 0;
      if (u > 0.45 && !SB[i].logged && v.probe) { camera.updateMatrixWorld(true); const hits = [];
        for (const l of CL.lobes) { const r = MO.roadAt(sC - l.lz, l.lx), c = v3(r.x, r.y + l.ly, r.z), d = c.distanceTo(camera.position), pr = c.clone().project(camera);
          const px = (pr.x + 1) * 270, py = (1 - pr.y) * 480, rad = l.r / d / Math.tan(85 / 2 * PI / 180) * 480;
          if (pr.z < 1 && Math.hypot(px - v.probe[0], py - v.probe[1]) < rad) hits.push([d - l.r, l.kind, l.r.toFixed(1), l.lx.toFixed(0), l.ly.toFixed(0), l.lz.toFixed(0)]); }
        hits.sort((a, b) => a[0] - b[0]); console.warn('PROBE', JSON.stringify(hits.slice(0, 8))); const kc = {}; CL.lobes.forEach(l => kc[l.kind] = (kc[l.kind] || 0) + 1); console.warn('KINDS', JSON.stringify(kc), JSON.stringify(CL.lobes.filter(l => l.kind === 5 && Math.abs(l.lx - 6) < 30 && Math.abs(l.ly - 44) < 30).map(l => [l.lx.toFixed(0), l.ly.toFixed(0), l.lz.toFixed(0), l.r.toFixed(1)]))); }
      if (u > 0.45 && !SB[i].logged) { SB[i].logged = 1; { const ms = []; if (v.shape || v.ishape) console.warn('SHAPE', SID, 'proxies', SH.group.children.filter(c => c.visible).length); }
        console.warn('VIEW', i, 't', t.toFixed(2), 'glowI', CL.U.uGlowI.value.toFixed(2), 'glowP', CL.U.uGlowP.value.toArray().map(x => x.toFixed(0)).join(','), 'sink', MOT.sinkK(t).toFixed(2), 'sky', skyK(t, K).toFixed(2), 'th', th.toFixed(2)); }
    };
    SB[i] = { tag: 'd', P: [0, 0, 0], L: [0, 0, -1], drift: 0 }; T.SUB[i] = [SB[i]];
  }
}
