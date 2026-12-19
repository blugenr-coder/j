// Video #4 "The Golden Ticket" - Act 2 (lines 20-37): the promise, the trash truck at night, the plan, the gold car, under the car
// through the gate, the rich side, the hospital, the juice box, sneaking in, the room, the sign appears.
// Contract (docs/gt_scaffold.md): FIRST / LAST, install(E, C) fills E.SUB[i], E.SHOTS[i], E.SPK[i] for i in FIRST..LAST only;
// events(E, C) returns sound cues [{ t: absolute s, id, g }] whose source is on screen. Shot list: docs/gt_shotlist.md (shots 42-73).
// Conventions: a SUB spec's azimuth a (deg) puts the camera on +Z of L at 0 and on +X at 90; a character with heading ry faces
// (-sin ry, -cos ry), so ry = rad(a) + PI faces a camera at azimuth a. Every action starts 0.05-0.15 s before its word.
export const FIRST = 20, LAST = 37;

export function install(E, C) {
  const { PI, v3, clamp, lerp, ease, SUB, SHOTS, SPK, CH, CUR, S, M_, MV, IX, wd, walkPath, armTo, FXS, crowd, sun, prac, warm } = E;
  const own = i => { if (i < FIRST || i > LAST) throw new Error(`act line ${i} outside ${FIRST}-${LAST}`); return i; };
  const R = d => d * PI / 180, faceCam = a => R(a) + PI, seg = C.seg;
  const subStart = () => CUR.lt - CUR.st;                       // shot-local time of the current sub-shot's cut
  const sOut = t => 1 - Math.pow(1 - clamp(t), 2);              // ease out (decelerate)
  const node = (set, n) => C.node(set, n);
  const mov = (key, n) => C.MOV[key].getObjectByName(n);
  const L3 = p => [p.x, p.y, p.z];
  // ---- the gold car: placed with its ground centre, heading (nose +Z at ry 0) and the distance driven (rolls the wheels)
  const car = (pos, ry, dist = 0, door = 0) => {
    const ob = C.put('car', pos, ry); for (const w of ['WheelFL', 'WheelFR', 'WheelRL', 'WheelRR']) { const n = mov('car', w); if (n) n.rotation.x = dist / 0.52; }
    if (door) mov('car', 'DoorRR').rotation.y = -1.25 * door; ob.updateMatrixWorld(true); return ob;
  };
  const carW = (ob, x, y, z) => ob.localToWorld(v3(x, y, z));
  // lying face-up with the feet at `feet` and the head pointing along world heading hd (0 = head toward -Z, PI = toward +Z,
  // -PI/2 = toward +X); the engine's lie pose always puts the head to -Z, so the whole body is turned about the feet afterwards
  const _qy = new E.THREE.Quaternion();
  const lieAt = (id, feet, hd, o = {}) => { const ch = S(id, feet, 0, { t: CUR.lt, lie: true, ...o }); _qy.setFromAxisAngle(v3(0, 1, 0), hd); ch.g.quaternion.premultiply(_qy); ch.g.updateMatrixWorld(true); return ch; };
  // ---- the trash truck at night (nose +Z at ry 0); its headlights are the practical light in front of it
  const truck = (pos, ry, dist = 0) => {
    const ob = C.put('truck', pos, ry); for (const w of ['WheelF_L', 'WheelF_R', 'WheelR1_L', 'WheelR1_R', 'WheelR2_L', 'WheelR2_R']) { const n = mov('truck', w); if (n) n.rotation.x = dist / 0.6; }
    ob.updateMatrixWorld(true); return ob;
  };
  const gateOpen = a => { node('gate', 'GateL').rotation.y = a; node('gate', 'GateR').rotation.y = -a; };
  const boomUp = a => { node('booth', 'Boom').rotation.z = a; };
  // the morning sun comes from behind the wall (the gate's poor face is backlit): for the gate-square shots, key it from the square
  const morningGate = f => { C.LOOK.morning(f); sun.position.copy(f).add(v3(-38, 30, 52).setLength(80)); sun.target.position.copy(f); sun.target.updateMatrixWorld(); };

  // =========================================================================== HOME (night, the kitchen) lines 20-22
  const K = C.FR.K, kx = x => K[0] + x;                           // kitchen-local x -> world
  const MIA_K = v3(kx(-0.75), 0, 1.6), DAN_K = v3(kx(0.4), 0, 1.6);
  const WIN = C.A.windowInside;                                    // (-1598.9, 0, -2.0): Daniel's spot at the window
  // ---- 20 "I'll write you every day," she said. "Promise."
  SPK[own(20)] = 'mia';
  SUB[20] = [
    { tag: 'mia', L: [MIA_K.x, 1.35, MIA_K.z], a: 12, e: 4, r: 2.3, push: 0.18, cut: ['kitchen.front', 'kitchen.ceiling'] },
    { at: 'she', tag: 'hug', L: [DAN_K.x - 0.15, 1.5, MIA_K.z], a: -38, e: 13, r: 3.0, push: 0.18, roll: [0, 4], cut: ['kitchen.front', 'kitchen.ceiling'] },
  ];
  SHOTS[20] = (u, t) => {
    C.LOOK.home(v3(kx(-0.3), 0, 1.6)); warm.position.set(kx(-0.2), 2.3, 2.6); warm.intensity = 5; warm.distance = 7; // the key on their faces
    const tp = wd('promise'), tH = tp - 0.28;
    if (CUR.tag === 'mia') {
      // MCU: Mia talks to him (he is off-frame right), and holds her little finger up on "every day"
      // she steps up to him (toward the lens) as she promises, then bounces on her toes
      walkPath('mia', [[MIA_K.x - 0.15, MIA_K.z - 0.75], [MIA_K.x, MIA_K.z]], t, { speed: 1.1, t0: 0, face: 'c_happy', faces: [['every', 'c_grin']], say: { mode: 'flap', gesture: 'raise' } });
      if (t > 0.75) S('mia', v3(MIA_K.x, 0.04 * Math.abs(Math.sin((t - 0.75) * 7)), MIA_K.z), R(12) + PI - 0.35, { t, face: 'c_happy', faces: [['every', 'c_grin']], say: { mode: 'flap', gesture: 'raise' } });
      S('dan', DAN_K, PI / 2, { t, face: 'c_sad' });
    } else if (t < tH) {
      // she steps in to him on "she said", arms coming up
      const w = seg(t, wd('she'), tH);
      S('mia', v3(lerp(MIA_K.x, MIA_K.x + 0.25, w), 0, MIA_K.z), -PI / 2, { t, walk: w * 3, dist: w * 0.3, face: 'c_happy', reach: 0.35 * w, say: { mode: 'flap', gesture: false } });
      S('dan', DAN_K, PI / 2, { t, face: 'c_sad', faces: [['said', 'c_tears']] });
    } else {
      IX.run(S, CH, { kind: 'hug', a: 'mia', b: 'dan', pa: [MIA_K.x + 0.35, 0, MIA_K.z], pb: [DAN_K.x, 0, DAN_K.z], at: tH + 0.15, sway: 1.4, faceA: 'c_cry_smile', faceB: 'c_tears' }, t, wd);
    }
  };
  // ---- 21 But out my window, I saw their trash truck rumble through the gate.
  // shot 44: from outside the window (the camera behind the back wall): Daniel gets up from the table, hurries to the window,
  // presses his hands on it; shot 45: past Daniel's head in the shack's gate window, the truck comes through the opening gate.
  const WX = WIN.x + 0.45, DAN_WALK = [[WX - 0.9, -0.1], [WX, -1.35]];
  const D21 = v3(3.55, 0, -16.6);                                  // Daniel at the end of the lane, the gate ahead
  const TR_GATE = t => { const k = clamp(t / 1.8); return { z: -52 + 17 * k * (2 - k), d: 17 * k * (2 - k) }; }; // truck rolls out of the tunnel toward the lane
  SUB[21] = [
    { tag: 'win', L: [WX, 1.5, -1.6], a: 180, e: 3, r: 2.6, push: 0.14, keepNear: true },
    { at: 'trash', tag: 'gate', L: [1.2, 4.2, -44], a: 3.2, e: -4.6, r: 28.7, push: 0.1, fov: 34, keepNear: true },
  ];
  SHOTS[21] = (u, t) => {
    if (CUR.tag === 'win') {
      C.LOOK.home(v3(kx(0.5), 0, -1));
      const q = walkPath('dan', DAN_WALK, t, { speed: 2.4, t0: 0.08, face: 'c_worried', faces: [['saw', 'c_gasp']] });
      if (q.done) { const w = ease(clamp((t - q.T) / 0.22)), lean = 0.04 * ease(seg(t, wd('saw') - 0.1, wd('saw') + 0.2));
        const ch = S('dan', v3(WX, 0, -1.35 - lean), 0, { t, face: 'c_gasp', faces: [['saw', 'c_gasp']], headX: -0.12 * w });
        CH.dan.P.Torso.rotation.x -= 0.08 * w + 0.02 * Math.sin(t * 5);
        for (const [sd, dx] of [['L', -0.3], ['R', 0.3]]) armTo('dan', sd, v3(WX + dx, 1.5 + 0.02 * Math.sin(t * 5 + dx), -1.78), w); }
      prac.position.set(WIN.x, 1.8, -4.5); prac.color.set(0xbfd4ff); prac.intensity = 1.5; prac.distance = 8; // cold night spill through the window
    } else {
      C.LOOK.night(v3(0, 0, -36));
      const lt = t - wd('trash') + 0.3, q = TR_GATE(lt), kk = sOut(clamp(lt / 1.8));
      // it noses out of the tunnel at a slight angle and straightens, bouncing on its springs over the ruts
      const tr = truck(v3(1.2 - 1.1 * (1 - kk), 0.05 + 0.035 * Math.abs(Math.sin(lt * 7.5)), q.z), -0.16 * (1 - kk), q.d);
      tr.rotation.z = 0.025 * Math.sin(lt * 6.3); tr.updateMatrixWorld(true);
      gateOpen(lerp(0.2, 1.4, ease(seg(lt, 0, 0.9)))); boomUp(1.3 * ease(seg(lt, 0.2, 0.8)));
      prac.position.set(1.2, 3.2, q.z + 8); prac.color.set(0xfff0c8); prac.intensity = 40; prac.distance = 26; // headlights on the mud
      warm.position.set(0, 13.5, -42); warm.color.set(0xffe2b0); warm.intensity = 30; warm.distance = 34; // the tunnel lamps over the gate
      S('dan', D21, 0, { t, face: 'c_gasp', calm: true });
    }
  };
  // ---- 22 And I made a plan.   CU at the window, a big linear dolly, the truck's headlights sweep across him, the fist closes
  SUB[22] = [{ tag: 'plan', mv: 'dolly', L: [WX, 1.68, -1.35], a: 180, e: 2, r: 2.2, push: 0.35, roll: [0, -3], keepNear: true }];
  SHOTS[22] = (u, t) => {
    C.LOOK.home(v3(kx(0.5), 0, -1));
    S('dan', v3(WX, 0, -1.35), 0, { t, face: 'c_worried', faces: [['plan', 'c_brave']], headY: t < wd('plan') - 0.04 ? 0.45 : 0, headX: t < wd('plan') - 0.04 ? -0.1 : 0.05 });
    CH.dan.P.Torso.rotation.x += 0.035 * Math.sin(t * 6.5); CH.dan.g.position.y += 0.012 * Math.sin(t * 6.5);
    const fx = after(wd('made') - 0.1);
    armTo('dan', 'R', CH.dan.g.localToWorld(v3(0.15, 1.75 + 0.12 * fx, -0.5)), 0.4 + 0.6 * fx);
    const sw = seg(t, 0, 0.8); prac.position.set(WIN.x + lerp(-3, 3, sw), 1.8, -4.4); prac.color.set(0xfff0c8); prac.intensity = 8 * Math.sin(PI * sw); prac.distance = 6;
  };
  function after(tw) { return CUR.lt < tw ? 0 : E.spr(CUR.lt - tw, 5, 0.5); }

  // =========================================================================== THE GATE SQUARE (morning) lines 23-28
  const CZ = -29, CAR_X = 0;                                       // the car's stop in the square (nose -Z toward the gate, at z -34)
  const DOOR = v3(CAR_X - 1.85, 0, CZ + 2.05);                     // the rear right door step (world, car heading PI)
  const T23 = () => E.shotStart(23), ABS = (i, w) => { for (const x of E.TIMING.timing[i].words) if (x.w.toLowerCase().replace(/[^a-z0-9']/g, '') === w) return x.s - T23(); return 0; };
  const PART = { a: [-3.2, -6], b: [-3.2, -44], width: 6.6, at: [0, 1.5, CZ] };
  const CHEER = () => crowd('cheer', [[0, 'part', PART], [ABS(23, 'climbed') + 0.2, 'look', { at: [0, 1.4, CZ] }], [ABS(26, 'opened'), 'cheer', { at: [0, 4, -42] }]], E.curT() - T23());
  // ---- 23 In the morning, Mia climbed into the gold car.
  SUB[23] = [
    { tag: 'top', mv: 'orbit', L: [0, 0, -25], a: 20, r: 26, pan: 18 },
    { at: 'mia', tag: 'climb', L: [DOOR.x + 0.2, 1.1, DOOR.z], a: -30, e: 6, r: 6.0, push: 0.15 },
  ];
  const car23 = t => { const k = clamp(t / 1.3); return { z: lerp(-12, CZ, sOut(k)), d: (CZ + 12) * -sOut(k) }; };
  SHOTS[23] = (u, t) => {
    morningGate(v3(0, 0, -27));
    if (CUR.tag === 'top') {
      const q = car23(t); car(v3(CAR_X, 0.05, q.z), PI, -q.d);
      CHEER();
    } else {
      const tc = wd('climbed') - 0.05, door = ease(seg(t, wd('mia') - 0.35, wd('mia')));
      const ob = car(v3(CAR_X, 0.05, CZ), PI, 0, 0.3 + 0.7 * door);
      CHEER();
      // Mia hurries to the door, hops up into the car (the floor is at 0.8), ducks in
      const q = MV.pathWalk([[DOOR.x - 1.9, DOOR.z + 0.9], [DOOR.x - 0.25, DOOR.z]], t, { speed: 2.6, t0: tc - 0.75 });
      if (t < tc) walkPath('mia', [[DOOR.x - 1.9, DOOR.z + 0.9], [DOOR.x - 0.25, DOOR.z]], t, { speed: 2.6, t0: tc - 0.75, face: 'c_happy' });
      else { const k = seg(t, tc, tc + 0.45); M_('mia', v3(DOOR.x - 0.25 + 1.0 * ease(k), 0.8 * ease(seg(k, 0.1, 0.8)), DOOR.z), -PI / 2, MV.jump(t, { t0: tc, h: 0.35, fwd: 0, dur: 0.45, crouch: 0.12 }), { face: 'c_happy' }); }
      S('mom', v3(DOOR.x - 2.6, 0, DOOR.z + 1.0), faceCam(-30) + 0.9, { t, face: 'c_tears', waveR: after(wd('climbed') - 0.2) * 1.0 });
    }
  };
  // ---- 24 "Come with me, Danny," she whispered.   MCU Mia leaning out of the open door; Daniel steps toward the car
  SPK[own(24)] = 'mia';
  const MIA_SEAT = v3(DOOR.x + 1.05, 0.82, DOOR.z);                // on the car floor at the door, facing out (-X)
  const DAN24 = [[DOOR.x - 5.2, DOOR.z + 3.4], [DOOR.x - 2.6, DOOR.z + 1.0]];
  SUB[24] = [
    { tag: 'mia', L: [MIA_SEAT.x - 0.4, 1.95, MIA_SEAT.z + 0.1], a: -76, e: 5, r: 2.7, push: 0.18 },
    { at: 'she', tag: 'dan', L: [DOOR.x - 3.4, 1.1, DOOR.z + 1.6], a: 150, e: 8, r: 3.8, roll: [0, 6], push: 0.12 },
  ];
  SHOTS[24] = (u, t) => {
    morningGate(v3(0, 0, -27));
    car(v3(CAR_X, 0.05, CZ), PI, 0, 1);
    CHEER();
    { const lean = CUR.tag === 'mia' ? ease(seg(t, 0, 0.7)) + 0.6 * ease(seg(t, wd('danny') - 0.1, wd('danny') + 0.2)) : 1.6; S('mia', v3(MIA_SEAT.x - 0.15 * lean, MIA_SEAT.y, MIA_SEAT.z), PI / 2, { t, sit: 1, face: 'c_worried', say: { mode: 'flap', gesture: false } });
      CH.mia.P.Torso.rotation.x -= 0.12 * lean; CH.mia.P.Head.rotation.x += 0.2 * lean + 0.06 * Math.sin(t * 11) * (CUR.tag === 'mia' ? 1 : 0); }
    armTo('mia', 'R', v3(MIA_SEAT.x - 0.85 + 0.18 * Math.max(0, Math.sin(t * 8)), 1.3 + 0.1 * Math.sin(t * 8), MIA_SEAT.z + 0.75), Math.min(1, after(wd('come') + 0.05) * 1.1));
    const q = walkPath('dan', DAN24, t, { speed: 2.2, t0: wd('she') - 0.3, face: 'c_brave' });
    if (CUR.tag === 'mia') S('dan', v3(DAN24[0][0], 0, DAN24[0][1]), E.faceTo(v3(DAN24[0][0], 0, DAN24[0][1]), MIA_SEAT), { t, face: 'c_sad' });
  };
  // ---- 25 "Ticket kids only," the guard said.   the guard steps between them (low angle, palm up), then shoves Daniel back
  SPK[own(25)] = 'guard1';
  const DAN25 = v3(DOOR.x - 2.6, 0, DOOR.z + 1.0), GU25 = v3(DOOR.x - 1.25, 0, DOOR.z + 0.25);
  SUB[25] = [
    { tag: 'guard', L: [GU25.x, 1.85, GU25.z], a: -95, e: -8, r: 3.4, push: 0.16 },
    { at: 'the', tag: 'shove', L: [DAN25.x + 0.4, 1.25, DAN25.z - 0.1], a: 50, e: 6, r: 3.6, clearR: 0.3, push: 0.12 },
  ];
  SHOTS[25] = (u, t) => {
    morningGate(v3(0, 0, -27));
    car(v3(CAR_X, 0.05, CZ), PI, 0, 1);
    CHEER();
    const hd = E.faceTo(GU25, DAN25);
    if (CUR.tag === 'guard') {
      const gq = walkPath('guard1', [[GU25.x + 1.6, GU25.z - 1.6], [GU25.x, GU25.z]], t, { speed: 2.6, t0: 0, face: 'c_angry', say: { mode: 'flap', gesture: 'raise' } });
      if (gq.done) S('guard1', GU25, hd, { t, face: 'c_angry', say: { mode: 'flap', gesture: 'raise' } });
      S('dan', DAN25, E.faceTo(DAN25, GU25), { t, face: 'c_brave' });
    } else {
      IX.run(S, CH, { kind: 'push', a: 'guard1', b: 'dan', pa: [GU25.x, 0, GU25.z], pb: [DAN25.x + 0.3, 0, DAN25.z - 0.2], at: wd('guard') - 0.05, mode: 'stumble', faceA: 'c_angry', faceB: 'c_gasp' }, t, wd);
    }
    S('mia', MIA_SEAT, PI / 2, { t, sit: 1, face: 'c_worried' });
  };
  // ---- 26 So when the gate opened, I slid under the gold car,   the gate swings open, the car rolls; Daniel sprints and slides
  // under it on his back (feet first, under the rear bumper), the camera drops to the ground with him
  const CV = 1.6;                                                  // the car's speed when it pulls away (z per s, toward -Z)
  const car26 = t => { const t0 = wd('slid') + 0.75, /* QA: the car waits until he is under it (it used to drive off and leave him lying in the open) */ x = Math.max(0, t - t0); const d = CV * x * x / (x + 0.6); return { z: CZ - d, d }; };
  const RUN26 = () => [[-1.6, CZ + 10.5], [-0.3, CZ + 6.4]];
  const slideAt = () => wd('slid') - 0.12, q0x = () => MV.pathWalk(RUN26(), slideAt(), { speed: 6.2, t0: slideAt() - 0.62 }).x;
  const dan26 = t => { // one function for the whole run + slide: { mode, x, z, ry, dist }
    const ts = slideAt(), o = { speed: 6.2, t0: ts - 0.62 };
    if (t < ts) { const q = MV.pathWalk(RUN26(), t, o); return { mode: 'run', ...q }; }
    const q0 = MV.pathWalk(RUN26(), ts, o), dt = t - ts, s = 6 * (1 - Math.exp(-dt * 2.2));
    return { mode: 'slide', x: q0.x * Math.exp(-dt * 3) , z: q0.z - s, ry: PI, dt };
  };
  SUB[26] = [
    { tag: 'gate', L: [0, 6.5, -42], a: 8, e: 4, r: 30, push: 0.18, roll: [0, -5] },
    { at: 'I', tag: 'slide', L: [-0.3, 0.7, CZ + 4.2], a: -100, e: 8, r: 6.5, push: 0.12 },
  ];
  SHOTS[26] = (u, t) => {
    morningGate(v3(0, 0, -30));
    const tg = wd('gate') - 0.15, ga = ease(seg(t, tg, tg + 1.0));
    gateOpen(1.4 * ga); boomUp(1.3 * ga);
    const q = car26(t), ob = car(v3(CAR_X, 0.05, q.z), PI, q.d, 0);
    CHEER();
    if (CUR.tag === 'slide') {
      const d = dan26(t);
      if (d.mode === 'run') walkPath('dan', RUN26(), t, { speed: 6.2, t0: slideAt() - 0.62, run: 1, face: 'c_brave' });
      else if (d.dt < 0.1) M_('dan', v3(d.x, 0, d.z), PI, MV.fall(t, { t0: slideAt(), y0: 0.01, fwd: 0, sc: CH.dan.sc, teeter: 0, land: 'back' }), { face: 'c_brave' });
      else lieAt('dan', v3(d.x, 0.22, d.z), PI, { face: 'c_brave' });
      if (d.mode === 'slide') { FXS.land(v3(d.x, 0.03, d.z - 0.5), slideAt() + 0.05, t, { big: 0.9 }); FXS.dust(v3(q0x(), 0.03, RUN26()[1][1] - 0.3), slideAt(), t, { n: 16, spread: 0.8, color: 0x8a7356, dir: v3(0, 0.15, -0.6), life: 1.3, seed: 2 }); }  // the dust kind (gt_requests_act2 #5) now exists in fx.js
    }
  };
  // ---- 27 and grabbed on with both hands.   under the car: both hands up onto the chassis rails, he lifts off the road;
  // the guard's boots walk past on the far side
  const car27 = t => { const z0 = CZ - 3.2, d = 1.3 * t; return { z: z0 - d, d: d + 3.2 }; };
  SUB[27] = [{ tag: 'under', mv: 'truck', get path() { return st => { const q = car27(st + subStart()); return [CAR_X, 0, q.z + 0.4]; }; }, a: 226, e: 5, r: 3.4, off: [0, 0.4, -0.2], push: 0.16, keepNear: true, clearR: 0.2 }]; // QA: from the head end, low, along the chassis: his face and BOTH fists on the rails, wheels each side
  SHOTS[27] = (u, t) => {
    morningGate(v3(0, 0, -32));
    gateOpen(1.4); boomUp(1.3);
    const q = car27(t), ob = car(v3(CAR_X, 0.05, q.z), PI, q.d);
    const tg = wd('grabbed') - 0.1, lift = ease(seg(t, tg + 0.15, tg + 0.5));
    const feet = carW(ob, 0, 0, 1.1);                              // he lies along the car, feet toward the nose (head to +Z, the tail)
    const rat = 0.018 * Math.sin(t * 27) + 0.012 * Math.sin(t * 41 + 1);
    lieAt('dan', v3(feet.x, 0.22 + 0.16 * lift + rat * lift, feet.z), PI, { headY: t < wd('both') - 0.03 ? -0.35 : -0.95, headX: 0.06 * Math.sin(t * 23), face: 'c_worried', faces: [['grabbed', 'c_brave'], ['both', 'c_worried']] });
    { const P = CH.dan.P, k = 0.55 * lift; P.LegL.rotation.x -= k + 0.08 * Math.sin(t * 19); P.LegR.rotation.x -= k * 0.8 + 0.08 * Math.sin(t * 19 + 2); P.Torso.rotation.z += 0.03 * Math.sin(t * 13); }
    if (lift < 1) FXS.chips(v3(feet.x, 0.05, feet.z + 1.9), tg + 0.1, t, { kind: 'stone', n: 10, size: 0.035, speed: 1.6, color: 0x8a7a62, dir: v3(0, 0.6, 1.2), life: 1.2 });
    for (const [sd, x] of [['L', -0.38], ['R', 0.38]]) {
      const w = ease(seg(t, tg - (sd === 'L' ? 0.12 : 0), tg + 0.12)), bar = carW(ob, x, 0.66, -0.3 + (sd === 'L' ? 0.1 : -0.1));
      armTo('dan', sd, bar, w);
    }
    walkPath('guard1', [[2.6, CZ - 10], [2.6, CZ + 6]], t, { speed: 1.7, face: 'c_angry' });
  };
  // ---- 28 It dragged me all the way to the rich side.   alongside under the car, the road streaming; top-down: mud -> gold road
  const car28 = t => { const d = 9 * t; return { z: -36 - d, d }; };
  SUB[28] = [
    { tag: 'drag', mv: 'truck', get path() { return st => { const q = car28(st + subStart()); return [CAR_X, 0, q.z + 0.6]; }; }, a: -90, e: 4, r: 3.4, off: [0, 0.4, 0], roll: [0, 4], keepNear: true, clearR: 0.2 },
    { at: 'all', tag: 'top', mv: 'orbit', L: [0, 0, -34], a: 0, r: 24, pan: 18 },   // the car reaches the tunnel mouth at the cut (it used to leave the frame for 1.2 s)
  ];
  SHOTS[28] = (u, t) => {
    morningGate(v3(0, 0, -45));
    gateOpen(1.4); boomUp(1.3);
    let q;
    if (CUR.tag === 'drag') q = car28(t);
    else { const lt = t - wd('all') + 0.06, d = 7 * lt; q = { z: -29.5 - d, d }; }
    const ob = car(v3(CAR_X, 0.05, q.z), PI, q.d), body = carW(ob, 0, 0, 1.1);
    lieAt('dan', v3(body.x, 0.38 + 0.03 * Math.sin(t * 29), body.z), PI, { face: 'c_scream', headY: (-0.9) + 0.08 * Math.sin(t * 31) });
    for (const [sd, x] of [['L', -0.38], ['R', 0.38]]) armTo('dan', sd, carW(ob, x, 0.66, -0.3), 1);
    if (CUR.tag === 'drag') FXS.chips(v3(body.x + 0.4, 0.05, body.z + 1.6), 0, t, { kind: 'stone', n: 22, size: 0.035, speed: 2.4, color: 0x8a7a62, dir: v3(0.8, 0.25, 2.0), life: 1.2 });
    if (CUR.tag === 'drag') for (let k = 0; k < 5; k++) { const tk = k * 0.32, zk = car28(tk).z + 1.1 + 1.5; FXS.dust(v3(body.x, 0.03, zk), tk, t, { n: 8, spread: 0.6, color: 0x8a7356, life: 1.0, rise: 0.4, seed: k }); }
    if (CUR.tag === 'drag') { const P = CH.dan.P; P.LegL.rotation.x -= 0.5 + 0.12 * Math.sin(t * 17); P.LegR.rotation.x -= 0.42 + 0.12 * Math.sin(t * 17 + 2); }
    CHEER();
  };

  // =========================================================================== THE RICH SIDE (warm day) lines 29-31
  const RZ = C.FR.R[2];                                            // the rich road's z (world -80)
  const car29 = t => { const d = 5.2 * t; return { x: -26 + d, d }; };
  SUB[29] = [
    { tag: 'roofs', mv: 'truck', get path() { return st => { const q = car29(st + subStart()); return [q.x, 0, RZ]; }; }, a: -90, e: 6, r: 20, off: [0, 6.0, 0] },
    { at: 'green', tag: 'grass', L: [-4, 0.9, RZ - 11.5], a: 160, e: 8, r: 7.5, push: 0.18 },
  ];
  SHOTS[29] = (u, t) => {
    C.LOOK.rich(v3(-10, 0, RZ - 6));
    const q = car29(t), ob = car(v3(q.x, 0.05, RZ), PI / 2, q.d);
    const feet = carW(ob, 0, 0, 1.1); lieAt('dan', v3(feet.x, 0.38, feet.z), PI / 2, { face: 'c_worried' });
    crowd('rich', [[0, 'walk', { dir: PI / 2, wrap: 46, speed: 1.9 }]]);
    for (let k = 0; k < 8; k++) { const n = node('rich', 'Sprinkler_' + k); if (n) n.rotation.y = 1.2 * Math.sin(t * 2.4 + k); }
  };
  // ---- 30 But not one kid playing anywhere.   one empty swing sways, the crane pulls up over the empty park; Daniel peeks out
  const PG = C.A.playground, SW = C.at('playground', 'Swing_0');
  SUB[30] = [
    { tag: 'park', mv: 'crane', L: [SW.x, 1.0, SW.z], a: 40, r: 7 },
    { at: 'playing', tag: 'peek', get L() { return [6.2 + 0.4 * CUR.lt, 0.45, RZ + 1.5]; }, a: 15, e: 8, r: 1.7, push: 0.18, roll: [0, -3], keepNear: true, clearR: 0.15 },
  ];
  SHOTS[30] = (u, t) => {
    C.LOOK.rich(v3(PG.x, 0, PG.z));
    node('playground', 'Swing_0').rotation.x = 0.28 * Math.cos(t * 3.9);
    node('playground', 'Swing_1').rotation.x = 0.04 * Math.cos(t * 3.9 + 1);
    if (CUR.tag === 'peek') {
      C.LOOK.rich(v3(8, 0, RZ));
      const ob = car(v3(6.2 + 0.4 * t, 0.05, RZ), PI / 2, 0.4 * t), body = carW(ob, 0.2, 0, 0.0);
      // lying under the car, head out past the side skirt: snappy 1-frame head turns left / right (looking for kids)
      const tp = wd('playing') - 0.05, look = t < tp ? 0 : [0.9, -0.8, 0.85, -0.2][Math.min(3, Math.floor((t - tp) / 0.3))];
      { const ch = S('dan', v3(body.x, 0.3 + 0.012 * Math.sin(t * 23), RZ - 0.25), PI, { t, lie: true, face: 'c_sus', faces: [['anywhere', 'c_worried']], headY: look, headX: -1.6 + 0.05 * Math.sin(t * 17) }); _qy.setFromAxisAngle(v3(0, 1, 0), PI); ch.g.quaternion.premultiply(_qy); }
    }
  };
  // ---- 31 The car stopped at a giant white hospital.   low on the tyres braking at the steps; the scale shot: Mia walks up, tiny
  const CS = C.A.carStop, STEP = C.A.stepsBottom;
  const car31 = t => { const k = clamp((t + 0.2) / 1.0); return { x: CS.x - 6 * (1 - sOut(k)), d: 6 * sOut(k) }; };
  const MIA31 = [[CS.x - 1.6, CS.z - 2.0], [CS.x - 0.4, 21.6], [CS.x - 0.4, 12.2]], NU31 = [[CS.x + 0.6, 20.4], [CS.x + 0.5, 12.2]];
  SUB[31] = [
    { tag: 'tyre', L: [CS.x + 3.6, 0.55, CS.z + 1.25], a: 70, e: 2, r: 3.4, push: 0.16 },
    { at: 'giant', tag: 'scale', mv: 'scale', kid: [STEP.x, 0, STEP.z], top: [STEP.x, 28, 11], r: 12, az: 15, camY: 3.2, push: -0.45 },
  ];
  SHOTS[31] = (u, t) => {
    C.LOOK.rich(v3(CS.x, 0, 18));
    const q = CUR.tag === 'tyre' ? car31(t) : { x: CS.x, d: 6 };
    const ob = car(v3(q.x, 0.05, CS.z), -PI / 2, q.d, CUR.tag === 'scale' ? 1 : 0);
    if (CUR.tag === 'scale') {
      const t0 = wd('giant') - 0.25;
      walkPath('mia', MIA31, t, { speed: 2.4, t0, face: 'c_happy' });
      walkPath('nurse', NU31, t, { speed: 2.0, t0: t0 - 0.6, face: 'c_happy' });
      if (t < t0 + 0.1) CH.mia.g.visible = true;
    }
  };

  // =========================================================================== THE HOSPITAL (white interior) lines 32-37
  const CHAIR = C.A.miaChair, LOBBY_CUT = ['lobby.front', 'lobby.ceiling'];
  const MIA_SIT = v3(CHAIR.x, 0, CHAIR.z);                         // chair faces +X
  const sitMia = (o = {}) => S('mia', MIA_SIT, -PI / 2, { t: CUR.lt, sit: 1, ...o });
  // ---- 32 A nurse gave Mia a juice box.   the nurse walks in and hands it over; insert: the straw goes in
  SUB[32] = [
    { tag: 'give', L: [CHAIR.x + 1.1, 1.05, CHAIR.z], a: 62, e: 8, r: 4.2, push: 0.15, roll: [0, 6], cut: LOBBY_CUT },
    { at: 'juice', tag: 'ins', L: [CHAIR.x + 0.4, 1.2, CHAIR.z], a: 75, e: 10, r: 1.35, push: 0.22, cut: LOBBY_CUT, keepNear: true },
  ];
  const NU32 = [[CHAIR.x - 1.4, CHAIR.z - 3.6], [CHAIR.x + 0.65, CHAIR.z - 0.95]];
  SHOTS[32] = (u, t) => {
    C.LOOK.hosp(v3(CHAIR.x + 1, 0, CHAIR.z));
    const tg = wd('gave') - 0.1;
    if (CUR.tag === 'give') {
      const q = walkPath('nurse', NU32, t, { speed: 2.4, t0: tg - 0.1 - 3.5 / 2.4 + 0.45, face: 'c_happy' });
      const hand = ease(seg(t, wd('mia') - 0.25, wd('mia') + 0.05));
      if (q.done) S('nurse', v3(NU32[1][0], 0, NU32[1][1]), E.faceTo(v3(NU32[1][0], 0, NU32[1][1]), MIA_SIT), { t, face: 'c_happy' });
      const target = v3(CHAIR.x + 0.5, 1.05, CHAIR.z - 0.3), tk = wd('mia') + 0.08, back = ease(seg(t, tk + 0.1, tk + 0.45));
      armTo('nurse', 'R', target, hand * (1 - back));
      sitMia({ face: 'c_happy', faces: [['mia', 'c_grin']] });
      const mh = ease(seg(t, wd('mia') - 0.15, tk)), m = CH.mia.g; m.updateMatrixWorld(true);
      armTo('mia', 'R', target.clone().lerp(m.localToWorld(v3(0.12, 1.05, -0.45)), ease(seg(t, tk + 0.05, tk + 0.4))), mh);
      C.hold('juice', t < tk ? 'nurse' : 'mia', 'R');
    } else {
      sitMia({ face: 'c_grin' });
      const m = CH.mia.g; m.updateMatrixWorld(true);
      const up = 0.16 * ease(seg(t, wd('box') + 0.05, wd('box') + 0.5)), bob = 0.015 * Math.sin(t * 9);
      armTo('mia', 'R', m.localToWorld(v3(0.12, 1.05 + up + bob, -0.45 + up * 0.6)), 1); armTo('mia', 'L', m.localToWorld(v3(-0.05, 1.05 + 0.18 * ease(seg(t, wd('juice'), wd('box') + 0.1)) + up, -0.45 + up * 0.6)), 1);
      CH.mia.P.Head.rotation.x += 0.12 * ease(seg(t, wd('box'), wd('box') + 0.3)); CH.mia.g.position.y += 0.02 * Math.abs(Math.sin(t * 6));
      const jb = C.hold('juice', 'mia', 'R'); const st = jb.getObjectByName('StrawTip'); if (st) st.parent.scale.y = 1;
    }
  };
  // ---- 33 Two sips later, she was asleep.   two sips, legs swinging, then she keels over sideways asleep; the box drops and rolls
  SUB[33] = [{ tag: 'sips', L: [CHAIR.x + 0.3, 0.95, CHAIR.z - 0.3], a: 70, e: 8, r: 3.0, push: 0.16, cut: LOBBY_CUT }];
  SHOTS[33] = (u, t) => {
    C.LOOK.hosp(v3(CHAIR.x + 1, 0, CHAIR.z));
    const ta = wd('asleep') - 0.3, k = ease(seg(t, ta, ta + 0.45));
    sitMia({ face: 'c_happy', faces: [['asleep', 'sleep']] });
    const m = CH.mia; m.P.LegL.rotation.x += 0.35 * Math.sin(t * 7) * (1 - k); m.P.LegR.rotation.x -= 0.35 * Math.sin(t * 7) * (1 - k);
    m.g.rotation.z = 0.62 * k; m.g.position.y -= 0.05 * k; m.g.position.z += 0.25 * k;   // keels over toward the free chair
    m.g.updateMatrixWorld(true);
    const sip = t < ta ? Math.max(0, Math.sin(PI * clamp((t - wd('two') + 0.1) / 0.55) * 2)) : 0;
    if (t < ta) { armTo('mia', 'R', m.g.localToWorld(v3(0.08, lerp(1.05, 1.5, sip), lerp(-0.45, -0.25, sip))), 1); C.hold('juice', 'mia', 'R'); }
    else { // the box falls from her hand and rolls on the tiles
      const f = t - ta, x0 = CHAIR.x + 0.4, fall = Math.min(1, f / 0.35);
      C.put('juice', v3(x0 + 0.9 * sOut(clamp(f / 1.0)), 0.75 * (1 - fall * fall), CHAIR.z - 0.3), 0, 1, { rz: fall * PI / 2, rx: f * 3 });
    }
  };
  // ---- 34 I snuck in and found her room.   a low sneak down the white hall past a nurse's back; his face at the door's window
  const HALL_CUT = ['hall.front', 'hall.ceiling'], HD = C.A.miaDoorHall; // (1802, 0, -1.6)
  const SNEAK = [[C.FR.A[0] - 9, -0.6], [HD.x - 0.3, -0.9], [HD.x, HD.z - 0.25]];
  SUB[34] = [
    { tag: 'sneak', mv: 'truck', get path() { return st => { const q = MV.pathWalk(SNEAK, st + subStart(), { speed: 4.0, t0: -0.4 }); return [q.x, 0, q.z]; }; }, a: 0, e: 6, r: 6.0, off: [0, 1.0, 0], cut: HALL_CUT },
    { at: 'found', tag: 'peek', L: [C.FR.M[0] - 2.85, 1.55, -2.4], a: 172, e: 3, r: 2.9, push: 0.16, keepNear: true },
  ];
  SHOTS[34] = (u, t) => {
    C.LOOK.hosp(v3(HD.x - 3, 0, 0));
    if (CUR.tag === 'sneak') {
      const q = MV.pathWalk(SNEAK, t, { speed: 4.0, t0: -0.4 });   // already walking at the cut (a start from rest flipped the truck camera 0.15 s in)
      S('dan', v3(q.x, 0, q.z), q.ry, { t, walk: 0, dist: q.dist * 0.8, sneak: 1, amp: 0.9, face: 'c_worried' });
      walkPath('nurse', [[HD.x - 1.5, 1.2], [HD.x - 14, 1.2]], t, { speed: 1.3, face: 'c_happy' });
    } else {
      // his eyes at the small window (seen from inside the room); the door eases open and he slips through
      const to = wd('her') + 0.05, op = ease(seg(t, to, to + 0.45));
      node('room', 'RoomDoor').rotation.y = -1.2 * op;   // swings away from the lens (the old +0.9 slapped the slab over the frame)
      S('dan', v3(C.FR.M[0] - 2.94 + 0.45 * op, 0, -1.9 - 0.55 * op), op > 0.3 ? 0.35 * op : 0, { t, face: 'c_worried', faces: [['found', 'c_sus'], [to + 0.15, 'c_worried']], walk: 0, dist: op * 0.8, sneak: op > 0.05 ? 1 : 0, headY: op > 0.3 ? 0.5 * Math.sin((t - to) * 6) : 0.3 * Math.sin(t * 5) });
    }
  };
  // ---- 35 In the bed next to her was the pale girl from the wall.
  const ROOM_CUT = ['room.ceiling'], LM = C.A.lieMia, LG = C.A.lieGirl, RM = C.FR.M;
  const lieBoth = (o = {}) => {
    lieAt('mia', v3(LM.x, LM.y + 0.18, LM.z + 1.6), 0, { face: 'sleep', blink: false });
    lieAt('pale', v3(LG.x, LG.y + 0.18, LG.z + 1.5), 0, { face: o.pale || 'sleep', headY: o.headY || 0, blink: o.blink ?? false });
    paleFace2();
  };
  // QA (story clarity): the pale girl must read as the SAME paper-white girl from the wall: her bun fringe covered her eyes and
  // her glasses sat over her mouth on the pillow. Same fix as act1's paleFace (act1's STAGE_RESET restores both every frame).
  let pHair = null, pGl = null; CH.pale.g.traverse(n => { if (n.isMesh && /space_buns/.test(n.name)) pHair = n; if (n.isMesh && /Accessory_\(MeshPart\)/.test(n.name)) pGl = n; });
  const pHair0 = pHair && pHair.position.clone();
  const paleFace2 = () => { if (pGl) pGl.visible = false; if (!pHair) return; const ws = pHair.parent.getWorldScale(v3(0, 0, 0)).y; pHair.position.y = pHair0.y + 0.12 / ws; pHair.position.z = pHair0.z + 0.03 / ws; };
  const CREEP = [[RM[0] - 3.0, RM[2] + 3.0], [RM[0] - 0.4, RM[2] - 0.6]];
  SUB[35] = [
    { tag: 'creep', mv: 'orbit', L: [(LM.x + LG.x) / 2, 0.8, (LM.z + LG.z) / 2 - 0.15], a: 90, r: 6.8, pan: 14, cut: ROOM_CUT }, // QA: top-down, the two beds stacked in the frame: Mia asleep, the girl right next to her
    { at: 'pale', tag: 'girl', mv: 'dolly', L: [LG.x, LG.y + 0.3, LG.z - 0.05], a: 40, e: 55, r: 1.9, push: 0.45, cut: ROOM_CUT },
    { at: 'wall', tag: 'flinch', L: [RM[0] - 0.4, 1.6, RM[2] - 0.6], a: 60, e: 10, r: 2.1, push: 0.2, cut: ROOM_CUT },
  ];
  SHOTS[35] = (u, t) => {
    C.LOOK.hosp(v3(RM[0], 0, RM[2] - 2));
    const tp = wd('pale') - 0.1, turn = ease(seg(t, tp + 0.1, tp + 0.4));
    lieBoth({ pale: t > tp ? 'c_sad' : 'sleep', headY: 0.9 * turn, blink: t > tp });
    const tw = wd('wall') - 0.08;
    if (t < tw) {
      const q = MV.pathWalk(CREEP, t, { speed: 2.0, t0: 0 });
      if (!q.done) S('dan', v3(q.x, 0, q.z), q.ry, { t, walk: 0, dist: q.dist, sneak: 1, face: 'c_worried' });
      else S('dan', v3(CREEP[1][0], 0, CREEP[1][1]), E.faceTo(v3(CREEP[1][0], 0, CREEP[1][1]), v3(LG.x, 1.2, LG.z)), { t, face: 'c_worried' });
    } else {
      M_('dan', v3(CREEP[1][0], 0, CREEP[1][1]), faceCam(60) - 0.15, MV.recoil(t, { t0: tw, back: 0.55 }), { face: 'c_gasp', faces: [['wall', 'c_gasp', null, { x: true }]] });
    }
  };
  // ---- 36 "Tomorrow you'll feel brand new," her mom said.   she strokes the girl's hair; Daniel ducks behind the curtain
  SPK[own(36)] = 'richmom';
  const GM = C.A.girlMom, MOM36 = v3(LG.x + 1.05, 0, LG.z + 0.8);
  SUB[36] = [
    { tag: 'mom', L: [LG.x + 0.6, 1.55, LG.z + 0.5], a: -60, e: 10, r: 2.9, push: 0.14, roll: [0, 4], cut: ROOM_CUT },
    { at: 'her', tag: 'duck', L: [RM[0] - 0.2, 0.85, RM[2] - 2.0], a: 10, e: 22, r: 2.6, push: 0.15, cut: ROOM_CUT },
  ];
  SHOTS[36] = (u, t) => {
    C.LOOK.hosp(v3(RM[0] + 1, 0, RM[2] - 2));
    lieBoth({ pale: 'c_sad', blink: true, headY: CUR.tag === 'mom' ? 0.35 : 0 });
    S('richmom', MOM36, PI / 2, { t, face: 'c_happy', say: { mode: 'flap', gesture: false } });
    armTo('richmom', 'R', v3(LG.x + 0.3 + 0.12 * Math.sin(t * 4), 1.6 + 0.06 * Math.sin(t * 8), LG.z + 0.05 + 0.28 * Math.sin(t * 4)), 0.95);
    CH.richmom.P.Torso.rotation.x -= 0.15 + 0.07 * Math.sin(t * 4); CH.richmom.P.Head.rotation.x += 0.07 * Math.sin(t * 9); CH.richmom.P.Head.rotation.y += 0.12 * Math.sin(t * 2.2); // bent over the bed, stroking
    // Daniel ducks behind the privacy curtain, a hand over his mouth; the curtain swishes
    const td = wd('her') - 0.12, dk = ease(seg(t, td, td + 0.3));
    const DP = v3(RM[0] - 0.2, 0, RM[2] - 2.2);
    if (CUR.tag === 'duck') {
      M_('dan', DP, faceCam(10) - 0.2, MV.kneel(t, { t0: td, dur: 0.3, bow: 0.25 }), { face: 'c_worried' });
      const m = CH.dan.g; { const P = CH.dan.P, k = ease(seg(t, td + 0.3, td + 0.5)); P.Torso.rotation.x += 0.05 * Math.sin(t * 7) * k; P.Head.rotation.y += (0.55 * ease(seg(t, td + 0.55, td + 0.7)) * (1 - ease(seg(t, td + 1.0, td + 1.12)))) + 0.03 * Math.sin(t * 31) * k; m.position.y += 0.015 * Math.sin(t * 7) * k; }
      m.updateMatrixWorld(true); armTo('dan', 'R', CH.dan.P.Head.localToWorld(v3(0, 0.6, -0.55)), ease(seg(t, td + 0.15, td + 0.4)));
      const c = node('room', 'PrivacyCurtain'); if (c) { c.rotation.x = 0.06 * Math.sin((t - td) * 9) * Math.exp(-Math.max(0, t - td) * 2.5); }
    }
  };
  // ---- 37 Then I saw the sign taped to the girl's bed.   he belly-crawls under Mia's bed, rises on his knees at the girl's foot rail
  const SC = C.A.signCentre;
  const CRAWL = [[RM[0] - 3.2, RM[2] - 1.6], [RM[0] - 0.2, RM[2] - 1.4], [SC.x - 0.2, SC.z + 0.85]];
  const crawlO = () => ({ speed: 2.6, t0: 0, round: 0.4 });
  SUB[37] = [
    { tag: 'crawl', get L() { const q = MV.pathWalk(CRAWL, CUR.lt, crawlO()); return [q.x + 0.3, 0.4, q.z]; }, a: 5, e: 6, r: 3.6, cut: ROOM_CUT, push: 0.12 },
    { at: 'taped', tag: 'rise', L: [SC.x - 0.25, 1.15, SC.z + 0.7], a: -125, e: 18, r: 2.1, push: 0.18, roll: [0, -3], cut: ROOM_CUT },
  ];
  SHOTS[37] = (u, t) => {
    C.LOOK.hosp(v3(RM[0] + 1, 0, RM[2] - 1));
    lieBoth({ pale: 'sleep' });
    const tr = wd('taped') - 0.12;
    if (t < tr) { const q = MV.pathWalk(CRAWL, t, crawlO()); M_('dan', v3(q.x, 0, q.z), q.ry, MV.crawl(t, { dist: q.dist, belly: 1, sc: CH.dan.sc }), { face: 'c_worried' }); }
    else {
      const P = v3(SC.x - 0.2, 0, SC.z + 0.85 - 0.16 * ease(seg(t, tr + 0.4, tr + 1.2)));   // leans in to read it
      const up = ease(seg(t, tr, tr + 0.4)), qe = MV.pathWalk(CRAWL, tr, crawlO());
      M_('dan', P, lerp(qe.ry, 0.15, up), MV.mix(MV.crawl(t, { dist: qe.dist, belly: 1, sc: CH.dan.sc }), MV.kneel(t, { t0: tr - 0.5, dur: 0.01 }), up), { face: 'c_worried', faces: [['bed', 'c_gasp', null, { x: true }]], headX: -0.35 * ease(seg(t, tr, tr + 0.3)) });
    }
  };
}

export function events(E, C) {
  const T = i => E.TIMING.timing[i], W = (i, w, n = 0) => { let k = n; for (const x of T(i).words) if (x.w.toLowerCase().replace(/[^a-z0-9']/g, '') === w && k-- === 0) return x.s; return T(i).start; };
  return [
    { t: W(21, 'trash') - 0.3, id: 'truck_engine', g: 0.7, d: 1.8 },      // the truck in frame through the window
    { t: W(21, 'rumble'), id: 'gate_creak', g: 0.5 },                      // the gate leaves swing in frame
    { t: W(23, 'in'), id: 'car_engine', g: 0.5, d: 1.4 },                  // the gold car rolls into the square
    { t: W(23, 'mia') - 0.3, id: 'car_door', g: 0.6 },                     // its rear door opens (in frame)
    { t: W(25, 'ticket') - 0.1, id: 'boots', g: 0.5 },                     // the guard's steps
    { t: W(25, 'the') + 0.05, id: 'shove', g: 0.6 },                       // the shove
    { t: W(26, 'gate') - 0.15, id: 'gate_creak', g: 0.8 },                 // the big gate opens
    { t: W(26, 'slid') - 0.1, id: 'gravel_slide', g: 0.7 },                // Daniel slides on his back
    { t: W(27, 'grabbed'), id: 'metal_clunk', g: 0.6 },                    // hands on the chassis rail
    { t: W(28, 'it'), id: 'car_engine', g: 0.8, d: 2.0 },                  // the drag under the car
    { t: W(29, 'green'), id: 'sprinkler', g: 0.4, d: 0.9 },                // the sprinklers in frame
    { t: W(30, 'but'), id: 'swing_creak', g: 0.5, d: 0.9 },                // the empty swing
    { t: W(31, 'the'), id: 'brake_squeak', g: 0.6 },                       // the tyres stop
    { t: W(31, 'giant'), id: 'car_door', g: 0.4 },
    { t: W(32, 'a'), id: 'shoe_squeak', g: 0.4 },                          // the nurse walks in
    { t: W(32, 'juice') + 0.1, id: 'straw_pop', g: 0.6 },                  // the straw goes in
    { t: W(33, 'two'), id: 'slurp', g: 0.5 },
    { t: W(33, 'asleep') - 0.05, id: 'box_drop', g: 0.5 },                 // the juice box hits the floor
    { t: W(34, 'her') + 0.05, id: 'door_click', g: 0.5 },                  // the room door opens
    { t: W(35, 'in'), id: 'monitor_beep', g: 0.35 },                       // the heart monitor in frame
    { t: W(35, 'pale'), id: 'monitor_beep', g: 0.35 },
    { t: W(36, 'her') - 0.1, id: 'curtain_swish', g: 0.5 },                // the curtain Daniel ducks behind
  ];
}
