// s14 "Never Climb the Mountain" - ACT 1: engine lines 0-14 (S01-S22 of docs/shotlist.md): the roaring mountain + Daniel (the
// hook), TURN BACK, the dragon on top, the kid fifty years ago and the old lava river, the burned half + the melted swing set,
// Daniel and Dad the baker, 11:59 + "Night, peanut", the roar in the window, the hot bread at sunrise, the burned-off eyebrows,
// Mia laughing, the warm feet, never tucked in, OVEN BROKEN, where does the bread come from, the smoke sneeze, Mia's empty bed,
// the tiny footprints past TURN BACK, Mia small on the path.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 14], shots: { i: fn }, sub: { i: [sub-shots] } })
//
// The cut is docs/shotlist.md section 2 (S01-S22) as written in web/test/sl14.js (SUB[0..14]); the staging is that file's on
// the cast14 / dragons14 / m14 rigs, with the per-shot fixes noted below. Crash-ins here: 1 "roars" (S01), 2 "dragon" (S03).
// Dissolves: S05 "and" (0.15), S07 "burned" (0.12). No shake (THE ONE SHAKE is S35, act2).
// Per-frame state this act owns on its lines (everything a pure function of t): the per-shot exposure lift (set on the renderer
// right after look(): nothing in LOOKS is mutated), SET.footprints.visible (lines 13-14 only), SET.miaBedEmpty (line 13 only).
import { home } from './sets.js';
export default function act1(E) {
  const { B, v3, PI, SET, S, CH, look, clamp } = E;
  const A0 = 0, A1 = 14;
  const M = SET.MAP, TM = E.TIMING.timing, DR = SET.dragons, RD = DR.dad;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act1: no word ${w} in line ${i}`); };
  const LS = i => TM[i].start;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  // drift presets (shotlist 1): D0 near L, DF far L (up to ~60 u), DD slow inserts, DL L on the mountain (no push)
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DL = { v: 0.2, yaw: 0.04, pitch: 0.03, push: 0, mode: 'wander' };
  const A = v => v.toArray ? v.toArray().map(x => +x.toFixed(2)) : v;
  const ryTo = (p, q) => Math.atan2(-(q.x - p.x), -(q.z - p.z));          // R6: ry that makes a character at p face q
  const warm = (p, k = 2.5, off = v3(1.5, 2.5, 2.5)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const show = (d, p, ry, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(o); return d; };
  const PA = u => SET.path.at(u);
  const BR = (x, z, y) => SET.bedroomToWorld(x, z, y);                      // bedroom-local -> world
  // the flashback grade (S04-S05 here, S36 in act2): mnight desaturated + warm. Added once if sets.js has not got it yet.
  // A1FIX: the S05 lava sub's flashback grade keeps the lava's colour (mflash's sat 0.55 turned it mud-brown)
  const lavaFlash = () => E.LOOKS.mflashLava || (E.LOOKS.mflashLava = { ...E.LOOKS.mflash, sat: 0.95, exp: E.LOOKS.mflash.exp * 1.12 });
  if (!E.LOOKS.mflash) E.LOOKS.mflash = { ...E.LOOKS.mnight, sat: 0.55, con: 1.02, bri: 1.08, exp: 1.62, fog: [0x2a2a38, 70, 380] };
  // the look + the per-shot exposure lift (shotlist 1 "lift(k)"): the look's exp x k for THIS frame only (look() sets the
  // exposure from the look every frame, so nothing carries over)
  const lk = (name, focus, k = 1) => { look(name, focus); E.renderer.toneMappingExposure = E.curLook.exp * k; };
  // the midnight roar: the crater glow flares (reset() puts the light / halo / sky glow back every frame) + the plume pulse
  const L0 = SET.craterLight ? SET.craterLight.intensity : 0;
  const roarFlare = (k, t) => { if (k <= 0) return; if (SET.craterLight) SET.craterLight.intensity = L0 * (1 + 1.6 * k);
    if (SET.craterHalo) SET.craterHalo.scale.set(95 * (1 + 0.45 * k), 60 * (1 + 0.45 * k), 1); if (SET.skyGlow) SET.skyGlow.scale.set(520 * (1 + 0.3 * k), 330 * (1 + 0.3 * k), 1);
    if (SET.plume) SET.plume(t, 1 + 0.8 * k); };
  const pulse = (T0, tw, a = 0.15, b = 1.6) => sm(tw - a, tw + 0.1, T0) * (1 - sm(tw + 0.6, tw + b, T0));
  // ================================================================================================ POINTS
  const DST = v3(1.0, 0, 16.5);                 // Daniel in the street (the hook)
  const TB = M.TurnBack;
  const BD0 = M.BedDan, BM0 = M.BedMia;
  const shots = {}, sub = {};
  // every shot of this act: the per-line state first (fill default, footprints, Mia's bed), then the line's staging
  // HUNT r1: the basket is carried in the right hand only; hold:1 also raised the LEFT arm straight out (zombie arms, lines 4/6/7)
  const freeArm = (id, lt, k = 0.08) => SET.aim(id, 'ArmL', k * Math.sin(lt * 1.3), 0, -0.06);
  const shot = (i, fn) => { shots[i] = (u, lt) => { E.CUR.fill = 0.7; if (SET.footprints) SET.footprints.visible = i >= 13;
    if (SET.miaBedEmpty) SET.miaBedEmpty(i === 13); fn(E.CUR.tag, lt, E.CUR.T, u); }; };

  // ------------------------------------------------------------------------------------------------ S01-S02 (line 0)
  // S01 HOOK "In this town, every night at midnight, the mountain roars." Daniel in the street from behind, the mountain glowing at
  // the street's end; CRASH 1 "roars" up the street over his head
  // S02 "And nobody is allowed to climb it." the TURN BACK sign, the path snaking up behind it; crane up the path on "climb"
  sub[0] = [{ tag: 'hook', P: A(DST.clone().add(v3(0.45, 1.85, 2.9))), L: A(DST.clone().add(v3(0.3, 4.2, -7))), drift: { v: 0.12, yaw: 0.12, pitch: 0.06, push: 0, mode: 'wander' }, ease: 'out',
      beats: [B.crashIn('roars', 0.5, { lead: -0.12, dur: 0.55 })] },
    { at: 'and', tag: 'sign', P: [3.6, 1.5, -53.2], L: [8.2, 3.4, -62], drift: D0, ease: 'out', beats: [B.crane('climb', 9, { dur: 0.8 })] }];
  shot(0, (tag, lt, T0) => { lk('mnight', tag === 'hook' ? DST : TB, tag === 'hook' ? 1.38 : 1.3); roarFlare(pulse(T0, W(0, 'roars')), T0);
    // A1FIX: Daniel turned to the lens (his face reads), the glowing mountain behind him; scared on "roars"
    if (tag === 'hook') { S('dan', DST, ryTo(DST, DST.clone().add(v3(0.45, 0, 2.9))), { t: lt, face: T0 > W(0, 'roars') - 0.1 ? 'scared' : 'worried', calm: true, lookAt: 'cam' }); warm(DST, 3.0, v3(0.9, 2.2, 3.0)); }
    else warm(TB, 2.0, v3(-1.5, 2.5, 3)); });

  // ------------------------------------------------------------------------------------------------ S03 (line 1)
  // "Because a dragon lives on top." the dragon's silhouette on the glowing rim from the slope below; CRASH 2 "dragon"
  const SIL = SET.onRim(0, 20);
  sub[1] = [{ tag: 'sil', P: A(SIL.clone().add(v3(4, 7.5, 40))), L: A(SIL.clone().add(v3(0, 8, 0))), drift: DF, ease: 'out', beats: [B.crashIn('dragon', 0.5, { lead: -0.08 })] }];
  shot(1, (tag, lt, T0) => { lk('mnight', SIL, 1.3); roarFlare(1, T0); if (SET.plume) SET.plume(T0, 0.22); /* A1FIX: the plume thin (it smeared the frame) */ E.CUR.fill = 1.3; show(RD, SIL, 0, { t: lt, roar: 0.7 * sm(0.2, 0.8, lt), wing: 0.9, sil: 0.5 }); warm(SIL.clone().add(v3(0, 6, 0)), 4, v3(2, 3, 8)); });

  // ------------------------------------------------------------------------------------------------ S04-S05 (line 2)
  // S04 "Fifty years ago, a kid climbed it." FLASHBACK (mflash): the kid t6 small on the path from behind; pull-out on "climbed"
  // S05 "And lava poured down on half the town." the old river spilling into the west half, wide from the east (dissolve in)
  sub[2] = [{ tag: 'kid', P: A(PA(0.122).add(v3(-2.2, 2.2, 3.6))), L: A(PA(0.135).add(v3(0, 1.4, 0))), trk: ['t6', [0, 1.2, 0], 0.7], drift: D0, ease: 'out', beats: [B.pullOut('climbed', 1.8, 8, { dur: 0.8 })] },
    // A1FIX: from the east edge of the town, low over the roofs, looking up the old river: the lava comes down the slope at the
    // lens and pours into the west-half houses on "half" (r1: from (44, 30, 30) the river was a thin line behind the roofs)
    { at: 'and', tag: 'old', P: [10, 26, 14], L: [-26, 0, -36], dis: 0.15, drift: DF, ease: 'inOut', beats: [B.push('half', 0.35, 0.9)] }];
  shot(2, (tag, lt, T0) => { if (tag === 'kid') lk('mflash', PA(0.13)); else { lavaFlash(); lk('mflashLava', v3(-14, 3, -16)); }
    if (tag === 'kid') { SET.hike('t6', PA(0.115), PA(0.145), clamp(0.2 + lt * 0.3), lt, { face: 'happy' }); warm(PA(0.13), 2.0); }
    else SET.oldRiver.set(clamp(0.6 + (T0 - W(2, 'and')) / 3.8), T0); });

  // ------------------------------------------------------------------------------------------------ S06-S07 (line 3)
  // S06 "That half is still black." Daniel walking past the charred houses, a lateral track
  // S07 "Burned houses. A melted swing set." the charred row; whip onto the melted swing set on "melted", push on "swing"
  sub[3] = [{ tag: 'walk', P: [0.4, 1.9, -9.2], L: [-3.2, 1.5, -7.9], trk: ['dan', [0, 1.4, -0.8], 1.0], drift: D0, ease: 'inOut', beats: [{ at: 0, move: [0, 0, 1.0], dur: 1.6, ease: 'inOut' }] },
    // HUNT r1: from (-2.6, -2.2) the swing set was a speck behind a lantern post: the lens now IN the swing yard (the kerb lanterns
    // behind it), on the charred house south of the yard, whip to the swing
    { at: 'burned', tag: 'swing', P: [-9.0, 1.8, -9.6], L: [-13.0, 3.6, -25.0], drift: { v: 0.08, yaw: 0.3, pitch: 0.1, push: 0, mode: 'wander' }, ease: 'out', dis: 0.12,   // (D0's orbit around a far L carried the lens 4 u east into the kerb lantern post)
      beats: [B.whipTo('melted', [-13.0, 1.1, -13.8], { dur: 0.6, lead: -0.12 }), { at: 'swing', move: [-0.35, -0.05, -0.4], dur: 0.9, ease: 'inOut' }] }];   // (a push goes to the base L: an explicit move toward the swing)   // (a push goes to the base L: an explicit move toward the swing)
  shot(3, (tag, lt, T0) => { lk('mnight', v3(-6, 1.5, -6), tag === 'walk' ? 1.25 : T0 < W(3, 'melted') ? 1.6 : 1.4);
    if (tag === 'walk') E.walk('dan', v3(-3.2, 0, -8.4), v3(-3.2, 0, -6.4), clamp(lt / 3.2), lt, { speed: 1.6, sad: 0.4, face: 'sad', calm: true });
    E.CUR.fill = 1.5; if (tag === 'walk') SET.lantern(v3(-5.2, 0, -6.2), 0, 1);   // (none on the swing shot: a post on the whip / push line filled the frame)
    warm(tag === 'walk' ? CH.dan.g.position.clone() : v3(-9, 0, -10), tag === 'walk' ? 3.6 : 12, tag === 'walk' ? v3(2.2, 2.4, 1.4) : v3(3, 4, 2)); });

  // ------------------------------------------------------------------------------------------------ S08 (line 4)
  // "I'm Daniel. My dad's a baker. He works the night shift." Daniel to the lens by the porch, a wave; whip to Dad in the doorway in
  // his apron with the bread basket on "dad's"; push on "night"
  const DPOS = v3(-2.8, 0, 25.6), DADP = v3(0.7, 0, 27.4), P08 = DPOS.clone().add(v3(1.4, 1.75, -3.6));
  // FIX: the lens on Daniel's right, so the whip to Dad carries Daniel out of frame (r1: his arm and face crossed the lens);
  // the 'night' push is a short move toward Dad (a push dollies toward the BASE L = Daniel)
  sub[4] = [{ tag: 'porch', P: A(P08), L: A(DPOS.clone().add(v3(0, 1.7, 0))), drift: { ...D0, yaw: 0.15, push: 0 }, ease: 'out',
    beats: [B.whipTo("dad's", A(DADP.clone().add(v3(0, 2.0, 0))), { dur: 0.6, lead: -0.1 }), { at: 'night', move: A(DADP.clone().add(v3(0, 2.0, 0)).sub(P08).multiplyScalar(0.15)), dur: 0.8, ease: 'inOut' }] }];
  shot(4, (tag, lt) => { lk('mnight', DPOS); S('dan', DPOS, ryTo(DPOS, v3(-0.5, 0, 22)), { t: lt, face: 'happy', calm: true, act: [[0.15, 'wave']] });
    S('dad', DADP, ryTo(DADP, v3(-0.5, 0, 22)), { t: lt + 3, face: 'happy', calm: true, hold: 1 }); freeArm('dad', lt); SET.holdBasket('dad', { arm: 'ArmR', steam: 1, t: lt });
    warm(DPOS, 3.0, v3(0.8, 2.4, -3)); });

  // ------------------------------------------------------------------------------------------------ S09-S10 (line 5)
  // S09 "Every night at 11:59," the bedroom clock at 11:59 (insert, slow push)
  // S10 "he kisses my little sister Mia. "Night, peanut." And he leaves." Dad kisses Mia's forehead (k ramps in to "kisses", holds,
  // releases to "leaves"), Daniel in his bed watching; push on "peanut"; on "leaves" a whip to the door as Dad walks out
  const CLK = M.Clock;
  sub[5] = [{ tag: 'clock', P: A(BR(-6.0, -3.2, 2.9)), L: A(CLK), drift: DD, ease: 'out', push: 0.15 },
    // HUNT r1: from the foot of the room the kiss was tiny: the lens now at the foot of HER bed, on its window side, 1.4 clear of
    // the window wall (at -10.2 the wander drift carried it into the curtain + the wall: grey frames, luma 50), a slow drift
    // A1FIX: from over HER headboard, looking down the bed: Dad's face + apron bending to her forehead and her face on the pillow
    // read (r1: from the foot of the bed it was the back of his head)
    { at: 'he', tag: 'kiss', P: A(BR(-9.3, -5.75, 3.35)), L: A(BR(-8.2, -4.1, 1.2)), drift: { v: 0.04, yaw: 0.25, pitch: 0.1, push: 0.15, mode: 'wander' }, ease: 'out',
      beats: [B.push('peanut', 0.8, 0.6), B.whipTo('leaves', A(BR(-2.0, 0.2, 1.8)), { dur: 0.7, lead: -0.1 })] }];
  // FIX (shotlist open: "at 90 % Dad walks past the lens close"): the lens sits by the window (local -X end), so Dad walks AWAY
  // from it to the door (local -0.2, 0); the walk starts where the kiss rig stands him (measured once: no pop on "leaves")
  const DW_B = BR(-1.2, 0.0, 0);
  shot(5, (tag, lt, T0) => { lk('mhome', BM0.p); SET.bedClock.set('11:59');
    const kk = T0 < W(5, 'kisses') ? sm(LS(5) + 1.2, W(5, 'kisses') + 0.4, T0) : T0 < W(5, 'and', 0) - 0.2 ? 1 : 1 - sm(W(5, 'and') - 0.2, W(5, 'leaves'), T0);
    if (T0 < W(5, 'leaves') + 0.05) SET.kissGoodnight('dad', 'mia', BM0, tag === 'clock' ? 0 : kk, lt, { side: 1 });
    else { SET.kissGoodnight('dad', 'mia', BM0, 0, lt, { side: 1 }); const DW_A = CH.dad.g.position.clone().setY(DW_B.y);
      E.walk('dad', DW_A, DW_B, clamp((T0 - W(5, 'leaves')) / 2.0), lt, { speed: 3.4, face: 'happy', calm: true }); SET.sleepIn('mia', BM0, lt, { face: 'happy' }); }
    SET.lieIn14('dan', BD0, lt, { face: 'normal', headY: -0.3 });
    warm(BR(-6.5, -2, 2.2), 2.2, v3(0, 0.5, 0)); });

  // ------------------------------------------------------------------------------------------------ S11-S12 (line 6)
  // S11 "One minute later, the roar." Daniel at the bedroom window from behind, the mountain flaring in the window on "roar"
  // S12 "At sunrise, he brings home hot bread." the kitchen (mmorning): Dad in at the back door with the steaming basket
  const WIN = M.BedroomWindow, DWIN = BR(-9.6, 1.2, 0);
  // HUNT r1: from (-6.4, 3.4) the window showed the neighbour's house + oak, the mountain was 34 deg off frame: the lens now sits
  // on the window's axis, Daniel to one side of it, the glowing peak in the panes
  sub[6] = [{ tag: 'window', P: A(BR(-5.6, 0.1, 1.55)), L: A(BR(-11, 0.25, 2.75)), drift: DD, ease: 'out', beats: [B.push('roar', 0.72, 0.8, { lead: -0.1 })] },
    { at: 'at', tag: 'bread', P: [331.6, 1.9, 5.6], L: [335.4, 1.6, 2.4], drift: D0, ease: 'out', beats: [B.orbit('bread', -14, { dur: 0.8 })] }];
  shot(6, (tag, lt, T0) => {
    if (tag === 'window') { lk('mhome', DWIN); if (SET.bedroomGlow) SET.bedroomGlow(pulse(T0, W(6, 'roar'), 0.1, 1.4)); S('dan', DWIN, ryTo(DWIN, WIN), { t: lt, face: 'worried', calm: true, act: [[0.2, 'look']] }); warm(DWIN, 2.0, v3(0, 2.4, 0)); }
    else { lk('mmorning', M.KitchenDoor); const a = v3(337.2, 0, 2.5), b = v3(334.4, 0, 2.9); E.walk('dad', a, b, clamp((T0 - W(6, 'at')) / 1.4), lt, { speed: 3.4, face: 'happy', calm: true, hold: 1 }); freeArm('dad', lt, 0.12);
      SET.holdBasket('dad', { arm: 'ArmR', steam: 1, t: lt }); warm(b, 1.6, v3(-1.5, 2.4, 2)); } });

  // ------------------------------------------------------------------------------------------------ S13-S14 (line 7)
  // S13 "His eyebrows are always burned off." Dad's face, a slow push to the bare brows
  // S14 "Mia thinks it's hilarious." Mia laughing at him (medium, turned half to the lens); push on "hilarious"
  const KDad = v3(332.2, 0, 2.2), KMia = v3(330.6, 0, 3.4);
  // FIX (shotlist open: the laugh bent away, Dad's sleeve over the lens): the lens in front of the two from the open side of the
  // kitchen, Mia on the left third turned half to the lens (still pointing at his bare brows), Dad's head on the right
  const L14 = KMia.clone().lerp(KDad, 0.5).add(v3(0, 1.65, 0)), P14 = L14.clone().add(v3(0.35, 0.35, 4.4));   // (A1FIX: both faces in a tighter two-shot)   // (HUNT r1: 3.4 out + the 0.85 push put her kicking leg at the lens)
  sub[7] = [{ tag: 'brows', P: A(KDad.clone().add(v3(-1.3, 2.4, 2.4))), L: A(KDad.clone().add(v3(0, 2.25, 0))), drift: DD, ease: 'out', push: 0.25 },
    { at: 'mia', tag: 'laugh', P: A(P14), L: A(L14), drift: D0, ease: 'out', beats: [B.push('hilarious', 0.85, 0.6)] }];
  shot(7, (tag, lt) => { lk('mmorning', KDad);
    S('dad', KDad, ryTo(KDad, KMia.clone().add(v3(0, 0, 1.6))), { t: lt, face: 'happy', calm: true, hold: 1 }); freeArm('dad', lt); SET.holdBasket('dad', { arm: 'ArmR', steam: 1, t: lt });
    SET.laughing('mia', KMia, ryTo(KMia, KDad.clone().lerp(P14, 0.5)), lt, { s: 0.6 });   // (no point: from this lens the pointing arm crossed her face)
    if (tag === 'laugh') { SET.aim('mia', 'ArmL', 0.7, 0, -0.35); CH.mia.P.Head.rotateX(0.3); }   // the clip's free hand off her face, her face up so the laugh reads
    warm(tag === 'brows' ? KDad : KMia, 2.2, v3(-1, 2.4, 2)); });

  // ------------------------------------------------------------------------------------------------ S15 (line 8)
  // "His hands are hot like a heater. Mia warms her feet on them." the warm feet two-shot from the side (medium: NO hand close-up),
  // a gentle orbit on "mia"
  // HUNT r1: at (331, 2) facing +Z the rig's chair + stool stood in the table and its chair (legs through furniture, Mia up on a
  // stool behind his arm, the lens looking along the table): moved to the clear floor east of the table, Dad facing -X, Mia
  // facing him, the lens on the open (+Z) side square to the pair
  // A1FIX (restaged so it reads in one glance): Mia SITS on a chair, legs straight out, laughing; Dad STANDS at her feet, bent a
  // little, his glowing hands low on her soles (the hand ends touch the soles, nothing through anything). Lens on the open (+Z)
  // side, a little toward Mia's front, so her face and his both read. (r1: Dad seated + Mia on a stool over his forearms read
  // as a tangle; the warmFeet rig is not used here)
  const SM8 = v3(333.5, 1.05, 2.8), RYM8 = -PI / 2, FM8 = v3(1, 0, 0);      // Mia's seat top, she faces +X
  const C8 = v3(334.6, 1.3, 2.8);
  sub[8] = [{ tag: 'feet', P: A(C8.clone().add(v3(-0.1, 1.25, 3.5))), L: A(C8.clone().add(v3(-0.3, -0.1, 0))), drift: { ...D0, v: 0.12 }, ease: 'inOut', beats: [B.orbit('mia', 10, { dur: 1.2 })] }];
  shot(8, (tag, lt) => { lk('mmorning', C8);
    SET.chair(SM8, RYM8); SET.sitOn('mia', SM8, RYM8, lt + 0.6, { face: 'laugh', back: 0.08 });
    SET.aim('mia', 'ArmL', -0.15, 0, -0.32); SET.aim('mia', 'ArmR', -0.15, 0, 0.32); CH.mia.P.Head.rotateX(0.12);
    // her legs apart to his hand width (as warmFeet does): his arms then go straight forward (r4: angled inward they cut his torso)
    SET.aim('mia', 'LegL', 1.5, 0, -0.62); SET.aim('mia', 'LegR', 1.5, 0, 0.62);
    const sL = SET.legEnd('mia', 'LegL'), sR = SET.legEnd('mia', 'LegR'), sole = sL.clone().lerp(sR, 0.5);
    // Dad at the distance where his hands just reach her soles (2 passes: the shoulder moves with him)
    let D = sole.clone().addScaledVector(FM8, 1.0).setY(0);
    for (let n = 0; n < 3; n++) { S('dad', D, ryTo(D, SM8), { t: lt, face: 'happy', calm: true, nostance: true }); SET.bend('dad', 0.2);
      const { O, Lh } = SET.armSph('dad', 'ArmL'), dy = O.y - sole.y, hz = Math.sqrt(Math.max(0.05, Lh * Lh - dy * dy)) * 0.97;
      D.x += hz + 0.22 - (O.x - sole.x); }
    for (const [arm, sp] of [['ArmL', sR], ['ArmR', sL]]) SET.reach2('dad', arm, sp.clone().addScaledVector(FM8, 0.24).add(v3(0, -0.06, 0)));
    if (SET.glowHands) SET.glowHands('dad', 0.75, lt);
    warm(C8, 2.0, v3(0.5, 2.6, 3.0)); });

  // ------------------------------------------------------------------------------------------------ S16 (line 9)
  // "But Dad's never tucked me in. Not once." Daniel alone in bed (Mia asleep in hers), high over the bed, slow push; on "not" a whip
  // to the empty doorway
  // A1FIX: closer + lower over his face on the pillow (the sad face + glasses read), Mia's bed asleep beyond
  sub[9] = [{ tag: 'alone', P: A(BR(-3.0, -2.4, 3.3)), L: A(BR(-3.65, -5.0, 1.0)), drift: DD, ease: 'out', push: 0.35,
    beats: [B.whipTo('not', A(BR(-0.3, 0.2, 1.8)), { dur: 0.6, lead: -0.12 })] }];
  shot(9, (tag, lt) => { lk('mhome', BD0.p); SET.lieIn14('dan', BD0, lt, { face: 'sad' }); SET.sleepIn('mia', BM0, lt); warm(BD0.p, 1.8, v3(1, 2.4, 0)); });

  // ------------------------------------------------------------------------------------------------ S17 (line 10)
  // "And the sign on his bakery says: OVEN BROKEN." mday: Daniel at the bakery looking at the sign; push to the sign on "oven"
  const OS = M.OvenSign, DBK = v3(8.2, 0, 15.4);
  // FIX (shotlist open: Daniel out of frame): over his shoulder, from behind and above, Daniel lower left, the sign right of centre
  // (HUNT r1: at (5.4, 14.0) the lens sat 0.2 from the kerb lantern post at (5.2, 14): moved 0.8 east of it)
  // A1FIX: the r1 lens (the sign reads left of him), Daniel on the grass right of the sign turned 3/4 to the lens, his right hand
  // pointing at the sign (r1: over his shoulder, the back of his head)
  const DBK10 = v3(8.7, 0, 15.7), P17 = v3(5.95, 2.1, 14.2), L17 = OS.clone().lerp(DBK10.clone().add(v3(0, 1.75, 0)), 0.5);
  sub[10] = [{ tag: 'bakery', P: A(P17), L: A(L17), drift: D0, ease: 'out', beats: [B.push('oven', 0.75, 0.7, { lead: -0.2 })] }];
  shot(10, (tag, lt) => { lk('mday', OS); S('dan', DBK10, ryTo(DBK10, P17) - 0.35, { t: lt, face: 'worried', calm: true, lookAt: 'cam' });
    SET.reach2('dan', 'ArmR', OS.clone()); SET.aim('dan', 'ArmL', 0.05, 0, -0.05); warm(DBK10, 1.6, v3(-2.0, 2.4, -0.6)); });

  // ------------------------------------------------------------------------------------------------ S18 (line 11)
  // "So where does the hot bread come from?" Daniel in front of the bakery facing the mountain over the roofs, a confused shrug
  const DBK2 = v3(6.0, 0, 12.4);
  // FIX (shotlist open: the drift carried him to the left edge): a near L just past him (the mountain stays over the roofs), a
  // slow eased push
  sub[11] = [{ tag: 'where', P: A(DBK2.clone().add(v3(0.3, 1.75, 3.0))), L: A(DBK2.clone().add(v3(0, 2.5, -3))), drift: { ...D0, v: 0.1, yaw: 0.1 }, ease: 'out',
    beats: [{ at: 0, move: [0, 0, -0.5], dur: 1.9, ease: 'inOut' }] }];
  // A1FIX: he turns to the lens with a puzzled face (the mountain over the roofs behind him; r1: from behind)
  shot(11, (tag, lt) => { lk('mday', DBK2); S('dan', DBK2, ryTo(DBK2, DBK2.clone().add(v3(0.3, 0, 3.0))), { t: lt, face: 'f_c_sus', calm: true, act: [[0, 'confused']], lookAt: 'cam' }); warm(DBK2, 1.6, v3(0.8, 2.4, 2.5)); });

  // ------------------------------------------------------------------------------------------------ S19 (line 12)
  // "Also... lately, when I sneeze, a little smoke comes out." Daniel in the bedroom at night; on "sneeze" a quick push, the smoke
  // puff drifting up (crane on "smoke")
  const DW2 = BR(-8.0, 1.6, 0), TSNZ = W(12, 'sneeze') + 0.1, RY12 = ryTo(DW2, BR(-5.4, 2.4, 0)) - 0.75, F12 = v3(-Math.sin(RY12), 0, -Math.cos(RY12));
  // he sneezes in profile, the frame centred ahead of his nose so the puff has room (r1: at the lens, it passed beside it)
  sub[12] = [{ tag: 'sneeze', P: A(BR(-5.4, 2.4, 1.9)), L: A(DW2.clone().add(v3(0, 1.75, 0)).addScaledVector(F12, 0.55)), drift: D0, ease: 'out', beats: [B.push('sneeze', 0.9, 0.45, { lead: -0.05 }), B.crane('smoke', 6, { dur: 0.8 })] }];
  shot(12, (tag, lt, T0) => { lk('mhome', DW2); S('dan', DW2, RY12, { t: lt, face: 'normal', calm: true });   // 3/4: the puff crosses the frame (r1: it went at the lens, beside it)
    SET.sneeze('dan', T0 - TSNZ);
    DR.sneeze(clamp(0.32 + (T0 - TSNZ) / 2.3), { id: 'dan', scale: 1.6 }); warm(DW2, 2.2, v3(0.8, 2.2, 1.6)); });   // FINAL: /1.6 -> /2.3, the puff was gone by "smoke comes out"

  // ------------------------------------------------------------------------------------------------ S20 (line 13)
  // "One night, right after Dad left, Mia's bed was empty." Daniel sits up on his bed in fright; on "Mia's" a whip to her empty bed
  sub[13] = [{ tag: 'empty', P: A(BR(-1.0, 0.8, 2.2)), L: A(BR(-3.6, -3.6, 1.9)), drift: D0, ease: 'out', beats: [B.whipTo("mia's", A(BM0.p.clone().add(v3(0, 0.2, 0))), { dur: 0.7, lead: -0.15 }), B.push('empty', 0.85, 0.6)] }];
  // HUNT r1: sp = BR(-3.6, -2.2, 0.9) sat him on air past the foot of his bed: now sitting up IN the bed, hips 62 % of the way
  // from the pillow point to the mattress centre, legs along the mattress toward the foot
  const SP13 = BD0.head.clone().lerp(BD0.p, 0.62).setY(BD0.p.y), FT13 = SP13.clone().add(BD0.p.clone().sub(BD0.head).setY(0));
  shot(13, (tag, lt) => { lk('mhome', BD0.p); const sp = SP13;
    SET.sitOn('dan', sp, ryTo(sp, FT13), lt, { face: 'fright' });
    SET.aim('dan', 'ArmL', 0.75, 0, -0.12); SET.aim('dan', 'ArmR', 0.75, 0, 0.12); warm(sp, 2.0, v3(1.4, 2, 0)); });   // hands down on his knees (the sit left the arms straight out)

  // ------------------------------------------------------------------------------------------------ S21-S22 (line 14)
  // S21 "Her tiny footprints went past the TURN BACK sign." low along the footprints toward the sign; crane on "turn"
  // S22 "She wanted to see where Dad bakes." up the path: Mia small with her teddy, the glowing rim above; push on "bakes"
  // FIX (shotlist open: Mia too small, the teddy did not read): a medium from her downhill side (the rim glowing above her), the
  // teddy in the hand on the lens side
  const F22 = PA(0.14).sub(PA(0.12)).setY(0).normalize(), S22 = v3(-F22.z, 0, F22.x), M22 = PA(0.131);
  if (S22.z < 0) S22.negate();
  // HUNT r1: at 0.9 up looking level the prints were a lone blot: lower, tipped down on the trail, the sign in the top third
  sub[14] = [{ tag: 'prints', P: [4.0, 0.75, -53.4], L: [6.3, -0.2, -59.6], drift: D0, ease: 'out', beats: [B.crane('turn', 9, { dur: 0.9 })] },
    { at: 'she', tag: 'tinyMia', P: A(M22.clone().addScaledVector(S22, 2.7).addScaledVector(F22, 1.4).add(v3(0, 1.0, 0))), L: A(M22.clone().add(v3(0, 1.0, 0))),
      trk: ['mia', [0, 0.9, 0], 0.6], drift: D0, ease: 'out', beats: [B.push('bakes', 0.8, 0.8)] }];
  // (S22: a plain walk on the path: the hike lean put her arm across her face. HUNT r1: feet on E.gy sank them ~0.1 under the
  // path ribbon (its top is 0.12 over the terrain) and the uphill front foot into it: now on the ribbon top + 0.04; the teddy
  // arm down at her side (raised forward it crossed her chest and chin))
  // A1FIX: the prints read (r1: props14's 0.62-opacity prints were faint blots on the grey ground): a darker, slightly larger copy
  // on the same instance matrices, this act's line 14 only (registered with home(.., false): reset() hides it every frame)
  const FP2 = SET.footprints ? home((() => { const f = SET.footprints, T = E.THREE, m = f.material.clone(); m.opacity = 1; m.color.setHex(0x5a4a42);
    const g = new T.PlaneGeometry(0.21, 0.38); g.rotateX(-PI / 2); const d = new T.InstancedMesh(g, m, f.count), mx = new T.Matrix4();
    for (let k = 0; k < f.count; k++) { f.getMatrixAt(k, mx); d.setMatrixAt(k, mx); } d.count = f.count; d.frustumCulled = false; d.name = 'Footprints2'; d.visible = false;
    (f.parent || E.scene).add(d); return d; })(), false) : null;
  shot(14, (tag, lt) => { lk('mnight', tag === 'prints' ? TB : PA(0.12)); if (FP2) FP2.visible = tag === 'prints';
    if (tag === 'tinyMia') { { const a = PA(0.12), b = PA(0.14), k = clamp(0.3 + lt * 0.08), q = a.clone().lerp(b, k); const ch = E.walk('mia', a, b, k, lt, { speed: 3, amp: 0.38, face: 'happy', calm: true }); ch.g.position.y += 0.06;   // (small steps: the 0.75 stride on the 17 deg slope read as a leg lying on the path)
      SET.aim('mia', 'ArmR', 0.3, 0, 0.1); } SET.teddy('mia', 'ArmR'); warm(PA(0.13), 2.2); }
    else warm(TB, 1.8, v3(-2, 2.5, 3)); });

  return { lines: [A0, A1], shots, sub };
}
