// s14 "Never Climb the Mountain" - ACT 1: engine lines 0-14 (S01-S28 of docs/shotlist.md v2, the redo): the roaring mountain over
// a living town, TURN BACK, the dragon's silhouette on top, the kid fifty years ago and the old lava river, the burned half + the
// melted swing set, Daniel and Dad the baker at the bakery, 11:59 + "Night, peanut", the roar in the window, the hot bread at
// sunrise, the burned-off eyebrows, the hot hands + Mia's feet, never tucked in, OVEN BROKEN, where does the bread come from, the
// smoke sneeze, Mia's empty bed, the tiny footprints past TURN BACK, Mia on the path.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 14], shots: { i: fn }, sub: { i: [sub-shots] } })
//
// Rules from docs/shotlist.md sec. 1: hard cuts only (no dissolves), crash-in here only on L1 "dragon"; the eyes of the line's
// subject in the top 30-45 % of the frame (the captions sit at 66 %); named faces 15-35 % of the frame height; Dad 3/4 or
// profile, never straight front; human Daniel never in profile with his head down (the glasses); crowds in every exterior
// (town14v modes + the TOWN extras t1-t6, this act forces 'panic' at L2 'old' and 'evening' at L3-L4).
// Per-frame state this act owns on its lines (everything a pure function of t): the per-shot exposure lift (set on the renderer
// right after look(): nothing in LOOKS is mutated), SET.footprints.visible (line 14), SET.miaBedEmpty (line 13), the flashback's
// unburned house stand-ins (line 2, homed hidden), Footprints2 + the hair clip (line 14, homed hidden).
import { home } from './sets.js';
export default function act1(E) {
  const { B, v3, PI, SET, S, CH, look, clamp } = E;
  const A0 = 0, A1 = 14;
  const M = SET.MAP, TM = E.TIMING.timing, DR = SET.dragons, RD = DR.dad, T3 = E.THREE;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act1: no word ${w} in line ${i}`); };
  const LS = i => TM[i].start;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  // drift presets (shotlist 1.1): D0 near L, DF far L (up to ~60 u), DD slow inserts and faces
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' }, DS = { v: 0.05, yaw: 0.3, pitch: 0.1, push: 0, mode: 'wander' };
  const A = v => v.toArray ? v.toArray().map(x => +x.toFixed(2)) : v;
  const ryTo = (p, q) => Math.atan2(-(q.x - p.x), -(q.z - p.z));          // R6: ry that makes a character at p face q
  const fw = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));                    // R6: the facing of ry
  const warm = (p, k = 2.5, off = v3(1.5, 2.5, 2.5)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const show = (d, p, ry, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(o); return d; };
  const PA = u => SET.path.at(u);
  const BR = (x, z, y) => SET.bedroomToWorld(x, z, y);                      // bedroom-local -> world (local x -> world -z, z -> +x)
  const MT = v3(0, 140, -236);                                              // the summit glow
  const town = (mode, clear) => { E.CUR.townMode = mode; if (clear) E.CUR.townClear = clear; };
  // the flashback grade (L2 here, L24 in act2): mnight desaturated + warm. Added once if sets.js has not got it yet.
  const lavaFlash = () => E.LOOKS.mflashLava || (E.LOOKS.mflashLava = { ...E.LOOKS.mflash, sat: 0.95, exp: E.LOOKS.mflash.exp * 1.12 });
  if (!E.LOOKS.mflash) E.LOOKS.mflash = { ...E.LOOKS.mnight, sat: 0.55, con: 1.02, bri: 1.08, exp: 1.62, fog: [0x2a2a38, 70, 380] };
  // the look + the per-shot exposure lift: the look's exp x k for THIS frame only
  const lk = (name, focus, k = 1) => { look(name, focus); E.renderer.toneMappingExposure = E.curLook.exp * k; };
  // the midnight roar: the crater glow flares (reset() puts the light / halo / sky glow back every frame) + the plume pulse
  const L0 = SET.craterLight ? SET.craterLight.intensity : 0;
  const roarFlare = (k, t) => { if (k <= 0) return; if (SET.craterLight) SET.craterLight.intensity = L0 * (1 + 1.6 * k);
    if (SET.craterHalo) SET.craterHalo.scale.set(95 * (1 + 0.45 * k), 60 * (1 + 0.45 * k), 1); if (SET.skyGlow) SET.skyGlow.scale.set(520 * (1 + 0.3 * k), 330 * (1 + 0.3 * k), 1);
    if (SET.plume) SET.plume(t, 1 + 0.8 * k); };
  const pulse = (T0, tw, a = 0.15, b = 1.6) => sm(tw - a, tw + 0.1, T0) * (1 - sm(tw + 0.6, tw + b, T0));
  // the arms of a standing extra / cast member hang (no 45-degree rest pose): a small sway
  const armsDown = (id, lt, k = 0.06) => { SET.aim(id, 'ArmL', k * Math.sin(lt * 1.3), 0, -0.05); SET.aim(id, 'ArmR', k * Math.sin(lt * 1.3 + 1), 0, 0.05); };
  const freeArm = (id, lt, k = 0.08) => SET.aim(id, 'ArmL', k * Math.sin(lt * 1.3), 0, -0.06);
  // ================================================================================================ POINTS
  const DST = v3(1.0, 0, 16.5);                 // Daniel in the street (the hook)
  const TB = M.TurnBack;
  const BD0 = M.BedDan, BM0 = M.BedMia;
  const shots = {}, sub = {};
  const shot = (i, fn) => { shots[i] = (u, lt) => { E.CUR.fill = 0.7; if (SET.footprints) SET.footprints.visible = i >= 13;
    if (SET.miaBedEmpty) SET.miaBedEmpty(i === 13); fn(E.CUR.tag, lt, E.CUR.T, u); }; };

  // ------------------------------------------------------------------------------------------------ L0: S01-S03
  // S01 hook: a 3/4 front medium on Daniel, the volcano over his head (eyes at ~38 % from the top: the caption on his chest),
  //   an eased push that stops 1.8+ u from his face; crane up to the summit glow on "mountain"
  // S02 roar (cut on "roars"): a low wide from the kerb on the evening crowd; they flinch and turn to the mountain; lookTo the summit
  // S03 sign (on "and"): the TURN BACK sign by the path foot, a parent pulling a kid back from it; crane up the path on "climb"
  const P01 = DST.clone().add(v3(0.55, 1.85, 3.3)), L01 = DST.clone().add(v3(-0.75, 0.35, -6));
  const T1P = [[v3(-2.2, 0, 11.0), [-1.2, 0, 10.2]], [v3(-1.2, 0, 10.2), [-2.2, 0, 11.0]], [v3(3.6, 0, 11.0), [2.7, 0, 11.8]], [v3(2.7, 0, 11.8), [3.6, 0, 11.0]]];
  sub[0] = [{ tag: 'hook', P: A(P01), L: A(L01), drift: DS, ease: 'out', push: 0.12, beats: [B.crane('mountain', 5, { dur: 0.8, lead: -0.1 })] },
    // (review: the old low lens cut both extras at the frame edges, heads off) from behind Daniel's right shoulder: Daniel turning
    // to the mountain at the left, the four townsfolk flinching beyond him, all heads in; tilt up to the flaring summit
    { at: 'roars', tag: 'roar', P: [2.6, 1.5, 19.9], L: [0.4, 2.3, 9.0], drift: DS, ease: 'out',
      beats: [{ at: 0.5, tilt: 16, dur: 0.5, ease: 'inOut' }] },
    { at: 'and', tag: 'sign', P: [3.6, 1.5, -53.5], L: [8.0, 1.7, -59.8], drift: D0, ease: 'out', beats: [B.crane('climb', 9, { dur: 0.8 })] }];
  shot(0, (tag, lt, T0) => { const TR = W(0, 'roars'), fl = T0 > TR - 0.1 && T0 < TR + 1.5;
    lk('mnight', tag === 'sign' ? TB : DST, tag === 'hook' ? 1.3 : 1.25); roarFlare(pulse(T0, TR), T0); town('evening');
    if (tag !== 'sign') {
      // Daniel: to the lens, worried; on "roars" scared, then a look over his shoulder at the mountain
      const back = sm(TR + 0.1, TR + 0.6, T0);
      S('dan', DST, ryTo(DST, P01) + 0.15, { t: lt, face: T0 > TR - 0.1 ? 'scared' : 'worried', calm: true, lookAt: back > 0.5 ? MT : 'cam', scared: fl ? 0.5 : 0 });
      if (!fl) armsDown('dan', lt);
      // the TOWN extras t1-t4 behind him (2-6 u), in pairs, looking up at the mountain; they flinch on the roar
      T1P.forEach(([p, q], k) => { const id = 't' + (k + 1); S(id, p, ryTo(p, v3(q[0], 0, q[2])), { t: lt + k * 1.7, calm: true, face: fl ? 'fright' : 'normal', lookAt: MT, scared: fl ? 1 : 0, talk: 0 });
        if (!fl) armsDown(id, lt + k); });
      warm(DST, 3.0, v3(0.9, 2.2, 3.0));
    } else {
      // the parent (t1) pulls the kid (t4) back from the sign: the kid leans toward it, the parent's hand on the kid's shoulder
      const kp = v3(9.6, 0, -59.0), pp = v3(10.4, 0, -58.0);
      S('t4', kp, ryTo(kp, TB), { t: lt, calm: true, face: 'happy', lookAt: TB });
      S('t1', pp, ryTo(pp, kp), { t: lt, calm: true, face: 'worried', lookAt: CH.t4.g.position.clone().add(v3(0, 1.4, 0)) });
      CH.t4.g.updateMatrixWorld(true); SET.reach2('t1', 'ArmR', CH.t4.P.Torso.localToWorld(v3(0.6, 0.7, 0))); freeArm('t1', lt);
      SET.aim('t4', 'ArmR', 1.1, 0, 0.1); SET.aim('t4', 'ArmL', 0.05, 0, -0.06);   // the kid reaching for the sign
      warm(TB, 2.2, v3(-2.5, 2.6, 4)); } });

  // ------------------------------------------------------------------------------------------------ L1: S04
  // "Because a dragon lives on top." From the slope below the rim: a SILHOUETTE (sil 0.8, no flour, no face detail), the two lit
  // eyes, one wing unfolding against the red glow on "lives"; CRASH 2 on "dragon"
  const SIL = SET.onRim(0, 20), HSIL = SIL.clone().add(v3(0.15, 12.4, 2.0));
  sub[1] = [{ tag: 'sil', P: A(SIL.clone().add(v3(4, 4.5, 25))), L: A(HSIL), drift: DF, ease: 'out', beats: [B.crashIn('dragon', 0.55, { lead: -0.08 })] }];
  shot(1, (tag, lt, T0) => { lk('mnight', SIL, 1.45); roarFlare(0.8, T0); if (SET.plume) SET.plume(T0, 0.22); E.CUR.fill = 1.0;
    show(RD, SIL, 0.25, { t: lt, roar: 0, jaw: 0.05, wing: 0.2 + 0.7 * sm(W(1, 'lives') - 0.05, W(1, 'lives') + 0.6, T0), sil: 0.8, flour: 0, smoke: 0.3 });
    warm(SIL.clone().add(v3(0, 6, 0)), 4, v3(2, 3, 8)); });

  // ------------------------------------------------------------------------------------------------ L2: S05-S06
  // S05 kid: FLASHBACK (mflash): the kid t6 climbing the path, 3/4 front from up the path, low, nervous; pull-out on "climbed"
  // S06 old (on "and", a HARD cut): low over the east roofs up the old river; the front pours into the west half, whose houses are
  //   standing (unburned stand-ins) until the front reaches them; the town runs (panic) in the street; push on "half"
  const K2 = PA(0.128), F2 = PA(0.138).sub(PA(0.118)).setY(0).normalize(), S2 = v3(-F2.z, 0, F2.x);
  sub[2] = [{ tag: 'kid', P: A(K2.clone().addScaledVector(F2, 3.0).addScaledVector(S2, 0.7).add(v3(0, 1.5, 0))), L: A(K2.clone().add(v3(0, 1.3, 0))), trk: ['t6', [0, 1.45, 0], 0.8],
      drift: DS, ease: 'out', beats: [B.pullOut('climbed', 1.45, 8, { dur: 0.8 })] },
    { at: 'and', tag: 'old', P: [12, 24, 16], L: [-24, 0, -34], drift: DF, ease: 'inOut', beats: [B.push('half', 0.85, 0.9)] }];
  // the stand-ins: a copy of the living east-side house at the same z, turned to face the street from the west side
  const STAND = (SET.townHouses || []).filter(h => h.charred && h.o2).map(h => { const src = (SET.townHouses || []).find(e => !e.charred && !e.burned && Math.abs(e.z - h.z) < 0.5 && e.o.position.x > 0);
    if (!src) return null; const g = src.o.clone(true); g.position.set(-src.o.position.x, src.o.position.y, src.o.position.z); g.rotation.set(0, -src.o.rotation.y, 0); g.name = 'A1StandIn';
    g.visible = false; (src.o.parent || E.scene).add(g); home(g, false); home(h.o2, true); return { g, burned: h.o2, z: h.z }; }).filter(Boolean);   // (the burned house is homed VISIBLE: reset() shows it again every frame)
  shot(2, (tag, lt, T0) => {
    if (tag === 'kid') { lk('mflash', K2); town('none');
      SET.hike('t6', PA(0.118), PA(0.142), clamp(0.15 + lt * 0.22), lt, { face: 'worried', speed: 3.2 }); warm(K2, 3.0, F2.clone().multiplyScalar(2.5).addScaledVector(S2, 1.2).add(v3(0, 2.2, 0))); }
    else { lavaFlash(); lk('mflashLava', v3(-14, 3, -16)); town('panic');
      const fr = clamp(0.6 + (T0 - W(2, 'and')) / 3.6); SET.oldRiver.set(fr);
      // the front's reach (world z): each west house is a living house until the front comes within ~4 u of it
      const fz = SET.oldRoute.getPointAt(fr).z;
      for (const s of STAND) { const hit = fz > s.z - 4; s.g.visible = !hit; s.burned.visible = hit; } } });

  // ------------------------------------------------------------------------------------------------ L3: S07-S09
  // S07 walk: a lateral track on Daniel walking past the burned row (sad), the lens on the living side, a lantern beside him
  // S08 houses (on "burned"): a low dolly past a charred porch in the close foreground, the row beyond
  // S09 swing (on "a"): a medium close on the melted swing (sagging bar, fused chains); push on "swing"; whip to the 1976 plaque on "set"
  // (review: the old lateral lens had him in profile / from behind and he walked out of the left edge) he walks TOWARD the lens,
  // 3/4 front, the charred row over his shoulder; the lens backs off with him
  const WA = v3(-3.6, 0, -12.6), WB = v3(-3.4, 0, -9.4);
  sub[3] = [{ tag: 'walk', P: [-2.0, 1.7, -7.6], L: [-3.6, 1.45, -11.5], trk: ['dan', [0, 1.45, 0], 0.85], drift: DS, ease: 'inOut', beats: [{ at: 0, move: [0, 0, 1.3], dur: 1.6, ease: 'inOut' }] },
    { at: 'burned', tag: 'houses', P: [-5.0, 2.0, -19.6], L: [-13.6, 2.2, -26.2], drift: DS, ease: 'out', beats: [{ at: 0, move: [0, 0.05, -0.9], dur: 0.9, ease: 'inOut' }] },
    { at: 'a', tag: 'swing', P: [-10.4, 1.35, -9.5], L: [-13.0, 1.45, -13.4], drift: DS, ease: 'out',
      beats: [{ at: 'swing', move: [-0.35, -0.05, -0.55], dur: 0.5, ease: 'inOut' }] },
    // (review: the old whip landed on the BACK of the plaque pillar) the plaque from its face side (+X), a slow push
    { at: 'set', tag: 'plaque', P: A(M.Plaque.clone().add(v3(1.55, 0.42, 0.3))), L: A(M.Plaque.clone().add(v3(0, 0.02, 0))), drift: DS, ease: 'out', push: 0.12 }];
  shot(3, (tag, lt, T0) => { lk('mnight', v3(-8, 1.5, -12), tag === 'walk' ? 1.25 : tag === 'houses' ? 1.85 : 1.45); town('evening', [[-4.5, -10, 3.5]]); E.CUR.fill = 1.4;
    if (tag === 'walk') { E.walk('dan', WA, WB, clamp(lt / 1.75), lt, { speed: 1.6, sad: 0.4, face: 'sad', calm: true }); SET.lantern(v3(-5.0, 0, -9.0), 0, 1);
      warm(CH.dan.g.position.clone(), 3.4, v3(2.2, 2.4, 1.4)); }
    else if (tag === 'plaque') warm(M.Plaque.clone().setY(0), 3.0, v3(1.6, 1.4, 0.4));
    else warm(tag === 'houses' ? v3(-10, 0, -23) : v3(-11, 0, -12), 10, v3(3, 4, 2)); });

  // ------------------------------------------------------------------------------------------------ L4: S10-S11
  // S10 me: Daniel by the bread stall, a 3/4 front medium, a cheerful look to the lens, his hand to his chest on "daniel"
  // S11 dad (on "my"): Dad in the lit bakery doorway in his apron with the bread basket, 3/4; on "night" he turns his head to the
  //   mountain (3/4 profile); push on "night"
  const DP4 = v3(4.3, 0, 19.4), P10 = v3(1.4, 1.75, 20.0), DD4 = v3(10.0, 0, 14.75);
  const P11 = DD4.clone().add(v3(-3.0, 1.75, 2.6)), L11 = DD4.clone().add(v3(0.15, 1.85, 0));
  sub[4] = [{ tag: 'me', P: A(P10), L: A(DP4.clone().add(v3(0, 1.3, 0))), drift: DS, ease: 'out', push: 0.15 },
    { at: 'my', tag: 'dad', P: A(P11), L: A(L11), drift: DS, ease: 'out', beats: [B.push('night', 0.8, 0.7)] }];
  shot(4, (tag, lt, T0) => { lk('mnight', tag === 'me' ? DP4 : DD4, 1.2); town('evening', [[DP4.x, DP4.z, 1.4]]);
    // t5 / t6 in the bread queue at the stall
    for (const [id, p, q] of [['t5', v3(5.9, 0, 22.4), v3(7.6, 0, 22.0)], ['t6', v3(5.7, 0, 23.5), v3(7.6, 0, 22.4)]]) { S(id, p, ryTo(p, q), { t: lt + 2, calm: true, face: 'happy' }); armsDown(id, lt); }
    if (tag === 'me') { const kD = sm(W(4, 'daniel') - 0.1, W(4, 'daniel') + 0.25, T0);
      S('dan', DP4, ryTo(DP4, P10) + 0.1, { t: lt, face: 'happy', calm: true, lookAt: 'cam' });
      armsDown('dan', lt); if (kD > 0) SET.aim('dan', 'ArmR', 0.75 * kD, 0, -0.55 * kD);   // his hand to his chest ("I'm Daniel")
      warm(DP4, 3.0, v3(1.0, 2.4, 2.6)); }
    else { const kN = sm(W(4, 'night') - 0.1, W(4, 'night') + 0.4, T0);
      S('dad', DD4, ryTo(DD4, P11) - 0.55, { t: lt + 3, face: 'happy', calm: true, hold: 1, lookAt: kN > 0.5 ? DD4.clone().add(v3(-3.2, 3.4, -1.2)) : 'cam' }); freeArm('dad', lt);   // (review: MT turned him to the back of his head) a glance up the street, profile
      SET.holdBasket('dad', { arm: 'ArmR', steam: 1, t: lt });
      warm(DD4, 3.2, v3(-1.6, 2.6, 2.0)); } });

  // ------------------------------------------------------------------------------------------------ L5: S12-S14
  // S12 clock: the bedroom clock at 11:59 (lens 0.25 higher: no lamp top), slow push
  // S13 kiss (on "he"): a 3/4 side angle from the window side of Mia's bed at pillow height + a little: Mia's face up on the pillow,
  //   Dad leaning in from the far side (between the beds), his face 3/4; push on "peanut" to a close two-shot
  // S14 leaves (on "and"): from the window corner (review: the old lens on Daniel's pillow cut his face at the bottom edge):
  //   Dad walks away past Daniel's bed and out of the door
  const CLK = M.Clock;
  sub[5] = [{ tag: 'clock', P: A(BR(-6.1, -4.6, 3.05)), L: A(CLK.clone().add(v3(0, 0.22, 0))), drift: DD, ease: 'out', push: 0.15 },
    { at: 'he', tag: 'kiss', P: A(BR(-10.4, -3.9, 1.8)), L: A(BR(-8.75, -5.05, 1.4)), drift: DS, ease: 'out', beats: [B.push('peanut', 0.72, 0.6)] },
    { at: 'and', tag: 'leaves', P: A(BR(-10.0, -0.6, 2.4)), L: [0, 0, 0], trk: ['dad', [0, 1.9, 0], 1], drift: DS, ease: 'out' }];
  const DW_B = BR(-0.6, 0.6, 0);
  shot(5, (tag, lt, T0) => { lk('mhome', BM0.p); SET.bedClock.set('11:59');
    // (review: he stayed bent face-down on her forehead through "Night, peanut": the frame was his crown) the kiss lands on
    // "kisses", he lifts his head to 0.45 on "Night," (both faces read: he smiles down at her), stands on "and"
    const TN = W(5, 'night', 1);
    const kk = T0 < W(5, 'kisses') ? sm(LS(5) + 1.2, W(5, 'kisses') + 0.4, T0) : T0 < TN - 0.15 ? 1 : T0 < W(5, 'and', 0) - 0.2 ? 1 - 0.55 * sm(TN - 0.15, TN + 0.3, T0) : 0.45 * (1 - sm(W(5, 'and') - 0.2, W(5, 'and') + 0.1, T0));
    if (tag !== 'leaves') SET.kissGoodnight('dad', 'mia', BM0, tag === 'clock' ? 0 : kk, lt, { side: 1, kf: T0 > TN - 0.1 ? 'happy' : undefined }); 
    else { SET.kissGoodnight('dad', 'mia', BM0, 0, lt, { side: 1 }); const DW_A = CH.dad.g.position.clone().setY(DW_B.y);
      E.walk('dad', DW_A, DW_B, clamp((T0 - W(5, 'and') + 0.1) / 1.4), lt, { speed: 3.4, face: 'happy', calm: true }); SET.sleepIn('mia', BM0, lt, { face: 'closed' }); }
    SET.lieIn14('dan', BD0, lt, { face: 'normal', headY: -0.3 });
    warm(BR(-7.5, -3, 2.2), 2.6, v3(0, 0.6, 0)); });

  // ------------------------------------------------------------------------------------------------ L6: S15-S16
  // S15 window: Daniel at the bedroom window, 3/4 front from the window side (his face lit by the summit flash, the peak in the
  //   panes behind him); push on "roar" + the bedroomGlow pulse
  // S16 bread (on "at"): the sunrise kitchen (kitchenSunK 1.5): Dad in at the back door with the steaming basket, 3/4; an orbit on
  //   "bread"; lens at chest height (the ceiling under 12 %)
  const WIN = M.BedroomWindow, DWIN = BR(-9.6, 0.6, 0);
  // (review: the window was never in frame, so "the roar" had no picture) S15a face: his worried face 3/4 from the window side;
  // S15b ots (on "the"): over his shoulder out of the window, the mountain in the panes flares on "roar"
  sub[6] = [{ tag: 'window', P: A(BR(-10.5, -0.9, 1.8)), L: A(BR(-9.6, 0.6, 1.55)), drift: DS, ease: 'out', push: 0.12 },
    { at: 'the', tag: 'ots', P: A(BR(-7.0, -0.15, 2.05)), L: A(BR(-11, -0.05, 2.3)), drift: 0.05, ease: 'out', beats: [B.push('roar', 0.9, 0.7, { lead: -0.05 })] },
    { at: 'at', tag: 'bread', P: [332.4, 2.2, 5.6], L: [335.6, 0.55, 2.6], drift: DS, ease: 'out', beats: [B.orbit('bread', -14, { dur: 0.8 })] }];
  shot(6, (tag, lt, T0) => {
    if (tag === 'window' || tag === 'ots') { lk('mhome', DWIN, 1.1); if (SET.bedroomGlow) SET.bedroomGlow(pulse(T0, W(6, 'roar'), 0.1, 1.4));
      const kR = sm(W(6, 'roar') - 0.1, W(6, 'roar') + 0.2, T0);
      S('dan', DWIN, ryTo(DWIN, WIN) + (tag === 'ots' ? 0.3 : 0.95), { t: lt, scared: tag === 'ots' ? 0.6 * kR : 0, face: tag === 'ots' ? 'fright' : 'worried_open', calm: true, lookAt: tag === 'ots' ? WIN.clone().add(v3(0, 1.2, 0)) : 'cam' }); armsDown('dan', lt);
      warm(DWIN, 2.4, v3(1.2, 2.2, 0.2)); }
    else { lk('mmorning', M.KitchenDoor); if (SET.kitchenSunK) SET.kitchenSunK(1.5);
      const a = v3(337.2, 0, 2.5), b = v3(334.6, 0, 2.8); E.walk('dad', a, b, clamp((T0 - W(6, 'at')) / 1.3), lt, { speed: 3.4, face: 'happy', calm: true, hold: 1 }); freeArm('dad', lt, 0.12);
      SET.holdBasket('dad', { arm: 'ArmR', steam: 1, t: lt }); warm(b, 1.8, v3(-1.5, 2.4, 2)); } });

  // ------------------------------------------------------------------------------------------------ L7: S17-S18
  // S17 brows: a 3/4 close-up of Dad (head ~28 %): the bald singed brow patches, the moustache; slow push, dof
  // S18 laugh (on "mia"): a medium two-shot, Mia laughing up at his brows, Dad grinning; push on "hilarious"
  const KDad = v3(332.2, 0, 2.2), KMia = v3(330.7, 0, 3.4);
  const HD7 = KDad.clone().add(v3(0, 2.2, 0)), P17 = HD7.clone().add(v3(-0.45, 0.22, 2.65));   // (final pass, director: L7 face filled the frame under the caption) head + shoulders
  const L14 = KMia.clone().lerp(KDad, 0.62).add(v3(0, 1.75, 0)), P14 = L14.clone().add(v3(0.1, 0.45, 3.7)), L14b = L14.clone().add(v3(0, -0.4, 0));
  sub[7] = [{ tag: 'brows', P: A(P17), L: A(HD7.clone().add(v3(0, -0.4, 0))), drift: DD, ease: 'out', push: 0.12, dof: true },
    { at: 'mia', tag: 'laugh', P: A(P14), L: A(L14b), drift: DS, ease: 'out', beats: [B.push('hilarious', 0.9, 0.6)] }];
  shot(7, (tag, lt) => { lk('mmorning', KDad); if (SET.kitchenSunK) SET.kitchenSunK(1.3);
    S('dad', KDad, ryTo(KDad, KMia.clone().add(v3(0, 0, 1.6))), { t: lt, face: 'happy', calm: true, hold: 1, lookAt: tag === 'brows' ? KMia.clone().add(v3(0, 1.3, 0)) : KMia.clone().add(v3(0, 1.2, 0)) });
    freeArm('dad', lt); SET.holdBasket('dad', { arm: 'ArmR', steam: 1, t: lt });
    SET.laughing('mia', KMia, ryTo(KMia, KDad.clone().lerp(P14, 0.5)), lt, { s: 0.6 });
    if (tag === 'laugh') { SET.aim('mia', 'ArmL', 0.7, 0, -0.35); CH.mia.P.Head.rotateX(0.3); }
    warm(tag === 'brows' ? HD7.clone().setY(0) : KMia, 2.4, v3(-1, 2.4, 2)); });

  // ------------------------------------------------------------------------------------------------ L8: S19-S20
  // S19 hands: a medium close on Dad's two upturned hands at chest height, his face at the top of the frame, the glow under the
  //   skin (capped), steam
  // S20 feet (on "mia"): a side medium: Mia on the chair, legs out, her soles on his hands; both faces read; a gentle orbit
  const SM8 = v3(333.5, 1.05, 2.8), RYM8 = -PI / 2, FM8 = v3(1, 0, 0);      // Mia's seat top, she faces +X
  const C8 = v3(334.6, 1.3, 2.8), DH8 = v3(334.2, 0, 3.0), RYD8 = ryTo(DH8, v3(331.5, 0, 6.5)) + 0.5;
  const SD8 = v3(-fw(RYD8).z, 0, fw(RYD8).x);
  // (review: the hands were the backs of two arm blocks from behind his shoulder) a close 3/4 FRONT, a little below the hands:
  // the two glowing hand ends + his face over them
  const HM8 = DH8.clone().addScaledVector(fw(RYD8), 0.5).add(v3(0, 1.85, 0));
  sub[8] = [{ tag: 'hands', P: A(HM8.clone().addScaledVector(fw(RYD8), 1.6).addScaledVector(SD8, -1.25).add(v3(0, 0.1, 0))), L: A(HM8.clone().add(v3(0, -0.18, 0))), drift: DD, ease: 'out', push: 0.12 },
    { at: 'mia', tag: 'feet', P: A(C8.clone().add(v3(-0.1, 1.25, 3.5))), L: A(C8.clone().add(v3(-0.3, -0.55, 0))), drift: { ...D0, v: 0.12 }, ease: 'inOut', beats: [B.orbit('feet', 10, { dur: 1.0 })] }];
  shot(8, (tag, lt) => { lk('mmorning', C8);
    if (tag === 'hands') {
      S('dad', DH8, RYD8, { t: lt, face: 'happy', calm: true, nostance: true, lookAt: DH8.clone().addScaledVector(fw(RYD8), 1.0).add(v3(0, 1.3, 0)) });
      SET.aim('dad', 'ArmL', 1.25, 0, 0.12); SET.aim('dad', 'ArmR', 1.25, 0, -0.12);   // both hands held out at chest height, together
      if (SET.glowHands) SET.glowHands('dad', 0.42, lt);
      warm(DH8, 1.6, v3(0.5, 2.6, 3.0)); return; }
    SET.chair(SM8, RYM8); SET.sitOn('mia', SM8, RYM8, lt + 0.6, { face: 'laugh', back: 0.08 });
    SET.aim('mia', 'ArmL', -0.15, 0, -0.32); SET.aim('mia', 'ArmR', -0.15, 0, 0.32); CH.mia.P.Head.rotateX(0.12);
    SET.aim('mia', 'LegL', 1.5, 0, -0.62); SET.aim('mia', 'LegR', 1.5, 0, 0.62);
    const sL = SET.legEnd('mia', 'LegL'), sR = SET.legEnd('mia', 'LegR'), sole = sL.clone().lerp(sR, 0.5);
    let D = sole.clone().addScaledVector(FM8, 1.0).setY(0);
    for (let n = 0; n < 3; n++) { S('dad', D, ryTo(D, SM8), { t: lt, face: 'happy', calm: true, nostance: true }); SET.bend('dad', 0.2);
      const { O, Lh } = SET.armSph('dad', 'ArmL'), dy = O.y - sole.y, hz = Math.sqrt(Math.max(0.05, Lh * Lh - dy * dy)) * 0.97;
      D.x += hz + 0.22 - (O.x - sole.x); }
    for (const [arm, sp] of [['ArmL', sR], ['ArmR', sL]]) SET.reach2('dad', arm, sp.clone().addScaledVector(FM8, 0.24).add(v3(0, -0.06, 0)));
    if (SET.glowHands) SET.glowHands('dad', 0.5, lt);
    warm(C8, 2.0, v3(0.5, 2.6, 3.0)); });

  // ------------------------------------------------------------------------------------------------ L9: S21
  // "But Dad's never tucked me in. Not once." Daniel alone in bed, his sad face 3/4 (head ~20 %, glasses on), push 0.35; on "not"
  // a whip to the door: Dad walks past it in the hall and does not stop
  sub[9] = [{ tag: 'alone', P: A(BR(-4.5, -3.6, 2.55)), L: A(BR(-3.6, -4.75, 1.3)), drift: DD, ease: 'out', push: 0.3,
    beats: [B.whipTo('not', A(BR(-0.3, 0.0, 2.0)), { dur: 0.5, lead: -0.12 })] }];
  shot(9, (tag, lt, T0) => { lk('mhome', BD0.p); SET.lieIn14('dan', BD0, lt, { face: 'sad', headY: 0.35 }); SET.sleepIn('mia', BM0, lt);
    // Dad passes the open door in the hall (bedroom-local x > 0 is beyond the door wall), not stopping
    const kP = clamp((T0 - W(9, 'not') + 0.05) / 1.1); if (kP > 0 && kP < 1) E.walk('dad', BR(0.9, -2.2, 0), BR(0.9, 2.4, 0), kP, lt, { speed: 3.4, face: 'normal', calm: true, hold: 1 });
    warm(BD0.p, 2.0, v3(1, 2.4, 0)); });

  // ------------------------------------------------------------------------------------------------ L10: S22
  // "And the sign on his bakery says: OVEN BROKEN." mday: Daniel 3/4 at the left, pointing at the board; push on "oven" (near L =
  // the board) until it fills about a third of the frame; t5 / t6 walk off from the stall with steaming loaves right under it
  // (review: Daniel was half out of the left edge) the lens aims between his head and the board; on "says" a cut to the board
  // itself (it fills ~1/3 of the frame), pushing in on "OVEN"
  const OS = M.OvenSign, DBK10 = v3(7.4, 0, 16.9), P17b = v3(6.0, 1.9, 19.6), L17b = OS.clone().lerp(DBK10.clone().add(v3(0, 1.55, 0)), 0.6);
  const PSG = OS.clone().add(P17b.clone().sub(OS).setY(0).normalize().multiplyScalar(2.3)).add(v3(0, -0.15, 0));
  sub[10] = [{ tag: 'bakery', P: A(P17b), L: A(L17b), drift: DS, ease: 'out', push: 0.1 },
    { at: 'says', tag: 'sign', P: A(PSG), L: A(OS.clone().add(v3(0, -0.05, 0))), drift: DS, ease: 'out', beats: [B.push('oven', 0.8, 0.6, { lead: -0.15 })] }];
  shot(10, (tag, lt) => { lk('mday', OS); town('day', [[DBK10.x, DBK10.z, 1.4], [9.0, 18.1, 1.6]]);
    S('dan', DBK10, ryTo(DBK10, P17b) - 0.55, { t: lt, face: 'worried', calm: true, lookAt: 'cam' });
    SET.reach2('dan', 'ArmR', OS.clone()); SET.aim('dan', 'ArmL', 0.05, 0, -0.05);
    // the irony: two townsfolk walk off from the bakery with hot loaves
    for (const [id, a, b, ph] of [['t5', v3(10.2, 0, 14.4), v3(8.0, 0, 9.5), 0.3], ['t6', v3(10.2, 0, 14.9), v3(8.6, 0, 9.0), 0.0]]) {
      E.walk(id, a, b, clamp(ph + lt / 4.2), lt, { speed: 2.8, face: 'happy', calm: true }); SET.holdBread(id, 'ArmR', { steam: 1, t: lt }); }
    warm(DBK10, 1.6, v3(-2.0, 2.4, 1.2)); });

  // ------------------------------------------------------------------------------------------------ L11: S23
  // "So where does the hot bread come from?" a 3/4 front medium: Daniel turns from the stall, puzzled, palms up ('confused');
  // on "bread" he turns to look up the street and the lens orbits 40 deg round behind his shoulder (OTS), the volcano over the
  // roofs; push on "from"; a villager with a loaf walks through
  const DBK2 = v3(5.2, 0, 20.0), P23 = DBK2.clone().add(v3(1.2, 1.6, 3.1));
  sub[11] = [{ tag: 'where', P: A(P23), L: A(DBK2.clone().add(v3(0, 1.6, 0))), drift: DS, ease: 'out',
    beats: [B.orbit('bread', -40, { dur: 0.6 }), B.push('from', 0.85, 0.4)] }];
  shot(11, (tag, lt, T0) => { lk('mday', DBK2); town('day', [[DBK2.x, DBK2.z, 1.4]]);
    const kB = sm(W(11, 'bread') - 0.1, W(11, 'bread') + 0.35, T0), ry0 = ryTo(DBK2, P23), ry1 = ryTo(DBK2, v3(0, 0, -60));
    S('dan', DBK2, ry0 + (ry1 - ry0) * kB, { t: lt, face: 'f_c_sus', calm: true, act: [[0, 'confused']], lookAt: kB > 0.5 ? MT : 'cam' });
    { const kP = sm(LS(11), LS(11) + 0.3, T0) * (1 - kB); if (kP > 0) { SET.aim('dan', 'ArmL', 0.7 * kP, 0, -0.2 * kP); SET.aim('dan', 'ArmR', 0.7 * kP, 0, 0.2 * kP); } }   // palms up: "where?"
    E.walk('t2', v3(2.2, 0, 23.8), v3(3.4, 0, 14.6), clamp(0.1 + lt / 3.5), lt, { speed: 2.8, face: 'happy', calm: true }); SET.holdBread('t2', 'ArmR', { steam: 1, t: lt });
    warm(DBK2, 1.6, v3(0.8, 2.4, 2.5)); });

  // ------------------------------------------------------------------------------------------------ L12: S24
  // "Also... lately, when I sneeze, a little smoke comes out." a 3/4 front close-up (head ~25 %) in the bedroom at night: the head
  // snap on "sneeze", the puff from the nose rolls up into the frame; on "smoke" he looks at his hand, puzzled; crane on "smoke"
  const DW2 = BR(-8.0, 1.6, 0), TSNZ = W(12, 'sneeze') + 0.1, RY12 = ryTo(DW2, BR(-5.4, 2.4, 0)), F12 = fw(RY12), S12 = v3(-F12.z, 0, F12.x);
  const H12 = DW2.clone().add(v3(0, 1.72, 0));
  sub[12] = [{ tag: 'sneeze', P: A(H12.clone().addScaledVector(F12, 1.25).addScaledVector(S12, 1.05).add(v3(0, 0.05, 0))), L: A(H12.clone().addScaledVector(F12, 0.45).addScaledVector(S12, 0.05).add(v3(0, -0.22, 0))),
    drift: DS, ease: 'out', beats: [B.crane('smoke', 6, { dur: 0.8 })] }];
  shot(12, (tag, lt, T0) => { lk('mhome', DW2); const kS = sm(W(12, 'smoke') - 0.1, W(12, 'smoke') + 0.4, T0);
    S('dan', DW2, RY12, { t: lt, face: kS > 0.5 ? 'f_c_sus' : 'normal', calm: true }); armsDown('dan', lt);
    SET.sneeze('dan', T0 - TSNZ); if (T0 - TSNZ > -0.32 && T0 - TSNZ < 0.4) CH.dan.setFace('closed');   // (the stock sneeze face carries a red forehead dot: C18)
    // he looks at his hand, held up in front of his chin (review: the old 0.25 head turn showed the back of his hair)
    if (kS > 0) { SET.aim('dan', 'ArmL', 1.6 * kS, 0, 0.45 * kS); CH.dan.P.Head.rotateX(-0.08 * kS); CH.dan.P.Head.rotateY(0.1 * kS); }
    DR.sneeze(clamp(0.32 + (T0 - TSNZ) / 2.3), { id: 'dan', scale: 1.6 }); warm(DW2, 2.4, v3(0.8, 2.2, 1.6)); });

  // ------------------------------------------------------------------------------------------------ L13: S25-S26
  // S25 situp: Daniel sits up in bed in fright, 3/4 front, his legs UNDER the duvet (sitUp below: the sit pose on the mattress, the
  //   duvet over the legs up to his waist)
  // S26 empty (on "mia's"): a reverse at mattress height + 0.6: Mia's bed, the pink duvet thrown back, no Mia; push on "empty"
  const SP13 = BD0.head.clone().lerp(BD0.p, 0.55).setY(BD0.p.y), FT13 = SP13.clone().add(BD0.p.clone().sub(BD0.head).setY(0));
  const sitUp = (id, bed, sp, lt, o) => { const f = bed.p.clone().sub(bed.head).setY(0).normalize();   // toward the foot
    SET.sitOn(id, sp, ryTo(sp, sp.clone().add(f)), lt, o);
    const foot = bed.p.clone().addScaledVector(f, (bed.len ?? 3.2) * 0.5 - 0.1).setY(bed.p.y + 0.01), len = foot.distanceTo(sp.clone().setY(foot.y)) + 0.25 * CH[id].sc / 0.31 * 0.31;
    SET.duvet14(foot, ryTo(foot, foot.clone().add(f)) + PI, len, 1, { w: 1.9, h: (1.0 * CH[id].sc + 0.12) / 0.3, pink: false }); };
  sub[13] = [{ tag: 'situp', P: A(SP13.clone().add(v3(2.1, 1.3, 1.25))), L: A(SP13.clone().add(v3(0.2, 1.1, 0))), drift: DS, ease: 'out', push: 0.15 },
    // (review: the old reverse framed Daniel's bed + the thrown-back duvet read as a second bed) from the foot of Mia's bed, the
    // M-I-A bunting over the headboard, the bare sheet, the duvet thrown back to the foot
    { at: "mia's", tag: 'empty', P: A(BR(-7.9, -0.4, 2.15)), L: A(BR(-8.8, -5.2, 1.35)), drift: DS, ease: 'out', beats: [B.push('empty', 0.82, 0.5)] }];
  shot(13, (tag, lt) => { lk('mhome', BD0.p);
    sitUp('dan', BD0, SP13, lt, { face: 'fright' });
    SET.aim('dan', 'ArmL', 0.65, 0, -0.18); SET.aim('dan', 'ArmR', 0.65, 0, 0.18);
    warm(tag === 'situp' ? SP13 : BM0.p, 2.2, v3(1.4, 2, 0)); });

  // ------------------------------------------------------------------------------------------------ L14: S27-S28
  // S27 prints: low along a line of small shoe prints (the nearest 1.2+ u from the lens), a dropped hair clip, the TURN BACK sign
  //   in the top third; crane on "turn"
  // S28 mia (on "she"): up the path, a medium from her downhill side; Mia climbs with her teddy under her arm, her head the way she
  //   walks, the summit glow above, the lit town far below; push on "bakes"
  const F22 = PA(0.14).sub(PA(0.12)).setY(0).normalize(), S22 = v3(-F22.z, 0, F22.x), M22 = PA(0.131);
  if (S22.z < 0) S22.negate();
  sub[14] = [{ tag: 'prints', P: [6.7, 1.5, -55.8], L: [7.75, -1.5, -61.5], drift: DS, ease: 'out', beats: [B.crane('turn', 9, { dur: 0.9 })] },
    { at: 'she', tag: 'mia', P: A(M22.clone().addScaledVector(S22, 1.3).addScaledVector(F22, 2.0).add(v3(0, 1.45, 0))), L: A(M22.clone().add(v3(0, 1.1, 0))),
      trk: ['mia', [0, 1.0, 0], 0.7], drift: DS, ease: 'out', beats: [B.push('bakes', 0.85, 0.8)] }];
  // the prints read: a darker, slightly larger copy on the same instance matrices (homed hidden: reset() hides it every frame)
  const FP2 = SET.footprints ? home((() => { const f = SET.footprints, m = f.material.clone(); m.opacity = 1; m.color.setHex(0xd2c4b2);
    const g = new T3.PlaneGeometry(0.21, 0.38); g.rotateX(-PI / 2); const d = new T3.InstancedMesh(g, m, f.count), mx = new T3.Matrix4();
    const pp = v3(), pq = new T3.Quaternion(), ps = v3();
    for (let k = 0; k < f.count; k++) { f.getMatrixAt(k, mx); mx.decompose(pp, pq, ps); pp.y = Math.max(pp.y, SET.mtnY(pp.x, pp.z)) + 0.1; ps.multiplyScalar(1.5); mx.compose(pp, pq, ps); d.setMatrixAt(k, mx); } d.count = f.count; d.frustumCulled = false; d.name = 'Footprints2'; d.visible = false;
    (f.parent || E.scene).add(d); return d; })(), false) : null;
  // Mia's dropped hair clip (a little pink bow) by the prints
  const CLIP = home((() => { const g = new T3.Group(), m = new T3.MeshStandardMaterial({ color: 0xff6fa8, roughness: 0.45, emissive: 0x5a1030, emissiveIntensity: 0.4 });
    for (const s of [-1, 1]) { const w = new T3.Mesh(new T3.ConeGeometry(0.07, 0.13, 10), m); w.rotation.z = s * PI / 2; w.position.x = s * 0.065; g.add(w); }
    const k = new T3.Mesh(new T3.SphereGeometry(0.035, 10, 8), m); g.add(k); g.name = 'A1HairClip'; g.visible = false; E.scene.add(g); return g; })(), false);
  shot(14, (tag, lt) => { lk('mnight', tag === 'prints' ? TB : PA(0.12), tag === 'prints' ? 1.3 : 1.25); town('sleep');
    if (FP2) FP2.visible = tag === 'prints';
    if (tag === 'prints') { const cp = v3(6.05, 0, -57.9); cp.y = SET.mtnY(cp.x, cp.z) + 0.05; CLIP.visible = true; CLIP.position.copy(cp); CLIP.rotation.set(-PI / 2, 0, 0.6); warm(TB, 2.0, v3(-2, 2.5, 3)); return; }
    const a = PA(0.12), b = PA(0.14), k = clamp(0.3 + lt * 0.08); const ch = E.walk('mia', a, b, k, lt, { speed: 3, amp: 0.38, face: 'worried', calm: true }); ch.g.position.y += 0.06;
    // the teddy under her far arm (the lens is on her downhill side), the near arm swinging
    SET.aim('mia', 'ArmR', 0.25, 0, 0.32); const td = SET.teddy('mia', 'ArmR'); if (td) td.rotation.x = 0.4;
    warm(PA(0.13), 2.4, v3(1.4, 2.4, 1.6)); });

  return { lines: [A0, A1], shots, sub };
}
