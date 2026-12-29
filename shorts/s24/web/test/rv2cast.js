// s15 automatic model review 2 (CAST + POSES + RUN CYCLE): the cast in the real world (world15 + convoy15 + cloud15), lenses after
// docs/STAGING.md. TEST=rv2cast STILLS=<dir> SHOTS=0,1,.. FRAC=0.5 node src/render.js stills 540 960
import * as MO from '../story/m15/motion15.js';
import { buildWorld15 } from '../story/m15/world15.js';
import { buildCloud } from '../story/m15/cloud15.js';
import { buildConvoy } from '../story/m15/convoy15.js';

export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, world, scene, camera } = E;
  const chars = new Set(Object.values(CH).map(c => c.g));
  for (const c of world.children) if (!chars.has(c)) c.visible = false;
  const ST = {}, MOT = MO.makeMotion(E.TIMING);
  const W = buildWorld15(E, ST, MOT), CL = buildCloud(E, ST), CV = buildConvoy(E, ST, MOT);
  E.LOOKS.d15day = { ...E.LOOKS.rday, fog: [0xd8a68a, 60, 520], sun: [0xffdcc0, 2.9, v3(0.35, 0.7, -1)], hemi: [0xf4d4c4, 0x8a6a58, 1.05], exp: 1.0 };
  E.LOOKS.d15blue = { ...E.LOOKS.rblue, fog: [0xd6e2ea, 90, 600], sun: [0xfff4e4, 2.9, v3(0.35, 0.7, -1)] };
  SET.desatWorld && SET.desatWorld();
  const R = (s, x = 0, y = 0) => { const r = MO.roadAt(s, x); return v3(r.x, r.y + y, r.z); };
  const RY = s => MO.roadAt(s, 0).ry + PI;   // facing up the road (the town's travel)
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const LOG = {};
  // a lens on one character: from (right a, fwd b) of the road frame at dist d, height above the body centre up (fraction)
  const full = (id, a, b, d, up) => { const g = CH[id].g; g.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(CH[id].P.Torso.parent || g), c = head(id).clone().lerp(g.position, 0.45);
    const r = MO.roadAt(MO.sOfU(0) + 0, 0); const ry = new THREE.Euler().setFromQuaternion(g.quaternion, 'YXZ').y; const f = v3(-Math.sin(ry), 0, -Math.cos(ry)); const rt = v3(Math.cos(ry), 0, -Math.sin(ry));
    const dir = rt.multiplyScalar(a).addScaledVector(f, b).normalize(); return { P: c.clone().addScaledVector(dir, d).add(v3(0, up * 2, 0)), L: c }; };
  const RUN = k => { const L = CV.runners.filter(q => !q.kid).sort((x, y) => Math.abs(x.x - 9) - Math.abs(y.x - 9)); return L[k].id; };
  const PUSH = (h, k) => CV.pushers.filter(p => p.h.id === h)[k].id;
  const HF = (id, t) => CV.houseFrame(id, t);
  // each view: t (story time of the motion), look, fn(t, sT) -> { P, L } (after posing), cloud, settled
  const views = {
    0: { t: 2.5, cloud: 1, fn: (t, sT) => full(RUN(0), 0.25, 1, 4.0, 0.2) },
    1: { t: 12, live: 1, fn: (t, sT) => full(RUN(1), 1, 0.1, 4.6, 0.0) },
    2: { t: 20, fn: (t, sT) => full('dad', -1, 0.15, 4.6, 0.1) },
    3: { t: 40, fn: (t, sT) => { const h = head('dad'), F = HF('A1', t); return { P: h.clone().addScaledVector(F.X, 1.4).add(v3(0, 0.1, 0)).addScaledVector(F.Z, 0.9), L: h.clone().add(v3(0, -0.1, 0)) }; } },
    4: { t: 98, cloud: 1, fn: (t, sT) => full(PUSH('A2', 0), -0.8, -0.6, 4.0, 0.3) },
    5: { t: 50, live: 1, cloud: 1, fn: (t, sT) => full(PUSH('A3', 0), -1, 0.1, 4.6, 0.15) },
    6: { t: 60, cloud: 1, fn: (t, sT) => full(RUN(2), -0.3, -1, 4.2, 0.4) },
    7: { t: 118, look: 'd15blue', fn: (t, sT) => full(RUN(3), 0.5, 0.8, 4.4, 0.2) },
  };
  // the named cast staged on the road (Daniel / Mia / Grandpa are not in the convoy)
  const piggy = (t, sT) => { const s = sT - 31, p = R(s, -1.2); const r = SET.piggyRun('dan', 'mia', p, RY(s), s, t, { check: true }); if (!LOG.pg) { LOG.pg = 1; console.warn('RV2 piggy clash', JSON.stringify(r.clash)); } return p; };
  views[8] = { t: 50, live: 1, cloud: 1, fn: (t, sT) => { const p = piggy(t, sT), h = head('dan'); const r = MO.roadAt(sT - 31, -1.2); return { P: h.clone().add(v3(r.rx * 3.4, -0.3, r.rz * 3.4)), L: h.clone().add(v3(0, -0.4, 0)) }; } };
  views[9] = { t: 50, cloud: 1, fn: (t, sT) => { piggy(t, sT); const h = head('dan'); const f = R(sT - 31 + 3.2, 1.2, 0).sub(R(sT - 31, -1.2, 0)); return { P: h.clone().add(f).add(v3(0, 0.2, 0)), L: h.clone().add(v3(0, -0.2, 0)) }; } };
  // L5 Daniel close, running beside the town (3/4 front, chest up)
  views[10] = { t: 18, fn: (t, sT) => { const s = sT - 8; SET.run('dan', R(s, -9.6), RY(s), s, t, {}); const h = head('dan'), f = R(s + 2.4, -8.2).sub(R(s, -9.6)); return { P: h.clone().add(f).add(v3(0, -0.1, 0)), L: h.clone().add(v3(0, -0.3, 0)) }; } };
  // L40 Grandpa + Mia walking up the hill hand in hand (daylight, after the stop), side + 3/4 front
  const gm = (t, sT) => { const s = sT - 40 + 1.1 * (t - 118); const p = R(s, -1.0), ry = RY(s); const r = SET.limp('gpa', p, ry, s, t, {});
    const rr = MO.roadAt(s, -1.0); S('mia', R(s + 0.15, -2.1), ry, { t, walk: 0, dist: s, amp: 0.45, face: 'happy', calm: true }); SET.groundFeet('mia');
    const M = SET.handInHand('gpa', 'ArmL', 'mia', 'ArmR'); if (!LOG.gm) { LOG.gm = 1; console.warn('RV2 limp tip', r.tip.toArray().map(x => x.toFixed(2)) + ' ground ' + MO.ground(r.tip.x, r.tip.z).toFixed(2) + ' hands ' + M.toArray().map(x => x.toFixed(2))); } return { s, rr }; };
  views[11] = { t: 122, look: 'd15blue', fn: (t, sT) => { const { s, rr } = gm(t, sT); const h = head('gpa'); return { P: h.clone().add(v3(-rr.rx * 4.2, -0.5, -rr.rz * 4.2)), L: h.clone().add(v3(0, -0.9, 0)) }; } };
  views[12] = { t: 122, look: 'd15blue', fn: (t, sT) => { const { s } = gm(t, sT); const h = head('gpa'); const f = R(s + 3.4, -2.6).sub(R(s, -1.0)); return { P: h.clone().add(f).add(v3(0, -0.2, 0)), L: h.clone().add(v3(0, -0.5, 0)) }; } };
  // L33 STOP: Daniel in the slot between Dad's crossbar and A1's back wall, arms out, facing Dad (over Daniel's shoulder)
  views[13] = { t: 105.4, fn: (t, sT) => { const F = HF('A1', t), back = MO.HOUSE.L / 2 + MO.HOUSE.dadBar; const bar = F.pos.clone().addScaledVector(F.Z, -back).addScaledVector(F.Y, 1.32);
    const p = bar.clone().addScaledVector(F.Z, 1.0); p.y = MO.ground(p.x, p.z); SET.armsOut('dan', p, Math.atan2(F.Z.x, F.Z.z), t, {}); const hd = head('dad'), hn = head('dan');
    return { P: hn.clone().addScaledVector(F.Z, 1.3).addScaledVector(F.X, -0.7).add(v3(0, 0.35, 0)), L: hd.clone().add(v3(0, -0.3, 0)) }; } };
  views[14] = { t: 105.4, fn: (t, sT) => { const F = HF('A1', t), back = MO.HOUSE.L / 2 + MO.HOUSE.dadBar; const bar = F.pos.clone().addScaledVector(F.Z, -back).addScaledVector(F.Y, 1.32);
    const p = bar.clone().addScaledVector(F.Z, 1.0); p.y = MO.ground(p.x, p.z); SET.armsOut('dan', p, Math.atan2(F.Z.x, F.Z.z), t, {}); const hd = head('dad');
    return { P: hd.clone().addScaledVector(F.Z, -3.2).addScaledVector(F.X, 1.2).add(v3(0, -0.4, 0)), L: head('dan').clone().add(v3(0, -0.5, 0)) }; } };
  // L1 gags: an eater + a sleeper running side by side (beside lane B), 3/4 front
  views[15] = { t: 12, fn: (t, sT) => { const s = sT - 6; SET.eatRun('v3', R(s, 10.0), RY(s), s, t, {}); SET.run('v7', R(s - 1.3, 11.4), RY(s), s - 1.3, t, { sleep: 1 });
    const h = head('v3'), f = R(s + 3.0, 11.8).sub(R(s, 10.0)); return { P: h.clone().add(f).add(v3(0, -0.2, 0)), L: h.clone().add(v3(0, -0.6, 0)).lerp(head('v7'), 0.4) }; } };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'rv2', P: [0, 0, 0], L: [0, 0, -1], drift: 0 };
    T.SHOTS[i] = (u, tt) => {
      const t = v.live ? v.t + (E.CUR.T - E.TIMING.timing[i].start) : v.t + u * 0.6, sT = MOT.sTown(t), lk = v.look || 'd15day';
      for (const id of ['dan', 'mia', 'gpa', 'baker', 'mom']) if (CH[id]) CH[id].g.visible = false;
      W.update(t, {}); CV.update(t, { cam: R(sT + 400, 0, 0), skip: ['dan', 'mia', 'gpa'] });
      let P, L; look(lk, v3(0, 0, 0));
      for (const id of ['dan', 'mia', 'gpa']) if (CH[id]) CH[id].g.visible = true;
      ({ P, L } = v.fn(t, sT));
      for (const id of ['dan', 'mia', 'gpa']) { const g = CH[id].g; g.updateMatrixWorld(true); if (g.position.distanceTo(P) > 400 || g.position.y < -100) g.visible = false; }
      if (!(i >= 8)) for (const id of ['dan', 'mia', 'gpa']) CH[id].g.visible = false;
      if (+i === 10) CH.dan.g.visible = true; if (+i === 8 || +i === 9) { CH.dan.g.visible = CH.mia.g.visible = true; } if (+i === 11 || +i === 12) { CH.gpa.g.visible = CH.mia.g.visible = true; } if (+i === 13 || +i === 14) CH.dan.g.visible = true;
      P.y = Math.max(P.y, MO.ground(P.x, P.z) + 0.5);
      // occluders: every other character nearer the lens than the subject (L) by 1 u is hidden
      { const dL = P.distanceTo(L); for (const ch of Object.values(CH)) { if (!ch.g.visible) continue; const d = ch.g.position.distanceTo(P); if (d < dL - 1.0 && ch.g.position.distanceTo(L) > 1.6) ch.g.visible = false; } }
      look(lk, L); E.CUR.fill = 0.6;
      CL.group ? (CL.group.visible = !!v.cloud) : 0;
      CL.update(t, MOT.sCloud(t), { cam: { position: P }, hide: !v.cloud, sink: MOT.sinkK(t), sun: E.LOOKS[lk].sun[2], night: 0 });
      SB.P = P.toArray(); SB.L = L.toArray(); cam();
      if (!LOG[i]) { LOG[i] = 1; console.warn('RV2 shot', i, 't', t.toFixed(1)); }
    };
    T.SUB[i] = [SB];
  }
}
