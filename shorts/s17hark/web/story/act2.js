// s17 "Silent After Dark" - ACT 2 (lines 12-23 = docs/shotlist.md S22-S44): the hiccup knocks the glass off his foot, SMASH, the
// Hark hops 6, 5; the held breath (red, purple), the burst HIC, 4; Dad's gorilla mask, the jump out of the closet, three giggles,
// 3, 2, 1 (next door); the ear pressed to the next-door chimney; Hic! THUMP! our roof (dust from the ceiling); the long arm down our
// chimney, out of the fireplace, patting Mia's pillow; out of the window with Mia; Hic! Hop! over their heads; the cat and the
// trash can (CRASH); the Hark lands on the bus stop roof right above them.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [12, 23], shots: { i: fn }, sub: { i: [sub-shots] } })
// Self-contained (docs/ACT_NOTES.md): the helpers it needs are ported from web/test/sl17.js (the runnable shot list), the Hark
// countdown list is the same one, so its pose is continuous with act1 / act3 at the act boundaries.
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence), never seconds: the user's voice will replace the
// placeholder. Lenses are re-solved every frame from the staged anchors and written into the sub-shot's P / L before cam(), so the
// engine's beats (crash-ins, pushes, shakes) and the drift ride on top.
export default function act2(E) {
  const { THREE, v3, PI, cam, look, S, SET, CH, B, clamp } = E;
  const st = SET.st, MAP = SET.MAP, H = SET.hark;
  E.CAM.cutOffset = 0.03;   // the shot list's cut offset (docs/ACT_NOTES.md: all acts use the same)
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act2: no word ${w} in line ${i}`); };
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
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' },   // far-L street lenses (L 15-30 m away): mostly yaw, almost no crane
    DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  // hunt (docs/HUNT_NOTES.md): re-frame a staged lens: P += dP, L += dL, then P pulled back / in about L by k
  const fr = (lens, dP, dL, k = 1) => (A, t) => { const { P, L } = lens(A, t); if (dP) P.add(v3(...dP)); if (dL) L.add(v3(...dL)); P.sub(L).multiplyScalar(k).add(L); return { P, L }; };
  // the bedroom / kitchen frames (room17 / world17)
  const Bd = (x, y, z) => v3(MAP.Bedroom.x + x, MAP.Bedroom.y + y, MAP.Bedroom.z + z);
  const RYb = () => SET.gy(MAP.Bedroom.x - 5, MAP.Bedroom.z);
  const Bf = (x, z) => Bd(x, 0, z).setY(RYb());
  const Bl = (x, y, z) => Bf(x, z).add(v3(0, y, 0));
  const KF = () => MAP.KitchenFloor.clone();

  // ================================================================================================ THE HARK: one countdown, pure in t
  // Every landing = one sound = one roof nearer (docs/SCRIPT.md countdown; the same list as sl17.js / act1 / act3). The spoken number
  // = the roof it lands on (SET.ROOFS keys: 7 the church .. 1 next door, 0 OUR roof, E1 / E2 east of us, then the bus stop, the well).
  let HL = null;
  const harkList = () => HL || (HL = [
    { S: H.stance(7, { shift: [0, -5] }), t: -1e9 },                          // act1's roof-7 fix (docs/ACT_NOTES.md)
    { S: H.stance(7), t: W(5, 'thump'), fly: 0.75, cr: 0.32 },                 // the front of the nave (shift 4 was inside the steeple)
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
  const OURS = () => st(0, 4.5, -10.5);   // the ear's target until the chase: our house
  const harkP = (t, o = {}) => { const L = harkList(); let j = 1; while (j < L.length && t >= L[j].t) j++;
    const earO = { earAt: o.earAt || OURS(), tTurn: o.tTurn ?? -1e9, from: o.from };
    if (j < L.length && t >= L[j].t - L[j].fly - L[j].cr) return H.jump(L[j - 1].S, L[j].S, t, L[j].t, { fly: L[j].fly, crouch: L[j].cr, standA: earO, standB: earO });
    const k = j - 1; if (k >= 1 && t - L[k].t < 1.8) return H.jump(L[k - 1].S, L[k].S, t, L[k].t, { fly: L[k].fly, crouch: L[k].cr, standA: earO, standB: earO });
    return H.stand(L[k].S, t, earO); };
  const harkDo = (t, o = {}) => { const P = harkP(t, o); if (o.mod) o.mod(P); H.pose(P); return P; };

  // ================================================================================================ the kids' route (street, pure in t)
  const runX = t => lerp(0.8, 12.5, clamp((t - TM[21].start) / (TM[21].end - TM[21].start)));        // line 21 piggy run east
  const kitchenGlass = (t, K) => SET.kitchen && SET.kitchen.glass && SET.kitchen.glass(t, K);
  const KP = () => KF().add(v3(-0.6, 0, 0)), MIAK = () => KP().add(v3(-0.4, 0, -1.3));
  const glassK = () => ({ slip: W(11, 'slipped'), caught: W(11, 'caught') + 0.05, flip: W(12, 'flew'), smash: W(12, 'smash') });
  const kitchenCatch = (t, o = {}) => { const p = KP(), kc = sm(W(11, 'slipped') - 0.1, W(11, 'caught'), t);
    const r = SET.footCatch('dan', p, PI / 2, t < W(11, 'slipped') - 0.1 ? 0 : kc, t);
    const g = SET.gulp('mia', MIAK(), PI * 0.8, o.gulpK ? o.gulpK(t) : 0, t);
    if (o.hic) SET.hicStand('mia', MIAK(), PI * 0.8, t, [W(12, 'hiccupped')], { face: 'scared' });
    // the smash lands IN FRONT of his sock foot (toward Mia + the lens), not behind his standing leg
    const ft = typeof r.top === 'function' ? r.top(t) : r.top, fl = ft ? v3(ft.x - 0.55, SET.kitchen.floorY, ft.z + 0.4) : undefined;
    kitchenGlass(t, { hand: g.at, foot: r.top, footQ: r.q, floor: fl, ...glassK() }); return { r, p }; };
  const kidsRoom = (t, o = {}) => { const md = Bf(-6.5, -1.0), dd = Bf(-5.3, -1.2);
    if (o.dan !== false) stand('dan', dd, PI + (o.dry ?? 0.3), t, o.dface || 'scared', { headX: o.dHead });
    if (o.mia !== false) SET.hicStand('mia', md, PI - 0.15, t, o.hics || [], { face: o.mface || 'scared' }); return { md, dd }; };

  const LN = {};
  // ============================================================================================ L12-L23
  // L12 the hiccup knocks it off the foot: wide, it flips in an arc, CRASH-in "Smash" onto the shards; "Six." "Five.": the street,
  // two landings: roof 6 then roof 5 (dust), a low lens west of our house
  LN[12] = { look: 'kroom', lookOf: tag => tag === 'six' ? 'knight' : 'kroom', street: tag => tag === 'six', stage: (t, tag) => {
    if (tag === 'six') { harkDo(t); SET.smoke(t); return {}; } return kitchenCatch(t, { hic: true }); }, subs: [
    sp('flip', 0, fr(fr(A => ({ P: A.p.clone().add(v3(-2.3, 0.8, 2.1)), L: A.p.clone().add(v3(0.1, 0.5, -0.15)) }), null, [-0.2, 0.2, -0.6], 1.25), [1.2, 0.3, 1.4], null, 0.85), { drift: D0, beats: [B.crashIn('smash', 0.55, { lead: -0.06, dur: 0.35 }), B.shake('smash')] }),   // hunt: Mia was cut by the left edge, and act1's last shot (L11) has the same angle (the cut read as a glitch): round to his side + a little closer
    sp('six', 'six', () => ({ P: st(-28, 2.0, 1.5), L: st(-46, 10.5, -14) }), { drift: DS, beats: [B.shake('five', 0.7)] }),
  ] };
  // L13 hold your breath: slow push, the face red on "red", purple on "purple"; Daniel counting on his fingers
  LN[13] = { look: 'kroom', stage: (t) => { const k = 0.35 + 0.25 * sm(W(13, 'red') - 0.3, W(13, 'red') + 0.2, t) + 0.4 * sm(W(13, 'purple') - 0.3, W(13, 'purple') + 0.2, t);
    SET.holdBreath('mia', Bf(-6.4, -1.0), PI - 0.1, k, t); SET.countFingers('dan', Bf(-5.3, -1.2), PI + 0.35, t, { t0: W(13, 'i'), per: 0.7 }); return {}; }, subs: [
    sp('breath', 0, fr(() => { const m = head('mia').lerp(head('dan'), 0.35); return { P: m.clone().add(v3(0.55, 0.05, 2.7)), L: m.clone().add(v3(0, -0.4, 0)) }; }, [0, -0.2, 0], [0, -0.5, 0]), { drift: DD }),   // hunt: eyes were at 60 % (now ~35 %)
    sp('purple', 'her#2', () => faceL('mia', 0.22, 12, 0.04), { drift: DD, beats: [B.push('purple', 0.85, 0.8)] }),
  ] };
  // L14 the burst: crash-in + shake on "HIC!"; "Four.": the street, the landing on roof 4
  LN[14] = { look: 'kroom', lookOf: tag => tag === 'four' ? 'knight' : 'kroom', street: tag => tag === 'four', stage: (t, tag) => {
    if (tag === 'four') { harkDo(t); SET.smoke(t); return {}; }
    SET.burst('mia', Bf(-6.4, -1.0), PI - 0.1, t - W(14, 'hic'), t, { k: 1 }); stand('dan', Bf(-5.3, -1.2), PI + 0.35, t, t > W(14, 'hic') ? 'fright' : 'brave'); return {}; }, subs: [
    sp('burst', 0, fr(() => { const h = head('mia'); return { P: h.clone().add(v3(0.35, 0.05, 3.0)), L: h.clone().add(v3(0, -0.45, 0)) }; }, null, [0.5, -0.2, 0], 1.25), { drift: DD, beats: [B.crashIn('hic', 0.55, { lead: -0.06, dur: 0.3 }), B.shake('hic')] }),   // hunt: Daniel was half out of the right edge
    sp('four', 'four', () => ({ P: st(-24, 2.0, 4.6), L: st(-35, 10.5, -14) }), { drift: DS, beats: [B.shake('four', 0.7)] }),
  ] };
  // L15 Mom's cure: Daniel holding Dad's gorilla mask on; "I jumped": he leaps out of the closet (snap-zoom)
  LN[15] = { look: 'kroom', stage: (t, tag) => {
    if (tag === 'mask') { stand('dan', Bf(-5.4, -1.2), PI + 0.4, t, 'normal', { headY: 0 }); SET.mask('dan', true); stand('mia', Bf(-6.6, -1.0), PI - 0.1, t, 'scared'); return {}; }
    SET.bedroom.closet(sm(W(15, 'jumped') - 0.3, W(15, 'jumped'), t)); const Cp = MAP.Closet.clone().setY(RYb()), Bp = Cp.clone().add(v3(0.4, 0, -1.4));
    SET.maskJump('dan', Cp, Bp, clamp((t - W(15, 'jumped') + 0.1) / 0.9), t); { const mp = Bf(-9.8, 1.2); stand('mia', mp, ryTo(mp, Cp) + 0.5, t, t > W(15, 'jumped') ? 'fright' : 'scared'); } return { Cp }; }, subs: [
    sp('mask', 0, () => faceL('dan', 0.2, 18, 0.04), { drift: DF, beats: [B.push('mask', 0.85, 0.8)] }),
    sp('jump', 'i', A => ({ P: Bl(-7.6, 1.45, -2.6), L: A.Cp.clone().add(v3(0, 1.1, 0)) }), { drift: D0, beats: [B.crashIn('jumped', 0.62, { lead: -0.05, dur: 0.4 })] }),
  ] };
  // L16 she giggles behind her hand (three giggles); "Three." "Two." "One.": the street, three quick landings 3, 2, 1 (next door)
  LN[16] = { look: 'kroom', lookOf: tag => tag === 'count' ? 'knight' : 'kroom', street: tag => tag === 'count', stage: (t, tag) => {
    if (tag === 'count') { harkDo(t); SET.smoke(t); return {}; }
    SET.giggle('mia', Bf(-6.4, -1.0), PI - 0.1, t, { gigs: [W(16, 'giggled'), W(16, 'three') - 0.05, W(16, 'times') + 0.3] }); stand('dan', Bf(-5.1, -1.3), PI + 0.5, t, 'gasp'); SET.mask('dan', true); return {}; }, subs: [
    sp('giggle', 0, fr(() => { const m = head('mia').lerp(head('dan'), 0.3); return { P: m.clone().add(v3(0.4, 0.05, 2.9)), L: m.clone().add(v3(0, -0.45, 0)) }; }, null, [0.5, -0.2, 0], 1.2), { drift: DD, beats: [B.push('giggled', 0.8, 0.8)] }),   // hunt: Daniel's masked head was cut by the right edge
    sp('count', 'three#1', (A, t) => ({ P: st(-2.0, 1.7, 0.6), L: st(lerp(-17, -12, sm(W(16, 'two') - 0.3, W(16, 'one') + 0.1, t)), lerp(9, 10.5, sm(W(16, 'two') - 0.3, W(16, 'one'), t)), -14) }), { drift: DS, beats: [B.shake('one', 0.8)] }),   // hunt: L was st(-17, 9, -14) fixed: on "One" the Hark (roof 1) left the frame top-right; now it pans with the hops (two -> one)
  ] };
  // L17 POV out of our window over the porch roof: the Hark on roof 1 (next door), its ear pressed to their chimney; "Its ear": push
  // hunt: the ear was never at the chimney (the stand pose keeps it 6 m above the flue top). From the 'its' cut the Hark crouches
  // over roof 1 and lays its ear against the chimney top (H.earDown, the same solver as the well), keyed 'its' -> 'pressed'.
  const earPress = (t) => { const ch = SET.ROOFS[1].chim, u = clamp((t - W(17, 'its') - 0.03) / (W(17, 'pressed') + 0.4 - W(17, 'its') - 0.03));   // linear: earDown eases it (sm on top snapped it in 4 frames)
    const S = H.stance(1, { shift: [-1.0, 0] }), face = ch.clone().add(v3(0, 0.6, 0));
    const P = H.earDown(S, face, u, { t, lat: 1, gap: 0.6, tip: 1.3, lean: 0, rel: 0.85, twitch: true });
    // verify: the resting LEFT forearm went THROUGH the tipped ear (L17 90 %): in this sub (it starts on the cut) that hand rests
    // on the roof out to the side and BEHIND the torso instead, so the forearm runs away from the ear
    { const fw = ch.clone().sub(S.body).setY(0).normalize(), lt = fw.clone().cross(v3(0, 1, 0)), hx = S.body.clone().addScaledVector(lt, 3.3).addScaledVector(fw, -2.2);
      let y = SET.roofY ? SET.roofY(hx.x, hx.z) : null; if (y === null || y === undefined) y = S.groundY ?? 0;
      P.armL = { ik: true, to: v3(hx.x, y + 1.05, hx.z), pole: v3(0, 0.8, 0).addScaledVector(lt, 1.0).addScaledVector(fw, -0.4), fillet: 0.3,
        hand: { dir: lt.clone().multiplyScalar(-0.2).addScaledVector(fw, -0.6).add(v3(0, -0.6, 0)).normalize(), curl: 0.55, spread: 0.85, ground: S.groundY ?? true } }; }
    H.pose(P); };
  LN[17] = { look: 'knight', street: 1, stage: (t, tag) => { if (tag === 'ear') earPress(t); else /* verify: was && t > W(17,'its'): the sub starts 2 frames earlier, the pose popped */ harkDo(t, { earAt: SET.ROOFS[1].chim }); return {}; }, subs: [
    sp('pov', 0, () => ({ P: st(-0.6, 5.0, -7.6), L: st(-8.5, 11, -15) }), { drift: DD }),
    sp('ear', 'its', () => ({ P: st(-3.5, 9.5, -5.5), L: SET.ROOFS[1].chim.clone().add(v3(0, 0.9, 0)) }), { drift: DD, exp: 1.12, beats: [B.push('pressed', 0.82, 1.2)] }),   // hunt: L lowered with the ear (now pressed to the chimney)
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
    // hunt: on the pat the fingers followed the arm's end tangent straight down INTO the pillow (invisible): the hand now sits a
    // little higher and the fingers lie along the pillow top (back of the hand up)
    const P = H.roomArm(fb, MAP.BedMia.head.clone().add(v3(0, o.pat ? 0.55 : 0.25, 0.05)), u, t, o);
    if (o.pat) { P.handR.dir = v3(-0.6, -0.2, 0.8).normalize(); P.handR.up = v3(0, 1, 0); }
    H.pose(P); };
  const miaFloor = (t, o = {}) => { const bm = MAP.BedMia; stand('mia', v3(bm.p.x + 1.3, RYb(), bm.p.z + 1.6), PI * 0.8, t, 'terror');
    // the pat insert (lens from the window side): Daniel beside her, not between the lens and the bed
    if (o.pat) { const dp = v3(bm.p.x + 2.4, RYb(), bm.p.z + 1.1); stand('dan', dp, ryTo(dp, bm.head) + 0.3, t, 'fright'); }
    else stand('dan', v3(bm.p.x + 0.4, RYb(), bm.p.z + 2.6), PI * 0.85, t, 'fright'); };
  LN[19] = { look: 'knight', lookOf: tag => tag === 'room' ? 'kroom' : 'knight', street: tag => tag === 'chim', stage: (t, tag) => {
    if (tag === 'chim') { H.pose(H.reachChimney(H.stance(0), SET.ROOFS[0].chim, sm(W(19, 'slid') - 0.2, W(19, 'chimney') + 0.4, t), { t })); return {}; }
    fireArm(t, lerp(0.25, 0.7, sm(W(19, 'into'), W(19, 'mia') + 0.3, t))); miaFloor(t); return {}; }, subs: [
    sp('chim', 0, () => ({ P: st(6.5, 3.2, 4.0), L: st(0.5, 10.5, -14) }), { drift: DS, beats: [B.push('down', 0.85, 1.0)] }),
    sp('room', 'into', () => { const F = MAP.Fireplace, m = head('mia'), c = F.p.clone().lerp(m, 0.5); c.y = RYb() + 0.75; return { P: c.clone().add(v3(0.7, 0.8, 4.2)), L: c }; }, { drift: DD }),
  ] };
  // L20 the fingers pat her pillow (insert); "I grabbed Mia": from outside, Daniel climbs out of the window onto the porch roof, Mia
  // piggyback (the sash up)
  const porchGy = (x, z) => { const h = SET.roomPorch; const rc = new THREE.Raycaster(v3(x, RYb() + 6, z), v3(0, -1, 0)); h.updateMatrixWorld(true); const hit = rc.intersectObject(h, true)[0]; return hit ? hit.point.y : RYb() - 2; };
  LN[20] = { look: 'kroom', lookOf: tag => tag === 'out' ? 'knight' : 'kroom', stage: (t, tag) => {
    if (tag === 'pat') { fireArm(t, 1, { pat: [W(20, 'patted') - 0.1, W(20, 'pillow') + 0.5] }); SET.bedroom.pillowPat && SET.bedroom.pillowPat(t, [W(20, 'patted'), W(20, 'patted') + 0.23, W(20, 'pillow'), W(20, 'pillow') + 0.23]); miaFloor(t, { pat: true }); return {}; }
    SET.bedroom.window(1); SET.climbOut('dan', MAP.BedroomSill.clone(), v3(-1, 0, 0), lerp(0.35, 1, sm(W(20, 'climbed') - 0.3, W(20, 'window') + 0.35, t)), t, { rider: 'mia', gyOut: porchGy }); return {}; }, subs: [
    sp('pat', 0, fr(() => { const p = MAP.BedMia.head.clone(), c = p.clone().lerp(head('mia'), 0.55); c.y = p.y + 0.2; return { P: c.clone().add(v3(-0.3, 1.2, 3.7)), L: c }; }, [0, 1.0, 0], [0.2, 0, 0], 0.75), { drift: DD }),   // hunt: higher + closer, onto the fingers on the pillow
    sp('out', 'i', () => { const s = MAP.BedroomSill.clone(); return { P: s.clone().add(v3(-3.0, 0.9, -2.6)), L: s.clone().add(v3(-0.5, 0.1, 0)) }; }, { drift: D0, exp: 0.5 }),   // hunt: 0.62 still read as day (luma 125-132, now ~105); the white siding faces the moon key (luma ~150, read as day): less exposure
  ] };
  // L21 the chase: Daniel running east on the north sidewalk with Mia on his back (she hiccups), the Hark hopping ours -> E1 -> E2
  // right above them, one landing per "Hop"; "Roof by roof": low lens behind them looking up past them at the Hark overhead
  const piggy = (t, x, o = {}) => SET.piggyRun('dan', 'mia', st(x, 0, -5.3), -PI / 2, x, t, { riderFace: o.rf || 'scared', face: o.face || 'fright', mouth: o.mouth });
  LN[21] = { look: 'knight', street: 1, stage: (t) => { const x = runX(t); piggy(t, x); const hk = [W(21, 'hic'), W(21, 'hic', 1)];
    const dt = SET.hicDt(hk, t); SET.hiccup('mia', dt, { amp: 0.8 }); harkDo(t, { earAt: head('mia') }); return { x }; }, subs: [
    sp('hop', 0, A => ({ P: st(A.x - 1.5, 1.4, 0.3), L: st(A.x + 2.0, 5.2, -9.0) }), { drift: DS, beats: [B.shake('hop', 0.6), B.shake('hop#1', 0.6)] }),   // hunt: L x + 3.5 cut the kids by the left edge
    sp('heads', 'roof', A => ({ P: st(A.x + 1.0, 1.4, 0.6), L: st(A.x + 2.5, 6.8, -11) }), { drift: DS }),
  ] };
  // L22 the orange cat knocks the can over: CRASH-in + shake on "CRASH!" (Daniel frozen in the background)
  LN[22] = { look: 'knight', street: 1, stage: (t) => { SET.trashCrash(t, { at: W(22, 'crash') });
    const x = lerp(12.5, 18.6, sm(TM[22].start, W(22, 'crash') - 0.3, t)); if (t < W(22, 'crash') - 0.3) piggy(t, x); else SET.freeze('dan', st(x, 0, -5.3), -PI / 2 + 0.5, t, { rider: 'mia' });
    harkDo(t, { earAt: MAP.TrashCan }); return { x }; }, subs: [
    sp('cat', 0, () => ({ P: st(21.6, 1.5, -3.2), L: st(21.65, 0.95, -7.6) }), { drift: DD, beats: [B.crashIn('crash', 0.82, { lead: -0.06, dur: 0.3 }), B.shake('crash')] }),
  ] };
  // L23 "The Hark landed on the bus stop roof": wide from across the road, the jump E2 -> bus over the kids pressed against the
  // shelter; "Right above us.": low under the shelter looking up past the kids at its feet on the slab edge
  const busKids = t => SET.freeze('dan', st(24.5, 0, -5.0), PI - 0.7, t, { rider: 'mia' });   // hunt: was PI (square to the lenses: Mia on his back hidden behind him)
  LN[23] = { look: 'knight', street: 1, stage: (t) => { busKids(t); harkDo(t, { earAt: st(24.4, 1.4, -5) }); return {}; }, subs: [
    sp('bus', 0, () => ({ P: st(27.5, 2.0, 6.8), L: st(22, 6.5, -6.5) }), { drift: DS, beats: [B.shake('landed'), B.push('roof', 0.85, 0.9)] }),
    sp('above', 'right', () => ({ P: st(26.6, 1.1, -1.7), L: st(24.5, 4.2, -5.2) }), { drift: DD }),   // hunt: was st(25.6, 1.1, -1.2) (Mia hidden behind Daniel)
  ] };

  // ------------------------------------------------------------------------------------------------ install
  const LINES = [12, 23], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    sub[i] = ln.subs.map(s => { const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
    shots[i] = () => {
      const tag = E.CUR.tag || ln.subs[0].tag; let own = ln, spec = ln.subs.find(q => q.tag === tag), SB = spec && sub[i].find(q => q.tag === spec.tag);
      // a tag of an earlier act2 line (a continued segment): stage + lens it with the line that owns it
      if (!spec) { for (let j = i - 1; j >= LINES[0]; j--) { const q = LN[j].subs.find(x => x.tag === tag); if (q) { own = LN[j]; spec = q; SB = sub[j].find(x => x.tag === tag); break; } } }
      if (!spec) { spec = ln.subs[0]; SB = sub[i][0]; }
      const t = E.CUR.T ?? E.T;
      SET.sunset(false);
      const A = own.stage(t, spec.tag) || {};
      const { P, L } = spec.lens(A, t);
      const street = typeof own.street === 'function' ? own.street(spec.tag) : own.street;
      if (street) { const gp = st(0, 0, 0).y; if (P.y < gp + 0.3) P.y = gp + 0.3; }
      look(own.lookOf ? own.lookOf(spec.tag) : own.look, L);
      if (spec.exp) E.renderer.toneMappingExposure *= spec.exp;   // a per-shot exposure trim on the line's look (no new look names: sets.js only gives its own looks the env fill)
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      // the drift orbits / cranes around L (far L = metres of travel): never let it take the lens into the ground
      { const C = E.camera.position, gy = street ? st(0, 0, 0).y : SET.gy(C.x, C.z); if (gy !== null && gy !== undefined && C.y < gy + 0.35) { C.y = gy + 0.35; E.camera.updateMatrixWorld(true); } }
    };
  }
  return { lines: LINES, shots, sub };
}
