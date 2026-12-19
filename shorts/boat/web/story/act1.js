// Video #4 "The Golden Ticket" - Act 1 (lines 0-19): the wall, the rule, ticket day, the heart check, the pale girl, the night before.
// Contract (docs/gt_scaffold.md): FIRST / LAST, install(E, C) fills E.SUB[i], E.SHOTS[i], E.SPK[i] for i in FIRST..LAST only;
// events(E, C) returns sound cues (absolute s) whose source is on screen. Shot list: docs/gt_shotlist.md (shots 1-41).
// Every sub-shot moves (camera v2), most have a body verb (walk / run / jump / hug / kneel / point / grab / spin / cheer).
import { GT_CAST, gtDress } from '../lib/gt_cast.js';
export const FIRST = 0, LAST = 19;

export function install(E, C) {
  const { THREE, PI, v3, clamp, lerp, ease, seg, spr, SUB, SHOTS, SPK, CH, CUR, S, M_, walkPath, wd, MV, IX, FXS, crowd, handPos, armTo, gy, world, std, addBox, STAGE_RESET } = E;
  const own = i => { if (i < FIRST || i > LAST) throw new Error(`act line ${i} outside ${FIRST}-${LAST}`); return i; };
  const subStart = () => CUR.lt - CUR.st;                                      // shot-local time of the current sub-shot's cut
  const hd = (a, b) => Math.atan2(b.x - a.x, b.z - a.z) + PI;                  // heading for S(): face from a toward b
  const P3 = (x, y, z) => v3(x, y, z);
  const head = (id, dy = 0) => { const c = CH[id]; c.g.updateMatrixWorld(true); return c.P.Head.getWorldPosition(v3(0, 0, 0)).add(v3(0, dy, 0)); };
  // sun override: the morning look puts the sun behind the wall (rich side); ticket-day shots get a high front sun instead
  const sunAt = (f, d = [-30, 78, 58]) => { E.sun.position.copy(f).add(v3(...d).setLength(80)); E.sun.target.position.copy(f); };
  const lifted = () => { C.node('booth', 'Boom').rotation.z = 1.3; };           // the boom barrier up: it crosses every gate-front frame
  const gateOpen = k => { C.node('gate', 'GateL').rotation.y = 1.25 * k; C.node('gate', 'GateR').rotation.y = -1.25 * k; };

  // ------------------------------------------------------------------ extras (act-local people, crowd avatars, no blue cloth)
  const DD = { THREE, G: E.G, AV_SCALE: E.AV_SCALE, AVMETA: E.AVMETA };
  const extra = (id, av, o = {}) => {
    GT_CAST[id] = { name: id, av, paint: null, deblue: 'all', props: o.props || [], cap: '#FFFFFF', faces: {}, skin: o.skin, hair: o.hair };
    const ch = E.makeChar(id, { av, face: E.FC.faceKey(o.face || 'c_happy') }); gtDress(DD, ch, id);
    if (o.s) { ch.g.children[0].scale.multiplyScalar(o.s); ch.sc *= o.s; }
    return ch;
  };
  extra('a1boy', 'av_crowd_09', { s: 0.86 });                                   // last year's winner (line 1)
  extra('a1kid', 'av_crowd_31', { s: 0.84, face: 'c_worried' });               // the boy whose heart is "wrong" (line 9)
  extra('a1sling', 'av_crowd_17', { s: 0.84, face: 'c_sad' });                 // the kid with the arm in a sling (line 10)
  extra('a1girl', 'av_crowd_24', { s: 0.84 });                                  // the winner girl who promises to write (line 5)
  extra('a1gmom', 'av_crowd_08', { face: 'c_tears' });                          // her mom
  extra('a1old', 'av_crowd_20', { props: [['gt_headband', 'Head']] });          // a very old rich jogger (lines 0, 4)
  extra('a1old2', 'av_crowd_15', { props: [['gt_headband', 'Head']] });         // a white-haired sprinter (line 4)

  // ------------------------------------------------------------------ act-local props (hidden every frame)
  const PROPS = [];
  const prop = g => { g.visible = false; world.add(g); PROPS.push(g); g.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); return g; };
  STAGE_RESET.push(() => { for (const g of PROPS) g.visible = false; });
  // a patched football (line 0)
  const ball = prop(new THREE.Group());
  { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), std(0xf2efe6, { roughness: 0.7, flatShading: true })); ball.add(m);
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.205, 0), std(0x2a2a2a, { roughness: 0.7, flatShading: true, transparent: true, opacity: 0.0 })); ball.add(p); }
  // a row of dented poor-side mailboxes on posts along the lane by the home (line 6); each has a flap pivot
  const MB = [-1.2, -3.4, -5.6, 1.0, 3.2].map((x, k) => {
    const g = prop(new THREE.Group()); g.position.set(x, 0, -20.5); g.rotation.y = -PI / 2 + (k % 2 ? 0.08 : -0.06); // flap toward +Z
    const tin = std([0x8b8f8a, 0x7f735f, 0x93806a, 0x6f7a74, 0x8a7f78][k], { roughness: 0.6, metalness: 0.35 }), post = std(0x5a4430, { roughness: 0.9 });
    addBox(g, [0.12, 1.15, 0.12], [0, 0.575, 0], post);
    addBox(g, [0.5, 0.42, 0.62], [0, 1.36, 0], tin);
    addBox(g, [0.04, 0.34, 0.54], [-0.27, 1.36, 0], std(0x141414, { roughness: 1 }));      // the dark empty inside
    const flap = new THREE.Group(); flap.position.set(-0.27, 1.15, 0); g.add(flap);         // hinged at the bottom edge (faces the lane, -X)
    addBox(flap, [0.04, 0.42, 0.62], [-0.02, 0.21, 0], tin);
    g.userData.flap = flap; return g;
  });
  // a pot and a scrub brush (line 7), a teddy (line 19), a warm window glow for the home at night (line 19)
  const pot = prop(new THREE.Group());
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.24, 14), std(0x9aa0a6, { roughness: 0.35, metalness: 0.8 })); m.position.y = 0.12; pot.add(m);
    addBox(pot, [0.5, 0.04, 0.05], [0, 0.22, 0], std(0x333333)); }
  const teddy = prop(new THREE.Group());
  { const fur = std(0xa8733f, { roughness: 1 }), dk = std(0x3a2414, { roughness: 1 });
    addBox(teddy, [0.26, 0.3, 0.18], [0, 0, 0], fur); addBox(teddy, [0.22, 0.2, 0.18], [0, 0.24, 0], fur);
    addBox(teddy, [0.08, 0.08, 0.06], [-0.1, 0.36, 0], fur); addBox(teddy, [0.08, 0.08, 0.06], [0.1, 0.36, 0], fur);
    addBox(teddy, [0.04, 0.04, 0.02], [-0.05, 0.27, 0.1], dk); addBox(teddy, [0.04, 0.04, 0.02], [0.05, 0.27, 0.1], dk); }

  // the pale girl's hair (crowd_21 space buns) covers her eyes and her glasses sit over her mouth: in this act's shots the hair is
  // lifted 0.12 and the glasses hidden so the paper-white face reads (restored every frame; see docs/gt_requests_act1.md)
  let paleHair = null, paleGlasses = null; CH.pale.g.traverse(n => { if (n.isMesh && /space_buns/.test(n.name)) paleHair = n; if (n.isMesh && /Accessory_\(MeshPart\)/.test(n.name)) paleGlasses = n; });
  const hair0 = paleHair && { p: paleHair.position.clone(), s: paleHair.scale.clone() };
  STAGE_RESET.push(() => { if (paleHair) { paleHair.position.copy(hair0.p); paleHair.scale.copy(hair0.s); } if (paleGlasses) paleGlasses.visible = true; });
  const paleFace = () => { if (!paleHair) return; const ws = paleHair.parent.getWorldScale(v3(0, 0, 0)).y;
    paleHair.position.y = hair0.p.y + 0.12 / ws; paleHair.position.z = hair0.p.z + 0.03 / ws; paleHair.scale.copy(hair0.s).multiplyScalar(1.04); if (paleGlasses) paleGlasses.visible = false; };

  // ------------------------------------------------------------------ places
  const GF = { x: 0, z: -37.2 };          // the head of the line: the kid being checked stands here, facing the gate
  const DOC = P3(0, 0, -38.5);            // the doctor's station (between the line and the gate), facing the line
  const FAM = P3(13.2, 0, -27);           // the family beside the cheering crowd (lines 17-18)
  const GIRL = P3(2, 28.45, -42.2);       // (on the walkway's kerb, so her face clears the railing)          // the pale girl on the wall top, at the poor-face railing
  const KX = C.FR.K[0];                   // the kitchen's x origin

  // ============================================================== 0  In this town, a giant wall splits the rich side from the poor side.
  // shots 1-5: Daniel walks the mud lane under the grey cliff / tiny at its foot, scale pull / top-down orbit: gold roofs vs shacks /
  // an old rich man jogging / poor kids chasing a ball with Mia
  const D0 = [[-0.6, -9.6], [1.3, -6.5]], d0 = { speed: 1.6, t0: -0.3 };
  const JOG0 = [[24, -84.6], [-30, -84.6]], j0 = () => ({ speed: 3.4, t0: wd('rich') - 0.6 });
  const MIA0 = [[-0.6, -9.5], [-0.2, 2.5]], m0 = () => ({ speed: 4.2, t0: wd('poor') - 0.35 });
  const KIDS0 = [['a1kid', -1.6, -1.2, 0.95], ['a1sling', 1.5, -0.6, 1.05], ['a1boy', 0.6, -2.3, 0.9]];
  SUB[own(0)] = [
    { tag: 'walk', L: [0.4, 1.45, -7.0], a: 4, e: 4, r: 5.0, push: 0.16 },
    { at: 'giant', tag: 'giant', mv: 'scale', kid: [0.8, 0, -33.5], top: [0.8, 29.5, -41.5], r: 6.5, az: 10, push: -0.4, zm: 0.75, camY: 1.5, roll: [0, 4] },
    { at: 'splits', tag: 'top', mv: 'orbit', L: [0, 0, -40], a: 0, r: 150, pan: 18 },
    { at: 'rich', tag: 'rich', mv: 'truck', path: st => { const q = MV.pathWalk(JOG0, st + subStart(), j0()); return [q.x, 0.2, q.z]; }, a: 90, e: 4, r: 5.2, off: [0, 1.2, 0] },
    { at: 'poor', tag: 'poor', get L() { const q = MV.pathWalk(MIA0, CUR.lt, m0()); return [q.x, 1.0, q.z + 0.4]; }, a: 4, e: 8, r: 5.2, push: 0.15 },
  ];
  SHOTS[own(0)] = (u, t) => {
    if (E.tagIs('walk')) {
      C.LOOK.day(P3(0, 0, -2)); lifted();
      // he walks toward us, glancing up at the wall behind him; the lane's kids stream toward the gate in the background
      const up0 = ease(seg(t, 0.35, 1.0));
      walkPath('dan', D0, t, { ...d0, face: 'c_worried', lookAt: P3(0.4, 1.6 + 26 * up0, -7.0 - 30 * up0), lookW: 0.25 + 0.5 * up0 });
      crowd('line', [[0, 'walk', { dir: PI, wrap: 18, speed: 1.6 }]], E.curT());
    } else if (E.tagIs('giant')) {
      C.LOOK.day(P3(0, 0, -30)); sunAt(P3(0, 0, -30), [-40, 60, 70]); lifted();
      const tg = wd('giant') - 0.08, q = MV.pathWalk([[1.0, -31.2], [0.8, -33.5]], t, { speed: 1.4, t0: tg - 1.2 });
      S('dan', P3(q.x, 0, q.z), q.ry + 0.6 * clamp((t - tg) / 0.15), { t, walk: 0, dist: q.dist, face: 'c_worried', faces: [['giant', 'c_gasp']], headX: -0.75 * clamp(spr(t - tg, 6, 0.6), 0, 1.1) });
    } else if (E.tagIs('top')) {
      C.LOOK.day(P3(0, 0, -40));
      const x = lerp(-34, 34, clamp((t - wd('splits') + 0.4) / 2.2)); C.put('car', P3(x, 0.05, -78.5), PI / 2);
      crowd('poor', [[0, 'run', { dir: 0, wrap: 34, speed: 3.0 }]], E.curT());
      crowd('rich', [[0, 'walk', { dir: -PI / 2, wrap: 46 }]], E.curT());
    } else if (E.tagIs('rich')) {
      C.LOOK.rich(P3(0, 0, -88));
      walkPath('a1old', JOG0, t, { ...j0(), run: 1, amp: 0.7, face: 'c_grin' });
      crowd('rich', [[0, 'run', { dir: -PI / 2, wrap: 46, speed: 2.6 }]], E.curT());
      C.node('rich', 'Sprinkler_3').rotation.y = t * 3; C.node('rich', 'Sprinkler_2').rotation.y = -t * 3;
    } else {
      C.LOOK.day(P3(0, 0, 4)); lifted();
      const q = walkPath('mia', MIA0, t, { ...m0(), run: 1, face: 'c_grin' });
      for (const [id, dx, dz, sp] of KIDS0) walkPath(id, MIA0.map(([x, z]) => [x + dx, z + dz]), t, { ...m0(), speed: 4.2 * sp, run: 1, face: 'c_grin' });
      const bz = q.z + 1.9 + 0.3 * Math.sin(t * 3), by = 0.2 + Math.abs(Math.sin(t * 7.5)) * 0.55;
      ball.visible = true; ball.position.set(q.x + 0.3 * Math.sin(t * 2), by, bz); ball.rotation.set(t * 9, 0, t * 4);
    }
  };

  // ============================================================== 1  Once a year, one poor kid wins a golden ticket to live over there forever.
  // shots 6-8: the line walks to the gate / last year's winner jumps, the dolly rides into the GOLDEN TICKET (text insert 1) /
  // he walks through the opening gate into the gold light
  const BOY = P3(0.2, 0, -34.6);
  const TK = P3(0.62, 2.02, -34.15);       // where the boy holds the ticket up to us (the end of the dolly)
  const BOYW = [[0.2, -34.6], [0.0, -52]], bw = () => ({ speed: 2.4, t0: wd('live') - 0.2 });
  SUB[own(1)] = [
    { tag: 'line', L: [0, 5, -34], a: 18, e: 24, r: 26, push: 0.14, roll: [-3, 0] },
    { at: 'one', tag: 'win', mv: 'dolly', L: [0.3, 1.73, -34.4], a: 8, e: 4, r: 4.6, push: 3.2 },
    { at: 'live', tag: 'go', mv: 'follow', path: st => { const q = MV.pathWalk(BOYW, st + subStart(), bw()); return [q.x, 0, q.z]; }, a: 168, e: 14, r: 5.6, off: [0, 1.3, 0] },
  ];
  SHOTS[own(1)] = (u, t) => {
    C.LOOK.morning(P3(0, 0, -34)); sunAt(P3(0, 0, -34)); lifted();
    if (E.tagIs('line')) {
      crowd('line', [[0, 'walk', { dir: PI, wrap: 18, speed: 1.2 }]], E.curT());
      crowd('cheer', [[0, 'cheer', { at: [0, 2, -40] }]]);   // the square celebrates ticket day around the line
    } else if (E.tagIs('win')) {
      const tw = wd('wins') - 0.22, up = clamp(spr(t - (tw + 0.75), 5, 0.6), 0, 1.1);
      if (t < tw + 0.75) {
        M_('a1boy', BOY, PI, MV.jump(t, { t0: tw, h: 0.75, fwd: 0, dur: 0.6 }), { face: 'c_happy', armsUp: clamp((t - tw + 0.1) / 0.2) });
        C.hold('ticket', 'a1boy', 'R', { flip: true });
      } else {
        // he thrusts the ticket at the lens and shakes it; the ticket sits on his fist, face to the lens (it used to float
        // 0.55 away from the hand: the arm cannot reach TK, so the dolly now ends on the fist, TKH)
        const shk = 0.05 * Math.sin(t * 17) * clamp(up), pl = IX.empty(BOY, PI);
        pl.ik.push(IX.reach('R', TK.clone().add(v3(0.02 + shk, -0.14 + 0.6 * shk, -0.05)), up));
        S('a1boy', BOY, PI, { t, ix: pl, face: 'c_grin', waveL: 0.9 + 0.15 * Math.sin(t * 9) });
        const hp = handPos('a1boy', 'R');
        if (up < 0.6) C.hold('ticket', 'a1boy', 'R', { flip: true });
        else C.put('ticket', hp.add(v3(0.08, 0.12, 0.06)), 0.03 * Math.sin(t * 17), 1.0, { rz: 0.06 * Math.sin(t * 11) });
      }
      crowd('cheer', [[0, 'cheer', { at: [0, 2, -34] }]]);
    } else {
      const k = ease(seg(t, wd('live') - 0.5, wd('live') + 0.5)); gateOpen(k);
      walkPath('a1boy', BOYW, t, { ...bw(), face: 'c_happy' });
    }
  };

  // ============================================================== 2  This year, it was my little sister, Mia.
  // shots 9-10: Mia jumps with the ticket over her head, the crowd behind / two-shot: Daniel's head snaps to her, she spins
  const MIA2 = P3(0.3, 0, -32.2), DAN2 = P3(1.6, 0, -31.8);
  SUB[own(2)] = [
    { tag: 'jump', L: [0.3, 1.5, -32.2], a: 190, e: 7, r: 4.4, push: 0.16, roll: [0, 6] },
    { at: 'little', tag: 'two', L: [0.95, 1.55, -32.0], a: 210, e: 6, r: 3.6, push: 0.18 },
  ];
  SHOTS[own(2)] = (u, t) => {
    C.LOOK.morning(MIA2); sunAt(MIA2); lifted();
    crowd('cheer', [[0, 'cheer', { at: [0.3, 2, -32.2] }]]);
    if (E.tagIs('jump')) {
      const k = Math.floor((t + 0.05) / 0.62), t0 = k * 0.62 - 0.05;
      M_('mia', MIA2, 0.15, MV.jump(t, { t0, h: 0.5, fwd: 0, dur: 0.5, crouch: 0.1 }), { face: 'c_grin', armsUp: 1 });
      C.hold('ticket', 'mia', 'R', { flip: true });
      S('dan', DAN2.clone().add(v3(0.5, 0, 0.2)), -0.4, { t, clap: 1, face: 'c_happy' });
    } else {
      const ts = wd('mia') - 0.1;
      M_('mia', MIA2, 0.15, MV.turn(t, { t0: ts, angle: 2 * PI, dur: 0.55 }), { face: 'c_happy', faces: [['mia', 'c_grin']], hold: 0.7 });
      C.hold('ticket', 'mia', 'R', { flip: true });
      S('dan', DAN2, -0.25, { t, face: 'c_neutral', faces: [['sister', 'c_gasp']], lookAt: t > wd('sister') - 0.05 ? head('mia') : null, lookW: 1 });
    }
  };

  // ============================================================== 3  And this is how I found out what that ticket is really for.
  // shots 11-13: Daniel walks slowly toward the gate, front-on, worried / the ticket swinging in Mia's hand as she skips to the gate
  // (low, behind her) / the gold gate doors swing shut toward us
  const DAN3 = [[3.4, -30.8], [3.2, -33.6]], d3 = { speed: 1.0, t0: -0.4 };
  const MIA3 = [[0.6, -27], [0.3, -39]], m3 = () => ({ speed: 2.1, t0: wd('what') - 0.6 });
  SUB[own(3)] = [
    { tag: 'dan', L: [3.3, 1.72, -32.0], a: 186, e: 2, r: 3.2, push: 0.14 },
    { at: 'what', tag: 'hand', mv: 'follow', path: st => { const q = MV.pathWalk(MIA3, st + subStart(), m3()); return [q.x, 0, q.z]; }, a: 30, e: -4, r: 3.0, off: [0, 0.8, 0], push: 0.12 },
    { at: 'really', tag: 'shut', L: [0, 7, -42], a: 8, e: 4, r: 22, push: 0.18, roll: [-5, 0] },
  ];
  SHOTS[own(3)] = (u, t) => {
    C.LOOK.morning(P3(0, 0, -32)); sunAt(P3(0, 0, -32)); lifted();
    if (E.tagIs('dan')) {
      walkPath('dan', DAN3, t, { ...d3, face: 'c_worried', lookAt: P3(0, 10, -42), lookW: 0.4 });
      crowd('cheer', [[0, 'cheer', { at: [0, 2, -40] }]]); // the square still celebrates behind him
    } else if (E.tagIs('hand')) {
      walkPath('mia', MIA3, t, { ...m3(), face: 'c_happy', amp: 1.0 });
      C.hold('ticket', 'mia', 'R');
    } else {
      gateOpen(1 - ease(seg(t, wd('really') - 0.1, wd('really') + 0.75)));
      walkPath('mia', [[0.3, -40], [0.2, -50]], t, { speed: 1.8, t0: wd('really') - 1.2, face: 'c_happy' });
    }
  };

  // ============================================================== 4  On the rich side, nobody ever gets sick. Nobody ever dies.
  // shots 14-15: an old woman jogs fast across the gold-roofed lawn (truck), grandparents jumping-jack behind / a white-haired man
  // sprints past a low camera that pans after him
  const JOG4 = [[22, -84.4], [-24, -84.4]], j4 = () => ({ speed: 3.6, t0: -0.5 });
  const SPR4 = [[-14, -84.0], [16, -84.8]], s4 = () => ({ speed: 6.4, t0: wd('nobody', 1) - 0.25 });
  SUB[own(4)] = [
    { tag: 'jog', mv: 'truck', path: st => { const q = MV.pathWalk(JOG4, st + subStart(), j4()); return [q.x, 0.2, q.z]; }, a: 90, e: 5, r: 6.0, off: [0, 1.2, 0] },
    { at: 'nobody#1', tag: 'sprint', mv: 'panf', P: [1.0, 0.6, -81.6], path: st => { const q = MV.pathWalk(SPR4, st + subStart(), s4()); return [q.x, 1.0, q.z]; }, push: 0.25 },
  ];
  SHOTS[own(4)] = (u, t) => {
    C.LOOK.rich(P3(0, 0, -86));
    for (let k = 0; k < 8; k++) C.node('rich', 'Sprinkler_' + k).rotation.y = t * (k % 2 ? 3 : -3);
    if (E.tagIs('jog')) {
      walkPath('a1old', JOG4, t, { ...j4(), run: 1, amp: 0.75, face: 'c_grin' });
      const q = MV.pathWalk(JOG4, t, j4());
      M_('a1old2', P3(q.x + 2.6, 0.2, -88.2), PI + 0.3, MV.cheer(t, { t0: 0, ph: 0.3, hz: 2.0, jump: 1 }), { face: 'c_grin' });
      crowd('rich', [[0, 'run', { dir: -PI / 2, wrap: 46, speed: 2.4 }]], E.curT());
    } else {
      walkPath('a1old2', SPR4, t, { ...s4(), run: 1, face: 'c_grin' });
      crowd('rich', [[0, 'run', { dir: -PI / 2, wrap: 46, speed: 2.4 }]], E.curT());
    }
  };

  // ============================================================== 5  Every winner promises to write home.
  // shot 16: last year's winner girl hugs her mom goodbye at the gate, steps back and mimes writing in the air, the mom in tears
  const GW = P3(-0.5, 0, -35.0), GM = P3(-0.6, 0, -36.3);
  // the camera swings round them (an orbit pan) so the hug reads over the girl's shoulder, then her mime and the mom's
  // tears read in profile; it used to end on the girl's back half out of frame
  SUB[own(5)] = [{ tag: 'hug', L: [-0.5, 1.4, -35.4], a: 0, e: 8, r: 5.0, pan: -62, push: 0.1 }];
  SHOTS[own(5)] = (u, t) => {
    C.LOOK.morning(GW); sunAt(GW); lifted();
    const tr = wd('promises') + 0.05;
    if (t < tr) IX.run(S, CH, { kind: 'hug', a: 'a1girl', b: 'a1gmom', pa: [GW.x, 0, GW.z], pb: [GM.x, 0, GM.z], at: -0.25, sway: 1.4, faceA: 'c_happy', faceB: 'c_tears' }, t, wd);
    else {
      // she lets go, backs off two steps (still facing her mom, toward the gate side) and scribbles on her palm in the air
      const q = MV.pathWalk([[GW.x, GW.z], [GW.x - 0.1, GW.z + 0.65]], t, { speed: 1.1, t0: tr }), gp = P3(q.x, 0, q.z), gry = hd(gp, GM);
      const w = clamp(spr(t - tr - 0.15, 6, 0.6), 0, 1), pl = IX.empty(gp, gry), F = IX.fwd(gry), Rt = IX.right(gry);
      const palm = gp.clone().add(F.clone().multiplyScalar(0.5)).add(v3(0, 1.25, 0));
      const pen = palm.clone().add(Rt.clone().multiplyScalar(0.1 * Math.sin(t * 10))).add(v3(0, 0.08 + 0.04 * Math.sin(t * 20), 0));
      pl.ik.push(IX.reach('L', palm, w)); pl.ik.push(IX.reach('R', pen, w));
      S('a1girl', gp, gry, { t, ix: pl, walk: 0, dist: q.dist, face: 'c_grin' });
      S('a1gmom', GM, hd(GM, gp), { t, face: 'c_tears', waveR: clamp(spr(t - tr - 0.35, 4, 0.6), 0, 1.1) });
    }
    crowd('cheer', [[0, 'look', { at: [GW.x, 1.5, GW.z] }]]);
  };

  // ============================================================== 6  Not one ever has.
  // shot 17: Mom opens the dented mailbox: empty. Pull out to the whole row of empty mailboxes, every flap hanging open.
  SUB[own(6)] = [{ tag: 'mail', mv: 'pull', L: [-1.2, 1.55, -20.2], a: 205, e: 12, r: 2.4, push: -0.6 }];
  SHOTS[own(6)] = (u, t) => {
    C.LOOK.day(P3(-1, 0, -20)); lifted();
    const to = wd('not') + 0.05;
    const tn = wd('one') + 0.25;   // the neighbour's flap
    MB.forEach((g, k) => { g.visible = true; g.userData.flap.rotation.z = k === 0 ? 1.45 * clamp(spr(t - to, 6, 0.5), 0, 1.1) : k === 3 ? 1.45 * clamp(spr(t - tn, 6, 0.5), 0, 1.1) : 1.3 + 0.1 * Math.sin(k * 2.1); });
    const MP = P3(-1.05, 0, -19.3), pl = IX.empty(MP, 0.15), fp = MB[0].userData.flap.getWorldPosition(v3(0, 0, 0));
    const reachK = clamp(spr(t - (to - 0.35), 6, 0.6), 0, 1) * (1 - ease(seg(t, to + 0.45, to + 0.8)));
    pl.ik.push(IX.reach('R', fp.clone().add(v3(0.0, 0.3, 0.16)), reachK));
    // she looks in (head down into the box), the head sinks on "ever", then she turns her back on it and trudges off
    const sink = ease(seg(t, wd('ever') - 0.2, wd('ever') + 0.2)), tt = wd('ever') + 0.05;
    if (t < tt) S('mom', MP, pl.ry, { t, ix: pl, face: 'c_sad', faces: [['ever', 'sad']], headX: 0.25 + 0.25 * sink });
    else if (t < tt + 0.42) M_('mom', MP, 0.15, MV.turn(t, { t0: tt, angle: -PI * 0.85, dur: 0.42 }), { face: 'sad', headX: 0.45 });
    else walkPath('mom', [[MP.x, MP.z], [MP.x - 1.2, MP.z + 3.5]], t, { speed: 1.1, t0: tt + 0.38, sad: 1, face: 'sad' });
    // the neighbour (last year's winner's mom) at the fourth box: opens it, finds it empty too, her head drops
    const NP = P3(1.15, 0, -19.55), nl = IX.empty(NP, 0.1), np = MB[3].userData.flap.getWorldPosition(v3(0, 0, 0));
    nl.ik.push(IX.reach('R', np.clone().add(v3(0.0, 0.3, 0.16)), clamp(spr(t - (tn - 0.35), 6, 0.6), 0, 1) * (1 - ease(seg(t, tn + 0.45, tn + 0.8)))));
    S('a1gmom', NP, nl.ry, { t, ix: nl, face: 'c_sad', headX: 0.2 + 0.3 * ease(seg(t, tn + 0.3, tn + 0.7)) });
  };

  // ============================================================== 7  "They're too happy to remember us," Mom said.
  // shots 18-19: Mom scrubs a pot at the table, talking with a tight smile / OTS from behind Daniel: she pats his head and turns back
  SPK[own(7)] = 'mom';
  const MOM7 = P3(KX - 0.7, 0, -1.65), DAN7 = P3(KX + 0.55, 0, -1.25), POT = P3(KX - 0.7, 1.42, -0.75);
  SUB[own(7)] = [
    { tag: 'scrub', L: [KX - 0.4, 2.0, -1.3], a: 18, e: 9, r: 3.6, push: 0.14, cut: ['kitchen.front', 'kitchen.ceiling'] },
    { at: 'remember', tag: 'ots', mv: 'ots', fg: [KX + 0.6, 1.95, -1.25], L: [KX - 0.62, 2.3, -1.6], rise: -0.12, cut: ['kitchen.front'] },
  ];
  SHOTS[own(7)] = (u, t) => {
    C.LOOK.home(MOM7);
    pot.visible = true; pot.position.copy(POT);
    const tp = wd('us') - 0.15, pat = clamp(spr(t - tp, 6, 0.6), 0, 1) * (1 - ease(seg(t, tp + 0.7, tp + 1.0)));
    const pl = IX.empty(MOM7, PI + 0.15), sc = Math.sin(t * 10);
    pl.ik.push(IX.reach('R', POT.clone().add(v3(0.15 * sc, 0.22 + 0.03 * Math.cos(t * 20), 0.1 * Math.cos(t * 10))), 1));
    if (pat > 0.01) { const hp = head('dan', 0.55).add(v3(0, 0.04 * Math.sin(t * 16), 0)); pl.ik.push(IX.reach('L', hp, pat)); }
    else pl.ik.push(IX.reach('L', POT.clone().add(v3(-0.25, 0.1, 0)), 0.9));
    S('dan', DAN7, PI / 2 - 0.35, { t, face: 'c_neutral', faces: [['us', 'c_sus']], lookAt: head('mom'), lookW: 0.9 });
    const turnK = E.tagIs('ots') ? ease(seg(t, wd('remember') - 0.1, wd('remember') + 0.25)) * (1 - ease(seg(t, wd('mom') - 0.1, wd('mom') + 0.3))) : 0;
    S('mom', MOM7, PI + 0.15 + 1.3 * Math.max(turnK, pat), { t, ix: pl, face: 'c_happy', faces: [['us', 'c_sad']], say: { mode: 'flap', gesture: false }, headX: 0.12 * (1 - pat) });
    E.addRot(CH.mom.P.Torso, 0.04 * Math.cos(t * 10) * (1 - pat), 0.07 * sc * (1 - pat), 0);   // the scrub rocks her shoulders
  };

  // ============================================================== 8  On ticket day, every kid lined up at the gate.
  // shots 20-21: top-down: the kids stream in and settle into one line snaking to the gate / Daniel and Mia walk hand in hand into it
  const HAND8 = [[7.5, -19.6], [2.2, -18.9]], h8 = () => ({ speed: 1.45, t0: wd('lined') - 0.5 });
  SUB[own(8)] = [
    { tag: 'top', mv: 'orbit', L: [0, 0, -29], a: 0, r: 30, pan: 20 },
    { at: 'lined', tag: 'walk', mv: 'truck', path: st => { const q = MV.pathWalk(HAND8, st + subStart(), h8()); return [q.x, 0, q.z]; }, a: -72, e: 5, r: 4.8, off: [0, 1.05, 0], roll: [0, -3] },
  ];
  SHOTS[own(8)] = (u, t) => {
    C.LOOK.morning(P3(0, 0, -28)); sunAt(P3(0, 0, -28)); lifted();
    crowd('line', [[0, 'walk', { dir: PI, wrap: 18, speed: 1.5 }], [wd('lined') - 0.3, 'stand', { at: [0, 1, -45] }]]);
    if (E.tagIs('walk')) {
      const q = MV.pathWalk(HAND8, t, h8()), pa = P3(q.x, 0, q.z);
      const pm = pa.clone().add(IX.right(q.ry).multiplyScalar(0.95));
      IX.run(S, CH, { kind: 'hands', a: 'dan', b: 'mia', pa: [pa.x, 0, pa.z], pb: [pm.x, 0, pm.z], ry: q.ry, at: -1, ph: q.dist / 0.9,
        poseA: { walk: 0, dist: q.dist, face: 'c_worried' }, poseB: { walk: 0, dist: q.dist * 1.15, face: 'c_grin', act: [[0, 'skip', { upper: 'T', w: 0.3 }]] } }, t, wd);
    } else {
      walkPath('doctor', [[-5, -38.6], [-1, -38.6]], t, { speed: 1.3, t0: 0 });
    }
  };

  // ============================================================== 9  A doctor with a gold stethoscope listened to every kid's heart.
  // shots 22-23: the doctor walks down the line, the gold stethoscope glinting, kids leaning away (truck) / he kneels, presses the
  // stethoscope to a boy's chest, shakes his head; the boy walks off
  const DOCW = [[1.45, -36.6], [1.5, -29.2]], dw = () => ({ speed: 1.35, t0: -0.4 });
  const KID = P3(GF.x, 0, GF.z);
  // QA (story clarity): the doctor kneels at the kid's side, not between him and the lens, so the kid's face and the gold disc on
  // his chest read front-on (from behind the kid the check read as a hug)
  const DOCS = P3(GF.x + 0.82, 0, GF.z - 0.42), DOCRY = hd(DOCS, KID);
  SUB[own(9)] = [
    { tag: 'walk', mv: 'truck', path: st => { const q = MV.pathWalk(DOCW, st + subStart(), dw()); return [q.x, 0, q.z]; }, a: 28, e: 6, r: 5.0, off: [0, 1.8, 0], push: 0.22 }, // QA: a push on top of the follow (measured static)
    { at: 'listened', tag: 'kneel', L: [0.2, 1.0, -37.3], a: 212, e: 2, r: 4.0, push: 0.15 }, // QA: side-front, so the gold disc on the kid's chest and his face read
  ];
  SHOTS[own(9)] = (u, t) => {
    C.LOOK.morning(P3(0, 0, -34)); sunAt(P3(0, 0, -34)); lifted();
    if (E.tagIs('walk')) {
      walkPath('doctor', DOCW, t, { ...dw(), face: 'c_happy', lookAt: P3(0, 1.2, -33), lookW: 0.5 });
      crowd('line', [[0, 'stand', { at: [0, 1, -45] }], [0.15, 'look', { at: [1.5, 2, -33], react: 0.3 }]]);
    } else {
      const tk = wd('listened') - 0.35, tr = tk + 0.45, tsh = wd('heart') - 0.4, tl = wd('heart') + 0.0;
      const pl = IX.empty(DOCS, DOCRY), w = clamp(spr(t - tr, 6, 0.6), 0, 1) * (1 - ease(seg(t, tl, tl + 0.3)));
      pl.ik.push(IX.reach('R', { ch: CH.a1kid, at: [0.45, 0.35, -0.75] }, w));
      // the boy first (the reach lands on his real chest), walking off once he is turned away
      if (t < tl) S('a1kid', KID, 0, { t, face: 'c_worried', lookAt: DOCS.clone().add(v3(0, 1.45, 0)), lookW: 0.9 }); // QA: eyes on the doctor, the face stays readable
      else walkPath('a1kid', [[KID.x, KID.z], [KID.x + 1.2, KID.z + 1.5], [KID.x + 3.2, KID.z + 3.5]], t, { speed: 1.4, t0: tl, sad: 1, face: 'c_sad' });
      M_('doctor', DOCS, DOCRY, MV.kneel(t, { t0: tk, bow: 0.25 }), { ix: pl, face: 'c_neutral', headY: t > tsh ? 0.35 * Math.sin((t - tsh) * 16) * clamp(1 - (t - tsh) / 0.6) : 0 });
      if (w > 0.05) C.hold('steth', 'doctor', 'R');
      crowd('line', [[0, 'stand', { at: [0, 1, -45] }]]);
    }
  };

  // ============================================================== 10  Just the heart. Nothing else.
  // shots 24-25: the kid with an arm in a sling holds it out, the doctor pushes it aside and listens only to the chest /
  // Daniel leans out of the line to see, front-on
  const DANL = P3(1.55, 0, -29.6);
  SUB[own(10)] = [
    { tag: 'sling', L: [0.2, 1.0, -37.3], a: 214, e: 2, r: 4.2, push: 0.14, roll: [0, 6] }, // QA: the arm pushed aside, the disc on the chest
    { at: 'nothing', tag: 'dan', L: [1.9, 1.75, -29.8], a: 195, e: 4, r: 3.0, push: 0.14 }, // a push on his worried lean (the pull-out share was over the reference range)
  ];
  SHOTS[own(10)] = (u, t) => {
    C.LOOK.morning(P3(0, 0, -33)); sunAt(P3(0, 0, -33)); lifted();
    crowd('line', [[0, 'stand', { at: [0, 1, -45] }]]);
    if (E.tagIs('sling')) {
      const tp = wd('just') + 0.12;   // the push
      const armOut = t < tp + 0.1 ? clamp((t + 0.2) / 0.25) : 1 - ease(seg(t, tp + 0.05, tp + 0.3));
      const bk = ease(seg(t, tp + 0.05, tp + 0.4)), kp = KID.clone().add(v3(0.12 * bk, 0, 0.28 * bk));
      S('a1sling', kp, 0, { t, point: armOut, face: 'c_sad', faces: [['heart', 'c_worried']], headX: 0.35 * ease(seg(t, tp + 0.2, tp + 0.5)) });
      E.addRot(CH.a1sling.P.Torso, -0.12 * Math.sin(PI * clamp((t - tp) / 0.4)), 0, 0);
      const pl = IX.empty(DOCS, DOCRY);
      const sw = ease(seg(t, tp - 0.2, tp + 0.25));
      pl.ik.push(IX.reach('L', handPos('a1sling', 'R').add(v3(0.25 * sw, -0.15 * sw, 0)), clamp(spr(t - (tp - 0.35), 6, 0.6), 0, 1) * (1 - ease(seg(t, tp + 0.35, tp + 0.6)))));
      pl.ik.push(IX.reach('R', { ch: CH.a1sling, at: [0.45, 0.35, -0.75] }, clamp(spr(t - (tp + 0.1), 6, 0.6), 0, 1)));
      M_('doctor', DOCS, DOCRY, MV.kneel(t, { t0: -1, bow: 0.25 }), { ix: pl, face: 'c_neutral' });
      C.hold('steth', 'doctor', 'R');
    } else {
      const tn = wd('nothing') - 0.1, lean = clamp(spr(t - tn, 5, 0.6), 0, 1.1);
      const q = MV.pathWalk([[DANL.x, DANL.z], [DANL.x + 0.9, DANL.z - 0.25]], t, { speed: 1.6, t0: tn - 0.15 });
      S('dan', P3(q.x, 0, q.z), 0.05, { t, walk: 0, dist: q.dist, face: 'c_worried', faces: [['else', 'c_worried_open', wd('else') + 0.35]], headY: -0.35 * lean, lookAt: P3(0, 1.2, -38), lookW: 0.6 });
      E.addRot(CH.dan.P.Torso, 0.08 * lean, 0, -0.16 * lean);   // the lean out of the line, from the waist
      const hop = Math.floor((t + 0.1) / 0.5);
      M_('mia', P3(1.45, 0, -28.4), 0.2, MV.jump(t, { t0: hop * 0.5 - 0.1, h: 0.22, fwd: 0, dur: 0.36, crouch: 0.08 }), { face: 'c_grin' });
    }
  };

  // ============================================================== 11  At Mia, he listened for a really long time.
  // shots 26-27: the doctor kneels at Mia, the stethoscope to her chest / CU of his face, eyes shut, head tilted, Mia's shoulder in front
  const MIA11 = P3(GF.x, 0, GF.z);
  SUB[own(11)] = [
    { tag: 'kneel', L: [0, 1.35, -37.9], a: 40, e: 12, r: 3.9, push: 0.14 },
    { at: 'really', tag: 'cu', L: [0.05, 1.55, -38.4], a: 22, e: 2, r: 1.85, push: 0.12, roll: [-5, 0], keepNear: true },
  ];
  SHOTS[own(11)] = (u, t) => {
    C.LOOK.morning(MIA11); sunAt(MIA11); lifted();
    const tk = 0.0, w = clamp(spr(t - 0.45, 5, 0.6), 0, 1);
    const gl = E.tagIs('kneel') ? ease(seg(t, 0.25, 0.55)) * (1 - ease(seg(t, wd('listened') + 0.2, wd('listened') + 0.45))) : 0;
    S('mia', MIA11, 0, { t, face: 'c_worried', faces: [['really', 'c_shock']], headX: 0.2 * (1 - gl), headY: -1.1 * gl, calm: true });
    E.addRot(CH.mia.P.Torso, 0, -0.3 * gl, 0);
    const sx = 0.12 * Math.sin(t * 2.3), sy = 0.1 * Math.sin(t * 1.7 + 1);  // the chest piece wanders slowly over her chest
    const pl = IX.empty(DOC, PI); pl.ik.push(IX.reach('R', { ch: CH.mia, at: [0.45 + sx, 0.35 + sy, -0.75] }, w));
    const tilt = ease(seg(t, wd('listened'), wd('really') + 0.6));
    M_('doctor', DOC, PI, MV.kneel(t, { t0: tk - 0.2, bow: 0.2 }), { ix: pl, face: 'c_neutral', faces: [['listened', 'sleep']], headY: 0.0, headX: -0.1 * tilt + 0.06 * Math.sin(t * 3.2) * tilt });
    E.addRot(CH.doctor.P.Head, 0, 0, 0.32 * tilt);   // the head tilts over as he listens (slow, linear: 'a really long time')
    C.hold('steth', 'doctor', 'R');
    crowd('line', [[0, 'stand', { at: [0, 1, -45] }]]);
  };

  // ============================================================== 12  "This one is perfect," he said.
  // shot 28: the doctor stands up fast, points at Mia and talks, then lifts her arm like a champion
  SPK[own(12)] = 'doctor';
  // restaged (life pass): he springs up from the kneel pointing at her and talking; on "perfect" she spins round to face the
  // line (and us), he steps in beside her, grabs her wrist and hoists her arm like a champion. Both faces read.
  const MIA12 = MIA11.clone().add(v3(-0.3, 0, 0)), DS12 = DOC.clone().add(v3(0.25, 0, 0)), DE12 = MIA12.clone().add(v3(-0.8, 0, -0.2)); // he ends on her far side (-X), never between her and the lens
  SUB[own(12)] = [{ tag: 'perfect', L: [-0.4, 1.6, -37.7], a: 26, e: -6, r: 4.4, push: 0.16 }];
  SHOTS[own(12)] = (u, t) => {
    C.LOOK.morning(MIA11); sunAt(MIA11); lifted();
    const tp = wd('perfect'), tt = tp - 0.22, ts = tp - 0.05, up = clamp(spr(t - (tp + 0.3), 5, 0.55), 0, 1.05);
    M_('mia', MIA12, 0, MV.turn(t, { t0: tt, angle: PI, dur: 0.42 }), { face: 'c_worried', faces: [['perfect', 'c_shock'], ['he', 'c_happy']] });
    if (up > 0.01) armTo('mia', 'R', MIA12.clone().add(v3(-0.28, 3.4, 0.1)), up);
    // the doctor: up from the kneel on "This", pointing while he talks; on "perfect" he steps beside her and lifts her arm
    const q = MV.pathWalk([[DS12.x, DS12.z], [DE12.x, DE12.z]], t, { speed: 1.9, t0: ts });
    const dp = P3(q.x, 0, q.z), dry = PI + 0.15 * (1 - ease(seg(t, ts, ts + 0.5))), pl = IX.empty(dp, dry);
    if (up > 0.01) pl.ik.push(IX.reach('L', handPos('mia', 'R').add(v3(0.0, -0.05, 0)), up));
    const pt = clamp(spr(t - 0.25, 7, 0.5), 0, 1.1) * (1 - ease(seg(t, tp - 0.1, tp + 0.2)));
    if (t < ts) M_('doctor', dp, dry, MV.kneel(t, { t0: -2, t1: 0.0, bow: 0.2 }), { ix: pl, point: pt, face: 'c_happy', faces: [['perfect', 'c_grin']], say: { mode: 'flap', gesture: false } });
    else S('doctor', dp, dry, { t, walk: 0, dist: q.dist, ix: pl, face: 'c_grin', say: { mode: 'flap', gesture: false }, lookAt: head('mia'), lookW: 0.4 });
    // (no line crowd here: its front kid stood between the lens and Mia's turn)
  };

  // ============================================================== 13  The whole town cheered.
  // shot 29: wide, high: the square erupts, arms pumping; Mia in front with the ticket up; crane up off the square
  SUB[own(13)] = [{ tag: 'cheer', mv: 'crane', L: [0, 1.2, -31], a: 20, e: 18, r: 5.5 }]; // from the poor side: the crane rises away from the wall (from a 160 it ran into the wall face)
  SHOTS[own(13)] = (u, t) => {
    C.LOOK.morning(P3(0, 0, -28)); sunAt(P3(0, 0, -28)); lifted();
    crowd('cheer', [[0, 'cheer', { at: [0, 2, -33] }]]);
    M_('mia', P3(0.2, 0, -32.2), 0.1, MV.cheer(t, { t0: 0, ph: 0.2, jump: 0.8 }), { face: 'c_grin' });
    C.hold('ticket', 'mia', 'R', { flip: true });
    S('doctor', P3(-1.2, 0, -33.0), 0.6, { t, clap: 1, face: 'c_happy' });
  };

  // ============================================================== 14  On top of the wall, a rich girl was watching, wrapped in a blanket.
  // shots 30-32: snap tilt-up from the cheering crowd to a tiny figure on the wall top / low telephoto: the pale girl turns her
  // head down toward the square, her mom tucks the blanket / MCU: she pulls the blanket tighter, shivering
  const RM = GIRL.clone().add(v3(0.95, -0.45, -0.55));
  SUB[own(14)] = [
    { tag: 'tilt', mv: 'reveal', L: [0, 4, -30], L1: [2, 30, -42.2], a: -8, e: 9, r: 18, push: 0.25, ez: 'snap' },
    { at: 'a', tag: 'girl', L: [2.2, 29.3, -42.3], a: 12, e: -17, r: 6.8, fov: 40, push: 0.15, roll: [0, 4] }, // QA: from below, the wall face under her, so 'on top of the wall' reads
    { at: 'wrapped', tag: 'mcu', L: [2, 29.85, -42.2], a: 8, e: -6, r: 2.6, push: 0.16 },
  ];
  const paleOn = (t, o = {}) => { paleFace(); return S('pale', GIRL, PI + (o.ry || 0), { t, face: 'c_sad', calm: true, ...o }); };
  SHOTS[own(14)] = (u, t) => {
    C.LOOK.cold(GIRL);
    if (E.tagIs('tilt')) {
      C.LOOK.morning(P3(0, 0, -30)); sunAt(P3(0, 14, -34)); lifted();
      crowd('cheer', [[0, 'cheer', { at: [0, 2, -33] }]]);
      paleOn(t);
    } else if (E.tagIs('girl')) {
      const dn = ease(seg(t, wd('watching') - 0.5, wd('watching') + 0.1));
      paleOn(t, { headX: 0.2 * dn, ry: 0.45 * (1 - dn) });
      // her mom hurries in along the walkway and tucks the blanket round her shoulders (hands on the blanket, below the faces)
      const q = MV.pathWalk([[RM.x + 1.9, RM.z + 0.15], [RM.x, RM.z]], t, { speed: 1.5, t0: wd('a') - 0.35 }), rp = P3(q.x, RM.y, q.z);
      const tw = clamp(spr(t - (wd('watching') - 0.25), 4, 0.6), 0, 1), pl = IX.empty(rp, q.moving > 0.5 ? q.ry : hd(rp, GIRL));
      pl.ik.push(IX.reach('L', { ch: CH.pale, at: [-0.95, 0.55 + 0.08 * Math.sin(t * 6), -0.2] }, tw));
      pl.ik.push(IX.reach('R', { ch: CH.pale, at: [-0.6 + 0.15 * Math.sin(t * 6 + 2), 0.15, -0.55] }, tw * 0.9));
      S('richmom', pl.pos, pl.ry, { t, ix: pl, walk: 0, dist: q.dist, face: 'c_worried', lookAt: head('pale'), lookW: 0.8 });
    } else {
      const sh = Math.sin(t * 44) * 0.035;
      paleOn(t, { headX: 0.12, ry: sh, hold: 0.55 + 0.15 * clamp(spr(t - wd('wrapped'), 5, 0.6), 0, 1) });
    }
  };

  // ============================================================== 15  Her face was white as paper.
  // shot 33: CU of the paper-white face, front-on, dark rings; a small cough jerks her shoulders; a blink on "paper"
  SUB[own(15)] = [{ tag: 'cu', L: [2, 30.1, -42.2], a: 4, e: -4, r: 1.7, push: 0.2, keepNear: true }];
  SHOTS[own(15)] = (u, t) => {
    C.LOOK.cold(GIRL);
    const tc = wd('white') - 0.05, cg = x => Math.max(0, Math.sin(clamp(x / 0.22) * PI)) * (x > 0 ? 1 : 0), c = Math.max(cg(t - tc), 0.7 * cg(t - tc - 0.28));
    const dn = ease(seg(t, wd('paper') - 0.1, wd('paper') + 0.3));
    paleOn(t, { headX: 0.08 + 0.32 * c + 0.18 * dn, headY: -0.3 * dn, ry: 0.03 * Math.sin(t * 31), hold: 0.6 + 0.25 * c, faces: [['white', 'c_sad_open', wd('white') + 0.3], ['paper', 'c_sad', null, { x: true }]] });
    E.addRot(CH.pale.P.Torso, 0.12 * c, 0, 0);
  };

  // ============================================================== 16  And she pointed right at Mia.
  // shots 34-35: low angle: she raises her arm and points down / BIG dolly from the wall top down her arm-line onto Mia;
  // the crowd turns to look up, Mia alone freezes
  const MIA16 = P3(0.6, 0, -31.2);
  SUB[own(16)] = [
    { tag: 'point', P: [GIRL.x - 2.4, GIRL.y + 1.2, GIRL.z + 2.1], L: [GIRL.x - 0.25, GIRL.y + 1.3, GIRL.z + 0.45], push: 0.18, roll: [0, -3] },
    { at: 'at', tag: 'dolly', mv: 'dolly', L: [0.6, 1.5, -31.2], a: 176, e: 36, r: 10, push: 0.9 },
  ];
  SHOTS[own(16)] = (u, t) => {
    if (E.tagIs('point')) {
      C.LOOK.cold(GIRL);
      paleFace(); S('pale', GIRL, PI, { t, face: 'c_sad', faces: [['pointed', 'blank']], calm: true });
      // aimed at Mia but flattened (the true line hangs straight down and reads as no point); a small jab on "right" and "Mia"
      const jab = 0.25 * (Math.exp(-6 * Math.max(0, t - wd('right'))) * (t > wd('right') ? 1 : 0) + Math.exp(-6 * Math.max(0, t - wd('mia'))) * (t > wd('mia') ? 1 : 0));
      armTo('pale', 'R', P3(GIRL.x + 1.6, GIRL.y - 0.2 - jab, GIRL.z + 2.4), // across the frame, down (the lens is off her right)
        clamp(spr(t - (wd('pointed') - 0.12), 7, 0.5), 0, 1.1));
      E.addRot(CH.pale.P.Torso, 0.08 * ease(seg(t, wd('pointed') - 0.1, wd('pointed') + 0.2)), 0, 0); // she leans over the rail into it
    } else {
      C.LOOK.morning(MIA16); sunAt(MIA16); lifted();
      crowd('cheer', [[0, 'cheer', { at: [0, 2, -33] }], [wd('at') + 0.2, 'look', { at: [2, 28, -42], react: 0.35 }]]);
      const tf = wd('mia') - 0.05;
      S('mia', MIA16, 0, { t, face: 'c_happy', faces: [['mia', 'c_worried']], headX: t > tf ? -0.3 * clamp((t - tf) / 0.1) : 0, armsUp: t < tf ? 0.7 : 0.7 * (1 - ease(seg(t, tf, tf + 0.25))) });
    }
  };

  // ============================================================== 17  "I thought nobody over there gets sick," I said.
  // shots 36-37: Daniel points up at the wall and talks to Mom (front-on) / two-shot: Mom grabs his pointing arm and pulls it down
  SPK[own(17)] = 'dan';
  const DAN17 = FAM.clone(), MOM17 = FAM.clone().add(v3(-1.1, 0, -0.6));
  SUB[own(17)] = [
    { tag: 'point', L: [FAM.x - 0.2, 1.9, FAM.z], a: 10, e: 4, r: 3.4, push: 0.15 },
    { at: 'i#1', tag: 'grab', L: [FAM.x - 0.6, 1.9, FAM.z], a: 12, e: 6, r: 4.0, push: 0.14, roll: [0, 4] },
  ];
  SHOTS[own(17)] = (u, t) => {
    C.LOOK.morning(FAM); sunAt(FAM); lifted();
    crowd('cheer', [[0, 'stand', { at: [0, 2, -33] }]]);
    const tg = wd('i', 1) + 0.05, aim = GIRL.clone().add(v3(0, 1.4, 0));
    const pw = clamp(spr(t - 0.15, 7, 0.5), 0, 1.1), jab = t < tg ? 0.35 * Math.max(0, Math.sin(t * 2 * PI * 2.2)) : 0;
    // Dan points up (talking, the arm jabbing at 2.2 Hz); on "I" Mom steps in, takes his wrist and pulls the arm down; his head turns to her
    const down = ease(seg(t, tg + 0.1, tg + 0.45)), take = ease(seg(t, tg - 0.12, tg + 0.12));
    const dlook = MOM17.clone().add(v3(0, 1.9, 0));
    const toMom = t > tg ? 0.5 * take : 0.6 * ease(seg(t, wd('over') - 0.1, wd('over') + 0.05)) * (1 - ease(seg(t, wd('sick') - 0.1, wd('sick') + 0.05)));
    S('dan', DAN17, PI - 0.35 - 0.2 * take, { t, face: t < tg ? 'c_worried_open' : 'c_worried', say: t < tg ? { mode: 'flap', gesture: false } : null,
      lookAt: toMom > 0.01 ? dlook : null, lookW: toMom });
    E.addRot(CH.dan.P.Torso, -0.07 * jab / 0.35, 0.05 * jab / 0.35, 0);
    const low = DAN17.clone().add(v3(-0.5, 1.0, 0.45));
    armTo('dan', 'R', aim.clone().lerp(low, down), pw); E.addRot(CH.dan.P.ArmR, 0.9 * jab, 0, 0);   // the jab: a 0.3 rad pump
    const mp = MOM17.clone().add(v3(0.35 * take, 0, 0.1 * take)), mry = hd(mp, DAN17), pl = IX.empty(mp, mry);
    if (take > 0.01) pl.ik.push(IX.reach('R', handPos('dan', 'R'), take));
    S('mom', mp, mry, { t, ix: pl, face: 'c_worried', lookAt: t > tg ? DAN17.clone().add(v3(0, 1.8, 0)) : aim, lookW: 0.6 });
  };

  // ============================================================== 18  "She's just cold, honey," Mom said.
  // shots 38-39: Mom talks with a tight smile while steering Mia away by the shoulders (walking toward us) / from behind the pale
  // girl on the wall top, down to the square: the three walk away, Daniel looks back up
  SPK[own(18)] = 'mom';
  const OFF = [[FAM.x - 0.4, FAM.z], [FAM.x + 4.6, FAM.z + 8]], of = () => ({ speed: 1.35, t0: 0.05 });
  const famWalk = (t, lookBack) => {
    const q = MV.pathWalk(OFF, t, of()), p = P3(q.x, 0, q.z), back = IX.fwd(q.ry).multiplyScalar(-0.22), side = IX.right(q.ry).multiplyScalar(0.8);
    walkPath('mia', OFF, t, { ...of(), face: 'c_worried', lookAt: lookBack ? null : GIRL.clone().add(v3(0, 1.4, 0)), lookW: 0.35 });
    const mp = p.clone().add(back).add(side), pl = IX.empty(mp, q.ry);
    pl.ik.push(IX.reach('L', { ch: CH.mia, at: [0.55, 0.7, 0.45] }, 1)); // a hand on her back, behind the near shoulder
    S('mom', mp, q.ry, { t, walk: 0, dist: q.dist * 0.82, ix: pl, face: 'c_happy', say: { mode: 'flap', gesture: false }, lookAt: head('mia'), lookW: 0.35 });
    const dq = MV.pathWalk(OFF.map(([x, z]) => [x + 1.1, z - 0.9]), t, of());
    S('dan', P3(dq.x, 0, dq.z), dq.ry, { t, walk: 0, dist: dq.dist, face: 'c_sus', lookAt: lookBack ? GIRL.clone().add(v3(0, 1.4, 0)) : null, lookW: 1 });
    return q;
  };
  SUB[own(18)] = [
    { tag: 'steer', L: [FAM.x - 0.2, 1.9, FAM.z + 1.6], a: 6, e: 4, r: 3.9, push: 0.14 },
    { at: 'mom', tag: 'ots', P: [GIRL.x + 3.0, GIRL.y + 3.0, GIRL.z + 1.8], L: [FAM.x - 0.2, 0.6, FAM.z + 2.4], fov: 32, push: 0.12 }, // her POV off the wall top
  ];
  SHOTS[own(18)] = (u, t) => {
    C.LOOK.morning(FAM); sunAt(FAM); lifted();
    crowd('cheer', [[0, 'cheer', { at: [0, 2, -33] }]]);
    famWalk(t, E.tagIs('ots'));
    if (E.tagIs('ots')) { paleFace(); S('pale', GIRL, hd(GIRL, FAM), { t, face: 'blank', calm: true, headX: 0.45 }); }
  };

  // ============================================================== 19  That night, Mia packed one little bag.
  // shots 40-41: the poor-side home at night under the black wall, a window light flicks on as Mom walks home / the bedroom corner:
  // Mia stuffs her teddy into one little bag, Daniel sits on the floor watching
  const HOMEW = [[1.6, -7.2], [3.4, -10.0]], hw = () => ({ speed: 1.3, t0: -0.2 });
  const MIA19 = P3(C.A.cot.x + 1.25, 0, C.A.cot.z + 0.3);
  SUB[own(19)] = [
    { tag: 'night', L: [4, 3.2, -10], P: [-2.5, 1.6, -2], fov: 55, push: 0.12, roll: [-5, 0],
      lights: { windows: { base: 0, stagger: 0.35, keys: [['night', 1, { flick: 0.25 }]] } } },
    { at: 'mia', tag: 'pack', L: [C.A.cot.x + 1.5, 1.2, C.A.cot.z + 0.1], a: -30, e: 10, r: 2.8, push: 0.15, cut: ['kitchen.front', 'kitchen.ceiling', 'kitchen.left'] },
  ];
  SHOTS[own(19)] = (u, t) => {
    if (E.tagIs('night')) {
      C.LOOK.night(P3(4, 0, -8));
      walkPath('mom', HOMEW, t, { ...hw(), face: 'c_sad', sad: 1 });
    } else {
      C.LOOK.home(MIA19);
      const cyc = (t * 1.6) % 1, inBag = Math.sin(cyc * PI);
      const bag = () => { const c = CH.mia; c.g.updateMatrixWorld(true); return c.P.Torso.localToWorld(v3(-1.1, -0.7, -0.6)); };
      const RY = PI - 0.35, pl = IX.empty(MIA19, RY);
      S('mia', MIA19, RY, { t, face: 'c_happy' });
      const hand = bag().lerp(P3(C.A.cot.x + 0.35, 1.0, C.A.cot.z + 0.1), 1 - inBag);
      pl.ik.push(IX.reach('R', hand, 1)); pl.ik.push(IX.reach('L', hand.clone().add(v3(0.0, 0.05, 0.25)), 0.6));
      S('mia', MIA19, RY, { t, ix: pl, face: 'c_happy', headX: 0.15 });
      teddy.visible = true; teddy.position.copy(handPos('mia', 'R')).add(v3(0, -0.05, 0)); teddy.rotation.set(0.3, t * 2, 0);
      S('dan', MIA19.clone().add(v3(1.3, 0, -0.7)), hd(MIA19.clone().add(v3(1.3, 0, -0.7)), MIA19), { t, sit: 1, face: 'c_sad', lookAt: head('mia'), lookW: 0.8 });
    }
  };
}

// sound cues (absolute seconds), each with its source on screen
export function events(E, C) {
  const T = E.TIMING.timing, at = (i, w, n = 0) => { const W = T[i].words.filter(o => o.w.toLowerCase().replace(/[^a-z']/g, '') === w); return W[n] ? W[n].s : T[i].start; };
  return [
    { t: at(0, 'in') - 0.1, id: 'step', s: 'grass' }, { t: at(0, 'in') + 0.45, id: 'step', s: 'grass' }, { t: at(0, 'this') + 0.35, id: 'step', s: 'grass' },
    { t: at(0, 'poor') - 0.05, id: 'splash', g: 0.5 },                            // the kids' feet in the puddle
    { t: at(1, 'one') - 0.05, id: 'cheer', g: 0.8 },                              // the crowd behind the winner
    { t: at(1, 'live') - 0.2, id: 'gate', g: 0.8 },                               // the gate doors opening
    { t: at(2, 'this'), id: 'cheer', g: 0.6 },
    { t: at(3, 'really') + 0.6, id: 'boom', g: 0.6 },                             // the gate doors shutting
    { t: at(6, 'not') + 0.05, id: 'creak', g: 0.6 },                              // the mailbox flap
    { t: at(13, 'the') - 0.05, id: 'cheer', g: 1.0 },                             // the whole square
    { t: at(16, 'at') - 0.1, id: 'murmur', dur: 1.4, g: 0.7 },                    // the crowd turning to look up
    { t: at(19, 'that') + 0.1, id: 'amb', kind: 'night', dur: 1.2, g: 0.6 },
  ];
}
