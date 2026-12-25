// docs/shotlist.md as runnable sub-shot lists (TEST=sl17): the #17 "Silent After Dark" cut on build/timing.json (36 lines).
// Camera + a minimal staging per line on the real #17 world (m17/street17 + world17 + room17), the Hark (m17/hark17) and the
// cast (cast17), so every shot's framing, light and blocking can be judged on a still. The acts part copies LN[i] (stage + subs)
// into act1.js (lines 0-11), act2.js (12-23), act3.js (24-35); docs/STAGING.md is the pose authority, docs/shotlist.md says where
// this file differs.
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence), never seconds: the user's voice will replace the placeholder.
// Lenses are re-solved every frame: each sub-shot has a lens fn (A, t) -> { P, L } on the staged anchors A, written into the
// sub-shot's P / L before cam(), so the engine's beats (crash-ins, pushes, whips, shakes) and drift ride on top.
// Run: TEST=sl17 STILLS=<dir> SHOTS=<lines> FRAC=0.5 node src/render.js stills 540 960       (one still per LINE)
//      one still per SHOT: OUT=<dir> SEGS=1,5 FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s17hark/shotlist/shots17.js
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B, clamp } = E;
  const st = SET.st, MAP = SET.MAP, H = SET.hark;
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ looks (flashback grades)
  E.LOOKS.kflash = { ...E.LOOKS.knight, sat: 0.45, con: 1.04, bri: 1.08, exp: 2.05 };    // the mailman's night (line 1), the chimney flash (2)
  E.LOOKS.kmorn = { ...E.LOOKS.kday, sat: 0.7, exp: 1.0 };                                // the morning after (line 1 socks)
  E.LOOKS.kdayfb = { ...E.LOOKS.kday, sat: 0.55, con: 1.03, bri: 1.06 };                  // flashbacks by day (9 little Daniel, 10 Mom's scare)
  for (const n of ['kflash', 'kmorn', 'kdayfb']) { const L = E.LOOKS[n]; if (L.sun && !L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z); }
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`sl17: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const UP = v3(0, 1, 0);
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const ryTo = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z));     // R6 ry facing from -> to (ry 0 faces -Z)
  const fwdRy = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const stand = (id, p, ry, t, face, o = {}) => { S(id, p, ry, { t, face, calm: true, ...o }); SET.groundFeet(id, o.gy || SET.gy); return CH[id]; };
  // faceL: the head fills fr of the frame height (fov 85: frame h = 1.833 d) from az (deg, 0 in front, + toward the char's left)
  const faceL = (id, fr, az = 30, el = 0.05, o = {}) => { const p = head(id), hh = 0.42 * CH[id].sc / 0.407, d = hh / (fr * 1.833);
    const dir = fwdRy(CH[id].g.rotation.y).applyAxisAngle(UP, az * PI / 180), P = p.clone().addScaledVector(dir, d); P.y += el * d;
    const L = (o.at ? o.at.clone() : p.clone()); L.y -= (o.drop ?? 0.22) * d; return { P, L }; };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' },   // far-L street lenses (L 15-30 m away): mostly yaw, almost no crane
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('SL17', k, ...a); };
  // the bedroom / kitchen frames (room17 / world17)
  const Bd = (x, y, z) => v3(MAP.Bedroom.x + x, MAP.Bedroom.y + y, MAP.Bedroom.z + z);
  const RYb = () => SET.gy(MAP.Bedroom.x - 5, MAP.Bedroom.z);
  const Bf = (x, z) => Bd(x, 0, z).setY(RYb());
  const Bl = (x, y, z) => Bf(x, z).add(v3(0, y, 0));
  const KF = () => MAP.KitchenFloor.clone();

  // ================================================================================================ THE HARK: one countdown, pure in t
  // Every landing = one sound = one roof nearer (docs/SCRIPT.md countdown). The spoken number = the roof it lands on (SET.ROOFS
  // keys: 7 the church .. 1 next door, 0 OUR roof). Lines 0-4 it stands at the BACK of the church nave ("on the church roof"); the
  // first hic's jump (line 5 THUMP, "Seven roofs") brings it to the FRONT of the church roof, over the street: roof 7.
  let HL = null;
  const harkList = () => HL || (HL = [
    { S: H.stance(7), t: -1e9 },
    { S: H.stance(7, { shift: [0, 4.0] }), t: W(5, 'thump'), fly: 0.75, cr: 0.32 },
    { S: H.stance(6), t: W(12, 'six'), fly: 0.45, cr: 0.15 },
    { S: H.stance(5), t: W(12, 'five'), fly: 0.45, cr: 0.15 },
    { S: H.stance(4), t: W(14, 'four'), fly: 0.5, cr: 0.2 },
    { S: H.stance(3), t: W(16, 'three', 1), fly: 0.36, cr: 0.08 },
    { S: H.stance(2), t: W(16, 'two'), fly: 0.36, cr: 0.08 },
    { S: H.stance(1), t: W(16, 'one'), fly: 0.4, cr: 0.1 },
    { S: H.stance(0), t: W(18, 'thump'), fly: 0.32, cr: 0.08 },
    { S: H.stance('E1'), t: W(21, 'hop'), fly: 0.34, cr: 0.06 },
    { S: H.stance('E2'), t: W(21, 'hop', 1), fly: 0.34, cr: 0.06 },
    { S: H.stance('bus', { yaw: 0 }), t: W(23, 'landed'), fly: 0.8, cr: 0.3 },
    { S: H.stance('well', { yaw: 0 }), t: W(26, 'landed'), fly: 0.85, cr: 0.3 },
  ]);
  // the ear's target after each landing: our house until the chase, then the kids
  const OURS = () => st(0, 4.5, -10.5);
  const harkP = (t, o = {}) => { const L = harkList(); let j = 1; while (j < L.length && t >= L[j].t) j++;
    const earO = { earAt: o.earAt || OURS(), tTurn: o.tTurn ?? -1e9, from: o.from };
    if (j < L.length && t >= L[j].t - L[j].fly - L[j].cr) return H.jump(L[j - 1].S, L[j].S, t, L[j].t, { fly: L[j].fly, crouch: L[j].cr, standA: earO, standB: earO });
    const k = j - 1; if (k >= 1 && t - L[k].t < 1.8) return H.jump(L[k - 1].S, L[k].S, t, L[k].t, { fly: L[k].fly, crouch: L[k].cr, standA: earO, standB: earO });
    return H.stand(L[k].S, t, earO); };
  const harkDo = (t, o = {}) => { const P = harkP(t, o); if (o.mod) o.mod(P); if (globalThis.NOHARK) return P; H.pose(P); return P; };
  const harkOn = t => { const L = harkList(); let k = 0; while (k + 1 < L.length && t >= L[k + 1].t) k++; return L[k].S; };

  // ================================================================================================ the kids' route (street, pure in t)
  const WELL = () => st(35, 0, -1.5);
  const runX = t => lerp(0.8, 12.5, clamp((t - TM[21].start) / (TM[21].end - TM[21].start)));        // line 21 piggy run east
  const kitchenGlass = (t, K) => SET.kitchen && SET.kitchen.glass && SET.kitchen.glass(t, K);

  // ============================================================================================ ACT 1 (lines 0-11)
  // L0 HOOK, frame 0 mid-action: the night street looking west down the lamps, the Hark at the back of the church roof, its pink
  // ear ALREADY swivelling toward the lens (the turn started 0.35 s before the first word), lit windows, the moon. On "sound" the
  // ear snaps the last bit; CRASH "finds" onto the ear (from a nearer lens on the second sub).
  const hookLens = st(-33, 1.8, 0.8);
  LN[0] = { look: 'knight', street: 1, stage: (t, tag) => { harkDo(t, { earAt: tag === 'hook' ? hookLens : st(-40, 3, 0), tTurn: W(0, 'in') - 0.35, from: -1.3 }); SET.smoke(t); return {}; }, subs: [
    sp('hook', 0, () => ({ P: hookLens.clone(), L: st(-60, 10.5, -17) }), { drift: DS, beats: [B.push('sound', 0.8, 1.2)] }),
    sp('roofs', 'the', () => ({ P: st(-41, 2.0, 5.0), L: st(-62, 13.0, -21) }), { drift: DS, beats: [B.crashIn('finds', 0.55, { lead: -0.08, dur: 0.45 })] }),
  ] };
  // L1 the mailman (flashback grade, night): ah-ah-ACHOO on his porch ("sneezed"); "Next morning": his neat socks + cap on the mat
  LN[1] = { look: 'kflash', lookOf: tag => tag === 'socks' ? 'kmorn' : 'kflash', street: 1, stage: (t, tag) => {
    const p = MAP.MailPorch ? MAP.MailPorch.clone() : st(-46.5, 0.45, 9.9);
    if (tag === 'socks') { SET.mailPile(p, 0.3); return { p }; }
    SET.bigSneeze('mail', p, 0, t - W(1, 'sneezed') - 0.1, t, { gy: () => p.y }); return { p }; }, subs: [
    sp('sneeze', 0, A => { const h = head('mail'); return { P: h.clone().add(v3(1.0, -0.1, -2.4)), L: h.clone().add(v3(-0.1, -0.45, 0)) }; }, { drift: DD, beats: [B.crashIn('sneezed', 0.7, { lead: 0.1, dur: 0.35 }), B.shake('sneezed')] }),
    sp('socks', 'next', A => ({ P: A.p.clone().add(v3(0.5, 2.2, -1.6)), L: A.p.clone().add(v3(0, 0.1, 0)) }), { drift: DD, beats: [B.push('socks', 0.8, 1.0)] }),
  ] };
  // L2 the Hark (present: still on the church, listening): low wide, crane-feel up on "Hark"; the ear (no face) crash on "ear";
  // "arms that reach down chimneys": a flashback-grade insert, a night long ago: it on roof 4, its arm down roof 3's chimney
  LN[2] = { look: 'knight', lookOf: tag => tag === 'chim' ? 'kflash' : 'knight', street: 1, stage: (t, tag) => {
    if (tag === 'chim') { const s = H.stance(4, { shift: [1.6, 0] }); H.pose(H.reachChimney(s, SET.ROOFS[3].chim, sm(W(2, 'and'), W(2, 'chimneys') + 0.3, t), { t })); return {}; }
    harkDo(t, { earAt: st(-60, 2, 6) }); SET.smoke(t); return {}; }, subs: [
    sp('hark', 0, () => ({ P: st(-54, 1.6, 4.5), L: st(-63, 12.5, -22) }), { drift: DS, beats: [B.crane('hark', 10, { dur: 1.0 })] }),
    sp('ear', 'no', () => ({ P: st(-58, 15.5, -5), L: st(-64, 18.5, -23.5) }), { drift: DD, beats: [B.push('ear', 0.88, 0.5)] }),
    sp('chim', 'and', () => ({ P: st(-19, 5.5, 2.5), L: st(-27, 10, -14) }), { drift: DS }),
  ] };
  // L3 the bedroom just after sunset: Daniel (glasses) waves at the lens, Mia beside him; "Mia" closer on her, the jerk on "hiccups"
  const kidsRoom = (t, o = {}) => { const md = Bf(-6.5, -1.0), dd = Bf(-5.3, -1.2);
    if (o.dan === 'wave') { SET.waveBye('dan', dd, PI, t); SET.groundFeet('dan', SET.gy); } else if (o.dan !== false) stand('dan', dd, PI + (o.dry ?? 0.3), t, o.dface || 'scared', { headX: o.dHead });
    if (o.mia !== false) SET.hicStand('mia', md, PI - 0.15, t, o.hics || [], { face: o.mface || 'scared' }); return { md, dd }; };
  LN[3] = { look: 'kroom', stage: (t, tag) => kidsRoom(t, { dan: t < W(3, 'and') ? 'wave' : undefined, dface: t < W(3, 'hiccups') ? 'happy' : 'gasp', mface: 'happy', hics: [W(3, 'hiccups')] }), subs: [
    sp('dan', 0, () => ({ P: Bl(-5.7, 1.5, 3.5), L: Bl(-5.9, 1.05, -1.1) }), { drift: D0, beats: [B.push('mia', 0.8, 1.0)] }),
  ] };
  // L4 "Hic." crash on Mia's jerk (Daniel's shoulder in frame); "On the church roof": far wide down the street, the ear turns to us
  LN[4] = { look: 'kroom', lookOf: tag => tag === 'church' ? 'knight' : 'kroom', street: tag => tag === 'church', stage: (t, tag) => {
    if (tag === 'church') { harkDo(t, { earAt: OURS(), tTurn: W(4, 'turned') - 0.15, from: -1.2 }); SET.smoke(t); return {}; }
    return kidsRoom(t, { dface: 'fright', hics: [W(4, 'hic')] }); }, subs: [
    sp('dan', 0, null, { cont: true, beats: [B.crashIn('hic', 0.6, { lead: -0.06, dur: 0.35 })] }),
    sp('church', 'on', () => ({ P: st(-22, 4.2, 2.2), L: st(-62, 12, -20) }), { drift: DS, beats: [B.push('turned', 0.82, 1.0)] }),
  ] };
  // L5 the rule + the first jump: side wide of the church roof; it crouches and leaps toward the street, THUMP on the front of the
  // church roof (dust off the slates), the cut on "THUMP." to a low lens under it (shake); "Seven roofs" holds on it there
  LN[5] = { look: 'knight', street: 1, stage: (t) => { harkDo(t); SET.smoke(t); return {}; }, subs: [
    sp('rule', 0, () => ({ P: st(-46, 2.6, 1.0), L: st(-63, 12.5, -18) }), { drift: DS }),
    sp('thump', 'thump', () => ({ P: st(-51, 1.9, 4.6), L: st(-63, 12.5, -18.5) }), { drift: DS, beats: [B.shake('thump'), B.push('seven', 0.85, 0.8)] }),
  ] };
  // L6 the silent-town gags: two neighbours signing under a lamp; "Nobody": a family tiptoeing in socks (low, on the feet)
  LN[6] = { look: 'knight', street: 1, stage: (t, tag) => {
    if (tag === 'sign') { SET.signTalk('v4', st(-12.6, 0, -5.4), -PI / 2 - 0.35, t); SET.signTalk('v9', st(-11.0, 0, -5.4), PI / 2 + 0.35, t + 0.3); return {}; }
    const x0 = 2 + 0.7 * (t - W(6, 'nobody')); [['dad', 0], ['mom', -1.3], ['dan', -2.6], ['mia', -3.7]].forEach(([id, dx], j) => SET.tiptoe(id, st(x0 + dx, 0, -5.3 + (j % 2) * 0.35), -PI / 2, 0.7 * t + dx, t + j));
    return { x0 }; }, subs: [
    sp('sign', 0, () => ({ P: st(-11.8, 1.65, -1.7), L: st(-11.8, 1.45, -5.4) }), { drift: D0 }),
    sp('socks', 'nobody', A => ({ P: st(A.x0 - 0.6, 0.8, -1.0), L: st(A.x0 - 2.0, 0.55, -5.3) }), { drift: D0, beats: [B.push('socks', 0.75, 0.8)] }),
  ] };
  // L7 the bakery front (in-world signs only): "SOFT BREAD ONLY" + the loaves in the stall; "Crunchy": snap-in on the toast poster
  LN[7] = { look: 'knight', street: 1, stage: () => ({}), subs: [
    sp('bakery', 0, () => ({ P: st(-25.5, 2.0, 1.8), L: st(-29.5, 3.2, 10.5) }), { drift: D0, beats: [B.push('bread', 0.8, 1.0)] }),
    sp('toast', 'crunchy', () => ({ P: st(-31.2, 1.7, 6.0), L: st(-31.4, 1.9, 10.4) }), { drift: DD, beats: [B.crashIn('illegal', 0.65, { lead: -0.08 })] }),
  ] };
  // L8 THE PLANT (sunset, hold it): wide 3/4 of the well, the TINY POINTED ROOF whole, Dad turning the screw handle; push on "lid"
  LN[8] = { look: 'kdusk', sunset: 1, street: 1, stage: (t) => { const turns = 3 * (1 - sm(W(8, 'screws'), W(8, 'well') + 0.3, t));
    SET.well.pose({ turns, open: 0 }); const c = SET.well.screwTop(); SET.crank('dad', c, 0, SET.crankA(W(8, 'screws'), t, 3, W(8, 'well') - W(8, 'screws') + 0.3), t, { leftOn: null, face: 'normal' }); return { c }; }, subs: [
    sp('well', 0, A => ({ P: st(31.0, 2.0, -3.8), L: st(35, 1.6, -1.3) }), { drift: DS, beats: [B.push('lid', 0.82, 1.2)] }),
  ] };
  // L9 flashback (day): little Daniel shouts down the open well ("talks back"); "Say": Dad slaps the lid on
  LN[9] = { look: 'kdayfb', street: 1, stage: (t, tag) => { const W0 = WELL();
    if (tag === 'talks') { SET.well.pose({ turns: 3, open: 1 }); SET.leanOver('dan', W0.clone().add(v3(0, 0, 1.25)), W0.clone().setY(SET.well.lidAt.y), t, { face: 'happy' });
      stand('dad', W0.clone().add(v3(1.7, 0, 1.0)), ryTo(W0.clone().add(v3(1.7, 0, 1.0)), W0), t, 'worried'); return {}; }
    const c = SET.well.lidAt.clone(), k = lerp(0.3, 1, sm(W(9, 'it') - 0.4, W(9, 'it') + 0.4, t)); const r = SET.slamLid('dad', { c, R: 0.84 }, 0, k, t);
    const l = SET.well.lid; l.parent.updateMatrixWorld(true); const pinv = l.parent.matrixWorld.clone().invert(); l.position.copy(r.p.clone().applyMatrix4(pinv)); l.quaternion.copy(l.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(r.q));
    stand('dan', W0.clone().add(v3(-1.4, 0, 1.2)), ryTo(W0.clone().add(v3(-1.4, 0, 1.2)), W0), t, 'gasp'); return { c }; }, subs: [
    sp('talks', 0, () => ({ P: st(36.6, 1.3, 3.6), L: st(35, 1.05, -0.4) }), { drift: D0 }),
    sp('slap', 'say', A => ({ P: A.c.clone().add(v3(2.8, 1.3, -2.9)), L: A.c.clone().add(v3(0, 0.6, 0.5)) }), { drift: D0, beats: [B.crashIn('it', 0.72, { lead: 0, dur: 0.4 }), B.shake('it')] }),
  ] };
  // L10 flashback (day): Mom springs out at the padded front door, Mia shrieks; "First": night kitchen, Daniel hands Mia the glass
  const KP = () => KF().add(v3(-0.6, 0, 0)), MIAK = () => KP().add(v3(-0.4, 0, -1.3));
  LN[10] = { look: 'kdayfb', lookOf: tag => tag === 'water' ? 'kroom' : 'kdayfb', stage: (t, tag) => {
    if (tag === 'mom') { const d = MAP.FrontDoor.clone(), mp = d.clone().add(v3(0.7, 0, 0.2)), kp = mp.clone().add(v3(1.6, 0, 0.7));
      SET.armsOut('mom', mp, ryTo(mp, kp), t, { k: sm(W(10, 'says') - 0.2, W(10, 'says') + 0.2, t), face: 'scream' }); SET.groundFeet('mom', SET.gy);
      stand('mia', kp, ryTo(kp, mp), t, 'terror'); return { mp, kp }; }
    const r = SET.gulp('mia', MIAK(), PI * 0.8, 0, t); kitchenGlass(t, { hand: r.at });
    stand('dan', KP(), PI / 2, t, 'brave'); return {}; }, subs: [
    sp('mom', 0, A => { const m = A.mp.clone().lerp(A.kp, 0.5); return { P: m.clone().add(v3(1.2, 1.5, 2.6)), L: m.clone().add(v3(0, 1.05, 0)) }; }, { drift: D0, beats: [B.crashIn('scare', 0.75, { dur: 0.4 })] }),
    sp('water', 'first', () => { const m = KP().lerp(MIAK(), 0.5); return { P: m.clone().add(v3(-2.6, 1.55, 2.3)), L: m.clone().add(v3(0, 1.0, 0)) }; }, { drift: D0 }),
  ] };
  // L11 Mia gulps; "The glass slipped": the floor-level lens, the glass falls, Daniel's sock foot catches it an inch over the TILES
  const glassK = () => ({ slip: W(11, 'slipped'), caught: W(11, 'caught') + 0.05, flip: W(12, 'flew'), smash: W(12, 'smash') });
  const kitchenCatch = (t, o = {}) => { const p = KP(), kc = sm(W(11, 'slipped') - 0.1, W(11, 'caught'), t);
    const r = SET.footCatch('dan', p, PI / 2, t < W(11, 'slipped') - 0.1 ? 0 : kc, t);
    const g = SET.gulp('mia', MIAK(), PI * 0.8, o.gulpK ? o.gulpK(t) : 0, t);
    if (o.hic) SET.hicStand('mia', MIAK(), PI * 0.8, t, [W(12, 'hiccupped')], { face: 'scared' });
    kitchenGlass(t, { hand: g.at, foot: r.top, footQ: r.q, ...glassK() }); return { r, p }; };
  LN[11] = { look: 'kroom', stage: (t, tag) => kitchenCatch(t, { gulpK: tt => tt < W(11, 'slipped') ? sm(W(11, 'mia') - 0.2, W(11, 'gulped') + 0.25, tt) * (1 - sm(W(11, 'gulped') + 0.3, W(11, 'slipped'), tt)) : 0 }), subs: [
    sp('water', 0, null, { cont: true, beats: [B.push('gulped', 0.85, 0.7)] }),
    sp('catch', 'the', A => ({ P: A.p.clone().add(v3(-2.3, 0.45, 1.9)), L: A.p.clone().add(v3(-0.5, 0.45, 0)) }), { drift: DD, beats: [B.crashIn('caught', 0.6, { lead: -0.05, dur: 0.4 })] }),
  ] };

  // ============================================================================================ ACT 2 (lines 12-23)
  // L12 the hiccup knocks it off the foot: wide, it flips in an arc, CRASH-in "Smash" onto the shards; "Six." "Five.": the street,
  // two landings: roof 6 then roof 5 (dust), a low lens west of our house
  LN[12] = { look: 'kroom', lookOf: tag => tag === 'six' ? 'knight' : 'kroom', street: tag => tag === 'six', stage: (t, tag) => {
    if (tag === 'six') { harkDo(t); SET.smoke(t); return {}; } return kitchenCatch(t, { hic: true }); }, subs: [
    sp('flip', 0, A => ({ P: A.p.clone().add(v3(-3.3, 1.3, 2.6)), L: A.p.clone().add(v3(0.1, 0.55, -0.1)) }), { drift: D0, beats: [B.crashIn('smash', 0.55, { lead: -0.06, dur: 0.35 }), B.shake('smash')] }),
    sp('six', 'six', () => ({ P: st(-28, 2.0, 1.5), L: st(-46, 10.5, -14) }), { drift: DS, beats: [B.shake('five', 0.7)] }),
  ] };
  // L13 hold your breath: slow push MCU, the face red on "red", purple on "purple"; Daniel counting on his fingers
  LN[13] = { look: 'kroom', stage: (t) => { const k = 0.35 + 0.25 * sm(W(13, 'red') - 0.3, W(13, 'red') + 0.2, t) + 0.4 * sm(W(13, 'purple') - 0.3, W(13, 'purple') + 0.2, t);
    SET.holdBreath('mia', Bf(-6.4, -1.0), PI - 0.1, k, t); SET.countFingers('dan', Bf(-5.3, -1.2), PI + 0.35, t, { t0: W(13, 'i'), per: 0.7 }); return {}; }, subs: [
    sp('breath', 0, () => { const m = head('mia').lerp(head('dan'), 0.35); return { P: m.clone().add(v3(0.55, 0.05, 2.7)), L: m.clone().add(v3(0, -0.4, 0)) }; }, { drift: DD }),
    sp('purple', 'her#2', () => faceL('mia', 0.22, 12, 0.04), { drift: DD, beats: [B.push('purple', 0.85, 0.8)] }),
  ] };
  // L14 the burst: crash-in x0.5 + shake on "HIC!"; "Four.": the street, the landing on roof 4
  LN[14] = { look: 'kroom', lookOf: tag => tag === 'four' ? 'knight' : 'kroom', street: tag => tag === 'four', stage: (t, tag) => {
    if (tag === 'four') { harkDo(t); SET.smoke(t); return {}; }
    SET.burst('mia', Bf(-6.4, -1.0), PI - 0.1, t - W(14, 'hic'), t, { k: 1 }); stand('dan', Bf(-5.3, -1.2), PI + 0.35, t, t > W(14, 'hic') ? 'fright' : 'brave'); return {}; }, subs: [
    sp('burst', 0, () => { const h = head('mia'); return { P: h.clone().add(v3(0.35, 0.05, 3.0)), L: h.clone().add(v3(0, -0.45, 0)) }; }, { drift: DD, beats: [B.crashIn('hic', 0.55, { lead: -0.06, dur: 0.3 }), B.shake('hic')] }),
    sp('four', 'four', () => ({ P: st(-24, 2.0, 4.6), L: st(-35, 10.5, -14) }), { drift: DS, beats: [B.shake('four', 0.7)] }),
  ] };
  // L15 Mom's cure: Daniel holding Dad's gorilla mask on (MCU); "I jumped": from behind Mia, he leaps out of the closet (snap-zoom)
  LN[15] = { look: 'kroom', stage: (t, tag) => {
    if (tag === 'mask') { stand('dan', Bf(-5.4, -1.2), PI + 0.4, t, 'normal'); SET.mask('dan', true); stand('mia', Bf(-6.6, -1.0), PI - 0.1, t, 'scared'); return {}; }
    SET.bedroom.closet(sm(W(15, 'jumped') - 0.3, W(15, 'jumped'), t)); const Cp = MAP.Closet.clone().setY(RYb()), Bp = Cp.clone().add(v3(0.4, 0, -1.4));
    SET.maskJump('dan', Cp, Bp, clamp((t - W(15, 'jumped') + 0.1) / 0.9), t); stand('mia', Bf(-8.3, 1.4 - 2.6), PI + 0.3 - PI, t, 'scared'); return { Cp }; }, subs: [
    sp('mask', 0, () => faceL('dan', 0.2, 30, 0.04), { drift: DD, beats: [B.push('mask', 0.85, 0.8)] }),
    sp('jump', 'i', A => ({ P: Bl(-7.6, 1.45, -2.6), L: A.Cp.clone().add(v3(0, 1.1, 0)) }), { drift: D0, beats: [B.crashIn('jumped', 0.62, { lead: -0.05, dur: 0.4 })] }),
  ] };
  // L16 she giggles behind her hand (three giggles); "Three." "Two." "One.": the street, three quick landings 3, 2, 1 (next door)
  LN[16] = { look: 'kroom', lookOf: tag => tag === 'count' ? 'knight' : 'kroom', street: tag => tag === 'count', stage: (t, tag) => {
    if (tag === 'count') { harkDo(t); SET.smoke(t); return {}; }
    SET.giggle('mia', Bf(-6.4, -1.0), PI - 0.1, t, { gigs: [W(16, 'giggled'), W(16, 'three') - 0.05, W(16, 'times') + 0.3] }); stand('dan', Bf(-5.1, -1.3), PI + 0.5, t, 'gasp'); SET.mask('dan', true); return {}; }, subs: [
    sp('giggle', 0, () => { const m = head('mia').lerp(head('dan'), 0.3); return { P: m.clone().add(v3(0.4, 0.05, 2.9)), L: m.clone().add(v3(0, -0.45, 0)) }; }, { drift: DD, beats: [B.push('giggled', 0.8, 0.8)] }),
    sp('count', 'three#1', () => ({ P: st(-2.0, 1.7, 0.6), L: st(-17, 9.0, -14) }), { drift: DS, beats: [B.shake('one', 0.8)] }),
  ] };
  // L17 POV out of our window over the porch roof: the Hark on roof 1 (next door), its ear pressed to their chimney; "Its ear": push
  const earOnChim = (P, t) => { H.earTo(P, SET.ROOFS[1].chim, t, -1e9, { cup: 0.35 }); };
  LN[17] = { look: 'knight', street: 1, stage: (t) => { harkDo(t, { earAt: SET.ROOFS[1].chim }); return {}; }, subs: [
    sp('pov', 0, () => ({ P: st(-0.6, 5.0, -7.6), L: st(-8.5, 11, -15) }), { drift: DD }),
    sp('ear', 'its', () => ({ P: st(-3.5, 9.5, -5.5), L: SET.ROOFS[1].chim.clone().add(v3(0, 2.5, 0)) }), { drift: DD, beats: [B.push('pressed', 0.82, 1.2)] }),
  ] };
  // L18 "Hic.": Mia jerks; THUMP overhead: shake, dust rains from the ceiling, the lens tilts up; "Our roof.": outside, it on OUR roof
  LN[18] = { look: 'kroom', lookOf: tag => tag === 'ours' ? 'knight' : 'kroom', street: tag => tag === 'ours', stage: (t, tag) => {
    if (tag === 'ours') { harkDo(t); return {}; }
    SET.ceilingDust(W(18, 'thump'), t, { at: Bd(-5.9, 0, -1.1) }); return kidsRoom(t, { dface: t > W(18, 'thump') ? 'fright' : 'scared', dHead: t > W(18, 'thump') ? 0.45 : 0, hics: [W(18, 'hic')] }); }, subs: [
    sp('hic', 0, () => ({ P: Bl(-5.6, 1.3, 2.4), L: Bl(-5.9, 1.25, -1.1) }), { drift: DD, beats: [B.crashIn('hic', 0.7, { lead: -0.06, dur: 0.3 }), B.shake('thump'), { at: 'thump', tilt: 22, dur: 0.45, ease: 'out' }] }),
    sp('ours', 'our', () => ({ P: st(5.5, 1.5, 4.8), L: st(0, 9.5, -14) }), { drift: DS, beats: [B.push('roof', 0.85, 0.8)] }),
  ] };
  // L19 "A long black arm slid down our chimney": exterior, it leans over our ridge and plunges the arm into the flue; "Into our
  // bedroom": low by the hearth, the arm creeps out of the firebox, fingers feeling the air; Mia on the floor by her bed
  const fireArm = (t, u, o = {}) => { const F = MAP.Fireplace; const fb = { flue: F.flue.clone().add(v3(0, 1.6, -0.1)), mouth: F.p.clone().add(v3(0, 0.3, -0.2)), out: v3(0, 0, 1) };
    H.pose(H.roomArm(fb, MAP.BedMia.head.clone().add(v3(0, 0.25, 0.05)), u, t, o)); };
  const miaFloor = t => { const bm = MAP.BedMia; stand('mia', v3(bm.p.x + 1.3, RYb(), bm.p.z + 1.6), PI * 0.8, t, 'terror'); stand('dan', v3(bm.p.x + 0.4, RYb(), bm.p.z + 2.6), PI * 0.85, t, 'fright'); };
  LN[19] = { look: 'knight', lookOf: tag => tag === 'room' ? 'kroom' : 'knight', street: tag => tag === 'chim', stage: (t, tag) => {
    if (tag === 'chim') { H.pose(H.reachChimney(H.stance(0), SET.ROOFS[0].chim, sm(W(19, 'slid') - 0.2, W(19, 'chimney') + 0.4, t), { t })); return {}; }
    fireArm(t, lerp(0.25, 0.7, sm(W(19, 'into'), W(19, 'mia') + 0.3, t))); miaFloor(t); return {}; }, subs: [
    sp('chim', 0, () => ({ P: st(6.5, 3.2, 4.0), L: st(0.5, 10.5, -14) }), { drift: DS, beats: [B.push('down', 0.85, 1.0)] }),
    sp('room', 'into', () => { const F = MAP.Fireplace; return { P: F.p.clone().add(v3(1.7, 1.2, 4.3)), L: F.p.clone().add(v3(-0.8, 0.3, 1.4)) }; }, { drift: DD }),
  ] };
  // L20 the fingers pat her pillow (insert); "I grabbed Mia": from outside, Daniel climbs out of the window onto the porch roof, Mia
  // piggyback (the sash up)
  const sillLens = () => { const s = MAP.BedroomSill.clone(); return { P: s.clone().add(v3(-3.6, 0.6, 1.6)), L: s.clone().add(v3(-0.4, 0.2, 0)) }; };
  const porchGy = (x, z) => { const h = SET.roomPorch; const rc = new THREE.Raycaster(v3(x, RYb() + 6, z), v3(0, -1, 0)); h.updateMatrixWorld(true); const hit = rc.intersectObject(h, true)[0]; return hit ? hit.point.y : RYb() - 2; };
  LN[20] = { look: 'kroom', lookOf: tag => tag === 'out' ? 'knight' : 'kroom', stage: (t, tag) => {
    if (tag === 'pat') { fireArm(t, 1, { pat: [W(20, 'patted') - 0.1, W(20, 'pillow') + 0.5] }); SET.bedroom.pillowPat && SET.bedroom.pillowPat(t, [W(20, 'patted'), W(20, 'patted') + 0.23, W(20, 'pillow'), W(20, 'pillow') + 0.23]); miaFloor(t); return {}; }
    SET.bedroom.window(1); SET.climbOut('dan', MAP.BedroomSill.clone(), v3(-1, 0, 0), lerp(0.35, 1, sm(W(20, 'climbed') - 0.3, W(20, 'window') + 0.35, t)), t, { rider: 'mia', gyOut: porchGy }); return {}; }, subs: [
    sp('pat', 0, () => { const p = MAP.BedMia.head.clone(); return { P: p.clone().add(v3(3.0, 1.9, 2.0)), L: p.clone().add(v3(0.5, 0.0, 0.7)) }; }, { drift: DD }),
    sp('out', 'i', () => { const s = MAP.BedroomSill.clone(); return { P: s.clone().add(v3(-3.0, 0.9, -2.6)), L: s.clone().add(v3(-0.5, 0.1, 0)) }; }, { drift: D0 }),
  ] };
  // L21 the chase: Daniel running east on the north sidewalk with Mia on his back (she hiccups), the Hark hopping ours -> E1 -> E2
  // right above them, one landing per "Hop"; "Roof by roof": low lens behind them looking up past them at the Hark overhead
  const piggy = (t, x, o = {}) => SET.piggyRun('dan', 'mia', st(x, 0, -5.3), -PI / 2, x, t, { riderFace: o.rf || 'scared', face: o.face || 'fright', mouth: o.mouth });
  LN[21] = { look: 'knight', street: 1, stage: (t, tag) => { const x = runX(t); piggy(t, x); const hk = [W(21, 'hic'), W(21, 'hic', 1)];
    const dt = SET.hicDt(hk, t); SET.hiccup('mia', dt, { amp: 0.8 }); harkDo(t, { earAt: head('mia') }); return { x }; }, subs: [
    sp('hop', 0, A => ({ P: st(A.x + 5.0, 1.3, -0.6), L: st(A.x + 0.5, 6.4, -10.5) }), { drift: DS, beats: [B.shake('hop', 0.6), B.shake('hop#1', 0.6)] }),
    sp('heads', 'roof', A => ({ P: st(A.x + 1.0, 1.4, 0.6), L: st(A.x + 2.5, 6.8, -11) }), { drift: DS }),
  ] };
  // L22 the orange cat knocks the can over: CRASH-in + shake on "CRASH!" (Daniel frozen in the background)
  LN[22] = { look: 'knight', street: 1, stage: (t) => { SET.trashCrash(t, { at: W(22, 'crash') });
    const x = lerp(12.5, 18.6, sm(TM[22].start, W(22, 'crash') - 0.3, t)); if (t < W(22, 'crash') - 0.3) piggy(t, x); else SET.freeze('dan', st(x, 0, -5.3), -PI / 2 + 0.5, t, { rider: 'mia' });
    harkDo(t, { earAt: MAP.TrashCan }); return { x }; }, subs: [
    sp('cat', 0, () => ({ P: st(19.3, 1.25, -3.6), L: st(21.4, 0.6, -7.6) }), { drift: DD, beats: [B.crashIn('crash', 0.6, { lead: -0.06, dur: 0.3 }), B.shake('crash')] }),
  ] };
  // L23 "The Hark landed on the bus stop roof": wide from across the road, the jump E2 -> bus over the kids pressed against the
  // shelter; "Right above us.": low under the shelter looking up past the kids at its feet on the slab edge
  const busKids = t => SET.freeze('dan', st(24.5, 0, -5.0), PI, t, { rider: 'mia' });
  LN[23] = { look: 'knight', street: 1, stage: (t) => { busKids(t); harkDo(t, { earAt: st(24.4, 1.4, -5) }); return {}; }, subs: [
    sp('bus', 0, () => ({ P: st(27.5, 2.0, 6.8), L: st(22, 6.5, -6.5) }), { drift: DS, beats: [B.shake('landed'), B.push('roof', 0.85, 0.9)] }),
    sp('above', 'right', () => ({ P: st(26.6, 0.9, -2.7), L: st(24.4, 5.2, -5.6) }), { drift: DD }),
  ] };

  // ============================================================================================ ACT 3 (lines 24-35)
  // L24 the arm sweeps the sidewalk (wide); "Fingers brushed my glasses": the one tight insert, crash on "glasses", hold the breath
  LN[24] = { look: 'knight', street: 1, stage: (t, tag) => { busKids(t); const dg = head('dan').add(v3(0, 0.05, 0.25));
    harkDo(t, { earAt: dg, mod: P => { P.yaw = 0;
      if (tag === 'sweep') H.sweep(P, st(19, 0, -5.2), st(23, 0, -5.2), sm(W(24, 'swept') - 0.3, W(24, 'sidewalk') + 0.4, t), { side: 'L' });
      else H.brush(P, dg, sm(W(24, 'brushed') - 0.35, W(24, 'glasses') + 0.35, t), { side: 'R', from: v3(0.35, 0.1, 1.0) }); } }); return {}; }, subs: [
    sp('sweep', 0, () => ({ P: st(20.0, 1.4, -1.0), L: st(23.0, 2.0, -5.8) }), { drift: D0 }),
    sp('glasses', 'fingers', () => { const h = head('dan'); return { P: h.clone().add(v3(0.55, 0.12, 1.9)), L: h.clone().add(v3(0.1, -0.12, 0)) }; }, { drift: DD, beats: [B.crashIn('glasses', 0.65, { lead: -0.06, dur: 0.4 })] }),
  ] };
  // L25 hand clamped over Mia's mouth (piggyback version, cast review 2), sprinting across the square to the well: low tracking
  const sq = t => { const k = sm(TM[25].start, TM[25].end + 0.2, t); return st(lerp(25.5, 34.4, k), 0, lerp(-4.6, 0.6, k)); };
  LN[25] = { look: 'knight', street: 1, stage: (t) => { const p = sq(t); SET.piggyRun('dan', 'mia', p, ryTo(st(25.5, 0, -4.6), st(34.4, 0, 0.6)), p.x * 1.0, t, { mouth: true, face: 'fright', riderFace: 'huge' });
    harkDo(t, { earAt: p.clone().add(v3(0, 1.5, 0)) }); return { p }; }, subs: [
    sp('run', 0, A => ({ P: A.p.clone().add(v3(3.0, 1.1, 3.4)), L: A.p.clone().add(v3(-1.0, 1.5, -1.0)) }), { drift: D0, beats: [B.push('ran', 0.85, 0.8)] }),
  ] };
  // L26 the screw backs out (insert, Mia piggy), the squeak (sound only); "The Hark landed": the wide, bus -> the well's tiny roof
  const wellK = () => ({ unscrew: [W(26, 'unscrewed') - 0.1, W(26, 'squeak') + 0.2], open: [W(29, 'let') - 0.6, W(29, 'let')], slam: W(32, 'slammed'), screw: [W(32, 'screwed') - 0.1, W(32, 'tight') + 0.4] });
  const wellPose = t => SET.well.pose(SET.well.at(t, wellK()));
  const atWell = () => st(35, 0, -1.5 + 1.6);
  LN[26] = { look: 'knight', street: 1, stage: (t, tag) => { wellPose(t); const c = SET.well.screwTop();
    SET.crank('dan', c, 0, SET.crankA(W(26, 'unscrewed') - 0.1, t, -3, W(26, 'squeak') - W(26, 'unscrewed') + 0.3), t, { leftOn: null, face: 'fright' });
    { const mp = WELL().add(v3(-1.05, 0, 1.15)); stand('mia', mp, ryTo(mp, WELL()) - 0.4, t, 'scared'); }
    harkDo(t, { earAt: c }); return { c }; }, subs: [
    sp('screw', 0, A => ({ P: A.c.clone().add(v3(-0.4, 0.45, 3.3)), L: A.c.clone().add(v3(-0.4, 0.3, 0.6)) }), { drift: DD }),
    sp('landed', 'the#1', () => ({ P: st(41.5, 1.6, 9.0), L: st(33.5, 5.2, -2.5) }), { drift: DS, beats: [B.shake('landed'), B.push('roof', 0.88, 0.8)] }),
  ] };
  // L27 the ear comes down until it hangs in front of Mia's face: over Daniel's shoulder, crash on "ear"; "right in front": the reverse,
  // both faces huge, the pink bowl filling the top of the frame (THE BIG SCARE)
  const earDownU = t => sm(W(27, 'ear') - 0.1, W(27, 'down') + 0.5, t);
  const MIAW = () => st(34.75, 0, 0.0), DANW = () => st(35.55, 0, 0.55);   // after the unscrew Mia stands at the rim in front of Daniel
  const scared = t => { SET.freeze('mia', MIAW(), 0.15, t, { face: 'huge' }); SET.freeze('dan', DANW(), 0.35, t, { face: 'huge' }); };
  LN[27] = { look: 'knight', street: 1, stage: (t) => { wellPose(t); scared(t); H.pose(H.earDown(H.stance('well', { yaw: 0 }), head('mia'), earDownU(t), { t, lat: 1, gap: 0.55 })); return {}; }, subs: [
    sp('ear', 0, () => ({ P: st(39.6, 1.8, 4.8), L: st(35, 2.6, -0.2) }), { drift: DD, beats: [B.crashIn('ear', 0.7, { lead: -0.08 })] }),
    sp('face', 'right', () => { const m = head('mia').lerp(head('dan'), 0.5); return { P: st(33.1, 1.45, -1.0), L: st(35.2, 1.35, 0.35) }; }, { drift: DD }),
  ] };
  // L28 the idea: Daniel's eyes flick from the ear to the dark hole (MCU, glasses); "So what if": high over the rim, the open shaft
  LN[28] = { look: 'knight', street: 1, stage: (t) => { wellPose(t); SET.freeze('mia', MIAW(), 0.15, t, { face: 'huge' }); SET.freeze('dan', DANW(), 0.35, t, { face: t > W(28, 'goes') ? 'brave' : 'huge', headX: t > W(28, 'sound') ? 0.35 : 0 });
    H.pose(H.earDown(H.stance('well', { yaw: 0 }), head('mia'), 1, { t, lat: 1, gap: 0.55, twitch: true })); return {}; }, subs: [
    sp('idea', 0, () => faceL('dan', 0.2, 30, 0.05), { drift: DD, beats: [B.push('sound', 0.85, 1.0)] }),
    sp('shaft', 'so', () => ({ P: st(36.6, 3.1, 1.6), L: st(35, 0.2, -1.5) }), { drift: DD, beats: [B.push('bottom', 0.8, 1.0)] }),
  ] };
  // L29 he lets go (two-shot at the rim); "Mia hiccupped": from inside the shaft looking up at her face as she hiccups down it
  const miaLean = t => { const W0 = WELL(), p = W0.clone().add(v3(0, 0, 1.25)); SET.leanOver('mia', p, W0.clone().setY(SET.well.lidAt.y), t, { hics: [W(29, 'hiccupped')] });
    stand('dan', W0.clone().add(v3(1.15, 0, 1.25)), ryTo(W0.clone().add(v3(1.15, 0, 1.25)), W0) + 0.3, t, 'brave'); };
  const earHover = (t, tw) => { const P = H.earDown(H.stance('well', { yaw: 0 }), st(34.6, 1.25, 1.0), 1, { t, lat: 1, gap: 0.7, twitch: true }); if (tw) P.ear.yaw += tw; H.pose(P); };
  LN[29] = { look: 'knight', street: 1, stage: (t, tag) => { wellPose(t);
    if (tag === 'letgo' && t < W(29, 'go') + 0.1) { const W0 = WELL(), mp = W0.clone().add(v3(0, 0, 1.4)), dp = mp.clone().add(v3(0.75, 0, 0.45));
      stand('mia', mp, ryTo(mp, W0), t, 'huge'); stand('dan', dp, ryTo(dp, W0) + 0.25, t, 'brave'); SET.mouthCover('dan', 'ArmR', 'mia'); }
    else miaLean(t);
    earHover(t, 0); return {}; }, subs: [
    sp('letgo', 0, () => ({ P: st(33.0, 1.45, -1.3), L: st(35.2, 1.2, 0.7) }), { drift: D0 }),
    sp('down', 'mia', () => { const h = head('mia'), c = WELL().setY(SET.well.lidAt.y); return { P: c.clone().add(v3(0.12, -0.4, -0.05)), L: h }; }, { drift: DD }),
  ] };
  // L30 the well hiccups back (sound): the ear twitches toward the hole on every echo, puffs of grit out of the shaft; "A hundred": the
  // ear closer over the shaft, push
  const echoes = () => { const a = W(30, 'hiccupped'), b = TM[31].start + 0.6, out = []; for (let k = 0, x = a + 0.25; x < b; k++) { out.push(x); x += 0.28 + 0.02 * k; } return out; };
  const twitch = t => { let v = 0; for (const e of echoes()) { const d = t - e; if (d > 0 && d < 0.3) v += 0.25 * Math.sin(d * 21) * Math.exp(-d * 9); } return v; };
  LN[30] = { look: 'knight', street: 1, stage: (t, tag) => { wellPose(t); const W0 = WELL();
    stand('mia', W0.clone().add(v3(-0.4, 0, 1.6)), ryTo(W0.clone().add(v3(-0.4, 0, 1.6)), W0), t, 'huge'); stand('dan', W0.clone().add(v3(0.7, 0, 1.75)), ryTo(W0.clone().add(v3(0.7, 0, 1.75)), W0), t, 'gasp');
    earHover(t, twitch(t)); return {}; }, subs: [
    sp('echo', 0, () => ({ P: st(39.8, 2.1, 6.4), L: st(35, 2.3, -1.0) }), { drift: DS }),
    sp('deeper', 'a', () => ({ P: st(31.8, 1.9, 0.8), L: st(35, 1.7, -0.2) }), { drift: DD, beats: [B.push('deeper', 0.8, 1.2)] }),
  ] };
  // L31 the dive: wide on the well, arm first ("Arm first"), then the ear ("ear"), then the legs fold in like a closing umbrella ("all")
  const diveU = t => lerp(0, 0.38, sm(W(31, 'went') - 0.2, W(31, 'first') + 0.3, t)) + lerp(0, 0.3, sm(W(31, 'then') - 0.1, W(31, 'ear') + 0.3, t)) + lerp(0, 0.32, sm(W(31, 'then', 1) - 0.1, W(31, 'it') + 0.4, t));
  LN[31] = { look: 'knight', street: 1, stage: (t) => { wellPose(t); const W0 = WELL();
    stand('mia', W0.clone().add(v3(-1.5, 0, 2.2)), ryTo(W0.clone().add(v3(-1.5, 0, 2.2)), W0), t, 'huge'); stand('dan', W0.clone().add(v3(-0.5, 0, 2.6)), ryTo(W0.clone().add(v3(-0.5, 0, 2.6)), W0), t, 'gasp');
    H.pose(H.dive(H.stance('well', { yaw: 0 }), st(35, 0.85, -1.5), Math.min(1, diveU(t)), t)); return {}; }, subs: [
    sp('dive', 0, () => ({ P: st(41.0, 2.2, 8.8), L: st(35.2, 3.6, -1.5) }), { drift: DS }),
    sp('fold', 'then', () => ({ P: st(38.2, 2.4, 4.0), L: st(35, 1.6, -1.5) }), { drift: DD, beats: [{ at: 'all', crane: -12, dur: 0.8, ease: 'inOut' }] }),
  ] };
  // L32 SLAM: the lid falls back (crash-in + shake on "slammed"), Daniel cranks the screw tight
  LN[32] = { look: 'knight', street: 1, stage: (t) => { wellPose(t); const c = SET.well.screwTop();
    if (t < W(32, 'screwed') - 0.15) { const k = lerp(0.3, 1, sm(W(32, 'slammed') - 0.35, W(32, 'slammed') + 0.35, t)); const lc = SET.well.lidAt.clone(); SET.slamLid('dan', { c: lc, R: 0.84 }, 0, k, t); }
    else SET.crank('dan', c, 0, SET.crankA(W(32, 'screwed') - 0.1, t, 3, W(32, 'tight') - W(32, 'screwed') + 0.5), t, { leftOn: null, face: 'brave' });
    const W0 = WELL(); stand('mia', W0.clone().add(v3(-1.4, 0, 1.0)), ryTo(W0.clone().add(v3(-1.4, 0, 1.0)), W0), t, 'scared'); return { c }; }, subs: [
    sp('slam', 0, A => ({ P: st(36.6, 1.9, -3.6), L: st(35, 0.8, -1.0) }), { drift: DD, beats: [B.crashIn('slammed', 0.65, { lead: -0.06, dur: 0.3 }), B.shake('slammed')] }),
  ] };
  // L33 they wait (still, silent: her chest stays still); "Mom was right": Mia grins and signs "scared", Daniel laughs
  LN[33] = { look: 'knight', street: 1, stage: (t, tag) => { wellPose(t); const W0 = WELL(), mp = W0.clone().add(v3(-0.5, 0, 1.7)), dp = W0.clone().add(v3(0.6, 0, 1.7));
    if (tag === 'gone') { stand('mia', mp, ryTo(mp, dp), t, t > W(33, 'gone') ? 'relief' : 'scared'); stand('dan', dp, ryTo(dp, mp), t, 'whisper'); }
    else { SET.sign('mia', mp, PI + 0.15, 'scared', t, { face: 'giggle', k: sm(W(33, 'mom') - 0.1, W(33, 'right') + 0.2, t) }); stand('dan', dp, PI - 0.25, t, 'happy'); }
    return { mp, dp }; }, subs: [
    sp('gone', 0, () => { const m = head('mia').lerp(head('dan'), 0.5); return { P: m.clone().add(v3(0.2, 0.1, 2.6)), L: m.clone().add(v3(0, -0.45, 0)) }; }, { drift: DD }),
    sp('mom', 'mom', () => { const m = head('mia').lerp(head('dan'), 0.5); return { P: m.clone().add(v3(0.3, -0.1, 2.7)), L: m.clone().add(v3(0, -0.45, 0)) }; }, { drift: D0 }),
  ] };
  // L34 the town makes noise after dark: neighbours chatting out loud on the walk in noisy SHOES, a kid with toast, lit windows
  LN[34] = { look: 'knight', street: 1, stage: (t) => {
    const pp = [['v4', -6.6, -5.3, -PI / 2 - 0.5, 'laugh'], ['v9', -5.2, -5.4, PI / 2 + 0.5, 'happy'], ['dad', -2.0, -5.2, -PI / 2 - 0.3, 'happy'], ['mom', -0.8, -5.5, PI / 2 + 0.3, 'laugh'], ['t4', 1.6, -5.0, PI - 0.4, 'happy']];
    for (const [id, x, z, ry, f] of pp) { stand(id, st(x, 0, z), ry, t, f); SET.shoes(id, true); }
    SET.smoke(t); return {}; }, subs: [
    sp('town', 0, () => ({ P: st(-2.4, 1.9, 2.6), L: st(-2.8, 1.4, -5.6) }), { drift: DD, beats: [B.push('sound', 0.85, 1.0)] }),
  ] };
  // L35 night, the locked well in moonlight + its tiny roof: slow push; "Because down there": closer, the lid jumps on each faint hic
  const lidHops = () => [W(35, 'night') + 0.35, W(35, 'hark') + 0.05, W(35, 'hiccups') + 0.2, W(35, 'hiccups') + 0.85];
  LN[35] = { look: 'knight', street: 1, stage: (t) => { SET.well.pose(SET.well.at(t, { hops: lidHops() })); return {}; }, subs: [
    sp('well', 0, () => ({ P: st(41.5, 1.7, 7.6), L: st(35, 1.9, -1.5) }), { drift: DS, beats: [B.push('well', 0.85, 1.2)] }),
    sp('lid', 'because', () => ({ P: st(37.4, 1.55, 2.2), L: st(35, 0.85, -1.3) }), { drift: DD, beats: [B.push('hiccups', 0.8, 1.4)] }),
  ] };

  // ------------------------------------------------------------------------------------------------ install
  for (let i = 0; i < TM.length; i++) {
    const ln = LN[i]; if (!ln) continue;
    T.SUB[i] = ln.subs.map(s => { if (s.cont) return { cont: true, tag: s.tag, beats: s.beats || [] }; const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
    T.SHOTS[i] = () => {
      const tag = E.CUR.tag || ln.subs[0].tag; let own = ln, spec = ln.subs.find(q => q.tag === tag), SB = spec && T.SUB[i].find(q => q.tag === spec.tag);
      // the gap before a line's first word still belongs to the previous segment (its tag): stage + lens it with the line that owns it
      if (!spec) { for (let j = i - 1; j >= 0; j--) { const q = LN[j] && LN[j].subs.find(x => x.tag === tag && !x.cont); if (q) { own = LN[j]; spec = q; SB = T.SUB[j].find(x => x.tag === tag); break; } } }
      if (!spec) { spec = ln.subs[0]; SB = T.SUB[i][0]; }
      if (spec.cont) { for (let j = i - 1; j >= 0; j--) { const q = LN[j] && LN[j].subs.find(x => x.tag === spec.tag && !x.cont); if (q) { spec = { ...q, cont: true }; SB = T.SUB[j].find(x => x.tag === q.tag); break; } } }
      const t = E.CUR.T ?? E.T;
      SET.sunset(!!own.sunset);
      const A = own.stage(t, spec.tag) || {};
      let { P, L } = spec.lens(A, t);
      const street = typeof own.street === 'function' ? own.street(spec.tag) : own.street;
      if (street) { const gp = SET.st(0, 0, 0).y; if (P.y < gp + 0.3) P.y = gp + 0.3; }
      const lk = own.lookOf ? own.lookOf(spec.tag) : own.look;
      look(lk, L);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      // the engine's drift orbits / cranes around L (far L = metres of travel): never let it take the lens into the ground
      { const C = E.camera.position, gy = street ? SET.st(0, 0, 0).y : SET.gy(C.x, C.z); if (gy !== null && gy !== undefined && C.y < gy + 0.35) { C.y = gy + 0.35; E.camera.updateMatrixWorld(true); } }
      if (globalThis.CAMLOG) globalThis.CAMLOG.push([t.toFixed(2), i, spec.tag, E.camera.position.toArray().map(x => x.toFixed(2)).join(','), P.toArray().map(x => x.toFixed(2)).join(',')]);
      chk(i + spec.tag, 't', t.toFixed(2), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','), 'hark', H.g.visible ? H.torsoG.position.toArray().map(x => x.toFixed(1)).join(',') : '-', 'roof', H.g.visible ? '' : '');
    };
  }
}
