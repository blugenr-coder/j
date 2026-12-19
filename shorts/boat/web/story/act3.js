// Video #4 "The Golden Ticket" - Act 3 (lines 38-58): the sign, the twist, the smash, the alarm, the trash-truck escape, the
// dump, the hug, the letters, the last line. Contract: docs/gt_scaffold.md. Shot list: docs/gt_shotlist.md (shots 74-110).
// Every sub-shot below: a camera v2 spec keyed to its cut word, people doing a real verb (walk / run / jump / fall / kneel /
// turn / recoil / hug / reach), faces that snap on beat words, mouth flaps on quoted words, and props / FX with on-screen sources.
// Staging that deviates from the shot list (and why) is listed in docs/gt_requests_act3.md.
export const FIRST = 38, LAST = 58;

export function install(E, C) {
  const { THREE, PI, v3, clamp, lerp, ease, SUB, SHOTS, SPK, CUR, CH, S, M_, walkPath, wd, MV, IX, FXS, crowd, gy, handPos } = E;
  const own = i => { if (i < FIRST || i > LAST) throw new Error(`act line ${i} outside ${FIRST}-${LAST}`); return i; };
  const seg = (t, a, b) => clamp((t - a) / Math.max(1e-3, b - a));
  const subStart = () => CUR.lt - CUR.st;                     // shot-local time of the current sub-shot's cut
  const tag = () => CUR.tag;
  const FR = C.FR;
  // set-local -> world, as arrays (camera specs) and vectors (staging)
  const at3 = k => (x, y, z) => [FR[k][0] + x, FR[k][1] + y, FR[k][2] + z];
  const vt3 = k => (x, y, z) => v3(FR[k][0] + x, FR[k][1] + y, FR[k][2] + z);
  const Ma = at3('M'), Mv = vt3('M'), Ha = at3('A'), Hv = vt3('A'), Xa = at3('H'), Xv = vt3('H'), Ka = at3('K'), Kv = vt3('K');
  const arr = v => [v.x, v.y, v.z];
  const pathOf = (fn) => st => { const q = fn(st + subStart()); return [q.x, q.y ?? 0, q.z]; };
  const chest = id => { const c = CH[id]; c.g.updateMatrixWorld(true); return c.P.Torso.localToWorld(v3(0, 0.5, -0.6)); };
  const head = id => { const c = CH[id]; c.g.updateMatrixWorld(true); return c.P.Head.getWorldPosition(v3(0, 0, 0)); };
  const RC = ['room.front', 'room.ceiling'];
  // the gate-front frames are dark with the look's own sun behind the wall: a sun from the poor side (+Z), high, for this frame
  const sunPoor = (f, d = [0.45, 0.85, 0.6]) => { E.sun.position.copy(f).add(v3(...d).setLength(80)); E.sun.target.position.copy(f); };
  // the heart monitors' screens glow (their own map as the emissive map), pulsing on the beat
  const monMats = []; C.S.room.traverse(n => { if (n.isMesh && n.material.name === 'MonitorScreen' && !monMats.includes(n.material)) monMats.push(n.material); });
  const mon0 = monMats.map(m => [m.emissive.clone(), m.emissiveIntensity, m.emissiveMap]);
  E.STAGE_RESET.push(() => monMats.forEach((m, k) => { m.emissive.copy(mon0[k][0]); m.emissiveIntensity = mon0[k][1]; m.emissiveMap = mon0[k][2]; }));
  const monitors = (t, k = 1) => { const ph = (t * 1.3) % 1; monMats.forEach(m => { if (m.map) { if (m.emissiveMap !== m.map) { m.emissiveMap = m.map; m.needsUpdate = true; } m.emissive.set(0xffffff); } else m.emissive.set(0x55ff88);
    m.emissiveIntensity = k * (0.6 + 1.2 * Math.exp(-ph * 8)); }); };

  // ---------------------------------------------------------------------------------------------- act-local props
  // a stack of envelopes on the kitchen table (line 54) and the letters in the line kids' hands (line 55)
  const paper = E.std(0xf4efe2, { roughness: 0.9 }), flap = E.std(0xe6dcc4, { roughness: 0.9 });
  const envStack = new THREE.Group(); E.world.add(envStack);
  const ENVS = [];
  for (let k = 0; k < 9; k++) { const e = E.addBox(envStack, [0.34, 0.025, 0.24], [0, 0.0125 + k * 0.026, 0], k % 2 ? paper : flap); e.rotation.y = (Math.sin(k * 7.3) * 0.18); e.castShadow = true; ENVS.push(e); }
  const sheet = E.addBox(E.world, [0.32, 0.01, 0.42], [0, 0, 0], paper); sheet.castShadow = true;
  const kidLetters = [];
  for (let k = 0; k < 8; k++) { const g = new THREE.Group(); const m = E.addBox(g, [0.26, 0.34, 0.01], [0, 0, 0], paper); m.castShadow = true; E.world.add(g); kidLetters.push(g); }
  // the beacon's beams glow additively (gt_assets_props §6)
  C.MOV.beacon.traverse(n => { if (n.isMesh && /AlarmBeam/.test(n.material.name)) { n.material.blending = THREE.AdditiveBlending; n.material.depthWrite = false; n.material.transparent = true; n.material.opacity = 0.45 * (n.material.opacity ?? 1); } }); // QA: softer beams (full-strength sweeps read as false cuts)
  E.STAGE_RESET.push(() => { envStack.visible = false; sheet.visible = false; for (const g of kidLetters) g.visible = false; });

  // ---------------------------------------------------------------------------------------------- room staging (lines 38-46)
  const LIE_MIA = Mv(-1.5, 1.24, -1.42), LIE_GIRL = Mv(2.1, 1.24, -1.55);
  const miaAsleep = (t, o = {}) => S('mia', LIE_MIA.clone().add(o.dp || v3(0, 0, 0)), 0, { t, lie: 1, face: o.face || 'sleep', blink: false, faces: o.faces });
  const girlAsleep = (t, o = {}) => S('pale', LIE_GIRL, 0, { t, lie: 1, face: o.face || 'sleep', blink: false });
  const signFlutter = (t, k = 1) => { const n = C.node('room', 'BedSign'); n.rotation.x = k * (0.06 * Math.sin(t * 9.1) + 0.03 * Math.sin(t * 15.7)); };
  const monitorBeat = t => {}; // the monitors are lit by the look; the heart pulse is drawn as a glow on the screen
  const monGlow = (name, t, k = 1) => monitors(t, k);
  // sit up out of the lying pose: the sitting body with its hips put on `hip`, rotated back about the hips by (1 - k) * 90 deg,
  // the legs swung back up by the same angle (so they stay flat on the mattress while the torso comes up)
  const sitUp = (id, hip, ry, k, o = {}) => {
    const ch = S(id, hip, ry, { t: CUR.lt, sit: 1, ...o });
    const ax = v3(Math.cos(ry), 0, -Math.sin(ry)); // the body's right (local +X)
    const ang = (1 - k) * PI / 2;
    ch.g.updateMatrixWorld(true);
    const piv = ch.P.Torso.localToWorld(v3(0, -1.0, 0));
    ch.g.position.add(hip.clone().sub(piv));
    ch.g.position.sub(hip).applyAxisAngle(ax, ang).add(hip);
    ch.g.rotateOnWorldAxis(ax, ang);
    E.addRot(ch.P.LegL, -ang, 0, 0); E.addRot(ch.P.LegR, -ang, 0, 0);
    return ch;
  };
  // ---- life pass: secondary motion stacked on a posed character (pose() rebuilds the joints every frame, so each call adds
  //      once). Call these right after the character's S / M_ / walkPath / IX.run.
  const rotJ = (id, j, x, y = 0, z = 0) => E.addRot(CH[id].P[j], x, y, z);
  const breath = (id, t, k = 1, hz = 0.45) => { const b = Math.sin(t * 2 * PI * hz + CH[id].ph * 5); rotJ(id, 'Torso', 0.03 * k * b); rotJ(id, 'Head', -0.025 * k * b); CH[id].g.position.y += 0.012 * k * b; };
  const sob = (id, t, k = 1, t0 = 0, hz = 1.6) => { if (t < t0) return; const x = t - t0, h = Math.pow(Math.max(0, Math.sin(x * 2 * PI * hz)), 4);
    rotJ(id, 'Torso', 0.08 * k * h, 0, 0.02 * k * Math.sin(x * 23)); rotJ(id, 'Head', 0.12 * k * h); CH[id].g.position.y += 0.035 * k * h; };
  const shakeNo = (id, t, t0, dur = 0.7, k = 1) => { const x = t - t0; if (x < 0 || x > dur) return; rotJ(id, 'Head', 0, 0.34 * k * Math.sin(x * 2 * PI * 3.2) * Math.sin(PI * x / dur), 0); };
  const tremble = (id, t, k = 1) => { rotJ(id, 'Torso', 0, 0, 0.022 * k * Math.sin(t * 41)); rotJ(id, 'Head', 0.025 * k * Math.sin(t * 37), 0.03 * k * Math.sin(t * 29), 0); };
  // aim a limb (its local -Y) at a world point, rotating it in world space (R6 shoulder frames are turned, local axes mislead)
  const aimW = (bone, to) => { bone.updateMatrixWorld(true); const qb = bone.getWorldQuaternion(new THREE.Quaternion()), p0 = bone.getWorldPosition(v3(0, 0, 0));
    const cur = v3(0, -1, 0).applyQuaternion(qb).normalize(), qr = new THREE.Quaternion().setFromUnitVectors(cur, to.clone().sub(p0).normalize());
    const qp = bone.parent.getWorldQuaternion(new THREE.Quaternion()); bone.quaternion.copy(qp.invert().multiply(qr).multiply(qb)); bone.updateMatrixWorld(true); };
  const glanceTo = (id, t, keys) => { let y = 0; for (const [t0, a, d = 0.18] of keys) y = lerp(y, a, IX.spr(t - t0, 1 / d, 0.6)); rotJ(id, 'Head', 0, y, 0); };

  // ---- 38 "New heart: tomorrow. From: Mia."  (74 the sign, BIG MOVE 5 / 75 punch-in on FROM: MIA / 76 Daniel's terror CU)
  SUB[own(38)] = [
    { tag: 'sign', mv: 'dolly', L: Ma(2.1, 1.27, -0.63), a: 0, e: 6, r: 2.7, push: 0.5 },
    { at: 'From', tag: 'from', L: Ma(2.1, 1.02, -0.63), a: 6, e: 3, r: 1.8, push: 0.2 },
    { at: 'Mia', tag: 'dan', L: Ma(2.0, 1.95, 0.75), a: 192, e: 2, r: 2.1, push: 0.14, roll: [2, -1] },
  ];
  SHOTS[38] = (u, t) => {
    C.LOOK.twist(Mv(1.0, 1.2, -1.0));
    girlAsleep(t); miaAsleep(t); signFlutter(t, tag() === 'from' ? 0.5 : 0.35);
    monGlow('MonitorGirl', t, 0.8);
    // Daniel at the foot of the girl's bed, reading; he flinches back from the sign on "Mia" (recoil)
    // (he is off frame in the two inserts) he flinches back a step from the sign on "Mia", hands up
    const P = Mv(2.0, 0, 0.75), tm = wd('Mia') - 0.05, k = IX.spr(t - tm, 5, 0.5);
    // life: a real recoil (hop back, arms fly up, cower), then a "no, no" head shake, heavy breathing and a tremble
    if (tag() === 'dan') {
      M_('dan', P, 0.1, MV.recoil(Math.min(t, tm + 0.3), { t0: tm, back: 0.5, h: 0.14, turn: 0.4 }), { face: 'c_gasp', faces: [['Mia', 'c_terror', null, { x: true }]], blink: false });
      shakeNo('dan', t, tm + 0.3, 0.8, 1); breath('dan', t, 1.6, 1.4); tremble('dan', t, 1.2); void k;
    }
  };

  // ---- 39 "The golden ticket was never for Mia."  (77 top-down orbit: the ticket slips from her fingers, Daniel comes to her side)
  const DAN_SIDE = Mv(-2.75, 0, -2.0);
  const sideWalk = [[FR.M[0] - 0.9, FR.M[2] + 0.4], [FR.M[0] - 2.9, FR.M[2] + 0.1], [DAN_SIDE.x, DAN_SIDE.z]];
  SUB[own(39)] = [{ tag: 'top', mv: 'orbit', L: Ma(-1.9, 1.2, -1.9), a: 200, e: 64, r: 6.4, pan: 18, cut: ['room.ceiling'] }];
  SHOTS[39] = (u, t) => {
    C.LOOK.twist(Mv(-1.5, 1.2, -2));
    miaAsleep(t); girlAsleep(t);
    monGlow('MonitorMia', t);
    walkPath('dan', sideWalk, t, { speed: 1.5, t0: 0.05, face: 'c_worried', faces: [['never', 'c_sad']] });
    // the ticket slides out of her hand and flutters down to the floor
    const t0 = wd('ticket') + 0.1, k = seg(t, t0, t0 + 1.1);
    const h0 = handPos('mia', 'R'), p = v3(lerp(h0.x, h0.x + 0.75, ease(k)) + 0.12 * Math.sin(k * 9), lerp(h0.y + 0.05, 0.02, k * k), lerp(h0.z, h0.z + 0.3, k));
    C.put('ticket', p, 0.4 + 2.2 * k, 1.1, { rx: -PI / 2 + (k < 1 ? 0.6 * Math.sin(t * 11) : 0), rz: k < 1 ? 0.5 * Math.sin(t * 7) : 0 });
  };

  // ---- 40 "It was for her heart."  (78 CU of her chest: Daniel's hand comes to rest over her heart; the heart beats as light)
  SUB[own(40)] = [{ tag: 'heart', L: Ma(-1.5, 1.4, -2.75), a: 0, e: 62, r: 2.5, push: 0.25, roll: [-2, 1], cut: ['room.ceiling'] }]; // QA: from above her feet: her sleeping face at the top, the beating heart-light on her chest, his hand on it
  SHOTS[40] = (u, t) => {
    C.LOOK.twist(Mv(-1.5, 1.2, -2.5));
    miaAsleep(t); girlAsleep(t);
    const pl = IX.empty(DAN_SIDE, -PI / 2 - 0.15);
    // life: the hand comes down and strokes small circles over her heart; he leans in, then sobs on "heart"; she breathes
    const rub = clamp(t - 0.5, 0, 9);
    pl.ik.push(IX.reach('L', { ch: CH.mia, at: [0.15 + 0.07 * Math.sin(rub * 5.5), 0.5 + 0.06 * Math.cos(rub * 5.5), -0.75] }, clamp(IX.spr(t - 0.05, 3.2, 0.6), 0, 1)));
    pl.pos.add(IX.fwd(pl.ry).multiplyScalar(0.12 * ease(seg(t, 0, 0.6))));
    S('dan', pl.pos, pl.ry, { t, ix: pl, face: 'c_sad', faces: [['heart', 'c_tears']], headX: -0.35 });
    sob('dan', t, 1.2, wd('heart') - 0.05); breath('dan', t, 1, 0.6);
    CH.mia.g.position.y += 0.015 * Math.sin(t * 2 * PI * 0.5);
    const beat = (t * 1.5) % 1;
    FXS.glow(Mv(-1.5, 1.58, -2.55), t, { size: 0.5, color: 0xff3355, k: 0.25 + 1.1 * Math.exp(-beat * 7) });
    monGlow('MonitorMia', t, 1.2);
  };

  // ---- 41 "That's why the doctor only listened to hearts."  (79 the doctor walks the hall, trucked / 80 callback: the stethoscope)
  const DOC_HALL = [[FR.A[0] + 12.5, 0.7], [FR.A[0] + 2.8, 0.7]], docO = { speed: 1.55, t0: -0.1 };
  const GF = v3(5, 0, -34.2); // gate front, morning (the line-9 callback)
  SUB[own(41)] = [
    { tag: 'hall', mv: 'truck', path: pathOf(t => MV.pathWalk(DOC_HALL, t, docO)), a: 90, e: 4, r: 6.2, off: [0, 1.5, 0], push: 0.3, roll: [6, 3], cut: ['hall.front', 'hall.ceiling'] },
    { at: 'listened', tag: 'steth', L: [5.45, 1.35, -33.5], a: -38, e: 6, r: 2.6, push: 0.22 },
  ];
  SHOTS[41] = (u, t) => {
    if (tag() === 'hall') {
      C.LOOK.twist(Hv(6, 1, 0));
      walkPath('doctor', DOC_HALL, t, { ...docO, face: 'evil' });
    } else {
      C.LOOK.morning(GF); sunPoor(GF);
      crowd('line', [[0, 'look', { at: [GF.x + 0.6, 1.0, GF.z + 0.7], react: 0.3 }]]);
      const tl = wd('listened') - 0.05, th = wd('hearts') - 0.05;
      // life: the cold stethoscope lands and Mia flinches (a shiver back, shoulders up), glances down at it, then at the doctor;
      // the doctor moves the chest piece spot to spot, head cocked, listening
      const fl = IX.spr(t - tl - 0.1, 7, 0.35) - IX.spr(t - tl - 0.45, 3, 0.7);
      const mia = S('mia', GF.clone().add(v3(-0.08 * fl, 0, 0.6 - 0.05 * fl)), PI - 0.35, { t, face: 'c_worried', faces: [['hearts', 'c_shock']] });
      rotJ('mia', 'Torso', -0.12 * fl); rotJ('mia', 'ArmL', 0, 0, -0.25 * fl); rotJ('mia', 'ArmR', 0, 0, 0.25 * fl);
      glanceTo('mia', t, [[tl + 0.05, 0.0], [tl + 0.35, -0.55], [th, -0.15]]); rotJ('mia', 'Head', 0.3 * clamp(fl) + 0.2 * ease(seg(t, tl + 0.3, tl + 0.5)) * (t < th ? 1 : 0));
      tremble('mia', t, clamp(fl) * 0.8); void mia;
      const sx = 0.05 + 0.13 * Math.sin((t - tl) * 3.3), sy = 0.42 + 0.1 * Math.sin((t - tl) * 4.7 + 1);
      const pl = IX.empty(GF.clone().add(v3(1.25, 0, 0.75)), PI / 2 + 0.25);
      pl.ik.push(IX.reach('L', { ch: CH.mia, at: [sx, sy, -0.75] }, clamp(IX.spr(t - tl + 0.15, 3.5, 0.6), 0, 1)));
      M_('doctor', pl.pos, pl.ry, MV.kneel(t, { t0: -1, kneel: 0.9 }), { ix: pl, face: 'evil', faces: [['hearts', 'happy']], headX: 0.25 });
      rotJ('doctor', 'Head', 0, 0, 0.18 * Math.sin(t * 2.2) + 0.12); rotJ('doctor', 'Torso', 0.04 * Math.sin(t * 3.1), 0, 0); breath('doctor', t, 0.8);
      C.hold('steth', 'doctor', 'L', { ry: PI / 2 });
    }
  };

  // ---- 42 "And that's why nobody ever writes home."  (81 night: Mom at the door, looks up the empty lane, turns back / 82 Daniel's tears)
  const HF = C.A.home.clone(); // 1.5 in front of the shack door (the door faces -X)
  const MOM_OUT = [[HF.x + 1.3, HF.z], [HF.x - 0.2, HF.z]];
  SUB[own(42)] = [
    { tag: 'mom', mv: 'pull', L: [HF.x - 0.2, 1.5, HF.z - 0.3], a: -62, e: 7, r: 5.2, push: -0.2 },
    { at: 'writes', tag: 'tears', L: Ma(1.6, 1.95, 0.5), a: 205, e: 3, r: 1.55, push: 0.18 },
  ];
  SHOTS[42] = (u, t) => {
    if (tag() === 'mom') {
      C.LOOK.night(HF);
      C.node('lane', 'HomeDoor').rotation.y += 1.3 * ease(seg(t, 0, 0.3));
      const tt = 0.35 + 1.4 / 1.6;
      if (t < tt) walkPath('mom', MOM_OUT, t, { speed: 1.6, t0: 0.35, face: 'worried' });
      else M_('mom', v3(HF.x - 0.2, 0, HF.z), -PI / 2, MV.lookAround(t, { t0: tt, seed: 3 }), { face: 'sad', lookAt: v3(HF.x - 4, 3, HF.z - 30), lookW: 0.9 });
    } else {
      C.LOOK.twist(Mv(1, 1.2, -1));
      girlAsleep(t); miaAsleep(t);
      M_('dan', Mv(1.6, 0, 0.5), 0, MV.turn(t, { t0: wd('writes') + 0.05, angle: 0.75, dur: 0.55 }), { faces: [['writes', 'c_tears']], face: 'c_sad', blink: false });
      // life: the head drops as it sinks in, then the sobs start (shoulders hitch), breathing heavy
      rotJ('dan', 'Head', 0.22 * ease(seg(t, wd('home') - 0.2, wd('home') + 0.3)), 0, 0.06 * Math.sin(t * 1.7));
      sob('dan', t, 1.3, wd('writes') + 0.35, 1.9); breath('dan', t, 1.3, 0.7);
    }
  };

  // ---- 43 "They can't."  (83 the one near-hold: high wide, Daniel small between the beds, sinks to his knees)
  SUB[own(43)] = [{ tag: 'wide', L: Ma(0.3, 0.9, -1.4), a: 14, e: 40, r: 7.2, push: 0.08, cut: RC }];
  SHOTS[43] = (u, t) => {
    C.LOOK.twist(Mv(0.3, 1, -1.5));
    girlAsleep(t); miaAsleep(t); monGlow('MonitorMia', t); monGlow('MonitorGirl', t, 0.8);
    M_('dan', Mv(0.3, 0, 0.1), PI, MV.kneel(t, { t0: wd("can't") - 0.05, dur: 0.75, bow: 0.4 }), { face: 'c_tears', blink: false });
    sob('dan', t, 1.4, wd("can't") + 0.5, 1.7); // the shoulders heave once he is down
    // the two sleepers breathe (slow chest rise), the only other life in the room
    CH.mia.g.position.y += 0.02 * Math.sin(t * 3.1); CH.pale.g.position.y += 0.02 * Math.sin(t * 2.7 + 1);
  };

  // ---- 44 "I grabbed a fire extinguisher and smashed the window."  (84 he yanks it off the wall and turns, raising it /
  //      85 hall side: the extinguisher bursts through the door window, the glass flies at the lens, BIG MOVE 6 + shake)
  const EXT_WALL = Mv(-1.35, 1.62, 3.83), DAN_EXT = Mv(-1.35, 0, 3.05), DAN_DOOR = Mv(-2.95, 0, 3.25);
  const PANE = Mv(-2.94, 1.95, 4.1);
  SUB[own(44)] = [
    { tag: 'grab', L: Ma(-1.5, 1.45, 3.0), a: 205, e: 6, r: 3.0, push: 0.18, roll: [-5, -2] },
    { at: 'smashed', tag: 'smash', mv: 'dolly', L: Ma(-2.94, 1.85, 4.1), a: 8, e: 3, r: 2.4, push: 0.4, shake: 0.6 },
  ];
  const shardRest = [];
  const shards = () => { if (!shardRest.length) { const ps = C.node('room', 'PaneShards'); ps.children.forEach(s => shardRest.push(C.node('room', s.name))); } return shardRest; };
  const smash = (t, ts) => { // ts: the impact (shot-local)
    if (t < ts) return;
    C.node('room', 'DoorPane').visible = false; C.node('room', 'PaneShards').visible = true;
    const dt = t - ts;
    shards().forEach((s, k) => {
      const h = n => E.hash(k + 1, n), r = new THREE.Vector3(s.position.x + 0.03, s.position.y + 0.06, 0).normalize();
      const vx = r.x * (0.8 + 1.4 * h(1)), vy = r.y * (0.8 + 1.4 * h(2)) + 1.0 * h(3), vz = 2.6 + 3.2 * h(4);
      const y = Math.max(-1.93, vy * dt - 4.9 * dt * dt);
      s.position.x += vx * dt; s.position.y += y; s.position.z += vz * Math.min(dt, 0.9);
      s.rotation.x += (h(5) - 0.5) * 14 * dt; s.rotation.y += (h(6) - 0.5) * 12 * dt;
    });
    FXS.chips(PANE.clone().add(v3(0, 0, 0.15)), ts, t, { kind: 'stone', n: 34, color: 0xdff4ff, size: 0.045, speed: 3.6, up: 0.35, dir: v3(0, 0.05, 0.9), ground: 0.01, life: 2.5 });
  };
  SHOTS[44] = (u, t) => {
    const ts = wd('smashed') + 0.14;
    if (tag() === 'grab') C.LOOK.twist(Mv(-1.4, 1.2, 2.5)); else C.LOOK.alarm(Mv(-2.9, 1.2, 4.5), ts + 0.3, t);
    girlAsleep(t); miaAsleep(t);
    const tg = wd('grabbed') + 0.02, tturn = wd('fire') - 0.08;
    if (tag() === 'grab') {
      if (t < tg + 0.12) { // reaching for it on the wall
        C.put('ext', EXT_WALL, PI);
        const pl = IX.empty(DAN_EXT, PI); pl.ik.push(IX.reach('R', EXT_WALL.clone().add(v3(0, 0.02, -0.08)), clamp(IX.spr(t - tg + 0.18, 5, 0.6), 0, 1)));
        S('dan', pl.pos, pl.ry, { t, ix: pl, face: 'c_worried', faces: [['grabbed', 'c_brave']] });
        glanceTo('dan', t, [[0, 0.7], [0.35, 0]]); breath('dan', t, 1.5, 1.3); // a look back at the beds, then at the bracket
      } else { // yanked off: he spins round to the room with it, hauling it up over his right shoulder
        const k = ease(seg(t, tturn, tturn + 0.42)), ry = lerp(PI, 0.3, k), up = ease(seg(t, tturn + 0.05, tturn + 0.5));
        const fw = v3(-Math.sin(ry), 0, -Math.cos(ry)), rt = v3(Math.cos(ry), 0, -Math.sin(ry));
        const pl = IX.empty(DAN_EXT, ry);
        pl.ik.push(IX.reach('R', DAN_EXT.clone().add(rt.clone().multiplyScalar(0.42)).add(fw.clone().multiplyScalar(0.25 - 0.1 * up)).add(v3(0, lerp(1.0, 2.35, up), 0)), 1));
        S('dan', pl.pos, pl.ry, { t, ix: pl, face: 'c_brave', faces: [['extinguisher', 'c_angry_open']] });
        C.hold('ext', 'dan', 'R', { flip: up > 0.5 });
      }
    } else {
      // swing: wind-up overhead, then both hands drive forward into the pane at ts
      const w = clamp(IX.spr(t - ts + 0.16, 6, 0.55), 0, 1.1);
      const pl = IX.empty(DAN_DOOR, PI);
      pl.ik.push(IX.reach('R', PANE.clone().add(v3(0.05, -0.15, -0.3 + 0.35 * clamp(w))), clamp(w)));
      pl.ik.push(IX.reach('L', PANE.clone().add(v3(-0.15, -0.25, -0.35 + 0.3 * clamp(w))), clamp(w) * 0.9));
      S('dan', pl.pos, pl.ry, { t, ix: pl, armsUp: 1 - clamp(w), face: 'c_angry_open', faces: [['window', 'c_scream']], blink: false });
      C.hold('ext', 'dan', 'R', { flip: true });
      smash(t, ts);
    }
  };

  // ---- 45 "Alarms started screaming."  (86 the red beacon spins on the hall ceiling / 87 the hall in red: a nurse and a guard RUN in)
  const BEACON = Hv(2.0, 3.58, -1.2);
  SUB[own(45)] = [
    { tag: 'beacon', L: arr(BEACON.clone().add(v3(0, -0.25, 0))), a: 25, e: -38, r: 1.7, push: 0.18 },
    { at: 'screaming', tag: 'hall', mv: 'pull', L: Ha(6.5, 1.3, 0), a: -90, e: 5, r: 8.5, push: -0.18, roll: [3, 5] },
  ];
  const RUN_N = [[FR.A[0] + 13.5, 0.6], [FR.A[0] + 2.5, 0.2]], RUN_G = [[FR.A[0] + 14.5, -0.7], [FR.A[0] + 3.5, -0.9]];
  SHOTS[45] = (u, t) => {
    C.LOOK.alarm(Hv(3, 1.2, 0), 0, t);
    const sp = C.MOV.beacon.getObjectByName('Spin');
    C.put('beacon', BEACON, 0, 1.6, { rx: PI }); if (sp) sp.rotation.y = t * 1.25 * PI; // QA: 0.6 rev/s; at 2 rev/s the additive beams swept the frame every frame and read as flashes / false cuts
    E.red.position.copy(BEACON).add(v3(Math.cos(t * 1.25 * PI) * 1.2, -0.8, Math.sin(t * 1.25 * PI) * 1.2));
    const tr = wd('screaming') - 0.45;
    C.node('hall', 'EndDoorL').rotation.y = -1.2 * ease(seg(t, tr - 0.1, tr + 0.1)); C.node('hall', 'EndDoorR').rotation.y = 1.2 * ease(seg(t, tr - 0.1, tr + 0.1));
    walkPath('nurse', RUN_N, t, { speed: 4.6, t0: tr, run: 1, face: 'shock' });
    walkPath('guard2', RUN_G, t, { speed: 5.0, t0: tr + 0.12, run: 1, face: 'c_angry' });
  };

  // ---- 46 "Mia, wake up! Run!" I yelled.  (88 he shakes her by the shoulders, yelling / 89 her eyes snap open, she sits up /
  //      90 he pulls her off the bed and they run out of the door)
  SPK[own(46)] = 'dan';
  const MIA_HIP = Mv(-1.5, 1.38, -2.75);
  const RUN46D = [[FR.M[0] - 2.75, FR.M[2] - 1.6], [FR.M[0] - 2.95, FR.M[2] + 3.0], [FR.M[0] - 2.95, FR.M[2] + 7.2]];
  const RUN46M = [[FR.M[0] - 2.1, FR.M[2] - 2.6], [FR.M[0] - 2.25, FR.M[2] + 1.9], [FR.M[0] - 2.85, FR.M[2] + 3.7], [FR.M[0] - 2.9, FR.M[2] + 7.0]];
  const r46 = () => ({ d: { speed: 4.2, t0: wd('Run') - 0.12, accel: 0.15 }, m: { speed: 4.0, t0: wd('Run') - 0.02, accel: 0.15 } });
  SUB[own(46)] = [
    { tag: 'shake', L: Ma(-2.0, 1.65, -2.85), a: 62, e: 14, r: 2.9, push: 0.18 },
    { at: 'wake', tag: 'wake', L: Ma(-1.5, 1.95, -2.3), a: 12, e: 14, r: 3.9, push: 0.18 }, // QA: wider, so her sit-up does not fill the frame (read as a false cut)
    { at: 'Run', tag: 'run', mv: 'panf', P: Ma(1.8, 2.0, 1.2), path: pathOf(t => MV.pathWalk(RUN46D, t, r46().d)), off: [0, 1.2, 0], roll: [-3, -1] },
  ];
  SHOTS[46] = (u, t) => {
    C.LOOK.alarm(Mv(-1.5, 1.2, -1), -1, t);
    girlAsleep(t);
    const twk = wd('wake') + 0.06;
    if (tag() === 'shake') {
      // life: a real two-handed shake (about 4 Hz, big enough to read), her head lolling with it, his whole body pumping
      const ph = t * 2 * PI * 4.2, sh = Math.sin(ph) * 0.1;
      miaAsleep(t, { dp: v3(sh, 0.03 * Math.abs(Math.sin(ph)), 0) }); rotJ('mia', 'Head', 0, 0, 0.3 * Math.sin(ph - 0.9));
      const pl = IX.empty(DAN_SIDE.clone().add(v3(0, 0, -0.55)), -PI / 2);
      pl.ik.push(IX.reach('R', { ch: CH.mia, at: [0.85, 0.8, -0.4] }, 1), IX.reach('L', { ch: CH.mia, at: [-0.85, 0.8, -0.4] }, 1));
      pl.pos.add(v3(sh * 0.6, 0, 0));
      S('dan', pl.pos, pl.ry, { t, ix: pl, face: 'c_scream', say: { mode: 'flap', gesture: false }, blink: false });
      rotJ('dan', 'Torso', 0.06 * Math.sin(ph + 0.4)); rotJ('dan', 'Head', 0.05 * Math.sin(ph + 1.2));
    } else if (tag() === 'wake') {
      const k = ease(seg(t, twk, twk + 0.35));
      sitUp('mia', MIA_HIP, PI, k, { face: 'sleep', faces: [['wake', 'c_gasp', null, { x: true }]], blink: false });
      // he grabs her shoulder and tugs her toward the door (no arm thrown at the lens)
      const tug = IX.spr(t - twk - 0.2, 4, 0.5), pl = IX.empty(DAN_SIDE.clone().add(v3(0, 0, -0.55 + 0.25 * clamp(tug))), -PI / 2 - 0.3 + 0.5 * clamp(tug));
      pl.ik.push(IX.reach('R', { ch: CH.mia, at: [0.85, 0.9, -0.2] }, clamp(IX.spr(t - 0.05, 4, 0.6), 0, 1)));
      S('dan', pl.pos, pl.ry, { t, ix: pl, face: 'c_scream', say: { mode: 'flap', gesture: false } });
      rotJ('dan', 'Torso', -0.12 * clamp(tug), 0.2 * clamp(tug)); tremble('mia', t, 1); breath('dan', t, 1.5, 1.3);
    } else {
      const R = r46();
      C.node('room', 'RoomDoor').rotation.y = 1.3 * ease(seg(t, wd('Run') + 0.15, wd('Run') + 0.45));
      walkPath('dan', RUN46D, t, { ...R.d, run: 1, face: 'c_brave', say: { mode: 'flap', gesture: false } });
      walkPath('mia', RUN46M, t, { ...R.m, run: 1, face: 'c_terror' });
    }
  };

  // ---- 47 "Stop those kids!" the doctor yelled.  (91 low angle: the doctor points and shouts / 92 the chase: the kids sprint at
  //      the lens, two guards charging behind them, the camera retreating, peril shake 2)
  SPK[own(47)] = 'doctor';
  const DOC47 = Hv(-9.5, 0, 0.2);
  const K47D = [[FR.A[0] - 3.5, 0.6], [FR.A[0] + 10, 0.6]], K47M = [[FR.A[0] - 4.2, -0.4], [FR.A[0] + 10, -0.4]];
  const G47A = [[FR.A[0] - 12, 0.9], [FR.A[0] + 8, 0.9]], G47B = [[FR.A[0] - 12.8, -0.8], [FR.A[0] + 8, -0.8]];
  const o47 = () => { const t0 = wd('the') - 0.6; return { d: { speed: 5.0, t0 }, m: { speed: 4.8, t0: t0 + 0.05 }, a: { speed: 6.2, t0 }, b: { speed: 6.0, t0: t0 + 0.1 } }; };
  SUB[own(47)] = [
    { tag: 'doc', L: arr(DOC47.clone().add(v3(0.3, 2.3, 0))), a: 72, e: -16, r: 3.4, push: 0.2 },
    { at: 'the', tag: 'chase', mv: 'pull', L: Ha(2.5, 1.2, 0), a: 90, e: 5, r: 7.5, push: -0.2, shake: 0.4 },
  ];
  SHOTS[47] = (u, t) => {
    C.LOOK.alarm(Hv(-2, 1.2, 0), -1, t);
    const td = wd('Stop') - 0.1;
    // life: he storms two steps forward into the shout, the whole body jabbing with each word, then stays leaning in, panting
    const st47 = ease(seg(t, td - 0.15, td + 0.35)), DP47 = DOC47.clone().add(v3(0, 0, 0.2 * st47));
    M_('doctor', DP47, -PI / 2, MV.pointShout(t, { t0: td, dir: [0, 0.1, 1], dur: 1.0 }), { face: 'c_angry_open', say: { mode: 'flap', gesture: false } });
    rotJ('doctor', 'Torso', -0.08 * Math.max(0, Math.sin((t - td) * 2 * PI * 2.2)) * (t > td && t < td + 1.0 ? 1 : 0)); breath('doctor', t, 1.6, 1.3);
    const O = o47();
    walkPath('guard1', G47A, t, { ...O.a, run: 1, face: 'c_angry' });
    walkPath('guard2', G47B, t, { ...O.b, run: 1, face: 'c_angry' });
    if (tag() === 'chase') {
      walkPath('dan', K47D, t, { ...O.d, run: 1, face: 'c_terror' });
      walkPath('mia', K47M, t, { ...O.m, run: 1, face: 'c_terror' });
    }
  };

  // ---- 48 "Out back, the trash truck was rolling toward the gate."  (93 the back door bursts open, they run out, night /
  //      94 trucked alongside: the trash truck rolls out, the kids sprint after it and draw alongside, peril shake 3)
  const BD = C.A.backDoor; // (-4, 0.2, -12.2) local: just outside the staff door
  const OUT48D = [[BD.x + 0.6, BD.z + 1.0], [BD.x - 0.3, BD.z - 2.2], [BD.x - 2.5, BD.z - 5.0]];
  const OUT48M = [[BD.x + 1.2, BD.z + 1.3], [BD.x + 0.4, BD.z - 1.8], [BD.x - 1.7, BD.z - 4.9]];
  const TRK_Z = FR.H[2] - 20.5, TRK_V = 3.2; // the truck's lane in the yard, heading -X toward the yard exit
  const truckX48 = t => FR.H[0] + 6 - TRK_V * (t - wd('the', 0)); // absolute-ish within line 48
  const SPR48D = [[FR.H[0] + 13, TRK_Z - 2.4], [FR.H[0] - 30, TRK_Z - 2.4]], SPR48M = [[FR.H[0] + 14.2, TRK_Z - 3.4], [FR.H[0] - 30, TRK_Z - 3.4]];
  const o48 = () => { const t0 = wd('the') - 0.06; return { d: { speed: 5.4, t0 }, m: { speed: 5.3, t0: t0 + 0.04 } }; };
  const wheels = (tk, dist) => { for (const n of ['WheelF_L', 'WheelF_R', 'WheelR1_L', 'WheelR1_R', 'WheelR2_L', 'WheelR2_R']) { const w = tk.getObjectByName(n); if (w) w.rotation.x = dist / 0.6; } };
  SUB[own(48)] = [
    { tag: 'out', mv: 'panf', P: [BD.x - 3.6, 1.5, BD.z - 6.2], path: pathOf(t => MV.pathWalk(OUT48D, t, { speed: 4.6, t0: 0.08 })), off: [0, 1.1, 0], roll: [6, 3] },
    { at: 'the', tag: 'truck', mv: 'truck', path: pathOf(t => MV.pathWalk(SPR48D, t, o48().d)), rel: false, a: 180, e: 5, r: 7.0, off: [0, 1.3, 0], shake: 0.5 }, // QA: absolute side angle (the runner starts at rest, so the travel heading was 0 for 3 frames: a front-on flash frame)
  ];
  SHOTS[48] = (u, t) => {
    C.LOOK.night(Xv(0, 0, -18));
    const tk = C.put('truck', v3(truckX48(t), 0.05, TRK_Z), -PI / 2); wheels(tk, (FR.H[0] + 6 - truckX48(t)));
    if (tag() === 'out') {
      C.node('hospital', 'BackDoor').rotation.y = -1.4 * ease(seg(t, 0.0, 0.15));
      walkPath('dan', OUT48D, t, { speed: 4.6, t0: 0.08, run: 1, face: 'c_terror' });
      walkPath('mia', OUT48M, t, { speed: 4.4, t0: 0.14, run: 1, face: 'c_terror' });
    } else {
      const O = o48();
      walkPath('dan', SPR48D, t, { ...O.d, run: 1, face: 'c_brave' });
      walkPath('mia', SPR48M, t, { ...O.m, run: 1, face: 'c_terror' });
    }
  };

  // ---- 49 "We jumped into the garbage and held our breath."  (95 behind the truck: both JUMP into the hopper / 96 MCU inside the
  //      garbage: they pinch their noses and duck down)
  const T49V = 2.2, T49Z = FR.H[2] - 21, T49X0 = FR.H[0] - 14;
  const truckX49 = t => T49X0 - T49V * t;
  // the truck rides on its springs (a bounce and a little roll), so everyone in the hopper jolts with it
  const bump49 = t => 0.03 * Math.sin(t * 12.5) + 0.02 * Math.sin(t * 7.1 + 1) + 0.04 * Math.max(0, Math.sin(t * 2.3)) ** 8;
  const truck49 = t => { const tk = C.put('truck', v3(truckX49(t), 0.05 + bump49(t), T49Z), -PI / 2); tk.rotation.x += 0.012 * Math.sin(t * 5.3); wheels(tk, T49V * t + 40); return tk; };
  const ride = (tk, n) => { tk.updateMatrixWorld(true); return tk.getObjectByName(n).getWorldPosition(v3(0, 0, 0)); };
  // a jump from behind the moving truck into the hopper: x travels with the truck plus the leap; y rises to the garbage
  const jumpIn = (id, t, tj, lane, dur = 0.62) => {
    const k = seg(t, tj, tj + dur), rear = truckX49(t) + 5.4;
    const x0 = truckX49(tj) + 6.6, land = truckX49(t) + 2.95;
    const x = t < tj ? x0 - (T49V + 0.4) * (t - tj) : lerp(x0 - T49V * (t - tj), land, ease(k));
    const y = lerp(0.02, 1.45, ease(k));
    return { p: v3(x, y, T49Z + lane), k, rear };
  };
  SUB[own(49)] = [
    { tag: 'jump', mv: 'follow', path: st => { const tt = st + subStart(); return [truckX49(tt) + 6.0, 0, T49Z]; }, a: 140, e: 14, r: 6.2, off: [0, 1.4, 0] },
    { at: 'and', tag: 'hide', get L() { const tt = CUR.lt; return [truckX49(tt) + 2.9, 2.6, T49Z]; }, a: 75, e: 14, r: 3.0, push: 0.18, roll: [-5, -2] },
  ];
  SHOTS[49] = (u, t) => {
    C.LOOK.night(v3(truckX49(t), 0, T49Z));
    const tk = truck49(t);
    const tj = wd('jumped') - 0.12;
    if (tag() === 'jump') {
      for (const [id, lane, dt, f] of [['dan', 0.5, 0, 'c_scream'], ['mia', -0.5, 0.08, 'c_scream']]) {
        const J = jumpIn(id, t, tj + dt, lane);
        const vr = T49V + 0.4, xs = truckX49(tj + dt) + 6.6;
        if (t < tj + dt - 0.18) walkPath(id, [[xs + vr * (tj + dt + 10), T49Z + lane], [xs - 60, T49Z + lane]], t, { speed: vr, t0: -10, run: 1, face: 'c_brave' });
        else M_(id, J.p, -PI / 2, MV.jump(t, { t0: tj + dt, h: 0.75, fwd: 0, dur: 0.62 }), { face: f });
      }
    } else {
      const th = wd('held') - 0.05, duck = 0.45 * ease(seg(t, th, th + 0.35));
      for (const [id, n, ry] of [['dan', 'RideSpot0', -PI / 2 - 0.5], ['mia', 'RideSpot1', -PI / 2 - 0.9]]) {
        const hp = ride(tk, n), hip = CH[id].sc * 2.0;
        const pl = IX.empty(v3(hp.x, hp.y - hip - duck, hp.z), ry);
        pl.ik.push(IX.reach('R', { ch: CH[id], at: [0.15, 1.55, -0.75] }, clamp(IX.spr(t - th + 0.25, 4, 0.6), 0, 1)));
        S(id, pl.pos, pl.ry, { t, ix: pl, face: 'c_worried', faces: [['held', 'c_sad']], blink: false });
        // life: eyes over the rim (a look back at the hospital, then at each other) before ducking; jolting, breathing hard
        glanceTo(id, t, id === 'dan' ? [[0, 0.6], [0.45, -0.4], [th, 0]] : [[0, -0.5], [0.3, 0.45], [th + 0.1, 0]]);
        rotJ(id, 'Torso', 0.05 * Math.sin(t * 12.5 + (id === 'dan' ? 0 : 1)), 0, 0.03 * Math.sin(t * 5.3)); breath(id, t, 1.4, 1.5);
      }
    }
  };

  // ---- 50 "Nobody ever checks the garbage."  (97 the gate guard holds his nose and waves the truck through, the gate opens /
  //      98 top-down: the truck rolls through the gate beneath the lens; only garbage and a blue sleeve)
  const G50 = v3(-6.4, 0, -36.2);
  const truckZ50 = t => -50 + 3.0 * t;
  SUB[own(50)] = [
    { tag: 'guard', L: arr(G50.clone().add(v3(0.9, 1.7, 0.3))), a: 58, e: 5, r: 4.8, push: 0.15 },
    { at: 'garbage', tag: 'top', mv: 'orbit', get L() { return [0, 2.2, truckZ50(CUR.lt) - 2.9]; }, a: 30, r: 6.5, pan: 20 },
  ];
  SHOTS[50] = (u, t) => {
    C.LOOK.night(v3(-3, 0, -38));
    const ga = 1.25 * ease(seg(t, 0.15, 1.2));
    C.node('gate', 'GateL').rotation.y = ga; C.node('gate', 'GateR').rotation.y = -ga;
    C.node('booth', 'Boom').rotation.z = 1.3 * ease(seg(t, 0.25, 0.9));
    const tk = C.put('truck', v3(0.4, 0.05, truckZ50(t)), 0); wheels(tk, 3 * t);
    const wv = 0.5 + 0.5 * Math.sin(t * 9);
    const pl = IX.empty(G50, -PI / 2 - 0.25);
    pl.ik.push(IX.reach('L', { ch: CH.guard1, at: [0.0, 1.5, -0.8] }, clamp(IX.spr(t - 0.05, 4, 0.6), 0, 1)));
    // life: he leans away from the stink as it rolls by, the head follows the truck and jerks back on "checks", weight
    // shifting from foot to foot while he waves it on
    const away = ease(seg(t, 0.2, 0.8)), trk = Math.atan2(truckZ50(t) - G50.z, 6.8) * 0.5;
    pl.pos.add(v3(-0.25 * away, 0, 0));
    S('guard1', pl.pos, pl.ry, { t, ix: pl, waveR: 1, face: 'c_sus', faces: [['checks', 'c_angry']] });
    rotJ('guard1', 'Torso', -0.12 * away, 0.15 * Math.sin(t * 1.9), 0.04 * Math.sin(t * 3.4));
    rotJ('guard1', 'Head', -0.25 * IX.spr(t - wd('checks') + 0.05, 6, 0.4) * (t > wd('checks') - 0.05 ? 1 : 0), clamp(trk, -0.6, 0.6), 0);
    if (tag() === 'top') {
      const hp = ride(tk, 'RideSpot0');
      S('dan', v3(hp.x, hp.y - CH.dan.sc * 2.0 - 0.95 + 0.04 * Math.sin(t * 12), hp.z), PI - 0.4, { t, face: 'c_worried' });
      tk.position.y += 0.025 * Math.sin(t * 12); tk.rotation.z += 0.01 * Math.sin(t * 5);
    }
  };

  // ---- 51 "The truck dumped us out on our side, covered in banana peels."  (99 top-down over the dump: the bed tips, they tumble
  //      out onto the pile / 100 they sit up, a banana peel slides off Daniel's head)
  const LS = C.A.dump, LS2 = C.A.dump2;
  let T51 = null; // truck placement so its tail sits 3.2 past the landing spot (computed once)
  const truck51 = () => { if (!T51) { const tk = C.MOV.truck; tk.position.set(0, 0, 0); tk.rotation.set(0, PI / 2, 0); tk.updateMatrixWorld(true);
    const ds = tk.getObjectByName('StepSpot').getWorldPosition(v3(0, 0, 0)); T51 = v3(LS.x + 3.6 - ds.x, 0.05, LS.z + 0.3 - ds.z); } return T51; };
  SUB[own(51)] = [
    { tag: 'dump', L: [LS.x + 2.6, 2.0, LS.z + 0.3], a: 8, e: 16, r: 10.5, push: 0.15, roll: [-3, -1] },
    { at: 'covered', tag: 'sit', L: [(LS.x + LS2.x) / 2, LS.y + 0.75, (LS.z + LS2.z) / 2], a: 18, e: 9, r: 3.4, push: 0.15 },
  ];
  SHOTS[51] = (u, t) => {
    C.LOOK.dawn(LS);
    const tip = wd('dumped') - 0.2, back = 1 - ease(seg(t, -0.2, tip - 0.05)); // life: the truck reverses up to the pile, then tips
    const tk = C.put('truck', truck51().clone().add(v3(3.8 * back, 0.03 * Math.sin(t * 11) * (back > 0 ? 1 : 0.3), 0)), PI / 2);
    tk.rotation.z += 0.03 * (1 - back) * Math.exp(-Math.max(0, t - tip + 0.05) * 5) * Math.sin((t - tip) * 18); // the brake jolt
    const bed = tk.getObjectByName('Bed'), tg = tk.getObjectByName('Tailgate'), gb = tk.getObjectByName('Garbage');
    const kb = ease(seg(t, tip, tip + 0.9));
    if (bed) bed.rotation.x = -0.75 * kb; if (tg) tg.rotation.x = 1.2 * ease(seg(t, tip, tip + 0.4));
    if (gb) gb.position.z -= 2.2 * ease(seg(t, tip + 0.35, tip + 1.1));
    if (tag() === 'dump') {
      for (const [id, n, dt, P] of [['dan', 'RideSpot0', 0, LS], ['mia', 'RideSpot1', 0.12, LS2]]) {
        const tf = tip + 0.45 + dt;
        if (t < tf) { const hp = ride(tk, n); S(id, v3(hp.x, hp.y - CH[id].sc * 2.0, hp.z), PI / 2 + PI, { t, face: 'c_terror' }); }
        else M_(id, v3(P.x + 2.6, P.y + 1.1, P.z), -PI / 2, MV.fall(t, { t0: tf, y0: 1.2, fwd: -2.4, sc: CH[id].sc, teeter: 0, land: 'back', v0: 2.2 }), { face: 'c_scream', blink: false });
      }
      FXS.chips(v3(LS.x + 3.4, 2.2, LS.z), tip + 0.5, t, { kind: 'paper', n: 16, color: 0xe8d36a, size: 0.25, speed: 2.2, up: 0.6, ground: LS.y, wind: v3(-0.6, 0, 0) });
    } else {
      const ts = wd('covered') - 0.1;
      sitUp('dan', v3(LS.x, LS.y + 0.12, LS.z), PI - 0.25, ease(seg(t, ts - 0.3, ts + 0.15)), { face: 'c_shock', faces: [['peels', 'c_cry_smile']] });
      sitUp('mia', v3(LS2.x, LS2.y + 0.12, LS2.z), PI + 0.35, ease(seg(t, ts - 0.2, ts + 0.25)), { face: 'c_gasp', faces: [['banana', 'grin']] });
      C.peelHat('hatM', 'mia');
      const h = C.peelHat('hatD', 'dan'), sl = ease(seg(t, wd('banana'), wd('banana') + 0.55));
      h.position.add(v3(-0.35 * sl, -0.9 * sl * sl, 0.25 * sl)); h.rotation.z += 1.4 * sl;
      // life: he shakes the peel off (head shake on "banana"), she bursts out laughing (head back, shoulders bouncing)
      shakeNo('dan', t, wd('banana') - 0.1, 0.6, 0.8); breath('dan', t, 1.5, 1.2);
      const lg = ease(seg(t, wd('banana'), wd('banana') + 0.2)), bo = Math.abs(Math.sin(t * 2 * PI * 2.6));
      rotJ('mia', 'Head', -0.25 * lg - 0.08 * lg * bo); rotJ('mia', 'Torso', -0.06 * lg * bo); CH.mia.g.position.y += 0.03 * lg * bo;
    }
  };

  // ---- 52 "And alive."  (101 they hug on the pile, laughing and crying; first sun)
  SUB[own(52)] = [{ tag: 'hug', mv: 'pull', L: [LS.x + 0.2, LS.y + 1.25, LS.z + 0.2], a: 155, e: 10, r: 3.6, push: -0.25, roll: [2, 5] }];
  SHOTS[52] = (u, t) => {
    C.LOOK.rich(LS);
    // life: Daniel lunges across the gap and sweeps her up off the pile (her legs kick), the two rocking side to side
    IX.run(S, CH, { kind: 'hug', a: 'dan', b: 'mia', pa: [LS.x - 0.75, LS.y - 0.05, LS.z + 0.2], pb: [LS.x + 1.0, LS.y - 0.05, LS.z + 0.2], at: 0.3, sway: 2.2, lift: 0.9, headA: 1, headB: -1, faceA: 'c_cry_smile', faceB: 'c_cry_smile' }, t, wd);
    sob('dan', t, 0.8, 0.5, 2.2); sob('mia', t, 0.8, 0.55, 2.4);
    C.peelHat('hatM', 'mia');
  };

  // ---- 53 "I didn't write home," Mia said. "I came home."  (102 Mom opens the door; Mia, peel on her head, talks / 103 Mom drops
  //      to her knees and hugs her; Daniel walks into the hug)
  SPK[own(53)] = 'mia';
  const MIA53 = v3(HF.x - 1.1, 0, HF.z + 0.15), MOM53 = v3(HF.x + 0.35, 0, HF.z);
  SUB[own(53)] = [
    { tag: 'door', L: arr(MIA53.clone().add(v3(0.7, 1.45, -0.1))), a: -35, e: 7, r: 4.7, push: 0.16 },
    { at: 'I#1', tag: 'hug', L: [HF.x - 0.45, 1.15, HF.z + 0.1], a: -40, e: 8, r: 3.6, push: 0.12 },
  ];
  SHOTS[53] = (u, t) => {
    C.LOOK.rich(HF);
    C.node('lane', 'HomeDoor').rotation.y += tag() === 'door' ? 1.3 * ease(seg(t, 0.0, 0.35)) : 1.3;
    if (tag() === 'door') {
      // life: Mom bursts out of the door and both hands fly to her mouth; Mia trudges the last steps up to her, talking;
      // Daniel limps in behind, exhausted
      const MP = [[HF.x + 1.4, HF.z], [MOM53.x, MOM53.z]], mo = { speed: 2.6, t0: 0.1 }, q = MV.pathWalk(MP, t, mo);
      const pm = IX.empty(v3(q.x, 0, q.z), q.ry), hm = clamp(IX.spr(t - wd('home') + 0.15, 4.5, 0.5), 0, 1.05);
      pm.ik.push(IX.reach('R', { ch: CH.mom, at: [0.15, 0.75, -0.65] }, hm), IX.reach('L', { ch: CH.mom, at: [-0.1, 0.65, -0.65] }, hm));
      walkPath('mom', MP, t, { ...mo, ix: pm, face: 'c_gasp', faces: [['home', 'c_cry']] }); sob('mom', t, 0.9, wd('home') + 0.2, 2);
      walkPath('mia', [[MIA53.x - 0.9, MIA53.z + 0.3], [MIA53.x, MIA53.z]], t, { speed: 1.2, t0: -0.1, face: 'c_cry_smile', say: { mode: 'flap', gesture: 'open' } });
      C.peelHat('hatM', 'mia');
      walkPath('dan', [[MIA53.x - 2.2, MIA53.z - 0.9], [MIA53.x - 0.9, MIA53.z - 0.75]], t, { speed: 1.2, t0: -0.2, sad: 1, face: 'c_cry_smile' }); breath('dan', t, 1.5, 1.1);
    } else {
      IX.run(S, CH, { kind: 'hug', a: 'mom', b: 'mia', pa: [MOM53.x, 0, MOM53.z], pb: [MIA53.x + 0.3, 0, MIA53.z], at: wd('I#1') + 0.15, sway: 1.4, headA: 1, faceA: 'c_cry_smile', faceB: 'c_tears' }, t, wd);
      C.peelHat('hatM', 'mia');
      // Daniel walks into the hug and puts a hand on Mom's shoulder
      const DP = [[MIA53.x - 0.9, MIA53.z - 0.75], [MIA53.x + 0.35, MIA53.z - 0.65]], dO = { speed: 1.5, t0: wd('I#1') + 0.1 }, qd = MV.pathWalk(DP, t, dO);
      const pd = IX.empty(v3(qd.x, 0, qd.z), qd.ry);
      pd.ik.push(IX.reach('R', { ch: CH.mom, at: [-0.3, 0.9, 0.2] }, clamp(IX.spr(t - dO.t0 - 0.5, 4, 0.6), 0, 1)));
      walkPath('dan', DP, t, { ...dO, ix: pd, face: 'c_cry_smile' }); sob('mom', t, 1, wd('I#1') + 0.4, 2); sob('dan', t, 0.6, wd('came'), 1.8);
    }
  };

  // ---- 54 "Now she writes letters to every kid in next year's line."  (104 Mia writes fast at the kitchen table, slaps letters on
  //      a growing stack / 105 next year's ticket line: Mia walks down it handing out letters)
  const SEAT = C.at('kitchen', 'SeatBack'), TABLE = Kv(-0.55, 1.06, -0.75);
  const LINE_X = 1.35, LINE_P = [[LINE_X, -23], [LINE_X, -36]], lineO = { speed: 1.5, t0: -0.3 };
  SUB[own(54)] = [
    { tag: 'write', L: Ka(-0.3, 1.3, -1.0), a: 18, e: 20, r: 2.5, push: 0.14, roll: [-3, -1] },
    { at: 'next', tag: 'line', mv: 'truck', path: pathOf(t => MV.pathWalk(LINE_P, t - subT54(), lineO)), a: -90, e: 7, r: 8.5, off: [-0.6, 1.2, 0] },
  ];
  const subT54 = () => E.subT('line');
  SHOTS[54] = (u, t) => {
    if (tag() === 'write') {
      C.LOOK.home(Kv(-0.6, 1, -0.6));
      const ry = PI; // facing +Z, toward the camera
      // life: a production line - scribble, fold, slap it on the stack, next sheet - one letter every 0.55 s, the stack grows
      const PER = 0.55, cyc = Math.floor(Math.max(0, t) / PER), u = Math.max(0, t) - cyc * PER;
      const pl = IX.empty(SEAT.clone(), ry), wr = Math.sin(t * 17);
      const fold = seg(u, 0.3, 0.4), slap = seg(u, 0.4, 0.52);
      const pR = TABLE.clone().add(v3(0.05 + 0.06 * wr * (1 - fold), 0.04, 0.25 + 0.03 * Math.cos(t * 11)));
      if (fold > 0 && slap < 1) pR.add(v3(0.25 * fold + 0.15 * slap, 0.15 * Math.sin(PI * slap), -0.1 * slap));
      pl.ik.push(IX.reach('R', pR, 1), IX.reach('L', TABLE.clone().add(v3(-0.25 + 0.15 * fold, 0.04, 0.3)), 1));
      S('mia', pl.pos, pl.ry, { t, ix: pl, sit: 1, face: 'c_brave', headX: -0.06 });
      rotJ('mia', 'Head', 0.06 * Math.sin(t * 17 + 0.5) * (1 - fold), 0.12 * Math.sin(PI * fold), 0); rotJ('mia', 'Torso', 0.05 * Math.sin(PI * slap), -0.1 * fold);
      envStack.visible = true; envStack.position.copy(TABLE).add(v3(0.55, -0.01, 0.05));
      const n = Math.min(ENVS.length, 3 + cyc + (slap >= 1 ? 1 : 0)); ENVS.forEach((e, k) => { e.visible = k < n; });
      sheet.visible = slap < 1; sheet.position.copy(TABLE).add(v3(0.05 + 0.4 * fold, 0.006 + 0.1 * fold, 0.2)); sheet.rotation.set(0, 0.2, PI * fold * 0.5);
    } else {
      C.LOOK.day(v3(0, 0, -27)); sunPoor(v3(0, 0, -27));
      const ts = subT54(), tt = t - ts, q = MV.pathWalk(LINE_P, tt, lineO);
      // life: every kid turns to watch her come down the line; she hands a letter across to each one she passes
      crowd('line', [[0, 'look', { at: [q.x, 1.2, q.z], react: 0.15 }]]);
      const give = Math.pow(Math.max(0, Math.sin(tt * 2 * PI / 0.75)), 2), pl = IX.empty(v3(q.x, 0, q.z), q.ry);
      pl.ik.push(IX.reach('L', v3(0.45, 1.0, q.z - 0.35), give));
      walkPath('mia', LINE_P, tt, { ...lineO, ix: pl, face: 'c_brave', faces: [['line', 'c_happy']] });
      C.hold('letter', 'mia', 'L', { s: 0.55 });
    }
  };

  // ---- 55 "They all say the same thing."  (106 the line: every kid holds a letter; on "same" they all look up at the gate)
  const KL0 = [0, -20];
  SUB[own(55)] = [{ tag: 'kids', L: [0.1, 1.0, -31.8], a: 192, e: 14, r: 5.2, push: 0.16 }];
  SHOTS[55] = (u, t) => {
    C.LOOK.day(v3(0, 0, -30)); sunPoor(v3(0, 0, -30)); C.node('booth', 'Boom').rotation.z = 1.3;
    // life: heads down reading their letters, then on "same" every head snaps up to the gate (staggered)
    crowd('line', [[0, 'look', { at: [0.1, 0.2, -31.8], react: 0.2 }], [wd('same') - 0.1, 'look', { at: [0, 16, -45], react: 0.25 }]]);
    // letters in the hands of the nearest kids (on the right fist joint), raised to read, lowered on "same" + torn envelope bits
    const ppl = E.CROWDS.line.people.filter(p => !p.s || !p.s.gone).slice().sort((a, b) => a.g.position.z - b.g.position.z).slice(0, kidLetters.length);
    ppl.forEach((p, k) => { const g = kidLetters[k], up = clamp(IX.spr(t - 0.05 * k, 4, 0.6), 0, 1.1) * (1 - 0.6 * ease(seg(t, wd('same') + 0.05 * k, wd('same') + 0.3 + 0.05 * k)));
      E.addRot(p.P.ArmR, 1.1 * up, 0, 0.15 * up); p.g.updateMatrixWorld(true); const hp = p.P.ArmR.localToWorld(v3(0, -1.9, -0.3)); g.visible = true; g.position.copy(hp); g.rotation.set(-0.3, p.g.rotation.y, 0); });
    FXS.chips(v3(0.3, 1.0, -33), 0.1, t, { kind: 'paper', n: 14, size: 0.08, speed: 1.6, up: 0.7, ground: 0 });
  };

  // ---- 56 "Don't take the ticket."  (107 INSERT, the letter held up, shaking: TEXT 3, BIG MOVE 7)
  const LET = v3(0.0, 1.3, -20.6);
  SUB[own(56)] = [{ tag: 'letter', mv: 'dolly', L: [LET.x, LET.y + 0.28, LET.z], a: 0, e: 2, r: 1.55, push: 0.45 }];
  SHOTS[56] = (u, t) => {
    C.LOOK.day(LET); sunPoor(LET);
    const CL = crowd('line', [[0, 'look', { at: [0, 16, -45] }]]);
    const sh = 0.012 * Math.sin(t * 23) + 0.008 * Math.sin(t * 31);
    // life: Mia holds it up to the line in both hands (the hands touch the paper, the paper shakes with them): her fists
    // grip the lower corners; nobody stands between the letter and the lens
    if (CL) for (const p of CL.people) if (p.g.position.z > LET.z - 0.25 && Math.abs(p.g.position.x - LET.x) < 1.4) p.g.visible = false; // the lens is on +Z
    const MP56 = v3(LET.x + sh * 0.5, 0, LET.z - 0.5), pm = IX.empty(MP56, 0); // ry 0 faces the lens here
    const cR = LET.clone().add(v3(0.19 + sh, -0.2 + sh * 0.6, 0.03)), cL = LET.clone().add(v3(-0.19 + sh, -0.2 + sh * 0.6, 0.03));
    pm.ik.push(IX.reach('R', cR, 1), IX.reach('L', cL, 1));
    S('mia', MP56, 0, { t, ix: pm, face: 'c_brave', blink: false });
    const hR = handPos('mia', 'R'), hL = handPos('mia', 'L');
    const lp = hR.clone().add(hL).multiplyScalar(0.5).add(v3(0, 0.2, -0.05));
    C.put('letter', lp, 0, 1.0, { rx: -0.05, rz: sh * 2 });
  };

  // ---- 57 "Because on the rich side, nobody ever dies."  (108 callback: the old joggers pass the lens again, trucked / 109 crane up
  //      and back over the wall: gold on the left, next year's line on the right, a new pale kid on the wall top)
  const JOG = [[40, FR.R[2] - 10], [-40, FR.R[2] - 10]], jogO = { speed: 2.6, t0: -10 };
  SUB[own(57)] = [
    { tag: 'jog', mv: 'truck', path: pathOf(t => MV.pathWalk(JOG, t, jogO)), a: -55, e: 8, r: 9, off: [0, 1.3, 0], roll: [6, 4] },
    { at: 'nobody', tag: 'crane', mv: 'crane', L: [0, 6, -42], a: -55, e: 32, r: 44, push: -0.3, de: 14 },
  ];
  SHOTS[57] = (u, t) => {
    if (tag() === 'jog') {
      C.LOOK.rich(v3(0, 0, FR.R[2] - 10));
      crowd('rich', [[0, 'run', { dir: -PI / 2, wrap: 46, speed: 2.6 }]]);
      for (let k = 0; k < 6; k++) { const n = C.node('rich', 'Sprinkler_' + k); if (n) n.rotation.y = 1.2 * Math.sin(t * 1.7 + k); }
    } else {
      C.LOOK.day(v3(0, 0, -40));
      crowd('line', [[0, 'walk', { dir: PI, wrap: 24, speed: 0.6 }]]); // next year's line shuffles up toward the gate
      crowd('rich', [[0, 'run', { dir: -PI / 2, wrap: 46, speed: 2.6 }]]);
      S('pale', v3(2.0, 28.05, -42.6), PI, { t, sit: 1, face: 'blank', lookAt: v3(0, 0, -27), lookW: 0.8 });
    }
  };

  // ---- 58 "Now I know why."  (110 MCU Daniel front-on, the wall behind, gold on his glasses: he looks up at the wall top, then
  //      straight into the lens on "know"; whip out to shot 1, the loop seam)
  const D58 = v3(1.2, 0, -32.6);
  SUB[own(58)] = [
    { tag: 'now', L: arr(D58.clone().add(v3(0, 1.85, 0))), a: 8, e: -6, r: 2.3, push: 0.22 },
    { at: 0.86, tag: 'whip', mv: 'whip', L: arr(D58.clone().add(v3(0, 1.85, 0))), a: 8, e: -6, r: 1.9 },
  ];
  SHOTS[58] = (u, t) => {
    C.LOOK.day(D58); sunPoor(D58, [0.3, 0.7, 0.75]);
    crowd('line', [[0, 'stand', {}], [0.25, 'look', { at: [0, 16, -45], react: 0.3 }]]); // the line behind him looks up too
    const tk = wd('know') - 0.04;
    walkPath('dan', [[D58.x, D58.z - 1.2], [D58.x, D58.z]], t, { speed: 1.4, t0: -0.35, face: 'c_sad', faces: [['know', 'c_brave']],
      lookAt: t < tk ? v3(D58.x - 1, 30, -44) : 'cam', lookW: t < wd('Now') + 0.1 ? 0.3 : 0.95 });
    // life: breathing, a hard swallow-nod on "why" (the jaw sets), weight settling after the last step
    breath('dan', t, 1.3, 0.8); rotJ('dan', 'Head', 0.12 * Math.sin(PI * seg(t, wd('why') - 0.05, wd('why') + 0.3)));
    rotJ('dan', 'Torso', 0, 0, 0.03 * Math.sin(PI * seg(t, 0.1, 0.9)));
    FXS.glow(() => head('dan').add(v3(0.1, 0.14, 0.33)), t, { size: 0.12, color: 0xffd36a, k: 0.7 * ease(seg(t, tk, tk + 0.2)) });
  };
}

export function events(E, C) {
  // every cue has its source on screen in that sub-shot
  const T = E.TIMING.timing, at = (i, w, n = 0) => { const W = T[i].words.filter(o => o.w.toLowerCase().replace(/[^a-z']/g, '') === w); return W[n] ? W[n].s : T[i].start; };
  const st = i => T[i].start, en = i => T[i + 1] ? T[i + 1].start : T[i].end;
  return [
    { t: at(39, 'ticket') + 0.25, id: 'page', g: 0.5 },                           // the ticket slipping out of Mia's hand
    { t: st(42) + 0.1, id: 'door_open', g: 0.6 },                                 // Mom opening the home door
    { t: at(44, 'grabbed') + 0.15, id: 'clunk', g: 0.7 },                         // the extinguisher off its wall bracket
    { t: at(44, 'smashed') + 0.14, id: 'hit', g: 1.0 },                           // the window breaking
    { t: at(44, 'smashed') + 0.16, id: 'knock_glass', g: 0.8 },
    { t: at(45, 'alarms') - 0.05, id: 'alarm', g: 0.9 },                          // the ceiling beacon
    { t: at(45, 'screaming') - 0.3, id: 'door_open', g: 0.6 },                    // the hall end doors
    { t: at(46, 'run') + 0.15, id: 'door_open', g: 0.7 },                         // the room door
    { t: at(46, 'run') + 0.3, id: 'step', g: 0.8 }, { t: at(46, 'run') + 0.55, id: 'step', g: 0.8 },
    { t: at(47, 'the') - 0.3, id: 'stampede', dur: 1.6, g: 0.7 },                 // kids and guards running down the hall
    { t: at(48, 'out') - 0.03, id: 'door_close', g: 0.8 },                        // the back door slamming open
    { t: at(48, 'trash') - 0.1, id: 'rumble', g: 0.8 },                           // the truck rolling past
    { t: at(49, 'jumped') + 0.35, id: 'splat', g: 0.8 },                          // landing in the hopper
    { t: at(50, 'nobody') + 0.1, id: 'gate', g: 0.6 },                            // the gate leaves opening
    { t: at(50, 'ever') - 0.1, id: 'lift', g: 0.5 },                              // the booth barrier rising
    { t: at(51, 'dumped') - 0.2, id: 'rumble', g: 0.7 },                          // the bed tipping
    { t: at(51, 'us') + 0.15, id: 'bodyfall', g: 0.8 }, { t: at(51, 'us') + 0.25, id: 'splat', g: 0.6 },
    { t: st(52), id: 'swell', g: 0.6 },                                           // the hug
    { t: st(53) + 0.1, id: 'door_open', g: 0.5 },                                 // Mom coming out of the door
    { t: at(54, 'writes') + 0.05, id: 'scratch', g: 0.7 },                        // Mia's pen
    { t: at(54, 'letters') + 0.1, id: 'page', g: 0.5 },                           // the envelope stack growing
    { t: at(55, 'all') + 0.05, id: 'page', g: 0.5 },                              // the letters in the line kids' hands
    { t: st(56) + 0.05, id: 'page', g: 0.6 },                                     // the letter itself
    { t: st(58) + 0.86 * (en(58) - st(58)) - 0.05, id: 'whoosh', g: 0.6 },        // the whip pan
  ];
}
