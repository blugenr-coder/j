// Video #5 "Dad's New Boat" - Act 1 (lines 0-15): the rule, "it was me", the hook, the broken boat, Mia's fear and the promise,
// the pancakes Mom made without looking at him, Dad painting something under the tarp and pulling it down.
// Contract (docs/bt_scaffold.md): FIRST / LAST, install(E, C) fills E.SUB[i], E.SHOTS[i], E.SPK[i] for i in FIRST..LAST only;
// events(E, C) returns sound cues (absolute s) whose source is on screen. Shot list: docs/bt_shotlist.md (shots 1-37).
// Style (REFERENCE_V2 §11-§14, FIX_PLAN): lens 70, one idea per shot, linear moves already moving on frame 1, faces 3/4-front
// on every beat, Roblox speeds (walk 4.6 u/s x size), pose-to-pose snaps of 0.07-0.3 s then a dead hold, props welded.
// Deviations from the shot list (assets): no bell post exists, so shot 2 is the two fishermen walking to the dock end; the
// pancake flip has no pan, so Mom turns from the stove with the stack; Dad paints under the tarp's Lift flap standing on the
// shed floor (the flap is at hull-top height, no ladder needed).
export const FIRST = 0, LAST = 15;

export function install(E, C) {
  const { PI, v3, clamp, lerp, SUB, SHOTS, SPK, CH, CUR, S, walkPath, wd, MV, FXS, crowd, handPos, armTo, faceTo, sitY } = E;
  const A = C.A;
  const own = i => { if (i < FIRST || i > LAST) throw new Error(`act1: line ${i} outside ${FIRST}-${LAST}`); return i; };
  const F = (id, i = 0) => C.FACE(id, i);
  const at = (p, dx = 0, dy = 0, dz = 0) => v3(p.x + dx, p.y + dy, p.z + dz);
  const tw = MV.tw, keys = MV.keys;
  const subStart = () => CUR.lt - CUR.st;                    // shot-local time of the current sub-shot's cut
  const DEG = 180 / PI;
  const azF = (ry, d = 0) => (ry + PI) * DEG + d;           // the camera azimuth that sees the face of someone with heading ry
  const HT = id => 2.28 * CH[id].sc / 0.407;                 // standing height (R6 with hair)
  const NK = (p, id, k = 0.74) => [p.x, p.y + HT(id) * k, p.z]; // a point on the body at k of the height: the look-at for a MS
  const MID = (a, b, dy = 0) => [(a.x + b.x) / 2, (a.y + b.y) / 2 + dy, (a.z + b.z) / 2];
  const V3 = a => v3(a[0], a[1], a[2]);
  // one held arm pose (aim targets, radians: x = forward / up; z = sideways: + raises the RIGHT arm out, - the LEFT) at weight w
  const arms = (w, R, L, extra = {}) => ({ aim: [...(R ? [['ArmR', R[0], R[1], R[2], w]] : []), ...(L ? [['ArmL', L[0], L[1], L[2], w]] : [])], verb: 'gesture', ...extra });
  // a seated / in-bed look: the head turns (clamped by lookPass), the body stays put (a body turn swung legs out through the bed side)
  const headOnly = id => { const c = CH[id]; if (c && c._lk) c._lk.noBody = true; };
  const head = id => { const c = CH[id]; c.g.updateMatrixWorld(true); return c.P.Head.getWorldPosition(v3(0, 0, 0)); };

  // ---------------------------------------------------------------- act-local state the reset must undo
  const door = C.node('bedroom', 'Door'), coat = C.node('kitchen', 'DadCoat'), stepLadder = C.node('shed', 'StepLadder');
  const fleetB = C.fleet[5]; // the red skiff on the dock's west side (line 1: the fisherman in his rowboat), bow toward -Z
  // the tarp's TarpCloth node is a group of two primitive meshes (TarpCloth_1/_2): C.boat's morph() finds no dictionary on the
  // group, so the tarp shape is set here on both meshes (the stage reset zeroes every morph each frame; docs/bt_requests_act1.md)
  const TARP = []; C.MOV.tarp.traverse(n => { if (n.isMesh && n.morphTargetDictionary) { TARP.push(n); n.frustumCulled = false; } });
  const tarpW = W => { for (const m of TARP) for (const [k, v] of Object.entries(W)) { const j = m.morphTargetDictionary[k]; if (j !== undefined) m.morphTargetInfluences[j] = v; } };
  // Dad's avatar carries a pink bear mailman bag accessory at the hip: in act 1 it read as a dark crate at his feet (night shed)
  // and a brown box at his knees (the shed by day). Hidden in act 1's shots only; every frame starts with it shown again.
  const BAG = []; CH.dad.g.traverse(n => { if (/Mailman_Bag/i.test(n.name)) BAG.push(n); });
  E.STAGE_RESET.push(() => { for (const n of BAG) n.visible = true; });
  const noBag = () => { for (const n of BAG) n.visible = false; };
  // line 0's splash, built from parts (LOOK_WORLD 14: effects are parts): a crisp white crown column, a flat foam ring and a few
  // box droplets. The FXS.dust puffs read as a soft smoke cloud on the dark water.
  const { THREE } = E, white = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.5, emissive: 0x4a5560 });
  const SPL = new THREE.Group(); SPL.visible = false; E.scene.add(SPL);
  const splRing = new THREE.Mesh(new THREE.RingGeometry(0.82, 1.0, 40).rotateX(-PI / 2), white);
  const splCol = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.55, 1, 20, 1, true), white); splCol.material = white.clone(); splCol.material.side = THREE.DoubleSide;
  const splDrops = [...Array(12)].map((_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), white); m.userData.a = i * 2.39996; m.userData.v = 1.3 + (i % 4) * 0.35; m.userData.u = 3.2 + (i % 3) * 0.8; return m; });
  for (const m of [splRing, splCol, ...splDrops]) { m.castShadow = false; SPL.add(m); }
  E.STAGE_RESET.push(() => { SPL.visible = false; });
  const splash = (p, t0, t) => {
    const k = t - t0; if (k < 0) return; SPL.visible = true; SPL.position.set(p.x, 0.02, p.z);
    const r = 0.5 + 1.6 * Math.min(1, k / 1.0); splRing.scale.set(r, 1, r);                   // the foam ring spreads (linear)
    const h = k < 0.22 ? 1.7 * k / 0.22 : Math.max(0, 1.7 * (1 - (k - 0.22) / 0.5));         // the crown shoots up, then drops
    splCol.visible = h > 0.02; splCol.scale.set(1 + 0.6 * Math.min(1, k / 0.7), h, 1 + 0.6 * Math.min(1, k / 0.7)); splCol.position.y = h / 2;
    for (const m of splDrops) { const { a, v, u } = m.userData, y = u * k - 4.9 * k * k; m.visible = y > 0; m.position.set(Math.cos(a) * v * k, y, Math.sin(a) * v * k); m.rotation.set(k * 6, a, 0); }
  };
  // static points of the movable things (measured once here; the reset hides them again before the first frame)
  const WSIDE = -1;                                           // which broadside of the wreck faces the lens (+1 / -1)
  const OLDS = 1.6;                                           // bt_boat_old / bt_boat_broken are 1.3-1.6 avatar heights: shown 1.6x so Dad fits the deck
  // line 5's reveal: Dad waist-deep in the surf on the wreck's broadside (the hull's local +Z turned by its ry 0.6), the two halves
  // behind him. (DadSpot at 1.6x put him standing ON the water with a rock slab across the lens.)
  const BS5 = WSIDE * 1, BSA = 0.6 + (BS5 > 0 ? 0 : PI), DAD5 = v3(A.wreck.x + 2.7 * Math.sin(BSA), -0.95, A.wreck.z + 2.7 * Math.cos(BSA));
  const FLAP = v3(38.8, 2.97, -5.3);                         // the tarp's Lift flap on the hull's +Z side (measured from the morph)

  // ================================================================ 0  In this town, every seven years, we throw one kid into the sea.
  // shots 1-4: the aerial over the harbor town / the two fishermen walk to the dock end / they swing their arms over the edge
  // (no kid shown) / a splash ring on the dark water, the shape far below
  const FX0 = -2.5, EDGE = 39.0;                             // (was -1.7: the mayor's crate sat between the lens and the pair)
                              // the pair walks left of the mayor's crate (dock x 0)
  const FISH0 = [[FX0 - 0.95, 30.4], [FX0 - 0.95, EDGE - 0.4]], FISH0B = [[FX0 + 0.95, 30.9], [FX0 + 0.95, EDGE - 0.4]], fo0 = { t0: 0.45 };
  // (story QA: the rule "we throw one kid into the sea" showed two men swinging empty arms and a splash: nobody was thrown.
  // A kid of an earlier Picking Day now rides between them, held flat by the wrists and ankles, is swung out over the edge
  // and released, and drops into the splash. A crowd body at kid height (0.9) in muted clothes, never Daniel's blue.)
  if (!CH.kid0) { E.makeChar('kid0', { av: 'av_crowd_17', face: E.FC.faceKey('c_terror') }); // her pink top dulled to earth (not Mia's coral)
    CH.kid0.g.traverse(n => { if (n.isMesh && n !== CH.kid0.P.HeadMesh && n.material && n.material.color) n.material.color.setHex(0x9c9484); }); }
  const HK = HT('kid0'), LIEK = new E.THREE.Matrix4().makeBasis(v3(0, 0, 1), v3(-1, 0, 0), v3(0, -1, 0)); // head toward -X, face up
  const kidFlat = (feet, t, spin = 0) => {                    // the kid lying along X (head at -X, toward fish1), feet at `feet`
    S('kid0', feet, PI / 2, { t, lie: 1, face: 'c_terror', blink: false });
    const g = CH.kid0.g; g.quaternion.setFromRotationMatrix(LIEK);
    if (spin) g.rotateOnWorldAxis(v3(1, 0, 0), spin);
    g.updateMatrixWorld(true);
    const P = CH.kid0.P, k = Math.sin(2 * PI * 3 * t);       // legs kick
    P.LegL.rotateX(0.25 * k); P.LegR.rotateX(-0.25 * k);
  };
  // the carriers' grips on a kid whose body centre is c: fish1 the wrists (head end, -X), fish2 the ankles (+X)
  const kidGrip = c => { for (const [id, x] of [['fish1', c.x - 0.62 * HK], ['fish2', c.x + 0.5 * HK]]) { armTo(id, 'R', v3(x, c.y + 0.1, c.z), 1); armTo(id, 'L', v3(x, c.y + 0.1, c.z), 1); } };
  SUB[own(0)] = [
    { tag: 'air', mv: 'npush', L: [0, 2.5, 10], a: -28, e: 28, r: 27, push: 0.12 },
    { at: 'every', tag: 'walk', mv: 'follow', path: st => { const q = MV.pathWalk(FISH0, st + subStart(), fo0); return [FX0, 1.55, q.z]; }, a: -16, e: 7, r: 5.6, off: [0, 1.85, 0], who: 'fish1' },
    { at: 'throw', tag: 'throw', mv: 'push', L: [FX0 + 0.3, 1.55 + 2.2, EDGE + 0.6], a: -58, e: 8, r: 6.4, push: 0.06, who: 'fish1' }, // (story QA: side-on, so the kid's arc over the edge reads; from the front he flew into the lens)
    { at: 'into', tag: 'splash', mv: 'push', L: [A.splash.x - 1, 0.2, A.splash.z - 1], a: 25, e: 42, r: 8, push: 0.07, head: false },
  ];
  SHOTS[own(0)] = (u, t) => {
    if (E.tagIs('air')) {
      C.LOOK.grey(v3(0, 0, 6));
      crowd('quay', [[0, 'walk', { dir: PI / 2, wrap: 40 }]], E.curT());
      crowd('fishers', [[0, 'stand']], E.curT());               // (their walk sinks and kicks: see the report)
    } else if (E.tagIs('walk')) {
      C.LOOK.grey(v3(0, 0, 34));
      walkPath('fish1', FISH0, t, { ...fo0, face: F('fish1').stern });
      walkPath('fish2', FISH0B, t, { ...fo0, face: F('fish2').base });
      // the kid carried flat between them, chest high, just in front of their chests
      CH.fish1.g.updateMatrixWorld(true); const fz = (CH.fish1.g.position.z + CH.fish2.g.position.z) / 2;
      const c = v3(FX0, 1.55 + 1.15, fz + 0.62);
      kidFlat(v3(c.x + 0.5 * HK, c.y, c.z), t); kidGrip(c);
    } else if (E.tagIs('throw')) {
      C.LOOK.grey(v3(0, 0, 38));
      // one linear swing from low-back to forward-up (0.27 s), released, then held dead still
      const t0 = wd('throw') - 0.08, k = clamp((t - t0) / 0.27), ax = lerp(-0.5, 1.8, k);
      for (const [id, dx] of [['fish1', -0.95], ['fish2', 0.95]])
        S(id, v3(FX0 + dx, 1.55, EDGE - 0.4), PI, { t, face: F(id).stern, mv: [arms(1, [ax, 0, -0.1], [ax, 0, 0.1], { rot: [['Torso', -0.14 * k, 0, 0]] })] });
      // the kid rides the swing on their hands, then flies out over the water (released at the top of the swing)
      const hp = ['fish1', 'fish2'].flatMap(id => ['R', 'L'].map(sd => handPos(id, sd))), hc = hp.reduce((a, b) => a.add(b), v3(0, 0, 0)).multiplyScalar(1 / hp.length);
      const kr = clamp((t - t0) / 0.27), rel = t - (t0 + 0.27);
      if (rel < 0) kidFlat(v3(FX0 + 0.5 * HK, hc.y - 0.12, hc.z + 0.1), t, -0.4 * kr);
      else { // the release point (the hands at the top of the swing: ax 1.8 is ~0.6 u above and ~0.5 u out from the shoulders)
        const r0 = v3(FX0 + 0.5 * HK, 1.55 + 2.35, EDGE + 0.45);
        kidFlat(v3(r0.x, r0.y + 3.0 * rel - 4.9 * rel * rel, r0.z + 2.6 * rel), t, -0.4 - 5.0 * rel);
      }
    } else {
      C.LOOK.grey(v3(A.splash.x, 0, A.splash.z));
      const t0 = wd('into') - 0.12;
      // the kid drops feet-first into the crown (gone under in 0.12 s)
      const ti = wd('into'); if (t < ti + 0.2) S('kid0', v3(A.splash.x, 1.3 - 9.0 * Math.max(0, t - ti), A.splash.z), PI, { t, face: 'c_terror', mv: [arms(1, [2.9, 0, 0.3], [2.9, 0, -0.3])] });
      splash(A.splash, t0, t);
      C.put('mshadow', v3(A.splash.x - 11 + 4.5 * (t - t0), 0.02, A.splash.z + 3.0), 0, 1.25);
    }
  };

  // ================================================================ 1  That way, the sea monster leaves our boats alone.
  // shots 5-7: top-down over the moored boats, a shape bigger than them glides under / at water level the creature's back slides
  // past / a fisherman in his rowboat, scared, then he lets his shoulders drop on "alone"
  const OVER = v3(-8.2, 0, 20.5), MB0 = v3(-20, 0, 8);
  const fishSeat = () => { fleetB.ob.updateMatrixWorld(true); return fleetB.ob.getObjectByName('Seat').getWorldPosition(v3(0, 0, 0)); };
  const RYROW = PI; // he sits on the stern thwart facing aft (+Z), the town behind him
  SUB[own(1)] = [
    { tag: 'over', mv: 'orbit', L: [OVER.x, 0, OVER.z], a: 0, e: 84, r: 19, pan: 9 },
    { at: 'monster', tag: 'back', mv: 'push', get L() { return [MB0.x + 3.8 * CUR.lt, 0.6, MB0.z]; }, a: 28, e: 3, r: 7, push: 0.15, low: true, fg: 'threat', head: false }, // QA: 0.08 over 0.7 s read static
    { at: 'boats', tag: 'row', mv: 'arc', get L() { return NK(fishSeat(), 'fish1', 0.42); }, a: azF(RYROW, 16), e: 24, r: 4.5, pan: -8, roll: -6, who: 'fish1' } // from high: at e 9 the outboard motor (stern centre) filled a third of the frame,
  ];
  SHOTS[own(1)] = (u, t) => {
    if (E.tagIs('over')) {
      C.LOOK.grey(OVER);
      C.put('mshadow', v3(OVER.x - 16 + 7.5 * t, 0.02, OVER.z + 0.5), 0, 1.15);
    } else if (E.tagIs('back')) {
      C.LOOK.grey(MB0);
      C.put('mback', v3(MB0.x + 3.0 * t, -2.7, MB0.z), PI / 2, 1);
    } else {
      C.LOOK.grey(fishSeat());
      // the skiff rocks once as the shape passes under it (on top of the harbor bob), then settles
      const k = clamp((t - (wd('boats') - 0.1)) / 0.9), rock = 0.08 * Math.sin(k * PI * 2) * (1 - k);
      fleetB.ob.rotation.z += rock;
      const seat = fishSeat(), relax = tw(t, wd('alone') - 0.05, 0.25);
      S('fish1', v3(seat.x, seat.y + 0.1 + sitY('fish1'), seat.z), RYROW, { t, sit: 1, face: F('fish1').shock, faces: [['alone', 'c_neutral']],
        mv: [arms(1, [lerp(0.35, 0.45, relax), 0, lerp(0.55, -0.05, relax)], [lerp(0.35, 0.45, relax), 0, lerp(-0.55, 0.05, relax)], { rot: [['Torso', 0.08 * (1 - relax), 0, 0]] })] });
      CH.fish1.g.rotation.z = rock;
    }
  };

  // ================================================================ 2  This year, it was me.
  // shots 8-9: the dock on Picking Day, the front of the crowd steps back from one small blue figure / the big dolly onto his face
  const DAN2 = v3(A.danDock.x, 1.55, A.danDock.z), RY2 = PI; // facing +Z (the mayor's crate), the town at his back
  SUB[own(2)] = [
    { tag: 'wide', mv: 'npush', L: [DAN2.x, 2.0, DAN2.z - 1.5], a: 24, e: 14, r: 8.2, push: 0.13, who: 'dan' },
    { at: 'it', tag: 'dolly', mv: 'dolly', L: NK(DAN2, 'dan', 0.78), a: azF(RY2, -14), e: 5, r: 4.4, push: 0.42, who: 'dan' },
  ];
  SHOTS[own(2)] = (u, t) => {
    C.LOOK.day(DAN2); C.put('crate', at(A.mayor, 0, -0.85, 0), 0);
    const look = [DAN2.x, 2.1, DAN2.z];
    crowd('dock', [[0, 'look', { at: look }], [0.06, 'part', { a: [-6, 29.6], b: [6, 29.6], width: 1.4 }], [0.75, 'look', { at: look }]]);
    if (E.tagIs('wide')) S('dan', DAN2, RY2, { t, face: F('dan', 2).worried });
    else {
      const s1 = wd('it') + 0.06, s2 = wd('me') + 0.04; // two 1-frame head snaps: left, then right (<= 0.4 rad)
      S('dan', DAN2, RY2, { t, face: F('dan', 2).worried, faces: [['me', F('dan', 2).shock]], headY: t < s1 ? 0 : t < s2 ? 0.34 : -0.3 });
    }
  };

  // ================================================================ 3  And this is how I found out who really picked me.
  // shots 10-11: Daniel at his bedroom window at night, the night harbor behind the glass / what is out there: Dad's shed at
  // night, the boat under the big tarp, Dad walking along it with a lantern held up
  const DAN3 = v3(A.bWindow.x + 0.5, 0, A.bWindow.z + 0.85), RY3 = PI - 0.25, RY3OUT = 0.2; // in front of the window's right half
  const LAMP3 = [[42.4, -2.3], [38.0, -2.35]]  /* outside the cradle chocks (z -3.0..-3.6): inside them they hid his legs */, lo3 = () => ({ t0: wd('who') - 0.4, speed: 2.2 });
  SUB[own(3)] = [
    { tag: 'win', mv: 'npush', L: NK(DAN3, 'dan', 0.74), a: -14, e: 8, r: 4.3, push: 0.13, who: 'dan', back: true },
    { at: 'who', tag: 'shed', mv: 'npush', L: [39.6, 3.0, -2.5], a: -42, e: 4, r: 5.4, push: 0.13, who: 'dad' }, // QA: r 7 e 9: Dad small over an empty dark floor (bottom half)
  ];
  SHOTS[own(3)] = (u, t) => {
    if (E.tagIs('win')) {
      C.LOOK.bedroom(DAN3);
      const st = tw(t, wd('how') - 0.12, 0.4, 'linear');          // one linear 0.4 s half-turn, then a dead hold
      S('dan', DAN3, lerp(RY3OUT, RY3, st), { t, face: F('dan', 3).worried, headX: 0.15 * st }); // from looking out of the glass he turns to us on "how"
    } else {
      C.LOOK.night(A.cradle); stepLadder.visible = false;
      C.boat(A.cradle, 0, { dry: true, tarp: true });
      walkPath('dad', LAMP3, t, { ...lo3(), face: F('dad').base, mv: [arms(1, null, [1.45, 0, -0.12], { verb: 'walk' })] });  // the lantern out in front at chest height (held up, its glow covered his face)
      C.hold('lantern', 'dad', 'L');
    }
  };

  // ================================================================ 4  Everybody here fishes. My dad too.
  // shots 12-14: the quay in the morning, fishermen walking / one holds up a fish / Dad on his old wooden boat, waving at us
  const OLD4 = v3(29, 0, 3.4), OLD_RY = PI / 2;               // an empty berth east of the town boats; stern toward the sea
  const oldPt = (lx, ly) => { C.put('old', v3(OLD4.x, -C.WL.old * OLDS, OLD4.z), OLD_RY, OLDS); C.MOV.old.updateMatrixWorld(true); return C.MOV.old.localToWorld(v3(lx, ly, 0)); };
  const DAD4 = () => oldPt(-1.55, 0.92);                      // on the stern deck, clear of the wheelhouse
  const RYD4 = -2.25;                                         // he turns from the stern to the quay side (+X), toward the lens
  const FISH4 = v3(10.6, 1.5, -2.2), RYF4 = PI - 0.25;          // in the gap in front of the line of fishers (he stood inside one)
  SUB[own(4)] = [
    { tag: 'quay', mv: 'npush', L: [3.5, 2.7, -4.8], a: -4, e: 7, r: 5.2, push: 0.12 }, // QA: e 18 put 55% of the frame on empty cobbles // on the fishers (x 1-12), clear of the bollards
    { at: 'fishes', tag: 'fish', mv: 'push', L: NK(FISH4, 'fish1', 0.66), a: azF(RYF4, 20), e: 7, r: 4.6, push: 0.06, who: 'fish1' },
    { at: 'my', tag: 'dad', mv: 'arc', get L() { return NK(DAD4(), 'dad', 0.7); }, a: azF(RYD4, -6), e: 9, r: 5.6, pan: 8, roll: 6, who: 'dad' },
  ];
  SHOTS[own(4)] = (u, t) => {
    C.LOOK.morning(v3(10, 0, -2));
    if (E.tagIs('quay', 'fish')) crowd('fishers', [[0, 'look', { at: [-2, 1.5, 12] }]], E.curT()); // the fishermen on the quay, looking out to the boats
    if (E.tagIs('fish')) {
      const up = tw(t, wd('fishes') + 0.02, 0.22);
      S('fish1', FISH4, RYF4, { t, face: F('fish1').grin, mv: [arms(up, [2.45 + 0.14 * Math.sin(2 * PI * 2.6 * t) * up, 0, 0.12], null)] }); // QA: he shakes the catch up and down (was held dead still)
      C.hold('fish', 'fish1', 'R', { s: 1.7 });            // hand props read 1.5-2x (LOOK_WORLD 13)
    } else if (E.tagIs('dad')) {
      const p = DAD4();
      S('dad', p, RYD4, { t, face: F('dad').joy, waveR: tw(t, wd('dad') - 0.1, 0.2), mv: [{ rot: [['ArmR', 0, 0, 0.35 * Math.sin((t - wd('dad')) * 2 * PI * 2.2) * tw(t, wd('dad'), 0.15)]] }] }); // waving side to side
    }
  };

  // ================================================================ 5  But last winter, his old boat hit the rocks and broke in half.
  // shots 15-17: the storm, the old boat pitching toward the black rocks / the bow slams the rocks / the two halves on the rocks,
  // Dad standing in the surf, his head drops
  const FOAM5 = C.node('mouth', 'FloatFoam');                      // the set's flat foam strips at the rocks read as white planks floating round Dad
  E.STAGE_RESET.push(() => { if (FOAM5) FOAM5.visible = true; });
  const WR = A.wreck, HIT5 = () => wd('hit') - 0.04, CAM5 = BSA * DEG + 22;
  // it comes in from the harbor side between the breakwater (z ~98) and the rocks, sailing -X at 3.2 u/s, and stops dead at "hit"
  const boat5 = t => v3(WR.x + 2.6 + 3.2 * Math.max(0, HIT5() - t), 0, WR.z - 1.8), RYB5 = CAM5 / DEG - PI - 0.25; // Dad turned to the lens
  SUB[own(5)] = [
    { tag: 'storm', mv: 'truck', path: st => { const p = boat5(st + subStart()); return [p.x, 0, p.z]; }, a: 90, e: 7, r: 10, off: [0, 1.6, 0], push: 0.12, who: 'dad' }, // QA: the 0.04 truck read static (the boat tracked, the sea flat)
    { at: 'hit', tag: 'hit', mv: 'push', L: [WR.x + 1.6, 1.9, WR.z - 1.8], a: 28, e: 7, r: 10.5, push: 0.09, shake: 0.6, head: false },
    { at: 'broke', tag: 'broke', mv: 'pull', get L() { return [DAD5.x * 0.7 + WR.x * 0.3, 1.25, DAD5.z * 0.7 + WR.z * 0.3]; }, a: CAM5, e: 10, r: 7.0, push: -0.3, who: 'dad' }, // the reveal: Dad small beside the two halves
  ];
  SHOTS[own(5)] = (u, t) => {
    C.LOOK.grey(WR);   // the storm look's pink sunset read cheerful and hid the black rocks; the grey overcast reads as bad weather
    if (E.tagIs('storm', 'hit')) {
      const p = boat5(t), th = HIT5(), after = t >= th, k = tw(t, th, 0.15, 'linear');
      C.put('old', v3(p.x, -C.WL.old * OLDS, p.z), PI, OLDS, { rx: after ? 0.05 * k : 0.16 * Math.sin(t * 2 * PI), rz: after ? -0.35 * k : 0.06 * Math.sin(t * 5.1) });
      C.MOV.old.updateMatrixWorld(true);
      const d = C.MOV.old.localToWorld(v3(-1.5, 0.92, 0));
      S('dad', d, PI / 2, { t, face: F('dad').worried, mv: [arms(1, [1.25, 0, -0.1], [1.25, 0, 0.1], { rot: [['Torso', after ? -0.35 * tw(t, th, 0.12) : 0, 0, 0]] })] });
      CH.dad.g.rotation.z = C.MOV.old.rotation.z; CH.dad.g.rotation.x = C.MOV.old.rotation.x;
      if (after) splash(v3(WR.x - 0.9, 0, WR.z - 1.8), th, t);   // the bow hits: the part-built splash (was a soft dust puff)
    } else {
      C.put('broken', WR, 0.6, OLDS); if (FOAM5) FOAM5.visible = false;
      const drop = tw(t, wd('half') - 0.06, 0.2);
      S('dad', DAD5, RYB5, { t, face: F('dad').sad, headX: 0.38 * drop });
    }
  };

  // ================================================================ 6  "We can't fix it," Dad said. "And we can't buy a new one."
  // shots 18-19: the kitchen at night: Dad at the table, Mom standing behind him / the reverse: Dad flips the empty wallet open
  SPK[own(6)] = 'dad';
  const SD = A.seatDad, DAD6 = v3(SD.x + 0.15, SD.y + sitY('dad') - 0.09, SD.z), RY6 = faceTo(DAD6, v3(A.table.x, DAD6.y, SD.z)); // 0.09 lower and back: his thighs went through the table top
  const MOM6 = v3(SD.x + 0.95, 0, SD.z + 1.55), RYM6 = faceTo(MOM6, v3(SD.x - 0.6, 0, SD.z));
  SUB[own(6)] = [
    { tag: 'a', mv: 'push', L: MID(V3(NK(DAD6, 'dad', 0.6)), V3(NK(MOM6, 'mom', 0.7)), -0.15), a: azF(RY6, -28), e: 16, r: 4.9, push: 0.07, who: 'dad' }, // QA: from e 7 the table filled 60% and Mom hid behind his shoulder: higher, she stands clear above him
    { at: 'and', tag: 'b', mv: 'arc', L: NK(DAD6, 'dad', 0.6), a: azF(RY6, 12), e: 16, r: 4.2, pan: -8, roll: -6, who: 'dad' },
  ];
  SHOTS[own(6)] = (u, t) => {
    C.LOOK.kitchenNight(A.table);
    const say = { mode: 'flap', gesture: false };   // (the shrug held both arms straight out over the table for the whole line)
    if (E.tagIs('a')) {
      const drop = tw(t, wd('fix') - 0.05, 0.25);
      S('dad', DAD6, RY6, { t, sit: 1, face: 'c_sad', say, headX: 0.15 * drop, headY: 0.28 * Math.sin(2 * PI * 2.0 * (t - wd('fix'))) * tw(t, wd('can\'t') - 0.05, 0.12) * (1 - tw(t, wd('fix') + 0.55, 0.15)), mv: [arms(1, [0.95, 0, 0.2], [0.95, 0, -0.25])] }); // forearms on the table; QA: he shakes his head on "can't fix it" (SCRIPT line 7)
      S('mom', MOM6, RYM6, { t, face: F('mom').worried });
    } else {
      const up = tw(t, wd('and') + 0.05, 0.2);
      S('dad', DAD6, RY6, { t, sit: 1, face: 'c_sad', say, mv: [arms(1, [lerp(0.95, 1.1, up), 0, lerp(0.2, -0.05, up)], [0.95, 0, -0.25])] });  // his hand pushes the open wallet out
      // the empty wallet stands open on the table, its open face to the lens (held in the hand it was always edge-on: a brown stick)
      C.put('wallet', v3(DAD6.x - 0.95 - 0.25 * up, DAD6.y + 1.25, DAD6.z - 0.05), -PI / 2, 2.4);
      S('mom', MOM6, RYM6, { t, face: F('mom').sad, headX: 0.3 * tw(t, wd('buy') - 0.05, 0.25) });
    }
  };

  // ================================================================ 7  The night before Picking Day, my little sister Mia climbed into my bed.
  // shots 20-22: the dock at night, the two fishermen carry lanterns down it / the bedroom door opens and Mia tiptoes in /
  // she climbs onto the bed and sits up beside Daniel under the blanket
  const L7A = [[-2.55, 12], [-2.55, 30]], L7B = [[-0.75, 11.2], [-0.75, 29.2]], lo7 = { t0: -0.4, speed: 3.4 };
  const MAT = 0.84;                                                   // the mattress top (the blanket is 0.55-1.24)
  // both sit 0.12 into the blanket (their legs lay ON it and poked through the cover) and 1.47 apart (their arms crossed)
  const DANB = v3(A.bedDan.x - 0.75, MAT - 0.12 + sitY('dan'), A.pillowDan.z + 0.95), RYB = PI; // sat up against the pillow, facing the foot (+Z)
  const MIAB = v3(A.bedDan.x + 0.72, MAT - 0.12 + sitY('mia_pj'), A.pillowDan.z + 1.05);
  const LAP = arms(1, [0.3, 0, 0.1], [0.3, 0, -0.1], { verb: null });   // the rest pose in bed: both arms down, hands under the cover
  const MIA7 = [[A.hall.x + 0.4, A.hall.z], [A.bDoor.x - 0.4, A.bDoor.z - 0.1], [MIAB.x + 1.35, MIAB.z + 0.9]], mo7 = () => ({ t0: wd('my') - 0.05, speed: 4.6 * 0.7 });
  const DOORA = -1.45;                                                // Door.rotation.y = +a opens into the room; she pushes it out into the hall (the leaf stays out of the lens)
  SUB[own(7)] = [
    { tag: 'dock', mv: 'follow', path: st => { const q = MV.pathWalk(L7A, st, lo7); return [-1.65, 1.55, q.z]; }, a: 32, e: 5, r: 6.4, off: [0.9, 1.25, 0], who: 'fish1' },  // 3/4 side, wider: straight-on at 6.2 the pair read as charging the lens
    { at: 'my', tag: 'door', mv: 'panf', P: [A.bedroom.x - 2.2, 2.35, A.bedroom.z + 2.9], path: st => { const q = MV.pathWalk(MIA7, st + subStart(), mo7()); return [q.x, 0, q.z]; }, off: [0, 1.15, 0], push: 0.08, who: 'mia_pj' },
    { at: 'climbed', tag: 'climb', mv: 'arc', L: MID(DANB, v3(MIAB.x + 0.9, MIAB.y, MIAB.z + 0.5), 0.7), a: 24, e: 20, r: 5.8, pan: 8, roll: 6, who: 'mia_pj' },
  ];
  SHOTS[own(7)] = (u, t) => {
    if (E.tagIs('dock')) {
      C.LOOK.night(v3(0, 0, 18)); C.put('crate', at(A.mayor, 0, -0.85, 0), 0);
      for (const [id, P] of [['fish1', L7A], ['fish2', L7B]]) { walkPath(id, P, t, { ...lo7, face: F(id).base, mv: [arms(1, [1.45, 0, 0.2], null, { verb: 'walk' })] }); C.hold('lantern', id, 'R', { s: 1.7 }); }  // lantern held up and out (at s 1 it was a speck at the hip)
    } else if (E.tagIs('door')) {
      C.LOOK.bedroom(A.bedroom);
      door.rotation.y = DOORA * tw(t, wd('my') - 0.08, 0.3);
      walkPath('mia_pj', MIA7, t, { ...mo7(), face: F('mia_pj').worried });
      S('dan', DANB, RYB, { t, sit: 1, face: F('dan', 7).base, mv: [LAP] });
    } else {
      C.LOOK.bedroom(A.bedroom); door.rotation.y = DOORA;
      // she climbs on: from beside the bed up onto the mattress, turning to sit (0.3 s), then slides in next to him (0.25 s)
      // she stands at the bed side, hops up onto the mattress edge (up first: 0.15 s), turns and sits (0.2 s), then shuffles in
      // under the cover beside him (0.25 s). Up before in, so her legs never cut diagonally through the bed side.
      const t0 = wd('climbed') - 0.06, up = tw(t, t0, 0.15), sit = tw(t, t0 + 0.15, 0.2), slide = tw(t, t0 + 0.4, 0.25);
      const P0 = v3(MIAB.x + 1.15, 0, MIAB.z + 0.55), EDGEY = MAT + 0.05 + sitY('mia_pj'), P1 = v3(MIAB.x + 0.5, EDGEY, MIAB.z + 0.3);
      const p = v3(lerp(P0.x, P1.x, sit), lerp(0, EDGEY, up), lerp(P0.z, P1.z, sit)).lerp(MIAB, slide);
      S('mia_pj', p, RYB, { t, sit,   // she faces the lens throughout (turned to the bed she had her back to it: lint FAIL)
        face: F('mia_pj').worried, mv: sit > 0.99 ? [LAP] : [] });
      S('dan', DANB, RYB, { t, sit: 1, face: F('dan', 7).base, faces: [['bed', F('dan', 7).worried]], lookAt: head('mia_pj'), lookW: 0.3, mv: [LAP] }); headOnly('dan');
    }
  };

  // ================================================================ 8  She's eight, and she was shaking.
  // shots 23-24: Mia in bed holding the blanket up to her chin / closer, she shivers
  const miaBed = (t, o = {}) => S('mia_pj', MIAB, RYB, { t, sit: 1, ...o });
  const danBed = (t, o = {}) => { S('dan', DANB, RYB, { t, sit: 1, face: F('dan', 8).worried, lookAt: head('mia_pj'), lookW: 0.25, mv: [LAP], ...o }); headOnly('dan'); };
  const chin = w => arms(1, [lerp(0.3, 1.05, w), 0, lerp(0.1, -0.45, w)], [lerp(0.3, 1.05, w), 0, lerp(-0.1, 0.45, w)]); // from the lap to arms crossed tight over her chest (cold, scared), not held out
  SUB[own(8)] = [
    { tag: 'a', mv: 'push', L: NK(MIAB, 'mia_pj', 0.6), a: azF(RYB, 20), e: 10, r: 3.9, push: 0.07, who: 'mia_pj' },
    { at: 'and', tag: 'b', mv: 'npush', L: NK(MIAB, 'mia_pj', 0.66), a: azF(RYB, 8), e: 8, r: 3.3, push: 0.12, who: 'mia_pj' },
  ];
  SHOTS[own(8)] = (u, t) => {
    C.LOOK.bedroom(A.bedroom);
    if (E.tagIs('a')) miaBed(t, { face: F('mia_pj').worried, mv: [chin(tw(t, 0.05, 0.25))] });
    else {
      const shiver = 0.07 * Math.sin(t * 2 * PI * 7);
      miaBed(t, { face: 'c_worried', faces: [['shaking', 'c_worried_open']], mv: [chin(1), { rot: [['Torso', 0, shiver, 0]] }] });
    }
    danBed(t);
  };

  // ================================================================ 9  "What if they pick me?" she said.
  // shot 25: over Daniel's shoulder, Mia whispers, her hand gripping his sleeve
  SPK[own(9)] = 'mia_pj';
  const RY9 = RYB + 0.45; // turned toward him
  SUB[own(9)] = [
    { tag: 'ots', mv: 'npush', L: NK(MIAB, 'mia_pj', 0.8), a: azF(RY9, 12), e: 10, r: 3.0, push: 0.13, who: 'mia_pj' },
  ];
  SHOTS[own(9)] = (u, t) => {
    C.LOOK.bedroom(A.bedroom);
    // her body stays square in the bed (turning it swung her legs out through the bed side); her head turns to him and her
    // RIGHT hand (his side) holds his sleeve; one acting layer: the mouth flaps, no talking gesture
    danBed(t, { lookAt: at(MIAB, 0, 1.45, 0), lookW: 0.35 });   // posed first, so her look reads his head on this frame
    S('mia_pj', MIAB, RYB, { t, sit: 1, face: 'c_worried', say: { mode: 'flap', gesture: false }, lookAt: head('dan'), lookW: 0.6, mv: [arms(1, [0.55, 0, 0.42], [0.3, 0, -0.1])] }); headOnly('mia_pj');
  };

  // ================================================================ 10  "Then I'll jump in for you," I said.
  // shot 26: the two of them in bed from high 3/4, Daniel's arm round her shoulders, Mia leans in
  SPK[own(10)] = 'dan';
  SUB[own(10)] = [
    { tag: 'pair', mv: 'arc', L: MID(DANB, MIAB, 1.0), a: azF(RYB, 24), e: 20, r: 4.2, pan: -8, roll: -6, who: 'dan' },
  ];
  SHOTS[own(10)] = (u, t) => {
    C.LOOK.bedroom(A.bedroom);
    const lean = tw(t, wd('jump') - 0.05, 0.25), hug = tw(t, 0.02, 0.25);
    S('mia_pj', MIAB, RYB, { t, sit: 1, face: F('mia_pj').worried, faces: [['you', 'c_neutral']], mv: [LAP, { rot: [['Torso', 0, 0, -0.14 * lean]] }] });
    S('dan', DANB, RYB, { t, sit: 1, face: 'dn_happy', say: { mode: 'flap', gesture: false }, mv: [LAP] });
    // his left arm over her far shoulder: the hand lands ON her shoulder box (armTo after the pose)
    CH.mia_pj.g.updateMatrixWorld(true);
    armTo('dan', 'L', CH.mia_pj.P.ArmR.getWorldPosition(v3(0, 0, 0)).add(v3(0.05, 0.32, -0.12)), hug); // on her NEAR shoulder (the far one put his arm behind her head)
  };

  // ================================================================ 11  In the morning, Mom made my favorite pancakes.
  // shots 27-29: the morning kitchen, Daniel walks in / Mom turns from the stove with the stack / she slides it in front of him
  const SDn = A.seatDan, DAN11 = v3(SDn.x, SDn.y + sitY('dan'), SDn.z), RY11 = faceTo(DAN11, v3(SDn.x, DAN11.y, A.table.z));
  const WALK11 = [[A.kDoor.x + 0.4, A.kDoor.z - 0.1], [SDn.x - 1.8, SDn.z + 0.4], [SDn.x - 0.9, SDn.z - 0.4]], wo11 = { t0: -0.5, speed: 4.6 * 0.8 };
  const STOVE = v3(A.stove.x + 0.3, 0, A.stove.z + 1.05), MOM11 = v3(SDn.x + 1.35, 0, SDn.z + 0.1 + 0.55 * Math.sign(A.table.z - SDn.z));   // beside his chair (in front of it she filled the lens)
  const STOVE_RY = faceTo(STOVE, v3(A.stove.x + 0.3, 0, A.stove.z - 3));
  const stack = id => { const l = handPos(id, 'L'), r = handPos(id, 'R'); return v3((l.x + r.x) / 2, (l.y + r.y) / 2 + 0.04, (l.z + r.z) / 2); };
  SUB[own(11)] = [
    { tag: 'walk', mv: 'panf', P: [A.kitchen.x + 3.2, 3.2, A.kitchen.z - 3.4], path: st => { const q = MV.pathWalk(WALK11, st + subStart(), wo11); return [q.x, 0, q.z]; }, off: [0, 1.3, 0], push: 0.06, who: 'dan' },
    { at: 'mom', tag: 'stove', mv: 'push', L: NK(STOVE, 'mom', 0.7), a: azF(faceTo(STOVE, MOM11), -34), e: 10, r: 4.4, push: 0.06, who: 'mom' },
    { at: 'pancakes', tag: 'serve', mv: 'npush', L: NK(DAN11, 'dan', 0.62), a: azF(RY11, -14), e: 12, r: 4.6, push: 0.13, who: 'dan' }, // Mom beside him in frame (her arm alone crossed the frame edge)
  ];
  SHOTS[own(11)] = (u, t) => {
    C.LOOK.kitchen(A.table); coat.visible = false;
    if (E.tagIs('walk')) {
      walkPath('dan', WALK11, t, { ...wo11, face: F('dan', 11).base });
      S('mom', STOVE, STOVE_RY, { t, face: F('mom').sad, mv: [arms(1, [1.25, 0, -0.12], [1.25, 0, 0.12])] });
      C.put('pancakes', stack('mom'), STOVE_RY);
    } else if (E.tagIs('stove')) {
      // her back to the room at the stove, she turns with the plate in both hands (a 0.4 s linear turn)
      const k = tw(t, wd('mom') - 0.04, 0.35, 'linear'), ry = lerp(STOVE_RY, faceTo(STOVE, MOM11), 0.45 + 0.55 * k);
      S('mom', STOVE, ry, { t, face: F('mom').sad, mv: [arms(1, [1.25, 0, -0.12], [1.25, 0, 0.12])] });
      C.put('pancakes', stack('mom'), ry);
      S('dan', DAN11, RY11, { t, sit: 1, face: F('dan', 11).base });
    } else {
      const t0 = wd('pancakes') - 0.08, k = tw(t, t0, 0.3);
      S('mom', MOM11, faceTo(MOM11, A.plate), { t, face: F('mom').sad, mv: [arms(1, [lerp(1.05, 1.4, k), 0, 0.05], null)] });
      const hp = handPos('mom', 'R'), dst = at(A.plate, 0, 0.005, 0);
      C.put('pancakes', v3(lerp(hp.x, dst.x, k), lerp(hp.y - 0.1, dst.y, k), lerp(hp.z, dst.z, k)), 0);
      S('dan', DAN11, RY11, { t, sit: 1, face: F('dan', 11).base, faces: [['pancakes', F('dan', 11).happy]], mv: [{ rot: [['Torso', 0.08 * tw(t, t0 + 0.2, 0.2), 0, 0]] }] });
    }
  };

  // ================================================================ 12  But she wouldn't look at me. Not once.
  // shots 30-31: the two-shot: Daniel looks up at Mom, on "look" she turns her whole body away from him (toward us) / her MCU,
  // eyes down, Daniel small behind her
  const MOM12 = v3(SDn.x - 1.3, 0, SDn.z + 0.25), RYM12a = faceTo(MOM12, DAN11), RYM12b = faceTo(MOM12, v3(MOM12.x - 0.8, 0, MOM12.z + 4));
  SUB[own(12)] = [
    { tag: 'two', mv: 'npush', L: MID(V3(NK(DAN11, 'dan', 0.62)), V3(NK(MOM12, 'mom', 0.68))), a: azF(RY11, 25), e: 10, r: 5.0, push: 0.13, who: 'dan' }, // from his front-left: both faces clear (from -32 her back covered 40% of his face)
    { at: 'not', tag: 'mcu', mv: 'push', L: NK(MOM12, 'mom', 0.8), a: azF(RYM12b, 22), e: 9, r: 3.4, fov: 55, push: 0.06, who: 'mom' }, // was r 2.6: an ECU (head 22%)
  ];
  SHOTS[own(12)] = (u, t) => {
    C.LOOK.kitchen(A.table); coat.visible = false; C.put('pancakes', at(A.plate, 0, 0.005, 0), 0);
    const k = tw(t, wd('look') - 0.06, 0.4, 'linear');
    const away = tw(t, wd('once') - 0.08, 0.15);                // on "once" her head snaps down and away (it drifted for 1.2 s)
    S('mom', MOM12, lerp(RYM12a, RYM12b, k), { t, face: F('mom').sad, headX: 0.25 * k + 0.12 * away, headY: -0.35 * away });
    S('dan', DAN11, RY11, { t, sit: 1, face: F('dan', 12).base, lookAt: head('mom'), lookW: 1 }); headOnly('dan'); // his head turns, the chair does not
  };

  // ================================================================ 13  Dad wasn't even home.
  // shot 32: Daniel at the table, Dad's empty chair and the empty coat hook; he snaps his head to the chair
  SUB[own(13)] = [
    { tag: 'empty', mv: 'pull', L: [DAN11.x + 0.9, 1.75, DAN11.z + 0.7], a: azF(RY11, -40), e: 13, r: 4.6, push: -0.08, who: 'dan' }, // Daniel and Dad's empty chair both in frame
  ];
  SHOTS[own(13)] = (u, t) => {
    C.LOOK.kitchen(A.table); coat.visible = false; C.put('pancakes', at(A.plate, 0, 0.005, 0), 0);
    S('dan', DAN11, RY11, { t, sit: 1, face: F('dan', 13).worried, headY: t > wd('dad') + 0.05 ? -0.4 : 0 }); // a 1-frame snap toward Dad's chair (+X; +0.4 turned him away from it)
  };

  // ================================================================ 14  I found him down at the harbor, painting something under a big blue tarp.
  // shots 33-35: Daniel walks the quay toward the shed / Dad at the hull under the lifted flap of the tarp, painting / the boat
  // under the huge tarp, Dad small beside it
  const WALK14 = [[19, -6.6], [32.5, -5.2]], wo14 = { t0: -0.35, speed: 4.6 * 0.8 };
  const DADP = v3(FLAP.x - 0.7, 1.51, FLAP.z + 0.78), RYP = -0.3; // facing the hull (-Z), turned toward the shed door
  SUB[own(14)] = [
    { tag: 'walk', mv: 'follow', path: st => { const q = MV.pathWalk(WALK14, st + subStart(), wo14); return [q.x, 1.5, q.z]; }, a: 12, e: 8, r: 5.6, off: [0, 1.3, 0], who: 'dan' },
    { at: 'painting', tag: 'paint', mv: 'npush', L: [(FLAP.x + DADP.x) / 2, 2.85, (FLAP.z + DADP.z) / 2 + 0.2], a: 84, e: 10, r: 4.2, push: 0.13, who: 'dad' }, // the brush on the red under the flap
    { at: 'big', tag: 'tarp', mv: 'npush', L: [A.cradle.x - 0.6, 3.0, A.cradle.z + 0.5], a: -30, e: 12, r: 8, push: 0.13, head: false },  // from the -X side: the cradle chocks sat in front of Dad
  ];
  const painter = (t, o = {}) => {
    stepLadder.visible = false;
    C.boat(A.cradle, 0, { dry: true, tarp: true }); tarpW({ Lift: o.lift ?? 1 });
    C.put('paint', v3(DADP.x - 0.55, 1.52, DADP.z + 0.3), 0.4);
    const { lift, pos, ry, ...rest } = o;
    S('dad', pos || DADP, ry ?? RYP, { t, face: F('dad').joy, ...rest });
  };
  SHOTS[own(14)] = (u, t) => {
    if (E.tagIs('walk')) {
      C.LOOK.morning(v3(28, 0, -5));
      walkPath('dan', WALK14, t, { ...wo14, face: F('dan', 14).base });
    } else {
      C.LOOK.morning(A.cradle);
      // two brush strokes on the hull (0.3 s each), the other hand on the hull
      const s0 = wd(E.tagIs('paint') ? 'painting' : 'big'), stroke = keys(t, [[s0, 0], [s0 + 0.3, 1], [s0 + 0.6, 0], [s0 + 0.9, 1], [s0 + 1.2, 0]], 'sineInOut');
      if (E.tagIs('paint')) {
        painter(t, { mv: [arms(1, null, [1.5, 0, -0.1])] });
        armTo('dad', 'R', v3(FLAP.x - 0.2 + 0.25 * stroke, FLAP.y - 0.12 + 0.12 * stroke, FLAP.z + 0.32), 1);
      } else {
        // the wide: he has picked up the paint can (left hand) and dips the brush in it (0.25 s), side-on to us
        const dip = tw(t, s0 - 0.04, 0.25);                          // one dip, then held (in-and-out read as a spring to the lint)
        painter(t, { ry: PI - 0.45, headX: 0.3, mv: [arms(1, [lerp(1.25, 0.95, dip), 0, -0.05], [1.15, 0, 0.05])] });
        C.hold('paint', 'dad', 'L');
        tarpW({ Lift: 1, FlapA: 0.25 + 0.25 * Math.sin(t * 7.5), FlapB: 0.25 + 0.25 * Math.cos(t * 7.5) });
      }
      C.hold('brush', 'dad', 'R');
    }
  };

  // ================================================================ 15  When he saw me, he pulled the tarp down fast.
  // shots 36-37: Dad turns from the hull to Daniel and freezes mid-stroke / he yanks the flap down over the paint and stands in
  // front of it, arms out
  const DAN15 = v3(A.cradle.x - 3.6, 1.51, A.cradle.z + 4.6);   // nearer and to the -X side: the OTS saw Dad tiny, behind the cradle chocks
  const RYD = faceTo(DADP, DAN15);                                  // Dad turned to the door, toward Daniel
  SUB[own(15)] = [
    { tag: 'saw', mv: 'ots', fg: NK(DAN15, 'dan', 0.8), L: NK(DADP, 'dad', 0.8), push: 0.07, who: 'dad' },
    // (story QA: from the front his body hid the flap while he yanked it, so the tarp never visibly came down. The yank is
    // now seen side-on (the red under the lifted flap, then the flap slapped shut), then a cut on "fast" to the front: he
    // stands in front of it, arms out)
    { at: 'he#1', tag: 'yank', mv: 'arc', L: [DADP.x - 0.3, 2.7, DADP.z - 0.3], a: azF(RYD, 110), e: 8, r: 5.0, pan: 8, roll: 6, who: 'dad' },
    { at: 'fast', tag: 'block', mv: 'push', L: [DADP.x - 0.3, 2.7, DADP.z - 0.3], a: azF(RYD, 30), e: 8, r: 4.6, push: 0.07, who: 'dad' },
  ];
  SHOTS[own(15)] = (u, t) => {
    C.LOOK.morning(A.cradle);
    if (E.tagIs('saw')) {
      const turn = tw(t, 0.0, 0.25);
      painter(t, { ry: lerp(RYP, RYD, 0.5 + 0.5 * turn), faces: [['saw', F('dad').shock]], mv: [arms(1, [lerp(1.9, 1.6, turn), 0, 0.12], [lerp(1.5, 0.2, turn), 0, -0.1])] });
      C.hold('brush', 'dad', 'R');
      S('dan', DAN15, faceTo(DAN15, DADP), { t, face: F('dan', 15).base });
    } else {
      // he spins back to the hull (0.2 s linear), both arms go up to the flap and yank it down (0.25 s, the cloth follows), he
      // spins round to Daniel again (0.2 s) and spreads his arms in front of it. (Facing Daniel, his one arm reaching back
      // for a flap hidden behind his body read as a wave.)
      const ty = wd('pulled') - 0.1, dA = ((RYP - RYD + 3 * PI) % (2 * PI)) - PI;
      const back = tw(t, ty - 0.05, 0.2, 'linear'), yank = tw(t, ty + 0.15, 0.25, 'linear'), fwd = tw(t, ty + 0.45, 0.2, 'linear'), out = tw(t, ty + 0.6, 0.2);
      const ax = lerp(lerp(0.2, 2.6, back), 0.6, yank);
      painter(t, { ry: RYD + dA * back * (1 - fwd), lift: 1 - yank, face: F('dad').worried, faces: [['fast', 'c_neutral']],
        mv: [arms(1, [ax, 0, 0.15], [ax, 0, -0.15]), arms(out, [0.45, 0, 1.15], [0.45, 0, -1.15])] });
      C.hold('brush', 'dad', 'R');
    }
  };
  for (let i = FIRST; i <= LAST; i++) { const f = SHOTS[i]; SHOTS[i] = (u, t) => { noBag(); f(u, t); }; }
}

// sound cues (absolute seconds), each with its source on screen
export function events(E, C) {
  const T = E.TIMING.timing, at = (i, w, n = 0) => { const W = T[i].words.filter(o => o.w.toLowerCase().replace(/[^a-z']/g, '') === w); return W[n] ? W[n].s : T[i].start; };
  return [
    { t: 0.05, id: 'amb', kind: 'dawn', dur: 3.6, g: 0.5 },                    // the harbor town (aerial)
    { t: at(0, 'every') + 0.1, id: 'step', s: 'wood' }, { t: at(0, 'every') + 0.55, id: 'step', s: 'wood' }, // the fishermen on the planks
    { t: at(0, 'throw') - 0.02, id: 'whoosh', g: 0.5 },                         // their arms swinging
    { t: at(0, 'into') - 0.08, id: 'splash', g: 0.9 },                          // the splash ring
    { t: at(1, 'boats') - 0.05, id: 'creak', g: 0.5 },                          // the skiff rocking
    { t: at(2, 'this') - 0.02, id: 'murmur', dur: 0.9, g: 0.6 },                // the crowd stepping back
    { t: at(3, 'and') - 0.05, id: 'amb', kind: 'room_night', dur: 1.2, g: 0.7 },
    { t: at(3, 'who') - 0.05, id: 'amb', kind: 'night', dur: 1.3, g: 0.6 },     // the harbor at night
    { t: at(4, 'everybody') - 0.05, id: 'amb', kind: 'dawn', dur: 2.5, g: 0.6 }, // the morning quay
    { t: at(5, 'hit'), id: 'hit', g: 1.0 }, { t: at(5, 'hit') + 0.03, id: 'clunk', g: 0.8 }, { t: at(5, 'hit') + 0.05, id: 'splash', g: 0.7 }, // hull on the rocks
    { t: at(6, 'we') - 0.05, id: 'amb', kind: 'room_night', dur: 3.4, g: 0.7 },
    { t: at(7, 'the') - 0.05, id: 'amb', kind: 'night', dur: 1.5, g: 0.6 },
    { t: at(7, 'my') - 0.06, id: 'door_open', g: 0.8 },                          // the bedroom door
    { t: at(7, 'climbed') + 0.05, id: 'curtain_swish', g: 0.6 },                 // the blanket
    { t: at(11, 'in') - 0.05, id: 'amb', kind: 'room_day', dur: 6.0, g: 0.7 },
    { t: at(11, 'in') + 0.1, id: 'step', s: 'wood' }, { t: at(11, 'in') + 0.38, id: 'step', s: 'wood' },
    { t: at(11, 'pancakes') + 0.2, id: 'clunk', g: 0.25 },                       // the plate on the table
    { t: at(14, 'i') + 0.1, id: 'step', s: 'wood' }, { t: at(14, 'i') + 0.42, id: 'step', s: 'wood' }, { t: at(14, 'i') + 0.74, id: 'step', s: 'wood' },
    { t: at(14, 'painting') + 0.1, id: 'scratch', g: 0.4 },                      // the brush
    { t: at(14, 'big') + 0.1, id: 'curtain_swish', g: 0.5 },                     // the tarp flapping
    { t: at(15, 'pulled') + 0.02, id: 'curtain_swish', g: 0.9 },                 // the tarp yanked down
  ];
}
