// s16 "Hug Before Midnight" - THE NEW YEAR CROWD (design part r1, docs/STAGING.md "Crowd"). A pure function of (t, o).
// The extras: ADULTS = v0..v27 + t1..t6 (34), KIDS = v28..v35 (8) (sets.js EXTRAS). Every call places as many groups as there are
// extras, in the slots NEAREST the lens that are inside its view (so every lens is dense), never inside o.clear circles / within
// 2.4 of the lens / on the run path when o.path is given.
//   R6 convention: rotY 0 FACES -Z (the back is +Z): to face a target ry = atan2(dx, dz) + PI.
//   SET.crowd16(t, o)  o.cam (Vector3, the lens; default E.camera.position BEFORE cam() = pass it), o.look (Vector3, what it looks at),
//     o.mode: 'hug'   pairs in hugs (adult + kid: SET.hug; adult + adult: the ADULT hug below), turned side-on to the lens so both
//                     faces read (profile / 3/4), a slow sway; a few watchers by the stalls;
//             'pair'  pairing up (line 0): o.k 0..1: each pair walks the last 1.2 to its partner and closes into the hug at its own
//                     time inside k (staggered), so the square "fills with hugs";
//             'look'  everyone faces o.at (the fireworks / the tower), heads up, some pointing, hugs loosened to side-by-side;
//             'scatter' (last year) running away from o.from (the firework) with scared faces.
//     o.clear [[x, z, r]...] keep-out circles (the family, Leo, statues, the act's cast), o.max (groups), o.seed.
//   ADULT HUG preset (two adults the same height): D 0.72 (chests apart), the small partner's arms round the big one's back
//   at chest height, the big one's arms round the small one's shoulders. Clash-checked in design (SET.clash tol 0.01): see
//   docs/STAGING.md.
export function crowd16(E, ST) {
  const { THREE, SET, CH, v3, PI } = E;
  const ADULTS = Array.from({ length: 28 }, (_, k) => 'v' + k).concat(['t1', 't2', 't3', 't4', 't5', 't6']);
  const KIDS = Array.from({ length: 8 }, (_, k) => 'v' + (28 + k));
  ST.crowdIds = [...ADULTS, ...KIDS];
  // slots: a jittered grid over the plaza (x -21..21, z -22..21) + rows along the stalls; each slot: [x, z, kind-preference]
  const SLOTS = [];
  for (let gx = -20; gx <= 20; gx += 3.4) for (let gz = -21; gz <= 20.5; gz += 3.2) {
    const h = E.hash(gx * 3.1, gz * 1.7); SLOTS.push([gx + (h - 0.5) * 1.6, gz + (E.hash(gz, gx) - 0.5) * 1.4, h]); }
  const AH = { D: 0.74, hy: 0.0, sax: 1.6, saz: 0.45, blat: 1.08, bdep: 0.05, bh: 0.5, lift: 0 };
  SET.ADULT_HUG = AH;
  // ---- the ADULT hug (two adults, about the same height): a facing each other, chests touching, heads past each other's
  // shoulder (a small yaw + side offset); a's arms OVER b's shoulders round b's upper back, b's arms round a's waist (low), so
  // the four arms never cross. Rigid R6 arms aimed with SET.reach at targets just OUTSIDE the partner's torso box. The
  // spacing / side offset is searched once per size pair (SET.clash tol 0.01 + selfClash) and cached: zero clashes in design.
  const HAA = {};
  const neck = id => CH[id].P.Head.getWorldPosition(v3());
  const placeAA = (a, b, p, ry, t, D, lat, yaw, o) => {
    const fa = fwdOf(ry), ra = v3(Math.cos(ry), 0, -Math.sin(ry));
    E.S(a, p, ry + yaw, { t, face: o.af || 'happy', calm: true, nostance: true, headY: 0.35 });
    const pb = p.clone().addScaledVector(fa, D).addScaledVector(ra, lat);
    E.S(b, pb, ry + PI + yaw, { t: t + 0.7, face: o.bf || 'happy', calm: true, nostance: true, headY: 0.35 });
    CH[a].g.updateMatrixWorld(true); CH[b].g.updateMatrixWorld(true);
    const A = CH[a], B = CH[b], sa = A.sc, sb = B.sc, fb = fwdOf(ry + PI + yaw), rb = v3(Math.cos(ry + PI + yaw), 0, -Math.sin(ry + PI + yaw)), fa2 = fwdOf(ry + yaw), ra2 = v3(Math.cos(ry + yaw), 0, -Math.sin(ry + yaw));
    const nb = neck(b), na = neck(a);
    // a's arms: over b's shoulders to b's upper back; b's arms: round a's waist
    const tA = [nb.clone().addScaledVector(fb, -0.75 * sb).addScaledVector(rb, 0.95 * sb).add(v3(0, 0.12 * sb, 0)), nb.clone().addScaledVector(fb, -0.75 * sb).addScaledVector(rb, -0.95 * sb).add(v3(0, 0.12 * sb, 0))];
    const tB = [na.clone().addScaledVector(fa2, -0.8 * sa).addScaledVector(ra2, 1.05 * sa).add(v3(0, -1.55 * sa, 0)), na.clone().addScaledVector(fa2, -0.8 * sa).addScaledVector(ra2, -1.05 * sa).add(v3(0, -1.55 * sa, 0))];
    const aim2 = (id, T) => { const ch = CH[id]; const sR = ch.P.ArmR.getWorldPosition(v3());
      const r0 = sR.distanceTo(T[0]) < sR.distanceTo(T[1]); SET.reach(id, 'ArmR', r0 ? T[0] : T[1]); SET.reach(id, 'ArmL', r0 ? T[1] : T[0]); };
    aim2(a, tA); aim2(b, tB);
  };
  SET.hugAA = (a, b, p, ry, t, o = {}) => {
    const key = CH[a].sc.toFixed(3) + '|' + CH[b].sc.toFixed(3);
    if (!HAA[key]) { let best = null;
      for (const D of [0.5, 0.56, 0.62, 0.68, 0.74]) for (const lat of [0.12, 0.2, 0.28]) for (const yaw of [0.2, 0.32]) {
        placeAA(a, b, p, ry, t, D * (CH[a].sc + CH[b].sc) / 0.8, lat * (CH[a].sc + CH[b].sc) / 0.8, yaw, o);
        const c = [...SET.clash(a, b, { tol: 0.01 }), ...SET.selfClash(a), ...SET.selfClash(b)], sum = c.reduce((s, x) => s + x.d, 0) + c.length * 0.05;
        if (!best || sum < best.sum) best = { D, lat, yaw, sum, c }; }
      HAA[key] = best; if (best.c.length) console.warn('hugAA best still clashes', key, JSON.stringify(best)); }
    const q = HAA[key]; placeAA(a, b, p, ry, t, q.D * (CH[a].sc + CH[b].sc) / 0.8, q.lat * (CH[a].sc + CH[b].sc) / 0.8, q.yaw, o);
    return q; };
  const fwdOf = ry => v3(Math.sin(ry), 0, Math.cos(ry));
  SET.crowd16 = (t, o = {}) => {
    const cam = o.cam || E.camera.position, lookAt = o.look || v3(0, 2, 0), mode = o.mode || 'hug', clear = o.clear || [];
    const vd = lookAt.clone().sub(cam).setY(0).normalize();
    const cand = [];
    for (const s of SLOTS) { const p = v3(s[0], 0, s[1]), d = p.clone().sub(cam).setY(0), L = d.length();
      if (L < (o.near ?? 5.5) || L > (o.far ?? 46)) continue; if (d.clone().normalize().dot(vd) < (o.cone ?? 0.45)) continue;
      if (clear.some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r + 0.9)) continue;
      if (o.path && o.path.some(([ax, az, bx, bz, w]) => { const abx = bx - ax, abz = bz - az, u = Math.max(0, Math.min(1, ((p.x - ax) * abx + (p.z - az) * abz) / (abx * abx + abz * abz))); return Math.hypot(p.x - ax - abx * u, p.z - az - abz * u) < w; })) continue;
      cand.push([L, p, s[2]]); }
    cand.sort((a, b) => a[0] - b[0]);
    let a = 0, k = 0, g = 0; const max = o.max ?? 99;
    for (const [L, p, h] of cand) { if (g >= max) break;
      // turn the pair side-on to the lens (+-) with a little jitter, so both faces read
      const toCam = Math.atan2(cam.x - p.x, cam.z - p.z), side = h > 0.5 ? 1 : -1, ry = toCam + PI + side * (PI / 2 - 0.3) + (h - 0.5) * 0.3;   // the big one nearly in profile, a touch toward the lens
      const tt = t + h * 7, wantKid = k < KIDS.length && (h < 0.33 || a + 1 >= ADULTS.length);
      if (a >= ADULTS.length) break;
      if (mode === 'scatter') { const f = o.from || v3(0, 0, 0), away = Math.atan2(p.x - f.x, p.z - f.z) + PI;   // R6: rotY 0 faces -Z
        S1(ADULTS[a++], p, away + (h - 0.5) * 0.6, { t: tt, walk: tt * 6, run: 1, amp: 1.3, face: 'scared', scared: 0.4 }); if (wantKid) { S1(KIDS[k++], p.clone().add(fwdOf(away + 1.2).multiplyScalar(0.9)), away, { t: tt, walk: tt * 7, run: 1, amp: 1.3, face: 'scared' }); } g++; continue; }
      if (mode === 'look') { const at = o.at || v3(0, 25, -50), ryl = Math.atan2(at.x - p.x, at.z - p.z) + PI;   // R6: rotY 0 faces -Z
        const id = ADULTS[a++]; S1(id, p, ryl, { t: tt, face: h > 0.6 ? 'happy' : 'shock', calm: true, headX: -0.32, point: h > 0.8 ? 1 : 0 });
        if (wantKid) S1(KIDS[k++], p.clone().add(fwdOf(ryl + PI / 2).multiplyScalar(0.85)), ryl, { t: tt + 1, face: 'happy', calm: true, headX: -0.35 });
        else if (a < ADULTS.length && h > 0.4) S1(ADULTS[a++], p.clone().add(fwdOf(ryl - PI / 2).multiplyScalar(0.95)), ryl, { t: tt + 2, face: 'happy', calm: true, headX: -0.3 });
        g++; continue; }
      // hug / pair
      let close = 1;
      if (mode === 'pair') { const k0 = h * 0.7; close = Math.max(0, Math.min(1, ((o.k ?? 1) - k0) / 0.3)); }
      if (wantKid) { const big = ADULTS[a++], small = KIDS[k++];
        if (close >= 1) SET.hug(big, small, p, ry, tt, { bf: 'happy', sf: 'happy' });
        else { const gap = (1 - close) * 1.4; S1(big, p, ry, { t: tt, face: 'happy', calm: true, reach: 0.6 * close });
          S1(small, p.clone().add(fwdOf(ry).multiplyScalar(0.7 + gap)), ry + PI, { t: tt, walk: tt * 7, amp: close < 1 ? 0.8 : 0, face: 'happy', reach: 0.6 }); } }
      else if (a + 1 < ADULTS.length) { const big = ADULTS[a++], small = ADULTS[a++];
        if (close >= 1) SET.hugAA(big, small, p, ry, tt);
        else { const gap = (1 - close) * 1.4; S1(big, p, ry, { t: tt, face: 'happy', calm: true, reach: 0.6 * close });
          S1(small, p.clone().add(fwdOf(ry).multiplyScalar(0.74 + gap)), ry + PI, { t: tt, walk: tt * 6, amp: 0.8, face: 'happy', reach: 0.6 }); } }
      g++; }
    return g;
  };
  const S1 = (id, p, ry, po) => E.S(id, p, ry, po);
}
