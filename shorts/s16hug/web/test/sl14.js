// docs/shotlist.md as runnable sub-shot lists (TEST=sl14): the #14 cut, keyed on the USER'S recording (build/timing.json, src
// 'user', 134.50 s). Camera AND a minimal staging per line on the current world / cast / dragons / eruption rig (sets.js,
// m14/*, cast14.js, dragons14.js), so every shot's framing, light and blocking can be judged on a still.
// The act authors copy SUB[i] into act1.js (lines 0-14), act2.js (15-28) and act3.js (29-42); the staging here is the minimum
// each shot needs (docs/STAGING.md is the pose authority; where this file differs it says so in docs/shotlist.md).
// Run: TEST=sl14 STILLS=<dir> SHOTS=<lines> FRAC=0.5 node src/render.js stills 540 960   (one still per LINE)
//      one still per SHOT: /tmp/claude-0/s/949951425115/scratchpad/s14/sl/shots.js (OUT=<dir> SEGS=1,5 FRAC=0.5)
export default function (E, T) {
  const { B, v3, PI, SET, S, CH, look, clamp, lerp } = E;
  window.E14 = E;
  E.CAM.cutOffset = 0.03;                                   // the r8 reference: cuts land 1 frame after the first word
  const SUB = T.SUB, M = SET.MAP, TM = E.TIMING.timing, DR = SET.dragons, { dad: RD, dan: BD } = DR;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`sl14: no word ${w} in line ${i}`); };
  const LS = i => TM[i].start;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  // drift presets (sl12): bounded wander; D0 near L, DF far L, DR dread creep
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DL = { v: 0.2, yaw: 0.04, pitch: 0.03, push: 0, mode: 'wander' };   // far L (the mountain): no push (a push on a far L travels tens of units)
  const A = v => v.toArray ? v.toArray().map(x => +x.toFixed(2)) : v;
  const ryTo = (p, q) => Math.atan2(-(q.x - p.x), -(q.z - p.z));          // R6: ry that makes a character at p face q
  const hd = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);                    // dragon heading (+Z forward) from p to q
  const fw = ry => v3(Math.sin(ry), 0, Math.cos(ry)), rt = ry => v3(Math.cos(ry), 0, -Math.sin(ry));   // dragon forward / right
  const warm = (p, k = 2.5, off = v3(1.5, 2.5, 2.5)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const show = (d, p, ry, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(o); return d; };
  const gy = (x, z) => E.gy ? E.gy(x, z) : SET.mtnY(x, z);
  const onG = (x, z, h = 0) => v3(x, gy(x, z) + h, z);
  const PA = u => SET.path.at(u);
  const BR = (x, z, y) => SET.bedroomToWorld(x, z, y);                      // bedroom-local -> world
  // the flashback grade (lines 2 + 24): mnight, desaturated + warm (the act authors move it into sets.js LOOKS)
  if (!E.LOOKS.mflash) E.LOOKS.mflash = { ...E.LOOKS.mnight, sat: 0.55, con: 1.02, bri: 1.08, exp: 1.62, fog: [0x2a2a38, 70, 380] };
  // the midnight roar: the crater glow flares (reset() puts the light / halo / sky glow back every frame) + the plume pulse
  const L0 = SET.craterLight ? SET.craterLight.intensity : 0;
  const roarFlare = (k, t) => { if (k <= 0) return; if (SET.craterLight) SET.craterLight.intensity = L0 * (1 + 1.6 * k);
    if (SET.craterHalo) SET.craterHalo.scale.set(95 * (1 + 0.45 * k), 60 * (1 + 0.45 * k), 1); if (SET.skyGlow) SET.skyGlow.scale.set(520 * (1 + 0.3 * k), 330 * (1 + 0.3 * k), 1);
    if (SET.plume) SET.plume(t, 1 + 0.8 * k); };
  const pulse = (T0, tw, a = 0.15, b = 1.6) => sm(tw - a, tw + 0.1, T0) * (1 - sm(tw + 0.6, tw + b, T0));
  const erupt = T0 => SET.eruptAt(T0);                                      // the eruption rig on story time (lines 22-35)
  // =================================================================================================================== POINTS
  const DST = v3(1.0, 0, 16.5);                 // Daniel in the street (the hook)
  const TB = M.TurnBack, SW = M.Swing;
  const POOL = M.DragonPool.clone().add(v3(0, -1.5, 0)), RIM0 = M.Rim.clone(), RD0 = RIM0.clone().sub(POOL).setY(0).normalize();
  const RIM = onG(RIM0.x - RD0.x * 1.3, RIM0.z - RD0.z * 1.3);   // MAP.Rim sits 1.4 below the crest on the outer slope: Daniel stands ON the crest so the lip does not hide him
  const DADST = v3(0, 0, 4), DANST = v3(3.2, 0, 13);        // the dragons in the street (review14d)
  const BD0 = M.BedDan, BM0 = M.BedMia;
  const KT = M.KitchenTable.p, KD = M.KitchenDoor;
  const catchRy = hd(POOL, M.Edge);
  // =================================================================================================================== SHOTS
  // per-shot exposure lift (night lenses that sit near luma 65): lift(k) scales every look's exp for THIS frame (the wrapper puts 1 back)
  const EXP0 = Object.fromEntries(Object.entries(E.LOOKS).map(([n, L]) => [n, L.exp]));
  const lift = (k = 1) => { for (const n in EXP0) if (EXP0[n] !== undefined) E.LOOKS[n].exp = EXP0[n] * k; };
  const SH = {}; const shot = (i, fn) => { SH[i] = fn; };
  for (let i = 0; i < TM.length; i++) T.SHOTS[i] = (u, lt) => { E.CUR.fill = 0.7; lift(1); if (SET.footprints) SET.footprints.visible = i >= 13 && i <= 16; SET.miaBedEmpty(i === 13); SH[i](E.CUR.tag, lt, E.CUR.T, u); };

  // ---------------------------------------------------------------- ACT 1 (lines 0-14)
  // S01 HOOK 0.00-3.83: Daniel in the street (frame 1), the mountain glowing up the street; CRASH 1 "roars" up the street at the crater
  // S02 3.83-5.41 "And nobody is allowed to climb it." the TURN BACK sign, the path snaking up behind it
  SUB[0] = [{ tag: 'hook', P: A(DST.clone().add(v3(0.75, 2.0, 3.7))), L: A(DST.clone().add(v3(0.3, 4.2, -7))), drift: { v: 0.25, yaw: 0.3, pitch: 0.1, push: 0, mode: 'wander' }, ease: 'out',
      beats: [B.crashIn('roars', 0.5, { lead: -0.12, dur: 0.55 })] },
    { at: 'and', tag: 'sign', P: [3.6, 1.5, -53.2], L: [8.2, 3.4, -62], drift: D0, ease: 'out', beats: [B.crane('climb', 9, { dur: 0.8 })] }];
  shot(0, (tag, lt, T0) => { lift(tag === 'hook' ? 1.12 : 1); look('mnight', tag === 'hook' ? DST : TB); roarFlare(pulse(T0, W(0, 'roars')), T0);
    if (tag === 'hook') { S('dan', DST, 0.12, { t: lt, face: T0 > W(0, 'roars') ? 'scared' : 'worried', calm: true, lookAt: v3(0, 120, -230) }); warm(DST, 2.6, v3(1.8, 2.2, 2.2)); }
    else warm(TB, 2.0, v3(-1.5, 2.5, 3)); });
  // S03 line 1 (5.41-6.89) "Because a dragon lives on top." the silhouette on the glowing rim from the slope below; CRASH 2 "dragon"
  const SIL = SET.onRim(0, 20);
  SUB[1] = [{ tag: 'sil', P: A(SIL.clone().add(v3(4, 3, 40))), L: A(SIL.clone().add(v3(0, 8, 0))), drift: DF, ease: 'out', beats: [B.crashIn('dragon', 0.5, { lead: -0.08 })] }];
  shot(1, (tag, lt, T0) => { lift(1.3); look('mnight', SIL); roarFlare(1, T0); E.CUR.fill = 1.3; show(RD, SIL, 0, { t: lt, roar: 0.7 * sm(0.2, 0.8, lt), wing: 0.9, sil: 0.5 }); warm(SIL.clone().add(v3(0, 6, 0)), 4, v3(2, 3, 8)); });
  // S04 line 2a (6.89-8.71) "Fifty years ago, a kid climbed it." FLASHBACK (mflash): the kid t6 small on the path from behind
  // S05 line 2b (8.71-10.71) "And lava poured down on half the town." the old river spilling into the west half, wide from the east
  SUB[2] = [{ tag: 'kid', P: A(PA(0.122).add(v3(-2.2, 2.2, 3.6))), L: A(PA(0.135).add(v3(0, 1.4, 0))), trk: ['t6', [0, 1.2, 0], 0.7], drift: D0, ease: 'out', beats: [B.pullOut('climbed', 1.8, 8, { dur: 0.8 })] },
    { at: 'and', tag: 'old', P: [44, 30, 30], L: [-14, 3, -16], dis: 0.15, drift: DF, ease: 'inOut', beats: [B.push('half', 0.8, 0.9)] }];
  shot(2, (tag, lt, T0) => { look('mflash', tag === 'kid' ? PA(0.13) : v3(-14, 3, -16));
    if (tag === 'kid') { SET.hike('t6', PA(0.115), PA(0.145), clamp(0.2 + lt * 0.3), lt, { face: 'happy' }); warm(PA(0.13), 2.0); }
    else { SET.oldRiver.set(clamp(0.25 + (T0 - W(2, 'and')) / 2.2), T0); } });
  // S06 line 3a (10.71-12.38) "That half is still black." Daniel walking the line between the halves, charred houses left; lateral track
  // S07 line 3b (12.38-14.81) "Burned houses. A melted swing set." the charred row, whip onto the melted swing set (push)
  SUB[3] = [{ tag: 'walk', P: [0.6, 1.9, -9.6], L: [-5.5, 2.4, -3.0], trk: ['dan', [0, 1.4, 0], 0.75], drift: D0, ease: 'inOut', beats: [{ at: 0, move: [0, 0, 2.2], dur: 1.6, ease: 'inOut' }] },
    { at: 'burned', tag: 'swing', P: [-2.6, 2.6, -2.2], L: [-13.5, 4.2, -2.5], drift: D0, ease: 'out', dis: 0.12,
      beats: [B.whipTo('melted', [-13, 2.4, -13.5], { dur: 0.6, lead: -0.12 }), B.push('swing', 0.75, 0.8)] }];
  shot(3, (tag, lt, T0) => { lift(tag === 'walk' ? 1.15 : T0 < W(3, 'melted') ? 1.6 : 1.4); look('mnight', v3(-6, 1.5, -6));
    E.walk('dan', v3(-3.2, 0, -8.5), v3(-3.2, 0, -0.5), clamp(lt / 3.2), lt, { speed: 2.6, sad: 0.4, face: 'sad', calm: true });
    E.CUR.fill = 1.5; SET.lantern(v3(-5.2, 0, tag === 'walk' ? -6.2 : -9.5), 0, 1); warm(tag === 'walk' ? CH.dan.g.position : v3(-9, 0, -10), tag === 'walk' ? 3.6 : 12, tag === 'walk' ? v3(2.2, 2.4, 1.4) : v3(3, 4, 2)); });
  // S08 line 4 (14.81-17.62) "I'm Daniel. My dad's a baker. He works the night shift." Daniel to the lens on the porch; whip to Dad in
  // the doorway in his apron (the basket) on "dad's"
  const POR = M.Porch, DPOS = v3(-1.9, 0, 25.6), DADP = v3(0.7, 0, 27.4);
  SUB[4] = [{ tag: 'porch', P: A(DPOS.clone().add(v3(-0.4, 1.75, -3.3))), L: A(DPOS.clone().add(v3(0, 1.7, 0))), drift: D0, ease: 'out',
    beats: [B.whipTo("dad's", A(DADP.clone().add(v3(0, 2.0, 0))), { dur: 0.6, lead: -0.1 }), B.push('night', 0.85, 0.8)] }];
  shot(4, (tag, lt, T0) => { look('mnight', DPOS); S('dan', DPOS, ryTo(DPOS, v3(-0.5, 0, 22)), { t: lt, face: 'happy', calm: true, act: [[0.15, 'wave']] });
    S('dad', DADP, ryTo(DADP, v3(-0.5, 0, 22)), { t: lt + 3, face: 'happy', calm: true, hold: 1 }); SET.holdBasket('dad', { arm: 'ArmR', steam: 1, t: lt });
    warm(DPOS, 3.0, v3(0.8, 2.4, -3)); });
  // S09 line 5a (17.62-19.19) "Every night at 11:59," the wall clock, 11:59 (insert, slow push)
  // S10 line 5b (19.19-22.35) "he kisses my little sister Mia. "Night, peanut." And he leaves." Dad kisses Mia's forehead; push on
  // "peanut"; on "leaves" he straightens and walks out (a pan to the door light)
  const CLK = M.Clock;
  SUB[5] = [{ tag: 'clock', P: A(BR(-6.0, -3.2, 2.9)), L: A(CLK), drift: DD, ease: 'out', push: 0.15 },
    { at: 'he', tag: 'kiss', P: A(BR(-7.0, 0.4, 2.3)), L: A(BR(-8.6, -3.8, 1.4)), drift: D0, ease: 'out',
      beats: [B.push('peanut', 0.78, 0.6), B.whipTo('leaves', A(BR(-4.0, 1.5, 1.8)), { dur: 0.6, lead: -0.15 })] }];
  shot(5, (tag, lt, T0) => { look('mhome', BM0.p); SET.bedClock.set('11:59');
    const kk = T0 < W(5, 'kisses') ? sm(LS(5) + 1.2, W(5, 'kisses') + 0.4, T0) : T0 < W(5, 'and', 0) - 0.2 ? 1 : 1 - sm(W(5, 'and') - 0.2, W(5, 'leaves'), T0);
    if (T0 < W(5, 'leaves') + 0.05) SET.kissGoodnight('dad', 'mia', BM0, tag === 'clock' ? 0 : kk, lt, { side: 1 });
    else { const a = BR(-6.8, -1.2, 0), b = BR(-0.6, 1.0, 0); E.walk('dad', a, b, clamp((T0 - W(5, 'leaves')) / 1.6), lt, { speed: 4, face: 'happy', calm: true }); SET.sleepIn('mia', BM0, lt, { face: 'happy' }); }
    SET.lieIn14('dan', BD0, lt, { face: 'normal', headY: -0.3 });
    warm(BR(-6.5, -2, 2.2), 2.2, v3(0, 0.5, 0)); });
  // S11 line 6a (22.35-24.31) "One minute later, the roar." Daniel at the bedroom window from behind, the mountain flaring in the frame
  // S12 line 6b (24.31-26.17) "At sunrise, he brings home hot bread." the kitchen (mmorning): Dad in at the back door with the basket
  const WIN = M.BedroomWindow, DWIN = BR(-9.6, 1.2, 0);
  SUB[6] = [{ tag: 'window', P: A(BR(-6.4, 3.4, 2.4)), L: A(BR(-11, 0.2, 2.6)), drift: DD, ease: 'out', beats: [B.push('roar', 0.72, 0.8, { lead: -0.1 })] },
    { at: 'at', tag: 'bread', P: [333.6, 2.3, 6.2], L: [336.2, 1.7, 2.2], drift: D0, ease: 'out', beats: [B.orbit('bread', -14, { dur: 0.8 })] }];
  shot(6, (tag, lt, T0) => {
    if (tag === 'window') { look('mhome', DWIN); SET.bedroomGlow && SET.bedroomGlow(pulse(T0, W(6, 'roar'), 0.1, 1.4)); S('dan', DWIN, ryTo(DWIN, WIN), { t: lt, face: 'worried', calm: true, act: [[0.2, 'look']] }); warm(DWIN, 2.0, v3(0, 2.4, 0)); }
    else { look('mmorning', KD); const a = v3(337.0, 0, 2.6), b = v3(334.6, 0, 2.0); E.walk('dad', a, b, clamp((T0 - W(6, 'at')) / 1.4), lt, { speed: 3.4, face: 'happy', calm: true, hold: 1 });
      SET.holdBasket('dad', { arm: 'ArmR', steam: 1, t: lt }); warm(b, 1.6, v3(-1.5, 2.4, 2)); } });
  // S13 line 7a (26.17-28.49) "His eyebrows are always burned off." Dad's face (head ~18 %), a slow push to the bare brows
  // S14 line 7b (28.49-29.59) "Mia thinks it's hilarious." Mia laughing, pointing at him (medium)
  const KDad = v3(332.2, 0, 2.2), KMia = v3(330.6, 0, 3.4);
  SUB[7] = [{ tag: 'brows', P: A(KDad.clone().add(v3(-1.3, 2.4, 2.4))), L: A(KDad.clone().add(v3(0, 2.25, 0))), drift: DD, ease: 'out', push: 0.25 },
    { at: 'mia', tag: 'laugh', P: A(KMia.clone().add(v3(2.2, 1.05, -0.9))), L: A(KMia.clone().add(v3(0, 1.1, 0))), drift: D0, ease: 'out', beats: [B.push('hilarious', 0.85, 0.6)] }];
  shot(7, (tag, lt, T0) => { look('mmorning', KDad);
    S('dad', KDad, ryTo(KDad, KMia.clone().add(v3(0, 0, 1.6))), { t: lt, face: 'happy', calm: true, hold: 1 }); SET.holdBasket('dad', { arm: 'ArmR', steam: 1, t: lt });
    SET.laughing('mia', KMia, ryTo(KMia, KDad), lt, { point: 1, at: KDad.clone().add(v3(0, 2.3, 0)) });
    warm(tag === 'brows' ? KDad : KMia, 2.2, v3(-1, 2.4, 2)); });
  // S15 line 8 (29.59-32.41) "His hands are hot like a heater. Mia warms her feet on them." the warm feet two-shot from the side
  // (medium: NO hand close-up), a gentle orbit
  const WF = v3(331.0, 0, 2.0);
  SUB[8] = [{ tag: 'feet', P: A(WF.clone().add(v3(4.2, 1.8, 1.2))), L: A(WF.clone().add(v3(0, 1.2, 0.8))), drift: D0, ease: 'inOut', beats: [B.orbit('mia', 16, { dur: 1.2 })] }];
  shot(8, (tag, lt) => { look('mmorning', WF); SET.warmFeet('dad', 'mia', WF, PI, lt, { shimmer: 1 }); warm(WF, 2.0, v3(1.5, 2.6, 2.5)); });
  // S16 line 9 (32.41-35.03) "But Dad's never tucked me in. Not once." Daniel alone in bed, high over the bed, slow pull-out; on "not"
  // a whip to the empty doorway
  SUB[9] = [{ tag: 'alone', P: A(BR(-3.0, -1.2, 4.6)), L: A(BR(-3.6, -3.6, 0.8)), drift: DD, ease: 'out', push: 1.25,
    beats: [B.whipTo('not', A(BR(-0.4, 4.0, 1.6)), { dur: 0.6, lead: -0.12 })] }];
  shot(9, (tag, lt) => { look('mhome', BD0.p); SET.lieIn14('dan', BD0, lt, { face: 'sad' }); SET.sleepIn('mia', BM0, lt); warm(BD0.p, 1.8, v3(1, 2.4, 0)); });
  // S17 line 10 (35.03-37.35) "And the sign on his bakery says: OVEN BROKEN." mday: Daniel at the bakery; push to the sign over his shoulder
  const OS = M.OvenSign, BDR = M.BakeryDoor, DBK = v3(8.0, 0, 12.6);
  SUB[10] = [{ tag: 'bakery', P: A(DBK.clone().add(v3(-1.8, 1.9, 2.6))), L: A(OS.clone().add(v3(0, -0.3, 0))), drift: D0, ease: 'out', beats: [B.push('oven', 0.55, 0.7, { lead: -0.2 })] }];
  shot(10, (tag, lt) => { look('mday', OS); S('dan', DBK, ryTo(DBK, OS), { t: lt, face: 'normal', calm: true, act: [[0.4, 'look']] }); warm(DBK, 1.5); });
  // S18 line 11 (37.35-39.27) "So where does the hot bread come from?" the reverse from the bakery door: Daniel in front, the mountain
  // over the roofs (dof: Daniel -> the mountain)
  const DBK2 = v3(6.0, 0, 12.4);
  SUB[11] = [{ tag: 'where', P: A(DBK2.clone().add(v3(0.45, 1.75, 3.0))), L: [4.6, 9, -60], drift: DL, ease: 'out' }];
  shot(11, (tag, lt) => { look('mday', DBK2); S('dan', DBK2, ryTo(DBK2, v3(0, 60, -240)), { t: lt, face: 'worried', calm: true, act: [[0, 'confused']], lookAt: v3(0, 120, -240) }); warm(DBK, 1.5); });
  // S19 line 12 (39.27-42.89) "Also... lately, when I sneeze, a little smoke comes out." Daniel at the bedroom window, night; on the
  // sneeze a quick push to head 15 %, the smoke drifting up past the lens
  const DW2 = BR(-8.0, 1.6, 0), TSNZ = W(12, 'sneeze') + 0.1;
  SUB[12] = [{ tag: 'sneeze', P: A(BR(-5.4, 2.4, 1.9)), L: A(DW2.clone().add(v3(0, 1.65, 0))), drift: D0, ease: 'out', beats: [B.push('sneeze', 0.6, 0.45, { lead: -0.05 }), B.crane('smoke', 6, { dur: 0.8 })] }];
  shot(12, (tag, lt, T0) => { look('mhome', DW2); S('dan', DW2, ryTo(DW2, BR(-5.4, 2.4, 0)) + 0.3, { t: lt, face: 'normal', calm: true }); const n = SET.sneeze('dan', T0 - TSNZ);
    DR.sneeze(clamp(0.32 + (T0 - TSNZ) / 1.6), { id: 'dan' }); warm(DW2, 2.2, v3(0.8, 2.2, 1.6)); });
  // S20 line 13 (42.89-45.61) "One night, right after Dad left, Mia's bed was empty." Daniel sits up in bed; on "Mia's" a whip to her
  // empty bed (duvet thrown back), the open window and the glowing mountain
  SUB[13] = [{ tag: 'empty', P: A(BR(-1.0, 0.8, 2.2)), L: A(BR(-3.6, -2.2, 1.9)), drift: D0, ease: 'out', beats: [B.whipTo("mia's", A(BM0.p.clone().add(v3(0, 0.2, 0))), { dur: 0.7, lead: -0.15 }), B.push('empty', 0.85, 0.6)] }];
  shot(13, (tag, lt) => { look('mhome', BD0.p); SET.miaBedEmpty(true); const sp = BR(-3.6, -2.2, 0.9);
    SET.sitOn('dan', sp, ryTo(sp, BR(-3.6, 4, 0)), lt, { face: 'fright' }); warm(sp, 2.0, v3(1.4, 2, 0)); });
  // S21 line 14a (45.61-47.94) "Her tiny footprints went past the TURN BACK sign." low along the footprints toward the sign
  // S22 line 14b (47.94-49.40) "She wanted to see where Dad bakes." up the path: tiny Mia with her teddy, the glowing rim above
  SUB[14] = [{ tag: 'prints', P: [4.6, 0.9, -55.5], L: [7.6, 0.6, -63], drift: D0, ease: 'out', beats: [B.crane('turn', 9, { dur: 0.9 })] },
    { at: 'she', tag: 'tinyMia', P: A(PA(0.09).add(v3(-2.4, 2.4, 6.0))), L: A(PA(0.13).add(v3(0, 1.0, 0))), drift: D0, ease: 'out', beats: [B.push('bakes', 0.8, 0.8)] }];
  shot(14, (tag, lt) => { look('mnight', tag === 'prints' ? TB : PA(0.12));
    if (tag === 'tinyMia') { SET.hike('mia', PA(0.12), PA(0.14), clamp(0.3 + lt * 0.08), lt, { face: 'happy' }); SET.teddy('mia', 'ArmL'); warm(PA(0.13), 2.2); }
    else warm(TB, 1.8, v3(-2, 2.5, 3)); });

  // ---------------------------------------------------------------- ACT 2 (lines 15-28)
  // S23 line 15 (49.40-51.56) "So I grabbed a flashlight. And I climbed." the beam switches on toward the lens (medium); on "climbed"
  // an orbit round behind him as he starts up the path
  SUB[15] = [{ tag: 'flash', P: A(PA(0.0).add(v3(1.6, 1.7, 3.6))), L: A(PA(0.0).add(v3(0, 1.4, 0))), drift: D0, ease: 'out', beats: [B.orbit('climbed', -70, { dur: 0.9, lead: -0.1 })] }];
  shot(15, (tag, lt, T0) => { look('mnight', PA(0.0)); const on = sm(W(15, 'flashlight') - 0.1, W(15, 'flashlight') + 0.15, T0), go = clamp((T0 - W(15, 'and')) / 6);
    SET.hike('dan', PA(-0.004), PA(0.03), go, lt, { flash: true, on, at: PA(0.04), face: 'brave' }); warm(PA(0.0), 2.2, v3(1.5, 2.4, 2.5)); });
  // S24 line 16 (51.56-53.99) "The rocks got hotter. The sky turned red." low past a glowing crack, Daniel wiping his brow; "sky": a
  // snap pull-out with a crane up to Daniel small on the switchbacks under the red sky (the redSky ramp)
  SUB[16] = [{ tag: 'hot', P: A(PA(0.31).add(v3(1.6, 0.9, 2.6))), L: A(PA(0.30).add(v3(0, 1.3, 0))), trk: ['dan', [0, 1.3, 0], 0.4], drift: D0, ease: 'out',
    beats: [B.pullOut('sky', 3.2, 16, { dur: 0.9, lead: -0.15 })] }];
  shot(16, (tag, lt, T0) => { lift(1.1); look(T0 > W(16, 'sky') - 0.2 ? 'mpath' : 'mnight', PA(0.3)); E.CUR.fill = 1.6; SET.hike('dan', PA(0.29), PA(0.32), clamp(0.2 + lt * 0.12), lt, { flash: true, at: PA(0.33), wipe: sm(0.2, 0.7, lt) * (1 - sm(1.2, 1.6, lt)) });
    warm(PA(0.3), 2.2, v3(1.5, 2.4, 2.5)); });
  // S25 line 17a (53.99-56.90) "At the top was a giant hole full of glowing lava." over Daniel's shoulder on the rim: the pool (riser)
  // S26 line 17b (56.90-59.17) "And a huge red dragon, gulping it down." low from the rim: the dragon's head lifting, the bulge going down
  const crater = (lt, o = {}) => show(RD, POOL, hd(POOL, RIM) + (o.dry || 0), { t: lt, dip: 0.35, gulps: { rate: 0.8 }, wing: 0.25, smoke: 0.3, ...(o.pose || {}) });
  const rimDan = (lt, face = 'shock', cr = 0.6) => S('dan', RIM, ryTo(RIM, POOL), { t: lt, face, calm: true, crouch: cr });
  const toR = RIM.clone().sub(POOL).setY(0).normalize(), sideR = v3(toR.z, 0, -toR.x);
  SUB[17] = [{ tag: 'rim', P: A(RIM.clone().addScaledVector(toR, 2.4).addScaledVector(sideR, 1.1).add(v3(0, 3.4, 0))), L: A(POOL.clone().add(v3(0, 1.5, 0))), drift: D0, ease: 'out',
      riser: 0.5, beats: [B.push('lava', 0.92, 0.9)] },
    { at: 'and', tag: 'gulp', P: A(POOL.clone().addScaledVector(toR, 9.5).add(v3(0, 6.5, 0))), L: A(POOL.clone().add(v3(0, 8.5, 0))), drift: D0, ease: 'out', beats: [B.crane('gulping', -8, { dur: 0.8 })] }];
  shot(17, (tag, lt, T0) => { lift(1.12); look('mcrater', POOL); crater(lt); rimDan(lt, 'shock', tag === 'rim' ? 0 : 0.6); });
  // S27 line 18a (59.17-60.49) "Mia was standing on the edge." Mia on the ledge from the inner wall, the lava glow under her
  // S28 line 18b (60.49-62.14) "The rock cracked. She slipped." the crack spreads; "slipped": crane up to a high angle as she drops
  const ET = M.EdgeTop, EOUT = POOL.clone().sub(ET).setY(0).normalize();
  const TCR = W(18, 'cracked') - 0.2, TSL = W(18, 'slipped') - 0.1;
  const slipK = T0 => T0 < TSL ? 0.25 * sm(TCR, TSL, T0) : 0.3 + 0.7 * clamp((T0 - TSL) / 0.8);
  SUB[18] = [{ tag: 'edge', P: A(POOL.clone().lerp(ET, 0.62).add(v3(2.2, 0.2, 2.2))), L: A(ET.clone().add(v3(0, 0.9, 0))), drift: D0, ease: 'out', beats: [B.push('edge', 0.85, 0.6)] },
    { at: 'the', tag: 'crack', P: A(POOL.clone().lerp(ET, 0.7).add(v3(3.6, 3.2, 3.0))), L: A(ET.clone().add(v3(0, 0.2, 0))), drift: D0, ease: 'out', beats: [B.crane('slipped', 22, { dur: 0.6, lead: -0.08 })] }];
  shot(18, (tag, lt, T0) => { look('mcrater', ET); crater(lt, { dry: -0.4 }); const ck = T0 < TCR ? 0 : clamp((T0 - TCR) / 1.4); const f = SET.edgeCrack(ck); E.CUR.fill = 1.2;
    const P0 = (f && f.p) || ET; SET.slipOff('mia', P0, EOUT, slipK(T0), lt, { face: T0 > TCR ? 'scared' : 'happy', drop: 5 }); warm(ET, 2.0, v3(1.5, 2.4, 2.5)); });
  // S29 line 19 (62.14-64.39) "The dragon spun around and caught her in one claw." a whip pan following the claw (eased), landing on a 3/4
  // of the claw, Mia and the dragon's chest (mid-wide)
  const TCAT = W(19, 'spun') - 0.1, catchK = T0 => clamp((T0 - TCAT) / 1.1);
  const caught = (lt, T0, o = {}) => { const k = o.k ?? catchK(T0); show(RD, POOL, catchRy, { t: lt, ...DR.catchOpts(k, lt), ...(o.pose || {}) });
    if (k > 0.55) DR.holdMia(RD, 'mia', lt, { face: o.face || 'scared' }); else SET.slipOff('mia', ET, EOUT, 1, lt, { face: 'scared', drop: 5 }); };
  // the claw lenses: posed once here (k 1) so the lens can be built from the palm / head / chest
  show(RD, POOL, catchRy, { t: 0, ...DR.catchOpts(1, 0) }); const PM = RD.palm('R').p.clone(), RHD = RD.headPt().clone(), RCH = RD.chestPt().clone(); RD.g.visible = false;
  const cf = fw(catchRy), cr = rt(catchRy);
  SUB[19] = [{ tag: 'catch', P: A(PM.clone().addScaledVector(cf, 9).addScaledVector(cr, -4).add(v3(0, 1.5, 0))), L: A(PM.clone().lerp(RCH, 0.4)), drift: D0, ease: 'out',
    beats: [B.orbit('spun', -22, { dur: 0.5, ease: 'inOut' }), B.push('claw', 0.85, 0.6)] }];
  shot(19, (tag, lt, T0) => { look('mcrater', PM); caught(lt, T0); warm(PM, 2.4, v3(2, 2.5, 3)); });
  // S30 line 20 (64.39-65.76) ""Got you, peanut."" the claw lifted to his face; CRASH 3 "peanut": the dragon's face and Mia (two-shot)
  SUB[20] = [{ tag: 'peanut', P: A(PM.clone().lerp(RHD, 0.5).addScaledVector(cf, 6.5).addScaledVector(cr, -2.5).add(v3(0, -1.0, 0))), L: A(PM.clone().lerp(RHD, 0.5)), drift: D0, ease: 'out',
    beats: [B.crashIn('peanut', 0.55, { lead: -0.08 })] }];
  shot(20, (tag, lt, T0) => { look('mcrater', PM); const co = DR.catchOpts(1, lt); caught(lt, T0, { k: 1, face: 'happy', pose: { clawR: { ...co.clawR, lift: 1 }, look: [-0.3, 0.45], jaw: 0.15 } }); warm(PM, 2.4, v3(2, 2.5, 3)); });
  // S31 line 21a (65.76-68.68) "The dragon had no eyebrows. And flour on its chest." the bare brow ridges (head insert); "flour": tilt
  // down to the flour patch on the chest
  // S32 line 21b (68.68-69.89) "It was Dad." CRASH 4 "dad": Daniel's face on the rim, shock -> crying smile
  SUB[21] = [{ tag: 'brows', P: A(RHD.clone().addScaledVector(cf, 5.5).add(v3(0, 1.2, 0))), L: A(RHD.clone().add(v3(0, 0.5, 0))), drift: DD, ease: 'out',
      beats: [{ at: 'flour', lookTo: A(RCH), dur: 0.7, lead: -0.12, ease: 'inOut' }, { at: 'flour', move: [0, -4.2, 0], dur: 0.9, lead: -0.12, ease: 'inOut' }] },
    { at: 'it', tag: 'dad', P: A(RIM.clone().addScaledVector(toR, -2.2).add(v3(0, 4.4, 0))), L: A(RIM.clone().add(v3(0, 1.7, 0))), drift: D0, ease: 'out',
      beats: [B.crashIn('dad', 0.5, { lead: -0.06 })] }];
  shot(21, (tag, lt, T0) => { lift(tag === 'dad' ? 1.5 : 1); look('mcrater', tag === 'dad' ? RIM : RHD); caught(lt, T0, { k: 1, face: 'happy' });
    if (tag === 'dad') { S('dan', RIM, ryTo(RIM, POOL), { t: lt, face: T0 > W(21, 'dad') ? 'cry_smile' : 'shock', calm: true, lookAt: 'cam' }); warm(RIM, 4.5, v3(0, 2.4, 0).addScaledVector(toR, -2.2)); } else warm(RHD, 2.0, v3(0, 2, 4)); });
  // S33 line 22a (69.89-71.84) "But behind him, the lava bubbled up." low at the lava surface, the dragon + Mia small behind, the pool boiling
  // S34 line 22b (71.84-73.67) "For one second, he'd stopped gulping." the dragon's head turning back, eyes wide (push)
  SUB[22] = [{ tag: 'bubble', P: A(POOL.clone().addScaledVector(cf, -9).addScaledVector(cr, 3).add(v3(0, 3.2, 0))), L: A(POOL.clone().add(v3(0, 4.5, 0))), drift: D0, ease: 'out', beats: [B.crane('bubbled', 10, { dur: 0.9 })] },
    { at: 'for', tag: 'turn', P: A(RHD.clone().addScaledVector(cf, 7).addScaledVector(cr, -4).add(v3(0, 0.8, 0))), L: A(RHD.clone()), drift: D0, ease: 'out', beats: [B.push('stopped', 0.75, 0.7)] }];
  shot(22, (tag, lt, T0) => { look('mcrater', POOL); erupt(T0); const lk = tag === 'turn' ? -0.9 * sm(W(22, 'for'), W(22, 'stopped'), T0) : 0;
    caught(lt, T0, { k: 1, face: 'scared', pose: { look: [lk, 0.1] } }); warm(POOL.clone().add(v3(0, 6, 0)), 2.0, v3(0, 2, 5)); });
  // S35 line 23 (73.67-76.04) "The mountain was a volcano. And it blew." the town wide, the mountain filling the upper frame; CRASH 5 +
  // THE ONE SHAKE on "blew" (+ SET.flash on the blast frame: the rig)
  SUB[23] = [{ tag: 'blew', P: [6, 5, -10], L: [0, 120, -230], drift: DL, ease: 'out', thump: 1.4, riser: 0.45,
    beats: [B.push('volcano', 0.9, 0.8), B.crashIn('blew', 0.6, { lead: -0.08 })], shakeAt: 'blew' }];
  shot(23, (tag, lt, T0) => { lift(T0 < W(23, 'blew') ? 1.32 : 1.1); look('mnight', v3(0, 30, -120)); erupt(T0); E.CUR.fill = 1.5; SET.lantern(v3(7.6, 0, -15), 0, 1); warm(v3(5, 1.5, -18), 4, v3(0, 3, 0)); });
  // S36 line 24 (76.04-78.94) "Just like fifty years ago, when that kid made the dragon look away." FLASHBACK (mflash): the kid on the rim,
  // the dragon turning to him, the old river spilling down the SW gully; one slow lateral move from the kid to the dragon's turned head
  const KIDR = RIM.clone();
  const KDv = KIDR.clone().sub(POOL).setY(0).normalize(), KSd = v3(KDv.z, 0, -KDv.x);
  SUB[24] = [{ tag: 'look', P: A(RIM.clone().addScaledVector(toR, 1.0).addScaledVector(sideR, 1.5).add(v3(0, 7.5, 0))), L: A(POOL.clone().lerp(RIM, 0.4).add(v3(0, 2.5, 0))), drift: DF, ease: 'inOut', dis: 0.15,
    beats: [B.orbit('that', 14, { dur: 1.4, ease: 'inOut' }), B.push('look', 0.8, 0.8)] }];
  shot(24, (tag, lt, T0) => { look('mflash', KIDR); S('t6', KIDR, ryTo(KIDR, POOL), { t: lt, face: 'happy', calm: true, act: [[0, 'wave']] });
    show(RD, POOL, hd(POOL, KIDR) - 0.9 * (1 - sm(W(24, 'look') - 0.5, W(24, 'away'), T0)), { t: lt, dip: 0.3 * (1 - sm(W(24, 'look') - 0.5, W(24, 'away'), T0)), wing: 0.3 });
    SET.oldRiver.set(0.15 + 0.3 * sm(W(24, 'look'), LS(25), T0), T0); warm(KIDR, 2.0); });
  // S37 line 25a (78.94-80.81) "Lava rolled down, straight at our house," high: the river front racing down the slope toward the town;
  // "straight": a whip down the street to the house
  // S38 line 25b (80.81-82.00) "where Mom was sleeping." through the window: Mom asleep, the lava glow growing on the glass
  const MW = M.MomWindow;
  SUB[25] = [{ tag: 'river', P: [26, 30, -32], L: [0, 6, -66], drift: DL, ease: 'out', dis: 0.15, beats: [B.whipTo('straight', [0, 2, 26], { dur: 0.7, lead: -0.12 })] },
    { at: 'where', tag: 'mom', P: [MW.x - 0.3, 3.0, MW.z - 1.5], L: [MW.x + 0.7, 1.2, MW.z + 2.8], drift: DD, ease: 'out', push: 0.2 }];
  shot(25, (tag, lt, T0) => { if (tag === 'mom') { look('mnight', MW); SET.momGlow(0.3 + 0.6 * clamp((T0 - W(25, 'where')) / 1.2)); SET.sleepIn('mom', M.MomBed, lt); warm(MW, 0); }
    else { look('mnight', v3(0, 8, -40)); erupt(T0); } });
  // S39 line 26a (82.00-83.61) "Dad gulped and gulped." Dad in the street ahead of the front, a low side angle of the gulps
  // S40 line 26b (83.61-85.60) "But it was too much lava for one dragon." a high wide: the river flowing past him toward the house
  const dadSt = lt => show(RD, DADST, PI, { t: lt, dip: 0.8, gulps: { rate: 1.4 }, wing: 0.6, glow: 0.5 });
  SUB[26] = [{ tag: 'gulps', P: [8.2, 2.2, -3.0], L: [0, 5, 2], drift: D0, ease: 'out', beats: [B.push('gulped#1', 0.85, 0.6)] },
    { at: 'but', tag: 'toomuch', P: [14, 24, 26], L: [0, 1, 6], drift: DF, ease: 'out', beats: [B.crane('dragon', 8, { dur: 0.8 })] }];
  shot(26, (tag, lt, T0) => { look('mnight', DADST); erupt(T0); dadSt(lt); });
  // S41 line 27a (85.60-87.37) "I was so scared, I sneezed." Daniel behind Dad in the street, scared, the lava glow on him; the sneeze
  // S42 line 27b (87.37-89.81) "And this time, it wasn't smoke. It was fire." CRASH 6 "fire": the fire cone toward the lens
  const TSN2 = W(27, 'sneezed') + 0.05, TFIRE = W(27, 'fire');
  SUB[27] = [{ tag: 'scared', P: A(DANST.clone().add(v3(-1.2, 1.7, -3.4))), L: A(DANST.clone().add(v3(0, 1.55, 0))), drift: D0, ease: 'out', beats: [B.push('sneezed', 0.8, 0.4)] },
    { at: 'and', tag: 'fire', P: A(DANST.clone().add(v3(-1.8, 1.6, -4.0))), L: A(DANST.clone().add(v3(0, 1.5, 0))), drift: D0, ease: 'out', beats: [B.crashIn('fire', 0.6, { lead: -0.08 })] }];
  shot(27, (tag, lt, T0) => { look('mnight', DANST); erupt(T0); dadSt(lt);
    S('dan', DANST, ryTo(DANST, DANST.clone().add(tag === 'fire' ? v3(-4, 0, -0.6) : v3(-1.6, 0, -4))), { t: lt, calm: true, face: 'fright' });   // the fire shot: turned 3/4 so the fire crosses the frame (the cone travels 4 u: toward the lens it passes behind it)
    if (tag === 'scared') { SET.sneeze('dan', T0 - TSN2); DR.sneeze(clamp(0.32 + (T0 - TSN2) / 1.6), { id: 'dan' }); }
    else { SET.sneeze('dan', T0 - TFIRE); DR.sneeze(clamp(0.36 + (T0 - TFIRE) / 1.1), { id: 'dan', fire: true, scale: 1.8 }); }
    warm(DANST, 2.4, v3(-1.5, 2.4, -2.5)); });
  // S43 line 28a (89.81-90.91) "My hands glowed." medium, both arms up, hands glowing (NOT a hand close-up), a low orbit
  // S44 line 28b (90.91-91.97) "And I grew wings." from behind: the wings sprouting (dissolve 0.15 mid-move)
  const TFK = k0 => T0 => k0[0] + (k0[1] - k0[0]) * clamp((T0 - k0[2]) / k0[3]);
  const trK = T0 => T0 < W(28, 'and') ? 0.18 + 0.24 * clamp((T0 - LS(28)) / 1.1) : 0.42 + 0.3 * clamp((T0 - W(28, 'and')) / 1.06);
  SUB[28] = [{ tag: 'hands', P: A(DANST.clone().add(v3(-2.2, 0.9, -3.4))), L: A(DANST.clone().add(v3(0, 1.6, 0))), drift: D0, ease: 'out', beats: [B.orbit(0, 25, { dur: 1.0 })] },
    { at: 'and', tag: 'wings', P: A(DANST.clone().add(v3(1.6, 1.6, 3.6))), L: A(DANST.clone().add(v3(0, 1.7, 0))), drift: D0, ease: 'out', dis: 0.15, beats: [B.orbit(0, -20, { dur: 1.0 })] }];
  shot(28, (tag, lt, T0) => { look('mnight', DANST); erupt(T0); dadSt(lt); DR.transform(trK(T0), { p: DANST, ry: ryTo(DANST, DANST.clone().add(v3(-1.6, 0, -4))), t: lt }); warm(DANST, 2.4, v3(-1.5, 2.4, -2.5)); });

  // ---------------------------------------------------------------- ACT 3 (lines 29-42)
  // S45 line 29 (91.97-96.27) "I was a dragon. Small, blue, with rings around my eyes like glasses." the flash -> the blue dragon;
  // CRASH 7 "dragon" (medium full), a pull back on "small", then a push to the head on "rings" (the glasses rings)
  const DRY = hd(DANST, DANST.clone().add(v3(-1.6, 0, -4)));
  SUB[29] = [{ tag: 'reveal', P: A(DANST.clone().add(v3(-1.2, 3.8, -9.5))), L: A(DANST.clone().add(v3(0, 4.4, 0))), drift: D0, ease: 'out', thump: 1.3,
    beats: [B.crashIn('dragon', 0.55, { lead: -0.08 }), B.pullOut('small', 1.6, 0, { dur: 0.6 }), B.push('rings', 0.7, 0.9, { lead: -0.1 })] }];
  shot(29, (tag, lt, T0) => { look('mnight', DANST); erupt(T0); dadSt(lt); const k = 0.78 + 0.22 * clamp((T0 - LS(29)) / 0.5);
    DR.transform(k, { p: DANST, ry: ryTo(DANST, DANST.clone().add(v3(-1.6, 0, -4))), t: lt, pose: { look: T0 > W(29, 'rings') ? [0, 0.1] : [0, 0.45], brows: 1 } }); warm(DANST, 2.4, v3(-1.5, 3, -3)); });
  // S46 line 30 (96.27-98.09) "Dad roared, "Swallow with me, son!"" a low angle on Dad's roar, both dragons in frame (scale); push on
  // "swallow" (not a crash)
  SUB[30] = [{ tag: 'roar', P: [9, 1.2, 15], L: [1.0, 6.5, 6], drift: D0, ease: 'out', beats: [B.push('swallow', 0.72, 0.6)] }];
  shot(30, (tag, lt, T0) => { look('mnight', DADST); erupt(T0); show(RD, DADST, hd(DADST, DANST) - 0.3, { t: lt, roar: sm(0, 0.4, lt), wing: 0.8 });
    show(BD, DANST, hd(DANST, DADST), { t: lt, wing: 0.5, brows: 1 }); warm(v3(3, 2, 10), 2.0); });
  // S47 line 31a (98.26-100.36) "So I dove at the lava and swallowed." the dive past the lens (from above)
  // S48 line 31b (100.36-101.59) "Gulp. Gulp. Gulp." Daniel at the front from the side, a small push on each "gulp"
  const DIVE0 = v3(4, 9, 16), DIVE1 = v3(-2.6, 0.6, 7.2), DGP = v3(-2.6, 0, 7.0);
  const diveK = T0 => clamp((T0 - W(31, 'dove') + 0.2) / 1.2);
  SUB[31] = [{ tag: 'dive', P: [6.5, 8.5, 20.5], L: [0, 3.5, 10], drift: D0, ease: 'out', beats: [B.whipTo('lava', [-2.6, 1.5, 7], { dur: 0.6, lead: -0.1 })] },
    { at: 'gulp', tag: 'gulp3', P: A(DGP.clone().add(v3(-6.6, 1.6, 1.4))), L: A(DGP.clone().add(v3(0, 1.8, -1))), drift: D0, ease: 'out',
      beats: [B.push('gulp#0', 0.9, 0.3), B.push('gulp#1', 0.9, 0.3), B.push('gulp#2', 0.9, 0.3)] }];
  const gulpPh = T0 => { const g = [W(31, 'gulp', 0), W(31, 'gulp', 1), W(31, 'gulp', 2)]; for (let j = 2; j >= 0; j--) if (T0 >= g[j] - 0.1) return clamp((T0 - g[j] + 0.1) / 0.38); return 0; };
  shot(31, (tag, lt, T0) => { look('mnight', DGP); erupt(T0); dadSt(lt);
    if (tag === 'dive') { const k = diveK(T0), p = DIVE0.clone().lerp(DIVE1, k); if (k < 1) show(BD, p, hd(DIVE0, DIVE1), { t: lt, fly: 1, dive: sm(0, 0.5, k), wing: 1, flap: lt * 5.5, brows: 1 });
      else show(BD, DGP, PI, { t: lt, dip: 0.7, wing: 0.4, brows: 1 }); }
    else show(BD, DGP, PI, { t: lt, dip: 0.7, gulp: gulpPh(T0), wing: 0.4, brows: 0.5 }); warm(DGP, 2.0, v3(4, 2.5, 1)); });
  // S49 line 32 (101.59-104.22) "It tasted like the spiciest soup in the world." Daniel's head close, spicy; a comic tiny wobble (drift)
  shot(32, (tag, lt, T0) => { look('mnight', DGP); erupt(T0); dadSt(lt); show(BD, DGP, 0.3, { t: lt, spicy: sm(0, 0.5, lt), smoke: 0.6, glow: 0.6, brows: 0 }); warm(DGP, 2.2, v3(1.5, 2.5, 3)); });
  show(BD, DGP, 0.3, { t: 0, spicy: 0.9, brows: 0 }); const BHD = BD.headPt().clone(); BD.g.visible = false;
  SUB[32] = [{ tag: 'spicy', P: A(BHD.clone().add(v3(1.3, 0.2, 3.4))), L: A(BHD.clone().add(v3(0, -0.3, 0))), drift: { v: 0.35, yaw: 0.6, pitch: 0.25, push: 0.2, mode: 'wander' }, ease: 'out',
    beats: [B.push('spiciest', 0.82, 0.6)] }];
  // S50 line 33a (104.22-105.28) "The lava stopped." low down the street at the front (it fills the bottom of the frame), the door beyond
  // S51 line 33b (105.28-107.18) "One step from our front door." the porch step and the front side by side, a steam wisp
  SUB[33] = [{ tag: 'stop', P: [1.6, 0.9, 16.5], L: [0, 1.2, 28.5], drift: DD, ease: 'out', beats: [B.push('stopped', 0.85, 0.8)] },
    { at: 'one', tag: 'step', P: [3.6, 1.3, 23.0], L: [-0.4, 0.5, 28.4], drift: D0, ease: 'out', beats: [B.push('door', 0.8, 0.8)] }];
  shot(33, (tag, lt, T0) => { look('mnight', M.LavaStop); erupt(T0); show(RD, v3(-3.0, 0, 8), PI - 0.2, { t: lt, wing: 0.3, glow: 0.4 }); show(BD, v3(3.0, 0, 11), PI + 0.3, { t: lt, wing: 0.3, brows: 0 }); warm(v3(0, 1, 25), 0); });
  // S52 line 34 (107.18-110.71) "The roar we all fear is Dad, gulping the lava so it never spills." the two dragons in the steaming street;
  // a slow crane up to the town wide with the mountain (the lava crusted)
  SUB[34] = [{ tag: 'calm', P: [6.5, 5, 24], L: [0, 4.5, 13], drift: DF, ease: 'inOut', beats: [{ at: 'dad', P: [10, 30, 36], dur: 2.4, ease: 'inOut' }, { at: 'dad', lookTo: [0, 20, -80], dur: 2.4, ease: 'inOut' }] }];
  shot(34, (tag, lt, T0) => { look('mnight', v3(0, 4, 13)); erupt(T0); if (SET.lavaCool) SET.lavaCool(clamp(0.4 + (T0 - LS(34)) / 6), T0);
    show(RD, v3(-2.5, 0, 14), 0.25, { t: lt, wing: 0.2, glow: 0.3 }); show(BD, v3(2.8, 0, 17), -0.2, { t: lt, wing: 0.2, brows: 0 }); warm(v3(0, 3, 15), 2.0); });
  // S53 line 35 (111.09-114.81) "Dad never tucked me in. Because every night, he was tucking in the whole town." the town from below its
  // lit windows looking up: Dad on the glowing rim, wings spread over the town like a blanket (a crane up on "tucking")
  const RIM2 = SET.onRim(0.1, 20);
  SUB[35] = [{ tag: 'blanket', P: A(RIM2.clone().add(v3(4, 15, -18))), L: A(RIM2.clone().add(v3(0, 4, 14))), drift: DF, ease: 'out', beats: [B.push('night', 0.85, 0.9), B.crane('tucking', -8, { dur: 1.0 })] }];
  shot(35, (tag, lt, T0) => { lift(1.2); look('mnight', v3(0, 30, -60)); show(RD, RIM2, 0, { t: lt, wing: sm(0, 2.5, lt), roar: 0.1 }); roarFlare(0.6, T0); E.CUR.fill = 1.6; });
  // S54 line 36a (115.48-117.88) "At sunrise, two dragons flew home." mdawn: a side tracking shot of the two flying over the town
  // S55 line 36b (117.88-119.08) "Mia rode on my back." a closer 3/4 of Mia on his back, the town below
  const FL = x => v3(x, 42, -3);
  const flight = (lt, T0) => { const x = -6 + 3.2 * (T0 - LS(36)); const p = FL(x); show(BD, p, PI / 2, { t: lt, fly: 1, wing: 1, flap: lt * 5.5, brows: 0 }); DR.rideMia(BD, 'mia', lt, { wave: true });
    show(RD, FL(x - 12).add(v3(0, 4, -9)), PI / 2, { t: lt, fly: 1, wing: 1, flap: lt * 4 + 1 }); return p; };
  show(BD, FL(3.4), PI / 2, { t: 0, fly: 1, wing: 1, flap: 0, brows: 0 }); const BKP = BD.back().p.clone(); BD.g.visible = false;
  SUB[36] = [{ tag: 'fly', P: [-6, 45, 14], L: [-8, 44, -5], drift: DF, ease: 'inOut', dis: 0.18, beats: [{ at: 0, move: [7.5, 0, 0], dur: 2.4, ease: 'inOut' }] },
    { at: 'mia', tag: 'ride', P: A(BKP.clone().add(v3(0.5, 1.2, 5.0))), L: A(BKP.clone().add(v3(0, 0.5, 0))), drift: D0, ease: 'out', beats: [{ at: 0, move: [3.8, 0, 0], dur: 1.2, ease: 'lin' }] }];
  shot(36, (tag, lt, T0) => { look('mdawn', FL(0)); flight(lt, T0); });
  // S56 line 37a (119.08-121.17) "Mom was on the porch. She just laughed." mdawn: Mom on the porch laughing (medium); Daniel + Dad
  // (human) walking up to her
  // S57 line 37b (121.17-122.41) ""There go your eyebrows."" Daniel's bare brows (a head push)
  // S58 line 37c (122.41-123.76) "She always knew." Mom's knowing smile to Dad (two-shot)
  const MP = v3(0.4, 0.36, 28.6), DP37 = v3(-0.9, 0, 25.6), DD37 = v3(-2.6, 0, 26.4);
  SUB[37] = [{ tag: 'porch', P: A(MP.clone().add(v3(1.6, 1.6, -4.4))), L: A(MP.clone().add(v3(0, 1.8, 0))), drift: D0, ease: 'out', beats: [B.push('laughed', 0.85, 0.6)] },
    { at: 'there', tag: 'eyebrows', P: A(DP37.clone().add(v3(0.55, 1.95, 1.5))), L: A(DP37.clone().add(v3(0, 1.85, 0))), drift: DD, ease: 'out', beats: [B.push('eyebrows', 0.8, 0.6)] },
    { at: 'she', tag: 'knew', P: A(MP.clone().add(v3(4.0, 1.9, -3.4))), L: A(MP.clone().lerp(DD37, 0.5).add(v3(0, 1.9, 0))), drift: D0, ease: 'out', beats: [B.orbit('knew', 10, { dur: 0.8 })] }];
  shot(37, (tag, lt, T0) => { look('mdawn', MP); SET.brows('dan', 'burnt');
    if (tag === 'porch') SET.laughing('mom', MP, ryTo(MP, DP37), lt, {}); else S('mom', MP, ryTo(MP, tag === 'knew' ? DD37 : DP37), { t: lt, face: 'smile', calm: true });
    S('dan', DP37, ryTo(DP37, MP), { t: lt, face: 'grin', calm: true }); S('dad', DD37, ryTo(DD37, MP), { t: lt + 2, face: tag === 'knew' ? 'smile' : 'happy', calm: true });
    warm(MP, 2.0, v3(1.5, 2.4, -3)); });
  // S59 line 38a (123.76-124.74) "At six a.m.," the clock 6:00 (insert), the curtains glowing
  // S60 line 38b (124.74-127.49) "Dad tucked me in. For the first time ever." the two-shot by the bed, a slow push
  SUB[38] = [{ tag: 'clock6', P: A(BR(-3.0, -3.0, 2.9)), L: A(CLK), drift: DD, ease: 'out', push: 0.2 },
    { at: 'dad', tag: 'tuck', P: A(BR(-1.2, 1.8, 2.6)), L: A(BR(-3.6, -3.2, 1.3)), drift: D0, ease: 'out', push: 0.25, beats: [B.push('first', 0.85, 1.0)] }];
  shot(38, (tag, lt, T0) => { look('mmorning', BD0.p); SET.bedClock.set('6:00'); SET.brows('dan', 'burnt');
    SET.tuckIn14('dad', 'dan', BD0, clamp((T0 - W(38, 'dad')) / 1.4), lt, { side: 1, face: 'smile' }); SET.sleepIn('mia', BM0, lt); warm(BD0.p, 1.6, v3(1.5, 2.4, 0)); });
  // S61 line 39 (127.49-129.01) "Now I work the night shift too." night: two dragon silhouettes side by side on the glowing rim; quick push
  const RA = SET.onRim(-0.08, 20), RB = SET.onRim(0.12, 20);
  SUB[39] = [{ tag: 'two', P: A(RA.clone().lerp(RB, 0.5).add(v3(6, 6, 46))), L: A(RA.clone().lerp(RB, 0.5).add(v3(0, 5, 0))), drift: DF, ease: 'out', beats: [B.push('night', 0.7, 0.7)] }];
  shot(39, (tag, lt, T0) => { lift(1.12); look('mnight', v3(0, 40, -120)); roarFlare(1, T0); E.CUR.fill = 1.6; show(RD, RA, 0.1, { t: lt, wing: 0.5, sil: 0.85 }); show(BD, RB, 0, { t: lt, wing: 0.5, sil: 0.85 }); });
  // S62 line 40 (129.01-130.54) "We bake the bread on the hot rocks." low along the hot rocks, the loaves, the dragons behind (dof on the bread)
  const HR = M.HotRocks, HRo = HR.clone().sub(M.Mtn).setY(0).normalize(), HRs = v3(HRo.z, 0, -HRo.x);
  SUB[40] = [{ tag: 'rocks', P: A(HR.clone().addScaledVector(HRo, 8).addScaledVector(HRs, 3).add(v3(0, 4.5, 0))), L: A(HR.clone().addScaledVector(HRo, -3).add(v3(0, 3.5, 0))), drift: D0, ease: 'out', dof: true, beats: [B.crane('rocks', 8, { dur: 0.8 })] }];
  shot(40, (tag, lt) => { lift(1.25); look('mpath', HR); E.CUR.fill = 1.6; const b = HR.clone().addScaledVector(HRo, -4);
    show(RD, onG(b.x - 6, b.z - 3), hd(v3(b.x - 6, 0, b.z - 3), HR), { t: lt, wing: 0.2 }); show(BD, onG(b.x + 2.5, b.z - 1.5), hd(v3(b.x + 2.5, 0, b.z - 1.5), HR), { t: lt, wing: 0.2, brows: 0, clawR: { reach: 0.6, up: 1, close: 0.2 } });
    warm(HR, 5.0, v3(1, 3, 3)); });
  // S63 line 41 (130.54-132.36) "And every morning, Mia gets warm bread." the kitchen in the morning: Mia takes a steaming loaf (medium two-shot)
  // S64 line 42 (132.74-134.50 + tail) "Mine's a little burnt." CRASH 8 "burnt": Daniel's face with the burnt loaf; hold for the tail
  const KM = v3(331.4, 0, 3.0), KDn = v3(329.6, 0, 3.4);
  SUB[41] = [{ tag: 'bread', P: A(KM.clone().lerp(KDn, 0.6).add(v3(0.1, 1.6, 3.9))), L: A(KM.clone().lerp(KDn, 0.6).add(v3(0, 1.35, 0))), drift: D0, ease: 'out', beats: [B.push('warm', 0.85, 0.7)] }];
  SUB[42] = [{ tag: 'burnt', P: A(KDn.clone().add(v3(0.5, 1.7, 2.8))), L: A(KDn.clone().add(v3(0, 1.65, 0))), drift: D0, ease: 'out', beats: [B.crashIn('burnt', 0.5, { lead: -0.08 })] }];
  const kitchen = (lt, T0, i) => { look('mmorning', KM); SET.brows('dan', 'burnt');
    SET.eatBread('mia', KM, ryTo(KM, v3(330.5, 0, 7)) - 0.35, lt, { steam: 1, ph: 0.6 });
    SET.eatBread('dan', KDn, ryTo(KDn, v3(330.5, 0, 7)) + 0.35, lt, { burnt: true, brows: 'burnt', k: i === 42 ? 1 : 0 }); warm(KM.clone().lerp(KDn, 0.5), 1.8, v3(0, 2.5, 3)); };
  shot(41, (tag, lt, T0) => kitchen(lt, T0, 41));
  shot(42, (tag, lt, T0) => kitchen(lt, T0, 42));
}
