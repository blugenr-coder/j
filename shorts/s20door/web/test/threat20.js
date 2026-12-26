// s20 THREAT PROOF: the Stomper rig (m20/stompers20.js) on the design block-in (m20/square20.js + roles20.js), lenses replacing
// some lines. Run (stills at FRAC 0.5, clips on the long lines 0 / 8 / 35 / 37):
//   TEST=threat20 STILLS=<dir> SHOTS=1,2,3,... FRAC=0.5 node src/render.js stills 540 960
//   TEST=threat20 T0=0.1 T1=7.6 node src/render_range.js video 360 640 24      (line 0: the walk with footstep shakes)
//  stills: 1-3 turnaround (day), 4 night silhouette, 5 walk mid-stride, 6 grab + lift (wide), 7 Kyle in the fist (close),
//   9 reach over the wall (night 1), 10 swat, 11 knot-tie, 12 thrown over the ridge, 13 the far dust plume, 14 the comedy run,
//   15 the grow (k 0.6), 16 the giant shadow, 17 the light column, 18 the hook crouch on the crest, 19 rest hand open/closed,
//   20 pound (night 2), 21 stomp impact
//  clips: 0 walk + footstep shakes (square, low lens), 37 the fist-grab + lift, 35 the throw + plume, 8 look + turn + run
import { square20 } from '../story/m20/square20.js';
import { roles20 } from '../story/m20/roles20.js';
import { stompers20 } from '../story/m20/stompers20.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, camera } = E;
  square20(E, {}); roles20(E); stompers20(E);
  if (SET.desatWorld) SET.desatWorld();
  const sq = SET.sq, MAP = SET.MAP, LOG = {}, ST = SET.stompers20;
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;
  const stand = (id, p, P, o = {}) => { if (!CH[id]) return; S(id, p, o.yaw ?? face(p, P), { t: o.t || 0, face: o.face || 'normal', calm: true, ...(o.pose || {}) });
    if (o.role) SET.role20(id, o.role, o.ro || {}); else SET.role20(id, null);
    if (SET.groundFeet && !o.noGround) SET.groundFeet(id); };
  const lens = (P, L, fov = 85) => { camera.up.set(0, 1, 0); camera.position.copy(P); camera.lookAt(L); camera.fov = fov; camera.updateProjectionMatrix(); };
  const wallTopAt = x => { let best = null; for (const w of SET.walls20) { const b = new THREE.Box3().setFromObject(w); if (x >= b.min.x - 0.5 && x <= b.max.x + 0.5) best = b; } return best ? v3(x, best.max.y, best.max.z) : sq(x, 4, -28.4); };
  const L0 = v => v; // (lens helpers below)
  const views = {
    // ---------------------------------------------------------------- the turnaround (day): front / side / back
    1: { look: 'fday', run(t) { SET.marks20('day1'); const s = ST[0]; SET.stompStand20(s, { p: sq(10, 0.02, -6), yaw: -0.4, t: 1.3, glow: 0.5 });
        stand('dan', sq(1.5, 0.02, 6), sq(10, 10, -6), { face: 'scared', t }); stand('v29', sq(3.6, 0.02, 7), sq(10, 10, -6), { face: 'scared', t: t + 0.5, role: 'brick' });
        return [sq(-12, 4, 21), sq(8, 12, -6)]; } },
    2: { look: 'fday', run(t) { SET.marks20('day1'); const s = ST[0]; SET.stompStand20(s, { p: sq(10, 0.02, -6), yaw: -PI / 2, t: 2.1, glow: 0.5 });
        stand('dan', sq(6, 0.02, 8), sq(10, 10, -6), { face: 'scared', t });
        return [sq(11, 4, 22), sq(10, 12, -6)]; } },
    3: { look: 'fday', run(t) { SET.marks20('day1'); const s = ST[0]; SET.stompStand20(s, { p: sq(10, 0.02, -6), yaw: PI - 0.5, t: 3.0, glow: 0.5 });
        return [sq(-8, 5, 21), sq(9, 12, -6)]; } },
    // ---------------------------------------------------------------- the night silhouette: only the cracks read
    4: { look: 'fnight', moon: 0.75, night: 1, run(t) { SET.marks20('night2'); const s = ST[1]; SET.stompStand20(s, { p: sq(14, 0, -44), yaw: -0.25, t: 0.7, glow: 1.0 });
        stand('dan', sq(12, 0.02, -19), sq(14, 12, -44), { face: 'scared', t });
        return [sq(19, 1.8, -8), sq(14, 12, -44)]; } },
    // ---------------------------------------------------------------- the walk mid-stride (day, low): a footprint dust puff behind
    5: { look: 'fday', run(t) { SET.marks20('day1'); const s = ST[0]; SET.stompWalk20(s, { from: sq(13, 0.02, -22), yaw: -0.08, t: 3.0, speed: 3.2, step: 4.0 });
        stand('dan', sq(-4, 0.02, 6), sq(12, 10, -10), { face: 'scared', t });
        return [sq(-10, 1.6, 18), sq(11, 9, -11)]; } },
    // ---------------------------------------------------------------- the grab + lift (night, full moon): wide, after the lift
    6: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { walk: false }); const s = ST[0];
        SET.stompGrab20(s, { p: sq(10, 0.02, -8), yaw: -0.3, t: 4.0, kid: 'v29', kidAt: sq(9, 0.02, 4) });
        stand('dan', sq(-3, 0.02, 9), sq(10, 14, -8), { face: 'scared', t });
        return [sq(-12, 3.0, 20), sq(8, 13, -4)]; } },
    7: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { walk: false }); const s = ST[0];
        const r = SET.stompGrab20(s, { p: sq(10, 0.02, -8), yaw: -0.3, t: 2.3, kid: 'v29', kidAt: sq(9, 0.02, 4) });
        const C = r.C; return [C.clone().add(v3(-6.5, 0.5, 6.5)), C.clone().add(v3(0, 0.6, 0))]; } },
    // ---------------------------------------------------------------- reach over the wall (night 1, half moon)
    9: { look: 'fnight', moon: 0.5, night: 1, run(t) { SET.marks20('night1'); const s = ST[2]; const top = wallTopAt(sq(12, 0, 0).x);
        SET.stompReach20(s, { p: sq(13, 0, -36.5), yaw: -0.1, t: 1.9, wallTop: top, target: top.clone().add(v3(-1, 4.0, 3.5)), glow: 1 });
        const g = MAP.WallGaps.filter(p => Math.abs(p.x - sq(12, 0, 0).x) < 14); g.forEach((p, k) => stand(['v28', 'v30', 'v31'][k], p.clone(), p.clone().add(v3(0, 0, 10)), { yaw: PI, t: t + k, role: 'brick' }));
        stand('dan', sq(9, 0.02, -19), sq(12, 4, -30), { face: 'brave', t });
        return [sq(6.5, 2.2, -8), sq(12, 9, -33)]; } },
    // ---------------------------------------------------------------- swat (a Puff kid in the air)
    10: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { walk: false }); const s = ST[1]; const tgt = sq(-5, 5.5, 3);
        SET.stompSwat20(s, { p: sq(-10, 0.02, -8), yaw: 0.4, t: 0.72, target: tgt, at: 0.8, side: 'L' });
        stand('v35', sq(-5, 0.02, 3), sq(10, 2, 20), { face: 'scared', t, role: 'puff', ro: { float: 3.2 } });
        return [sq(10, 3, 20), sq(-7, 8, -2)]; } },
    // ---------------------------------------------------------------- knot-tie: two Stretch kids' arms
    11: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { walk: false }); const s = ST[1];
        stand('v34', sq(-14, 0.02, 5), sq(6, 4, 21), { face: 'scared', t, role: 'stretch', ro: { extR: 6 } });
        stand('v31', sq(-3, 0.02, 5), sq(6, 4, 21), { face: 'scared', t, role: 'stretch', ro: { extL: 6 } });
        const r = SET.stompKnot20(s, { p: sq(-8.5, 0.02, -7), yaw: 0.15, t: 1.5, kids: ['v34', 'v31'] }); LOG.knot = r.knot;
        return [sq(6, 3, 21), sq(-8, 8, 0)]; } },
    // ---------------------------------------------------------------- thrown over the ridge + the far plume
    12: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { walk: false }); const s = ST[0];
        const from = sq(0, 40, -40), to = sq(10, SET.ridgeY(10, -330), -330);
        SET.stompThrown20(s, { t: 1.4, from, to, dur: 2.6, apex: 70 });
        return [sq(10, 3, 20), sq(5, 60, -150)]; } },
    13: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { walk: false }); const s = ST[0];
        const from = sq(0, 40, -40), to = sq(10, SET.ridgeY(10, -330), -330);
        SET.stompThrown20(s, { t: 5.0, from, to, dur: 2.6, apex: 70 });
        return [sq(10, 3, 20), sq(8, 60, -200)]; } },
    // ---------------------------------------------------------------- the comedy run up the mountain (from behind)
    14: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { walk: false }); ST.forEach(s => (s.visible = false));
        [[-30, -60], [-10, -66], [12, -62], [32, -58]].forEach(([x, z], k) => SET.stompLookRun20(ST[k], { p: sq(x, 0, z), yaw: 0, t: 3.4 + k * 0.17, up: sq(0, 50, 10), other: sq(x + (k % 2 ? -20 : 20), 22, z) }));
        return [sq(10, 5, 10), sq(0, 22, -90)]; } },
    // ---------------------------------------------------------------- the grow (k 0.6): Daniel past the roofs
    15: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { walk: false }); const s = ST[0]; SET.stompStand20(s, { p: sq(14, 0.02, -14), yaw: -0.6, t: 1 });
        stand('dan', sq(-2, 0.02, -6), sq(5, 3, 40), { face: 'happy', t }); const sc = SET.grow20('dan', 0.62);
        stand('v29', sq(3, 0.02, 14), sq(5, 3, 40), { face: 'scared', t, role: 'brick' });
        LOG.grow = sc; return [sq(7, 2.4, 22), sq(0, 14, -6)]; } },
    // ---------------------------------------------------------------- the giant shadow (28): low behind the Door looking south
    16: { look: 'fnight', moon: 1, night: 0.3, run(t) { SET.marks20('night3', { walk: false }); ST.forEach(s => (s.visible = false));
        stand('dan', sq(2, 0.02, -6), sq(18, 2, 29), { face: 'brave', t, pose: { walk: 2.0, run: 1 } }); for (const l of SET.lanterns20) l.visible = false;
        const s = ST[1]; SET.stompHoldAt20(s, { p: sq(21.5, 0.02, 6), yaw: -PI / 2, t: 1, wrist: sq(15, 14, 3), kid: 'v29' });
        SET.doorState20({ hot: 1.2, leak: 4, bulge: 0.8 });
        SET.giantShadow20(1, { aim: sq(16, 5, 30) });
        return [sq(-6, 1.0, -20), sq(16, 5.5, 30)]; } },
    // ---------------------------------------------------------------- the light column (31): side view
    17: { look: 'fnight', moon: 1, night: 0.5, run(t) { SET.marks20('night3', { walk: false }); ST.forEach(s => (s.visible = false));
        stand('dan', sq(8, 0.02, -2), sq(0, 2, -12), { face: 'shock', t }); SET.doorState20({ hot: 1.5, leak: 5, bulge: 1 });
        const ch = CH.dan; ch.g.updateMatrixWorld(true); const chest = ch.g.localToWorld(v3(0, 0, 0)).add(v3(0, 1.45, 0));
        SET.lightColumn20(1, { to: chest, grow: 1, t });
        return [sq(-10, 2.0, 10), sq(3, 3.0, -7)]; } },
    // ---------------------------------------------------------------- the hook: crouched on the crest, rising (FULL moon)
    18: { look: 'fnight', moon: 1, run(t) { SET.marks20('hook', { glow: 1.6 }); const L2 = SET.S20.MARKS.hook;
        L2.forEach(([x, z], k) => { const p = sq(x, 0, z); p.y = SET.gy20(p.x, p.z); SET.stompRise20(ST[k], { p, yaw: (k - 1) * 0.2, t: 0.55 + 0.25 * k, dur: 1.2 }); });
        return [sq(8, SET.ridgeY(8, -205) + 12, -205), sq(4, SET.ridgeY(4, -283) + 14, -283)]; } },
    // ---------------------------------------------------------------- hands close: the left open (swat shape), the right a fist
    19: { look: 'fday', run(t) { SET.marks20('day1'); const s = ST[0]; const p = sq(0, 0.02, -2);
        SET.stompRig20(s, { p: sq(8, 0.02, -6), yaw: -0.3, t: 1, arms: { L: { fk: { arm: [-1.3, 0, -0.2], fore: [-0.4, 0, 0] }, hand: { curl: 0.05, spread: 0.4, thumb: [0.1, 0] } }, R: { fk: { arm: [-1.3, 0, 0.2], fore: [-0.4, 0, 0] }, hand: { curl: [1.45, 1.5, 1.2], thumb: [1.0, 0.7] } } } });
        const f = v3(Math.sin(-0.3), 0, Math.cos(-0.3)), p0 = sq(8, 0, -6);
        return [p0.clone().addScaledVector(f, 22).setY(p0.y + 8), p0.clone().addScaledVector(f, 8).setY(p0.y + 9)]; } },
    // ---------------------------------------------------------------- pound the wall (night 2, three-quarter moon)
    20: { look: 'fnight', moon: 0.75, night: 1, run(t) { SET.marks20('night2'); const s = ST[1], top = wallTopAt(sq(-10, 0, 0).x);
        SET.stompPound20(s, { p: sq(-10, 0, -41), yaw: 0, t: 0.75, target: top, hits: [0.8, 1.9] });
        const g = MAP.WallGaps.filter(p => Math.abs(p.x - sq(-8, 0, 0).x) < 14); g.forEach((p, k) => stand(['v28', 'v30', 'v31'][k], p.clone(), p.clone().add(v3(0, 0, 10)), { yaw: PI, t: t + k, role: 'brick', ro: { crack: 1 } }));
        return [sq(-15, 2.0, -9), sq(-10, 9, -34)]; } },
    // ---------------------------------------------------------------- stomp (impact 0.08 s ago: dust + cobbles jumping)
    21: { look: 'fday', run(t) { SET.marks20('day1'); const s = ST[0]; SET.stompStomp20(s, { p: sq(14, 0.02, -12), yaw: -0.5, t: 1.3, at: 0.9 });
        stand('dan', sq(-4, 0.02, -2), sq(14, 10, -12), { face: 'scared', t });
        return [sq(-9, 1.8, -5), sq(12, 3.5, -11)]; } },
    22: { look: 'fnight', moon: 1, night: 0.3, run(t) { views[16].run(t); return [sq(-14, 42, -26), sq(8, 0, 10)]; } },
    23: { look: 'fnight', moon: 1, night: 1, run(t) { views[11].run(t); const K = LOG.knot || sq(-8, 11, 1); return [K.clone().add(v3(3, -3, 9)), K.clone().add(v3(0, -1, 0))]; } },
    24: { look: 'fnight', moon: 1, night: 1, run(t) { SET.marks20('night3', { walk: false }); const s = ST[1]; const tgt = sq(-5, 5.5, 3);
        SET.stompSwat20(s, { p: sq(-10, 0.02, -8), yaw: 0.4, t: 0.79, target: tgt, at: 0.8, side: 'L' });
        stand('v35', sq(-5, 0.02, 3), sq(10, 2, 20), { face: 'scared', t, role: 'puff', ro: { float: 3.2 } });
        return [sq(6, 4, 16), sq(-5, 7, 1)]; } },
    26: { look: 'fnight', moon: 1, night: 0.3, run(t) { views[16].run(t); return [sq(-6, 5, -8), sq(16, 6, 30)]; } },
    27: { look: 'fnight', moon: 1, night: 0.3, run(t) { views[16].run(t); CH.dan.g.visible = false; return [sq(-6, 5, -8), sq(16, 6, 30)]; } },
    28: { look: 'fnight', moon: 1, night: 0.3, run(t) { views[16].run(t); CH.dan.g.visible = false; return [sq(-14, 42, -26), sq(8, 0, 10)]; } },
    29: { look: 'fday', run(t) { SET.marks20('day1'); ST.forEach(s => (s.visible = false)); SET.stompImpact20(0.3, sq(14, 0.02, 8), { amp: 1.2 }); SET.stompImpact20(1.0, sq(20, 0.02, 2), { amp: 1.2 });
        return [sq(14, 2.2, 22), sq(15, 1.5, 6)]; } },
    25: { look: 'fnight', moon: 1, night: 0.3, run(t) { views[16].run(t); SET.giantShadow20(1, { aim: sq(14, 4, 30), ambient: 0.0 }); return [sq(-14, 42, -26), sq(8, 0, 10)]; } },
    // ================================================================ CLIPS (time-driven)
    // line 0 (7.6 s): the heavy walk across the square toward the lens, footstep shakes + dust + jumping cobbles
    0: { look: 'fday', clip: true, run(t) { SET.marks20('day1'); const s = ST[0];
        const r = SET.stompWalk20(s, { from: sq(17, 0.02, -24), yaw: -0.06, t: t + 0.3, speed: 3.2, step: 4.0 });
        stand('dan', sq(3, 0.02, 15), r.p, { face: 'scared', t });
        LOG.steps0 = SET.stompSteps20({ from: sq(17, 0.02, -24), yaw: -0.06, speed: 3.2, step: 4.0 }, 8).map(x => x.toFixed(2)).join(' ');
        return [sq(5, 1.7, 23 - 0.2 * t), r.p.clone().add(v3(-1, 7.5, 0))]; } },
    // line 37 (7 s): the grab + lift + hold
    37: { look: 'fnight', moon: 1, night: 1, clip: true, run(t) { SET.marks20('night3', { walk: false }); const s = ST[0];
        if (t < 1.1) stand('v29', sq(9, 0.02, 4), sq(10, 12, -8), { face: 'scared', t, role: 'brick', yaw: face(sq(9, 0, 4), sq(-10, 0, 20)) });
        const r = SET.stompGrab20(s, { p: sq(10, 0.02, -8), yaw: -0.3, t, kid: 'v29', kidAt: sq(9, 0.02, 4) });
        stand('dan', sq(-9, 0.02, 13), sq(10, 14, -8), { face: 'scared', t });
        const k = Math.min(1, t / 4), C = r.C;
        return [sq(4 - 7 * k, 2.6 + 9 * k, 18 - 3 * k), sq(9, 1.5, 4).lerp(C, Math.min(1, t / 1.6)).add(v3(0, 1.5 + 2.5 * k, 0))]; } },
    // line 35 (5.2 s): thrown over the ridge, the plume
    35: { look: 'fnight', moon: 1, night: 1, clip: true, run(t) { SET.marks20('night3', { walk: false }); const s = ST[0];
        const from = sq(0, 40, -40), to = sq(10, SET.ridgeY(10, -330), -330);
        SET.stompThrown20(s, { t: t + 0.2, from, to, dur: 2.6, apex: 70 });
        return [sq(10, 3, 20), sq(5, 40 + 6 * t, -160)]; } },
    // line 8 (5 s): the four look up, at each other, turn and run
    8: { look: 'fnight', moon: 1, night: 1, clip: true, run(t) { SET.marks20('night3', { walk: false }); ST.forEach(s => (s.visible = false));
        [[-30, -60], [-10, -66], [12, -62], [32, -58]].forEach(([x, z], k) => SET.stompLookRun20(ST[k], { p: sq(x, 0, z), yaw: 0, t: t - 0.2 + k * 0.17, up: sq(0, 52, 6), other: sq(x + (k % 2 ? -20 : 20), 22, z) }));
        return [sq(4, 10 + 0.2 * t, -23 + 0.4 * t), sq(0, 15 - 0.3 * t, -66)]; } },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, tt) => {
      const [P0, L0] = [sq(0, 3, 20), sq(0, 3, 0)]; look(v.look, L0);
      SET.night20(v.night || 0); if (v.moon && SET.moon20) SET.moon20(v.moon); SET.ridgeNight20(v.look === 'fnight' ? 0.5 : 1);
      SET.doorState20({}); for (const l of SET.lanterns20) l.visible = true; SET.doorLight20(0);
      const [P, L] = v.run(tt);
      cam(); lens(P, L, v.fov || 85);
      if (!LOG[i]) { LOG[i] = 1; const out = [];
        for (const s of ST) { if (!s.visible) continue; s.updateMatrixWorld(true); const J = s.userData.J;
          // the sole: every foot vertex in its lowest 0.35 m (foot-local), world gap to the ground under it: min..max
          const fb = sd => { const m = J['Foot' + sd]; let lo = Infinity, hi = -Infinity; m.traverse(n => { if (!n.isMesh) return; const P = n.geometry.attributes.position; n.geometry.computeBoundingBox(); const y0 = n.geometry.boundingBox.min.y;
              for (let i = 0; i < P.count; i += 3) { if (P.getY(i) > y0 + 0.35) continue; const w = v3(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(n.matrixWorld); const d = w.y - SET.gy20(w.x, w.z); lo = Math.min(lo, d); hi = Math.max(hi, d); } });
            return lo.toFixed(2) + '..' + hi.toFixed(2); };
          const bb = new THREE.Box3().setFromObject(s); out.push(`${s.name} h ${(bb.max.y - bb.min.y).toFixed(1)} feet ${fb('L')}/${fb('R')}`); }
        if (CH.v29 && CH.v29.g.visible) { const k = CH.v29; k.g.updateMatrixWorld(true); const hb = new THREE.Box3().setFromObject(k.P.HeadMesh || k.g); out.push('kyle head y ' + hb.min.y.toFixed(2) + '..' + hb.max.y.toFixed(2)); }
        console.warn('VIEW', i, out.join(' | '), LOG.grow ? 'grow ' + LOG.grow.toFixed(2) : '', LOG.steps0 || ''); }
    };
    T.SUB[i] = [{ tag: 't', P: [0, 3, 20], L: [0, 3, 0], drift: 0 }];
  }
}
