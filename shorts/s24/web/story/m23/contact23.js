// s23 CONTACT BEATS with the creatures (model review 2): the parrot + a person posed TOGETHER and MEASURED, so an act never has to
// combine SET.held23 + PAR.carry by hand (review23_1: Pike's head went 0.22 m into the parrot's belly, the toes 0.26 m into Zoe,
// the strike body 0.12 m through Zoe / 0.2 m through Mia). Installed by creatures23(E, T23) (m23/creature23.js); pure functions of
// their arguments (call every frame). Each returns its measures; every clearance is metres (>= 0 = apart).
//   SET.talonGrab23(id, C, ry, t, o)   HELD AROUND THE TORSO (0, 10, 13, 15, 34): the person's torso centre at C (world), the parrot
//                                      facing ry above. o.face (rad, the person's facing relative to the parrot, default 0), o.arms
//                                      ('limp' default: the arms down inside the toes; 'up' / 'reach' keep the arms out of the grip),
//                                      o.tilt (1.1 default: carried slanted like prey, legs trailing, the head clear of the toes; 0 =
//                                      hanging upright: then the toes sit round the chest beside the head, it reads as a HEAD grab),
//                                      o.kick, o.mood (face), o.close (0..1, default 1), o.pitch, o.low (0.45: the toes wrap the lower
//                                      55 % of the torso). The DROP (parrot hip -> torso) is solved per person (scan + bisection) so the
//                                      head clears legs / feet / toes >= o.headGap (0.01 m) and no toe is inside the torso + arms box.
//                                      Returns { drop, head, gl, gr (toe clearance L / R), pose }
//   SET.talonStrike23(at, ry, t, u, o) THE STRIKE ON A COVER (0, 10, 13): PAR.strike at `at`; o.avoid = [ids] standing near: the body
//                                      is pushed back along its own axis (max 1.2 m, legs re-reach the cover) until every avoided part
//                                      is >= o.gap (0.05 m) clear, solved once on the planted pose (u = 1) and kept for all u. o.face = an id or a world point: ry is turned to FACE it (the body
//                                      lands on the far side of the cover). Returns { ry, push, clear }
//   SET.hangClaw23(id, pose, t, o)     HANGING FROM THE CLAW (31-32): pose = a parrot pose object (PAR.burst(...).pose etc.); the person
//                                      hangs by both hands from under foot o.side ('R'), the toes CLOSED round the hands (a grip box on
//                                      the hands only, the head avoided). Returns { feet (world y of the soles), grip (toe clearance) }
export function contact23(E, PAR, WORM) {
  const { THREE, v3, SET, CH } = E; const PI = Math.PI;
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const PARTS = ['Head', 'Torso', 'LegL', 'LegR', 'ArmL', 'ArmR'];
  const clearOf = (id, parts = PARTS) => { let m = Infinity, at = ''; for (const k of parts) { const r = PAR.obbClear(SET.partBox(id, k)); if (r.m < m) { m = r.m; at = k + '/' + r.at; } } return { m, at }; };
  SET.parClear23 = clearOf;

  // the smallest x in [lo, hi] with ok(x) (bisection, 14 steps): continuous in the inputs, so the solved offsets never snap frame to frame
  const least = (ok, lo, hi) => { if (ok(lo)) return lo; if (!ok(hi)) return hi; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; } return hi; };

  SET.talonGrab23 = (id, C, ry, t, o = {}) => {
    SET.held23(id, C, ry + (o.face ?? 0), t, { arms: o.arms ?? 'limp', kick: o.kick ?? 0.5, face: o.mood, headX: o.headX, tilt: o.tilt ?? 1.1 });
    CH[id].g.updateMatrixWorld(true); PAR.root.userData.qaHeldBy = id;
    const B = PAR.heldBox(id, o.arms && o.arms !== 'limp' ? ['Torso'] : ['Torso', 'ArmL', 'ArmR']), HB = PAR.heldBox(id, ['Head']);
    const need = o.headGap ?? 0.01, close = o.close ?? 1; let pose = null, head = 0, gl = 0, gr = 0;
    const run = (drop, pad, ahead = 0.15) => { const k = { ry, pitch: o.pitch ?? 0.85, bodyY: 2.0, drop, ahead };
      // the toes wrap the LOWER part of the torso (+ arms) box (low = 0.45: its lower 55 %), pad m wider + deeper: the feet sit at the waist,
      // so the toes curl round the belly, far below the head (review23_1: at the chest the toes closed round the head)
      const lo = o.low ?? 0.45, up = B.ax[1], c = B.c.clone().addScaledVector(up, -lo * B.h[1]);
      const box = { c, ax: B.ax, h: B.h.map((h, i) => i === 1 ? h * (1 - lo) : h + pad) };
      pose = PAR.carry({ ...k, p: PAR.carryP(C, k), t, box, close, avoid: [HB], beak: o.beak, live: o.live ? id : null }); PAR.pose(pose);   // (fix23, o.live: his REAL part boxes at pose time are obstacles for the legs + toes (Pike's grabs; opt-in: Mia's hold has its toes ON her arms by design)
      head = clearOf(id, ['Head']).m; gl = PAR.gripClear('L', B); gr = PAR.gripClear('R', B); };
    const drop0 = o.drop ?? 2.35, ahead = o.ahead ?? 0.15;
    // the DROP (parrot hip -> torso): scanned upward from drop0 in 5 cm steps for the FIRST drop where the head is clear (legs, feet,
    // toes: >= need) AND no toe is inside the torso box, then bisected inside that step (continuous: no frame-to-frame snap). The
    // clearance is not monotonic in the drop (the toes pass the head on the way up), so a plain bisection is wrong.
    const ok = d => { run(d, 0, ahead); return head >= need && Math.min(gl, gr) >= -0.005 && Math.max(gl, gr) <= (o.reach ?? 0.08); };   // toes ON the torso: not inside, not off it
    let drop = null, prev = drop0;
    if (ok(drop0)) drop = drop0; else for (let d = drop0 + 0.05; d <= 4.0 + 1e-6; d += 0.05) { if (ok(d)) { drop = least(ok, prev, d); break; } prev = d; }
    if (drop == null) { let best = -Infinity; for (let d = drop0; d <= 4.0; d += 0.05) { run(d, 0, ahead); const sc = Math.min(head, Math.min(gl, gr), (o.reach ?? 0.08) - Math.max(gl, gr)); if (sc > best) { best = sc; drop = d; } } }
    const pad = 0;
    run(drop, pad, ahead);
    return { ahead: +ahead.toFixed(3), drop: +drop.toFixed(3), head: +head.toFixed(3), gl: +gl.toFixed(3), gr: +gr.toFixed(3), pad: +pad.toFixed(3), pose }; };

  SET.talonStrike23 = (at, ry, t, u, o = {}) => {
    if (o.face) { const q = typeof o.face === 'string' ? CH[o.face].g.position : o.face; ry = Math.atan2(-(q.x - at.x), -(q.z - at.z)); }
    const ids = o.avoid || [], gap = o.gap ?? 0.05, F = fwdOf(ry);
    let pose = null, clear = Infinity;
    // push = the body slid back along its axis (the legs re-reach the cover); up = the neck + head raised (looking over a person)
    const run = (push, up) => { pose = PAR.strike({ at, ry, t }, u); pose.p = pose.p.clone().addScaledVector(F, -push);
      if (up) { pose.neck = [(pose.neck?.[0] ?? 0) - 0.7 * up, pose.neck?.[1] ?? 0]; pose.head = [(pose.head?.[0] ?? 0) - 0.6 * up, 0, 0]; }
      PAR.pose(pose); clear = Infinity; for (const id of ids) clear = Math.min(clear, clearOf(id).m); return clear >= gap; };
    // solved on the PLANTED pose (the strike's end, u = 1) and kept for every u: one offset for the whole strike, so the body never
    // jumps when a clearance test flips mid-swoop (qa22 review23_1: a 0.77 m one-frame snap when it was solved per frame)
    const uu = u; u = 1; const push = least(x => run(x, 0), 0, o.maxPush ?? 1.2), up = least(x => run(push, x), 0, 1); u = uu;
    run(push, up);
    return { ry, push: +push.toFixed(3), up: +up.toFixed(3), clear: +clear.toFixed(3), pose }; };

  SET.hangClaw23 = (id, pose, t, o = {}) => {
    const side = o.side ?? 'R'; PAR.pose(pose); const hp = PAR.hangPoint(side);
    SET.hangFrom23(id, hp, t, { arms: 'both', ry: o.ry, below: o.below ?? 0.08, face: o.mood, kick: o.kick });
    PAR.root.userData.qaHeldBy = id;
    const HB = PAR.heldBox(id, ['ArmL', 'ArmR']); const hb = { c: HB.c.clone().addScaledVector(HB.ax[1], HB.h[1] * 0.75), ax: HB.ax, h: [HB.h[0], HB.h[1] * 0.25, HB.h[2]] };
    const legs = { ...(pose.legs || {}) }; legs[side] = { ...(legs[side] || {}), grip: { box: hb, close: 1, avoid: [PAR.heldBox(id, ['Head'])] } };
    PAR.pose({ ...pose, legs });
    return { feet: SET.footY(id), grip: +PAR.gripClear(side, hb).toFixed(3) }; };
}
