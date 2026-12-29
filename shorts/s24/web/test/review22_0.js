// s22 AUTOMATIC MODEL REVIEW 1 (world + the Long Man + boards + the stone): world22 + the GLB Long Man (longman22) at the STAGING
// angles. Lines are only slots here. Run:
//   TEST=review22_0 STILLS=<dir> SHOTS=0,...,19 FRAC=0.5 node src/render.js stills 540 960
//   TEST=review22_0 LINES=0-19 node src/qa22.js
// Every measurement prints 'RV22 <key> ...' (console.warn).
import { world22 } from '../story/m22/world22.js';
import { longMan22GLB } from '../story/m22/longman22.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  let T22; try { T22 = world22(E); } catch (e) { console.warn('RV22 BUILD ERR', String(e.stack).replace(/\n/g, ' | ').slice(0, 900)); throw e; }
  const LM = longMan22GLB(E); T22.LM = LM;
  const tn = SET.tn, bd = SET.bd, LOG = {}, sm = LM.sm || ((a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); });
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('RV22', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const B = T22.boards;
  const away = id => { if (CH[id]) E.S(id, v3(0, -200, 0), 0, { t: 0 }); };
  const hideCast = (keep = []) => Object.keys(CH).forEach(id => { if (!keep.includes(id)) away(id); });
  const sleep = (id, Bd, t, o = {}) => (SET.sleepOn22 ? SET.sleepOn22(id, Bd, t, o) : SET.strapOn22(id, Bd, t, o));
  const lmMin = () => { const b = LM.box(); return +b.min.y.toFixed(3); };
  // the window reach on a house window (win22): lean in from the road, index + middle through the open window
  const reachHouse = (key, side, s, o = {}) => { const W = SET.win22(key, side), out = W.out.clone(), rt = W.right.clone();
    const d0 = o.dist ?? 9.5, p = W.win.clone().addScaledVector(out, d0).setY(SET.MAP.Town22.y + 0.02), ry = Math.atan2(out.x, out.z);   // faces -out (rest faces -z)
    const fp = (a, b) => p.clone().addScaledVector(out, a).addScaledVector(rt, b);
    const base = { p, ry, drop: -2.6, hip: 0.55, spine: 0.4, neck: 0.1, head: [0.5, -0.1], legs: { L: fp(1.2, 1.6), R: fp(-0.6, -1.4) }, arms: { L: { atRel: v3(-1.6, -14.6, 1.6), curl: 0.5 } } };
    const P = LM.reachPose({ base, side: 'R', win: { c: W.win.clone(), n: out, w: W.w, h: W.h }, ...(o.reach || {}) }, o.u ?? 1);
    LM.pose(P); const om = LM.openingMargin ? LM.openingMargin('R', { c: W.win, n: out, w: W.w, h: W.h }) : null; once('reach' + key, 'margin', om && om.m !== undefined ? +om.m.toFixed(3) : om, 'minY', lmMin(), 'win', f3(W.win));
    return W; };
  const views = {
    // 0 THE HOOK (line 0): low across the street, the hand sliding into the z-47 window, a neighbour strapped inside
    0: { look: 'fnight', wide: 70, P: () => tn(3.0, 1.6, 64), L: () => tn(-8, 11.5, 47.5), run(t) { hideCast(['dad']); const k = T22.keys.hook; SET.winState22(k, 'L', { lit: 1, open: 1 });
        const Bd = SET.roomBoard22(k, 'L'); sleep('dad', Bd, t, { face: 'closed' }); reachHouse(k, 'L', t, { u: 0.85 }); } },
    // 1 THE WALK (line 1): he strides toward the lens up Main Street, the row of houses for scale
    1: { look: 'fnight', wide: 70, P: () => tn(-3.5, 1.6, 64), L: () => LM.root.position.clone().add(v3(0, 13, 0)), run(t) { hideCast(); const WK = { from: tn(0.5, 0.02, 104), ry: PI, t0: 0, steps: 5, T: 1.6, L: 4.5 };
        LM.pose(LM.walkPose(t + 1.2, WK)); once('walk', 'minY', lmMin()); } },
    // 2 THE BEDROOM, all four strapped (scale + contact)
    2: { look: 'fbed', wide: 12, P: () => bd(0.4, 1.75, 3.4), L: () => bd(-0.3, 1.35, -2.8), run(t) { hideCast(['dan', 'mia', 'mom', 'dad']);
        once('strap2', [sleep('dan', B.dan, t, { face: 'closed', pillow: T22.MAT.pillowB }), sleep('mia', B.mia, t + 0.7, { face: 'closed', pillow: T22.MAT.pillowY }), sleep('mom', B.mom, t + 0.3, {}), sleep('dad', B.dad, t + 1.1, {})].map(r => r && [r.gapBack, r.gapFeet])); } },
    // 3 Daniel on his board, single (line 6)
    3: { look: 'fbed', wide: 12, P: () => bd(-0.9, 1.85, 0.6), L: () => bd(-1.6, 1.55, -2.8), run(t) { hideCast(['dan', 'mia']); sleep('dan', B.dan, t, { awake: true, pillow: T22.MAT.pillowB }); sleep('mia', B.mia, t + 0.7, { face: 'closed', pillow: T22.MAT.pillowY }); } },
    // 4 Mia on her board + the window (line 10)
    4: { look: 'fbed', wide: 12, P: () => bd(0.7, 1.45, 0.4), L: () => bd(1.3, 1.25, -2.8), run(t) { hideCast(['dan', 'mia']); sleep('dan', B.dan, t, { face: 'closed', pillow: T22.MAT.pillowB }); sleep('mia', B.mia, t + 0.7, { awake: true, rattle: 1, pillow: T22.MAT.pillowY }); } },
    // 5 the dog's tiny board (line 3a)
    5: { look: 'fbed', wide: 12, P: () => bd(2.2, 1.2, -0.6), L: () => bd(3.35, 0.75, -2.8), run(t) { hideCast(); } },
    // 6 the nursery backpacks (line 3b)
    6: { look: 'fbed', wide: 12, P: () => T22.rooms.nur.at(-1.2, 1.8, 0.9), L: () => T22.rooms.nur.at(-2.3, 1.6, -2.8), run(t) { hideCast(); SET.useRoom22('nur'); SET.packs22(t); once('babies', SET.packBabies22 ? SET.packBabies22(t) : 'none'); } },
    // 7 THE STONE by day (line 4): low on the plinth, rising
    7: { look: 'fday', wide: 30, P: () => tn(1.2, 1.3, 1.6), L: () => tn(0, 2.6, -6), run(t) { hideCast(); SET.stone22({ paint: 1 }); } },
    // 8 THE STALL + the gold board (line 5)
    8: { look: 'fday', wide: 30, P: () => tn(6.0, 1.7, 5.5), L: () => tn(11, 1.4, 3), run(t) { hideCast(); } },
    // 9 THE SQUARE wide by day + THE SEVEN (line 16)
    9: { look: 'fday', wide: 50, P: () => tn(-4, 2.2, 14), L: () => tn(2, 4.5, -33), run(t) { hideCast(); SET.seven22(t); } },
    // 10 THE BAKERY at night, the hand in the baker's window (line 8), low on the square
    10: { look: 'fnight', wide: 60, P: () => tn(12, 1.6, 9), L: () => tn(24, 9, -4), run(t) { hideCast(); SET.winState22('BAK', 'L', { lit: 1, open: 1, board: 1 }); reachHouse('BAK', 'L', t, { u: 0.8, dist: 10 }); } },
    // 11 the friend's window + the CLEAR YOUR DESK box (line 14)
    11: { look: 'fnight', wide: 40, P: () => { const w = SET.win22(T22.keys.friend, 'L'); return w.win.clone().addScaledVector(w.out, 10).add(v3(0, -1.2, 3.0)); }, L: () => SET.win22(T22.keys.friend, 'L').win.clone().add(v3(0, -0.3, 0)),
      run(t) { hideCast(); const k = T22.keys.friend, w = SET.win22(k, 'L'); SET.winState22(k, 'L', { lit: 1, open: 1 }); const bx = T22.deskbox; bx.visible = true;
        bx.position.copy(w.win).addScaledVector(w.up, -w.h / 2 + 0.035).addScaledVector(w.out, 0.13); bx.quaternion.copy(T22.H[k].obj.quaternion); } },
    // 12 THE HEAD in the bedroom window (line 18), floor POV
    12: { look: 'fbed', wide: 30, P: () => bd(0.8, 0.45, 0.6), L: () => bd(0, 2.0, -2.8), run(t) { hideCast(); const gy = -4.58;
        const lk = LM.lookAround ? LM.lookAround(t, 0.3) : [0, 0];
        const hands = { L: { at: bd(5.0, gy + 0.35, -7.9), pole: v3(1, 1, 0), hand: { f: v3(0.83, 0, 0.55).normalize(), n: v3(0, -1, 0) }, fingers: [[0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02]], spread: 0.5, thumb: -0.25 },
          R: { at: bd(-5.0, gy + 0.35, -7.9), pole: v3(-1, 1, 0), hand: { f: v3(-0.83, 0, 0.55).normalize(), n: v3(0, -1, 0) }, fingers: [[0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02]], spread: 0.5, thumb: -0.25 } };
        const r = LM.poseHeadAt({ p: bd(0, gy, -13.8), ry: PI, hip: 1.25, spine: 0.6, neck: 0.3, kneeOut: 0.85, head: [0.15 + lk[0], lk[1]], arms: hands }, bd(0, 2.2, -5.5), { L: v3(3.4, 0, -1.6), R: v3(-3.4, 0, -1.6) });
        const hb = new THREE.Box3().setFromObject(LM.N.Head.children[0]); once('head', 'err', r && r.err !== undefined ? +r.err.toFixed(3) : 0, 'headMaxZ(room)', +(hb.max.z - bd(0, 0, 0).z).toFixed(2), 'minY(room)', +(LM.box().min.y - bd(0, 0, 0).y).toFixed(2)); } },
    // 13 THE FLIGHT (line 22): over the town, Mia in the hand, Daniel on her ankle, the stone below
    13: { look: 'fflight', wide: 90, P: () => tn(9, 33, 20), L: () => tn(-2, 27, 5), run(t) { hideCast(['dan', 'mia']); const p0 = tn(-12, 0.02, 15), ry = PI / 2 - 0.35;
        const C = tn(-2.2, 29.0, 6.5), n = C.clone().sub(p0).setY(0).normalize();
        const base = { p: p0, ry, hip: 0.12, spine: 0.1, head: [0.35, 0.15], legs: { L: p0.clone().add(v3(-1.0, 0, 1.6)), R: p0.clone().add(v3(1.0, 0, -1.6)) } };
        const H = LM.holdArm('R', C, n, { close: 1, ringY: 0.2, gap: 0, thumbDir: 'down' });
        LM.pose({ ...base, arms: { R: H, L: { atRel: v3(-2.5, -15.5, 1), curl: 0.6 } } }); LM.root.userData.qaHeldBy = 'mia';
        if (SET.grabbed22) { SET.grabbed22('mia', C, LM.bodyRy(n), t, { anchor: 'torso', arms: 'up', heldLeg: 'L', kick: 0.12, face: 'fright' }); SET.ankleHang22('dan', 'mia', t + 0.4, { face: 'fright' }); } } },
    // 14 THE STONE from the flight, glowing (line 26)
    14: { look: 'fflight', wide: 60, fov: 50, P: () => tn(0.5, 33, 9), L: () => tn(0, 0, -5.5), run(t) { hideCast(); SET.stone22({ paint: 1, glow: 1, spot: 1 }); } },
    // 15 the awning BOING (line 30), low from the square
    15: { look: 'fnight', wide: 40, P: () => tn(17, 1.7, 3), L: () => tn(25.5, 3.8, -5), run(t) { hideCast(); SET.awning22(1); } },
    // 16 THE BONFIRE (line 34), crane
    16: { look: 'ffire', wide: 40, P: () => tn(-4, 3.5, 19), L: () => tn(0, 3.6, 7.5), run(t) { hideCast(); SET.fire22(t, 1); } },
    // 17 THE END: two real beds, the line-6 lens
    17: { look: 'fbed', wide: 12, P: () => bd(0.2, 1.7, 2.6), L: () => bd(-0.2, 1.0, -2.8), run(t) { hideCast(); SET.bedroom22({ end: 1 }); } },
    // 18 the Long Man's legs walking past the bedroom window (12 / 35), floor POV
    18: { look: 'fbed', wide: 40, P: () => bd(0.3, 0.35, 0.8), L: () => bd(0, 2.2, -2.8), run(t) { hideCast(); const WK = { from: bd(-6, -4.58, -12), ry: -PI / 2, t0: 0, steps: 6, T: 1.6, L: 4.5 };
        LM.pose(LM.walkPose(t + 1.0, WK)); } },
    // 19 THE TAP on the Mayor's shoulder by the stone (line 32), pre-dawn
    19: { look: 'fdawn', wide: 40, P: () => tn(4.6, 1.9, 2.4), L: () => tn(2.4, 1.9, -2.6), run(t) { hideCast(['mayor']);
        const mp = tn(2.6, 0.02, -2.6); if (SET.tapFreeze22) SET.tapFreeze22('mayor', mp, PI - 0.3, t, 0.4, {}); else E.S('mayor', mp, PI - 0.3, { t });
        CH.mayor.g.updateMatrixWorld(true); const hb = new THREE.Box3().setFromObject(CH.mayor.P.Torso); const target = v3((hb.min.x + hb.max.x) / 2 + 0.25, hb.max.y + 0.01, (hb.min.z + hb.max.z) / 2);
        const base = { p: tn(9, 0.02, -15), ry: PI + 0.5, drop: -2.4, hip: 0.5, spine: 0.35, head: [0.5, 0], legs: { L: tn(8, 0.02, -14), R: tn(10.5, 0.02, -16.5) }, arms: { L: { atRel: v3(-1.6, -14.6, 1.6), curl: 0.45 } } };
        LM.pose({ ...base, arms: { ...base.arms, R: LM.tapArm('R', target, v3(0, 1, 0), t, 0.5, { base }) } });
        once('tap', 'tip-target', +LM.tips('R')[0].distanceTo(target).toFixed(3)); } },
  };
  // debug wides (whole Long Man): 20 the hook reach from up the street, 21 the bakery reach from the square, 22 the head from beside
  // the window outside, 23 the flight wide
  views[20] = { ...views[0], P: () => tn(-5, 12, 95), L: () => tn(-6, 12, 47) };
  views[21] = { ...views[10], P: () => tn(20, 12, -50), L: () => tn(20, 12, -4) };
  views[22] = { ...views[12], P: () => bd(30, 1, -8), L: () => bd(0, 1, -8) };
  views[23] = { ...views[13], P: () => tn(30, 25, 45), L: () => tn(-6, 16, 8) };
  views[24] = { ...views[12], P: () => bd(0, 1.7, -1.0), L: () => bd(0, 2.1, -4) };
  views[25] = { ...views[24], run(t) { views[12].run(t); SET.bedroom22({ glass: 0 }); } };
  views[26] = { ...views[24], run(t) { views[12].run(t); T22.lights.roomSpot.intensity = 0; once('spot', T22.lights.roomSpot.position.toArray().map(x => +x.toFixed(2))); } };
  views[27] = { ...views[24], run(t) { views[12].run(t); SET.bedroom22({ glass: 0, shaft: 0 }); } };
  views[28] = { ...views[24], post() { LM.root.traverse(m => { if (m.isMesh && m.material.userData.sh) m.material.userData.sh.uniforms.uRimK.value = 0; }); } };
  views[29] = { ...views[24], post() { E.sun.intensity = 0; E.hemi.intensity = 0; } };
  views[30] = { ...views[24], post() { world.traverse(o => { if (o.isLight && o !== E.sun && o !== E.hemi) o.intensity = 0; }); } };
  const LMV = new Set(['27', '28', '29', '30', '24', '25', '26', '0', '1', '10', '12', '13', '18', '19', '20', '21', '22', '23']);
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'rv22', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      LM.reset(); LM.root.visible = LMV.has(i); LM.root.userData.qaHeldBy = null;
      try { v.run(tt); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 700)); }
      const P = v.P(), L = v.L(); SB.P = P.toArray(); SB.L = L.toArray();
      look(v.look, L); shadowWide(v.wide || 26); if (v.post) v.post(); cam();
      once('cam' + i, 'P', f3(P), 'L', f3(L));
    };
    T.SUB[i] = [SB];
  }
}
