// s22 CAST PROOF (cast part): lineup + pose sheets for every #22 cast helper (web/story/cast22.js cast22 layer), on the design
// block-in sets (m22/town22.js: the bedroom + boards, the square + stone, the Long Man block-out). Run:
//   TEST=cast22t STILLS=<dir> SHOTS=0,1,...,24 FRAC=0.5 node src/render.js stills 540 960
//   TEST=cast22t LINES=0-24 node src/qa22.js            (the QA probes on every pose: overlaps, limbs, float / sink, snaps)
// Slots: 0 lineup day | 1 lineup night (nightcap, flour face, thumbs-up, dog) | 2 bedroom: four strapped asleep | 3 Mia trembling on
// her rattling board ('fake') | 4 Daniel's strap snapped, mid-fall | 5 Daniel landed flat | 6 both flat under the sill (Mia 'yep')
// | 7 Mia 'yep' close, top-down | 8 the flight: Mia in the two-finger hold, Daniel on her ankle | 9 the squeeze: hands slipping,
// Mia 'fake' | 10 Mia sobbing in the hand | 11 the mid-air hug | 12 landed on the awning | 13 scratching the stone | 14 the Mayor
// yawning in the nightcap | 15 tapped: frozen | 16 the confession | 17 throwing a board | 18 two real beds + blankets | 19 the
// friend's dad leaning out (thumbs-up + box side) | 20 the baker waving + the dog trotting | 21..26 faces Daniel + Mia
// (calm/fake, scared/scared, realise/sob, determined/happy, happy/yep, honest/whisper) | 27 the dog on its board, grumpy
// Every measurement prints 'C22 <slot> ...' (console.warn).
import { town22 } from '../story/m22/town22.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  let T22; try { T22 = town22(E); } catch (e) { console.warn('C22 BUILD ERR', String(e.stack).replace(/\n/g, ' | ').slice(0, 900)); throw e; }
  const LM = T22.LM, tn = SET.tn, bd = SET.bd, LOG = {};
  E.LOOKS.fflight22 = { ...E.LOOKS.fnight, exp: 1.2, sun: [E.LOOKS.fnight.sun[0], 2.4, E.LOOKS.fnight.sun[2]] };
  E.LOOKS.fbed22 = { ...E.LOOKS.fnight, indoor: true, exp: 1.25, hemi: [0x8ea4d8, 0x2c2e3c, 0.85], sun: [0xa8bcf0, 1.9, v3(0.3, 0.7, 0.65).normalize()], fog: [0x101826, 30, 120], sat: 0.95, con: 1.02, bri: 1.0 };
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('C22', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const B = T22.boards, floorM = T22.room.getObjectByName('bed22_floor');
  const hideStraps = ids => ids.forEach(id => B[id] && B[id].userData.straps.forEach(s => s.visible = false));
  const st = (id, p, ry, t, face, o = {}) => { E.S(id, p.clone().setY(SET.gy(p.x, p.z)), ry, { t, face, calm: true, ...o }); CH[id].setFace(face); SET.groundFeet(id); return CH[id]; };
  const selfC = ids => ids.filter(i => CH[i]).map(i => { const c = SET.limbClash22(i); return c.length ? i + ':' + c.map(x => x.a.split('.')[1] + '-' + x.b.split('.')[1] + ' ' + x.d).join(',') : ''; }).filter(Boolean).join(' ') || 'clear';
  const pairC = ids => { const o = []; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const c = SET.clash(ids[i], ids[j], { tol: 0.02 }); if (c.length) o.push(ids[i] + '/' + ids[j] + ':' + c.map(x => x.a.split('.')[1] + '-' + x.b.split('.')[1] + ' ' + x.d).join(',')); } return o.join(' ') || 'clear'; };
  const lowY = id => SET.minAlong22(id, v3(0, 0, 0), v3(0, 1, 0));
  const headOf = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  // the square's ground (cobbles at y ~0.04) for the outdoor poses
  const strapPair = (t, o = {}) => [SET.sleepOn22('dan', B.dan, t, { pillow: T22.MAT.pillowB, ...(o.dan || {}) }), SET.sleepOn22('mia', B.mia, t + 0.7, { pillow: T22.MAT.pillowY, ...(o.mia || {}) })];
  const strapParents = t => [SET.sleepOn22('mom', B.mom, t + 0.3, {}), SET.sleepOn22('dad', B.dad, t + 1.1, {})];
  const gaps = r => r.map(x => x ? [x.gapBack, x.gapFeet, x.gapHead] : null);

  // the flight hold (design22's measured two-finger hold) -> Mia's torso centre C; returns the hand frame
  const flightHold = (t, curl = [1.45, 1.62, 1.45]) => { const p0 = tn(-12, 0.02, 15), ry = -0.86;
    const base = { p: p0, ry, hip: 0.12, spine: 0.1, head: [0.3, 0.25], legs: { L: tn(-13.5, 0.02, 12.5), R: tn(-10.5, 0.02, 18) } };
    LM.pose(base); const sh = LM.N.ShoulderL.getWorldPosition(v3());
    const goal = tn(-2.2, 30.5, 6.5), dir = goal.clone().sub(sh).normalize(), W = sh.clone().addScaledVector(dir, Math.min(16.9, goal.distanceTo(sh)));
    const f = v3(dir.x, 0, dir.z).normalize(), n = v3(-f.z, 0, f.x);
    LM.pose({ ...base, arms: { L: { at: W, pole: v3(0, -1, -0.4), hand: { f, n }, curl, fingerK: [1, 1, 0.1, 0.16], spread: 0.0, thumb: 1.0 }, R: { at: LM.N.ShoulderR.getWorldPosition(v3()).add(v3(1, -16, 2)), pole: v3(0, 0, -1), curl: 0.6 } } });
    const Wr = LM.hand('L'); const ring = v3(); let nr = 0; LM.N.FL.slice(0, 2).forEach(fg => [fg.a, fg.b, fg.c].forEach(sg => { ring.add(sg.children[0].getWorldPosition(v3())); nr++; })); ring.multiplyScalar(1 / nr);
    const pc = Wr.clone().addScaledVector(f, 0.75), out = ring.clone().sub(pc).setY(0).normalize();
    return { C: ring.clone().add(v3(0, 0.24, 0)).addScaledVector(out, 0.025), ry: Math.atan2(-n.x, -n.z), n, f }; };
  // finger surface to body box (min, m): the cage must not cut anyone
  const fingerClear = (ids) => { let clr = 9, who = '', fp = null, bc = null; for (const id of ids) for (const part of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { const Bx = SET.partBox(id, part);
      [...LM.N.FL, { a: LM.N.ThumbL.a, b: LM.N.ThumbL.b, c: LM.N.ThumbL.b }].forEach((fg, k) => { for (const sg of [fg.a, fg.b, fg.c]) { const len = sg.userData.len, gm = sg.children[0].geometry; if (!gm.boundingBox) gm.computeBoundingBox(); const th = (gm.boundingBox.max.x - gm.boundingBox.min.x) / 2;
        for (let j = 0; j <= 6; j++) { const p = sg.localToWorld(v3(0, -len * j / 6, 0)); const dd = SET.obbDist22(p, Bx) - th; if (dd < clr) { clr = dd; who = id + '.' + part + ' F' + (k + 1); fp = p; bc = Bx.c.clone(); } } } }); }
    fingerClear.last = { fp, bc }; return [+clr.toFixed(3), who]; };
  const inHand = (t, o = {}) => { const H = flightHold(t, o.curl); const g = SET.grabbed22('mia', H.C, H.ry, t, { anchor: 'torso', kick: o.kick ?? (o.held === false ? 0.5 : 0.12), heldLeg: o.held === false ? null : 'L', arms: o.arms ?? 'up', face: o.miaFace ?? 'fright' });
    if (o.sob) SET.sobArms22('mia', t, {});
    // clear of the fingers: push her away from the nearest finger point until 6 mm clear (deterministic: a function of the pose)
    for (let it = 0; it < 6; it++) { const [c] = fingerClear(['mia']); if (c >= 0.006) break; const L = fingerClear.last, d = L.bc.clone().sub(L.fp); d.y = Math.max(d.y, 0); d.normalize(); CH.mia.g.position.addScaledVector(d, 0.006 - c + 0.004); CH.mia.g.updateMatrixWorld(true); }
    // Daniel's heading: the candidate whose body is clear of the fingers and of Mia (deterministic: the same order every frame)
    let r = null; if (o.held !== false) { let best = null;
      r = SET.ankleHang22('dan', 'mia', t + 0.4, { slide: o.slide ?? 0, face: o.danFace ?? 'fright' }); }
    return { H, g, r }; };

  // the awning plane (town22 measured the LIB awning box; the landing top = its max y, the canvas tilt ~ 0.4 rad down toward the square)
  let AW = null;
  const awning = () => { if (AW) return AW; const A = T22.awning; const ms = []; T22.bakery.traverse(n => { if (n.isMesh && n.material.name === 'Awning') ms.push(n); });
    const c = A.getCenter(v3()); const pl = SET.planeAt22(ms, c.x, c.z, 0.3, A.max.y + 2); AW = { P: pl ? pl.P : v3(c.x, A.max.y, c.z), N: pl ? pl.N : v3(0, 1, 0), box: A }; once('awn', 'P', f3(AW.P), 'N', f3(AW.N)); return AW; };
  // two beds for the ending (LIB bed), mattress tops measured by raycast
  let BEDS = null;
  const beds = () => { if (BEDS) return BEDS; BEDS = []; for (const [x, k] of [[-1.55, 'dan'], [1.45, 'mia']]) { const o = E.place ? E.place('bed', bd(x, 0.015, -1.55), 0, 0.82) : null; if (!o) continue;
      o.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(o); const c = bb.getCenter(v3()), sz = bb.getSize(v3()); const long = sz.z > sz.x ? 'z' : 'x';
      const rc = new THREE.Raycaster(); const hAt = p => { rc.set(p.clone().setY(bb.max.y + 1), v3(0, -1, 0)); const h = rc.intersectObject(o, true)[0]; return h ? h.point.y : bb.min.y; };
      const ax = long === 'z' ? v3(0, 0, 1) : v3(1, 0, 0), L = long === 'z' ? sz.z : sz.x, W = long === 'z' ? sz.x : sz.z;
      const yA = hAt(c.clone().addScaledVector(ax, L * 0.47)), yB = hAt(c.clone().addScaledVector(ax, -L * 0.47)), top = hAt(c);
      const dir = yA > yB ? ax.clone() : ax.clone().negate();
      BEDS.push({ k, obj: o, p: c.clone().setY(top), dir, len: L * 0.86, w: W * 0.86, pillowY: Math.max(0.05, hAt(c.clone().addScaledVector(dir, L * 0.36)) - top) });
      once('bed' + k, 'top', +top.toFixed(3), 'len', +L.toFixed(2), 'w', +W.toFixed(2), 'pillowY', +(hAt(c.clone().addScaledVector(dir, L * 0.36)) - top).toFixed(3), 'yA', +yA.toFixed(2), 'yB', +yB.toFixed(2)); }
    return BEDS; };
  const showBeds = on => { if (BEDS) BEDS.forEach(b => b.obj.visible = on); };

  // the friend's dad's arms vs the bedroom back wall (the window opening excepted): the deepest arm corner behind the wall plane outside the opening
  const pairWall = () => { const z0 = bd(0, 0, -2.8).z; const S = SET.MAP.BedSill22; let worst = 0; for (const k of ['ArmL', 'ArmR', 'Torso', 'Head']) { const Bx = SET.partBox('groom', k);
      for (let i = 0; i < 8; i++) { const c = Bx.c.clone(); for (let a = 0; a < 3; a++) c.addScaledVector(Bx.ax[a], (i >> a & 1 ? 1 : -1) * Bx.h[a]); if (c.z < z0 - 0.005 && Math.abs(c.x - S.x) > 1.1) worst = Math.max(worst, z0 - c.z); } } return +worst.toFixed(3); };
  const LINE = ['dan', 'mia', 'mom', 'dad', 'baker', 'groom', 'mayor', 'v3', 'v7', 'k2'];
  const views = {
    0: { look: 'fday', wide: 30, P: () => tn(0, 2.6, 22.5), L: () => tn(0, 1.9, 7.5), run(t) { LM.root.visible = false;
        LINE.forEach((id, j) => { if (!CH[id]) return; st(id, tn(-9.45 + j * 2.1, 0, 7.5), PI, t + j * 0.37, id === 'mia' ? 'grin' : id === 'dan' ? 'friendly' : 'happy'); });
        SET.dog22('a', tn(10.4, 0.04, 8.4), PI / 2 + 0.5, t, { speed: 0, s: 0.62 });
        once('line0', 'heights', LINE.filter(i => CH[i]).map(i => [i, +SET.bodyH(i).toFixed(2)]), 'pairs', pairC(LINE.filter(i => CH[i])), 'self', selfC(LINE)); } },
    1: { look: 'fnight', wide: 30, P: () => tn(0.3, 2.3, 14.2), L: () => tn(0.3, 1.8, 7.5), run(t) { LM.root.visible = false;
        st('dan', tn(-4.0, 0, 7.5), PI, t, 'friendly'); st('mia', tn(-2.4, 0, 7.6), PI, t + 0.5, 'grin');
        st('baker', tn(-0.4, 0, 7.4), PI, t + 0.2, 'flour'); E.S('groom', tn(1.9, 0, 7.5).setY(SET.gy(0, 7.5)), PI, { t, face: 'grin', calm: true }); CH.groom.setFace('grin'); SET.aim('groom', 'ArmR', 1.45, 0, 0.2); SET.thumbsUp22('groom', 'ArmR'); SET.groundFeet('groom');
        st('mayor', tn(4.2, 0, 7.5), PI, t + 0.9, 'yawn'); SET.nightcap22(true);
        SET.dog22('a', tn(5.2, 0.04, 8.2), PI / 2 + 0.4, t, { speed: 1, s: 0.62 });
        once('line1', 'self', selfC(['dan', 'mia', 'baker', 'groom', 'mayor']), 'pairs', pairC(['dan', 'mia', 'baker', 'groom', 'mayor'])); } },
    2: { look: 'fbed22', wide: 12, P: () => bd(1.0, 1.6, 0.9), L: () => bd(-1.0, 1.3, -2.2), run(t) { LM.root.visible = false;
        const r = strapPair(t), r2 = strapParents(t); once('strap2', 'dan/mia/mom/dad back,feet,head', gaps([...r, ...r2]), 'self', selfC(['dan', 'mia', 'mom', 'dad'])); } },
    3: { look: 'fbed22', wide: 12, fov: 70, P: () => bd(1.25, 1.55, -0.6), L: () => bd(1.6, 1.25, -2.66), run(t) { LM.root.visible = false;
        const r = strapPair(t, { mia: { awake: 1, face: 'fake', rattle: 1, tremble: 1, lookAt: bd(0.3, 1.6, 0) }, dan: { awake: 1, face: 'scared', lookAt: bd(1.6, 1.4, -2.4) } });
        once('rattle3', gaps(r), 'self', selfC(['mia'])); } },
    4: { look: 'fbed22', wide: 12, P: () => bd(0.5, 1.35, 0.4), L: () => bd(-1.6, 0.9, -1.6), run(t) { LM.root.visible = false;
        SET.sleepOn22('mia', B.mia, t + 0.7, { pillow: T22.MAT.pillowY }); const r = SET.strapFall22('dan', B.dan, t, t - 0.3, { floor: floorM });
        const bb = new THREE.Box3().setFromObject(CH.dan.g); once('fall4', 's', +r.s.toFixed(2), 'push', r.push, 'lowY', +lowY('dan').toFixed(3), 'box z', +(bb.min.z - bd(0, 0, 0).z).toFixed(2), +(bb.max.z - bd(0, 0, 0).z).toFixed(2), 'self', selfC(['dan'])); } },
    5: { look: 'fbed22', wide: 12, P: () => bd(-1.75, 3.0, 2.2), L: () => bd(-1.75, 0.2, -1.0), run(t) { LM.root.visible = false;
        SET.sleepOn22('mia', B.mia, t + 0.7, { pillow: T22.MAT.pillowY }); const r = SET.strapFall22('dan', B.dan, t, t - 0.95, { floor: floorM });
        const bb = new THREE.Box3().setFromObject(CH.dan.g); once('fall5', 's', r.s, 'landed', r.landed, 'lowY', +lowY('dan').toFixed(3), 'box', f3(bb.min.clone().sub(bd(0, 0, 0))), f3(bb.max.clone().sub(bd(0, 0, 0))), 'self', selfC(['dan'])); } },
    6: { look: 'fbed22', wide: 12, P: () => bd(-2.3, 2.3, 0.9), L: () => bd(0.3, 0.3, -1.2), run(t) { LM.root.visible = false; hideStraps(['dan', 'mia']);
        SET.floorLie22('mia', bd(0.0, 0, -1.85), v3(1, 0, 0), t, { face: 'yep', surf: floorM, turn: 0.35 }); SET.floorLie22('dan', bd(0.05, 0, -0.25), v3(1, 0, 0), t + 0.5, { face: 'scared', surf: floorM, turn: -0.4 });
        strapParents(t);
        const zb = id => { const b = new THREE.Box3().setFromObject(CH[id].g); return [f3(b.min.clone().sub(bd(0, 0, 0))), f3(b.max.clone().sub(bd(0, 0, 0)))]; };
        once('lie6', 'lowY mia', +lowY('mia').toFixed(3), 'dan', +lowY('dan').toFixed(3), 'mia', zb('mia'), 'dan', zb('dan'), 'pairs', pairC(['dan', 'mia']), 'self', selfC(['dan', 'mia'])); } },
    7: { look: 'fbed22', wide: 12, fov: 50, P: () => bd(-1.9, 2.3, -1.85), L: () => bd(0.75, 0.12, -1.85), run(t) { LM.root.visible = false; hideStraps(['dan', 'mia']);
        SET.floorLie22('mia', bd(0.0, 0, -1.85), v3(1, 0, 0), t, { face: 'yep', surf: floorM, turn: -0.25 }); SET.floorLie22('dan', bd(0.05, 0, -0.25), v3(1, 0, 0), t + 0.5, { face: 'scared', surf: floorM, turn: 0.4 }); } },
    8: { look: 'fflight22', wide: 60, P: () => (SET.MAP.C22 || tn(0, 30, 20)).clone().add(v3(3.2, 1.2, 5.6)), L: () => (SET.MAP.C22 || tn(0, 30, 20)).clone().add(v3(-0.4, -1.2, -1.0)), run(t) {
        const { H, r } = inHand(t); SET.MAP.C22 = H.C; SET.stone22({ paint: 1, glow: 1 });
        once('flight8', 'fingerClear', fingerClear(['mia', 'dan']), 'back', r.back, 'handErr', r.handErr, 'ankle gap', r.gap, 'pen', r.pen, 'headLeg', r.headLeg, 'pairs', pairC(['dan', 'mia']), 'self', selfC(['dan', 'mia'])); } },
    9: { look: 'fflight22', wide: 60, fov: 70, P: () => (SET.MAP.C22 || tn(0, 30, 20)).clone().add(v3(2.2, -1.6, 3.4)), L: () => (SET.MAP.C22 || tn(0, 30, 20)).clone().add(v3(0, -1.4, 0)), run(t) {
        const { H, r } = inHand(t, { curl: [1.55, 1.72, 1.5], slide: 1, miaFace: 'fake', danFace: 'scared' }); SET.MAP.C22 = H.C; SET.stone22({ paint: 1, glow: 1 });
        once('squeeze9', 'fingerClear', fingerClear(['mia', 'dan']), 'handErr', r.handErr, 'ankle gap', r.gap, 'pen', r.pen, 'headLeg', r.headLeg, 'self', selfC(['dan', 'mia'])); } },
    10: { look: 'fflight22', wide: 60, fov: 70, P: () => (SET.MAP.C22 || tn(0, 30, 20)).clone().add(v3(2.2, 0.6, 2.8)), L: () => (SET.MAP.C22 || tn(0, 30, 20)).clone().add(v3(0, 0.3, 0)), run(t) {
        const { H } = inHand(t, { arms: 'limp', kick: 0.2 }); SET.MAP.C22 = H.C; SET.stone22({ paint: 1, glow: 1 });
        const c = SET.sobArms22('mia', t, {});
        once('sob10', 'clash', c.clash, 'fw', c.fw, 'dL', c.dL, 'dR', c.dR, 'fingerClear', fingerClear(['mia'])); } },
    11: { look: 'fnight', wide: 30, P: () => { const A = awning(); return A.P.clone().add(v3(-4.5, 3.8, 2.5)); }, L: () => { const A = awning(); return A.P.clone().add(v3(-0.4, 3.5, 0)); }, run(t) { LM.root.visible = false;
        const A = awning(); const r = SET.fallHug22('dan', 'mia', A.P.clone().add(v3(-0.4, 3.6, 0)), -PI / 2, t, {}); once('hug11', 'clash', r.clash, 'self', selfC(['dan', 'mia'])); } },
    12: { look: 'fnight', wide: 30, P: () => { const A = awning(); return A.P.clone().add(v3(-4.2, 1.6, 2.6)); }, L: () => { const A = awning(); return A.P.clone().add(v3(0, 0.1, 0)); }, run(t) { LM.root.visible = false;
        const A = awning(); const d = v3(0, 0, -1);
        SET.lieOn22('dan', A.P.clone().add(v3(0, 0, 1.1)), A.N, d, t, { face: 'huge', turn: -0.3 }); SET.lieOn22('mia', A.P.clone().add(v3(0, 0, -0.95)), A.N, d, t + 0.4, { face: 'fright', turn: 0.3 });
        once('awning12', 'awning box', A.box ? [f3(A.box.min), f3(A.box.max)] : 'none', 'along N dan', +SET.minAlong22('dan', A.P, A.N).toFixed(3), 'mia', +SET.minAlong22('mia', A.P, A.N).toFixed(3), 'pairs', pairC(['dan', 'mia'])); } },
    13: { look: 'fdawn', wide: 30, P: () => (CH.dan.g.position.clone().add(v3(-2.2, 1.9, 2.6))), L: () => (CH.dan.g.position.clone().add(v3(0.2, 1.3, -0.5))), run(t) { LM.root.visible = false; SET.stone22({ paint: 0.6, glow: 0 });
        const dn = T22.stoneParts.down; dn.updateMatrixWorld(true); const N = v3(0, 0, 1).applyQuaternion(dn.getWorldQuaternion(new THREE.Quaternion())).normalize(); const gy0 = SET.gy(dn.getWorldPosition(v3()).x, dn.getWorldPosition(v3()).z);
        const P = dn.localToWorld(v3(0.55, -0.3, 0)).addScaledVector(N, -0.012); once('down13', 'P', f3(P), 'N', f3(N), 'above ground', +(P.y - gy0).toFixed(2));
        const r = SET.scratch22('dan', { p: P, n: N }, t, { gy: SET.gyOn22([T22.stone]) }); once('scratch13', 'gapR', r.gapR, 'gapL', r.gapL, 'dist', r.dist, 'dR', r.dR, 'clash', r.clash, 'self', selfC(['dan']), 'feet', +(SET.footY('dan') - SET.gy(CH.dan.g.position.x, CH.dan.g.position.z)).toFixed(3)); } },
    14: { look: 'fdawn', wide: 30, P: () => tn(1.5, 2.3, 1.6), L: () => tn(2.4, 2.2, -3.0), run(t) { LM.root.visible = false; SET.stone22({ paint: 0.25 }); SET.nightcap22(true);
        SET.yawnWave22('mayor', tn(2.6, 0, -2.6), PI - 0.3, t, {}); st('dan', tn(0.6, 0, -2.2), PI / 2 + 0.6, t, 'brave'); once('yawn14', 'self', selfC(['mayor']), 'mouthD', CH.mayor.yawnD, 'capFit', SET.K22.capFit); } },
    15: { look: 'fdawn', wide: 30, P: () => tn(1.5, 2.3, 1.6), L: () => tn(2.4, 2.2, -3.0), run(t) { LM.root.visible = false; SET.stone22({ paint: 0.25 }); SET.nightcap22(true);
        SET.tapFreeze22('mayor', tn(2.6, 0, -2.6), PI - 0.3, t, t - 0.5, {}); once('freeze15', 'self', selfC(['mayor'])); } },
    16: { look: 'fdawn', wide: 30, P: () => tn(1.6, 2.2, 1.9), L: () => tn(2.6, 2.4, -2.6), run(t) { LM.root.visible = false; SET.stone22({ paint: 0.25 }); SET.nightcap22(true);
        SET.confess22('mayor', tn(2.6, 0, -2.6), PI - 0.3, t, {}); once('confess16', 'self', selfC(['mayor'])); } },
    17: { look: 'fnight', wide: 30, P: () => tn(-7.5, 2.0, 3.2), L: () => tn(0.2, 1.7, 4.2), run(t) { LM.root.visible = false;
        const bo = T22.goldBoard; const k = 0.18 + 0.0 * t;
        const r1 = SET.throwBoard22('v3', B.dad, tn(-1.5, 0, 5.0), 0.2, 0.25, t, {}); const r2 = SET.throwBoard22('v7', B.mom, tn(1.8, 0, 5.4), -0.1, 0.5, t + 0.3, {});
        once('throw17', 'self', selfC(['v3', 'v7']), 'heldBy', B.dad.userData.qaHeldBy, B.mom.userData.qaHeldBy); } },
    18: { look: 'fbed22', wide: 12, P: () => bd(0.0, 2.15, 1.3), L: () => bd(0.0, 0.5, -1.6), run(t) { LM.root.visible = false; for (const k of ['dan', 'mia', 'mom', 'dad', 'dog']) if (B[k]) B[k].visible = false;
        const bs = beds(); showBeds(true); const out = [];
        for (const b of bs) { const r = SET.bedLie22(b.k, b, t + (b.k === 'mia' ? 0.6 : 0), { face: b.k === 'mia' ? 'whisper' : 'whisper', turn: b.k === 'mia' ? 0.45 : -0.45 }); SET.blanket22(b.k, [b.k], b, { color: b.k === 'mia' ? 0xe0b840 : 0x5a7ac8 });
          out.push([b.k, r.headPitch, +(lowY(b.k) - b.p.y).toFixed(3)]); }
        once('beds18', out); } },
    19: { look: 'fbed22', wide: 12, P: () => bd(1.3, 1.6, -0.6), L: () => bd(0, 1.45, -2.8), run(t) { LM.root.visible = false;
        const S = SET.MAP.BedSill22; const r = SET.leanOut22('groom', { p: S.clone(), n: v3(0, 0, -1) }, t, { floorY: bd(0, 0, 0).y, winHalf: 1.1, wallOff: 0.06 });
        once('lean19', 'gap', r.gap, 'bend', r.bend, 'pushed', r.pushed, 'wall', pairWall(), 'self', selfC(['groom']), 'box', f3(r.box.p)); } },
    20: { look: 'fdusk', wide: 30, P: () => tn(-0.5, 1.7, 13.2), L: () => tn(0, 1.7, 7.5), run(t) { LM.root.visible = false;
        SET.waveLoaf22('baker', tn(-0.9, 0, 7.5), PI + 0.25, t, {}); st('dad', tn(1.4, 0, 7.4), PI - 0.3, t, 'worried');
        SET.dogRun22('a', tn(0.4, 0, 9.6), 0.9, t, { s: 0.62, grump: 1 }); once('loaf20', 'self', selfC(['baker'])); } },
    27: { look: 'fbed22', wide: 12, fov: 50, P: () => (B.dog ? B.dog.localToWorld(v3(-0.3, 0.75, 1.5)) : bd(2.4, 1.0, -1.0)), L: () => (T22.dog ? T22.dog.getWorldPosition(v3()).add(v3(0, 0.1, 0)) : bd(3.35, 0.7, -2.6)), run(t) { LM.root.visible = false; if (T22.dog) SET.dogGrump22(T22.dog, 1); strapPair(t); } },
  };
  views[28] = { look: 'fbed22', wide: 12, fov: 50, P: () => bd(0.6, 1.25, -1.6), L: () => bd(-1.75, 0.95, -2.62), run(t) { LM.root.visible = false; strapPair(t); strapParents(t);
      for (const id of ['dan', 'mia', 'mom']) { const Tf = SET.torsoFrame22(id), ms = []; B[id].traverse(n => { if (n.isMesh) ms.push(n); }); const rc = new THREE.Raycaster(); rc.set(Tf.c.clone().addScaledVector(Tf.F, 1.0 * CH[id].sc / 0.407), Tf.F.clone().negate()); rc.far = 4;
        const hs = rc.intersectObjects(ms, false).slice(0, 4).map(h => [h.object.name || h.object.parent.name, +(h.point.clone().sub(Tf.c).dot(Tf.F.clone().negate()) - Tf.hd).toFixed(3)]); once('back28' + id, hs); } } };
  const FACES = [['friendly', 'fake'], ['fright', 'fright'], ['realise', 'sob'], ['brave', 'grin'], ['happy', 'yep'], ['honest', 'whisper']];
  FACES.forEach(([fd, fm], j) => { views[21 + j] = { look: 'fday', wide: 20, fov: 60, P: () => tn(-0.45, 2.15, 10.6), L: () => tn(-0.45, 1.75, 7.5), run(t) { LM.root.visible = false;
      st('dan', tn(-1.2, 0, 7.5), PI + 0.15, t, fd, { headY: 0 }); st('mia', tn(0.35, 0, 7.7), PI - 0.15, t, fm); } }; });

  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'c22', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      LM.reset(); LM.root.visible = true; SET.stone22({}); showBeds(false); for (const k of ['dan', 'mia', 'mom', 'dad', 'dog']) if (B[k]) B[k].visible = true;
      for (const [k, b] of Object.entries(B)) { if (!b.userData.home22) b.userData.home22 = { p: b.position.clone(), q: b.quaternion.clone(), par: b.parent }; const h = b.userData.home22; if (b.parent !== h.par) h.par.add(b); b.position.copy(h.p); b.quaternion.copy(h.q); b.userData.qaProp = false; }
      try { v.run(tt); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 700)); }
      const P = v.P(), L = v.L(); SB.P = P.toArray(); SB.L = L.toArray();
      look(v.look, L); shadowWide(v.wide || 26);
      cam();
      once('cam' + i, 'P', f3(P), 'L', f3(L));
    };
    T.SUB[i] = [SB];
  }
}
