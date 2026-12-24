// s15 "Never Stop Running" - ACT 2 (engine lines 14-27 = docs/shotlist.md S26-S46): the foot hits the rock, Mia flies off Daniel's
// back and rolls down the hill into the cloud, "MIA!" (CRASH), nobody stops, he TURNS AROUND (CRASH), the town screams as he runs
// in; inside the dark red thundering murk, the whistle (two short, one long), something whistles back, the dark shape limps out of
// the red on a stick holding Mia's hand (NO face before L24), "Grandpa." (CRASH, the first time his face is seen in the cloud), the
// baker's bread he caught every night, "No monster, Danny", the lost voice + the three small under the rumbling murk.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [14, 27], shots: { i: fn }, sub: { i: [sub-shots] } })
// The world / convoy / cloud / helpers / install loop are the shared rig (web/story/rig15.js, docs/ACT_NOTES.md). Everything here is
// a pure function of story time. Crash-ins here: L16 "mia", L18 "turned", L24 "grandpa". No crowd inside the cloud (L20-L27).
import { rig15 } from './rig15.js';
export default function act2(E) {
  const { v3, PI, S, SET, CH, B, clamp } = E;
  const R15 = rig15(E);
  const { MO, K, CV, W, sm, lerp, R, RY, RYd, TAN, RT, gy, head, fwd, faceL, pairL, rel, D0, DF, DD,
    sT, sC, sTrip, PIG, sFall, sMiaLand, miaRoll, sRunIn, sIn, sGpa, sp } = R15;
  const LN = {};
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const { MOT } = R15;
  // L19 'runin': inside the base dust the frame sinks to luma ~61; the same day look, brighter (the wall's own glow)
  E.LOOKS.d15runin = { ...E.LOOKS.d15day, exp: 1.32 };
  // hunt2: L23 'hands' sank to luma 61 at its end (the black shape fills a third of the frame): the murk a little brighter
  E.LOOKS.d15cloudH = { ...E.LOOKS.d15cloud, exp: 1.3 };
  // clearView(o): AFTER cam() (the lens with its beats + drift), hide every extra standing between the lens and the named cast
  // (within w of the sight line to each named head) or within r of a named character (the verge runners that would block a face)
  const clearView = (ids, o = {}) => { const P = E.camera.position, w = o.w ?? 0.9, r = o.r ?? 2.0;
    const tg = ids.filter(id => CH[id].g.visible).map(id => head(id));
    for (const ch of Object.values(CH)) { if (!ch.g.visible || ['dan', 'mia', 'gpa', 'dad', ...(o.keep || [])].includes(ch.id)) continue; const c = ch.g.position.clone(); c.y += 1.1;
      for (const q of tg) { const ab = q.clone().sub(P), dL = ab.length(); ab.normalize(); const along = c.clone().sub(P).dot(ab), perp = c.clone().sub(P).addScaledVector(ab, -along).length();
        if ((along > 0 && along < dL + 0.6 && perp < w) || Math.hypot(c.x - q.x, c.z - q.z) < r) { ch.g.visible = false; break; } } }
    orphanLoaves(); };
  // a loaf held by an extra that the declutter / clearView hid stays in the world (cast15's loaf pool): hide every visible loaf
  // with no visible character's hand within 0.9 u (flying loaves are staged by the lines that throw them, not here)
  // hunt2: + cast14's 'bread' pool (the extras' held loaves: they floated where hidden extras had stood) and measured from the
  // hand END (SET.handEnd; the shoulder joint sat 0.85 from a held loaf)
  const orphanLoaves = () => { const hands = []; for (const ch of Object.values(CH)) for (const a of ['ArmL', 'ArmR']) if (ch.P[a]) hands.push([SET.handEnd ? SET.handEnd(ch.id, a) : ch.P[a].getWorldPosition(v3()), ch.g.visible]);
    for (const o of E.world.children) { if (!o.visible || !(o.name === 'Loaf15' || (o.userData.mesh && o.userData.mesh.name === 'Loaf'))) continue; const c = o.getWorldPosition(v3());
      let bd = 1e9, vis = false; for (const [h, v] of hands) { const d = h.distanceTo(c); if (d < bd) { bd = d; vis = v; } }
      if (!vis || bd > 0.6) o.visible = false; } };   // the loaf belongs to the NEAREST hand: hidden with its (hidden) holder
  // hunt2: two extras closer than 0.95 u (the convoy's slots can coincide: one body through another): hide the second
  const unTangle = () => { const L = Object.values(CH).filter(ch => ch.g.visible && !['dan', 'mia', 'gpa', 'dad', 'baker'].includes(ch.id));
    for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) if (L[b].g.visible && L[a].g.visible && Math.hypot(L[a].g.position.x - L[b].g.position.x, L[a].g.position.z - L[b].g.position.z) < 0.95) L[b].g.visible = false; };
  const nearLens = (r, keep = []) => { const P = E.camera.position; for (const ch of Object.values(CH)) if (ch.g.visible && !keep.includes(ch.id) && !['dan', 'mia', 'gpa', 'dad'].includes(ch.id) && ch.g.position.distanceTo(P) < r) ch.g.visible = false; };
  const hillPost = (r = 4.0, keep = []) => { unTangle(); nearLens(r, keep); orphanLoaves(); };
  // L19's screamers: three tail runners from the left verge, re-staged as a tight group just behind the lens' frame centre, looking
  // back over their left shoulders at the cloud (and the lens), screaming as they run on
  // hunt2: no white-haired 'teacher' extra among the featured screamers (read as Grandpa before the L24 reveal)
  const oldLook = id => { let o = false; CH[id] && CH[id].g.traverse(n => { if (n.isMesh && /^teacher_/.test(n.name)) o = true; }); return o; };
  const SCR = CV.runners.filter(q => q.o < -22 && q.x < -8 && !q.kid && !oldLook(q.id)).slice(0, 3).map(q => q.id);
  // the tail screaming: every runner behind o0 looks back over his LEFT shoulder (toward the left-verge lens), mouth open
  // (the same slot / drift / sway formula as convoy15's runners, re-posed after the town update)
  const screamTail = (t, o0 = -20) => { SCR.forEach((id, i) => { const s = MOT.sTown(t) - 26.4 - [1.0, 3.2, 0][i], x = [-9.2, -10.4, -11.6][i];   // hunt2: spread + faced to the front lens (2.1 apart in a line, seen from behind, they read as one tangle of bodies)
      SET.run(id, R(s, x), RY(s), s + i * 0.37, t, { amp: 0.8, face: 'scream', back: 0, backSide: 1, lean: 0.06 }); });
    for (const q of CV.runners) { if (q.o >= o0 || !CH[q.id] || !CH[q.id].g.visible) continue;
    const s = MOT.sTown(t) + q.o + q.amp * Math.sin(t * 0.21 + q.ph) + MOT.bunch(t, 1.1), xr = q.x + q.lat * Math.sin(t * 0.13 + q.ph * 2), r = MO.roadAt(s, xr);
    if (!SCR.includes(q.id)) SET.run(q.id, v3(r.x, r.y, r.z), r.ry + PI, s, t, { walk: MOT.vTown(t) <= 2.2, amp: 0.8, face: 'scream', back: 1, backSide: 1, lean: 0.06 }); } };

  // ============================================================================================ L14-L19 the hill (daylight)
  // L14 the foot hits the rock (low insert), Mia flies off his back (side)
  const tripStage = t => { const ry = RY(sTrip);
    if (t < K.fly) SET.piggyRun('dan', 'mia', R(PIG(t), -9.4), ry, PIG(t), t, { face: t < K.trip ? 'tired' : 'shock', riderFace: t < K.trip ? 'happy' : 'terror' });
    else { SET.trip('dan', R(sTrip, -9.4), ry, t - K.trip, t, { dist: sTrip });
      if (t < K.land) { const k = (t - K.fly) / (K.land - K.fly), c = R(lerp(sTrip - 0.2, sMiaLand, k), lerp(-9.4, -10.4, k), 1.6 + 1.6 * Math.sin(PI * k) - 0.8 * k); SET.flyOff('mia', c, t, { ry: RYd(sTrip) }); }
      else { const s = miaRoll(t), d = TAN(s).negate(); SET.rollDown('mia', R(s, -10.4, 0.45), d, (sMiaLand - s) / 0.45, t, {}); } } };
  LN[14] = { look: 'd15hill', cloud: 1, stage: (t) => { tripStage(t); return { s: sTrip }; }, post: () => { clearView(['dan', 'mia'], { r: 2.4 }); hillPost(3.0); }, subs: [
    sp('foot', 'my', (A, t) => ({ P: R(sTrip + 0.25, -13.4, 0.45), L: R(sTrip + 0.3, -9.4, 0.9) }), { drift: DD }),
    sp('fly', 'mia', (A, t) => ({ P: R(sTrip + 0.6, -18.0, 2.4), L: R(sTrip - 0.6, -9.8, 0.5) }), { drift: DD }),   // hunt2: wider + DD (Daniel fell out of frame left, Mia landed out of frame)
  ] };
  // L15 Mia tumbles down the hill: high lens down the slope (it holds over "Right into the cloud")
  LN[15] = { look: 'd15day', cloud: 1, stage: (t) => { tripStage(t); return { s: miaRoll(t) }; }, post: () => { clearView(['mia'], { r: 4.5, w: 1.4 }); for (const ch of Object.values(CH)) if (ch.g.visible && oldLook(ch.id)) ch.g.visible = false; hillPost(3.0); }, subs: [
    sp('roll', 'she', (A, t) => ({ P: R(A.s + 4.6, -12.8, 3.0), L: R(A.s - 1.0, -10.4, 0.45) }), { drift: DF }),
  ] };
  // L16 "MIA!": Daniel on his knees facing down the hill, shouting: CRASH into his face
  const danKneel = (t, face = 'scream') => SET.kneel('dan', R(sFall, -9.4), RYd(sFall), 1, t, { face, arms: 'down' });
  LN[16] = { look: 'd15hill', cloud: 1, post: () => hillPost(2.5), stage: (t) => { danKneel(t); return { s: sFall }; }, subs: [
    sp('mia', 'mia', (A, t) => faceL('dan', 0.13, 30, 0.3), { beats: [B.crashIn('mia', 0.6, { lead: -0.12, dur: 0.42 })], drift: DD, air: false }),
  ] };
  // L17 from behind Daniel: the town's backs crawling up the hill, nobody looks back
  LN[17] = { look: 'd15day', cloud: 1, post: () => { clearView(['dan'], { r: 1.6, w: 1.2 }); hillPost(4.5); }, town: { noBack: 1 }, stage: (t, tag) => { E.S('dan', R(sFall, -9.4), RY(sFall), { t, face: 'tears', calm: true }); SET.groundFeet('dan'); return { s: sFall }; }, subs: [
    sp('backs', 'nobody', (A, t) => ({ P: R(sFall - 3.0, -10.6, 2.1), L: R(sFall + 8, -8.2, 2.3) }), { drift: D0 }),
  ] };
  // L18 Daniel's face (thinking), then he TURNS AROUND to the cloud, INTO the lens (CRASH "turned")
  LN[18] = { look: 'd15day', cloud: 1, post: () => hillPost(2.5), town: { noBack: 1 }, stage: (t) => { const k = sm(K.turn - 0.1, K.turn + 0.55, t), ry = lerp(RY(sFall), RY(sFall) + PI, k);
    E.S('dan', R(sFall, -9.4), ry, { t, face: k > 0.5 ? 'brave' : 'scared', calm: true }); SET.groundFeet('dan'); return { s: sFall }; }, subs: [
    sp('think', 'so', (A, t) => faceL('dan', 0.2, -30, 0.02), { drift: DD }),
    sp('turn', 'i#1', (A, t) => rel(head('dan'), sFall, -3.2, -0.8, 0.4, 3, -0.2, -0.5),
      { drift: DD, beats: [B.crashIn('turned', 0.75, { lead: -0.06, dur: 0.5 })] }),
  ] };
  // L19 the tail runners look back and SCREAM; from in front of Daniel as he runs down into the base dust
  LN[19] = { look: 'd15day', cloud: 1, lookOf: tag => tag === 'runin' ? 'd15cloud' : 'd15day', cloudOf: tag => tag === 'runin' ? 'in' : 1,   // hunt2: runin is IN the dust (murk look; every lens near him sat inside the faceted base lobes)
    town: { scream: -20 }, skip: SCR, post: (T0, tag) => { if (tag === 'scream') { clearView(SCR, { r: 0.6, w: 0.5, keep: SCR }); hillPost(4.5, SCR); } else orphanLoaves(); },   /* hunt2: + no half-body extra at the lens */ stage: (t) => { const s = sRunIn(t); if (t < K.runIn) { E.S('dan', R(sFall, -9.4), RYd(sFall), { t, face: 'brave', calm: true }); SET.groundFeet('dan'); }
    else SET.run('dan', R(s, -9.4), RYd(s), -s, t, { face: 'brave', lean: 0.2 }); screamTail(t); return { s }; }, subs: [
    sp('scream', 'the', (A, t) => ({ P: R(sT(t) - 23.2, -12.2, 1.7), L: R(sT(t) - 28.6, -10.3, 1.6) }), { drift: D0 }),
    sp('runin', 'as', (A, t) => rel(head('dan'), A.s, -2.2, 0.7, 0.3, 3, 0, -0.6), { drift: DD }),   // hunt2: 2.2 ahead (1.3: his swinging fist hit the lens)
  ] };

  // ============================================================================================ L20-L27 INSIDE the cloud
  // the murk (cloud lobes hidden, motes / curtains / thunder), Daniel facing deeper down the slope; no crowd (by the story)
  const IN = { look: 'd15cloud', cloud: 'in', town: false };
  const danIn = (t, o = {}) => { const p = R(sIn, -0.8); if (o.whistle) return SET.whistle('dan', p, RYd(sIn) + (o.dy || 0), t, { blow: o.blow ?? 1, side: o.side });
    E.S('dan', p, RYd(sIn) + (o.dy || 0), { t, face: o.face ?? 'scared', calm: true, headY: o.headY }); SET.groundFeet('dan'); };
  LN[20] = { ...IN, stage: (t, tag) => { E.S('dan', R(sIn, -0.8), RYd(sIn), { t, face: 'scared', calm: true }); SET.groundFeet('dan');
    for (const a of ['ArmL', 'ArmR']) SET.aim('dan', a, 1.25, 0, a === 'ArmL' ? -0.15 : 0.15); return { s: sIn }; }, subs: [
    sp('dark', 'inside', (A, t) => faceL('dan', 0.17, 25, 0.05), { drift: DD }),
    sp('see', 'i', (A, t) => faceL('dan', 0.22, -28, 0.0), { drift: DD }),
  ] };
  LN[21] = { ...IN, stage: (t, tag) => { danIn(t, { whistle: 1, blow: tag === 'one' ? 1 : 0.8, side: 0.9 }); return { s: sIn }; }, subs: [
    sp('so', 'so', (A, t) => faceL('dan', 0.18, 30, 0.4), { drift: DD }),   // hunt2: az 30 el 0.4 + side 0.9 (az 22 / side 0.8 put the fist over his right lens)
    sp('one', 'one', (A, t) => faceL('dan', 0.2, 38, 0.16), { drift: DD }),
  ] };
  LN[22] = { ...IN, stage: (t) => { danIn(t, { face: 'gasp', headY: -0.5 * sm(W(22, 'whistled'), W(22, 'back'), t) }); return { s: sIn }; }, subs: [
    sp('back', 'and', (A, t) => faceL('dan', 0.2, -30, 0.03), { drift: DD, beats: [B.push('back', 0.8, 0.6)] }),
  ] };
  // L23 the dark shape grows out of the murk (silhouette: NO face), then the hands (Mia lit, the shape black)
  const gpaIn = (t, o = {}) => { const s = sGpa(t), ry = RY(s), p = R(s, -0.2);
    if (o.kneel) { SET.kneel('gpa', p, ry, 1, t, { face: o.face ?? 'happy', arms: 'down' }); SET.stickAt && SET.stickAt('gpa', R(s + 0.3, 0.55)); }
    else { SET.limp('gpa', p, ry, s, t, { face: o.face ?? 'tired' });
      const m = R(s + 0.12, -1.3); S('mia', m, ry, { t, walk: 0, dist: s, amp: 0.45, face: o.mface ?? 'scared', calm: true }); SET.groundFeet('mia'); var M = SET.handInHand('gpa', 'ArmL', 'mia', 'ArmR'); }
    if (o.dark) SET.darkShape && SET.darkShape('gpa', 1);
    return { s, p, M }; };
  LN[23] = { ...IN, lookOf: tag => tag === 'hands' ? 'd15cloudH' : 'd15cloud', stage: (t, tag) => { danIn(t, { face: 'scared' }); const G = gpaIn(t, { dark: 1 }); return { s: sIn, g: G }; }, shape: 'gpa', subs: [
    sp('emerge', 'out', (A, t) => { const h = head('dan'); return { P: h.clone().add(TAN(sIn).multiplyScalar(2.9)).addScaledVector(RT(sIn), -0.9).add(v3(0, 1.15, 0)), L: R(A.g.s, -0.3, 1.0).lerp(h, 0.22) }   /* hunt2: higher (the shape hid behind his head), softer push (his head left the frame) */; }, { drift: DD, push: 0.15, beats: [B.push('limping', 0.3, 1.5)] }),   // hunt2: 0.3 (0.6 pushed Daniel's head out of the top-left)
    sp('hands', 'holding', (A, t) => { const m = (A.g.M || R(A.g.s, -0.8, 0.8)).clone().lerp(head('mia'), 0.45); return rel(m, A.g.s, 2.0, -1.3, 0.1, 0, 0, 0); }, { drift: DD }),
  ] };
  // L24 "Grandpa.": the veil lifts, a thunder flash lights his face: CRASH
  LN[24] = { ...IN, flashAt: () => K.grandpa, post: () => { CH.dan.g.visible = false; },   /* hunt2: the crash-in's first frames had the lens behind Daniel's legs (a black frame, luma 46); he is out of this frame anyway */
    stage: (t) => { danIn(t, { face: 'gasp' }); const G = gpaIn(t, { face: 'happy', mface: 'happy' }); return { s: sIn, g: G }; }, subs: [
    sp('gpa', 'grandpa', (A, t) => faceL('gpa', 0.12, 22, 0.04), { drift: DD, beats: [B.crashIn('grandpa', 0.62, { lead: -0.1, dur: 0.45 })], air: false }),
  ] };
  // L25 the catch (as last nights): a loaf out of the red into his hands; his bread bag at his side
  LN[25] = { ...IN, stage: (t, tag) => { const p = R(sIn - 8, 0.5), ry = RY(sIn - 8), k = sm(W(25, "he'd"), W(25, 'bread') + 0.3, t);
    SET.catchBread('gpa', p, ry, k, t, { face: 'happy' }); if (k < 1) { const f = fwdOf(ry); const L0 = p.clone().addScaledVector(f, 1.5).addScaledVector(v3(-f.z, 0, f.x), 4).add(v3(0, 4.0, 0)); const h = p.clone().add(v3(0, 2.2, 0)).addScaledVector(f, 0.45); SET.flyingLoaf(L0.lerp(h, k), v3(0, 0, 0), 0); }
    SET.gpaBag && SET.gpaBag(1); return { s: sIn - 8, p }; }, subs: [
    sp('catch', "he'd", (A, t) => { const h = head('gpa'); const f = fwd('gpa'); return { P: h.clone().addScaledVector(f, 2.0).addScaledVector(v3(-f.z, 0, f.x), 0.9).add(v3(0, -0.55, 0)), L: h.clone().addScaledVector(f, 0.55).add(v3(0, -0.45, 0)) }; }, { drift: DD }),
  ] };
  // L26 Grandpa kneels to Daniel ("No monster, Danny"), rasping ("Just me.")
  LN[26] = { ...IN, stage: (t) => { danIn(t, { face: 'tears', dy: 0.6 }); /* hunt2: turned toward the lens side (side-on he showed no face) */ const G = gpaIn(t, { kneel: 1, face: 'happy' }); SET.rasp && SET.rasp('gpa', t, { base: 'happy' });
    const m = R(sGpa(t) + 0.6, -1.6); /* hunt2: between them (she stood hidden behind Grandpa) */ E.S('mia', m, RY(sGpa(t)) - 1.0, { t, face: 'happy', calm: true }); SET.groundFeet('mia'); return { s: sIn, g: G }; }, subs: [
    sp('two', 'no', (A, t) => rel(head('dan').lerp(head('gpa'), 0.5), sIn, 0.7, 2.3, 0.0, -0.1, 0, -0.35), { drift: DD }),
  ] };
  // L27 Grandpa close (the lost voice); then the three small under the rumbling murk
  LN[27] = { ...IN, stage: (t) => { danIn(t, { face: 'sad', dy: 0.6 }); const G = gpaIn(t, { kneel: 1, face: 'sad' }); SET.rasp && SET.rasp('gpa', t, { base: 'sad' });
    const m = R(sGpa(t) + 0.6, -1.6); /* hunt2: between them (she stood hidden behind Grandpa) */ E.S('mia', m, RY(sGpa(t)) - 1.0, { t, face: 'sad', calm: true }); SET.groundFeet('mia'); return { s: sIn, g: G }; }, subs: [
    sp('voice', 'i', (A, t) => faceL('gpa', 0.24, 32, 0.03), { drift: DD }),
    sp('over', 'and', (A, t) => ({ P: R(sIn - 0.1, 3.0, 0.55), L: R(sIn - 0.9, -0.9, 2.3) }), { drift: D0 }),   // hunt2: from Daniel's side (Mia hid behind Grandpa)
  ] };

  return R15.install(LN, [14, 27], 'act2');
}
