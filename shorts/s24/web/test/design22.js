// s22 DESIGN PROOF (docs/STAGING.md "3. Design proof"): builds the design block-in (m22/town22.js: the town square + THE STONE,
// Main Street + the family / friend houses, the BEDROOM interior with the boards, the Long Man BLOCK-OUT) with the setup STUB set
// hidden, and replaces lines 0..N with fixed test lenses. Run:
//   TEST=design22 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7 FRAC=0.5 node src/render.js stills 540 960
//   (a) 0  THE BEDROOM at night: Daniel + Mia strapped on their boards either side of the window (luma >= 60)
//   (b) 1  MAIN STREET at night: the Long Man (29 m) leaning down, his right hand's fingers at the family's upstairs window
//   (c) 2  THE STONE by day: the carving + the crooked white painted DOWN (with the drip)
//   (d) 3  THE FLIGHT at night: Mia caged in the fingers, Daniel hanging from her ankle, the rooftops + the moonlit stone far below
//       4  the bedroom wide (Mom + Dad on the side wall, the dog's tiny board)     5  Daniel + Mia lying flat UNDER the sill (17)
//       6  the eyeless head filling the window, from the floor (18)              7  the scraped stone before sunrise (31)
// Every measurement prints 'D22 <line> ...' (console.warn).
import { town22, LAYOUT22 } from '../story/m22/town22.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  // hide the setup STUB set (stub_* meshes + the place()d stub props near the origin)
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  let T22; try { T22 = town22(E); } catch (e) { console.warn('D22 BUILD ERR', String(e.stack).replace(/\n/g, ' | ').slice(0, 900)); throw e; }
  const LM = T22.LM, tn = SET.tn, bd = SET.bd, LOG = {};
  // the NIGHT BEDROOM look (design: the sets part moves it into sets.js LOOKS as 'fbed'): a cool moon key from the lens side (the
  // faces lit), a low blue fill, the window shaft (town22 moonS spot) + a soft room fill; no image fill
  E.LOOKS.fflight22 = { ...E.LOOKS.fnight, exp: 1.2, sun: [E.LOOKS.fnight.sun[0], 2.4, E.LOOKS.fnight.sun[2]] };
  E.LOOKS.fbed22 = { ...E.LOOKS.fnight, indoor: true, exp: 1.25, hemi: [0x8ea4d8, 0x2c2e3c, 0.85], sun: [0xa8bcf0, 1.9, v3(0.3, 0.7, 0.65).normalize()], fog: [0x101826, 30, 120], sat: 0.95, con: 1.02, bri: 1.0 };
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('D22', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  once('sizes', T22.sizes);
  once('awning', T22.awning ? [f3(T22.awning.min), f3(T22.awning.max)] : 'none', 'famWin', SET.MAP.FamWin22 ? f3(SET.MAP.FamWin22) : 'none');
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const strapPair = (t) => { const a = SET.strapOn22('dan', T22.boards.dan, t, { face: 'closed', pillow: T22.MAT.pillowB }), b = SET.strapOn22('mia', T22.boards.mia, t + 0.7, { face: 'closed', pillow: T22.MAT.pillowY }); return [a, b]; };
  const strapAll = (t) => { const r = strapPair(t); r.push(SET.strapOn22('mom', T22.boards.mom, t + 0.3, { face: 'closed' }), SET.strapOn22('dad', T22.boards.dad, t + 1.1, { face: 'closed' })); return r; };

  // (b) the window reach: the Long Man in Main Street facing WEST (ry PI/2), knees bent, leaning down to the family window
  const reachPose = (t) => { const W = SET.MAP.FamWin22 || tn(-12.4, 4.0, 63.6);
    { const bs = T22.family && T22.family.getObjectByName('BedSash'); if (bs) bs.visible = false; }   // the window OPEN (sash out of the opening; the build needs the sash slid up behind the wall, ASSETS 1.6)
    const base = { p: tn(-2.0, 0.02, 64.0), ry: PI / 2, drop: -2.6, hip: 0.55, spine: 0.4, neck: 0.1, head: [0.5, -0.15], legs: { L: tn(-3.4, 0.02, 62.6), R: tn(0.4, 0.02, 65.8) } };
    LM.pose(base); const sh = LM.N.ShoulderR.getWorldPosition(v3());
    const wrist = W.clone().add(v3(4.4, 0.3, 0.58));
    const OB = T22.famWinBox, oy0 = OB ? OB.min.y : W.y - 0.37, oy1 = OB ? OB.max.y : W.y + 0.37, oz0 = OB ? OB.min.z : W.z - 0.6, oz1 = OB ? OB.max.z : W.z + 0.6, wx = OB ? OB.max.x : W.x;
    const tgt = v3(wx - 0.55, (oy0 + oy1) / 2, (oz0 + oz1) / 2);   // index + middle tips 0.55 m inside, centred in the opening
    const armPose = () => LM.pose({ ...base, arms: { R: { at: wrist, pole: v3(0.5, 1, 0.8), hand: { f: v3(-1, 0, 0), n: v3(0, -1, 0) }, curl: [0.06, 0.1, 0.12], fingerK: [1, 1, 14, 12], spread: 0 },
              L: { at: LM.N.ShoulderL.getWorldPosition(v3()).add(v3(-1.2, -12.6, -2.2)), pole: v3(0.3, 0, -1), curl: 0.5 } } });
    for (let it = 0; it < 3; it++) { armPose(); const tp = LM.tips('R'); const mid = tp[0].clone().add(tp[1]).multiplyScalar(0.5); wrist.add(tgt.clone().sub(mid)); }
    armPose();
    // measured: every finger sample that is past the wall plane must sit inside the opening with its half thickness
    { let worst = 9, wk = ''; const sam = [];
      [...LM.N.FR.map((fg, k) => ['F' + (k + 1), fg]), ['T', { a: LM.N.ThumbR.a, b: LM.N.ThumbR.b, c: LM.N.ThumbR.b }]].forEach(([nm, fg]) => { for (const sg of [fg.a, fg.b, fg.c]) { const gm = sg.children[0].geometry; if (!gm.boundingBox) gm.computeBoundingBox(); const th = (gm.boundingBox.max.x - gm.boundingBox.min.x) / 2;
        for (let j = 0; j <= 6; j++) { const p = sg.localToWorld(v3(0, -sg.userData.len * j / 6, 0)); if (p.x > wx + th) continue;
          const m = Math.min(p.y - th - oy0, oy1 - (p.y + th), p.z - th - oz0, oz1 - (p.z + th)); if (m < worst) { worst = m; wk = nm + ' ' + sg.name + ' j' + j + ' ' + f3(p); } } } });
      once('reachClear', 'min margin inside the opening (m)', +worst.toFixed(3), wk, 'opening y', +oy0.toFixed(2), +oy1.toFixed(2), 'z', +oz0.toFixed(2), +oz1.toFixed(2)); }
    if (T22.famWinBox) once('reachWin', 'sashBox', [f3(T22.famWinBox.min), f3(T22.famWinBox.max)], 'familyBox', (() => { const b = new THREE.Box3().setFromObject(T22.family); return [f3(b.min), f3(b.max)]; })());
    once('reach', 'shoulderR', f3(sh), 'dist', +sh.distanceTo(wrist).toFixed(2), 'hand', f3(LM.hand('R')), 'want', f3(wrist), 'tips', LM.tips('R').map(f3), 'win', f3(W), 'LMbox', [f3(LM.box().min), f3(LM.box().max)]); };
  // line 1 / hook scale: the Long Man upright, mid-stride down Main Street (facing north, -z)
  const walkPose = (t) => { LM.pose({ p: tn(1.5, 0.02, 100), ry: 0.12, hip: 0.08, spine: 0.06, head: [0.15, 0.25], legs: { L: tn(0.2, 0.02, 95.5), R: tn(2.8, 0.02, 104.5) },
      arms: { L: { at: tn(-2.6, 8.6, 103.0), pole: v3(0, 0, 1), curl: 0.6 }, R: { at: tn(6.0, 8.9, 97.0), pole: v3(0, 0, 1), curl: 0.6 } } });
    once('walk', 'autoDrop', +(LM.autoDrop || 0).toFixed(2), 'LMbox', [f3(LM.box().min), f3(LM.box().max)]); };

  // (d) the flight: the Long Man in the street south of the square, his right arm raised over the rooftops; Mia caged in the
  // fingers (palm behind her back, the fingers round her front), Daniel hanging from her ankle with both hands
  const flightPose = (t) => { const p0 = tn(-12, 0.02, 15), ry = -0.86;   // facing the kids (east-north-east); the LEFT hand holds (thumb on top)
    const base = { p: p0, ry, hip: 0.12, spine: 0.1, head: [0.3, 0.25], legs: { L: tn(-13.5, 0.02, 12.5), R: tn(-10.5, 0.02, 18) } };
    LM.pose(base); const sh = LM.N.ShoulderL.getWorldPosition(v3());
    const goal = tn(-2.2, 30.5, 6.5), dir = goal.clone().sub(sh).normalize(), W = sh.clone().addScaledVector(dir, Math.min(16.9, goal.distanceTo(sh)));
    const f = v3(dir.x, 0, dir.z).normalize(), n = v3(-f.z, 0, f.x);      // fingers along the forearm's heading, the palm facing south (the lens side)
    LM.pose({ ...base, arms: { L: { at: W, pole: v3(0, -1, -0.4), hand: { f, n }, curl: [1.45, 1.62, 1.45], fingerK: [1, 1, 0.1, 0.16], spread: 0.0, thumb: 1.0 /* index + middle loop round her hips; ring + little held out almost straight, clear of her */ }, R: { at: LM.N.ShoulderR.getWorldPosition(v3()).add(v3(1, -16, 2)), pole: v3(0, 0, -1), curl: 0.6 } } });
    const Wr = LM.hand('L');
    const ring = v3(); let nr = 0; LM.N.FL.slice(0, 2).forEach(fg => [fg.a, fg.b, fg.c].forEach(sg => { ring.add(sg.children[0].getWorldPosition(v3())); nr++; })); ring.multiplyScalar(1 / nr);
    const pc = Wr.clone().addScaledVector(f, 0.75), out = ring.clone().sub(pc).setY(0).normalize();
    const C = ring.clone().add(v3(0, 0.24, 0)).addScaledVector(out, 0.025);   // measured: the index finger rests 0-2 cm off her torso (a hold, no sink)   // measured: the centre of the finger ring = her hips; torso centre 0.24 above   // Mia's torso centre: the loop round her hips, chest + head above it, legs free below
        E.S('mia', v3(0, 0, 0), Math.atan2(-n.x, -n.z),   // her back on the palm, facing +n (rotY 0 faces -Z)
      { t, face: 'scared', calm: true });
    SET.aim('mia', 'LegL', 0.12, 0, -0.05); SET.aim('mia', 'LegR', -0.1, 0, 0.05); SET.aim('mia', 'ArmL', PI - 0.15, 0, 0.2); SET.aim('mia', 'ArmR', PI - 0.15, 0, -0.2);   // arms straight up, clear of the loop
    CH.mia.g.updateMatrixWorld(true); const tc = CH.mia.P.Torso.getWorldPosition(v3()); CH.mia.g.position.add(C.clone().sub(tc)); CH.mia.g.updateMatrixWorld(true);
    if (SET.qaState22) SET.qaState22('mia', 'air');
    // Mia's left ankle (the low point of LegL) -> Daniel's two hands
    const lb = new THREE.Box3().setFromObject(CH.mia.P.LegL), ank = v3((lb.min.x + lb.max.x) / 2, lb.min.y + 0.12, (lb.min.z + lb.max.z) / 2);
    E.S('dan', v3(0, 0, 0), Math.atan2(-n.x, -n.z) + 0.35, { t: t + 0.4, face: 'scared', calm: true });
    SET.aim('dan', 'ArmL', PI - 0.08, 0, 0.12); SET.aim('dan', 'ArmR', PI - 0.08, 0, -0.12); SET.aim('dan', 'LegL', 0.25, 0, -0.05); SET.aim('dan', 'LegR', -0.15, 0, 0.05);
    CH.dan.g.updateMatrixWorld(true); const hm = SET.hand('dan', 'ArmL').add(SET.hand('dan', 'ArmR')).multiplyScalar(0.5); CH.dan.g.position.add(ank.clone().sub(hm).add(v3(0, -0.04, 0))); CH.dan.g.updateMatrixWorld(true);
    if (SET.qaState22) SET.qaState22('dan', 'air');
    // finger-to-Mia clearance (the cage must not cut her): min distance from each finger segment centre to her torso centre
    let md = 9; LM.N.FL.forEach(fg => { for (const s of [fg.a, fg.b, fg.c]) { const m = s.children[0]; md = Math.min(md, m.getWorldPosition(v3()).distanceTo(C)); } });
    const obbD = (p, B) => { const d = p.clone().sub(B.c); let q = 0; for (let k = 0; k < 3; k++) { const x = Math.abs(d.dot(B.ax[k])) - B.h[k]; if (x > 0) q += x * x; } return Math.sqrt(q); };
    let clr = 9, who = '';
    for (const id of ['mia', 'dan']) for (const part of ['Torso', 'ArmL', 'ArmR', 'LegL', 'LegR']) { let B; try { B = SET.partBox(id, part); } catch (e) { continue; }
      [...LM.N.FL, { a: LM.N.ThumbL.a, b: LM.N.ThumbL.b, c: LM.N.ThumbL.b }].forEach((fg, k) => { for (const sg of [fg.a, fg.b, fg.c]) { const len = sg.userData.len, gm = sg.children[0].geometry; if (!gm.boundingBox) gm.computeBoundingBox(); const th = (gm.boundingBox.max.x - gm.boundingBox.min.x) / 2;
        for (let j = 0; j <= 6; j++) { const p = sg.localToWorld(v3(0, -len * j / 6, 0)); const dd = obbD(p, B) - th; if (dd < clr) { clr = dd; who = id + '.' + part + ' F' + (k + 1) + ' seg' + sg.name + ' j' + j + ' p' + f3(p) + ' boxC' + f3(B.c); } } } }); }
    once('fingerClear', 'min (m, finger surface to body box)', +clr.toFixed(3), who);
    once('flight', 'wrist', f3(Wr), 'mia', f3(C), 'ankle', f3(ank), 'finger-torso min', +md.toFixed(2), 'stone', f3(SET.MAP.Stone22)); return C; };

  const views = {
    // (a) bedroom at night: the lens 2.3 m into the room at a kid's eye height, both boards + the window + sill in frame
    0: { look: 'fbed22', wide: 12, P: () => bd(-0.08, 1.62, 2.75), L: () => bd(-0.08, 1.38, -2.8), run(t) { const r = strapPair(t); LM.root.visible = false; once('strap0', r); } },
    // (b) Main Street at night, low lens south of the family house looking up the Long Man
    1: { look: 'fnight', wide: 70, P: () => tn(6.0, 1.6, 77.5), L: () => tn(-8, 11.5, 63), run(t) { reachPose(t); } },
    // (c) the stone by day
    2: { look: 'fday', wide: 30, P: () => tn(1.6, 2.1, 1.4), L: () => tn(0, 2.75, -6), run(t) { LM.root.visible = false; SET.stone22({ paint: 1, glow: 0 }); } },
    // (d) the flight over the rooftops
    3: { look: 'fflight22', wide: 60, P: () => { const C = SET.MAP.Fl22 || tn(0, 30, 20); return C.clone().add(v3(2.4, 2.4, 5.0)); }, L: () => { const C = SET.MAP.Fl22 || tn(0, 30, 20); return C.clone().add(v3(-1.2, -6.0, -6.0)); }, run(t) { SET.MAP.Fl22 = flightPose(t); SET.stone22({ paint: 1, glow: 1 }); } },
    4: { look: 'fbed22', wide: 12, P: () => bd(3.3, 1.8, 2.6), L: () => bd(-1.3, 1.3, -1.3), run(t) { const r = strapAll(t); LM.root.visible = false; once('strap4', r); } },
    5: { look: 'fbed22', wide: 12, P: () => bd(-1.7, 2.45, 0.7), L: () => bd(0.35, 0.3, -1.35), run(t) { LM.root.visible = false;
        for (const id of ['dan', 'mia']) { const B = T22.boards[id]; B.userData.straps.forEach(s => s.visible = false); }
        SET.lieFlat('mia', bd(0.0, 0, -1.85), v3(1, 0, 0), 0.0, t, { face: 'normal' }); SET.lieFlat('dan', bd(0.05, 0, -0.42), v3(1, 0, 0), 0.0, t + 0.5, { face: 'worried' });
        { const zb = id => { const b = new THREE.Box3().setFromObject(CH[id].g); return [f3(b.min.clone().sub(bd(0, 0, 0))), f3(b.max.clone().sub(bd(0, 0, 0)))]; }; once('lieBox', 'mia', zb('mia'), 'dan', zb('dan')); }
        SET.strapOn22('mom', T22.boards.mom, t + 0.3, { face: 'closed' }); SET.strapOn22('dad', T22.boards.dad, t + 1.1, { face: 'closed' });
        once('lie', 'danFootY', +(SET.footY('dan') - bd(0, 0, 0).y).toFixed(3), 'miaFootY', +(SET.footY('mia') - bd(0, 0, 0).y).toFixed(3)); } },
    // the head in the window from the floor (line 18): the Long Man outside the bedroom's back wall, bent, his head at the glass
    6: { look: 'fbed22', wide: 30, fov: 58, P: () => bd(0.0, 0.8, 1.25), L: () => bd(0, 2.0, -2.8), run(t) {
        const r = LM.poseHeadAt({ p: bd(0.3, -3.9, -16), ry: PI, drop: -2, hip: 1.05, spine: 0.6, neck: 0.25, head: [0.15, 0.0] }, bd(0.0, 2.1, -5.0), { L: v3(-2.0, 0, -1.5), R: v3(2.2, 0, 1.0) });
        const hb = new THREE.Box3().setFromObject(LM.N.Head); once('head6r', r.err.toFixed(3), 'drop', r.drop.toFixed(2), 'root', f3(r.p)); once('head6', 'room-local head z', +(hb.min.z - bd(0, 0, 0).z).toFixed(2), '..', +(hb.max.z - bd(0, 0, 0).z).toFixed(2), 'y', +hb.min.y.toFixed(2), '..', +hb.max.y.toFixed(2), '(wall back face z -2.92, glass -2.9)');
        SET.lieFlat('mia', bd(0.0, 0, -1.85), v3(1, 0, 0), 0.0, t, { face: 'scared' }); SET.lieFlat('dan', bd(0.05, 0, -0.42), v3(1, 0, 0), 0.0, t + 0.5, { face: 'scared' });
        for (const id of ['dan', 'mia']) T22.boards[id].userData.straps.forEach(s => s.visible = false); } },
    8: { look: 'fnight', wide: 70, P: () => tn(-4.2, 1.6, 128), L: () => tn(0.5, 14.5, 100), run(t) { walkPose(t); } },
    7: { look: 'fdawn', wide: 30, P: () => tn(1.4, 2.0, 0.6), L: () => tn(0, 2.8, -6), run(t) { LM.root.visible = false; SET.stone22({ paint: 0.25, glow: 0 }); } },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'd22', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      LM.reset(); LM.root.visible = true; SET.stone22({});
      try { v.run(tt); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 600)); }
      const P = v.P(), L = v.L(); SB.P = P.toArray(); SB.L = L.toArray();
      look(v.look, L); shadowWide(v.wide || 26);
      cam();
      once('cam' + i, 'P', f3(P), 'L', f3(L));
    };
    T.SUB[i] = [SB];
  }
}
