// Engine v2 demo reel (?demo=1): one short scene per new capability, on the old town square with a stand-in Stone and wall.
// Render: node src/render_demo.js --demo   (540x960, 30 fps -> build/demo.mp4). Docs: docs/ENGINE_V2.md.
// Everything here is written the way a story shot is written: a narration line (timing), a SUB camera list keyed to words,
// and a SHOTS function that poses people with S / walkPath / M_ / IX.run / crowd() and drives FX with word times.

// ---------- the narration (synthetic word timing: each line is spread over its slot, pauses after punctuation) ----------
const LINES = [
  [0.0, 'At twelve, the whole town comes to the Stone.'],
  [4.0, 'They walk. They STOP. Mia pulls the hammer. "I got it!" Everyone cheers!'],
  [9.4, 'Daniel ran home. Mia jumped the crack.'],
  [13.2, 'Daniel tripped, and fell off the wall.'],
  [16.8, 'Mia hung over the edge. He pulled her up.'],
  [20.6, 'She hugged him, and he carried her home.'],
  [24.6, 'Daniel pushed Benji clear. Then they knelt.'],
  [28.2, 'At night, the Grey crept over the wall. Everyone ran.'],
  [32.4, 'Mia turned to stone. "Mia, no!" Daniel screamed.'],
  [36.0, 'He touched her, and the light came back. "We did it!"'],
];
const END = 41.0;
export function timing() {
  const timing = LINES.map(([s0, text], i) => {
    const s1 = i + 1 < LINES.length ? LINES[i + 1][0] : END, ws = text.split(/\s+/);
    const wt = ws.map(w => w.replace(/[^\w']/g, '').length * 0.06 + 0.2 + (/[.!?]["”]?$/.test(w) ? 0.32 : /,$/.test(w) ? 0.14 : 0));
    const tot = wt.reduce((a, b) => a + b, 0), span = (s1 - s0) - 0.45, k = Math.min(1, span / tot);
    let t = s0 + 0.12; const words = ws.map((w, j) => { const s = t, d = wt[j] * k; t += d; return { w, s: +s.toFixed(3), e: +(s + Math.min(d, 0.2 + w.length * 0.055) * 0.95).toFixed(3) }; });
    return { start: s0 + (i ? 0.05 : 0), end: words[words.length - 1].e, words };
  });
  return { total: END - 0.4, lines: LINES.map(l => l[1]), timing };
}

export function install(E) {
  const { THREE, PI, v3, clamp, lerp, ease, CH, S, M_, walkPath, wd, MV, IX, FXS, CRUST, CUR, crowd, buildCrowd, crowdDeps, CROWDS, world, std, addBox, gy, look } = E;
  const seg = (t, a, b) => clamp((t - a) / Math.max(1e-3, b - a));
  // ---------- set dressing: the Stone in the square, a stretch of town wall south of it, a crack in the road ----------
  const STONE = v3(-17, 0, -0.6), STONE_TOP = v3(-17, 1.35, -0.6);
  const rock = std(0x8a8782, { roughness: 0.95, flatShading: true });
  const stone = new THREE.Group(); stone.position.copy(STONE); world.add(stone);
  const rm = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), rock); rm.scale.set(1.25, 0.95, 1.0); rm.position.y = 0.55; rm.castShadow = rm.receiveShadow = true; stone.add(rm);
  const wood = std(0x6a4426, { roughness: 0.8 }), iron = std(0x50545a, { roughness: 0.45, metalness: 0.6 }), gold = std(0xd8a838, { roughness: 0.35, metalness: 0.7 });
  const tool = (headSize, headCol, len = 0.9) => { const g = new THREE.Group(); addBox(g, [0.09, len, 0.09], [0, len / 2, 0], wood); addBox(g, headSize, [0, len, 0], headCol); g.traverse(n => { if (n.isMesh) n.castShadow = true; }); return g; };
  const TOOLS = [[-0.45, 0.25, 0.2, [0.42, 0.2, 0.2], gold], [0.5, -0.3, -0.25, [0.5, 0.08, 0.14], iron], [0.05, 0.4, 0.15, [0.18, 0.3, 0.06], iron], [-0.15, -0.35, -0.2, [0.1, 0.1, 0.5], iron]];
  const inStone = TOOLS.map(([x, z, rz, hs, col]) => { const g = tool(hs, col); g.position.set(x, 0.95, z); g.rotation.set(0.18 * Math.sign(z), 0, rz); stone.add(g); return g; });
  const HAMMER0 = inStone[0];
  // the hammer in Mia's right fist: built in scene units, parented to the arm (arm-local studs, so scale by 1 / sc)
  const handHammer = tool([0.42, 0.2, 0.2], gold); handHammer.visible = false; CH.mia.P.ArmR.add(handHammer);
  handHammer.scale.setScalar(1 / CH.mia.sc); handHammer.position.set(0, -1.75, 0); handHammer.rotation.set(PI, 0, 0); // the handle carries on past the fist
  const WALL_Z = -7, WALL_H = 3, wallMat = std(0x9a948a, { roughness: 0.95, map: E.tex('../textures/concrete_col.jpg', 12, 1.2) });
  const wall = addBox(world, [36, WALL_H, 1.0], [-17, WALL_H / 2, WALL_Z], wallMat); wall.castShadow = wall.receiveShadow = true;
  for (let x = -34.5; x <= 0.5; x += 1.5) { const m = addBox(world, [0.75, 0.45, 1.1], [x, WALL_H + 0.22, WALL_Z], wallMat); m.castShadow = true; } // crenels
  const crack = addBox(world, [0.35, 0.03, 3.6], [-5.2, 0.035, 4], std(0x1a1816, { roughness: 1 }), [0, 0.25, 0]); crack.visible = false;
  // the Grey: the crust field patches the ground, the square, the wall (and the Stone)
  world.traverse(n => { if (n.isMesh && (n.geometry.type === 'ShapeGeometry' || (n.geometry.type === 'PlaneGeometry' && n.geometry.parameters.width === 24))) CRUST.add(n); });
  CRUST.add(wall); CRUST.add(stone);
  for (const k in CH) CH[k].o.noWatch = true; // the old story's watches stay off in the demo
  // ---------- crowds: the townsfolk in role colours ----------
  const D = crowdDeps();
  CROWDS.square = buildCrowd(D, { n: 56, seed: 3, ground: gy, kids: 0.25, layout: { type: 'box', x: -16, z: 6.7, w: 5.6, d: 20, heading: -PI / 2 } /* w: across the heading, d: along it */ });
  CROWDS.wall = buildCrowd(D, { n: 36, seed: 7, ground: gy, kids: 0.2, layout: { type: 'box', x: -21.5, z: -2.8, w: 10, d: 3.6, heading: PI } });

  // ---------- helpers for the shots ----------
  const hide = () => { HAMMER0.visible = true; handHammer.visible = false; crack.visible = false; };
  const subStart = () => CUR.lt - CUR.st;                                 // shot-local time of the current sub-shot's cut
  const pathOf = (pts, o) => st => { const q = MV.pathWalk(pts, st + subStart(), o); return [q.x, gy(q.x, q.z), q.z]; }; // follow-cam path
  const chest = id => { const c = CH[id]; c.g.updateMatrixWorld(true); return c.P.Torso.localToWorld(v3(0, 0.5, -0.55)); };
  const SH = [], SUB = {};

  // ---- 0 crowd walking (box layout, endless stream), top-down orbit, then a linear dolly onto the Stone on its word
  SUB[0] = [
    { tag: 'top', mv: 'orbit', L: [-16, 0, 3], a: -60, r: 20, pan: 22 },
    { at: 'stone', tag: 'stone', mv: 'dolly', L: [-17, 1.0, -0.6], a: 200, e: 9, r: 5.6 },
  ];
  SH[0] = (u, t) => {
    look('day', STONE);
    crowd('square', [[0, 'walk', { dir: -PI / 2, wrap: 30 }]], E.curT());
    walkPath('dan', [[-6, 2.2], [-15, 1.9]], t, { speed: 1.8, face: 'c_happy' });
    walkPath('mia', [[-5.2, 2.9], [-14.6, 2.7]], t, { speed: 1.9, face: 'c_grin' });
  };
  // ---- 1 walk -> FREEZE on "STOP" -> cheer on "cheers"; Mia pulls the hammer and shouts (mouth flaps on her quoted words)
  SUB[1] = [
    { tag: 'crowd', L: [-16, 1.3, 5], a: 150, e: 9, r: 13, push: 0.16 },
    { at: 'stop', tag: 'freeze', mv: 'pull', L: [-16, 1.4, 5], a: 200, e: 6, r: 9 },
    { at: 'mia', tag: 'mia', L: [-17, 1.9, -1.85], a: -25, e: 17, r: 4.6, push: 0.2, roll: [-3, 2] },
    { at: 'everyone', tag: 'cheer', mv: 'crane', L: [-16.5, 1.2, 2.6], a: 170, r: 7 },
  ];
  SH[1] = (u, t) => {
    look('day', STONE);
    const T0 = E.curT() - t, abs = w => T0 + wd(w);   // the crowd keeps the clock of shot 0, so the walk carries across the cut
    crowd('square', [[0, 'walk', { dir: -PI / 2, wrap: 30 }], [abs('stop'), 'freeze', { at: [-17, 1.4, -0.6], react: 0.12 }], [abs('cheers'), 'cheer', { at: [-17, 2, -0.6] }]], E.curT());
    const tp = wd('pulls'), up = clamp(IX.spr(t - tp, 5, 0.45), 0, 1.2);
    HAMMER0.visible = t < tp; handHammer.visible = t >= tp;
    const mp = v3(-17, 0.03, -1.85); // Mia on the far side of the Stone, facing it and the crowd (ry PI faces +Z)
    S('mia', mp, PI, { t, reach: t < tp ? 0.55 : 0, armsUp: t >= tp ? up * 0.9 : 0, face: 'c_worried',
      faces: [['pulls', 'c_brave'], ['got', 'c_happy'], ['cheers', 'c_grin']], say: { mode: 'flap', gesture: false } });
    if (t > wd('cheers')) M_('mia', mp, PI, MV.cheer(t, { t0: wd('cheers'), ph: CH.mia.ph }), { face: 'c_grin' });
    S('dan', v3(-14.6, 0.03, 1.2), 0.75, { t, face: 'c_neutral', faces: [['stop', 'c_shock'], ['got', 'c_grin']], lookAt: STONE_TOP, lookW: 0.7 });
  };
  // ---- 2 sprint (procedural run, stride locked) with a follow-cam riding ahead; Mia leaps the crack, trucked alongside
  const RUN_D = [[-27, 4.6], [9, 4.6]], RUN_M = [[-29, 3.4], [9, 3.4]];
  const runD = () => ({ speed: 7.2, t0: wd('ran') - 0.25 }), runM = () => ({ speed: 6.6, t0: wd('ran') - 0.1 });
  SUB[2] = [
    { tag: 'run', mv: 'follow', path: st => pathOf(RUN_D, runD())(st), a: 62, e: 9, r: 6.5, off: [0, 1.2, 0] },
    { at: 'mia', tag: 'leap', mv: 'truck', path: st => { const q = miaRun(st + subStart()); return [q.x, 0, q.z]; }, a: -90, e: 4, r: 5.2, off: [0, 1.1, 0] },
  ];
  // Mia's whole run as one function of time (run, crouch + leap over the crack, run on), shared by the shot and the truck camera
  const JF = 2.6, JD = 0.62, JC = 0.18;
  const miaRun = t => {
    const tj = wd('jumped') - 0.18, oj = runM(), qj = MV.pathWalk(RUN_M, tj - JC, oj);
    if (t < tj - JC) return { ...MV.pathWalk(RUN_M, t, oj), k: 'run', qj, tj };
    if (t < tj + JD + 0.12) return { x: qj.x + JF * clamp((t - tj) / JD), z: qj.z, ry: qj.ry, k: 'jump', qj, tj };
    const o2 = { speed: 6.6, t0: tj + JD + 0.12, accel: 0.05 }, P2 = [[qj.x + JF, qj.z], [qj.x + 30, qj.z]];
    return { ...MV.pathWalk(P2, t, o2), k: 'run2', qj, tj, P2, o2 };
  };
  SH[2] = (u, t) => {
    look('day', v3(-10, 0, 4));
    walkPath('dan', RUN_D, t, { ...runD(), run: 1, face: 'c_brave' });
    const q = miaRun(t), qj = q.qj;
    crack.visible = true; crack.position.x = qj.x + JF * 0.5; crack.position.z = 3.6;
    if (q.k === 'run') walkPath('mia', RUN_M, t, { ...runM(), run: 1, face: 'c_grin' });
    else if (q.k === 'jump') M_('mia', v3(qj.x, 0.02, qj.z), qj.ry, MV.jump(t, { t0: q.tj, h: 0.85, fwd: JF, dur: JD, crouch: JC }), { face: 'c_shock' });
    else walkPath('mia', q.P2, t, { ...q.o2, run: 1, face: 'c_happy' });
  };
  // ---- 3 walking along the wall top, a trip (teeter, arms windmilling), then the fall: a crash dolly with peril shake
  const TOP = [[-27, WALL_Z], [-19, WALL_Z]], topO = () => ({ speed: 1.7, t0: 0, y: WALL_H });
  SUB[3] = [
    { tag: 'top', mv: 'truck', path: st => { const q = MV.pathWalk(TOP, st + subStart(), topO()); return [q.x, WALL_H, q.z]; }, a: -25, e: 6, r: 5.5, off: [0, 1.2, 0] },
    { at: 'fell', tag: 'fall', mv: 'dolly', get L() { return [tripAt().x, 1.2, -5.2]; }, a: 50, e: 14, r: 7.5, push: 0.6, shake: 1 }, // L follows the trip point
  ];
  const tripAt = () => MV.pathWalk(TOP, wd('tripped') - 0.05, topO());
  SH[3] = (u, t) => {
    look('day', v3(-20, 0, -6));
    const tt = wd('tripped') - 0.05, tf = wd('fell') - 0.35;
    if (t < tt) walkPath('dan', TOP, t, { ...topO(), face: 'c_neutral' });
    else {
      const q = MV.pathWalk(TOP, tt, topO()), p = v3(q.x, WALL_H, q.z);
      if (t < tf) M_('dan', p, q.ry, MV.stumble(t, { t0: tt, speed: 0.0001, sc: CH.dan.sc, ph: CH.dan.ph, clips: E.CLIPS }), { face: 'c_shock' });
      else M_('dan', p, PI, MV.fall(t, { t0: tf, y0: WALL_H, fwd: 1.6, sc: CH.dan.sc, teeter: 0.3, land: 'back' }), { faces: [['fell', 'c_scream']], blink: false });
    }
    if (t > tf + 0.8) FXS.land(v3(tripAt().x, 0.03, -4.9), tf + 0.85, t, { big: 1.4 });
  };
  // ---- 4 the pull-up: Daniel kneels on the wall top, Mia hangs on the outside face, struggles, heave on "pulled"
  SUB[4] = [
    { tag: 'hang', L: [-20, 2.7, -7.4], a: 222, e: -3, r: 2.8, fov: 64, push: 0.2, roll: [-10, -4] },
    { at: 'pulled', tag: 'pull', L: [-20, 3.2, -7.4], a: 275, e: 30, r: 4.6, push: 0.18, roll: [6, 2] },
  ];
  SH[4] = (u, t) => {
    look('day', v3(-20, 3, -7));
    IX.run(S, CH, { kind: 'pull', a: 'dan', b: 'mia', pa: [-20, WALL_H, WALL_Z], ry: 0, at: wd('pulled') - 0.08, struggle: 1, faceA: 'c_brave', faceB: t < wd('pulled') ? 'c_terror' : 'c_cry_smile' }, t, wd);
  };
  // ---- 5 hug on "hugged" (the small one hugs the waist), then a piggyback carry while walking, trucked
  const CAR = [[-13.6, 1.0], [2, 1.0]];
  SUB[5] = [
    { tag: 'hug', L: [-13.6, 1.7, 1.1], a: 35, e: 22, r: 3.8, push: 0.2, roll: [-2, 2] },
    { at: 'carried', tag: 'carry', mv: 'truck', path: st => { const q = MV.pathWalk(CAR, st + subStart(), { speed: 1.5, t0: wd('carried') + 0.35 }); return [q.x, 0, q.z]; }, a: 100, e: 6, r: 5, off: [0, 1.4, 0] },
  ];
  SH[5] = (u, t) => {
    look('day', v3(-12, 0, 1));
    const tc = wd('carried');
    // Mia RUNS into the hug (no gliding): a sprint that arrives 0.3 s before contact, then the hug closes the last step
    const th = wd('hugged') + 0.35, HUG_RUN = [[-15.2, 3.7], [-13.8, 1.8]], hugRun = { speed: 4.2, t0: th - 0.3 - Math.hypot(1.4, 1.9) / 4.2 };
    if (t < th - 0.3) { walkPath('mia', HUG_RUN, t, { ...hugRun, run: 1, face: 'c_cry_smile' }); S('dan', v3(-13.6, 0.03, 1.0), PI - 0.25, { t, face: 'c_shock', faces: [['hugged', 'c_happy']], lookAt: CH.mia.g.position.clone().setY(1.2), lookW: 0.8 }); }
    else if (t < tc) IX.run(S, CH, { kind: 'hug', a: 'mia', b: 'dan', pa: [-13.8, 0.03, 1.8], pb: [-13.6, 0.03, 1.0], at: th, sway: 1.6, faceA: 'c_cry_smile', faceB: 'c_happy' }, t, wd);
    else {
      const q = MV.pathWalk(CAR, t, { speed: 1.5, t0: tc + 0.35 });
      IX.run(S, CH, { kind: 'carry', a: 'dan', b: 'mia', pa: [q.x, 0.03, q.z], mode: 'back', ry: q.ry, at: tc, poseA: { walk: 0, dist: q.dist, face: 'c_happy' }, poseB: { face: 'c_grin' } }, t, wd);
    }
  };
  // ---- 6 the push (shove, contact, flight to the ground), then both kids kneel
  SUB[6] = [
    { tag: 'push', L: [-12.4, 1.0, 1.0], a: 12, e: 8, r: 8.2, push: 0.16, pan: 10 },
    { at: 'knelt', tag: 'kneel', L: [-12.7, 0.6, 0.2], a: 78, e: 30, r: 6.4, push: 0.22, roll: [-3, 2] },
  ];
  SH[6] = (u, t) => {
    look('day', v3(-12, 0, 1));
    const tk = wd('knelt') - 0.08;
    const r = IX.run(S, CH, { kind: 'push', a: 'dan', b: 'ben', pa: [-14.4, 0.03, 1.0], pb: [-12.8, 0.03, 1.0], at: wd('pushed'), mode: 'fly', faceA: 'c_brave', faceB: 'c_shock' }, t, wd);
    // Daniel SPRINTS in and shoves on the word (arrives at the wind-up, 0.3 s before the hands land)
    const tp = wd('pushed'), PR_ = [[-18.4, 1.0], [r.a.pos.x, r.a.pos.z]], prO = { speed: 6.2, t0: tp - 0.3 - Math.abs(r.a.pos.x + 18.4) / 6.2 };
    if (t < tp - 0.3) walkPath('dan', PR_, t, { ...prO, run: 1, face: 'c_brave' });
    if (t > tk - 0.4) M_('dan', r.a.pos, r.a.ry, MV.kneel(t, { t0: tk, bow: 0.3 }), { face: 'c_sad' });
    const MIA_K = [[-9.2, -2.2], [-12.0, -0.4]], mkO = { speed: 2.4, t0: wd('pushed') + 0.35 }; // Mia hurries over after the shove
    if (t < tk + 0.1) walkPath('mia', MIA_K, t, { ...mkO, run: 1, amp: 0.8, face: t < wd('pushed') ? 'c_worried' : 'c_shock' });
    else M_('mia', v3(-12.0, 0.03, -0.4), -2.4, MV.kneel(t, { t0: tk + 0.12, bow: 0.3 }), { face: 'c_sad' });
  };
  // ---- 7 NIGHT: the Grey crust creeps over the wall and the square; the crowd stands, then flees from the wall (scale shot, top-down)
  const BREACH = v3(-17, 1.5, WALL_Z);
  SUB[7] = [
    { tag: 'scale', mv: 'scale', kid: [-11, 0, -4.4], top: [-11.5, WALL_H + 0.5, WALL_Z], r: 9, camY: 0.5, az: -45, push: -0.45 },
    { at: 'ran', tag: 'flee', mv: 'orbit', L: [-19, 0, 0.5], a: -20, r: 17, pan: 20 },
  ];
  SH[7] = (u, t) => {
    look('night', v3(-17, 0, -3));
    const R = lerp(1.5, 9.5, ease(seg(t, 0, wd('ran') + 0.6)));
    CRUST.set({ src: [[BREACH, R]] });
    FXS.creak(v3(-17 + R * 0.55, 0.05, WALL_Z + R * 0.7), wd('crept'), t);
    FXS.creak(v3(-17 - R * 0.6, 0.05, WALL_Z + R * 0.6), wd('wall'), t, { seed: 3 });
    // Daniel faces the camera with the wall behind him (scale shot), looks back over his shoulder on "crept", runs at the camera on "wall"
    const tw = wd('wall') - 0.1;
    if (t < tw) S('dan', v3(-11, 0.03, -4.4), PI + 0.35, { t, face: 'c_worried', faces: [['crept', 'c_gasp']], lookAt: t > wd('crept') ? v3(-15, 2, WALL_Z) : null, lookW: 0.9 });
    else walkPath('dan', [[-11, -4.4], [-15.2, 3.5]], t, { speed: 4.6, t0: tw, accel: 0.25, run: 1, face: 'c_terror' });
    crowd('wall', [[0, 'look', { at: [BREACH.x, 2, BREACH.z] }], [wd('ran'), 'flee', { from: [BREACH.x, BREACH.z], wave: 12 }]]);
  };
  // ---- 8 turn-to-stone from the feet up on "stone"; Daniel's face snaps on his words, mouth flaps on "Mia, no!" (OTS)
  const MIA8 = v3(-15.2, 0.03, -2.2), DAN8 = v3(-15.6, 0.03, 0.6);
  SUB[8] = [
    { tag: 'stone', L: [-15.2, 1.0, -2.2], a: 150, e: 8, r: 4.4, push: 0.22 },
    { at: 'mia#1', tag: 'ots', mv: 'ots', fg: [-15.2, 1.95, -2.2], L: [-15.6, 2.05, 0.6] },
  ];
  E.SPK[8] = 'dan';
  SH[8] = (u, t) => {
    look('night', MIA8);
    CRUST.set({ src: [[BREACH, 11]] });
    const ts = wd('turned') - 0.1, k = ease(seg(t, ts, ts + 1.5));
    S('mia', MIA8, PI - 0.15, { t: Math.min(t, ts + 0.4), scared: 0.7 * (1 - k * 0.3), face: 'c_terror' });
    FXS.stone(CH.mia.g, k, { from: 'feet' });
    // Daniel lunges a step toward her on "no" (a held stand reads as a still frame)
    const LUNGE = [[DAN8.x, DAN8.z], [DAN8.x - 0.3, DAN8.z - 1.0]], luO = { speed: 1.9, t0: wd('mia#1') - 0.05, accel: 0.15 };
    walkPath('dan', LUNGE, t, { ...luO, face: 'c_worried', faces: [['turned', 'c_gasp'], ['no', 'c_scream'], ['screamed', 'c_terror']], say: { mode: 'flap', gesture: 'raise' }, lookAt: v3(-15.2, 1.6, -2.2), lookW: 0.8 });
  };
  // ---- 9 healing: Daniel's hand on her chest, light motes flow in, the stone clears from the chest out and peels off as light;
  //      the light wave clears the town, the windows come back on house by house; "We did it!" (v1 swap face + both arms up)
  SUB[9] = [
    { tag: 'touch', L: [-15.3, 1.35, -1.7], a: 125, e: 8, r: 3.9, push: 0.25 },
    { at: 'light', tag: 'heal', mv: 'dolly', L: [-15.3, 1.3, -1.6], a: 70, e: 8, r: 6.5, push: 0.5 },
    { at: 'we', tag: 'joy', mv: 'crane', L: [-15.3, 1.0, -1.6], a: -10, r: 5.5,
      lights: { windows: { base: 0, stagger: 0.5, keys: [['we', 1, { flick: 0.25 }]] } } },
  ];
  E.SPK[9] = 'mia';
  SH[9] = (u, t) => {
    look('night', MIA8);
    const tl = wd('light'), tb = wd('back');
    const plan = IX.empty(v3(-15.3, 0.03, -1.05), 0.1); plan.ik.push(IX.reach('R', { ch: CH.mia, at: [0.4, 0.4, -0.7] }, clamp(IX.spr(t - 0.5, 4, 0.6), 0, 1)));
    S('mia', MIA8, PI - 0.15, { t, face: t < tb ? 'c_terror' : 'c_cry_smile', blink: t > tb, say: { mode: 'swap', face: 'c_happy', gesture: 'up' } });
    if (t < 0.5) walkPath('dan', [[-15.6, -0.35], [-15.3, -1.05]], t, { speed: 2.0, t0: 0.5 - 0.76 / 2.0, face: 'c_worried' }); // he hurries in, then reaches
    else S('dan', plan.pos, plan.ry, { t, ix: plan, face: 'c_worried', faces: [['light', 'c_brave'], ['back', 'c_cry_smile'], ['we', 'c_happy']] });
    const hand = () => E.handPos('dan', 'R'), ch = () => chest('mia');
    FXS.glow(hand, t, { size: 0.32, k: ease(seg(t, 0.2, 0.5)) * 0.9, pulse: 3 });
    const got = FXS.flow(hand, ch, tl, t, { emit: 1.0, travel: 0.55, n: 46, arc: 0.25, swirl: 0.16 });
    FXS.stone(CH.mia.g, 1, { clear: [ch(), 1.8 * ease(got)] });
    FXS.peel(CH.mia.g, tl + 0.5, t, { n: 46, dur: 1.0, wind: v3(0.3, 1.0, 0.2) });
    const Rw = FXS.wave(MIA8, tb, t, { speed: 9, height: 7, maxR: 50 });
    CRUST.set({ src: [[BREACH, 11]], clear: [MIA8, Rw] });
    if (t > tb) FXS.motes({ min: v3(-19, 0.2, -4), max: v3(-12, 4, 1) }, t, { n: 60, k: 0.8 });
    if (t > wd('we') - 0.2) crowd('wall', [[0, 'stand', { at: [MIA8.x, 1.5, MIA8.z] }], [wd('we'), 'cheer', { at: [MIA8.x, 2, MIA8.z] }]]);
  };

  // install: every shot starts by putting the demo props back (a shot only shows what it asks for)
  E.SHOTS.length = 0; SH.forEach((f, i) => { E.SHOTS[i] = (u, t, d, k) => { hide(); f(u, t, d, k); }; });
  for (const k of Object.keys(E.SUB)) delete E.SUB[k]; Object.assign(E.SUB, SUB);
  for (const k of Object.keys(E.SPK)) if (+k !== 8 && +k !== 9) delete E.SPK[k];
}
