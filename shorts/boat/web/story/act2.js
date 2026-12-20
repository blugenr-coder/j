// Video #5 "Dad's New Boat" - Act 2 (lines 16-34): Picking Day on the dock: the bowl the mayor never reaches into, "Daniel",
// Mia bites the guard, Mom's "I'm sorry", the throw, the black water, the tarp ripped off: DANIEL. The deal, and the twist
// explained ("That's why the mayor didn't need the bowl").
// Contract (docs/bt_scaffold.md): FIRST / LAST, install(E, C) fills E.SUB[i], E.SHOTS[i], E.SPK[i] for i in FIRST..LAST only;
// events(E, C) returns sound cues (absolute s) whose source is on screen. Shot list: docs/bt_shotlist.md (shots 38-76).
// Written to REFERENCE_V2 §11-§14 / FIX_PLAN: lens 70, creeps 0.06-0.10, one idea per sub-shot, snap-then-hold tweens, faces
// 3/4-front on every beat, Roblox walk speeds, props on the hands, effects as white parts (the splash, the foam).
export const FIRST = 16, LAST = 34;

// ---------------------------------------------------------------------------------------------------- the staging plan
// World units, dock deck y 1.55 (x -5..5, z 0..40), the mayor's crate under MayorSpot (0, 2.4, 35.5), the crowd box z 8..29.
const DECK = 1.55;
export const ACT2 = {
  DAN: [0.2, 31.2], MIA: [1.8, 30.85], MOM: [-2.6, 30.5], DAD: [-4.1, 31.1],   // the family at the front of the crowd
  GUARD: [1.6, 32.45],                                                           // where the guard stops: front-right of Daniel
  TREAD: [4.2, 45.0],                                                            // where Daniel lands and treads water
  MOOR: [6.6, 33],                                                               // Dad's new boat along the dock (bow +Z), tight to the edge
};

export function install(E, C) {
  const { THREE, PI, v3, clamp, lerp, SPK, SUB, SHOTS, CH, MV, IX, FXS, CUR, S, M_, walkPath, wd, subT, armTo, handPos, faceTo, crowd, CROWDS, world, std } = E;
  const A = C.A;
  const own = i => { if (i < FIRST || i > LAST) throw new Error(`act2: line ${i} outside ${FIRST}-${LAST}`); return i; };
  const tw = MV.tw, twIO = MV.twIO;
  const F = (id, i) => C.FACE(id, i);
  const P3 = (x, z, y = DECK) => v3(x, y, z);
  const deg = r => r * 180 / PI;
  const H = id => 2.28 * CH[id].sc / 0.407;                              // standing height (with hair)
  const up = (p, h) => [p.x, p.y + h, p.z];
  const neck = (id, p, k = 0.80) => up(p, k * H(id));
  const fwdV = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), rightV = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const loc = (p, ry, x, y, z) => p.clone().add(rightV(ry).multiplyScalar(x)).add(v3(0, y, 0)).add(fwdV(ry).multiplyScalar(z)); // x right, z forward
  const azF = (ry, off = 0) => deg(ry) + 180 + off;                     // the camera azimuth that sees a character with heading ry from the front
  const ryTo = (from, to) => faceTo(from, to);
  const MAYOR = A.mayor.clone();                                         // on his crate (top y 2.4)
  const DAN = P3(...ACT2.DAN), MIA = P3(...ACT2.MIA), MOM = P3(...ACT2.MOM), DAD = P3(...ACT2.DAD), GUARD = P3(...ACT2.GUARD);
  const TR = v3(ACT2.TREAD[0], 0, ACT2.TREAD[1]);
  const MOOR = v3(ACT2.MOOR[0], 0, ACT2.MOOR[1]), MOOR_RY = -PI / 2;
  const RY_MAYOR = 0;                                                    // the mayor faces the crowd (-Z)
  const RY_FAM = PI;                                                     // the family faces the mayor (+Z)
  const boat = (t, o = {}) => C.boat(MOOR, MOOR_RY, { t: E.curT(), ...o });
  const look = () => C.LOOK.day(A.mayor);                                // one look for the whole act (Picking Day noon)
  const crowdLook = (at, o = {}) => crowd('dock', [[0, 'look', { at: [at.x, at.y + 1.6, at.z], ...o }]]);

  // ---- arm helpers: put a HAND (the R6 grip point) on a world point. armTo aims the arm's axis; the grip sits 0.5 stud off it,
  // so iterate the target twice. w blends from the pose the arm had.
  const armHand = (id, side, T, w = 1) => {
    if (w <= 0) return; const J = CH[id].P['Arm' + side], q0 = J.quaternion.clone(), p0 = J.position.clone();
    let tg = T.clone(); for (let k = 0; k < 3; k++) { armTo(id, side, tg, 1); const h = handPos(id, side); tg.add(T.clone().sub(h)); }
    if (w < 1) { J.quaternion.slerpQuaternions(q0, J.quaternion.clone(), w); J.position.lerpVectors(p0, J.position.clone(), w); }
  };
  const pivot = (id, side) => { CH[id].g.updateMatrixWorld(true); return CH[id].P['Arm' + side].getWorldPosition(v3(0, 0, 0)); };
  const reachLen = id => { const j = pivot(id, 'R'), h = handPos(id, 'R'); return j.distanceTo(h); };
  // the two-handed bowl: arms pitched th (0 = straight forward, PI/2 = straight up) with the hands on the rim grips; the bowl is
  // then put upright between the hands (its GripL / GripR on the fists). Returns the bowl.
  const bowlTwoHands = (id, pos, ry, th) => {
    const L = reachLen(id), sL = pivot(id, 'L'), sR = pivot(id, 'R'), mid = sL.clone().add(sR).multiplyScalar(0.5);
    const half = 0.42, sx = sR.distanceTo(sL) / 2, lat = Math.sqrt(Math.max(0.01, L * L - (sx - half) ** 2));
    const ctr = mid.clone().add(v3(0, lat * Math.sin(th), 0)).add(fwdV(ry).multiplyScalar(lat * Math.cos(th)));
    const r = rightV(ry);
    armHand(id, 'L', ctr.clone().add(r.clone().multiplyScalar(-half)));
    armHand(id, 'R', ctr.clone().add(r.clone().multiplyScalar(half)));
    const hm = handPos(id, 'L').add(handPos(id, 'R')).multiplyScalar(0.5);
    return C.put('bowl', hm.add(v3(0, -0.30, 0)), ry);
  };
  // the bowl cradled at the chest in the left arm (the left hand under its left grip)
  const bowlCradle = (id, pos, ry, o = {}) => {
    const b = C.put('bowl', loc(pos, ry, -0.40, 0.47 * H(id), 0.58), ry + (o.spin || 0));
    armHand(id, 'L', loc(pos, ry, -0.80, 0.47 * H(id) + 0.28, 0.58));
    return b;
  };

  // ---- act-local parts: the splash (a white crown, a column, a foam ring, droplets) and the foam ring round a swimmer.
  // Effects are parts (REFERENCE_V2 §14.14): flat white SmoothPlastic, opaque, no particles.
  const white = std(0xf4f7fa, { roughness: 0.45 }), whiteD = std(0xf4f7fa, { roughness: 0.45, side: THREE.DoubleSide });
  // (polish: the splash was an open white cylinder with a pole in it: it read as a bucket / a toilet roll. Now it is built like
  // a Roblox part splash: a crown of 14 thin white blades leaning out, a jet of 4 stacked blocks, flying cubes, and a thin foam
  // ring that widens and is gone after 0.9 s)
  const FX = new THREE.Group(); world.add(FX); FX.visible = false;
  const blades = []; for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1, 0.07).translate(0, 0.5, 0), white); m.name = 'SplashBlade' + k; FX.add(m); blades.push(m); }
  const jet = []; for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), white); m.name = 'SplashJet' + k; FX.add(m); jet.push(m); }
  const ringM = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48).rotateX(-PI / 2), white); ringM.name = 'SplashFoam'; FX.add(ringM);
  const drops = []; for (let k = 0; k < 18; k++) { const d = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), white); d.name = 'SplashDrop' + k; FX.add(d); drops.push(d); }
  const foam = new THREE.Mesh(new THREE.RingGeometry(0.50, 0.60, 32).rotateX(-PI / 2), white); // a thin ring, not a white disc foam.name = 'SwimFoam'; world.add(foam); foam.visible = false;
  const drip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.09, 0.03), white); drip.name = 'PaintDrip'; world.add(drip); drip.visible = false;
  for (const m of [...blades, ...jet, ringM, foam, drip, ...drops]) { m.castShadow = false; m.receiveShadow = true; }
  E.STAGE_RESET.push(() => { FX.visible = false; foam.visible = false; drip.visible = false; for (const d of drops) d.visible = false;
    if (CROWDS.dock) CROWDS.dock.group.position.set(0, 0, 0); });
  const hsh = (k, s) => { const x = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  // the splash at p from t0 (big: the throw; small: bursting up)
  const splash = (p, t0, t, big = 1, crown = true) => {
    const x = t - t0; for (const m of [...blades, ...jet, ...drops]) m.visible = false; ringM.visible = false;
    if (x < 0 || x > 2.0) return;
    FX.visible = true; FX.position.set(p.x, 0, p.z);
    // the crown: blades on a widening circle, up fast (0.12 s) and down (0.6 s), leaning out more as they fall
    const up = clamp(x / 0.12), dn = 1 - clamp((x - 0.25) / 0.6), cr = (0.45 + 0.75 * Math.sqrt(clamp(x / 0.6))) * big;
    for (let k = 0; k < blades.length; k++) {
      const a = (k / blades.length) * 2 * PI + 0.2 * hsh(k, 7), h = (0.9 + 0.7 * hsh(k, 8)) * big * up * dn, m = blades[k];
      m.visible = crown && h > 0.04; m.position.set(Math.cos(a) * cr, 0, Math.sin(a) * cr); m.rotation.set(0, -a + PI / 2, 0);
      m.rotateX(-(0.25 + 0.5 * clamp(x / 0.8))); m.scale.set(big, h, big);
    }
    // the jet: four blocks stacked up the middle, rising to 2.1 and falling back
    const jh = 2.1 * big * Math.sin(PI * clamp((x - 0.05) / 0.85));
    for (let k = 0; k < jet.length; k++) { const m = jet[k], f = (k + 0.5) / jet.length, sz = (0.5 - 0.09 * k) * big;
      m.visible = crown && jh > 0.15; m.scale.setScalar(sz); m.position.set(0.05 * Math.sin(k * 2.1), jh * f, 0.05 * Math.cos(k * 1.7)); m.rotation.set(k * 0.7, k * 0.9, 0); }
    // the foam ring: thin, widening, gone after 1.3 s
    const rr = (0.9 + 1.3 * Math.sqrt(clamp(x / 0.9))) * big; ringM.visible = x < 0.9; ringM.scale.set(rr, 1, rr); ringM.position.y = 0.02;
    for (let k = 0; k < drops.length; k++) {
      const a = (k / drops.length) * 2 * PI + hsh(k, 1), v = (2.0 + 2.4 * hsh(k, 2)) * big, vy = (4.0 + 3.0 * hsh(k, 3)) * big, sz = (0.09 + 0.1 * hsh(k, 4)) * big;
      const y = vy * x - 0.5 * 13 * x * x; if (y < 0) continue;
      const d = drops[k]; d.visible = true; d.scale.setScalar(sz); d.position.set(Math.cos(a) * v * x * 0.55, y, Math.sin(a) * v * x * 0.55); d.rotation.set(x * 6 + k, x * 4, k);
    }
  };
  const foamAt = (p, t) => { foam.visible = true; foam.position.set(p.x, 0.015, p.z); const s = 1 + 0.06 * Math.sin(t * 6.3); foam.scale.set(s, 1, s); };

  // ---- Daniel in the water: chest deep at TR (feet 1.45 under), facing the boat; arms treading at 1 Hz
  const RY_TR = ryTo(TR, MOOR);
  const treadArms = (id, pos, ry, t, w = 1, amp = 1) => {
    // hands out at (and past) the shoulder line, an arm's length off the shoulder, sculling in small circles
    // (polish: the hands were at shoulder height, 0.78 out: the arms lay flat on the surface like wings. Now the arms go down
    // into the water at ~45 deg, out and a little forward, so only the shoulders and upper arms show, sculling in small circles)
    if (w <= 0) return; const s = Math.sin(2 * PI * t), c = Math.cos(2 * PI * t), h = 0.30 * H(id);
    armHand(id, 'L', loc(pos, ry, -0.64 - 0.06 * c * amp, h + 0.05 * s * amp, 0.26 + 0.09 * s * amp), w);
    armHand(id, 'R', loc(pos, ry, 0.64 + 0.06 * c * amp, h - 0.05 * s * amp, 0.26 - 0.09 * s * amp), w);
  };
  const swimmer = (t, o = {}) => {
    const p = TR.clone().add(v3(0, -1.08 + (o.dy || 0) + 0.06 * (o.amp ?? 1) * Math.sin(2 * PI * t), 0)), ry = (o.ry ?? RY_TR) + 0.06 * (o.amp ?? 1) * Math.sin(PI * t); // the chest just clears the water; QA: he bobs with each stroke and turns a little (he hung dead still in the water)
    S('dan', p, ry, { t, face: o.face || F('dan', 26).worried, faces: o.faces, float: 0.0001, headX: o.headX || 0, blink: o.blink });
    if (o.cough) { const P = CH.dan.P; P.Torso.rotateX(-o.cough); P.Head.rotateX(-0.5 * o.cough); }
    treadArms('dan', p, ry, t, o.armW ?? 1, o.amp ?? 1);
    if (o.foam !== false) foamAt(TR, t);
    return p;
  };

  // =============================================================================================================== lines
  // ---- 16 "At noon, the whole town came to the dock." (shots 38-39) the family walks onto the dock toward the lens, then
  // the whole town walks in behind them and stops facing the mayor
  {
    const i = own(16), TCR = 2.6, ARR = 2.1;
    const walkers = [['dan', DAN, 4.6], ['mia', MIA, 3.2], ['mom', MOM, 4.2], ['dad', DAD, 4.2]];
    const path = (p, v) => [[p.x, p.z - v * ARR], [p.x, p.z]];
    const PATHS = Object.fromEntries(walkers.map(([id, p, v]) => [id, path(p, v)]));
    SUB[i] = [
      // (polish: the family sat small in the top third over an empty floor, merged with the crowd. Now the family walks at the
      // lens knees-up, with the town behind them; the wide sees the crowd fill the dock, not the planks in front of it)
      { tag: 'fam', mv: 'push', L: [-0.4, DECK + 1.5, 23.0], a: 6, e: 6, r: 5.8, push: 0.04, who: 'dan' }, // QA: 0.04 (x1.6 in camera.js): Mia walked within 1.2 u of the lens
      { at: 'whole', tag: 'wide', mv: 'npush', L: [-0.3, DECK + 2.0, 27.0], a: 16, e: 8, r: 12, who: 'dan', push: 0.11 }, // QA: e 15 -> 8, the bottom 45% was empty planks
    ];
    SHOTS[i] = (u, t) => {
      look();
      for (const [id, p, v] of walkers) walkPath(id, PATHS[id], t, { speed: v, t0: -0.08, face: id === 'dan' ? F('dan', i).worried : id === 'mia' ? F('mia').worried : id === 'mom' ? F('mom').sad : F('dad').base });
      S('mayor', MAYOR, RY_MAYOR, { t, face: F('mayor').base });
      // the town walks in behind the family, still arriving as the line ends (polish: at 2.1 u/s, half the Roblox walk, the
      // crowd's front row overlapped the family and crowd members walked between them and the lens; now the town walks at
      // the Roblox 4.6 u/s from 4-5 u behind the family)
      CROWDS.dock.group.position.z = -4.6 * TCR * 0.97;
      crowd('dock', [[0, 'walk', { dir: 0, speed: 4.6 }], [TCR, 'look', { at: [MAYOR.x, MAYOR.y + 1.6, MAYOR.z] }]]);
    };
  }

  const BOWL_UP = [[0.32, 4.89, 35.09], [1.16, 5.75, 35.93]]; // the raised bowl's box (measured), for the insert
  // ---- 17 "The mayor held up a big bowl full of names." (40-41) he RAISES the bowl over his head; insert on the heaped names
  // the bowl rides upright on his left palm (the hand on his shoulder line, so the arm never crosses his chest): from his
  // chest up beside his top hat on "held" (0.25 s, then dead still)
  const raiseBowl = (t, ry) => {
    const k = tw(t, wd('held') - 0.06, 0.25, 'quadOut'), h = H('mayor');
    const T = loc(MAYOR, ry, -lerp(0.80, 0.76, k), lerp(0.5, 1.13, k) * h, lerp(0.58, 0.22, k));
    armHand('mayor', 'L', T);
    return C.put('bowl', handPos('mayor', 'L').add(v3(0, 0.02, 0)), ry);
  };
  {
    const i = own(17);
    SUB[i] = [
      { tag: 'raise', mv: 'push', L: neck('mayor', MAYOR, 0.86), a: 165, e: 9, r: 8.6, push: 0.08, who: 'mayor' }, // QA: from over the crowd: the front rows cheer the bowl in the bottom of the frame (r 5.4 e 4: a man alone on a crate, dead still)
      { at: 'bowl', tag: 'ins', mv: 'push', L: [-0.7, 5.0, 35.5], a: 168, e: 8, r: 4.3, fov: 55, push: 0.06, who: 'mayor' }, // MCU: his face under the raised bowl (polish: r 3.3 cut the bowl at the frame edge)
    ];
    SHOTS[i] = (u, t) => {
      look();
      S('mayor', MAYOR, RY_MAYOR, { t, face: F('mayor').base, faces: [['names', F('mayor').sus]] });
      const b = raiseBowl(t, RY_MAYOR);
      if (CUR.tag === 'ins') b.rotation.y += 0.1 * clamp(CUR.st / 1.2);
      crowd('dock', [[0, 'look', { at: up(MAYOR, 1.6), face: 'c_neutral' }], [wd('held') + 0.1, 'cheer', { at: up(MAYOR, 2.4) }]]); // QA: the town cheers the bowl (was a still crowd)
      for (const [id, p] of [['dan', DAN], ['mia', MIA], ['mom', MOM], ['dad', DAD]]) S(id, p, RY_FAM, { t, face: id === 'dan' ? F('dan', i).worried : id === 'mia' ? F('mia').worried : id === 'mom' ? F('mom').sad : F('dad').base });
    };
  }

  // ---- 18 "But he didn't even put his hand in." (42-43) the bowl at his chest, he scans the crowd; insert: the hand by the rim
  const SCAN = 0.44; // the mayor's body turn (rad) as he scans the crowd, carried into line 19
  {
    const i = own(18);
    SUB[i] = [
      { tag: 'scan', mv: 'push', L: neck('mayor', MAYOR), a: 192, e: 13, r: 6.4, push: 0.07, who: 'mayor' }, // QA: r 4.3 -> 6.4, the crowd heads in the frame
      // (story QA: from e 22 the hand sat outside the frame edge. Now from the front and higher (e 30): the heaped names, and
      // his hand stopping a hand's width beside the rim, then dropping. A hand over the names read as reaching IN)
      { at: 'hand', tag: 'ins', mv: 'insert', prop: [[-1.12, 3.68, 34.5], [0.45, 4.95, 35.7]], a: 172, e: 30, margin: 0.1 },
    ];
    SHOTS[i] = (u, t) => {
      look();
      const ry = RY_MAYOR + SCAN * tw(t, 0.25, 0.4, 'linear');
      S('mayor', MAYOR, ry, { t, face: F('mayor').sus });
      const b = bowlCradle('mayor', MAYOR, ry);
      if (CUR.tag === 'ins') { // the right hand comes up toward the rim, STOPS a hand's width short of it, and drops away
        const st = CUR.st, w = tw(st, -0.05, 0.2) * (1 - tw(st, 0.5, 0.2, 'quadIn'));
        armHand('mayor', 'R', loc(MAYOR, ry, 0.42, 0.47 * H('mayor') + 0.45, 0.62), w);
      }
      crowd('dock', [[0, 'cheer', { at: up(MAYOR, 2.4) }], [wd('hand') - 0.3, 'look', { at: up(MAYOR, 1.6), face: 'c_neutral', react: 0.3 }]]); // QA: the cheer runs on, then dies as nobody sees his hand go in
      for (const [id, p] of [['dan', DAN], ['mia', MIA], ['mom', MOM], ['dad', DAD]]) S(id, p, RY_FAM, { t, face: id === 'dan' ? F('dan', i).worried : id === 'mia' ? F('mia').worried : id === 'mom' ? F('mom').sad : F('dad').base });
    };
  }

  // ---- 19 He just looked right at me. "Daniel," he said. (44-46) head snap, body follows; Daniel freezes; the mayor points
  {
    const i = own(19); SPK[i] = 'mayor';
    SUB[i] = [
      { tag: 'snap', mv: 'push', L: neck('mayor', MAYOR), a: 168, e: 4, r: 4.4, push: 0.07, who: 'mayor' },
      // (polish: the cut to Daniel came on "right", so the head snap on "looked" fell on the last frame; the cut is now on "me".
      // The point was shot straight down the arm (a 188): a stub of arm; now 3/4 so the arm reads as a point at Daniel)
      { at: 'me', tag: 'dan', mv: 'npush', L: neck('dan', DAN, 0.78), a: -40, e: 6, r: 3.6, who: 'dan' },
      { at: 'daniel', tag: 'point', mv: 'arc', L: neck('mayor', MAYOR), a: 212, e: 9, r: 4.5, pan: 8, roll: 6, push: 0.08, who: 'mayor' },
    ];
    SHOTS[i] = (u, t) => {
      look();
      const ts = wd('looked') + 0.02, back = 1 - tw(t, ts + 0.03, 0.3, 'linear'), ry = RY_MAYOR + SCAN * back;
      const head = t < ts ? 0 : -SCAN * back; // the head snaps on the word (1 frame), the body follows in 0.3 s
      S('mayor', MAYOR, ry, { t, face: F('mayor').sus, faces: [['looked', F('mayor').base]], headY: head, say: { mode: 'flap', gesture: false },
        point: tw(t, wd('daniel') - 0.12, 0.15) });
      bowlCradle('mayor', MAYOR, ry);
      const fl = t > wd('me') - 0.04 ? Math.sin(PI * clamp((t - wd('me') + 0.04) / 0.1)) : 0; // one 0.1 s flinch, then dead still
      S('dan', DAN, RY_FAM, { t, face: F('dan', i).base, faces: [['me', F('dan', i).shock]], blink: false });
      if (fl) CH.dan.P.Torso.rotateX(0.07 * fl);
      S('mia', MIA, RY_FAM + 0.15, { t, face: F('mia').worried, faces: [['daniel', F('mia').fear]] });
      for (const [id, p, f] of [['mom', MOM, F('mom').sad], ['dad', DAD, F('dad').base]]) S(id, p, RY_FAM, { t, face: f });
      crowd('dock', [[0, 'look', { at: up(MAYOR, 1.6), face: 'c_neutral' }], [wd('daniel') + 0.1, 'look', { at: up(DAN, 1.4), face: 'c_shock', react: 0.2 }]]);
    };
  }

  // ---- 20 "Mia screamed. She bit the guard who grabbed me." (47-49) Mia screams; the guard has Daniel's arm and Mia BITES his
  // forearm; he shakes the hand, the other one on Daniel, and fish2 pulls Mia back
  const RY_GUARD = ryTo(GUARD, DAN);
  const grabDan = (t, at, o = {}) => IX.run(S, CH, { kind: 'grab', a: 'guard', b: 'dan', pa: (o.pa || GUARD).toArray(), pb: DAN.toArray(), at, tug: 0.35, hand: o.hand || 'R', arm: 'L',
    ryB: o.ryB, faceA: o.faceA, faceB: o.faceB }, t, wd);
  {
    const i = own(20);
    const RY_MIA = RY_FAM - 0.25;
    SUB[i] = [
      // (polish: the scream was framed past the guard's black back at the left edge, and the bite was shot from behind
      // Daniel and the guard, so Mia's bite was hidden behind two backs. Now Mia screams into the lens with the guard and
      // Daniel behind her, and the bite is seen from high in front of the guard (over the crowd's heads): his pain face, Mia's
      // teeth on his forearm, nothing between)
      { tag: 'mia', mv: 'npush', L: neck('mia', MIA, 0.76), a: 50, e: 6, r: 3.3, who: 'mia' },
      { at: 'she', tag: 'shake', mv: 'arc', L: [1.3, DECK + 1.6, 31.4], a: 196, e: 15, r: 4.6, pan: 8, roll: 6, push: 0.08, who: 'guard' }, // QA: from e 32 the guard's face was the top of his hair: the bite never read
    ];
    SHOTS[i] = (u, t) => {
      look();
      const tb = wd('bit') - 0.08, tsh = wd('who') - 0.04; // the bite and the shake play in one guard shot
      const r = grabDan(t, -0.5, { faceA: t < tb + 0.08 ? F('guard').base : t < tsh ? F('guard').pain : F('guard').angry, faceB: F('dan', i).fear });
      // Mia: screams on "screamed" (up on her toes), then lunges at the guard's forearm and bites (head to the arm in 0.12 s)
      const toe = 0.06 * tw(t, wd('screamed') - 0.05, 0.1);
      const lun = tw(t, tb, 0.12, 'quadOut') * (1 - tw(t, tsh + 0.15, 0.25, 'quadOut'));
      const fore = r.a.solved ? r.a.solved.wrist.clone().lerp(pivot('guard', 'R'), 0.45) : up(GUARD, 2);
      const fd = Math.hypot(fore.x - MIA.x, fore.z - MIA.z), mp = MIA.clone().lerp(v3(fore.x, DECK, fore.z), Math.max(0, fd - 1.05) / fd * lun).add(fwdV(RY_MIA).multiplyScalar(-0.3 * tw(t, tsh + 0.15, 0.3, 'quadOut')));
      S('mia', mp.add(v3(0, toe, 0)), t < tb ? RY_MIA : ryTo(mp, fore), { t, face: F('mia').fear, faces: [['screamed', F('mia').scream], ['she', F('mia').shout]], ...(t < wd('she') - 0.04 ? { lookAt: 'cam' } : {}) });
      if (lun > 0) { // both hands clamp on his arm at her shoulder width, the head dips in to bite
        const rym = ryTo(mp, fore); CH.mia.P.Torso.rotateX(-0.35 * lun);
        armHand('mia', 'L', loc(mp, rym, -0.55, fore.y - mp.y, 0.35), lun); armHand('mia', 'R', loc(mp, rym, 0.55, fore.y - mp.y, 0.35), lun);
      }
      { // her feet step with every move of the root: the lunge (one long step) and the pull back (two quick steps)
        const P = CH.mia.P, st1 = Math.sin(PI * clamp((t - tb) / 0.14)), pb = clamp((t - tsh - 0.15) / 0.3), st2 = Math.sin(2 * PI * pb) * (pb > 0 && pb < 1 ? 1 : 0);
        P.LegR.rotateX(-0.7 * st1); P.LegL.rotateX(0.35 * st1); P.LegL.rotateX(0.6 * st2); P.LegR.rotateX(-0.6 * st2);
      }
      // the guard's bitten (right) hand is shaken twice; his left hand now holds Daniel's shoulder
      if (t > tsh) {
        const s = t - tsh, sh = Math.abs(Math.sin(2 * PI * s / 0.3)) * (s < 0.6 ? 1 : 0); // shaken up off the rest, twice
        const gp = CH.guard.g.position.clone(), gry = CH.guard.g.rotation.y; // where the grab left him
        armHand('guard', 'L', loc(gp, gry, -0.68, 0.58 * H('guard'), 0.5), tw(s, 0, 0.15));   // on Daniel's shoulder
        armHand('guard', 'R', loc(gp, gry, 0.74, 0.55 * H('guard') + 0.25 * sh, 0.35), tw(s, 0, 0.12));
        // fish2 (a townsman) steps in behind Mia and pulls her back by the shoulders
        // (polish: he came in straight behind her, on the lens line of the bite shot, 1 u from the lens; now he steps in at her
        // back-left shoulder, facing her, off that line)
        const fp = loc(MIA, RY_MIA, -0.55, 0, -1.1), ryf = ryTo(fp, MIA);
        S('fish2', fp, ryf, { t, face: F('fish2').base });
        armHand('fish2', 'L', loc(fp, ryf, -0.7, 0.66 * H('mia'), 0.75), tw(s, 0.05, 0.2));
        armHand('fish2', 'R', loc(fp, ryf, 0.7, 0.66 * H('mia'), 0.75), tw(s, 0.05, 0.2));
      }
      S('mayor', MAYOR, RY_MAYOR, { t, face: F('mayor').base });
      for (const [id, p, f] of [['mom', MOM, F('mom').sad], ['dad', DAD, F('dad').base]]) S(id, p, RY_FAM, { t, face: f });
      crowdLook(DAN, { face: 'c_shock' });
    };
  }

  // ---- 21 "I looked at Mom." (50) Daniel, held by the arm, TURNS his whole body to Mom (0.4 s)
  const RY_TO_MOM = ryTo(DAN, MOM);
  // lines 21-22: once Daniel has turned to Mom the guard, a step behind him and facing the same way, keeps his LEFT hand on
  // the outside of Daniel's left upper arm (on his own shoulder line: the arm never crosses his chest)
  const DSH = loc(DAN, RY_TO_MOM, -0.62, 0.75 * H('dan'), 0), GUARD2 = loc(DSH, RY_TO_MOM, 0.66, 0, -0.55).setY(DECK);
  const guardHold = (t, w) => { S('guard', GUARD2, RY_TO_MOM, { t, face: F('guard').angry }); armHand('guard', 'L', DSH, w); };
  {
    const i = own(21);
    SUB[i] = [{ tag: 'turn', mv: 'arc', L: neck('dan', DAN, 0.78), a: -55, e: 6, r: 3.6, pan: 8, roll: 6, push: 0.08, who: 'dan' }];
    SHOTS[i] = (u, t) => {
      look();
      const k = tw(t, wd('looked') - 0.1, 0.4, 'linear'), d = ((RY_TO_MOM - RY_FAM + 3 * PI) % (2 * PI)) - PI;
      S('dan', DAN, RY_FAM + d * k, { t, face: t < wd('mom') - 0.03 ? F('dan', i).fear : F('dan', i).worried });
      // the guard where line 20 left him, his right hand still up where Daniel's arm was as Daniel twists away from it
      const gp = P3(1.02, 31.93), gry = ryTo(gp, DAN);
      S('guard', gp, gry, { t, face: F('guard').angry });
      armHand('guard', 'R', loc(gp, gry, 0.72, 0.58 * H('guard'), 0.5), 1 - tw(k, 0.6, 0.4, 'linear'));
      S('mom', MOM, ryTo(MOM, DAN) + 0.35, { t, face: F('mom').sad, headX: 0.25 });
      S('dad', DAD, RY_FAM - 0.5, { t, face: F('dad').base });
      S('mia', MIA.clone().add(v3(-0.4, 0, -0.5)), RY_FAM - 0.2, { t, face: F('mia').shout });
      const f2 = loc(MIA, RY_FAM - 0.25, 0.2, 0, -1.45);
      S('fish2', f2, RY_FAM - 0.25, { t, face: F('fish2').base });
      armHand('fish2', 'L', loc(f2, RY_FAM - 0.25, -0.74, 0.62 * H('fish2'), 0.6)); // his hand on her shoulder
      crowdLook(DAN, { face: 'c_shock' });
    };
  }

  // ---- 22 "I'm sorry," she said. (51, key MCU) Mom, eyes down, hands clasped; Dad beside her looks away at the boat
  {
    const i = own(22); SPK[i] = 'mom';
    // (polish: r 2.4 at fov 55 put her head at 23% of the frame with the lilac hoodie filling the bottom half, and Dad's
    // head grew out of hers from behind. Now she faces the mayor, away from Daniel, eyes down; the lens is in front of her
    // (a 30) with the crowd behind and Dad / Daniel out of frame: a key MCU, head ~14%)
    const RY_MOM = RY_FAM + 0.2;
    SUB[i] = [{ tag: 'mom', mv: 'push', L: neck('mom', MOM, 0.84), a: 30, e: 4, r: 3.2, fov: 55, push: 0.12, who: 'mom' }]; // QA: 0.06 measured static on the new voice timing
    SHOTS[i] = (u, t) => {
      look();
      // (story QA: c_sad under her glasses rims read as a scowl at 540x960; tears read as guilt on one watch)
      S('mom', MOM, RY_MOM, { t, face: F('mom').tears, headX: 0.22, say: { mode: 'flap', gesture: false } });
      S('dad', DAD, ryTo(DAD, MOOR) , { t, face: F('dad').base });
      S('dan', DAN, RY_TO_MOM, { t, face: F('dan', 21).worried });
      guardHold(t, 1);
      crowdLook(DAN, { face: 'c_neutral' });
    };
  }

  // ---- 23 "Two fishermen grabbed my arms and legs and swung me over the edge." (52-54) they grab him, LIFT him flat, and SWING him
  // over the edge of the dock end
  // Staging (R6 studs: stud = the character's scale): Daniel lies flat along X, head toward -X, face up. fish1 stands at
  // his head end facing +X and holds both wrists (his arms up over his head in a V); fish2 stands at his feet end facing
  // -X and holds both ankles (his legs kicked out in a V). Every grip sits at the carrier's own shoulder line (local x
  // +-0.7), so no arm swings in through the chest. The swing: Daniel heaves out over the water (+Z) and up; both men
  // twist their bodies with it, turning to face their grip.
  const EDGE_Z = 39.1, TC = 2.2, CAR_Y = DECK + 1.5;           // Daniel's torso centre (x) and the carried axis height
  const F1 = P3(TC - 1.04, EDGE_Z), F2 = P3(TC + 1.33, EDGE_Z);  // fish1 at the head end, fish2 at the feet end
  const CMID = P3(TC, EDGE_Z);
  const SWING_P = 0.5, SW_A = 0.45; // (polish: 0.2 u of swing did not read as a swing; now 0.45 u out and 0.3 u up)
  const LIE_X = new THREE.Matrix4().makeBasis(v3(0, 0, 1), v3(-1, 0, 0), v3(0, -1, 0)); // local +Y (up) -> -X, local -Z (front) -> +Y
  const LEG_V = 1.0;                                             // the legs' V (rad each side): ankles 0.83 off the axis
  // Daniel's grips for a body axis at (x = TC, y, z): wrists over the head, ankles at the feet, each +-0.7 off the axis
  const grips = (y, z) => ({ wL: v3(TC - 0.5, y, z - 0.83), wR: v3(TC - 0.5, y, z + 0.83), aL: v3(TC + 0.79, y, z - 0.83), aR: v3(TC + 0.79, y, z + 0.83) });
  const carried = (t, sw, face, kick = 1, o = {}) => {
    const z = EDGE_Z + SW_A * sw * (o.amp || 1), y = CAR_Y + 0.30 * (1 + sw) / 2 * (o.amp || 1) - (o.drop || 0);
    const feet = v3(TC + 1.15, y, z);
    S('dan', feet, PI / 2, { t, lie: 1, face, blink: false });
    // the engine's lie always lays the head toward -Z; here the body lies along -X, face up
    CH.dan.g.quaternion.setFromRotationMatrix(LIE_X); CH.dan.g.updateMatrixWorld(true);
    const P = CH.dan.P, k = Math.sin(2 * PI * 3 * t) * kick, G = grips(y, z);
    // legs in a V (local +X is world +Z), a small kick on top; the arms reach over the head to the wrists' spots
    P.LegR.rotateZ(LEG_V); P.LegL.rotateZ(-LEG_V); P.LegL.rotateX(0.18 * k); P.LegR.rotateX(-0.18 * k);
    armHand('dan', 'L', G.wL); armHand('dan', 'R', G.wR);
    G.dz = z - EDGE_Z; return G;
  };
  const carriers = (t, G, w, faces, say) => {
    // they stay square to him (fish1 facing +X, fish2 facing -X) and sway their whole bodies from the feet with the swing,
    // so the shoulders ride along with his wrists and ankles (no slide: the feet stay planted)
    const lean = Math.atan2(G.dz || 0, 1.76 * 0.488 / 0.488);
    S('fish1', F1, -PI / 2, { t, face: faces[0], ...(say ? { say: { mode: 'flap', gesture: false } } : {}) });
    S('fish2', F2, PI / 2, { t, face: faces[1] });
    for (const id of ['fish1', 'fish2']) { CH[id].g.rotateOnWorldAxis(v3(1, 0, 0), lean); CH[id].g.updateMatrixWorld(true); }
    // fish1 faces +X: his right hand is on Daniel's +Z wrist; fish2 faces -X: his right hand is on the -Z ankle
    armHand('fish1', 'R', G.wR, w); armHand('fish1', 'L', G.wL, w);
    armHand('fish2', 'R', G.aL, w); armHand('fish2', 'L', G.aR, w);
  };
  const swingAt = T => -Math.cos(2 * PI * T / SWING_P);  // -1 = back over the dock, +1 = out over the water
  {
    const i = own(23);
    const F1g = loc(DAN, RY_FAM, 0, 0, -0.6), F2g = loc(DAN, RY_FAM, 0.8, 0, 0.75);
    SUB[i] = [
      // (polish: the grab was a high wide where Daniel's face was a few pixels behind the fishermen; the swing was a high
      // wide where the swing moved 0.2 u. Now the grab is a knees-up 3/4 on his terror face, the lift stays above the water
      // (face up), and the swing is seen low from over the water as he swings out at the lens)
      { tag: 'grab', mv: 'arc', L: up(DAN, 1.3), a: 22, e: 8, r: 4.0, pan: 8, roll: 6, push: 0.08, who: 'dan' },
      { at: 'arms', tag: 'lift', mv: 'push', L: [TC + 0.1, DECK + 1.4, EDGE_Z], a: 0, e: 38, r: 5.5, push: 0.08, who: 'fish1' }, // from above the water: his face up
      { at: 'swung', tag: 'swing', mv: 'npush', L: [TC + 0.1, DECK + 1.6, EDGE_Z + 0.2], a: -28, e: 13, r: 7.0, who: 'fish2' },
    ];
    SHOTS[i] = (u, t) => {
      look();
      const tag = CUR.tag;
      if (tag === 'grab') {
        const g1 = tw(t, wd('grabbed') - 0.1, 0.18), g2 = tw(t, wd('grabbed') + 0.05, 0.25);
        S('dan', DAN, RY_FAM, { t, face: F('dan', i).fear, blink: false });
        S('fish1', F1g, RY_FAM, { t, face: F('fish1').stern });
        const ry2 = ryTo(F2g, DAN);
        S('fish2', F2g, ry2, { t, face: F('fish2').base });
        CH.dan.g.updateMatrixWorld(true);
        // fish1, from behind, closes both hands on the outside of Daniel's upper arms; fish2 stoops for the legs
        const T = CH.dan.P.Torso;
        armHand('fish1', 'L', T.localToWorld(v3(-2.0, 0.3, 0)), g1); armHand('fish1', 'R', T.localToWorld(v3(2.0, 0.3, 0)), g1);
        armHand('fish2', 'L', loc(F2g, ry2, -0.72, 0.3 * H('fish2'), 0.42), g2); armHand('fish2', 'R', loc(F2g, ry2, 0.72, 0.3 * H('fish2'), 0.42), g2);
        S('mom', MOM, ryTo(MOM, DAN) + 0.35, { t, face: F('mom').sad, headX: 0.25 });
        S('dad', DAD, RY_FAM - 0.5, { t, face: F('dad').base });
        crowdLook(DAN, { face: 'c_neutral' });
      } else {
        const st = CUR.st, lift = tag === 'lift' ? tw(st, 0.0, 0.3, 'quadOut') : 1;
        const sw = tag === 'swing' ? swingAt(t - subT('swing')) * tw(t - subT('swing'), 0, 0.15) : -1 + lift * 0;
        const G = carried(t, tag === 'swing' ? sw : -1, F('dan', i).scream, 1, { drop: 0.45 * (1 - lift) });
        carriers(t, G, 1, [F('fish1').stern, F('fish2').base]);
        S('mayor', MAYOR, ryTo(MAYOR, CMID), { t, face: F('mayor').smug });
        crowd('dock', [[0, 'look', { at: up(CMID, 1.4), face: 'c_neutral' }], [subT('swing') + 0.1, 'cheer', { at: up(CMID, 1.4) }]]); // QA: the chant starts with the swing
      }
    };
  }

  // ---- 24 "One, two, three!" (55-56) swing one, swing two; they LET GO and he flies off the edge
  const T_REL = () => wd('three') + 0.06; // release time in line 24
  const SW24 = 1.15;                      // the count swings are a little bigger
  const P_REL = () => v3(TC + 1.15, CAR_Y + 0.30 * SW24, EDGE_Z + SW_A * SW24); // the feet at the release (sw = +1)
  const flight = (t, t0) => { // the throw: out and up, then ballistic, toward TR
    const x = t - t0, p0 = P_REL(), v = v3((TR.x - p0.x) / 0.95, 1.6, (TR.z - p0.z) / 0.95);
    return p0.clone().add(v3(v.x * x, v.y * x - 0.5 * 9.8 * x * x, v.z * x));
  };
  const TUMBLE = new THREE.Quaternion();
  {
    const i = own(24); SPK[i] = 'fish1';
    SUB[i] = [
      // (polish: e 40 cut the mayor's head at the top and put fish2's arm over the lens; now a low 3/4 from over the water,
      // fish1's counting face toward the lens)
      { tag: 'count', mv: 'push', L: [TC - 0.3, DECK + 1.7, EDGE_Z], a: 32, e: 10, r: 5.6, push: 0.11, who: 'fish1' },
      { at: 'three', tag: 'throw', mv: 'push', L: [TC + 0.8, DECK + 0.8, EDGE_Z + 1.4], a: 14, e: 7, r: 9.0, push: 0.09, who: 'dan' },
    ];
    SHOTS[i] = (u, t) => {
      look();
      const tr = T_REL(), T0 = wd('one') - 0.18; // swing phase: "one" at the front, "two" at the front
      if (t < tr) {
        const G = carried(t, swingAt(t - T0 + SWING_P / 2), F('dan', 23).scream, 1, { amp: SW24 });
        carriers(t, G, 1, [F('fish1').stern, F('fish2').base], true);
      } else {
        // released flat: he keeps the carried attitude and tumbles slowly (a quarter turn head-down, a barrel roll)
        const p = flight(t, tr), x = t - tr;
        S('dan', p, PI / 2, { t, lie: 1, face: F('dan', 23).scream, blink: false });
        TUMBLE.setFromEuler(new THREE.Euler(0.9 * clamp(x / 0.7), 0, -0.6 * clamp(x / 0.7)));
        CH.dan.g.quaternion.setFromRotationMatrix(LIE_X).premultiply(TUMBLE); CH.dan.g.updateMatrixWorld(true);
        const P = CH.dan.P, fl = Math.sin(2 * PI * 4 * x);
        P.ArmL.rotateZ(-1.2 * tw(x, 0, 0.1) + 0.2 * fl); P.ArmR.rotateZ(1.2 * tw(x, 0, 0.1) - 0.2 * fl); // arms fly out
        P.LegR.rotateZ(0.5); P.LegL.rotateZ(-0.5);
        // the men end the heave facing the water, both arms out in front at shoulder width, dead still
        for (const [id, p0, f] of [['fish1', F1, F('fish1').stern], ['fish2', F2, F('fish2').base]]) {
          const ry = (id === 'fish1' ? -PI / 2 - 0.9 : PI / 2 + 0.9) * tw(x, 0, 0.35) + (id === 'fish1' ? -PI / 2 : PI / 2) * (1 - tw(x, 0, 0.35)); // turn to watch him go
          S(id, p0, ry, { t, face: f, ...(id === 'fish1' ? { say: { mode: 'flap', gesture: false } } : {}) });
          armHand(id, 'L', loc(p0, ry, -0.74, 0.6 * H(id), 0.5)); armHand(id, 'R', loc(p0, ry, 0.74, 0.6 * H(id), 0.5));
        }
      }
      S('mayor', MAYOR, ryTo(MAYOR, CMID), { t, face: F('mayor').smug });
      // QA: the town CHANTS the count with the fishermen (fist pumps), then watches him fly (was a still crowd)
      crowd('dock', [[0, 'cheer', { at: up(CMID, 1.4) }], [tr + 0.15, 'look', { at: [TR.x, 1.0, TR.z], face: 'c_shock', react: 0.15 }]]);
    };
  }

  // ---- 25 "My glasses flew off, and I hit the freezing black water." (57-58) falling in MS, the glasses fly off his face;
  // then the HIT seen from high: the big white splash
  {
    const i = own(25);
    const T_HIT = () => subT('hit') + 0.12;
    // (polish: the camera rode down with him (L followed his body), so he hung still in the sky like a T-pose and a mast
    // crossed the lens on the first frames. Now the camera holds on the water off the dock end and he drops through the
    // frame, top to bottom, flailing, the glasses leaving his face on the way; the hit is seen lower (e 22) so the splash
    // crown reads from the side)
    const fallP = t => { const u = clamp(t / (T_HIT() + 0.05)); return v3(lerp(3.7, TR.x, u), lerp(4.6, 0.2, u * u * 0.55 + u * 0.45), lerp(42.4, TR.z, u)); };
    SUB[i] = [
      { tag: 'fall', mv: 'push', L: [3.95, 4.1, 43.7], a: 200, e: 4, r: 7.2, push: 0.2, who: 'dan' }, // under the bunting (QA: 0.05 read static)
      { at: 'hit', tag: 'hit', mv: 'push', L: [TR.x, 0.9, TR.z], a: 204, e: 22, r: 7.5, push: 0.2, who: 'dan', back: true }, // he goes under: the splash is the subject
    ];
    SHOTS[i] = (u, t) => {
      look();
      const th = T_HIT(), tg = wd('glasses') - 0.04;
      if (CUR.tag === 'fall') {
        const p = fallP(t);
        S('dan', p, 0.25, { t, fall: 1, face: t < tg ? F('dan', 25).scream : F('dan', 26).scream, blink: false });
        const P = CH.dan.P, f = t * 9; P.ArmL.rotateX(-0.35 * Math.sin(f)); P.ArmR.rotateX(0.35 * Math.sin(f)); P.LegL.rotateX(0.3 * Math.sin(f * 0.8)); P.LegR.rotateX(-0.3 * Math.sin(f * 0.8));
        if (t > tg) { // the 3D glasses leave his face: up and out to the left, tumbling
          CH.dan.g.updateMatrixWorld(true);
          const x = t - tg, f0 = CH.dan.P.Head.localToWorld(v3(0, 0.25, -0.75));
          C.put('glasses', f0.add(v3(-2.2 * x, 1.6 * x - 1.5 * x * x, -1.4 * x)), PI + 4 * x, 1.4, { rx: 5 * x, rz: 3 * x });
        }
      } else {
        const x = t - th + 0.12;
        if (x < 0.14) S('dan', v3(TR.x, 1.55 - 13 * x, TR.z), PI, { t, fall: 1, face: F('dan', 26).scream });
        splash(TR, th, t, 1.05);
      }
    };
  }

  // ---- 26 "I came up, coughing." (59) he BURSTS up through the water, coughs twice, treading
  {
    const i = own(26);
    SUB[i] = [{ tag: 'up', mv: 'push', L: [TR.x, 0.85, TR.z], a: azF(RY_TR, -16), e: 9, r: 3.7, push: 0.14, who: 'dan' }]; // QA: on the flat sea a 0.08 creep read static
    SHOTS[i] = (u, t) => {
      look();
      const tu = wd('came') - 0.3, rise = tw(t, tu, 0.4, 'quadOut'), tc = wd('coughing');
      const cough = Math.max(0, Math.sin(PI * clamp((t - tc + 0.02) / 0.16))) + Math.max(0, Math.sin(PI * clamp((t - tc - 0.3) / 0.16)));
      // the face swaps with the two coughs (open on each cough, squeezed between): 4 swaps, not an 8 Hz flicker
      const fc = [['came', 'c_squeeze_open'], [tc - 0.02, 'c_squeeze_open'], [tc + 0.16, 'c_squeeze'], [tc + 0.28, 'c_squeeze_open'], [tc + 0.46, 'c_squeeze']];
      swimmer(t, { dy: 0.1 - 0.25 * (1 - rise), face: 'c_squeeze', faces: fc, cough: 0.16 * cough, armW: rise, blink: false, foam: rise > 0.5 });
      splash(TR, tu + 0.12, t, 0.45, false);
    };
  }

  // ---- 27 "And right then, the wind ripped the tarp off Dad's new boat." (60-62) the gust balloons the tarp; it rips off and
  // flies out of frame; Daniel stops treading and looks up at the boat
  const TAKE = () => E.TIMING.timing[27].start - 0.05;                     // line 27's shot start (absolute)
  const tarpState = T => { // T: seconds since the start of line 27 (absolute clock - TAKE())
    const tb = 0.25, tp = 1.24, tf = 1.6, w = 12;
    const fl = { FlapA: 0.5 + 0.5 * Math.sin(w * T), FlapB: 0.5 + 0.5 * Math.cos(w * T) };
    if (T < tb) return { tarp: true };
    const bill = tw(T, tb, 0.4, 'linear'), peel = tw(T, tp, 0.35, 'linear'), fly = tw(T, tf, 0.3, 'linear');
    return { tarp: { Billow: bill * (1 - peel), Peel: peel * (1 - fly), Fly: fly, ...fl }, fly: T - tf };
  };
  const tarpBoat = T => {
    const st = tarpState(T), b = boat(0, { tarp: T < 0 ? true : st.tarp });
    if (st.fly > 0) { const tp = C.MOV.tarp.getObjectByName('Tarp'), x = st.fly; tp.position.set(-2.6 * x, 2.4 * x, -(3.2 * x * x + 1.2 * x)); /* out over the open water (world +X) */ tp.rotation.set(0.5 * x, 0.3 * x, 1.1 * x); if (x > 1.6) C.MOV.tarp.visible = false; }
    return b;
  };
  {
    const i = own(27);
    SUB[i] = [
      // (polish: the gust was shot down the dock past a big bollard, with Dad and Mom small from behind and the tarp at the
      // edge. Now the lens is over the water beyond the hull: the tarp-covered boat fills the frame and Dad grins at it
      // from the dock behind, facing the lens; the cut to Daniel waits for "new" so the tarp is seen flying off)
      { tag: 'gust', mv: 'npush', L: [5.2, 3.4, 33.4], a: 60, e: 15, r: 7.6, who: 'dad' }, // off the bow: the mast clears Dad
      { at: 'wind', tag: 'rip', mv: 'arc', L: [5.6, 2.4, 33.2], a: 30, e: 15, r: 8.0, pan: -8, roll: -6, push: 0.07, who: 'dad' },
      { at: 'new', tag: 'look', mv: 'push', L: [TR.x, 0.85, TR.z], a: azF(RY_TR, 24), e: 9, r: 3.9, push: 0.22, who: 'dan' },
    ];
    SHOTS[i] = (u, t) => {
      look();
      tarpBoat(t);
      if (CUR.tag === 'look') {
        const tl = subT('look') + 0.12, k = tw(t, tl, 0.2);
        swimmer(t, { face: F('dan', i).base, faces: [['boat', F('dan', i).shock]], headX: -0.3 * k, armW: 1 - 0.85 * k, amp: 1 - k });
      } else {
        crowdLook(MOOR, { face: t > 1.3 ? 'c_shock' : 'c_neutral' });
        S('mayor', MAYOR, ryTo(MAYOR, MOOR), { t, face: F('mayor').smug });
        S('dad', P3(3.8, 33.6), ryTo(P3(3.8, 33.6), MOOR), { t, face: F('dad').joy });
        S('mom', P3(2.3, 33.1), ryTo(P3(2.3, 33.1), TR), { t, face: F('mom').sad });
        swimmer(t, { face: F('dan', i).worried });
      }
    };
  }

  // ---- 28 "On the side, in fresh white paint, it said... DANIEL." (63-66) the bare boat, the torn tarp sinking at the stern;
  // insert on the paint can (a white drip); Daniel stares; BIG dolly onto the letters
  const CAN = P3(4.45, 34.3);
  {
    const i = own(28);
    const nameB = () => { boat(0); return C.mpt('boat', 'NameSpotB').toArray(); };
    SUB[i] = [
      // (polish: the bare hull sat small in the top quarter over a frame of water; the can shot had a bollard over the lower
      // left and Dad side-on with the brush left in the can. Now the hull is centred, and Dad turns to the lens, brush in his
      // fist, over the dripping can)
      { tag: 'hull', mv: 'pull', L: [MOOR.x, 1.6, MOOR.z + 0.5], a: 18, e: 6, r: 8.5, push: -0.08, head: 0.5 },
      { at: 'fresh', tag: 'can', mv: 'push', L: [4.1, DECK + 1.4, 33.9], a: 200, e: 30, r: 3.9, push: 0.07, who: 'dad' }, // Dad, brush in hand, over the dripping can
      { at: 'it', tag: 'stare', mv: 'push', L: [TR.x, 0.85, TR.z], a: azF(RY_TR, -5), e: 9, r: 3.5, push: 0.14, who: 'dan' },
      { at: 'daniel', tag: 'name', mv: 'dolly', get L() { return nameB(); }, a: 90, e: 4, r: 10.5, push: 0.5, ecu: true, head: 0.45 },
    ];
    SHOTS[i] = (u, t) => {
      look();
      const b = boat(0);
      // the torn tarp lies flat on the water off the stern, sinking slowly
      if (CUR.tag === 'hull') { C.MOV.tarp.visible = true; C.morph(C.MOV.tarp.getObjectByName('TarpCloth'), { Fly: 1, FlapA: 0.3, FlapB: 0.6 }); const tp = C.MOV.tarp.getObjectByName('Tarp'); tp.position.set(-3.6, -3.75 - 0.25 * t, -2.6); tp.rotation.set(0, 0.4, 0.05); }
      C.put('paint', CAN, 0.6, 1.5);
      if (CUR.tag !== 'can') C.put('brush', CAN.clone().add(v3(0.05, 0.6, 0)), 0.6, 1.5, { rz: PI / 2 - 0.15 });
      if (CUR.tag === 'can') { const x = CUR.st; drip.visible = true; const r = 0.27; drip.position.set(CAN.x - r * Math.sin(-0.9), CAN.y + 0.5 - 0.3 * clamp(x / 0.7), CAN.z - r * Math.cos(-0.9)); drip.scale.set(1.5, 1.5 + 2 * clamp(x / 0.7), 1.5); }
      swimmer(t, { face: F('dan', i).shock, armW: 0.2, amp: 0.2, headX: -0.25 });
      crowdLook(MOOR, { face: 'c_neutral' });
      if (CUR.tag === 'can') { // Dad turned to the lens, the brush in his right fist at his chest
        const dp = P3(3.8, 33.6), ry = 0.28; // facing the lens (a 200)
        S('dad', dp, ry, { t, face: F('dad').joy });
        armHand('dad', 'R', loc(dp, ry, 0.72, 0.52 * H('dad'), 0.6)); C.hold('brush', 'dad', 'R', { s: 1.5 });
      } else S('dad', P3(3.8, 33.6), ryTo(P3(3.8, 33.6), MOOR), { t, face: F('dad').joy });
      S('mom', P3(2.3, 33.1), ryTo(P3(2.3, 33.1), TR), { t, face: F('mom').sad });
      S('mayor', MAYOR, ryTo(MAYOR, MOOR), { t, face: F('mayor').smug });
    };
  }

  // ---- 29 "That's the deal in this town." (67) at the boat: the mayor hands Dad the brass key; the town cheers behind them
  // (polish: Dad stood 0.5 u in front of the mayor with his back to the lens and the hands met behind him: the key was never
  // seen. Now the lens is on the crowd side (a 0) and the two stand 1.1 u apart, each cheated 30 deg open to the lens; the
  // mayor gives with his LEFT hand and Dad takes with his RIGHT (the hands on the lens side), meeting at chest height
  // between them, in plain view, with Mom at the left edge)
  const MAYK = P3(4.3, 33.8), RYM29 = 2 * PI / 3, RYD29 = -2 * PI / 3;
  const DADK = P3(3.2, 33.8), KEYP = P3(3.75, 34.65); // each hand 0.55 in from its shoulder, 0.75 out front
  {
    const i = own(29);
    const RYD = RYD29, RYM = RYM29;
    SUB[i] = [{ tag: 'key', mv: 'arc', L: [3.75, DECK + 1.55, 33.8], a: 0, e: 9, r: 4.6, pan: 8, roll: 6, push: 0.08, who: 'dad' }];
    SHOTS[i] = (u, t) => {
      look(); boat(0);
      S('dad', DADK, RYD, { t, face: F('dad').joy });
      S('mayor', MAYK, RYM, { t, face: F('mayor').smug });
      const hand = KEYP.clone().add(v3(0, 1.45, 0)), td = wd('deal') - 0.05;
      armHand('mayor', 'L', hand.clone().add(v3(0.22, 0, 0.05)), 1 - tw(t, td + 0.25, 0.25));
      armHand('dad', 'R', hand.clone().add(v3(-0.175, 0, 0)), tw(t, td - 0.2, 0.2));
      C.hold('key', t < td ? 'mayor' : 'dad', t < td ? 'L' : 'R');
      crowd('dock', [[0, 'cheer', { at: up(DADK, 1.6) }]]);
      S('mom', P3(2.0, 33.0), ryTo(P3(2.0, 33.0), DADK), { t, face: F('mom').sad, headX: 0.25 });
    };
  }

  // ---- 30 "Give the sea your kid, and the town gives you a brand new boat." (68-70) top-down: Daniel small in the black water,
  // the dark shape circling far below; Dad holds the key up; the DANIEL boat rocking
  {
    const i = own(30);
    // (polish: line 29 now stages the handover at DADK/MAYK; this line opens on the overhead, so Dad and the mayor step back to
    // the spots the 'boat' dolly was framed for, hidden by the cut, and Dad's head stays in that frame)
    const DADK = P3(3.0, 32.55), MAYK = P3(4.05, 33.95);
    const RYD = ryTo(DADK, P3(2.4, 38)), MOMP = P3(1.5, 33.3);
    SUB[i] = [
      { tag: 'top', mv: 'orbit', L: [TR.x, 0, TR.z - 0.8], a: 200, e: 82, r: 5.2, pan: 10, who: 'dan' }, // QA: r 7: a blue speck in a dark frame
      { at: 'and', tag: 'dad', mv: 'push', L: neck('dad', DADK), a: azF(RYD, -15), e: 5, r: 4.4, push: 0.08, who: 'dad' },
      { at: 'brand', tag: 'boat', mv: 'dolly', L: [MOOR.x, 1.2, MOOR.z + 0.3], a: 30, e: 24, r: 11, push: 0.35, who: 'dad' },
    ];
    SHOTS[i] = (u, t) => {
      look(); boat(0);
      swimmer(t, { face: F('dan', i).worried });
      if (CUR.tag === 'top') { // the shadow circling far below
        const a = 0.3 + 0.45 * t, s = C.put('mshadow', v3(TR.x + 6.0 * Math.cos(a), 0.03, TR.z + 1.5 + 6.0 * Math.sin(a)), -a, 0.5);
        s.traverse(n => { if (n.isMesh) n.material.opacity = 0.3; });
      }
      S('dad', DADK, RYD, { t, face: F('dad').joy });
      const up1 = tw(t, subT('dad') - 0.1, 0.2);
      armHand('dad', 'R', loc(DADK, RYD, 0.72, (1.12 + 0.06 * Math.sin(2 * PI * 3.2 * t) * up1) * H('dad'), 0.3), up1); // QA: he shakes the key in the air (was held dead still)
      C.hold('key', 'dad', 'R', { flip: up1 > 0.5 });
      S('mom', MOMP, ryTo(MOMP, DADK) - 0.6, { t, face: F('mom').sad, headX: 0.25 });
      S('mayor', MAYK, ryTo(MAYK, DADK) - 0.55, { t, face: F('mayor').smug });
      crowd('dock', [[0, 'cheer', { at: up(DADK, 1.6) }], [subT('boat') - 0.2, 'look', { at: up(MOOR, 0.5), face: 'c_neutral' }]]);
    };
  }

  // ---- 31 "The mayor didn't pick me." (71) the planted insert: he SETS the full bowl down on the crate, the hand lifts away
  const MAYB = P3(-1.3, 36.08), RY_MB = 0, BOWL_ON = v3(-0.28, 2.42, 35.3);
  const RIM_B = v3(0, 0.3, 0.42); // his grip: the bowl's back rim (the side toward him), right of his shoulder line
  {
    const i = own(31);
    // (polish: from a 160 the hand on the back rim was hidden behind the bowl, so the bowl dropped onto the crate by itself;
    // from a 175 (in front of the crate) his hand on the -X rim, between the bowl and him, and his smug face are
    // both seen)
    SUB[i] = [{ tag: 'set', mv: 'insert', prop: [[-1.65, BOWL_ON.y - 0.05, BOWL_ON.z - 0.5], [BOWL_ON.x + 0.45, 3.95, BOWL_ON.z + 0.5]], a: 175, e: 14, margin: 0.08 }]; // the bowl and his face
    SHOTS[i] = (u, t) => {
      look();
      S('mayor', MAYB, RY_MB, { t, face: F('mayor').smug });
      const td = wd('mayor') - 0.05, d = tw(t, td, 0.2, 'quadOut'), off = 1 - tw(t, td + 0.45, 0.2);
      const b = C.put('bowl', BOWL_ON.clone().add(v3(0, 0.22 * (1 - d), 0)), 0.3);
      armHand('mayor', 'R', BOWL_ON.clone().add(v3(-0.40, 0.32, 0.12)).add(v3(0, 0.22 * (1 - d) + 0.3 * (1 - off), 0)), off);
    };
  }

  // ---- 32 "My parents did. They sold me for a boat." (72-73) Dad and Mom side by side behind the DANIEL hull; Dad kneels at
  // the edge and PATS his new boat
  const DAD_E = P3(4.35, 31.7), MOM_E = P3(4.3, 30.15);
  {
    const i = own(32);
    SUB[i] = [
      // (polish: the big dolly ended on the boat's deck with the parents cut off at the top; now it is a narrative push that
      // keeps them knees-up above the DANIEL hull)
      { tag: 'pair', mv: 'npush', L: [4.33, DECK + 1.7, 31.8], a: 90, e: 10, r: 7.6, push: 0.14, who: 'dad' },
      // (polish: the pat was shot from behind Dad over a bollard: no face. Now the lens is high over the water past the hull
      // (a 110, e 32: above the furled boom), Dad kneels at the edge facing it, grinning, and pats the rail; Mom looks away)
      { at: 'they', tag: 'pat', mv: 'push', L: [4.6, DECK + 1.2, 31.75], a: 110, e: 22, r: 5.0, push: 0.07, who: 'dad' }, // QA: e 32 put the boat deck over the bottom 55%
    ];
    SHOTS[i] = (u, t) => {
      look(); const b = boat(0);
      if (CUR.tag === 'pair') {
        S('dad', DAD_E, -PI / 2, { t, face: F('dad').base });
        // (polish: the hand target sat inside the arm's reach at his hip, so the arm solve flew out sideways in a T. Now the
        // key hand is a reachable point in front of his belt)
        armHand('dad', 'R', loc(DAD_E, -PI / 2, 0.68, 0.40 * H('dad'), 0.5)); C.hold('key', 'dad', 'R');
        S('mom', MOM_E, -PI / 2, { t, face: F('mom').away, headX: 0.3 });
      } else {
        const tk = subT('pat') - 0.3, ry = -PI / 2 + 0.25;
        M_('dad', DAD_E, ry, MV.kneel(t, { t0: tk, dur: 0.3 }), { face: F('dad').joy, faces: [['sold', F('dad').joy]] });
        b.updateMatrixWorld(true);
        const g = C.mpt('boat', 'RailSpotF').add(v3(0, 0.12, 1.3)), tp = wd('sold') - 0.1;
        const pat = Math.max(0, Math.sin(PI * clamp((t - tp) / 0.22))) + Math.max(0, Math.sin(PI * clamp((t - tp - 0.3) / 0.22)));
        armHand('dad', 'R', g.clone().add(v3(0, 0.22 * pat, 0)), tw(t, tk + 0.15, 0.2));
        C.hold('key', 'dad', 'L');
        S('mom', MOM_E, -PI / 2 + 0.5, { t, face: F('mom').away, headX: 0.3 });
      }
    };
  }

  // ---- 33 "That's why Mom wouldn't look at me." (74) Mom at the end of the dock TURNS her whole body away from the water, crying
  const MOM_T = P3(3.0, 37.6);
  {
    const i = own(33);
    // (polish: she turned through the lens and ended with her back to it, so the tears on "look" were never seen. Now the
    // lens is on the dock side (a 210): she starts looking out at Daniel in the water, her back to us, and on "wouldn't"
    // turns her whole body away from him, into the lens (180 deg in 0.4 s), crying; Daniel stays small in the water behind)
    SUB[i] = [{ tag: 'mom', mv: 'push', L: neck('mom', MOM_T), a: 210, e: 6, r: 4.0, push: 0.07, who: 'mom', back: true }];
    SHOTS[i] = (u, t) => {
      look(); boat(0);
      const ry0 = ryTo(MOM_T, TR), ry1 = ry0 + PI - 0.25, k = tw(t, wd("wouldn't") - 0.12, 0.4, 'linear');
      S('mom', MOM_T, lerp(ry0, ry1, k), { t, face: F('mom').sad, faces: [['look', F('mom').tears]], headX: 0.12 });
      { const sb = tw(t, wd("wouldn't") + 0.2, 0.2) * Math.abs(Math.sin(2 * PI * 1.6 * t)); CH.mom.P.Torso.rotateX(0.07 * sb); CH.mom.P.Head.rotateX(0.06 * sb); } // QA: she sobs (shoulders heave)
      swimmer(t, { face: F('dan', i).sad, armW: 0.5, amp: 0.4 });
      S('dad', P3(4.2, 33.2), ryTo(P3(4.2, 33.2), MOOR), { t, face: F('dad').joy });
      crowdLook(MOOR, { face: 'c_neutral' });
    };
  }

  // ---- 34 "That's why the mayor didn't need the bowl." (75-76) the mayor glances at the bowl and smirks; his hand PUSHES it over
  // the edge of the crate and the paper names spill onto the planks
  {
    const i = own(34);
    SUB[i] = [
      { tag: 'smirk', mv: 'push', L: neck('mayor', MAYB), a: 162, e: 5, r: 4.4, push: 0.08, who: 'mayor' },
      { at: "didn't", tag: 'push', mv: 'insert', prop: [[-1.8, DECK - 0.05, 33.9], [0.6, 3.4, 36.3]], a: 150, e: 34, margin: 0.06 },
    ];
    SHOTS[i] = (u, t) => {
      look();
      const tg = wd('mayor') - 0.1, gl = tw(t, tg, 0.07) * (1 - tw(t, tg + 0.5, 0.07));
      S('mayor', MAYB, RY_MB, { t, face: F('mayor').base, faces: [['mayor', F('mayor').smug]], headY: -0.32 * gl, headX: 0.15 * gl });
      const tp = subT('push') + 0.22, x = t - tp;
      if (CUR.tag === 'push') {
        // the hand comes to the back rim, pushes, the bowl slides 0.32 to the front edge, tips over it (0.3 s) and falls
        const sl = tw(x, 0, 0.18, 'linear'), tip = tw(x, 0.16, 0.3, 'quadIn'), drop = clamp((x - 0.3) / 0.25);
        // (polish: it fell 0.85 tipped 1.9 rad about its foot, so half the bowl sank through the planks; now it lands on its
        // side, its rim on the deck: the foot 0.42 above the planks, tipped a quarter turn)
        const p = BOWL_ON.clone().add(v3(0, -(BOWL_ON.y - DECK - 0.43) * drop * drop, -(0.32 * sl + 0.35 * tip)));
        C.put('bowl', p, 0.3, 1, { rx: -(PI / 2) * tip });
        const hw = tw(x, -0.25, 0.18) * (1 - tw(x, 0.3, 0.2));
        armHand('mayor', 'R', BOWL_ON.clone().add(RIM_B).add(v3(0, 0, -0.32 * sl)), hw);
        if (x > 0.3) FXS.chips(v3(-0.28, 2.0, 34.45), tp + 0.3, t, { kind: 'paper', n: 26, ground: DECK + 0.01, life: Infinity, seed: 5, size: 0.2, speed: 2.4, up: 0.6 });
      } else C.put('bowl', BOWL_ON, 0.3);
    };
  }
}

// sound cues (absolute seconds); every source is on screen when it sounds
export function events(E) {
  const T = E.TIMING.timing;
  const w = (i, word, n = 0) => { const W = (T[i].words || []).filter(o => o.w.toLowerCase().replace(/[^a-z']/g, '') === word); return W[n] ? W[n].s : T[i].start; };
  return [
    { t: T[16].start, id: 'step', s: 'wood' }, { t: w(16, 'whole') - 0.05, id: 'murmur', dur: 1.8, g: 0.7 },
    { t: w(17, 'bowl') - 0.02, id: 'page', g: 0.6 },
    { t: w(19, 'daniel') + 0.25, id: 'murmur', dur: 0.9, g: 0.8 },
    { t: w(20, 'bit'), id: 'hit', g: 0.6 }, { t: w(20, 'who') - 0.02, id: 'shove', g: 0.7 },
    { t: w(23, 'grabbed') - 0.05, id: 'boots' }, { t: w(23, 'arms') - 0.02, id: 'lift' },
    { t: w(23, 'swung') + 0.2, id: 'whoosh', g: 0.6 }, { t: w(23, 'swung') + 0.7, id: 'whoosh', g: 0.6 },
    { t: w(24, 'one') + 0.1, id: 'whoosh', g: 0.6 }, { t: w(24, 'two') + 0.1, id: 'whoosh', g: 0.6 }, { t: w(24, 'three') + 0.06, id: 'whoosh' },
    { t: w(25, 'my') - 0.03, id: 'whoosh', g: 0.5 },
    { t: w(25, 'hit') + 0.08, id: 'splash', g: 1.4 },
    { t: w(26, 'came') - 0.02, id: 'splash', g: 0.7 },
    { t: w(27, 'and') + 0.2, id: 'curtain_swish', g: 0.8 }, { t: w(27, 'ripped') - 0.02, id: 'creak', g: 1.0 }, { t: w(27, 'tarp') + 0.1, id: 'curtain_swish', g: 0.9 },
    { t: w(29, 'deal') - 0.05, id: 'cheer', g: 0.6 },
    { t: w(31, 'mayor') + 0.15, id: 'clunk', g: 0.7 },
    { t: w(32, 'sold') - 0.02, id: 'hit', g: 0.35 }, { t: w(32, 'sold') + 0.28, id: 'hit', g: 0.35 },
    { t: w(34, "didn't") + 0.5, id: 'clunk' }, { t: w(34, "didn't") + 0.55, id: 'page', g: 0.8 },
  ];
}
