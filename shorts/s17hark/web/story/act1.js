// s17 "Silent After Dark" - ACT 1 (lines 0-11, docs/shotlist.md S01-S21): the hook (the Hark on the far church roof, its pink ear
// turning to the lens, crash on "finds"), the mailman's sneeze + his socks, the Hark (no face, one giant ear, the arm down a
// chimney), Daniel + Mia + the first hic, the ear turning on the church roof, THUMP seven roofs, the silent-town gags (sign
// language, socks), the bakery (SOFT BREAD ONLY / no crunchy toast), THE PLANT (Dad screws the iron lid on the well at sunset, its
// tiny roof), the well talks back (flashback), Mom's scare cure, the glass caught on Daniel's sock foot.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 11], shots: { i: fn }, sub: { i: [sub-shots] } })
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence; it THROWS on a missing word), never seconds: the voice
// is the Piper placeholder and will be swapped for the user's recording (re-run the voice install, nothing here changes).
// Lenses are re-solved every frame: each sub-shot has a lens fn (A, t) -> { P, L } on the staged anchors A, written into the
// sub-shot's P / L before cam(), so the engine's beats (crash-ins, pushes, shakes) and drift ride on top (the sl17.js install).
// Act-wide settings made here (docs/ACT_NOTES.md): E.CAM.cutOffset = 0.03; the flashback looks kflash / kmorn / kdayfb.
export default function act1(E) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B, clamp } = E;
  const st = SET.st, MAP = SET.MAP, H = SET.hark;
  E.CAM.cutOffset = 0.03;
  // HUNT: the mailman's big curly hair accessory swallowed his cap (the cap only showed while his head pitched forward in the
  // sneeze, a flicker on/off across S03). Only act1 uses 'mail': hide the hair once at build so the cap reads in every frame.
  if (CH.mail) CH.mail.g.traverse(n => { if (n.isMesh && /Accessory_\(hair\)/i.test(n.name)) n.visible = false; });
  // ------------------------------------------------------------------------------------------------ looks (flashback grades)
  E.LOOKS.kflash = { ...E.LOOKS.knight, sat: 0.45, con: 1.04, bri: 1.08, exp: 2.05 };    // the mailman's night (line 1), the chimney flash (2)
  E.LOOKS.kmorn = { ...E.LOOKS.kday, sat: 0.7, exp: 1.0 };                                // the morning after (line 1 socks)
  E.LOOKS.kdayfb = { ...E.LOOKS.kday, sat: 0.55, con: 1.03, bri: 1.06 };                  // flashbacks by day (9 little Daniel, 10 Mom's scare)
  for (const n of ['kflash', 'kmorn', 'kdayfb']) { const L = E.LOOKS[n]; if (L.sun && !L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z); }
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act1: no word ${w} in line ${i}`); };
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
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT1', k, ...a); };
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
    { S: H.stance(7, { shift: [0, -5] }), t: -1e9 },                          // the back of the nave (L0-L4)
    { S: H.stance(7), t: W(5, 'thump'), fly: 0.75, cr: 0.32 },                 // THUMP: the front of the nave, behind the steeple (shift 4 was inside it)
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
  const kitchenGlass = (t, K) => SET.kitchen && SET.kitchen.glass && SET.kitchen.glass(t, K);

  // ============================================================================================ ACT 1 (lines 0-11)
  // L0 HOOK, frame 0 mid-action: the night street looking west down the lamps, the Hark at the back of the church roof, its pink
  // ear ALREADY swivelling toward the lens (the turn started 0.35 s before the first word), lit windows, the moon. On "sound" the
  // ear snaps the last bit; CRASH "finds" onto the ear (from a nearer lens on the second sub).
  const hookLens = st(-49, 4.0, -1.0), findsLens = st(-46, 12, -6);
  LN[0] = { look: 'knight', street: 1, stage: (t, tag) => { harkDo(t, { earAt: tag === 'hook' ? hookLens : findsLens, tTurn: W(0, 'in') - 0.35, from: -1.3 }); SET.smoke(t); return {}; }, subs: [
    sp('hook', 0, () => ({ P: hookLens.clone(), L: st(-62.5, 15, -23) }), { drift: DS, beats: [B.push('sound', 0.8, 1.2)] }),
    sp('roofs', 'the', () => ({ P: findsLens.clone(), L: st(-63.4, 15.2, -23) }), { drift: DS, beats: [B.crashIn('finds', 0.68, { lead: -0.08, dur: 0.45 })] }),
  ] };
  // L1 the mailman (flashback grade, night): ah-ah-ACHOO on his porch ("sneezed"); "Next morning": his neat socks + cap on the mat
  LN[1] = { look: 'kflash', lookOf: tag => tag === 'socks' ? 'kmorn' : 'kflash', street: 1, stage: (t, tag) => {
    const p = MAP.MailPorch ? MAP.MailPorch.clone() : st(-46.5, 0.45, 9.9);
    if (tag === 'socks') { SET.mailPile(p, -1.2); return { p }; }   // the socks in front of the cap (seen from the porch side)
    SET.bigSneeze('mail', p, 0, t - W(1, 'sneezed') - 0.1, t, { gy: () => p.y }); return { p }; }, subs: [
    sp('sneeze', 0, A => { const h = head('mail'); return { P: h.clone().add(v3(1.25, -0.4, -3.5)), L: h.clone().add(v3(-0.1, -0.95, 0)) }; }, { drift: DD, beats: [B.crashIn('sneezed', 0.7, { lead: 0.1, dur: 0.35 }), B.shake('sneezed')] }),
    sp('socks', 'next', A => ({ P: A.p.clone().add(v3(-0.78, 0.4, -0.48)), L: A.p.clone().add(v3(0.08, 0.06, 0)) }), { drift: DD, beats: [B.push('socks', 0.85, 1.0)] }),
  ] };
  // L2 the Hark (present: still on the church, listening): low wide, crane-feel up on "Hark"; the ear (no face) crash on "ear";
  // "arms that reach down chimneys": a flashback-grade insert, a night long ago: it on roof 4, its arm down roof 3's chimney
  LN[2] = { look: 'knight', lookOf: tag => tag === 'chim' ? 'kflash' : 'knight', street: 1, stage: (t, tag) => {
    if (tag === 'chim') { const s = H.stance(4, { shift: [1.2, 0] }); /* hunt: shift 1.6 put its two east feet off roof 4, on the street */ H.pose(H.reachChimney(s, SET.ROOFS[3].chim, sm(W(2, 'and'), W(2, 'chimneys') + 0.3, t), { t })); return {}; }
    harkDo(t, { earAt: st(-60, 2, 6) }); SET.smoke(t); return {}; }, subs: [
    sp('hark', 0, () => ({ P: st(-50, 1.8, 1.5), L: st(-63.5, 13, -27) }), { drift: DS, beats: [B.crane('hark', 10, { dur: 1.0 })] }),
    sp('ear', 'no', () => ({ P: st(-58, 15.5, -5), L: st(-64, 18.5, -23.5) }), { drift: DD, beats: [B.push('ear', 0.88, 0.5)] }),
    sp('chim', 'and', () => ({ P: st(-20.0, 11.0, -4.6), L: st(-27.0, 12.4, -14) }), { drift: DD }),   // over the roofs: the arm going INTO the roof-3 flue
  ] };
  // L3 the bedroom just after sunset: Daniel (glasses) waves at the lens, Mia beside him; "Mia" closer on her, the jerk on "hiccups"
  const kidsRoom = (t, o = {}) => { const md = Bf(-6.4, -0.9), dd = Bf(-5.3, -1.2);
    if (o.dan === 'wave') { SET.waveBye('dan', dd, PI, t); SET.groundFeet('dan', SET.gy); } else if (o.dan !== false) stand('dan', dd, PI + (o.dry ?? 0.3), t, o.dface || 'scared', { headX: o.dHead });
    if (o.mia !== false) SET.hicStand('mia', md, PI + 0.2, t, o.hics || [], { face: o.mface || 'scared' }); return { md, dd }; };
  LN[3] = { look: 'kroom', stage: (t, tag) => kidsRoom(t, { dan: t < W(3, 'and') ? 'wave' : undefined, dface: t < W(3, 'hiccups') ? 'happy' : 'gasp', mface: 'happy', hics: [W(3, 'hiccups')] }), subs: [
    sp('dan', 0, (A, t) => ({ P: Bl(-6.0, 1.45, 2.7), L: Bl(-5.85, 1.1, -1.05).lerp(Bl(-6.05, 1.3, -0.95), sm(W(3, 'mia') - 0.2, W(3, 'mia') + 0.6, t)).lerp(Bl(-6.35, 1.3, -0.9), sm(W(4, 'hic') - 0.15, W(4, 'hic') + 0.15, t)) }), { drift: D0, beats: [B.push('mia', 0.88, 1.0)] }),
  ] };
  // L4 "Hic." crash on Mia's jerk (Daniel's shoulder in frame); "On the church roof": far wide down the street, the ear turns to us
  LN[4] = { look: 'kroom', lookOf: tag => tag === 'church' ? 'knight' : 'kroom', street: tag => tag === 'church', stage: (t, tag) => {
    if (tag === 'church') { harkDo(t, { earAt: OURS(), tTurn: W(4, 'turned') - 0.15, from: -1.2 }); SET.smoke(t); return {}; }
    return kidsRoom(t, { dface: 'fright', hics: [W(4, 'hic')] }); }, subs: [
    sp('dan', 0, null, { cont: true, beats: [B.crashIn('hic', 0.6, { lead: -0.06, dur: 0.35 })] }),
    sp('church', 'on', () => ({ P: st(-30, 4.0, 1.0), L: st(-62, 13.5, -24) }), { drift: DS, beats: [B.push('turned', 0.75, 1.0)] }),
  ] };
  // L5 the rule + the first jump: side wide of the church roof; it crouches and leaps toward the street, THUMP on the front of the
  // church roof (dust off the slates), the cut on "THUMP." to a low lens under it (shake); "Seven roofs" holds on it there
  LN[5] = { look: 'knight', street: 1, stage: (t) => { harkDo(t); SET.smoke(t); return {}; }, subs: [
    sp('rule', 0, () => ({ P: st(-46, 2.6, 1.0), L: st(-63, 12.5, -18) }), { drift: DS }),
    sp('thump', 'thump', () => ({ P: st(-52, 3.0, -4.0), L: st(-63.5, 14, -23) }), { drift: DS, beats: [B.crashIn('thump', 0.82, { lead: -0.04, dur: 0.3 }), B.shake('thump'), B.push('seven', 0.88, 0.8)] }),
  ] };
  // L6 the silent-town gags: two neighbours signing under a lamp; "Nobody": a family tiptoeing in socks (low, on the feet)
  LN[6] = { look: 'knight', street: 1, stage: (t, tag) => {
    if (tag === 'sign') { SET.signTalk('v4', st(-12.6, 0, -5.4), -PI / 2 - 0.6, t); SET.signTalk('v9', st(-11.0, 0, -5.4), PI / 2 + 0.6, t + 0.3); return {}; }
    const x0 = 2 + 0.7 * (t - W(6, 'nobody')); [['dad', 0], ['mom', -1.15], ['dan', -2.3], ['mia', -3.3]].forEach(([id, dx], j) => SET.tiptoe(id, st(x0 + dx, 0, -5.3 + (j % 2) * 0.35), -PI / 2, 0.7 * t + dx, t + j));
    return { x0 }; }, subs: [
    sp('sign', 0, () => ({ P: st(-11.8, 2.35, -2.0), L: st(-11.8, 1.6, -5.4) }), { drift: D0 }),
    sp('socks', 'nobody', A => ({ P: st(A.x0 - 1.55, 1.05, -0.4), L: st(A.x0 - 1.65, 1.2, -5.2) }), { drift: D0, beats: [B.push('socks', 0.85, 0.8)] }),
  ] };
  // L7 the bakery front (in-world signs only): "SOFT BREAD ONLY" + the loaves in the stall; "Crunchy": snap-in on the toast poster
  LN[7] = { look: 'knight', street: 1, stage: () => ({}), subs: [
    sp('bakery', 0, () => ({ P: st(-25.5, 2.0, 1.8), L: st(-29.5, 3.2, 10.5) }), { drift: D0, beats: [B.push('bread', 0.8, 1.0)] }),
    sp('toast', 'crunchy', () => ({ P: st(-31.2, 1.7, 6.0), L: st(-31.4, 1.9, 10.4) }), { drift: DD, beats: [B.crashIn('illegal', 0.65, { lead: -0.08 })] }),
  ] };
  // L8 THE PLANT (sunset, hold it): wide 3/4 of the well, the TINY POINTED ROOF whole, Dad turning the screw handle; push on "lid"
  LN[8] = { look: 'kdusk', sunset: 1, street: 1, stage: (t) => { const turns = 3 * (1 - sm(W(8, 'screws'), W(8, 'well') + 0.3, t));
    SET.well.pose({ turns, open: 0 }); const c = SET.well.screwTop(); SET.crank('dad', c, 0, SET.crankA(W(8, 'screws'), t, 3, W(8, 'well') - W(8, 'screws') + 0.3), t, { leftOn: null, face: 'normal' });
    CH.dad.P.Head.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.7, 0, 0))); return { c }; }, subs: [
    sp('well', 0, A => ({ P: st(36.3, 0.95, -6.0), L: st(35, 2.15, -1.4) }), { drift: DS, beats: [B.push('lid', 0.9, 1.2)] }),   // under the eave line: Dad's face + the whole tiny roof
  ] };
  // L9 flashback (day): little Daniel shouts down the open well ("talks back"); "Say": Dad slaps the lid on
  LN[9] = { look: 'kdayfb', street: 1, stage: (t, tag) => { const W0 = WELL();
    // (the lid is defined here every frame: pose() first, so lidAt is the rim centre whatever frame was drawn before)
    SET.well.pose({ turns: 3, open: 0 }); const l = SET.well.lid, sc = SET.well.screw; l.updateMatrix(); sc.updateMatrix();
    const rel = l.matrix.clone().invert().multiply(sc.matrix);   // the screw rides with the lid (backed out 3 turns)
    const lidTo = (p, q) => { l.position.copy(p); l.quaternion.copy(q); l.updateMatrix(); l.matrix.clone().multiply(rel).decompose(sc.position, sc.quaternion, sc.scale); };
    if (tag === 'talks') {   // the lid lies on the cobbles beside the ring (not leaning in front of the lens), Daniel shouts down the shaft
      l.parent.updateMatrixWorld(true); const g = l.getWorldPosition(v3()).add(v3(-1.95, 0, -0.45)); g.y = SET.gy(g.x, g.z) + 0.02;
      lidTo(l.parent.worldToLocal(g), l.quaternion.clone());
      SET.leanOver('dan', W0.clone().add(v3(0, 0, 1.25)), W0.clone().setY(SET.well.lidAt.y), t, { face: 'happy' });
      CH.dan.P.Head.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.75, 0, 0)));
      const dp = W0.clone().add(v3(0.75, 0, 2.45)); stand('dad', dp, ryTo(dp, W0), t, 'worried'); return {}; }
    const c = SET.well.lidAt.clone(), k = lerp(0.3, 1, sm(W(9, 'it') - 0.4, W(9, 'it') + 0.4, t)); const r = SET.slamLid('dad', { c, R: 0.84 }, 0, k, t);
    l.parent.updateMatrixWorld(true); const pinv = l.parent.matrixWorld.clone().invert();
    lidTo(r.p.clone().applyMatrix4(pinv), l.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(r.q));
    stand('dan', W0.clone().add(v3(-1.5, 0, -1.0)), ryTo(W0.clone().add(v3(-1.5, 0, -1.0)), W0), t, 'gasp'); return { c }; }, subs: [
    sp('talks', 0, () => ({ P: st(34.7, 1.55, -5.2), L: st(35.15, 1.45, -0.7) }), { drift: D0 }),
    sp('slap', 'say', A => ({ P: A.c.clone().add(v3(3.0, 1.15, -3.4)), L: A.c.clone().add(v3(-0.75, 0.7, -0.45)) }), { drift: D0, beats: [B.crashIn('it', 0.72, { lead: 0, dur: 0.4 }), B.shake('it')] }),
  ] };
  // L10 flashback (day): Mom springs out at the padded front door, Mia shrieks; "First": night kitchen, Daniel hands Mia the glass
  const KP = () => KF().add(v3(-0.6, 0, 0)), MIAK = () => KP().add(v3(-0.4, 0, -1.3));
  LN[10] = { look: 'kdayfb', lookOf: tag => tag === 'water' ? 'kroom' : 'kdayfb', stage: (t, tag) => {
    if (tag === 'mom') { const d = MAP.FrontDoor.clone(), mp = d.clone().add(v3(0.7, 0, 0.2)), kp = mp.clone().add(v3(1.7, 0, 0));
      { const k = sm(W(10, 'says') - 0.2, W(10, 'says') + 0.2, t); SET.armsOut('mom', mp, ryTo(mp, kp) - 0.75, t, { k, face: 'scream' });
        SET.aim('mom', 'ArmL', 2.4 * k, 0, -0.5 * k); SET.aim('mom', 'ArmR', 2.4 * k, 0, 0.5 * k); SET.hands('mom', 'claw', 'claw', { wL: [-0.5, 0, 0], wR: [-0.5, 0, 0] }); SET.groundFeet('mom', SET.gy); }
      stand('mia', kp, ryTo(kp, mp) + 0.75, t, 'terror'); return { mp, kp }; }   // both turned 3/4 to the lens: Mom's scream + Mia's shriek
    const r = SET.gulp('mia', MIAK(), PI * 0.8, 0, t); kitchenGlass(t, { hand: r.at });
    stand('dan', KP(), PI / 2, t, 'brave'); return {}; }, subs: [
    sp('mom', 0, A => { const m = A.mp.clone().lerp(A.kp, 0.5); return { P: m.clone().add(v3(-0.3, 1.5, 5.0)), L: m.clone().add(v3(-0.4, 1.25, 0)) }; }, { drift: D0, beats: [B.crashIn('scare', 0.86, { dur: 0.4 })] }),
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
    sp('catch', 'the', (A, t) => ({ P: A.p.clone().add(v3(-2.2, 0.5, 1.85)),   // closer: the falling glass + the sock foot read; on 'caught' the look slides onto the glass on the foot
      L: A.p.clone().add(v3(-0.35, 0.75, 0)).lerp(A.r.top.clone().add(v3(0, 0.4, 0)), 0.55 * sm(W(11, 'slipped'), W(11, 'caught') + 0.1, t)) }), { drift: DD, beats: [B.crashIn('caught', 0.7, { lead: -0.05, dur: 0.4 })] }),
  ] };


  // ------------------------------------------------------------------------------------------------ install (lines 0-11)
  const shots = {}, sub = {};
  for (let i = 0; i <= 11; i++) {
    const ln = LN[i];
    sub[i] = ln.subs.map(s => { if (s.cont) return { cont: true, tag: s.tag, beats: s.beats || [] }; const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
    shots[i] = () => {
      const tag = E.CUR.tag || ln.subs[0].tag; let own = ln, spec = ln.subs.find(q => q.tag === tag), SB = spec && sub[i].find(q => q.tag === spec.tag);
      // the gap before a line's first word still belongs to the previous segment (its tag): stage + lens it with the line that owns it
      if (!spec) { for (let j = i - 1; j >= 0; j--) { const q = LN[j] && LN[j].subs.find(x => x.tag === tag && !x.cont); if (q) { own = LN[j]; spec = q; SB = sub[j].find(x => x.tag === tag); break; } } }
      if (!spec) { spec = ln.subs[0]; SB = sub[i][0]; }
      if (spec.cont) { for (let j = i - 1; j >= 0; j--) { const q = LN[j] && LN[j].subs.find(x => x.tag === spec.tag && !x.cont); if (q) { own = LN[j]; spec = { ...q, cont: true }; SB = sub[j].find(x => x.tag === q.tag); break; } } }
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
      // the engine's drift orbits / cranes around L: never let it take the lens into the ground
      { const C = E.camera.position, gy = street ? SET.st(0, 0, 0).y : SET.gy(C.x, C.z); if (gy !== null && gy !== undefined && C.y < gy + 0.35) { C.y = gy + 0.35; E.camera.updateMatrixWorld(true); } }
      if (own.post) own.post(t, spec.tag, A);
      if (globalThis.CAMLOG) globalThis.CAMLOG.push([t.toFixed(2), i, spec.tag, E.camera.position.toArray().map(x => x.toFixed(2)).join(','), P.toArray().map(x => x.toFixed(2)).join(',')]);
    };
  }
  return { lines: [0, 11], shots, sub };
}
