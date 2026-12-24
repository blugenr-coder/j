// s16hug "Hug Before Midnight" - ACT 2: engine lines 13-23 = docs/shotlist.md S28-S52 (the days, Mia's confession, THE REVEAL,
// the run). Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [13, 23], shots: { i: fn }, sub: { i: [sub-shots] } })
//
// Every cut, camera beat and action is keyed to a WORD of build/timing.json: W(line, 'word') / W(line, 'word#n') THROWS on a
// missing word (the Piper placeholder voice is replaced by the user's recording later: re-running the voice install moves
// everything here with it). No absolute seconds anywhere. Everything is a pure function of story time T (no state between frames).
// Crash-ins: "pink" (18), "pushing" (17), "mitten" (18), "bong" (20), "hugged" (23). No shake in this act (THE ONE SHAKE is L27).
// The reveal (docs/shotlist.md 1.4): before L17 Leo's pose reads as POINTING, the pink in his fist is a small ambiguous blob; the
// full mitten first on "mitten" (L18 S41). Mia: pink coat + the LEFT pink mitten in every this-year shot (the right one is in Leo's
// fist since last year), her BARE right hand hidden until L19 S43 "He didn't save himself", where she holds it up to the lens.
// Daniel: glasses on in every shot of this act.
// Face lenses (S29, S31, S32, S37, S43, S44) are built at load from the posed head (position + facing) of the staged character,
// so the eyes sit in the top 30-45 % of the frame and the face is 15-35 % of its height.
export default function act2(E) {
  const { B, v3, PI, SET, S, CH, look, cam, clamp } = E;
  const A0 = 13, A1 = 23;
  E.CAM.cutOffset = 0.03;
  const M = SET.MAP, TM = E.TIMING.timing;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w) => { let [k, n] = w.split('#'); n = +(n || 0); k = norm(k);
    for (const x of TM[i].words) if (norm(x.w) === k && n-- === 0) return x.s; throw new Error(`act2: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const A = p => p.toArray().map(x => +x.toFixed(3));
  // R6: rotY 0 FACES -Z. fw = facing direction, sd = the character's right side
  const fw = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), sd = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z) + PI;
  const rel = (b, ry, s, f, y = 0) => b.clone().addScaledVector(sd(ry), s).addScaledVector(fw(ry), f).setY(b.y + y);
  const orb = (b, ry, a, R, y) => rel(b, ry, Math.sin(a) * R, Math.cos(a) * R, y);
  const at = (p, y) => p.clone().setY(y);
  const lk = (name, f, k = 1) => { const mia = name === 'hmia'; look(mia ? 'hflash' : name, f); if (mia) SET.flashTint('mia'); if (k !== 1) E.renderer.toneMappingExposure *= k; };

  // ================================================================================================ the places (world)
  const LRY = 0.535, FRY = -PI / 2 - 0.35;
  const F = M.Family, LEO = M.Leo, PH = M.Phone, SN = M.Sneeze, FE = M.Fenn;
  const FENNRY = -2.356;
  const SA = v3(-13.5, 0, 9.5), SAR = -PI / 2 - 0.35, SB = v3(13.2, 0, 5.4), SC = v3(-8.6, 0, -8.6);
  const DADC = rel(LEO, LRY, 0, 4.3);                         // last year: where Dad caught Mia (Leo's push lands her here)
  const SMK = v3(5.0, 0, -2.5);                               // last year's smoke bank centre
  const PATH = [F.clone(), v3(-0.8, 0, 3.2), v3(3.4, 0, -1.4), rel(LEO, LRY, -1.25, 0.05)];   // Daniel's run (21-23), ends at Leo's left
  const CHN = [[W(20, 'one'), 1], [W(21, 'two'), 2], [W(21, 'three'), 3], [W(22, 'four'), 4], [W(22, 'five'), 5], [W(22, 'six'), 6], [W(23, 'seven'), 7],
    [W(24, 'eight'), 8], [W(25, 'nine'), 9], [W(25, 'ten'), 10], [W(26, 'eleven'), 11], [W(28, 'twelve'), 12]];
  const BELLS = [W(20, 'bong'), ...CHN.slice(1, 11).map(c => c[0] - 0.08), W(28, 'bong')];

  // ================================================================================================ per-frame dressing
  const warm = (p, k = 1.4, off = v3(0.6, 1.6, 1.2)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const statues = (T, o = {}) => {
    if (o.phone !== false) SET.statue16('phone', PH, 0.5, {});
    if (o.sneeze !== false) SET.statue16('sneeze', SN, 0.3, {});
    if (o.fenn !== false) SET.statue16('fenn', FE, FENNRY, {});
    if (o.old !== false) {
      S('s_a', SA, SAR, { t: 3, face: 'happy', calm: true, nostance: true }); SET.aim('s_a', 'ArmR', 0.25, 0, 1.45); SET.ice('s_a', 1, { snow: 0.6 });
      S('s_b', SB, PI, { t: 3, face: 'happy', calm: true, nostance: true }); SET.aim('s_b', 'ArmR', 2.7, 0, -0.25); SET.aim('s_b', 'ArmL', 2.7, 0, 0.25); SET.ice('s_b', 1, { snow: 0.6 });
      S('s_c', SC, 0.9, { t: 3, face: 'normal', calm: true, nostance: true }); SET.aim('s_c', 'ArmR', 1.1, 0, 0.1); SET.ice('s_c', 1, { snow: 0.6 }); }
    if (o.leo) SET.leoStatue(LEO, LRY, T, { fist: o.fist || 'blob', snow: o.snow ?? 0.7 });
  };
  const CLR = (extra = []) => [[LEO.x, LEO.z, 1.8], [PH.x, PH.z, 1.4], [SN.x, SN.z, 1.4], [FE.x, FE.z, 1.7], [SA.x, SA.z, 1.4], [SB.x, SB.z, 1.2], [SC.x, SC.z, 1.2], ...extra];
  // the crowd AFTER cam(): crowd16 fills the slots nearest the real lens of this frame, inside its view
  const crowd = (T, mode, o = {}) => { const P = E.camera.position.clone(), L = E.camera.getWorldDirection(v3()).multiplyScalar(10).add(P);
    SET.crowd16(T, { cam: P, look: L, mode, ...o, clear: CLR(o.clear || []) }); };
  const night = (T, o = {}) => { SET.restroomDoor(0.55); if (o.fw !== false) SET.fwShow(T, { seed: o.seed ?? 7, T0: 0, T1: 140, every: o.every ?? 0.85 }); };
  // this year: 11:58 at W(14,'this') -> 12:00 at W(20,'bong')
  const clockThis = T => SET.clockStory(T, W(14, 'this'), W(20, 'bong'));
  const armsDown = id => { SET.aim(id, 'ArmL', 0.12, 0, -0.07); SET.aim(id, 'ArmR', 0.12, 0, 0.07); };
  const fly = (id, A0_, B0, k, ry, o = {}) => { const p = A0_.clone().lerp(B0, k); p.y += Math.sin(PI * k) * (o.h ?? 0.5);
    const ch = S(id, p, ry, { t: 1, face: o.face || 'terror', calm: true, nostance: true, headX: -0.15 });
    SET.aim(id, 'ArmL', 2.2, 0, -0.1); SET.aim(id, 'ArmR', 2.2, 0, 0.1); SET.aim(id, 'LegL', -0.35, 0, -0.03); SET.aim(id, 'LegR', 0.15, 0, 0.03); return ch; };
  // Daniel's run (21-23): u over the path from W(21,'and') to W(23,'i')
  const runU = T => clamp((T - W(21, 'and')) / (W(23, 'i') - W(21, 'and')));
  const runAt = u => { let L = 0; const seg = []; for (let k = 0; k + 1 < PATH.length; k++) { const l = PATH[k].distanceTo(PATH[k + 1]); seg.push([PATH[k], PATH[k + 1], L, l]); L += l; }
    let s = u * L; for (const g of seg) if (s <= g[2] + g[3] + 1e-6) return { p: g[0].clone().lerp(g[1], (s - g[2]) / g[3]), d: g[1].clone().sub(g[0]).normalize() }; const g = seg[seg.length - 1]; return { p: g[1].clone(), d: g[1].clone().sub(g[0]).normalize() }; };
  const runP = (T, off) => { const r = runAt(runU(T)), side = v3(-r.d.z, 0, r.d.x); return r.p.clone().addScaledVector(r.d, off[2]).addScaledVector(side, off[0]).setY(off[1]); };

  // ================================================================================================ load-time head probes
  // stage a pose once (the cast exists when the acts load; every frame resets all characters), read the head: its centre and the
  // way the face looks (R6 head -Z), then a lens at dist along it (side / up offsets) aimed a little below the eyes
  const headOf = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const h = ch.P.HeadMesh || ch.P.Head, p = h.getWorldPosition(v3());
    const q = h.getWorldQuaternion(new E.THREE.Quaternion()), f = v3(0, 0, -1).applyQuaternion(q).setY(0).normalize(); return { p, f, r: v3(-f.z, 0, f.x) }; };
  const faceLens = (hd, dist, side, up, o = {}) => { const P = hd.p.clone().addScaledVector(hd.f, dist).addScaledVector(hd.r, side).add(v3(0, up, 0));
    const L = hd.p.clone().addScaledVector(hd.r, o.ls ?? side * 0.25).add(v3(0, o.ly ?? -0.12, 0)); return { P: A(P), L: A(L) }; };
  // a lens round a probed head: yaw a (rad, + = toward the character's LEFT), dist, up (above the head centre), aimed dy below it
  const headLens = (hd, a, dist, up, dy = -0.12, o = {}) => { const d = hd.f.clone().multiplyScalar(Math.cos(a)).addScaledVector(hd.r, -Math.sin(a));
    const L = hd.p.clone().add(v3(0, dy, 0)); if (o.toward) L.lerp(o.toward, o.k ?? 0.2);
    return { P: A(hd.p.clone().addScaledVector(d, dist).add(v3(0, up, 0))), L: A(L) }; };
  const probe = fn => { const rs = () => E.allChars.forEach(E.resetChar); try { rs(); fn(); } catch (e) { console.warn('act2 probe', e.stack); } rs(); };

  const SH = {}, sub = {};

  // ---------------------------------------------------------------- L13 "But Mia hugs his leg every day. "So he's not lonely," she says."
  // S28 'far' DAY (10:40): over Daniel's shoulder across the square, Mia kneeling at the statue's leg (day extras walking past);
  // S29 'leg' (at "so"): Mia close at the leg, cheek on the ice, her face turned to the lens, the left mitten on the shin
  const D13 = rel(LEO, LRY, -1.6, 3.7), RY13 = faceTo(D13, LEO);
  // (act2) her head turned a little further OFF the shin (LEGYAW, sign chosen at load: away from the statue) so her face reads
  let LEGYAW = 0;
  const miaLeg = lt => { SET.legHug('mia', 'leo', lt, {}); if (LEGYAW) CH.mia.P.Head.rotation.y += LEGYAW; SET.mittens('mia', 'left'); };
  let FAR = { P: A(rel(D13, RY13, 0.85, -1.5, 1.7)), L: A(at(D13, 1.3).lerp(at(LEO, 0.7), 0.75)) };
  let LEG = { P: A(rel(LEO, LRY, 1.3, 2.2, 1.0)), L: A(rel(LEO, LRY, 0.35, 0.4, 0.75)) };
  probe(() => { SET.leoStatue(LEO, LRY, 3, { fist: 'blob', snow: 0.5 });
    let best = -9; for (const y of [0.55, -0.55]) { LEGYAW = y; miaLeg(0); const h = headOf('mia'), aw = h.p.clone().sub(LEO).setY(0).normalize().dot(h.f); if (aw > best) { best = aw; var by = y; } } LEGYAW = by;
    miaLeg(0); const hm = headOf('mia');
    // S29: the lens off her cheek, swung AWAY from the statue (her face is pressed to the shin): her face + the left mitten
    const away = hm.p.clone().sub(LEO).setY(0).normalize(), d = hm.f.clone().multiplyScalar(0.55).add(away).normalize();
    LEG = { P: A(hm.p.clone().addScaledVector(d, 1.45).add(v3(0, 0.38, 0))), L: A(hm.p.clone().add(v3(0, -0.12, 0)).lerp(LEO.clone().setY(hm.p.y - 0.1), 0.18)) };
    // (hunt2) that lens saw the BACK of her head (her face is pressed into the shin, one eye at the edge); a ring probe round her
    // head found her face + the left mitten only from world yaw ~100 deg (+X side), the statue's shin + fist arm framing her
    { const c = v3(...LEG.L), a = 1.75; LEG = { P: A(c.clone().add(v3(Math.sin(a) * 1.5, 0.35, Math.cos(a) * 1.5))), L: A(c) }; }
    S('dan', D13, RY13, { t: 0, face: 'sad', calm: true, headX: 0.12 }); const hd = headOf('dan');
    // S28: over Daniel's right shoulder (his head in the lower left third), Mia + the statue across the snow
    FAR = { P: A(hd.p.clone().addScaledVector(hd.f, -1.7).addScaledVector(hd.r, 0.95).add(v3(0, 0.55, 0))), L: A(hd.p.clone().lerp(hm.p, 0.5).add(v3(0, -0.05, 0))) }; });
  sub[13] = [{ tag: 'far', P: FAR.P, L: FAR.L, drift: DD, ease: 'out', push: 0.12 },
    { at: 'so', tag: 'leg', P: LEG.P, L: LEG.L, drift: DD, ease: 'out', push: 0.1 }];
  const dayExtras = (lt) => {
    E.walk('v3', v3(-16, 0, 10), v3(6, 0, 14), clamp(lt / 7), lt, { speed: 8, face: 'happy' });
    E.walk('v12', v3(12, 0, -12), v3(-6, 0, -16), clamp(lt / 7), lt + 1, { speed: 8, face: 'normal' });
    E.walk('v30', v3(-12, 0, -4), v3(-2, 0, -14), clamp(lt / 6), lt + 2, { speed: 7, face: 'happy' });
    S('v29', rel(LEO, LRY, 5.5, 5.0), 0.4, { t: lt, face: 'happy', calm: true }); S('v7', rel(LEO, LRY, 6.2, 4.5), 0.9 + PI, { t: lt + 1, face: 'happy', calm: true });
    S('v15', rel(LEO, LRY, -6.5, 3.0), 2.2, { t: lt + 3, face: 'happy', calm: true }); S('v20', rel(LEO, LRY, -7.2, 3.8), 2.2 + PI - 0.4, { t: lt + 2, face: 'normal', calm: true, talk: 1 }); };
  SH[13] = (tag, lt, T) => { lk('hday', LEO); SET.clock(10, 40); statues(T, { leo: true, snow: 0.5 });
    miaLeg(lt);
    if (tag === 'far') S('dan', D13, RY13, { t: lt, face: 'sad', calm: true, headX: 0.12 });
    dayExtras(lt); cam(); warm(LEO, 0.8); };

  // ---------------------------------------------------------------- L14 "This year, right before midnight, Mia started crying."
  // S30 'clock' the clock face at 11:58 (the hands start moving on "this"), the bell, a slow push; S31 'cry' (at "mia"): Mia close,
  // her chin wobbling, breath fog, her left mitten wiping her eye (the bare right hand down at her side, out of frame)
  const MRY = PI - 0.3;
  const miaCry = (lt, face, o = {}) => { SET.cry('mia', F, MRY, lt, { face, hands: 0, sob: o.sob ?? 1 });
    // the left mitten up at her eye (wiping), the right arm down and a little back: the bare hand stays hidden behind her coat
    // (the lens is on her LEFT); o.both: both fists to the eyes, the right one turned in behind the left
    const wipe = o.wipe ?? 1; SET.aim('mia', 'ArmL', 0.25 + 2.3 * wipe, 0, 0.36 * wipe - 0.06);
    if (o.both) SET.aim('mia', 'ArmR', 2.45, 0, -0.5); else SET.aim('mia', 'ArmR', -0.32, 0, 0.05);
    SET.mittens('mia', 'left'); };
  let CRY = { P: A(rel(F, MRY, -0.35, 1.45, 1.15)), L: A(rel(F, MRY, 0, 0, 0.98)) }, SCARED = CRY;
  probe(() => { miaCry(0, 'wobble', { wipe: 0.6 }); const hd = headOf('mia'); CRY = headLens(hd, 0.1, 1.45, 0.12, -0.2); SCARED = headLens(hd, 0.05, 1.55, 0.15, -0.22); });   // (hunt2) a 0.62 / 0.5 -> 0.1 / 0.05: the wiping mitten was over her whole face
  sub[14] = [{ tag: 'clock', P: [1.6, 13.6, -12.6], L: [0, 18.4, -24], drift: DD, ease: 'out', push: 0.18 },
    { at: 'mia', tag: 'cry', P: CRY.P, L: CRY.L, drift: DD, ease: 'out', push: 0.06 }];
  SH[14] = (tag, lt, T) => { lk('hnight', tag === 'clock' ? v3(0, 16, -24) : F); night(T); clockThis(T); statues(T, { leo: true });
    miaCry(lt, tag === 'cry' && T >= W(14, 'crying') - 0.05 ? 'tears' : 'wobble', { wipe: tag === 'cry' ? 0.3 + 0.7 * sm(W(14, 'started'), W(14, 'crying') + 0.2, T) : 0 }); SET.breath('mia', T, { k: 1 });
    S('dan', rel(F, MRY, 1.7, -0.7), MRY - 0.9, { t: lt, face: 'worried', calm: true });
    cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 2.6]] }); warm(F, 1.5); };

  // ---------------------------------------------------------------- L15 ""It's my fault Leo is ice. Last year, I got lost. Leo found me.""
  // S32 'fault' this year: Mia to Daniel, over his shoulder, tears; S33 'lost' (at "last") MIA'S MEMORY (hmia): Mia alone in the
  // smoke at her eye height, crying (BOTH mittens); S34 'found' (at "leo#1"): Leo coming through the smoke, reaching for her hand
  // Daniel stands in front of her, a little to her LEFT (her mitten side), facing her; the lens over his right shoulder
  const D15 = rel(F, MRY, -0.55, 1.25), RYD15 = faceTo(D15, F);
  const M15 = rel(LEO, LRY, 0.4, -4.6), RYM15 = faceTo(M15, rel(LEO, LRY, 3.6, -5.6));
  let FAULT = { P: A(rel(D15, RYD15, 0.5, -0.6, 1.6)), L: A(at(F, 1.15)) };
  probe(() => { miaCry(0, 'tears', { wipe: 0.4 }); CH.mia.P.Head.rotation.y += 0.5; const hm = headOf('mia'); S('dan', D15, RYD15, { t: 0, face: 'worried', calm: true, headX: 0.2 }); const hd = headOf('dan');
    // (hunt2) the over-the-shoulder showed only her profile, no mitten, her arm over half her face; a front lens repeated S31 (a
    // jump cut). Now: the over-the-shoulder closer + aimed lower, her head turned +0.5 to Daniel, her mitten at her chest (wipe 0.4)
    FAULT = { P: A(hd.p.clone().addScaledVector(hd.f, -0.75).addScaledVector(hd.r, 0.7).add(v3(0, 0.35, 0))), L: A(hm.p.clone().add(v3(0, -0.3, 0)).lerp(hd.p, 0.15)) }; });
  sub[15] = [{ tag: 'fault', P: FAULT.P, L: FAULT.L, drift: DD, ease: 'out', push: 0.12 },
    { at: 'last', tag: 'lost', P: A(orb(M15, RYM15, 0.25, 2.2, 1.1)), L: A(at(M15, 0.95)), drift: DD, ease: 'out', push: 0.15 },
    { at: 'leo#1', tag: 'found', P: A(rel(M15, RYM15, -1.05, -1.5, 1.5)), L: A(at(orb(M15, RYM15, 0.1, 2.3, 0), 1.45)), drift: D0, ease: 'out' }];
  SH[15] = (tag, lt, T) => {
    if (tag === 'fault') { lk('hnight', F); night(T); clockThis(T); statues(T, { leo: true });
      miaCry(lt, 'tears', { wipe: 0.4 }); CH.mia.P.Head.rotation.y += 0.5; SET.breath('mia', T, { k: 0.9 });   // (hunt2) wipe 0.3 -> 0.4, her face turned to Daniel (= to the lens over his shoulder)
      S('dan', D15, RYD15, { t: lt, face: 'worried', calm: true, headX: 0.2 }); cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 2.6]] }); warm(F, 1.5); return; }
    lk('hmia', M15); night(T, { seed: 11 }); SET.clock(11, 59.8); statues(T); SET.smoke(T, { T0: T - 3, at: SMK, r: 8, haze: 0.45 });
    SET.cry('mia', M15, RYM15, lt, { face: 'wail', hands: tag === 'lost' ? 0.55 : 0 }); SET.mittens('mia', 'pair');   // (hunt2) S34 hands 0.2 -> 0 + the left arm out from her side: her mitten reads over her shoulder
    if (tag === 'found') SET.aim('mia', 'ArmL', 0.35, 0, -0.4);
    if (tag === 'found') { const lp = orb(M15, RYM15, 0.1, 2.3 - 0.9 * sm(W(15, 'leo#1'), W(15, 'me') + 0.3, T), 0);
      S('leo', lp, faceTo(lp, M15), { t: lt, face: 'worried', calm: true, reach: 0.7 }); }
    cam(); crowd(T, 'scatter', { from: SMK, clear: [[M15.x, M15.z, 2.6]] }); warm(M15, 1.3); };

  // ---------------------------------------------------------------- L16 ""He dragged me to Dad and pushed me. Then the crowd swallowed him. I was too scared to tell.""
  // S35 'drag' side-on: Leo running her to Dad by the hand, then THE SHOVE on "pushed" (right arm out to THE angle); S36 'swallow'
  // (at "then"): her view from Dad's arms, the running crowd closing over Leo frozen in the push; S37 'scared' (at "i") this year:
  // Mia crying hard (fists to her eyes: the left mitten, the right fist turned in)
  const DA16 = rel(LEO, LRY, 0.2, -4.0);
  // (hunt2) S35: the drag starts 4 m behind Leo's spot (DA16): the old fixed lens framed the empty spot until "pushed" (nobody in
  // frame at 20 %). Wider, further back on his right, the target follows Mia (trk) from the drag into the shove
  sub[16] = [{ tag: 'drag', P: A(rel(LEO, LRY, 4.8, -1.8, 1.5)), P1: A(rel(LEO, LRY, 4.8, 0.6, 1.5)), L: A(rel(LEO, LRY, 0.3, -2.6, 1.1)), L1: A(rel(LEO, LRY, 0, 1.0, 1.2)), trk: ['mia', [0, 0.6, 0], 0.35], drift: D0, ease: 'out', beats: [B.push('pushed', 0.9, 0.5, { lead: -0.05 })] },
    { at: 'then', tag: 'swallow', P: A(rel(LEO, LRY, -3.1, 3.9, 1.5)), L: A(at(LEO, 1.35)), drift: D0, ease: 'out', push: 0.12 },   // (hunt2) was rel(-1.9, 4.9): 0.7 m behind Dad's shoulder (a dark blur over a third of the frame)
    { at: 'i', tag: 'scared', P: SCARED.P, L: SCARED.L, drift: DD, ease: 'out', push: 0.08 }];
  SH[16] = (tag, lt, T) => {
    if (tag === 'scared') { lk('hnight', F); night(T); clockThis(T); statues(T, { leo: true });
      miaCry(lt, 'wail', { wipe: 1, sob: 1.4 }); SET.breath('mia', T, { k: 1.1 }); cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 2.6]] }); warm(F, 1.5); return; }
    lk('hmia', LEO); night(T, { seed: 11 }); SET.clock(11, 59.9); statues(T); SET.smoke(T, { T0: T - 4, at: rel(LEO, LRY, -7, -2), r: 6, k: 0.4 });
    const T0p = W(16, 'and'), k = sm(T0p - 0.25, W(16, 'me#1') + 0.6, T);
    if (T < T0p - 0.25) { SET.dragBy('leo', 'mia', DA16, LEO, sm(W(16, 'he') - 0.4, T0p - 0.25, T), lt, {}); SET.mittens('mia', 'pair'); }
    else { SET.push16('leo', 'mia', LEO, LRY, 0.25 + 0.75 * k, lt, { to: rel(DADC, LRY, 0, -0.8) }); SET.mittens('mia', k > 0.55 ? 'left' : 'pair'); if (k > 0.55) SET.fistMitten('leo', 'blob', 'ArmL'); }
    if (tag === 'swallow') SET.frost('leo', 0.25);
    S('dad', DADC, LRY + PI, { t: lt, face: 'shock', calm: true, reach: 0.9 });
    cam(); crowd(T, 'scatter', { from: SMK, clear: [[LEO.x, LEO.z, tag === 'swallow' ? 1.2 : 2.6], [DADC.x, DADC.z, 1.8]] }); warm(LEO, 1.4); };

  // ---------------------------------------------------------------- L17 "Leo wasn't pointing. He was pushing."
  // S38 'push' Mia's memory: Leo in the follow-through of the shove (THE pose, not iced), Mia flying off toward Dad; S39 'statue'
  // MATCH CUT on "He": the statue in the SAME pose through the SAME lens; CRASH 6 "pushing"
  // (act2) 3/4 front from his LEFT: the face clear of the thrusting right arm, the arm out toward where Mia flies (the old lens
  // at his right, 66 deg, put the arm across his face)
  // (hunt2) further out and aimed forward of him (a -1.2 R 3.8 -> -1.0 R 4.6, target 0.5 -> 1.1 fwd): Mia flying had her head cut off
  const LREV_P = orb(LEO, LRY, -1.0, 3.9, 1.6), LREV_L = rel(LEO, LRY, 0.0, 1.0, 1.2);
  sub[17] = [{ tag: 'push', P: A(LREV_P), L: A(LREV_L), drift: 0.05, ease: 'out' },
    { at: 'he', tag: 'statue', P: A(LREV_P), L: A(LREV_L), L1: A(rel(LEO, LRY, 0.0, 0.35, 1.35)), drift: 0.05, ease: 'out', beats: [B.crashIn('pushing', 0.7, { lead: -0.05 })] }];
  SH[17] = (tag, lt, T) => {
    if (tag === 'push') { lk('hmia', LEO); night(T, { seed: 11 }); SET.clock(11, 59.9); statues(T); SET.smoke(T, { T0: T - 4, at: rel(LEO, LRY, -7, -2), r: 6, k: 0.3 });
      SET.statue16('leo', LEO, LRY, { ice: 0, mitten: 'blob', face: 'determined' });
      fly('mia', rel(LEO, LRY, 0, 1.4), rel(DADC, LRY, 0, -0.8), 0.18 + 0.2 * sm(W(17, 'leo'), W(17, 'he'), T), LRY); SET.mittens('mia', 'left');
      S('dad', DADC, LRY + PI, { t: lt, face: 'shock', calm: true, reach: 0.9 }); cam(); crowd(T, 'scatter', { from: SMK, clear: [[LEO.x, LEO.z, 2.4], [DADC.x, DADC.z, 1.8]] }); warm(LEO, 1.4); return; }
    lk('hnight', LEO); night(T); clockThis(T); statues(T, { leo: true }); cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 2.4]] }); warm(LEO, 1.4); };

  // ---------------------------------------------------------------- L18 "And the pink thing in his fist? Not candy. Mia's mitten. It came off in his hand."
  // S40 'fist' the fist close, still the blob: CRASH 7 "pink"; S41 'mitten' (at "mia's") lower + closer: the WHOLE mitten (thumb, cuff,
  // pom-pom) for the first time: CRASH 8 "mitten"; S42 'came' (at "it") Mia's memory insert: his left hand closing on her mitten as she
  // flies away (it comes off on "off")
  let FIST = rel(LEO, LRY, -0.6, 0.13, 0.9);
  // (hunt2) the real fist (the statue's left hand end, probed) instead of a guessed point; S40 closer on it, S41 from lower left at
  // 0.9 m with a small crash (the old 0.35 crash from 1.34 m put the lens INSIDE the ice arm at 0.8 of the shot)
  probe(() => { SET.leoStatue(LEO, LRY, 3, { fist: 'blob', snow: 0.7 }); FIST = SET.hand('leo', 'ArmL').clone(); });
  sub[18] = [{ tag: 'fist', P: A(orb(FIST, LRY, -1.0, 1.4, 0.25)), L: A(FIST.clone().add(v3(0, -0.1, 0))), drift: DD, ease: 'out', beats: [B.crashIn('pink', 0.5, { lead: -0.06 })] },
    { at: "mia's", tag: 'mitten', P: A(orb(FIST, LRY, -1.3, 0.95, 0.05)), L: A(FIST.clone().add(v3(0, -0.1, 0))), drift: DD, ease: 'out', beats: [B.crashIn('mitten', 0.75, { lead: -0.05 })] },
    { at: 'it', tag: 'came', P: A(rel(LEO, LRY, -2.0, 2.6, 1.2)), L: A(rel(LEO, LRY, -0.3, 0.9, 1.0)), drift: D0, ease: 'out' }];   // (hunt2) lens moved to his front-left
  SH[18] = (tag, lt, T) => {
    if (tag !== 'came') { lk('hnight', FIST); night(T); clockThis(T); statues(T, { leo: true, fist: tag === 'fist' ? 'blob' : 'mitten' }); cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 2.4]] }); warm(FIST, 1.2, v3(-0.8, 0.8, 1.2)); return; }
    lk('hmia', LEO); night(T, { seed: 11 }); SET.clock(11, 59.9); statues(T); SET.smoke(T, { T0: T - 4, at: rel(LEO, LRY, 4.5, -1.0), r: 7, k: 0.8 });
    const k = 0.42 + 0.35 * sm(W(18, 'it'), W(18, 'hand'), T);
    SET.push16('leo', 'mia', LEO, LRY, k, lt, { to: rel(DADC, LRY, 0, -0.8) });
    const off = T > W(18, 'off'); SET.mittens('mia', off ? 'left' : 'pair'); if (off) SET.fistMitten('leo', 'mitten', 'ArmL');
    cam(); crowd(T, 'scatter', { from: SMK, clear: [[LEO.x, LEO.z, 2.4]] }); warm(LEO, 1.4); };

  // ---------------------------------------------------------------- L19 "He didn't save himself. He saved my sister."
  // S43 'bare' this year: Mia facing the lens holds up her BARE right hand (the first time it shows), Daniel looking down at it;
  // S44 'saved' (at "he#1"): Daniel close, looking across the square at the statue, determined
  const D19 = F.clone().add(v3(-0.5, 0, 0.2)), M19 = F.clone().add(v3(0.55, 0, 0)), RYD19 = faceTo(D19, LEO);
  const BARE_P = M19.clone().lerp(D19, 0.4).add(v3(0, 1.6, 2.5));
  sub[19] = [{ tag: 'bare', P: A(BARE_P), L: A(at(M19.clone().lerp(D19, 0.5), 1.3)), drift: DD, ease: 'out', push: 0.12 },
    { at: 'he#1', tag: 'saved', P: A(orb(D19, RYD19, -0.75, 1.75, 1.8)), L: A(at(D19, 1.55)), drift: DD, ease: 'out', push: 0.15 }];
  SH[19] = (tag, lt, T) => { lk('hnight', F); night(T); clockThis(T); statues(T, { leo: true });
    S('mia', M19, faceTo(M19, BARE_P) + 0.35, { t: lt, face: 'sad', calm: true, nostance: true, headX: 0.35 }); SET.aim('mia', 'ArmR', 1.15, 0, -0.15); SET.aim('mia', 'ArmL', 0.1, 0, -0.06); SET.mittens('mia', 'left');
    if (tag === 'bare') S('dan', D19, faceTo(D19, M19) - 0.5, { t: lt, face: 'sad', calm: true, headX: 0.4 }); else S('dan', D19, RYD19, { t: lt, face: 'determined', calm: true });
    cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 2.6]] }); warm(F, 1.5); };

  // ---------------------------------------------------------------- L20 "Then the clock chimed. BONG. One."
  // S45 'bong' the clock at 12:00 + the bell swinging, crash-in on "bong"; S46 'one' (at "one") the square: everyone grabbing partners; BIG "1"
  sub[20] = [{ tag: 'bong', P: [2.0, 16.0, -14.0], L: [0, 20.4, -25], drift: DD, ease: 'out', beats: [B.crashIn('bong', 0.5, { lead: -0.22, dur: 0.32 })] },   // (hunt2) crash in the silence before BONG: done by the cut to "One"
    { at: 'one', tag: 'one', P: [-2.6, 2.6, 15.5], L: [2.5, 3.0, -12], drift: D0, ease: 'out', push: 0.15 }];
  SH[20] = (tag, lt, T) => { lk('hnight', tag === 'bong' ? v3(0, 18, -24) : v3(0, 0, 0)); night(T); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS);
    S('dan', F, FRY, { t: lt, face: 'determined', calm: true }); S('mia', rel(F, FRY, 0.9, 0.4), FRY - 0.2, { t: lt, face: 'sad', calm: true }); SET.mittens('mia', 'left');
    S('dad', rel(F, LRY, 0.4, 3.0), LRY + PI, { t: lt, face: 'worried', calm: true }); S('mom', rel(F, LRY, -0.9, 2.8), LRY + PI, { t: lt, face: 'worried', calm: true });
    cam(); crowd(T, 'pair', { k: 0.4 + 0.6 * sm(W(20, 'one') - 0.1, W(20, 'one') + 0.6, T), clear: [[F.x, F.z, 4.0]] }); warm(F, 1.2); };

  // ---------------------------------------------------------------- L21 "I pushed Mia to Dad, just like Leo did. And I ran. Two. Three."
  // S47 'push' the mirror of S35: Daniel shoves Mia to Dad, the SAME arm angle; S48 'run' (at "and"): Daniel sprinting off toward the
  // statue, tracked from in front-left; "2" "3"
  const DADT = rel(F, LRY, 0, 3.9);
  // (act2) the mirror of S35 from Leo's other side: the lens tracks with the shove, from Daniel's lunge to Mia landing in Dad's arms
  // (hunt2) from his front-left (side -4.7 f 1.2 -> -3.6 f 3.2): the old lens had Daniel's back / the back of his head to it; it
  // ends on Dad's front-left (f 1.6, 48 deg off his facing) as he catches her (from behind him it was Dad's back)
  sub[21] = [{ tag: 'push', P: A(rel(F, LRY, -3.6, 3.2, 1.7)), P1: A(rel(F, LRY, -2.6, 1.6, 1.7)), L: A(rel(F, LRY, 0, 1.5, 1.3)), L1: A(rel(F, LRY, -0.2, 3.4, 1.5)), drift: D0, ease: 'inOut', beats: [B.push('dad', 0.88, 0.5, { lead: -0.05 })] },
    { at: 'and', tag: 'run', P: A(runP(W(21, 'and'), [1.6, 1.6, 3.4])), P1: A(runP(W(22, 'through'), [1.6, 1.6, 3.4])), L: A(runP(W(21, 'and'), [0, 1.3, 0])), L1: A(runP(W(22, 'through'), [0, 1.3, 0])), drift: D0, ease: 'lin' }];
  SH[21] = (tag, lt, T) => { lk('hnight', F); night(T); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS);
    if (tag === 'push') { const k = sm(W(21, 'i'), W(21, 'dad') + 0.3, T);
      SET.push16('dan', 'mia', F, LRY, k, lt, { to: rel(DADT, LRY, 0, -0.7), leftHold: false });
      // she lands in Dad's arms (a lift hug) the moment the flight ends
      if (k >= 1) SET.hug16('dad', 'mia', DADT, LRY + PI, lt, { lift: true, bf: 'worried', sf: 'tears' }); else S('dad', DADT, LRY + PI, { t: lt, face: 'shock', calm: true, reach: 0.9 });
      SET.mittens('mia', 'left'); }
    else { SET.weave('dan', PATH, runU(T), lt, {}); SET.hug16('dad', 'mia', DADT, LRY + PI, lt, { lift: true, bf: 'worried', sf: 'tears' }); SET.mittens('mia', 'left'); }
    cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 2.5], [DADT.x, DADT.z, 1.8], ...(tag === 'push' ? [[rel(F, LRY, -2.2, 1.4).x, rel(F, LRY, -2.2, 1.4).z, 2.0]] : [])], path: [[F.x, F.z, LEO.x, LEO.z, 1.2]] }); warm(tag === 'push' ? F : CH.dan.g.position, 1.5); };

  // ---------------------------------------------------------------- L22 "Through the crowd. Four. Five. Six."
  // S49 'weave' low and IN FRONT of him running at the lens, the hugging crowd whipping past; S50 'ahead' (at "five") over his
  // shoulder: the statue ahead getting bigger
  sub[22] = [{ tag: 'weave', P: A(runP(W(22, 'through'), [0.4, 0.95, 3.3])), P1: A(runP(W(22, 'five'), [0.4, 0.95, 3.3])), L: A(runP(W(22, 'through'), [0, 1.45, 0])), L1: A(runP(W(22, 'five'), [0, 1.45, 0])), drift: D0, ease: 'lin' },
    { at: 'five', tag: 'ahead', P: A(runP(W(22, 'five'), [0.9, 1.85, -2.6])), P1: A(runP(W(23, 'i') - 0.4, [0.9, 1.85, -2.6])), L: A(at(LEO, 1.5)), drift: D0, ease: 'lin' }];
  SH[22] = (tag, lt, T) => { lk('hnight', CH.dan.g.position); night(T); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS);
    SET.weave('dan', PATH, runU(T), lt, {}); SET.breath('dan', T, { k: 0.8 });
    cam(); crowd(T, 'hug', { path: [[F.x, F.z, LEO.x, LEO.z, 1.2]] }); warm(CH.dan.g.position, 1.5); };

  // ---------------------------------------------------------------- L23 "I hugged Leo. Cold as a freezer. Seven."
  // S51 'hug' Daniel throwing his arms round ice Leo, 3/4 front of both faces: CRASH 9 "hugged"; S52 'cold' (at "cold"): Daniel
  // close, cheek on the ice, breath fog; "7" (the frost starts on "seven")
  // (hunt2) S51 from Leo's front-RIGHT (a ring probe): Daniel's face next to the statue's face and his arm across its chest = a hug;
  // the old front lens read as Daniel standing beside the statue with one arm out
  sub[23] = [{ tag: 'hug', P: A(orb(rel(LEO, LRY, -0.6, 0), LRY, 0.4, 2.8, 2.3)), L: A(rel(LEO, LRY, -0.6, 0, 1.5)), drift: DD, ease: 'out', beats: [B.crashIn('hugged', 0.75, { lead: -0.05 })] },
    { at: 'cold', tag: 'cold', P: A(rel(LEO, LRY, -0.5, 2.4, 2.0)), L: A(rel(LEO, LRY, -0.8, 0, 1.65)), drift: DD, ease: 'out', push: 0.12 }];
  SH[23] = (tag, lt, T) => { lk('hnight', LEO); night(T); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS);
    SET.chainHug(null, lt, {}); SET.breath('dan', T, { k: 1.2 }); SET.frost('dan', 0.05 * sm(W(23, 'seven') - 0.1, W(23, 'seven') + 0.3, T));
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 4.0]] }); warm(LEO, 1.4, v3(-1.2, 1.6, 1.4)); };

  // the per-frame wrapper (u, lt): the sub-shot tag + story time from the engine
  const shots = {};
  for (let i = A0; i <= A1; i++) shots[i] = (u, lt) => { E.CUR.fill = 0.7; SH[i](E.CUR.tag, lt, E.CUR.T, u); };
  window.A2 = { E, SH, W, sub, LEO, LRY, F, M15, RYM15, D15, RYD15, D19, M19, RYD19, FIST, DADC, LEG, CRY, FAULT, headOf, rel, orb, fw, sd };   // scratch probes only
  return { lines: [A0, A1], shots, sub };
}
