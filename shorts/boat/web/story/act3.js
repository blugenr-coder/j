// Video #5 "Dad's New Boat" - Act 3 (lines 35-58): the thing under the water, Mia on the boat with the rope, the jaws snapping
// on empty water, the knife and the mooring, the sail, Dad yelling for his boat, Mom crying, past the rocks into the sunset,
// "I promised I'd save Mia. But she saved me first.", "And Mia is eight." / "So we took this one."
// Contract (docs/bt_scaffold.md): FIRST / LAST, install(E, C) fills E.SUB[i], E.SHOTS[i], E.SPK[i] for i in FIRST..LAST only;
// events(E, C) returns sound cues (absolute s) whose source is on screen. Shot list: docs/bt_shotlist.md (shots 77-117).
//
// Staging (world units; the dock deck is y 1.55 at x -5..5, the new boat is moored on its east side at A.moor (8, 0, 33), bow
// +Z, DANIEL (NameB) facing the open water +X). Daniel swims on the open-water side (SWIM), so the water shots look from the sea
// at the hull and the dock crowd behind it. The boat, the sail, Daniel's climb and the mooring are functions of ABSOLUTE time
// (E.curT()), so they carry across cuts. Rules: REFERENCE_V2 §11-§14 + FIX_PLAN (lens 70, creeps, snap-and-hold, faces 3/4
// front on every beat, props welded with C.hold, Roblox speeds).
export const FIRST = 35, LAST = 58;

export function install(E, C) {
  const { THREE, PI, v3, clamp, lerp, CH, MV, SPK, SUB, SHOTS } = E, A = C.A;
  const own = i => { if (i < FIRST || i > LAST) throw new Error(`act3: line ${i} outside ${FIRST}-${LAST}`); return i; };
  const tw = MV.tw, keys = MV.keys;
  const TM = E.TIMING.timing, S0 = i => TM[i].start - 0.05;
  const key = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const AW = (i, w, n = 0) => { const h = (TM[i].words || []).filter(o => key(o.w) === key(w)); return h[n] ? h[n].s : TM[i].start; }; // absolute word time
  const NOW = () => E.curT();
  const P3 = p => [p.x, p.y, p.z];
  const at = (p, dx = 0, dy = 0, dz = 0) => v3(p.x + dx, p.y + dy, p.z + dz);
  const FD = C.FACE('dan', 40), FM = C.FACE('mia'), FDAD = C.FACE('dad'), FMAY = C.FACE('mayor'), FMOM = C.FACE('mom');
  const sin = Math.sin, cos = Math.cos, TAU = 2 * PI;
  const shot = (i, subs, fn) => { own(i); SUB[i] = subs; SHOTS[i] = fn; };

  // ------------------------------------------------------------------------------------------------ the sea (a lighter navy)
  // under the storm / dusk light the common sea colour reads black at 270x480; the act tints it per shot (the reset puts it back)
  let seaMat = null; C.S.sea.traverse(n => { if (n.isMesh) seaMat = n.material; });
  // ... and the low dusk sun made a blown-out glint blob under every water-level lens: the act's sea is matte (restored below)
  const SEA_R = seaMat ? [seaMat.roughness, seaMat.metalness] : null;
  const seaTint = h => { if (seaMat) { seaMat.color.setHex(h); seaMat.roughness = 0.92; seaMat.metalness = 0; } };
  E.STAGE_RESET.push(() => { if (seaMat && SEA_R) { seaMat.roughness = SEA_R[0]; seaMat.metalness = SEA_R[1]; } });
  const STORM = f => { C.LOOK.storm(f); seaTint(0x5a7892); };   // QA: brighter (the matte sea lost its sky sheen: it went black)
  const DUSK = f => { C.LOOK.dusk(f); seaTint(0x7a6e96); };

  // ------------------------------------------------------------------------------------------------ act-local parts
  // the foam ring: thin white boxes (REFERENCE_V2 §14.15 "a few thin white box strips as foam"), scaled per frame
  const foam = new THREE.Group(); foam.visible = false; E.world.add(foam);
  { const m = new THREE.MeshStandardMaterial({ color: 0xf2f6f8, roughness: 0.6 });
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + 0.2 * sin(k * 3.1), b = new THREE.Mesh(new THREE.BoxGeometry(0.9 + 0.5 * ((k * 7) % 3) / 2, 0.04, 0.14), m);
      b.position.set(cos(a), 0.025, sin(a)); b.rotation.y = -a + PI / 2; foam.add(b); } }
  // POLISH: the underside of the surface round Daniel, bright and unfogged, so in the underwater shot his shoulders visibly go
  // up THROUGH the surface (the fogged ceiling read as black, so he looked like a headless body)
  const surfU = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshBasicMaterial({ color: 0x3e7189, fog: false, side: THREE.DoubleSide }));
  surfU.rotation.x = PI / 2; surfU.position.y = -0.12; surfU.visible = false; surfU.name = 'SeaUnderside'; E.world.add(surfU); // 9 cm under the shared ceiling (y -0.03): no depth fight
  E.STAGE_RESET.push(() => { surfU.visible = false; });
  const showFoam = (p, r) => { foam.visible = true; foam.position.set(p.x, 0, p.z); foam.scale.set(r, 1, r); foam.children.forEach(b => { b.scale.set(1 / Math.max(0.4, r) * 1.2, 1, 1 / r); }); };
  // the monster shadow opacity (C.put shows it opaque; a fade in needs the opacity, put back here every frame)
  const shadowMats = []; C.MOV.mshadow.traverse(n => { if (n.isMesh) shadowMats.push([n.material, n.material.opacity]); });
  const shadowOp = a => shadowMats.forEach(([m]) => { m.opacity = a; });
  E.STAGE_RESET.push(() => { foam.visible = false; shadowMats.forEach(([m, o]) => { m.opacity = o; }); });

  // ------------------------------------------------------------------------------------------------ places and clocks
  const SHAPE_RY = -PI / 2;                             // the sea shape's mouth leads (-X travel), checked on the still
  const MOOR = A.moor, MRY = -PI / 2;                   // the boat at the dock, bow +Z
  const SWIM = v3(10.9, 0, 33.0);                       // Daniel in the water, 1.75 u off the hull (open-water side)
  const SWIM_Y = -1.20;                                 // root height of a swimmer (chest out; POLISH: the arms now hang under the surface)
  const HULL_X = 9.55;                                  // Daniel's root x on the hull side while he climbs (facing -X)
  const CLIMB_Z = 32.9;
  const T_SNAPROPE = AW(45, 'dock') - 0.05;             // the mooring line parts
  const T_FILL = AW(46, 'filled') - 0.08;               // the sail fills
  const T_JAWS0 = S0(43) + 0.3, T_BITE = AW(44, 'snapped') - 0.02; // jaws rise / snap
  // the boat path once the line is cut: out from the dock, curving north to the harbor mouth
  const BP = [[8, 33], [10.4, 36.4], [13.2, 42.5], [15.6, 55], [16.5, 80]];
  const BPL = []; { let s = 0; BPL.push(0); for (let k = 1; k < BP.length; k++) { s += Math.hypot(BP[k][0] - BP[k - 1][0], BP[k][1] - BP[k - 1][1]); BPL.push(s); } }
  const pathPt = s => { s = clamp(s, 0, BPL[BPL.length - 1]); let k = 1; while (k < BPL.length - 1 && BPL[k] < s) k++; const u = (s - BPL[k - 1]) / (BPL[k] - BPL[k - 1]);
    return [lerp(BP[k - 1][0], BP[k][0], u), lerp(BP[k - 1][1], BP[k][1], u)]; };
  const boatS = T => { const d = T - T_SNAPROPE; return d <= 0 ? 0 : 1.25 * d * d / (d + 2); };
  const boatAt = T => { const s = boatS(T); if (s <= 0) return { p: v3(MOOR.x, 0, MOOR.z), ry: MRY };
    const q = pathPt(s), a = pathPt(Math.max(0, s - 1.2)), b = pathPt(s + 1.2); const dx = b[0] - a[0], dz = b[1] - a[1];
    // the turn eases in from the moored heading over the first metre
    const ry = Math.atan2(-dz, dx), w = clamp(s / 1.5); return { p: v3(q[0], 0, q[1]), ry: lerp(MRY, ry, w) }; };
  // a boat-local point (bow +X, NameF +Z) in the world for a pose q = { p, ry } (pure: camera getters use it, never the scene)
  const bw = (q, lx, ly, lz) => { const c = cos(q.ry), sn = sin(q.ry); return v3(q.p.x + lx * c + lz * sn, ly - 0.6, q.p.z - lx * sn + lz * c); };
  // the DANIEL letters on the hull's open-water side (local z -1.15, x -1.35..1.35, y 0.73..1.41): the insert box
  const nameBox = q => { const P = [bw(q, -1.45, 0.65, -1.2), bw(q, 1.45, 1.5, -1.1)]; return [[Math.min(P[0].x, P[1].x), P[0].y, Math.min(P[0].z, P[1].z)], [Math.max(P[0].x, P[1].x), P[1].y, Math.max(P[0].z, P[1].z)]]; };
  const sailAt = T => T < T_FILL - 0.2 ? 'furled' : T < T_FILL ? 'slack' : 'full';
  // the boat in the harbor this frame (bob on the absolute clock), the mooring line while it is tied
  const harborBoat = (o = {}) => { const T = NOW(), q = boatAt(T); const b = C.boat(q.p, q.ry, { t: T, bob: 0.6, sail: sailAt(T), ...o }); moorLine(T); return b; };
  const bp = (n, dy = 0) => C.mpt('boat', n, dy);       // a point on the boat after it was put
  // the mooring line: the moor rope from the dock cleat to the boat's bow cleat; parts at T_SNAPROPE (both ends drop)
  const DOCKCLEAT = v3(A.cleat.x, 1.56, A.cleat.z);
  const moorLine = T => {
    if (T > T_SNAPROPE + 2.5) return;
    const end = bp('CleatBow'), d = end.clone().sub(DOCKCLEAT), h = Math.hypot(d.x, d.z), L = d.length();
    const sx = Math.sqrt(Math.max(0.01, L * L - 0.42 * 0.42)) / 2.6, rz = Math.atan2(d.y, h) - Math.atan2(0.42, 2.6 * sx);
    const ob = C.put('moor', DOCKCLEAT, -Math.atan2(d.z, d.x), 1, { rz }); ob.scale.set(sx, 1, 1);
    const k = tw(T, T_SNAPROPE, 0.2, 'quadIn');
    if (k > 0) { ob.getObjectByName('RopeDock').rotation.z = -0.9 * k; ob.getObjectByName('RopeBoat').rotation.z = 0.9 * k; }
  };

  // ------------------------------------------------------------------------------------------------ the throw rope (a chain)
  const ROPE = C.MOV.rope, SEGS = [...Array(12).keys()].map(k => ROPE.getObjectByName('RopeSeg' + k));
  const SEG0 = SEGS[0].position.clone(), DOWN = v3(0, -1, 0), _qa = new THREE.Quaternion(), _qw = new THREE.Quaternion();
  // lay the rope along a polyline from pts[0] (the held end): resampled every 0.3 u; past the end it hangs along `ext`
  const ropeAlong = (pts, ext = DOWN) => {
    const ob = C.put('rope', v3(0, 0, 0), 0, 1); ob.position.copy(pts[0]).sub(SEG0); ob.updateMatrixWorld(true);
    const P = [pts[0].clone()]; let k = 1, cur = pts[0].clone();
    for (let n = 0; n < 12; n++) { let need = 0.3, nxt = null;
      while (k < pts.length) { const dl = pts[k].distanceTo(cur); if (dl >= need) { nxt = cur.clone().lerp(pts[k], need / dl); break; } need -= dl; cur = pts[k].clone(); k++; }
      if (!nxt) nxt = cur.clone().addScaledVector(ext, need);
      P.push(nxt); cur = nxt.clone(); }
    _qa.identity();
    for (let n = 0; n < 12; n++) { const dir = P[n + 1].clone().sub(P[n]).normalize(); _qw.setFromUnitVectors(DOWN, dir);
      SEGS[n].quaternion.copy(_qa.clone().invert().multiply(_qw)); _qa.copy(_qw); }
    return ob;
  };
  // a rope flung out from `hand` along the horizontal direction `dir` (unit), f = 0 (just thrown) .. 1 (stretched out, dropping)
  const ropeFlung = (hand, dir, f) => { const pts = [hand.clone()]; let p = hand.clone();
    for (let n = 0; n < 12; n++) { const th = lerp(0.9, -0.5, f) - n * lerp(0.16, 0.05, f); const d = dir.clone().multiplyScalar(cos(th)); d.y = sin(th); p = p.clone().addScaledVector(d, 0.3); pts.push(p); }
    return ropeAlong(pts); };

  // ------------------------------------------------------------------------------------------------ bodies
  // treading water: arms out at the surface paddling, legs kicking (a loop, like a walk); fast = panic
  // POLISH: the arms stay UNDER the surface (down and out, sculling): above water only the head and the top of the shoulders
  // show, so the water plane never cuts the arm boxes into floating blue 'wings' and no arm pokes up beside the face
  const tread = (t, fast = 1) => { const f = 1.3 * fast, a = sin(TAU * f * t), b = sin(TAU * 1.7 * fast * t);
    return { aim: [['ArmL', 0.3 + 0.15 * a, 0, -0.12], ['ArmR', 0.3 - 0.15 * a, 0, 0.12]], rot: [['LegL', 0.3 * b, 0, 0], ['LegR', -0.3 * b, 0, 0]], verb: 'swim' }; };
  const swimBob = (t, fast = 1) => 0.06 * sin(TAU * 1.3 * fast * t);       // the treading rise and fall (QA: 2.5 cm read as a statue; 6 cm)
  const swimmer = (id, p, ry, t, o = {}) => E.S(id, v3(p.x, SWIM_Y + swimBob(t, o.fast || 1), p.z), ry, { t, mv: tread(t, o.fast || 1), ...o });
  // both hands on a rope in front of the chest (grab / haul); w = tween weight
  const grip2 = (w, x = 1.25, inz = 0.28) => ({ aim: [['ArmL', x, 0, inz, w], ['ArmR', x, 0, -inz, w]] });
  // hand-over-hand climbing on a rope at a wall: the arms alternate up / down (period 0.6 s), legs braced
  const climbMv = t => { const c = (t / 0.6) % 1, up = c < 0.5 ? tw(c, 0, 0.12, 'quadOut') : 1 - tw(c, 0.5, 0.12, 'quadOut');
    return { aim: [['ArmL', 2.3 + 0.45 * up, 0, 0.15], ['ArmR', 2.75 - 0.45 * up, 0, -0.15], ['LegL', 0.55 * (1 - up) + 0.2, 0, -0.05], ['LegR', 0.55 * up + 0.2, 0, 0.05]], verb: 'climb' }; };
  const climbY = T => lerp(-1.0, 0.25, clamp((T - S0(42)) / (T_BITE - S0(42))));  // Daniel's root height on the hull
  // Daniel's pose this frame by the absolute clock (lines 42-44): in the water -> climbing -> knees up at the snap
  const danClimb = (t, o = {}) => { const T = NOW(), y = climbY(T), up = tw(T, T_BITE - 0.05, 0.1, 'quadOut');
    const m = climbMv(t); if (up > 0) { m.aim = m.aim.filter(a => a[0] !== 'LegL' && a[0] !== 'LegR'); m.aim.push(['LegL', 1.25, 0, -0.08, up], ['LegR', 1.1, 0, 0.08, up]); m.lift = 0.25 * up; }
    return E.S('dan', v3(HULL_X, y, CLIMB_Z), PI / 2, { t, mv: m, ...o }); };
  // Mia leaning on the rail hauling the rope (both hands low in front, leaning back)
  const haulMv = (t, w = 1) => ({ aim: [['ArmL', 0.95, 0, 0.22, w], ['ArmR', 0.95, 0, -0.22, w]], rot: [['Torso', 0.16 * w, 0, 0]], verb: 'gesture' });
  // mid of the two fists (after S)
  const fists = id => E.handPos(id, 'L').clone().add(E.handPos(id, 'R')).multiplyScalar(0.5);
  // flapping a face pair at 4.5 Hz between t0 and t1 (a yell with no quoted words)
  const flap = (t, t0, t1, shut, open) => (t >= t0 && t < t1 && ((t - t0) * 4.5) % 1 < 0.5 ? open : shut);
  // splash puffs (white, round) and drops
  // a splash made of parts (REFERENCE_V2 §14: effects are white parts): a crown of thin white slabs that shoots up and falls
  // back in 0.7 s, a white disc of foam on the water, a few white chips thrown up. Two pooled crowns (reset every frame).
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xf4f9fc, roughness: 0.5, emissive: 0x6a7a86, emissiveIntensity: 0.35 });
  const CROWNS = [0, 1].map(() => { const g = new THREE.Group(); g.visible = false; E.world.add(g);
    for (let k = 0; k < 9; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1, 0.13), crownMat); m.userData.a = (k + 0.3 * sin(k * 5.1)) / 9 * TAU; m.userData.h = 0.3 + 0.22 * Math.abs(sin(k * 2.7)); g.add(m); }
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.03, 18), crownMat); disc.userData.disc = 1; g.add(disc); return g; });
  let crownN = 0; E.STAGE_RESET.push(() => { crownN = 0; CROWNS.forEach(g => { g.visible = false; }); });
  const splash = (p, t0, t, big = 1) => {
    const dt = t - t0, L = 0.75; if (dt < 0 || dt > L + 0.3 || crownN >= CROWNS.length) return;
    const g = CROWNS[crownN++], u = clamp(dt / L); g.visible = true; g.position.set(p.x, 0, p.z);
    for (const m of g.children) {
      if (m.userData.disc) { const x = dt / (L + 0.3), r = big * (0.35 + 0.55 * Math.sqrt(clamp(x))) * (1 - clamp((x - 0.7) / 0.3)); m.scale.set(r, 1, r); m.position.y = 0.02; continue; }
      const a = m.userData.a, h = big * m.userData.h * sin(PI * u), r = big * (0.28 + 0.55 * Math.sqrt(u));
      m.visible = h > 0.02; m.scale.set(1, Math.max(0.01, h), 1); m.position.set(cos(a) * r, h / 2, sin(a) * r);
      m.rotation.set(0, -a + PI / 2, 0); m.rotateX(0.35 + 0.5 * u);                // the chunks lean outward as they fall
    }
    FXS().chips(v3(p.x, 0.05, p.z), t0, t, { kind: 'stone', color: 0xf4f8fb, n: 10, size: 0.09 * big, speed: 3.2 * big, up: 0.9, ground: -0.3, life: 0.9, bounce: 0, seed: 3 });
  };
  const FXS = () => E.FXS;
  // bubbles: small white puffs popping round a point every 0.18 s
  const bubbles = (p, t, r = 1.2, n = 3) => { for (let k = -6; k <= 0; k++) { const t0 = Math.floor(t / 0.18 + k) * 0.18; for (let j = 0; j < n; j++) {
    const h1 = Math.abs(sin(t0 * 91.7 + j * 13.1)), h2 = Math.abs(sin(t0 * 37.3 + j * 7.7)), a = h1 * TAU, rr = r * (0.3 + 0.7 * h2);
    FXS().chips(v3(p.x + cos(a) * rr, 0.0, p.z + sin(a) * rr), t0, t, { kind: 'stone', color: 0xeef6fa, n: 3, size: 0.11, speed: 1.4, up: 1, cone: 0.4, ground: -0.25, life: 0.5, bounce: 0, seed: Math.floor(t0 * 10) + j }); } } };

  // ================================================================================================ 35
  // "Then something huge moved under my feet." 77: Daniel in the water stops, looks DOWN (a dark shape slides under him);
  // 78: under water, his legs kicking at the top, the huge shape gliding below, its eyes light up
  shot(35, [
    { tag: 'top', mv: 'push', L: [SWIM.x, 0.3, SWIM.z], a: 68, e: 28, r: 3.7, push: 0.08, who: 'dan' },
    { at: 'moved', tag: 'under', mv: 'npush', L: [SWIM.x - 0.3, -1.1, SWIM.z + 0.9], a: 205, e: -20, r: 5.8, push: 0.12, floor: -60, low: true, fg: 'threat', who: 'dan' },
  ], (u, t) => {
    const ry = E.faceTo(SWIM, at(SWIM, 3.2, 0, 1.6));
    if (E.tagIs('top')) {
      STORM(SWIM); harborBoat();
      const down = tw(t, E.wd('huge') - 0.05, 0.18);
      swimmer('dan', SWIM, ry, t, { face: FD.worried, faces: [['huge', FD.fear]], headX: 0.32 * down, fast: 1 - 0.6 * down });
      // the shadow of the thing slides in under him (on the surface, low contrast first)
      // POLISH: it used to slide 8-12 u BEHIND him (never in frame); now it crosses the frame under him and is right below him on "huge"
      const cx = sin(68 * PI / 180), cz = cos(68 * PI / 180), dx = cz, dz = -cx, k = (t - E.wd('huge')) * 3.6;
      C.put('mshadow', v3(SWIM.x + dx * k - cx * 0.4, 0.02, SWIM.z + dz * k - cz * 0.4), Math.atan2(dx, dz), 1.1); shadowOp(0.3 + 0.3 * tw(t, 0.2, 0.6, 'linear'));
    } else {
      C.LOOK.under(SWIM); harborBoat(); surfU.visible = true; surfU.position.x = SWIM.x; surfU.position.z = SWIM.z;
      swimmer('dan', SWIM, (205 - 20) * PI / 180 + PI, t, { face: FD.fear, fast: 1.8, headX: 0.25 });   // facing the lens below him (heading = camera azimuth + PI)
      // the shape glides under him, right to left across the frame, 5 u down; two pale eyes light on its head
      const st = t - E.wd('moved'), sp = v3(SWIM.x + 12 - 5.5 * st, -6.2, SWIM.z + 3.5);
      C.put('shape', sp, SHAPE_RY, 0.5); C.MOV.shape.updateMatrixWorld(true);
      const m = C.mpt('shape', 'Mouth'), c = C.mpt('shape', 'Centre'), fw = m.clone().sub(c).setY(0).normalize(), sd = v3(-fw.z, 0, fw.x);
      if (st > 0.3) for (const k of [-1, 1]) FXS().glow(m.clone().addScaledVector(fw, -1.6).addScaledVector(sd, 1.3 * k).add(v3(0, 1.2, 0)), t, { color: 0xfff1b8, size: 1.1 * tw(st, 0.3, 0.12), k: 1.6 });
    }
  });

  // ================================================================================================ 36
  // "It was bigger than the whole dock." 79: the crane up from Daniel: a shadow wider than the dock slides under everything;
  // 80: from the water, the dock crowd steps back from the edge as one
  shot(36, [
    { tag: 'crane', mv: 'crane', L: [SWIM.x - 0.6, 0.2, SWIM.z], a: 0, e: 22, de: 36, r: 6, push: -0.7, fg: 'threat', who: 'dan' },
    { at: 'whole', tag: 'crowd', mv: 'push', L: [3.3, 2.75, 24.0], a: 95, e: 15, r: 7.6, push: 0.08, fg: 'crowd' },
  ], (u, t) => {
    STORM(A.dockEnd); harborBoat();
    const ry = E.faceTo(SWIM, at(SWIM, 3.2, 0, 1.6));
    if (E.tagIs('crane')) swimmer('dan', SWIM, ry, t, { face: FD.fear, fast: 1.6 });   // (off frame in the crowd shot)
    C.put('mshadow', v3(3.5, 0.02, 30 + 2.0 * t), 0.0, 3.4).rotation.y = PI / 2; shadowOp(0.62);
    const gasp = E.wd('whole') - 0.04 + 0.12;
    E.crowd('dock', [[0, 'look', { at: [SWIM.x, 0.5, SWIM.z], face: 'c_shock', react: 0.1 }], [gasp, 'flee', { from: [SWIM.x + 2, SWIM.z], speed: 2.4, face: 'c_terror', react: 0.08 }],
      [gasp + 0.45, 'look', { at: [SWIM.x, 0.5, SWIM.z], face: 'c_terror', react: 0.05 }]]);
  });

  // ================================================================================================ 37
  // "And it was coming up." 81: Daniel front, bubbles boiling up round him, the dark shape spreading under him (peril shake)
  shot(37, [
    // (story QA: at e 9 the shape lay edge-on on the dusk water and nothing visibly "came up". Now a high 3/4 (e 40) over
    // Daniel's face: the dark shape is centred under him and SPREADS past both frame edges while the bubbles boil)
    { tag: 'boil', mv: 'dolly', L: [SWIM.x, 0.3, SWIM.z], a: 112, e: 40, r: 5.6, push: 0.3, shake: 0.5, fg: 'threat', who: 'dan' },
  ], (u, t) => {
    STORM(SWIM); harborBoat();
    const ry = E.faceTo(SWIM, at(SWIM, 3.4, 0, -1.4)), back = 0.35 * t;
    swimmer('dan', at(SWIM, back * 0.6, 0, -back * 0.3), ry, t, { face: FD.fear, faces: [['coming', FD.scream]], fast: 2.0 });
    C.put('mshadow', v3(SWIM.x - 0.6, 0.02, SWIM.z + 0.3), -1.19, 0.55 + 0.9 * clamp(t / 1.0)); shadowOp(0.6 + 0.35 * clamp(t / 0.9));   // under him, growing as it rises
    bubbles(SWIM, t, 1.6, 3);
  });

  // ================================================================================================ 38
  // "Then a rope splashed down right next to me." 82: from the water, a rope flies out over the rail and arcs down;
  // 83: it smacks the water at his right, he turns his whole body to it
  const RAILB = at(MOOR, 0.85, 1.38, 0.3);              // a hand just behind the open-water rail (world, moored boat)
  const ropeLanded = (hand, endTo) => ropeAlong([hand, v3(HULL_X - 0.15, 0.03, hand.z + 0.1), v3(endTo.x, 0.03, endTo.z)], v3(1, 0, 0.35).normalize());
  shot(38, [
    { tag: 'fly', mv: 'push', L: [10.0, 0.9, 33.2], a: 118, e: 6, r: 6.4, push: 0.1, who: 'dan' },
    { at: 'splashed', tag: 'land', mv: 'push', L: [SWIM.x, 0.12, SWIM.z], a: 40, e: 6, r: 3.8, push: 0.09, who: 'dan' },
  ], (u, t) => {
    STORM(SWIM); harborBoat();
    const tl = E.wd('splashed') + 0.03, LAND = v3(SWIM.x - 0.3, 0.03, SWIM.z + 0.75);
    if (t < tl) ropeFlung(RAILB, v3(1, 0, 0.05).normalize(), clamp((t + 0.15) / (tl + 0.15)));
    else ropeLanded(RAILB, LAND);
    splash(LAND, tl, t, 0.7);
    const turn = tw(t, E.wd('right') - 0.12, 0.3, 'linear');
    const ry0 = E.faceTo(SWIM, at(SWIM, 3.0, 0, 2.2)), ry1 = E.faceTo(SWIM, at(SWIM, 0.4, 0, 3.0));
    swimmer('dan', SWIM, lerp(ry0, ry1, turn), t, { face: FD.fear, faces: [['next', FD.shock]], fast: 1.3 });
  });

  // ================================================================================================ 39
  // "While everyone was watching me, Mia had climbed onto Dad's new boat." 84: the crowd frozen at the edge staring down;
  // 85: Mia jumps from the dock edge down onto the deck; 86: she runs along the deck to the rope coil and snatches it
  const MIA_JUMP0 = v3(4.75, 1.55, 31.6), MIA_LAND = v3(7.75, 0.53, 31.6);
  const MIA_RAIL = v3(8.7, 0.53, 33.3);                 // where she throws from (RailSpotB of the moored boat)
  const COIL = v3(8.55, 0.56, 33.85);
  shot(39, [
    { tag: 'crowd', mv: 'pull', L: [3.6, 2.9, 26.0], a: 84, e: 4, r: 10.5, push: -0.08, fg: 'crowd' },
    { at: 'mia', tag: 'jump', mv: 'push', L: [6.4, 1.9, 31.6], a: 160, e: 10, r: 6.2, push: 0.08, who: 'mia' },
    { at: 'onto', tag: 'run', mv: 'push', L: [8.2, 1.5, 32.8], a: 62, e: 18, r: 4.8, push: 0.04, who: 'mia' },
  ], (u, t) => {
    STORM(MOOR); harborBoat();
    E.crowd('dock', [[0, 'look', { at: [SWIM.x, 0.4, SWIM.z], face: 'c_shock', react: 0 }]]);
    if (E.tagIs('crowd')) return;
    const tj = E.wd('mia') + 0.1, dj = 0.5;
    if (E.tagIs('jump')) {
      const x = clamp((t - tj) / dj), root = MIA_JUMP0.clone().lerp(MIA_LAND, x);
      E.M_('mia', root, -PI / 2, MV.jump(t, { t0: tj, h: 0.55, fwd: 0, dur: dj }), { face: FM.brave });
      return;
    }
    const q = miaRun39(t);
    if (q.walk) E.walkPath('mia', q.walk, t, q.o); else E.S('mia', q.p, q.ry, { t, face: FM.brave, mv: q.mv });
    if (!q.has) C.put('coil', COIL, 0.4); else C.hold('coil', 'mia', 'R', { s: 0.8 });
  });
  // her run on the deck (line-local t): from the landing spot to the coil, a bend to pick it up, stand with it
  const RUN39 = [[MIA_LAND.x, MIA_LAND.z], [8.25, 32.6], [8.4, 33.45]];
  const miaRun39 = t => { const t0 = AW(39, 'onto') - S0(39) - 0.08, o = { t0, speed: 7.5, run: 1, face: FM.brave };
    const q = MV.pathWalk(RUN39, t, o), L = Math.hypot(RUN39[1][0] - RUN39[0][0], RUN39[1][1] - RUN39[0][1]) + Math.hypot(RUN39[2][0] - RUN39[1][0], RUN39[2][1] - RUN39[1][1]);
    const tEnd = t0 + L / 7.5 + 0.05;
    if (t < tEnd) return { walk: RUN39, o, p: v3(q.x, 0.53, q.z) };
    const b = keys(t - tEnd, [[0, 0], [0.18, 1], [0.42, 1], [0.6, 0]]);
    return { p: v3(RUN39[2][0], 0.53, RUN39[2][1]), ry: E.faceTo(v3(RUN39[2][0], 0, RUN39[2][1]), v3(COIL.x, 0, COIL.z)), has: t - tEnd > 0.3, mv: { hip: 0.85 * b, aim: [['ArmR', 0.9 * b, 0, -0.1, 1]], verb: 'gesture' } };
  };

  // ================================================================================================ 40
  // "She threw me the rope." 87: Mia at the rail throws it overarm (a 0.12 s snap, then the held follow-through);
  // 88: Daniel grabs it with both hands
  shot(40, [
    { tag: 'throw', mv: 'arc', L: [MIA_RAIL.x, 1.45, MIA_RAIL.z], a: 30, e: 8, r: 4.6, pan: 8, roll: 6, push: 0.08, who: 'mia' },
    { at: 'rope', tag: 'grab', mv: 'push', L: [SWIM.x - 0.9, 0.7, SWIM.z], a: 28, e: 14, r: 5.0, push: 0.1, who: 'dan' },
  ], (u, t) => {
    STORM(MOOR); harborBoat();
    const tt = E.wd('threw') - 0.06;
    const miaRy = E.faceTo(MIA_RAIL, at(MIA_RAIL, 3, 0, 0.6));
    if (E.tagIs('throw')) {
      const k = tw(t, tt, 0.12, 'linear'), wind = tw(t, tt - 0.25, 0.12);
      E.S('mia', MIA_RAIL, miaRy, { t, face: FM.brave, mv: { aim: [['ArmR', lerp(lerp(0, 2.9, wind), 1.6, k), 0, 0.15], ['ArmL', 0.5 + 0.4 * k, 0, -0.2]], rot: [['Torso', -0.12 * k, 0.15 * (1 - k), 0]], verb: 'gesture' } });
      if (t < tt) C.hold('coil', 'mia', 'R', { s: 0.8 });
      else ropeFlung(E.handPos('mia', 'R'), v3(1, 0, 0.12).normalize(), clamp((t - tt) / 0.5));
      // Daniel small in the water beyond her
      swimmer('dan', SWIM, E.faceTo(SWIM, MIA_RAIL), t, { face: FD.fear });
    } else {
      const g = tw(t, E.wd('rope') - 0.08, 0.15);
      E.S('mia', MIA_RAIL, miaRy, { t, face: FM.brave, mv: haulMv(t) });
      const hand = fists('mia');
      E.S('dan', v3(SWIM.x, SWIM_Y, SWIM.z), E.faceTo(SWIM, at(SWIM, -0.6, 0, 2.0)), { t, face: FD.fear, faces: [['rope', FD.brave]], mv: g < 1 ? MV.mix(tread(t, 1.4), grip2(1), g) : grip2(1) });
      const dh = fists('dan');
      ropeAlong([hand, v3(HULL_X - 0.1, 0.03, 33.2), v3(dh.x - 0.6, 0.03, dh.z), dh.clone().lerp(v3(SWIM.x - 0.1, 0.03, SWIM.z + 0.6), 1 - g)]);
    }
  });

  // ================================================================================================ 41
  // "Climb, Daniel!" she screamed. 89: Mia over the rail hauling with both hands, shouting down (flaps on the quote only)
  SPK[own(41)] = 'mia';
  shot(41, [
    { tag: 'shout', mv: 'npush', L: [MIA_RAIL.x + 0.2, 1.45, MIA_RAIL.z], a: 116, e: 12, r: 4.2, push: 0.12, who: 'mia' },
  ], (u, t) => {
    STORM(MOOR); harborBoat();
    const quote = t < E.wd('she') - 0.06;
    E.S('mia', MIA_RAIL, E.faceTo(MIA_RAIL, at(MIA_RAIL, 3, 0, -0.2)), { t, face: FM.shout, say: quote ? { mode: 'flap', gesture: false } : undefined, mv: haulMv(t), headX: 0.22 });
    const hand = fists('mia');
    E.S('dan', v3(SWIM.x - 0.4, SWIM_Y, SWIM.z), E.faceTo(SWIM, MIA_RAIL), { t, face: FD.brave, mv: grip2(1) });
    const dh = fists('dan'); ropeAlong([hand, v3(HULL_X - 0.05, 0.4, 33.25), dh]);
  });

  // ================================================================================================ 42
  // "I climbed as fast as I could." 90: Daniel climbing hand over hand up the hull; 91: wide: the hull, Daniel halfway up,
  // Mia hauling, the water under him going dark
  shot(42, [
    { tag: 'climb', mv: 'push', get L() { return [HULL_X + 0.1, climbY(NOW()) + 1.35, CLIMB_Z]; }, a: 62, e: 14, r: 4.6, push: 0.08, who: 'dan', back: true },
    { at: 'fast', tag: 'wide', mv: 'npush', L: [9.6, 0.9, 33.0], a: 2, e: 16, r: 8.5, push: 0.12, who: 'dan' },
  ], (u, t) => {
    STORM(MOOR); harborBoat();
    danClimb(t, { face: FD.brave, faces: [['fast', FD.fear]] });
    const top = v3(9.0, 1.15, CLIMB_Z + 0.15);
    const dh = fists('dan');
    E.S('mia', v3(8.55, 0.53, 33.55), E.faceTo(v3(8.55, 0, 33.55), v3(HULL_X, 0, CLIMB_Z)), { t, face: FM.brave, faces: [['fast', FM.shout]], mv: haulMv(t) });
    const mh = fists('mia');
    ropeAlong([mh, top, dh]);
    if (E.tagIs('wide')) { const st = t - E.wd('fast'); C.put('mshadow', v3(11.6, 0.02, 33), PI / 2, 0.6 + 0.35 * st); shadowOp(0.55); bubbles(v3(11.2, 0, 33), t, 1.4, 2); }
  });

  // ================================================================================================ 43
  // "A giant mouth came up out of the water." 92: low over the surface below the hull: the water boils, foam spreads, his
  // legs dangle at the top; 93: the jaws rise out of the water (1.0 s linear), Daniel small on the hull above them
  const JAWS = v3(14.6, 0, 33.6);                       // QA: the jaws were smaller than the boat (scale 1.4): now 2.1, set 0.7 further out
  const jawsUp = T => lerp(-6.6, -1.4, tw(T, T_JAWS0 + 0.4, 0.6, 'quadOut')); // QA: it rose over the last frames of the line, as high as the rail: now up in 0.6 s, towering over the mast
  shot(43, [
    { tag: 'boil', mv: 'push', L: [10.8, 0.8, 32.9], a: 198, e: 7, r: 8.6, push: 0.1, who: 'dan', back: true },
    { at: 'came', tag: 'rise', mv: 'pull', L: [11.4, 2.6, 32.9], a: 188, e: 2, r: 8.4, push: -0.3, fg: 'threat', who: 'dan', low: true }, // QA: lower and tilted up: the jaws tower over the boat (the bottom half was empty water)
  ], (u, t) => {
    STORM(JAWS); harborBoat();
    const T = NOW();
    danClimb(t, { face: FD.fear, faces: [['came', FD.scream]] });
    E.S('mia', v3(8.55, 0.53, 33.55), E.faceTo(v3(8.55, 0, 33.55), v3(HULL_X, 0, CLIMB_Z)), { t, face: FM.fear, mv: haulMv(t) });
    ropeAlong([fists('mia'), v3(9.0, 1.15, CLIMB_Z + 0.15), fists('dan')]);
    const r = 1.8 + 3.4 * clamp((T - T_JAWS0) / 1.4);
    showFoam(JAWS, r); bubbles(JAWS, t, r * 0.8, 3);
    C.put('mshadow', v3(JAWS.x, 0.02, JAWS.z), PI / 2, 0.55 + 0.15 * clamp(T - T_JAWS0)); shadowOp(0.85 * (1 - tw(T, T_JAWS0 + 0.6, 0.5, 'linear'))); // gone once the jaws are out: they read against the water
    if (E.tagIs('rise')) { const j = C.put('jaws', at(JAWS, 0, jawsUp(T), 0), PI / 2, 2.1); splash(at(JAWS, 0, 0, 0), E.wd('came'), t, 1.6); }
  });

  // ================================================================================================ 44
  // "It snapped shut right where my feet had just been." 94: his feet at the top of the frame, the jaws SNAP shut just under
  // them (0.35 s, peril shake), he yanks his knees up; 95: high over the deck: Mia hauls him over the rail, he tumbles onto
  // his back on the deck
  const BITE = v3(12.5, 0, 32.9);                         // QA: scale 1.0 -> 1.5 (a giant mouth), 0.6 further out, the top still just under his feet
  shot(44, [
    { tag: 'snap', mv: 'push', L: [10.5, 1.8, 32.9], a: 190, e: 3, r: 7.6, push: 0.1, shake: 0.9, fg: 'threat', who: 'dan', low: true },
    { at: 'right', tag: 'deck', mv: 'arc', L: [8.3, 1.3, 33.0], a: 118, e: 34, r: 6.6, pan: -8, roll: -6, push: 0.08, who: 'dan' }, // QA: r 5.4 cut Mia's head off at the top (floating red boxes)
  ], (u, t) => {
    STORM(MOOR); harborBoat();
    const T = NOW();
    if (E.tagIs('snap')) {
      danClimb(t, { face: FD.scream });
      E.S('mia', v3(8.55, 0.53, 33.55), E.faceTo(v3(8.55, 0, 33.55), v3(HULL_X, 0, CLIMB_Z)), { t, face: FM.fear, mv: haulMv(t) });
      ropeAlong([fists('mia'), v3(9.0, 1.15, CLIMB_Z + 0.15), fists('dan')]);
      const k = tw(T, T_BITE, 0.35, 'quadIn'), sink = tw(T, T_BITE + 0.55, 0.5, 'quadIn');
      const j = C.put('jaws', at(BITE, 0, -3.1 - 2.7 * sink, 0), PI / 2, 1.5);
      j.getObjectByName('JawUpper').rotation.x = -0.3 * (1 - k); j.getObjectByName('JawLower').rotation.x = 0.3 * (1 - k);
      showFoam(BITE, 3.4); splash(at(BITE, 0, 0.3, 0), T_BITE + 0.33 - S0(44), t, 1.4);
      return;
    }
    // over the rail: falls backward (Mia pulled him by the hoodie) from the rail top onto the deck, lands on his back
    const t0 = E.wd('right') + 0.06;
    E.M_('dan', v3(8.95, 1.02, 32.95), -PI / 2, MV.fall(t, { t0, y0: 0.49, fwd: -1.15, sc: CH.dan.sc, land: 'back', teeter: 0, v0: 0.6 }),
      { faces: [[0, FD.fear], ['been', FD.shock]] });
    const pull = 1 - tw(t, t0 + 0.2, 0.25);
    E.S('mia', v3(7.7, 0.53, 34.3), E.faceTo(v3(7.7, 0, 34.3), v3(9.0, 0, 33.0)) + 0.2, { t, face: FM.brave, faces: [['been', FM.shock]], mv: { aim: [['ArmL', 1.35 * pull + 0.3, 0, 0.1], ['ArmR', 1.35 * pull + 0.3, 0, -0.1]], rot: [['Torso', 0.18 * pull, 0, 0]], hip: 0.25 * (1 - pull), verb: 'gesture' } });
    FXS().land(v3(7.8, 0.55, 32.95), t0 + 0.38, t, { big: 0.7, color: 0xd8d2c4 });
  });

  // ================================================================================================ 45
  // "Mia grabbed Dad's fishing knife and cut the rope that tied the boat to the dock." 96: Mia runs to the mast and snatches
  // the knife off the hatch; 97: insert, the knife up in her fist; 98: at the bow cleat she saws the line; 99: wide: the line
  // parts, the boat drifts off, a gap of water opens to the dock
  const KNIFE_DECK = v3(8.15, 0.6, 34.25), MIA_BOW = v3(7.75, 0.53, 35.2);
  const RUN45 = [[8.1, 32.4], [8.15, 33.75]];
  shot(45, [
    { tag: 'run', mv: 'push', L: [8.1, 1.4, 33.3], a: 62, e: 16, r: 5.0, push: 0.08, who: 'mia' },
    { at: 'knife', tag: 'knife', mv: 'push', L: [8.4, 2.0, 33.5], a: -138, e: -2, r: 2.5, fov: 55, push: 0.06, who: 'mia' },
    { at: 'cut', tag: 'saw', mv: 'push', L: [MIA_BOW.x - 0.2, 1.25, MIA_BOW.z], a: -58, e: 18, r: 4.3, push: 0.08, who: 'mia' },
    { at: 'boat', tag: 'part', mv: 'npush', L: [7.4, 1.1, 34.8], a: 58, e: 18, r: 9.5, push: 0.12, who: 'mia' },
  ], (u, t) => {
    STORM(MOOR); const b = harborBoat();
    const T = NOW();
    // Daniel on the deck behind, getting up on one elbow
    if (!E.tagIs('part') && !E.tagIs('knife')) E.S('dan', bp('DeckSpot2', 0.0).add(v3(-0.4, 0.22, 0)), -PI / 2, { t, lie: 1, face: FD.shock });
    if (E.tagIs('run')) {
      const t0 = 0.05, tEnd = t0 + 1.35 / 6.0, tg = E.wd('grabbed') - 0.05;
      if (t < tEnd) E.walkPath('mia', RUN45, t, { t0, speed: 6.0, run: 1, face: FM.brave });
      else { const bend = keys(t - tg, [[0, 0], [0.15, 1], [0.38, 1], [0.55, 0]]);
        E.S('mia', v3(RUN45[1][0], 0.53, RUN45[1][1]), PI, { t, face: FM.brave, mv: { hip: 0.9 * bend, aim: [['ArmR', 0.8 * bend + 0.6 * tw(t, tg + 0.4, 0.15), 0, -0.1, 1]], verb: 'gesture' } }); }
      if (t < tg + 0.2) C.put('knife', KNIFE_DECK, 0.3, 1.6, { rz: PI / 2 }); else C.hold('knife', 'mia', 'R', { s: 1.6 });
      return;
    }
    if (E.tagIs('knife')) {
      const up = tw(t, E.wd('knife') - 0.04, 0.15);
      E.S('mia', v3(8.15, 0.53, 33.75), 0.35, { t, face: FM.brave, mv: { aim: [['ArmR', 1.1 + 0.75 * up, 0, -0.2]], verb: 'gesture' } });   // up at the shoulder, clear of the boom
      C.hold('knife', 'mia', 'R', { s: 1.6 });
      return;
    }
    if (E.tagIs('saw')) {
      const s = sin(TAU * 4 * (t - E.wd('cut'))) * tw(t, E.wd('cut') + 0.05, 0.1);
      E.S('mia', MIA_BOW, PI / 2 + 0.25, { t, face: FM.shout, mv: { hip: 0.35, aim: [['ArmR', 1.15 + 0.22 * s, 0, -0.05], ['ArmL', 0.9, 0, 0.25]], verb: 'gesture' } });
      C.hold('knife', 'mia', 'R', { s: 1.6, ry: PI / 2 });
      E.S('dan', bp('DeckSpot2').add(v3(0, 0, 0.3)), PI, { t, face: FD.shock });
      return;
    }
    // part: Mia back from the bow with the knife up, Daniel up; the line whips apart
    const mpp = bp('CleatBow').setY(b.position.y + 1.13).add(v3(-0.25, 0, -0.55));
    E.S('mia', mpp, E.faceTo(mpp, v3(13, 0, 40)), { t, face: FM.brave, mv: { aim: [['ArmR', 2.2, 0, -0.1]], verb: 'gesture' } });
    C.hold('knife', 'mia', 'R', { s: 1.6 });
    E.S('dan', bp('DeckSpot2').add(v3(0, 0, 0.3)), PI + 0.3, { t, face: FD.shock });
    E.crowd('dock', [[0, 'look', { at: [MOOR.x, 1, MOOR.z], face: 'c_shock', react: 0 }]]);
  });

  // ================================================================================================ 46
  // "The wind filled the sail, and we started moving." 100: low on the deck under the sail: the sail drops and fills, Daniel
  // hauls the sheet, Mia at the mast; 101: wide alongside: the boat pulls away, the crowd surges to the dock edge
  shot(46, [
    { tag: 'sail', mv: 'arc', get L() { return P3(bw(boatAt(NOW()), 0.1, 1.13 + 1.35, 0.1)); }, get a() { return azOf(fwdOf(boatAt(NOW()).ry)) - 45; }, e: 18, r: 7.6, pan: 8, roll: 6, push: 0.08, who: 'dan' },
    { at: 'and', tag: 'away', mv: 'npush', get L() { return P3(boatAt(NOW()).p.clone().add(v3(-1.6, 1.3, -1.6))); }, a: 118, e: 10, r: 10.5, push: 0.12 },
  ], (u, t) => {
    STORM(MOOR); const b = harborBoat();
    const haul = sin(TAU * 1.6 * Math.max(0, t - E.wd('filled'))) * tw(t, E.wd('filled'), 0.1);
    E.S('dan', bp('DeckSpot2'), E.faceTo(bp('DeckSpot2'), bp('DeckSpot')), { t, face: FD.shock, faces: [['filled', FD.brave]], mv: { aim: [['ArmL', 1.9 + 0.35 * haul, 0, 0.2], ['ArmR', 1.9 - 0.35 * haul, 0, -0.2]], verb: 'gesture' } });
    const mp = bw(boatAt(NOW()), 1.45, 1.13, 0.5).setY(b.position.y + 1.13);
    E.S('mia', mp, E.faceTo(mp, bp('BowTip')) - 0.9, { t, face: FM.brave, faces: [['started', FM.laugh]], mv: { aim: [['ArmR', 2.2, 0, -0.1]], verb: 'gesture' } });
    C.hold('knife', 'mia', 'R', { s: 1.6 });
    if (E.tagIs('away')) {
      const ts = E.wd('and') + 0.1;
      E.crowd('dock', [[0, 'look', { at: [MOOR.x, 1, MOOR.z], face: 'c_shock', react: 0 }], [ts, 'walk', { dir: PI / 2, speed: 3.2, react: 0.25 }], [ts + 0.6, 'look', { at: [MOOR.x + 4, 1, MOOR.z + 4], face: 'c_shock', react: 0.2 }]]);
    }
  });

  // ================================================================================================ 47
  // "Stop them!" the mayor yelled. 102: the mayor on his crate points at the boat and yells (flaps on the quote); the guard
  // runs past behind him
  SPK[own(47)] = 'mayor';
  shot(47, [
    { tag: 'yell', mv: 'npush', L: [A.mayor.x, A.mayor.y + 1.75, A.mayor.z], get a() { return mayAz() + 85; }, e: 5, r: 4.6, push: 0.12, who: 'mayor' },
  ], (u, t) => {
    STORM(A.mayor); harborBoat();
    const T = NOW(), bt = boatAt(T).p, pt = tw(t, E.wd('stop') - 0.1, 0.15), b40 = (mayAz() + 40) * PI / 180;
    const ry = E.faceTo(A.mayor, at(A.mayor, sin(b40), 0, cos(b40)));   // the body turned 40 deg toward the lens, the left arm 40 deg out
    const quote = t < E.wd('the') - 0.06;
    // (story QA: c_furious has no open-mouth variant, so the flap never opened and he read as glaring, not yelling: the
    // quote now holds the open angry mouth, then the furious glare)
    E.S('mayor', A.mayor, ry, { t, face: quote ? 'c_angry_open' : FMAY.yell, mv: { aim: [['ArmL', 1.6, 0, -0.7, pt]], verb: 'gesture' } });
    E.walkPath('guard', [[-2.8, 27.5], [-2.2, 40]], t, { t0: 0.2, speed: 9, run: 1, face: C.FACE('guard').angry });
    E.crowd('dock', [[0, 'look', { at: [bt.x, 1, bt.z], face: 'c_shock', react: 0 }]]);
  });

  // ================================================================================================ 48
  // "Dad ran down the dock, yelling." 103: Dad sprints down the dock edge toward the lens (lead follow); 104: at the dock end,
  // arms out after the boat, yelling (no words: the mouth flaps)
  const DAD_END = v3(3.8, 1.55, 38.6);              // POLISH: 0.7 u back from the edge piles (they stood in front of his legs)
  const DADRUN = [[3.15, 29.6], [3.8, 33.5], [DAD_END.x, DAD_END.z]];   // POLISH: starts clear of the rope coil on the planks   // out of the front row, down the dock edge
  const dadRun48 = () => ({ t0: 0.12, speed: 10.4, run: 1 });
  const dadPathPt = st => { const t = st + E.subT('run'); const q = MV.pathWalk(DADRUN, t, dadRun48()); return [q.x, 1.55, q.z]; };
  shot(48, [
    { tag: 'run', mv: 'follow', path: st => dadPathPt(st), a: -12, e: 7, r: 6.8, push: 0.04, lead: true, off: [0, 1.4, 0], who: 'dad' },
    { at: 'yelling', tag: 'end', mv: 'push', L: [DAD_END.x, DAD_END.y + 1.85, DAD_END.z], get a() { return dadFaceAz() + 16; }, e: 10, r: 4.6, push: 0.1, who: 'dad' },
  ], (u, t) => {
    STORM(DAD_END); harborBoat();
    const T = NOW(), bt = boatAt(T).p;
    if (E.tagIs('run')) {
      E.walkPath('dad', DADRUN, t, { ...dadRun48(), face: FDAD.yell });
      E.crowd('dock', [[0, 'look', { at: [bt.x, 1, bt.z], face: 'c_shock', react: 0 }]]);
    } else {
      const st = t - E.wd('yelling'), out = tw(st, 0.02, 0.2);
      E.S('dad', DAD_END, E.faceTo(DAD_END, bt), { t, face: flap(t, E.wd('yelling'), 9, FDAD.yell, 'c_angry_open'), mv: { aim: [['ArmL', 1.25, 0, -0.5, out], ['ArmR', 1.25, 0, 0.5, out]], verb: 'gesture' } });
    }
  });
  const mayAz = () => { const bt = boatAt(NOW()).p; return Math.atan2(bt.x - A.mayor.x, bt.z - A.mayor.z) * 180 / PI; };
  const dadFaceAz = () => { const bt = boatAt(NOW()).p; return Math.atan2(bt.x - DAD_END.x, bt.z - DAD_END.z) * 180 / PI; };

  // ================================================================================================ 49
  // "But he wasn't yelling my name." 105: the two kids at the stern looking back at the dock (still), a slow pull
  const sternPair = b => { const st = bp('SternTip'), dk = bp('DeckSpot2'), side = v3(Math.sin(b.rotation.y), 0, Math.cos(b.rotation.y)); // boat-left (local +Z)
    const base = dk.clone().lerp(st, 0.55).setY(b.position.y + 1.13); return { dan: base.clone().addScaledVector(side, -0.58), mia: base.clone().addScaledVector(side, 0.58) }; };
  shot(49, [
    { tag: 'pair', mv: 'pull', get L() { return P3(bw(boatAt(NOW()), -1.9, 1.13 + 1.45, 0)); },
      get a() { const q = boatAt(NOW()); return azOf(fwdOf(q.ry).negate()) + 30; }, e: 11, r: 6.3, push: -0.08, who: 'dan' }, // QA: r 4.7 e 6 made the kids giants on a toy boat
  ], (u, t) => {
    STORM(MOOR); const b = harborBoat(); const p = sternPair(b), dock = v3(DAD_END.x, 0, DAD_END.z);
    E.S('dan', p.dan, E.faceTo(p.dan, dock), { t, face: FD.base, faces: [['name', FD.sad]] });
    E.S('mia', p.mia, E.faceTo(p.mia, dock), { t, face: FM.worried });
  });

  // ================================================================================================ 50
  // "He was yelling for his boat." 106: Dad reaching both arms after the hull, yelling; 107: insert: the DANIEL letters
  // sliding past, Dad small on the dock end behind them
  shot(50, [
    { tag: 'reach', mv: 'npush', L: [DAD_END.x, DAD_END.y + 1.85, DAD_END.z], get a() { return dadFaceAz() - 26; }, e: 10, r: 4.5, push: 0.12, who: 'dad' },
    { at: 'boat', tag: 'name', mv: 'insert', prop: () => nameBox(boatAt(NOW())), get a() { const q = boatAt(NOW()); return Math.atan2(-sin(q.ry), -cos(q.ry)) * 180 / PI - 28; }, e: 6 },
  ], (u, t) => {
    STORM(DAD_END); const b = harborBoat();
    const T = NOW(), bt = boatAt(T).p;
    const rch = tw(t, E.wd('he') - 0.05, 0.2);
    E.S('dad', DAD_END, E.faceTo(DAD_END, bt), { t, face: flap(t, E.wd('yelling') - 0.1, 9, FDAD.yell, 'c_angry_open'), mv: { aim: [['ArmL', 1.55, 0, -0.18, rch], ['ArmR', 1.55, 0, 0.18, rch]], rot: [['Torso', -0.08 * rch, 0, 0]], verb: 'gesture' } });
    if (E.tagIs('reach')) { const p = sternPair(b); E.S('dan', p.dan, E.faceTo(p.dan, DAD_END), { t, face: FD.sad }); E.S('mia', p.mia, E.faceTo(p.mia, DAD_END), { t, face: FM.worried }); }
  });

  // ================================================================================================ 51
  // "Mom just stood there and cried." 108: Mom in the front row, crying, the crowd's heads turning after the boat
  const MOM = v3(1.4, 1.55, 28.6);
  shot(51, [
    { tag: 'mom', mv: 'pull', L: [MOM.x, MOM.y + 1.8, MOM.z], a: 22, e: 5, r: 4.5, push: -0.1, who: 'mom' },
  ], (u, t) => {
    STORM(MOM); harborBoat();
    const bt = boatAt(NOW()).p;
    E.S('mom', MOM, E.faceTo(MOM, v3(bt.x, 0, bt.z)), { t, face: FMOM.tears, faces: [['cried', FMOM.cry]] });
    { const sb = Math.abs(Math.sin(2 * PI * 1.6 * t)); CH.mom.P.Torso.rotateX(0.07 * sb); CH.mom.P.Head.rotateX(0.06 * sb); } // QA: she sobs (she stood dead still)
    E.crowd('dock', [[0, 'look', { at: [bt.x - 3, 1, bt.z - 4], face: 'c_shock', react: 0 }], [E.wd('stood'), 'look', { at: [bt.x, 1, bt.z + 3], face: 'c_shock', react: 0.4 }]]);
  });

  // ================================================================================================ 52-58: the open sea at sunset
  // the boat sails north through the harbor mouth (gap at z 95) past the black rocks and the old wreck, then on into the sunset
  const SEAP = [[2.5, 70], [0.5, 95], [3, 120], [9, 160], [14, 225], [20, 330]];
  const SEAL = []; { let s = 0; SEAL.push(0); for (let k = 1; k < SEAP.length; k++) { s += Math.hypot(SEAP[k][0] - SEAP[k - 1][0], SEAP[k][1] - SEAP[k - 1][1]); SEAL.push(s); } }
  const seaPt = s => { let k = 1; while (k < SEAL.length - 1 && SEAL[k] < s) k++; const u = (s - SEAL[k - 1]) / (SEAL[k] - SEAL[k - 1]); return [lerp(SEAP[k - 1][0], SEAP[k][0], u), lerp(SEAP[k - 1][1], SEAP[k][1], u)]; };
  const SEA_V = 3.2, SEA_T0 = S0(52) - 6.5;              // at 3.2 u/s the bow passes the rocks (z ~100) on "rocks"
  const seaBoat = T => { const s = (T - SEA_T0) * SEA_V, q = seaPt(s), a = seaPt(Math.max(0, s - 1.5)), b2 = seaPt(s + 1.5); return { p: v3(q[0], 0, q[1]), ry: Math.atan2(-(b2[1] - a[1]), b2[0] - a[0]) }; };
  const sailing = (o = {}) => { const T = NOW(), q = seaBoat(T); const b = C.boat(q.p, q.ry, { t: T, bob: 1.2, sail: 'full', ...o }); return b; };
  const fwdOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));   // the bow direction
  const azOf = v => Math.atan2(v.x, v.z) * 180 / PI;          // camera azimuth of a direction
  const sternPos = () => { const b = C.MOV.boat; return { dan: bp('TillerSpot').add(fwdOf(b.rotation.y).multiplyScalar(0.15)).addScaledVector(v3(Math.sin(b.rotation.y), 0, Math.cos(b.rotation.y)), -0.6),
    mia: bp('TillerSpot').add(fwdOf(b.rotation.y).multiplyScalar(0.15)).addScaledVector(v3(Math.sin(b.rotation.y), 0, Math.cos(b.rotation.y)), 0.6) }; };

  // 52 "We sailed out past the rocks, and we never went back." 109: wide, the boat slides past the black rocks with the old
  // boat's two halves still on them; 110: ahead of the boat looking back: the town on its cliff shrinks (the big pull)
  shot(52, [
    { tag: 'rocks', mv: 'truck', path: st => { const q = seaBoat(S0(52) + st); return [q.p.x, 0, q.p.z]; }, a: -150, e: 20, r: 11, off: [0, 1.6, 0], push: 0.04, back: true },
    { at: 'and', tag: 'home', mv: 'pull', get L() { return P3(bw(seaBoat(NOW()), -1.5, 1.13 + 1.5, 0)); }, get a() { return azOf(fwdOf(seaBoat(NOW()).ry)) - 38; }, e: 14, r: 8, push: -0.45, back: true },
  ], (u, t) => {
    DUSK(A.gap); const b = sailing();
    C.put('broken', A.wreck, 0.6);
    const p = sternPos(); E.S('dan', p.dan, b.rotation.y - PI / 2 + PI, { t, face: FD.base }); E.S('mia', p.mia, b.rotation.y + PI / 2, { t, face: FM.base });
  });

  // 53 "I promised I'd save Mia." 111: the two of them sitting on the deck against the mast; Mia leans her head on his shoulder
  const sitPair = (b, lean) => { const m = bp('DeckSpot'), rgt = v3(Math.sin(b.rotation.y), 0, Math.cos(b.rotation.y)), f = fwdOf(b.rotation.y);
    const base = m.clone().addScaledVector(f, -0.55); const ry = E.faceTo(base, base.clone().addScaledVector(rgt, -3)); // facing the boat's right side (local -Z)
    return { dan: base.clone().addScaledVector(f, 0.56).setY(b.position.y + 1.13 + E.sitY('dan')), mia: base.clone().addScaledVector(f, -0.56).setY(b.position.y + 1.13 + E.sitY('mia')), ry, f }; };
  shot(53, [
    { tag: 'sit', mv: 'arc', get L() { const b = C.MOV.boat, q = seaBoat(NOW()); const m = q.p.clone().add(v3(0, 1.45, 0)); return P3(m); },
      get a() { const q = seaBoat(NOW()); return azOf(v3(Math.sin(q.ry), 0, Math.cos(q.ry)).multiplyScalar(-1)) - 30; }, e: 24, r: 4.4, pan: -8, roll: -6, push: 0.08, who: 'dan' },
  ], (u, t) => {
    DUSK(A.sailFar); const b = sailing({ bob: 0.6 }); const s = sitPair(b);
    const ln = tw(t, E.wd('save') - 0.1, 0.25);
    E.S('dan', s.dan, s.ry, { t, sit: 1, face: FD.base, faces: [['promised', FD.sad]], mv: { aim: [['ArmL', 0.5, 0, -0.05], ['ArmR', 0.5, 0, 0.05]] } });
    E.S('mia', s.mia, s.ry, { t, sit: 1, face: 'c_closed', mv: { aim: [['ArmL', 0.5, 0, -0.05], ['ArmR', 0.5, 0, 0.05]], rot: [['Torso', 0, 0, -0.26 * ln], ['Head', 0, 0, -0.3 * ln]], body: { x: 0.06 * ln } } });
  });

  // 54 "But she saved me first." 112: Mia sits up and grins, holding up the cut rope; Daniel laughs (two shoulder bounces)
  shot(54, [
    { tag: 'grin', mv: 'push', get L() { return P3(bw(seaBoat(NOW()), -1.05, 1.13 - 0.5 + 1.25, 0)); },
      get a() { const q = seaBoat(NOW()), k = 25 * PI / 180; return azOf(v3(-sin(q.ry) * cos(k) - cos(q.ry) * sin(k), 0, -cos(q.ry) * cos(k) + sin(q.ry) * sin(k))); }, e: 20, r: 3.6, push: 0.08, who: 'mia' },
  ], (u, t) => {
    DUSK(A.sailFar); const b = sailing({ bob: 0.6 }); const s = sitPair(b);
    const ts = E.wd('saved') - 0.08, upR = tw(t, ts, 0.2), lf = E.wd('first') - 0.05;
    const bounce = t > lf ? Math.max(0, sin(TAU * 3.2 * (t - lf))) * (t < lf + 0.63 ? 1 : 0) : 0;
    E.S('dan', s.dan, s.ry, { t, sit: 1, face: FD.base, faces: [['first', FD.laugh]], mv: { aim: [['ArmL', 0.5, 0, -0.05], ['ArmR', 0.5, 0, 0.05]], rot: [['Torso', -0.08 * bounce, 0, 0], ['Head', -0.12 * bounce, 0, 0]], body: { y: 0.05 * bounce } } });
    E.S('mia', s.mia, s.ry, { t, sit: 1, face: 'c_closed', faces: [['saved', FM.laugh]], mv: { aim: [['ArmL', lerp(0.5, 2.95, upR), 0, lerp(-0.05, 0.05, upR), 1], ['ArmR', 0.5, 0, 0.05]], verb: 'gesture' } });   // the outside hand straight UP (it went out past the frame edge)
    if (upR > 0) C.hold('coil', 'mia', 'L', { s: 0.7, ry: -PI / 2 });   // POLISH: turned so the coil sits on top of her fist, its loose tail no longer crosses her face
  });

  // 55 "Now it's just me and Mia." 113: high and pulling away: two kids alone on the open sea, Daniel at the tiller
  shot(55, [
    { tag: 'alone', mv: 'crane', get L() { return P3(seaBoat(NOW()).p.add(v3(0, 1, 0))); }, get a() { return azOf(fwdOf(seaBoat(NOW()).ry)) + 180 + 35; }, e: 20, de: 26, r: 7, ez: 'lin', who: 'dan', back: true },
  ], (u, t) => {
    DUSK(A.sailFar); const b = sailing({ tiller: 0.12 * sin(TAU * 0.5 * NOW()) });
    E.S('dan', bp('TillerSpot'), b.rotation.y + PI / 2 + PI, { t, face: FD.base, mv: { aim: [['ArmR', 0.7, 0, 0.1]], verb: 'gesture' } });
    E.S('mia', bp('BowTip').add(fwdOf(b.rotation.y).multiplyScalar(-0.9)).setY(b.position.y + 1.13), b.rotation.y - PI / 2 + PI, { t, face: FM.base });
  });

  // 56 "And Mia is eight." 114: the key MCU (lens 55): Mia, eight, looking up at her brother, a smile snaps on "eight"
  shot(56, [
    { tag: 'mcu', mv: 'push', get L() { return P3(bw(seaBoat(NOW()), 0.2, 1.13 + 1.45, -0.6)); }, get a() { return azOf(fwdOf(seaBoat(NOW()).ry).negate()) + 40; }, e: 4, r: 2.5, fov: 55, push: 0.06, who: 'mia' },
  ], (u, t) => {
    DUSK(A.sailFar); const b = sailing({ bob: 0.5 });
    const q = seaBoat(NOW()), f = fwdOf(q.ry), p = bw(q, 0.2, 1.13, -0.6).setY(b.position.y + 1.13);
    E.S('mia', p, E.faceTo(p, p.clone().addScaledVector(f, -3)), { t, face: 'c_neutral', faces: [['eight', 'happy']], headX: -0.22 });
  });

  // 57 "In seven years, Dad would've wanted a bigger boat." 115: Dad alone at the empty mooring at dusk, the cut line hanging
  // off the cleat; the key slips out of his hand; 116: insert: Mia's empty bed at home at night
  const DAD_MOOR = v3(3.9, 1.55, 33.7);             // POLISH: back from the edge piles, beside the cleat
  const BED_BOX = (() => { const n = C.node('bedroom', 'BlanketMia'); n.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(n); return [[b.min.x, b.min.y, b.min.z - 0.8], [b.max.x, b.max.y + 0.4, b.max.z]]; })();
  shot(57, [
    { tag: 'dad', mv: 'arc', L: [DAD_MOOR.x, DAD_MOOR.y + 1.85, DAD_MOOR.z], a: 72, e: 10, r: 4.6, pan: -8, roll: -6, push: 0.06, who: 'dad' },
    { at: 'dad', tag: 'bed', mv: 'insert', prop: () => BED_BOX, a: -28, e: 30 },
  ], (u, t) => {
    if (E.tagIs('dad')) {
      DUSK(DAD_MOOR);
      E.S('dad', DAD_MOOR, -PI / 2 + 0.25, { t, face: FDAD.stern, faces: [['years', FDAD.sad]], mv: { aim: [['ArmR', 0.55, 0, 0.05]], verb: 'gesture' } });
      const td = E.wd('years') - 0.05;
      if (t < td) C.hold('key', 'dad', 'R', { s: 1.4 });
      else { const hp = E.handPos('dad', 'R'), drop = hp.y - 1.57, f = clamp((t - td) / Math.sqrt(2 * drop / 9.8)); C.put('key', at(hp, 0.05 * f, -drop * f * f, 0), 0.6 + 2 * f, 1.4, { rx: f < 1 ? 3 * f : PI / 2 }); }
      // the cut line hanging off the dock cleat
      const ob = C.put('moor', DOCKCLEAT, 0.35, 1); ob.getObjectByName('RopeDock').rotation.z = -0.9; ob.getObjectByName('RopeBoat').visible = false;
      return;
    }
    C.LOOK.bedroom(A.bedMia);
  });

  const D58 = E.TIMING.total + 1.6 - S0(58);  // the last shot runs to the end of the video (TOTAL)
  // 58 "So we took this one." 117: behind the boat, low sun ahead: the kids at the stern look back at the lens and grin, then
  // turn to the horizon; the last 4 frames whip into shot 1 (the loop seam)
  shot(58, [
    // (QA: a 7 u stern follow made the boat a red box under two kids who then spun 180 deg; now the camera falls back and
    // rises as the boat sails on, the kids WAVE goodbye at the lens, and the boat shrinks into the sunset)
    { tag: 'go', mv: 'follow', path: st => { const q = seaBoat(S0(58) + st); return [q.p.x, 0, q.p.z]; }, a: 196, e: 12, r: 7.6, off: [0, 1.4, 0], push: -0.38, back: true },
    { at: (D58 - 0.14) / D58, tag: 'whip', mv: 'whip', path: null,
      get L() { return P3(seaBoat(NOW()).p.add(v3(0, 1.6, 0))); }, get a() { return azOf(fwdOf(seaBoat(NOW()).ry)) + 186; }, e: 9, r: 7.2, back: true },
  ], (u, t) => {
    DUSK(A.sailFar); const b = sailing();
    const p = sternPos(), back = b.rotation.y - PI / 2 + PI, wv = tw(t, 0.15, 0.25);
    E.S('dan', p.dan, back - 0.25, { t, face: FD.laugh, waveR: wv });
    E.S('mia', p.mia, back + 0.25, { t, face: FM.laugh, waveL: wv });
  });
}

// sound cues (absolute seconds); every source is on screen when it sounds
export function events(E, C) {
  const T = E.TIMING.timing, k = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const at = (i, w, n = 0) => { const W = (T[i].words || []).filter(o => k(o.w) === k(w)); return W[n] ? W[n].s : T[i].start; };
  const s0 = i => T[i].start - 0.05;
  return [
    { t: s0(35) + 0.05, id: 'amb', kind: 'night', dur: s0(52) - s0(35), g: 0.6 },      // the dark harbor under the whole escape (no birds)
    { t: at(35, 'huge') - 0.05, id: 'rumble', g: 0.7 },                                // the shadow under Daniel
    { t: at(36, 'whole') + 0.1, id: 'murmur', dur: 1.2, g: 0.8 },                      // the crowd steps back
    { t: at(37, 'coming') - 0.1, id: 'swell', g: 0.7 },                                // the bubbles boil up
    { t: at(38, 'rope'), id: 'whoosh', g: 0.5 },                                        // the rope flies over the rail
    { t: at(38, 'splashed') + 0.03, id: 'splash', g: 0.9 },                             // ... and smacks the water
    { t: at(39, 'mia') + 0.6, id: 'bodyfall', g: 0.4 },                                 // Mia lands on the deck
    { t: at(39, 'onto') + 0.0, id: 'step', s: 'wood', run: 1 }, { t: at(39, 'onto') + 0.22, id: 'step', s: 'wood', run: 1 },
    { t: at(40, 'threw') - 0.05, id: 'whoosh', g: 0.5 },                                // the throw
    { t: at(40, 'rope') - 0.02, id: 'shove', g: 0.4 },                                  // Daniel grabs the rope
    { t: at(42, 'climbed'), id: 'creak', g: 0.5 },                                       // rope on the rail
    { t: at(43, 'a') - 0.05, id: 'swell', g: 0.9 },                                     // the water bulges
    { t: at(43, 'came'), id: 'splash', g: 1.0 },                                         // the jaws break the surface
    { t: at(44, 'snapped') + 0.31, id: 'boom', g: 0.9 },                                 // SNAP (jaws in frame)
    { t: at(44, 'right') + 0.45, id: 'bodyfall', g: 0.8 },                               // Daniel lands on the deck
    { t: at(45, 'mia') + 0.05, id: 'step', s: 'wood', run: 1 }, { t: at(45, 'mia') + 0.2, id: 'step', s: 'wood', run: 1 },
    { t: at(45, 'cut') + 0.05, id: 'scratch', g: 0.7 },                                  // sawing the line
    { t: at(45, 'dock') - 0.05, id: 'clunk', g: 0.6 },                                   // the line parts
    { t: at(46, 'filled') - 0.1, id: 'creak', g: 0.8 },                                  // the sail fills (cloth flap)
    { t: at(46, 'and') + 0.1, id: 'murmur', dur: 1.0, g: 0.9 },                          // the crowd surges to the edge
    { t: at(47, 'stop') - 0.1, id: 'boots', g: 0.6 },                                    // the guard runs past behind
    { t: at(48, 'dad'), id: 'boots', g: 0.9 },                                           // Dad's boots on the planks
    { t: s0(52) + 0.05, id: 'amb', kind: 'dawn', dur: s0(57) - s0(52), g: 0.5 },         // the open sea at sunset
    { t: at(57, 'years') + 0.3, id: 'clunk', g: 0.35 },                                   // the key hits the planks
    { t: T[58].start - 0.05 + (E.TIMING.total + 1.6 - (T[58].start - 0.05)) - 0.16, id: 'whoosh', g: 0.6 }, // the loop whip
  ];
}
