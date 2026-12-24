// s15 "Never Stop Running" - ACT 1 (engine lines 0-13 = docs/shotlist.md S01-S25): the running town (the hook: Daniel, the
// wheeled houses, the pushers and the red wall in one shot, CRASH "running"), the turning wheel, the eat / push gags, the wall
// as big as the sky (CRASH "monster"), the dark shape at the edge of the dust (Grandpa in black, never a face), the rule and the
// top hat the dust swallows, Daniel's red glasses, Mia asks Dad why, Dad's no-answer + the sepia "Grandma's grandma" convoy, Dad
// at the first house's bar (never stopped), the flashback of Grandpa's knee + the dust swallowing him, the whistle lesson
// (two short, one long), Dad hasn't smiled since, the baker's bread thrown into the wall at night, the steepest hill + Mia
// piggyback on Daniel.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 13], shots: { i: fn }, sub: { i: [sub-shots] } })
// The world / convoy / cloud / looks / helpers / install loop are the shared rig (web/story/rig15.js, docs/ACT_NOTES.md); the shot
// specs are web/test/sl15.js's lines 0-13 with its pacing DROPs applied (1:sleep, 3:faster, 6:why, 9:behind, 10:two: the shot
// before holds over their words and takes their beats). Everything is a pure function of story time.
// Crash-ins here: L0 "running", L2 "monster". Pushes: "wheels", "houses", "never#1", "red" (L5), "rule", "first", "one", "since".
import { rig15 } from './rig15.js';
export default function act1(E) {
  const { v3, PI, SET, CH, B, clamp } = E;
  const R15 = rig15(E);
  const { MO, MOT, K, Wd, CV, hat, lamp, W, sm, lerp, R, RY, RYd, TAN, RT, gy, head, hinfo, fwd, faceL, rel, tiltUp, D0, DF, DD,
    sT, sC, PIG, dadGrip, dadPush, sp, run, danRun } = R15;
  const LN = {};
  // after cam(): hide any extra (not the named cast / Dad) whose body is within r of the lens (runners overtaking the lens)
  const KEEP = new Set(['dan', 'mia', 'gpa', 'dad', 'baker', 'mom']);
  const clearLens = r => { const c = E.camera.position; for (const ch of Object.values(CH)) { if (!ch.g.visible || KEEP.has(ch.id)) continue;
    const p = ch.g.position; if (Math.hypot(p.x - c.x, p.z - c.z) < r) ch.g.visible = false; } };
  // held props (cast14/15 pools: the bread in a runner's hand, a stick) are world objects, not children of the character: when the
  // declutter / clearLens hides a runner, his loaf stayed floating in the air. Hide every visible held prop whose nearest
  // character is hidden.
  const chars = Object.values(CH);
  // hunt1: the lens never inside a verge prop. farm15 (signboards, haybales, rocks...) is static: on every act1 frame (lines 0-13) a
  // prop whose box is within 0.9 of the lens is hidden for that render only (the hook's 'wheel' lens passed through the DON'T
  // STOP signboard's post at 3.2 s). Restored before every render, so frames of the other acts never see it hidden.
  const farmB = (() => { const f = R15.Wd.farm; if (!f) return []; f.updateMatrixWorld(true); return f.children.map(o => ({ o, b: new E.THREE.Box3().setFromObject(o) })); })(), hidF = [];
  { const prevBR = E.scene.onBeforeRender; E.scene.onBeforeRender = (...a) => { if (prevBR) prevBR(...a); while (hidF.length) hidF.pop().visible = true;
      if (!(E.CUR.i >= 0 && E.CUR.i <= 13)) return; const c = E.camera.position; for (const q of farmB) if (q.o.visible && q.b.distanceToPoint(c) < 0.9) { q.o.visible = false; hidF.push(q.o); } }; }
  const orphanProps = () => { for (const o of E.world.children) { if (!o.visible || o.userData.reach === undefined) continue; let best = null, bd = 1e9;
      for (const ch of chars) { const p = ch.g.position, d = Math.hypot(p.x - o.position.x, p.z - o.position.z); if (d < bd) { bd = d; best = ch; } }
      if (best && !best.g.visible && bd < 2.5) o.visible = false; } };

  // ============================================================================================ L0 HOOK
  // Daniel running at the front-left verge toward a low lens, the town (wheeled houses, pushers) pouring after him, the wall
  // towering behind; CRASH "running" onto his face (red lenses). "Even": a low side lens on A1's turning front wheel.
  LN[0] = { look: 'd15day', lookOf: tag => tag === 'wheel' ? 'd15hill' : 'd15day', cloud: 1, post:   // hunt1: 'wheel' on d15hill (the clip dipped to luma 63 as the wheel filled the frame)
     () => clearLens(2.4), stage: (t) => ({ s: danRun(t) }), subs: [
    // r2: starts WIDE (Daniel full figure, lane A's wheeled houses + pushers pouring after him, the wall over them all), the
    // lens on his line so the crash ends on his face (eyes ~42 %), never through it
    sp('hook', 0, (A, t) => rel(head('dan'), A.s, 5.5, -2.2, 0.35, 0, 0, -0.5),
      { beats: [B.crashIn('running', 0.32, { lead: -0.1, dur: 0.55 })], drift: D0 }),
    sp('wheel', 'even', (A, t) => { const F = CV.houseFrame('A1', t), w = F.pos.clone().addScaledVector(F.Z, 2.55).addScaledVector(F.X, MO.HOUSE.W / 2 + 0.42); w.y += 1.2;
      return { P: w.clone().addScaledVector(F.X, 3.6).addScaledVector(F.Z, 2.0).add(v3(0, -0.6, 0)), L: w.clone().addScaledVector(F.Z, -0.8).add(v3(0, 0.4, 0)) }; },
      { beats: [B.push('wheels', 0.8, 0.6)] }),
  ] };

  // ============================================================================================ L1 the gags
  // the eater v3 (+ v7 asleep while running beside him), a man carrying his sleeping kid (v12 + v28, the dropped 'sleep' alternate:
  // still staged so the convoy reads), the pushers at A2's bar
  LN[1] = { look: 'd15day', cloud: 1, post: (t, tag) => tag === 'push' && clearLens(2.4), stage: (t) => { const s = sT(t) + 3.5;
    SET.eatRun('v3', R(s, 10.4), RY(s), s, t, { face: 'happy' }); SET.run('v7', R(s - 1.4, 12.0), RY(s), s - 1.4, t, { sleep: 1 });
    const s2 = sT(t) - 6.5; SET.carrySleep('v12', 'v28', R(s2, 10.6), RY(s2), s2, t, {}); danRun(t);
    return { s, s2 }; }, skip: ['v3', 'v7', 'v12', 'v28'], keep: ['v3', 'v7', 'v12', 'v28'], subs: [
    // hunt1: frontal (was az -28: her bread arm crossed her face on every frame; from her left the swinging arm did)
    sp('eat', 'we', (A, t) => faceL('v3', 0.11, 0, 0.02, { at: head('v3').lerp(head('v7'), 0.3) })),
    // r2: square from the left verge onto A2's bar: both pushers in profile leaning in, the house's back wall over them
    // hunt1: low off the left verge, 1.5-2.5 u behind A2's bar: both pushers leaning in, their whole figures (was high + far behind)
    sp('push', 'the', (A, t) => ({ P: R(sT(t) - 19.5, -7.6, 2.6), L: R(sT(t) - 17.0, -3.9, 1.2) }), { beats: [B.push('houses', 0.85, 0.6)] }),
  ] };

  // ============================================================================================ L2 the wall
  // from ahead of the town looking back over it, tilt up on "big as the sky"; CRASH "monster" into the folds
  // r4 'monster': low on the right verge behind the cart, the tail runners looking back (screaming) under the wall, L ~16 u out;
  // on "monster" a glow pulses deep inside the wall (the cloud's own inner-glow uniform: something is in there; never a shape)
  const glowIn = t => { const d = t - W(2, 'monster'); return 1.5 * (Math.exp(-(((d - 0.05) / 0.09) ** 2)) + 0.6 * Math.exp(-(((d - 0.38) / 0.13) ** 2))); };
  LN[2] = { look: 'd15day', cloud: 1, townOf: tag => tag === 'monster' ? { scream: -24 } : {},
    post: (t, tag) => { if (tag !== 'monster') return; clearLens(5.5); const r = R(sC(t) - 14, 4, 38); R15.CL.U.uGlowP.value.copy(r); R15.CL.U.uGlowI.value = glowIn(t); },
    stage: (t) => { danRun(t); return { s: sT(t) }; }, subs: [
    sp('cloud', 'because', (A, t) => tiltUp({ P: R(A.s + 14, -10.5, 3.0), L: R(A.s - 20, 0, 6) }, sm(W(2, 'big') - 0.1, W(2, 'sky') + 0.4, t), R(A.s - 20, 0, 24)), { drift: { ...DF, push: 0.04 } }),   // r3: L stays ~34 u out (the drift push is a fraction of |P-L|: a far L sank the lens under the hill)
    sp('monster', 'and', (A, t) => ({ P: R(A.s - 26, 12.8, 1.8), L: R(A.s - 40, 3, 5.0) }), { drift: DF, beats: [B.crashIn('monster', 0.72, { lead: -0.08, dur: 0.5 })] }),
  ] };

  // ============================================================================================ L3 the dark shape
  // Grandpa in black (cloak, swirl), limping at the edge of the base dust, kept > 18 u from the lens: no face. The tail looks back.
  // ('faster' dropped: this shot holds and takes its push.)
  LN[3] = { look: 'd15day', cloud: 1, post: () => clearLens(5.0), stage: (t) => { const g = R(sC(t) + 18, -2, 0); SET.limp('gpa', g, RY(sC(t) + 18), sC(t) + 18, t, {});
      SET.darkShape && SET.darkShape('gpa', 1); danRun(t); return { s: sT(t) }; }, town: { allBack: 1 }, subs: [
    sp('shape', 'sometimes', (A, t) => ({ P: R(sT(t) - 40, 13, 2.2), L: R(sC(t) + 18.5, -2, 1.5) }), { drift: DF, push: 0.12, shape: 'gpa', beats: [B.push('faster', 0.8, 0.5)] }),
  ] };

  // ============================================================================================ L4 the rule
  // high wide from above-front over the whole town, push on "never"; "If you stop": a top hat lying on the road, the base dust
  // rolling over it as the town pulls away
  const hatS = () => sT(W(4, 'if')) - 34;   // r3: 7 u further from the wall than sl15 (the lens behind it is never swallowed)
  LN[4] = { look: 'd15day', cloud: 1, stage: (t) => { if (hat) { const r = MO.roadAt(hatS(), 0.3); hat.visible = true; hat.position.set(r.x, MO.ground(r.x, r.z) + 0.02, r.z); hat.rotation.set(0.0, 0.7, 1.45); }
    danRun(t); return { s: sT(t) }; }, subs: [
    sp('rule', 'the', (A, t) => ({ P: R(A.s + 20, -14, 16), L: R(A.s - 12, 1, 0) }), { drift: DF, beats: [B.push('never#1', 0.85, 1.2)] }),
    // hunt1: the lens was 2.4 u on the CLOUD side of the hat: the base dust reached the lens first (lobes swept through it from
    // 20.8 s, a one-frame clear frame at 20.79). Now it is on the town side looking back at the hat and the wall, and it backs
    // away to stay 16 u ahead of the cloud front while the dust rolls over the hat
    sp('hat', 'if', (A, t) => { const sl = Math.max(hatS() + 2.4, sC(t) + 16); return { P: R(sl, 1.0, 0.75), L: R(hatS(), 0.3, 0.2) }; }, { drift: DD }),
  ] };

  // ============================================================================================ L5 Daniel
  LN[5] = { look: 'd15day', cloud: 1, stage: (t) => ({ s: danRun(t) }), subs: [
    sp('dan', "i'm", (A, t) => faceL('dan', 0.2, 32, 0.0), { beats: [B.push('red', 0.75, 0.6)], drift: DD }),
  ] };

  // ============================================================================================ L6-L7 Mia asks Dad
  // Mia runs beside Dad at A1's long bar, looking up at him; Dad answers without looking down. S13 'gg' = the sepia convoy 40 s
  // earlier (the same town, long ago).
  const miaDad = (t, o = {}) => { const { F, bar } = dadGrip(t); const p = bar.clone().addScaledVector(F.Z, -0.7).addScaledVector(F.X, 2.1); p.y = gy(p.x, p.z); const s = sT(t) - 7.0;   // hunt1: X 1.55 -> 2.1 (the bar end was at her head)
    SET.run('mia', p, RY(s), s, t, { face: o.face ?? 'worried', headX: -0.35, headY: 0.25, lean: 0.08 }); return { s, F }; };
  LN[6] = { look: 'd15day', cloud: 1, stage: (t) => { dadPush(t, { face: 'worried' }); danRun(t); return miaDad(t, { face: 'worried' }); }, skip: ['dad'], subs: [
    // r2: from the front-left, outside the bar's end: Mia nearest (her face 3/4 as she looks up at him), Dad above and behind her
    // hunt1: a close two-shot off Mia's left (was 4 u out: her face ~3 % of the frame, Dad behind his bar)
    sp('mia', 'my', (A, t) => faceL('mia', 0.11, 40, 0.12, { at: head('mia').lerp(head('dad'), 0.45), drop: 0.3 })),
  ] };
  LN[7] = { look: 'd15day', cloud: 1, lookOf: tag => tag === 'gg' ? 'd15sepia' : 'd15day', stage: (t, tag) => { if (tag === 'gg') return { s: sT(t - 40) };
    dadPush(t, { face: 'sad' }); danRun(t); return miaDad(t); }, skip: ['dad'], subs: [
    sp('dad', 'dad', (A, t) => faceL('dad', 0.2, 40, 0.05), { drift: DD }),
    sp('gg', "grandma's", (A, t) => ({ P: R(A.s + 3, 13.5, 3.2), L: R(A.s - 7, 2, 1.8) }), { drift: DF, tshift: -40 }),
    sp('dad2', 'so', (A, t) => faceL('dad', 0.19, -38, 0.1), { beats: [B.push('rule', 0.88, 0.6)], drift: DD }),
  ] };

  // ============================================================================================ L8 Dad at the first house
  LN[8] = { look: 'd15day', lookOf: tag => tag === 'boots' ? 'd15hill' : 'd15day', cloud: 1, stage:   // hunt1: the boots insert on d15hill (luma 65.8 at 80 %)
     (t) => { danRun(t); return { s: sT(t) }; }, subs: [
    sp('side', 'dad', (A, t) => ({ P: R(A.s - 8.6, -10.4, 2.2), L: R(A.s - 5.4, -3.9, 1.7) }), { drift: DF, beats: [B.push('first', 0.85, 1.0)] }),   // hunt1: closer (Dad was a speck over 40 % grass)
    sp('boots', 'he', (A, t) => { const { F } = dadGrip(t), f = CH.dad.g.position.clone(); f.y = gy(f.x, f.z);
      return { P: f.clone().addScaledVector(F.Z, 0.6).addScaledVector(F.X, 1.9).add(v3(0, 0.4, 0)), L: f.clone().addScaledVector(F.Z, 0.1).add(v3(0, 0.55, 0)) }; }, { drift: DD }),
  ] };

  // ============================================================================================ L9-L10 FLASHBACK (last year)
  // Grandpa (face SEEN: he is known; the reveal is that he IS the shape) running with his stick at the tail; the knee gives, he
  // limps, the town pulls away, the base dust swallows him. ('behind' dropped: 'knee' holds over "He fell behind".)
  const FB = 30;   // the flashback town = the motion 30 s earlier
  // hunt1: from "The cloud" he limps on at 1.4 u/s (his speed there) instead of catching up with the town again: the gap to the
  // lens (running with the town) grows from 3.6 to ~8 u by the cut and the wall closes on him
  const gpaS = t => { const tf = t - FB, k = sm(W(9, 'gave'), W(9, 'behind') + 0.6, t); return { s: sT(tf) - 33 - 5 * sm(W(9, 'he'), W(9, 'him'), t) - 2 * k, k }; };
  // the 'knee' close-up keeps him 4 u further from the wall (at sC+14 a dust-veil billboard's plane swept across his face at 37.1 s:
  // haze -> crisp in one frame); the 4 u are taken up across the cut to 'swallow'
  const gpaFB = (t, tag) => { const tf = t - FB, ta = W(9, 'the'), g = gpaS(Math.min(t, ta)); const s = (t > ta ? g.s + 1.4 * (t - ta) : g.s) + (tag === 'knee' ? 4 : 0); return { s, tf, k: gpaS(t).k }; };
  LN[9] = { look: 'd15flash', cloud: 1, tshift: -FB, stage: (t, tag) => { const G = gpaFB(t, tag);
    if (G.k < 0.25) SET.run('gpa', R(G.s, -1.2), RY(G.s), G.s, G.tf, { face: 'tired', amp: 0.7 });
    else SET.limp('gpa', R(G.s, -1.2), RY(G.s), G.s, G.tf, { face: t > W(9, 'he') ? 'scared' : 'tired' });
    return { s: G.s, tf: G.tf }; }, subs: [
    sp('knee', 'last', (A, t) => faceL('gpa', 0.17, 38, -0.05), { drift: DD }),
    // r2: the lens runs with the town (as Daniel looking back) while Grandpa limps and drops back into the base dust
    sp('swallow', 'the', (A, t) => ({ P: R(sT(A.tf) - 34.5, -4.0, 1.8), L: R(A.s, -1.2, 1.0) }), { drift: DF }),
  ] };
  // L10 running side by side on the left verge (last year, the town around them), Grandpa teaches the whistle; whistleRun = the
  // run cycle + the right hand's fingertips at the lips, cheeks puffed. ('two' dropped: 'teach' holds and takes the push on "one".)
  const whistleRun = (id, s, x, t, blow, o = {}) => { const ch = SET.run(id, R(s, x), RY(s), s, t, { amp: 0.7, lean: 0.06, face: o.face, headY: o.headY });
    // r3: the fingertips at the RIGHT corner of the mouth (world space, from the head box): the hand beside the face, never over it
    if (blow) { const { p, h } = hinfo(id), f = fwd(id), rt = v3(-f.z, 0, f.x);
      SET.reach(id, 'ArmR', p.clone().addScaledVector(f, 0.32 * h).addScaledVector(rt, 0.62 * h).add(v3(0, -0.22 * h, 0))); ch.setFace('f_puff'); } return ch; };
  LN[10] = { look: 'd15flash', cloud: 1, tshift: -FB, stage: (t, tag) => { const tf = t - FB, s = sT(tf) - 10.5, cp = tag === 'copy';
    whistleRun('gpa', s, -10.0, tf, !cp, { face: cp ? 'happy' : undefined, headY: cp ? 0.5 : 0 });
    whistleRun('dan', s - 0.2, -11.4, tf + 0.3, cp, { face: cp ? undefined : 'happy', headY: cp ? 0 : -0.6 });
    return { s, tf }; }, subs: [
    sp('teach', "grandpa's", (A, t) => rel(head('gpa').lerp(head('dan'), 0.5), A.s, 3.4, -1.6, 0.0, 0, 0, -0.6), { drift: DD, beats: [B.push('one', 0.88, 0.4)] }),
    sp('copy', 'if', (A, t) => faceL('dan', 0.18, 35, 0.04), { drift: DD }),
  ] };

  // ============================================================================================ L11 Dad hasn't smiled since
  LN[11] = { look: 'd15day', cloud: 1, stage: (t) => { dadPush(t, { face: 'sad' }); danRun(t); return { s: sT(t) }; }, skip: ['dad'], subs: [
    sp('dad', 'dad', (A, t) => faceL('dad', 0.24, 34, 0.04), { drift: DD, beats: [B.push('since', 0.85, 0.8)] }),
  ] };

  // ============================================================================================ L12 NIGHT: the baker's bread
  // the baker at the very back of the town throws a loaf from his cart into the red-black wall (his lantern on the cart)
  const THROW = 1.7;
  // hunt1: the throw cycle used k = phase 0..1 and wrapped from the follow-through (arm down in front, torso twisted, leant) straight
  // back to the rest pose: a pose POP every 1.7 s (47.4 s in the 'baker' close-up, the lens jumped with his heading too). Now the
  // throw plays over the first REC of the cycle and the rest of it blends the follow-through pose back to the k = 0 pose (every
  // joint slerped; the new loaf in his hand only from the cycle's start).
  const REC = 0.74, JK = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
  const snapCh = ch => ({ p: ch.g.position.clone(), q: ch.g.quaternion.clone(), j: JK.map(k => [ch.P[k].position.clone(), ch.P[k].quaternion.clone()]) });
  const bakerPose = (back, ry, ph, t) => { if (ph < REC) return SET.throwBread('baker', back, ry, ph / REC, t, { face: 'worried' });
    const u = sm(REC, 1, ph), ch = CH.baker, pool = [...E.world.children, ...E.scene.children], vis0 = pool.map(o => o.visible);
    E.resetChar(ch); SET.throwBread('baker', back, ry, 0, t, { face: 'worried' }); const A0 = snapCh(ch);
    pool.forEach((o, k) => { if (o.visible && !vis0[k]) o.visible = false; });   // the k = 0 call's held loaf
    E.resetChar(ch); SET.throwBread('baker', back, ry, 1, t, { face: 'worried' }); const B1 = snapCh(ch);
    ch.g.position.copy(B1.p).lerp(A0.p, u); ch.g.quaternion.copy(B1.q).slerp(A0.q, u);
    JK.forEach((k, i) => { ch.P[k].position.copy(B1.j[i][0]).lerp(A0.j[i][0], u); ch.P[k].quaternion.copy(B1.j[i][1]).slerp(A0.j[i][1], u); });
    ch.g.updateMatrixWorld(true); return null; };
  const bakerThrow = t => { Wd.update(t); const back = Wd.cart.g.localToWorld(v3(0.0, 0, -3.3)); back.y = gy(back.x, back.z);
    const ry = RYd(Wd.cart.s), ph = ((t - 44.0) % THROW) / THROW, t0 = t - ph * THROW, kr = 0.55 * REC;   // hunt1: RYd (he faced the TOWN: the loaves flew up the road, away from the cloud)
    const rl = SET.throwBread('baker', back, ry, 0.55, t0 + kr * THROW, { face: 'worried' }), dt = (ph - kr) * THROW;
    bakerPose(back, ry, ph, t);
    if (dt > 0 && rl) SET.flyingLoaf(rl.release, rl.vel, dt); if (dt > -0.6 && rl) SET.flyingLoaf(rl.release, rl.vel, dt + THROW);
    if (lamp) { const lp = Wd.cart.g.localToWorld(v3(0.7, 1.75, -2.2)); lamp.visible = true; lamp.position.copy(lp); }
    return { p: back, ry }; };
  LN[12] = { look: 'd15night', cloud: 1, night: 1, cloudK: 0.6, post: (t, tag) => clearLens(tag === 'throw' ? 4.2 : 3.0), stage: (t) => { const b = bakerThrow(t); danRun(t); return { s: sT(t), b }; }, town: { noBaker: 1 }, subs: [
    // r2: further back + lower: the baker's whole figure, the throw arc rising into the dark wall
    // hunt1: L swung 2.1 u toward the wall side (was -0.4): the baker sat cut at the right edge, the throw out of frame
    sp('throw', 'every', (A, t) => rel(A.b.p, Wd.cart.s, 3.8, 3.4, 1.5, -5, -2.5, 2.4), { drift: DF }),
    sp('baker', 'to', (A, t) => faceL('baker', 0.18, -55, 0.25, { drop: 0.12 }), { drift: DD }),   // hunt1: off his right (az 35: the cart lantern filled the bottom, his face turned away)
  ] };

  // ============================================================================================ L13 the steepest hill + piggyback
  LN[13] = { look: 'd15day', cloud: 1, post: (t, tag) => tag === 'piggy' && clearLens(2.6), stage: (t) => { const s = PIG(t); SET.piggyRun('dan', 'mia', R(s, -9.4), RY(s), s, t, { face: 'tired', riderFace: 'happy', up: 0.5 }); return { s }; }, subs: [   // hunt1: up 0.3 -> 0.5: her face over his head (it was hidden behind it); seated, checked from both sides
    sp('hill', 'then', (A, t) => ({ P: R(sT(t) - 12, -34, 8), L: R(sT(t) - 8, 0, 5) }), { drift: DF }),
    sp('piggy', 'mia', (A, t) => faceL('dan', 0.15, -35, 0.12, { at: head('dan').lerp(head('mia'), 0.55) }), { drift: DD, spotR: 2.6 }),   // hunt1: spotR 2.6 (a runner's red braids sat over Mia at 80 %)
  ] };

  for (const i of Object.keys(LN)) { const p0 = LN[i].post; LN[i].post = (t, tag, A) => { if (p0) p0(t, tag, A); orphanProps(); }; }
  return R15.install(LN, [0, 13], 'act1');
}
