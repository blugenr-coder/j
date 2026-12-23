// s14 "Never Climb the Mountain" - ACT 3: lines 29-42 (shots S45-S64 of docs/shotlist.md): the blue dragon, "Swallow with me,
// son!", the dive and the gulps, the spicy soup, the lava stops one step from the door, the roar is Dad, the whole town tucked
// in, the sunrise flight with Mia on Daniel's back, Mom's laugh on the porch, the 6 a.m. tuck-in, the night shift, the bread on
// the hot rocks, Mia's warm bread, the burnt one.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [29, 42], shots: { i: fn }, sub: { i: [sub-shots] } })
//
// THE CUT (docs/shotlist.md S45-S64; sub-shot lists from web/test/sl14.js, staging fixed here where noted):
//   29  S45  the flash -> the blue dragon; CRASH 7 "dragon", pull-out "small", push "rings" (thump 1.3)
//   30  S46  Dad roars at Daniel-dragon in the street; push "swallow"
//   31  S47  the dive (whip "lava")          S48 @"gulp" three pushes on the gulps
//   32  S49  the spicy face close (comic wobble drift), push "spiciest"
//   33  S50  the lava front stopped (push "stopped")   S51 @"one" the porch step, push "door"
//   34  S52  the two dragons in the steaming street, crane up to the town + mountain from "dad"
//   35  S53  Dad on the rim, wings spreading over the town; push "night", crane "tucking"
//   36  S54  sunrise flight (dissolve 0.18)    S55 @"mia" Mia riding Daniel's back
//   37  S56  Mom laughing on the porch   S57 @"there" Daniel's burnt brows   S58 @"she" Mom to Dad (two-shot)
//   38  S59  the clock 6:00 (insert)     S60 @"dad" the tuck-in; push "first"
//   39  S61  the two silhouettes on the glowing rim; push "night"
//   40  S62  the bread on the hot rocks, the dragons behind; crane "rocks"
//   41  S63  the kitchen: Mia's warm loaf; push "warm"
//   42  S64  Daniel's burnt loaf; CRASH 8 "burnt"; hold for the tail
// Per-shot exposure lift(k): renderer.toneMappingExposure = look.exp * k for THIS frame only (look() puts the look's exp back on
// every frame, so nothing leaks into the other acts).
import { home } from './sets.js';

export default function act3(E) {
  const { B, v3, PI, SET, S, CH, look, clamp } = E;
  const A0 = 29, A1 = 42;
  const PROBE = !!(E.Q && E.Q.get('a3probe')); if (PROBE) window.A3E = E;   // scratch probes only (?a3probe=1): window.A3CAM = { P, L, fov } overrides the lens
  const M = SET.MAP, TM = E.TIMING.timing, DR = SET.dragons, { dad: RD, dan: BD } = DR;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; console.warn(`act3: no word ${w} in line ${i}`); return TM[i].start; };
  const LS = i => TM[i].start;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const A = v => v.toArray ? v.toArray().map(x => +x.toFixed(2)) : v;
  const ryTo = (p, q) => Math.atan2(-(q.x - p.x), -(q.z - p.z));          // R6: ry that makes a character at p face q
  const hd = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);                    // dragon heading (+Z forward) from p to q
  const warm = (p, k = 2.5, off = v3(1.5, 2.5, 2.5)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const show = (d, p, ry, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(o); return d; };
  const gy = (x, z) => E.gy ? E.gy(x, z) : SET.mtnY(x, z);
  const onG = (x, z, h = 0) => v3(x, gy(x, z) + h, z);
  const BR = (x, z, y) => SET.bedroomToWorld(x, z, y);
  const lift = (k = 1) => { if (E.curLook) E.renderer.toneMappingExposure = E.curLook.exp * k; };
  const L0 = SET.craterLight ? SET.craterLight.intensity : 0;
  const roarFlare = (k, t) => { if (k <= 0) return; if (SET.craterLight) SET.craterLight.intensity = L0 * (1 + 1.6 * k);
    if (SET.craterHalo) SET.craterHalo.scale.set(95 * (1 + 0.45 * k), 60 * (1 + 0.45 * k), 1); if (SET.skyGlow) SET.skyGlow.scale.set(520 * (1 + 0.3 * k), 330 * (1 + 0.3 * k), 1);
    if (SET.plume) SET.plume(t, 1 + 0.8 * k); };
  const erupt = T0 => SET.eruptAt(T0);
  // ---- points (docs/shotlist.md "Coordinates")
  const DADST = v3(0, 0, 4), DANST = v3(3.2, 0, 13);
  const BD0 = M.BedDan, BM0 = M.BedMia, CLK = M.Clock;
  const dadSt = (lt, wing = 0.6) => show(RD, DADST, PI, { t: lt, dip: 0.8, gulps: { rate: 1.4 }, wing, glow: 0.5 });

  const SH = {}, shots = {}, sub = {};
  const shot = (i, fn) => { SH[i] = fn; shots[i] = (u, lt) => { E.CUR.fill = 0.7;
    if (SET.footprints) SET.footprints.visible = false; if (SET.miaBedEmpty) SET.miaBedEmpty(false);
    fn(E.CUR.tag, lt, E.CUR.T, u);
    const dc = PROBE && window.A3CAM; if (dc) { E.camera.position.set(...dc.P); if (dc.up) E.camera.up.set(...dc.up); E.camera.lookAt(...dc.L); E.camera.up.set(0, 1, 0); E.camera.fov = dc.fov || 85; E.camera.updateProjectionMatrix(); E.CUR.camDone = true; } }; };

  // S45 line 29 "I was a dragon. Small, blue, with rings around my eyes like glasses."
  // HUNT (r1): the shotlist lens DANST+(-1.2,3.8,-9.5) sat INSIDE Dad (DADST, his tail runs to z 12.5) and the pull-out backed into
  // his wing. Daniel-dragon now faces a little further east (0.9,-4) and the lens stands in front of him to the east of Dad's
  // body; Dad's wings fold (0.2) under the flash so the lens and the pull-out stay clear of them.
  const TRY = ryTo(DANST, DANST.clone().add(v3(0.9, 0, -4)));
  sub[29] = [{ tag: 'reveal', P: A(DANST.clone().add(v3(2.1, 4.1, -9.3))), L: A(DANST.clone().add(v3(0, 4.65, 0))), drift: D0, ease: 'out', thump: 1.3,
    beats: [B.crashIn('dragon', 0.55, { lead: -0.08 }), B.pullOut('small', 1.6, 0, { dur: 0.6 }), B.push('rings', 0.84, 0.9, { lead: -0.1 })] }];
  shot(29, (tag, lt, T0) => { look('mnight', DANST); erupt(T0); dadSt(lt, 0.2); const k = 0.78 + 0.22 * clamp((T0 - LS(29)) / 0.5);
    DR.transform(k, { p: DANST, ry: TRY, t: lt, pose: { look: T0 > W(29, 'rings') ? [0, 0.1] : [0, 0.45], brows: 1 } }); warm(DANST, 2.4, v3(-1.5, 3, -3)); });

  // S46 line 30 "Dad roared, "Swallow with me, son!""
  // HUNT (r1): from (9,1.2,15) the lamp post at (5.2,14) stood in front of Daniel and his wing went through it. Now a low
  // lens from the west side of the street: Dad in profile roaring down at the small dragon; Daniel's wings half folded (0.2).
  sub[30] = [{ tag: 'roar', P: [-6, 1.4, 17.5], L: [2.4, 6.0, 8.6], drift: D0, ease: 'out', beats: [B.push('swallow', 0.72, 0.6)] }];
  shot(30, (tag, lt, T0) => { look('mnight', DADST); erupt(T0); show(RD, DADST, hd(DADST, DANST) - 0.3, { t: lt, roar: sm(0, 0.4, lt), wing: 0.8 });
    show(BD, DANST, hd(DANST, DADST), { t: lt, wing: 0.2, brows: 1 }); warm(v3(1, 2.5, 14), 2.4, v3(-3, 1.5, 2)); });

  // S47 / S48 line 31 "So I dove at the lava and swallowed. Gulp. Gulp. Gulp."
  // HUNT (r1): at DGP (-2.6,0,7) Daniel-dragon stood inside Dad's left wing (top view) and the lamp post (-5.2,6) blocked his
  // head in S48. He now gulps DOWNSTREAM of Dad, in the river between Dad and the house (2.4,0,17.2), facing upstream.
  // W1 (r4): the gulps were on the pavement BESIDE the river (he faced upstream on the bank, his snout over the kerb) and the
  // lens saw the back of his head. Now he lands IN the river by its east bank (DG31, x 1.6: Dad stands in it too) facing WEST, and
  // dips his snout into it; the gulp lens stands over the river, in front of him, so his face + the glowing bulge running
  // down his neck read on every "gulp". (DGP, line 32's spot, is unchanged.)
  const DIVE0 = v3(9.5, 10.5, 12.5), DG31 = v3(1.6, 0, 17.6), DIVE1 = v3(1.9, 0.6, 17.6), DGP = v3(2.4, 0, 17.2), G31RY = -PI / 2;
  const diveK = T0 => clamp((T0 - W(31, 'dove') + 0.2) / 1.2);
  sub[31] = [{ tag: 'dive', P: [-5.5, 6.5, 25], L: [5.0, 6.5, 12.5], drift: D0, ease: 'out', beats: [B.whipTo('lava', A(DG31.clone().add(v3(-1.6, 1.5, 0))), { dur: 0.6, lead: -0.1 })] },
    { at: 'gulp', tag: 'gulp3', P: A(DG31.clone().add(v3(-3.6, 1.7, 4.6))), L: A(DG31.clone().add(v3(-1.5, 1.3, 0))), drift: DD, ease: 'out',
      beats: [B.push('gulp#0', 0.9, 0.3), B.push('gulp#1', 0.9, 0.3), B.push('gulp#2', 0.9, 0.3)] }];
  const gulpPh = T0 => { const g = [W(31, 'gulp', 0), W(31, 'gulp', 1), W(31, 'gulp', 2)]; for (let j = 2; j >= 0; j--) if (T0 >= g[j] - 0.1) return clamp((T0 - g[j] + 0.1) / 0.38); return 0; };
  shot(31, (tag, lt, T0) => { look('mnight', DG31); erupt(T0); dadSt(lt);
    if (tag === 'dive') { const k = diveK(T0), p = DIVE0.clone().lerp(DIVE1, k); if (k < 1) show(BD, p, hd(DIVE0, DIVE1), { t: lt, fly: 1, dive: sm(0, 0.5, k), wing: 1, flap: lt * 5.5, brows: 1 });
      else show(BD, DG31, G31RY, { t: lt, dip: 0.8, wing: 0.4, brows: 1 }); }
    else { const g = gulpPh(T0), gl = Math.sin(PI * g); show(BD, DG31, G31RY, { t: lt, dip: 1, look: [0, 0.35 * (1 - gl)], gulp: g, glow: 0.3 + 0.6 * gl, wing: 0.4, brows: 0.5 }); }; warm(DG31, 2.4, v3(-4, 2.5, 2.5)); });

  // S49 line 32 "It tasted like the spiciest soup in the world."
  show(BD, DGP, 0.3, { t: 0, spicy: 0.9, brows: 0 }); const BHD = BD.headPt().clone(); BD.g.visible = false;
  sub[32] = [{ tag: 'spicy', P: A(BHD.clone().add(v3(1.3, 0.2, 3.4))), L: A(BHD.clone().add(v3(0, -0.3, 0))), drift: { v: 0.35, yaw: 0.6, pitch: 0.25, push: 0.2, mode: 'wander' }, ease: 'out',
    beats: [B.push('spiciest', 0.82, 0.6)] }];
  shot(32, (tag, lt, T0) => { look('mnight', DGP); erupt(T0); dadSt(lt); show(BD, DGP, 0.3, { t: lt, spicy: sm(0, 0.5, lt), smoke: 0.6, glow: 0.6, brows: 0 }); warm(DGP, 2.2, v3(1.5, 2.5, 3)); });

  // S50 / S51 line 33 "The lava stopped. One step from our front door."
  // W1 (r4): the low lenses were filled by the lobe (a lava blob, the step + door barely read, luma 124-140). Now higher, looking
  // DOWN over the stopped front to the step and the door: the crust closes over the front (lavaCool 0.1 -> 0.4, steam), and the
  // gap between the lobe's nose (z 27.4) and the step (z 28.56) reads from the 3/4 'step' lens.
  sub[33] = [{ tag: 'stop', P: [2.6, 3.4, 18.5], L: [0, 0.9, 27.6], drift: DD, ease: 'out', beats: [B.push('stopped', 0.85, 0.8)] },
    { at: 'one', tag: 'step', P: [4.6, 5.4, 24.8], L: [-0.2, 0.4, 28.1], drift: DD, ease: 'out', beats: [B.push('door', 0.85, 0.8)] }];
  shot(33, (tag, lt, T0) => { look('mnight', M.LavaStop); erupt(T0); show(RD, v3(-3.0, 0, 8), PI - 0.2, { t: lt, wing: 0.3, glow: 0.4 }); show(BD, v3(3.0, 0, 11), PI + 0.3, { t: lt, wing: 0.3, brows: 0 }); warm(v3(0, 1, 25), 0); if (SET.lavaCool) SET.lavaCool(clamp(0.1 + 0.3 * (T0 - LS(33)) / (LS(34) - LS(33))), T0); lift(0.85); });

  // S52 line 34 "The roar we all fear is Dad, gulping the lava so it never spills."
  sub[34] = [{ tag: 'calm', P: [6.5, 5, 24], L: [0, 4.5, 13], drift: DF, ease: 'inOut', beats: [{ at: 'dad', P: [10, 30, 36], dur: 2.4, ease: 'inOut' }, { at: 'dad', lookTo: [0, 20, -80], dur: 2.4, ease: 'inOut' }] }];
  shot(34, (tag, lt, T0) => { look('mnight', v3(0, 4, 13)); erupt(T0); if (SET.lavaCool) SET.lavaCool(clamp(0.4 + (T0 - LS(34)) / 6), T0);
    show(RD, v3(-3.6, 0, 13.5), 0.25, { t: lt, wing: 0.2, glow: 0.3 }); show(BD, v3(2.8, 0, 17), -0.2, { t: lt, wing: 0.2, brows: 0 }); warm(v3(0, 3, 15), 2.0); });

  // S53 line 35 "Dad never tucked me in. Because every night, he was tucking in the whole town."
  // W1 (r4): from the rim the town (250 u below) never read (OPEN since r1). Now the picture of the line: Dad in the middle of
  // the sleeping town at night, facing the lens, his wings spread out over the lit roofs on both sides and his head bowed over
  // the street (dip 0.35) - the town tucked in under his wings. Medium on him first, then the pull-out + crane on "tucking"
  // shows the whole street of lit windows under the wings. No erupt() here (the river is hidden: a calm night).
  const TK = v3(0, 0, 6);
  sub[35] = [{ tag: 'blanket', P: [2.2, 7.5, 21], L: [0, 7.0, 6], drift: DF, ease: 'out', beats: [B.push('night', 0.9, 0.9), B.pullOut('tucking', 1.6, 5, { dur: 1.2 })] }];
  shot(35, (tag, lt, T0) => { look('mnight', v3(0, 4, 14)); lift(1.2); show(RD, TK, 0, { t: lt, wing: 0.6 + 0.4 * sm(0, 1.5, lt), dip: 0.35, look: [0, 0.15], glow: 0.35 });
    warm(TK.clone().add(v3(0, 0, 8)), 3.0, v3(0, 6, 4)); E.CUR.fill = 1.4; });

  // S54 / S55 line 36 "At sunrise, two dragons flew home. Mia rode on my back."
  const FL = x => v3(x, 42, -3);
  const flight = (lt, T0, tag) => { const x = -6 + 3.2 * (T0 - LS(36)); const p = FL(x); show(BD, p, PI / 2, { t: lt, fly: 1, wing: 1, flap: lt * 5.5, brows: 0, look: tag === 'ride' ? [0, 0.75] : [0, 0] }); SET.rideDragon('mia', BD, lt, { wave: tag === 'ride' ? 0 : 1, face: 'laugh' });   // the close: both hands on his neck (the waving arm crossed her face)
    show(RD, FL(x - 12).add(v3(0, 4, -9)), PI / 2, { t: lt, fly: 1, wing: 1, flap: lt * 4 + 1 }); return p; };
  show(BD, FL(3.4), PI / 2, { t: 0, fly: 1, wing: 1, flap: 0, brows: 0 }); const BKP = BD.back().p.clone(); BD.g.visible = false;
  sub[36] = [{ tag: 'fly', P: [-6, 45, 14], L: [-8, 44, -5], drift: DF, ease: 'inOut', dis: 0.18, beats: [{ at: 0, move: [7.5, 0, 0], dur: 2.4, ease: 'inOut' }] },
    // HUNT (r1): the lens sat 2.4 u AHEAD of Mia, so his head hid her; r2 (beside her) had his near wing over half the frame.
    // Now a little ahead of her and well above his back, looking down at her face over his near wing (the tip span 3.64): keeps
    // pace with the flight (3.2 u/s); BKP is his seat at x 3.4, he is at x 1.46 when the shot starts (her seat = BKP.x - 1.94).
    // OPEN: her face stays mostly behind his raised head (r3-r6 lenses tried); she reads by her hair, shirt and seat.
    { at: 'mia', tag: 'ride', P: A(BKP.clone().add(v3(1.3, 2.4, 2.9))), L: A(BKP.clone().add(v3(-1.94, 0.8, 0))), drift: D0, ease: 'out', beats: [{ at: 0, move: [4.2, 0, 0], dur: 1.3, ease: 'lin' }] }];
  shot(36, (tag, lt, T0) => { look('mdawn', FL(0)); flight(lt, T0, tag); });

  // S56 / S57 / S58 line 37 "Mom was on the porch. She just laughed. "There go your eyebrows." She always knew."
  const MP = v3(0.4, 0.36, 28.6), DP37 = v3(-0.9, 0, 25.6), DD37 = v3(-2.6, 0, 26.4);
  sub[37] = [{ tag: 'porch', P: A(MP.clone().add(v3(1.0, 1.75, -2.9))), L: A(MP.clone().add(v3(0, 1.85, 0))), drift: D0, ease: 'out', beats: [B.push('laughed', 0.85, 0.6)] },
    { at: 'there', tag: 'eyebrows', P: A(DP37.clone().add(v3(0.55, 1.95, 1.5))), L: A(DP37.clone().add(v3(0, 1.85, 0))), drift: DD, ease: 'out', beats: [B.push('eyebrows', 0.8, 0.6)] },
    // HUNT (r1/r2): Mom was seen from behind / Daniel's back filled the middle. Now over Daniel's head: Mom and Dad in profile,
    // facing each other, her knowing smile
    { at: 'she', tag: 'knew', P: [2.2, 3.7, 23.2], L: A(MP.clone().lerp(DD37, 0.5).add(v3(0, 1.95, 0))), drift: D0, ease: 'out', beats: [B.orbit('knew', 10, { dur: 0.8 })] }];
  shot(37, (tag, lt, T0) => { look('mdawn', MP); SET.brows('dan', 'burnt');
    if (tag === 'porch') SET.laughing('mom', MP, ryTo(MP, DP37), lt, {}); else S('mom', MP, ryTo(MP, tag === 'knew' ? v3(1.2, 0, 23.6) : DP37), { t: lt, face: 'smile', calm: true });
    S('dan', DP37, ryTo(DP37, MP), { t: lt, face: 'grin', calm: true }); S('dad', DD37, ryTo(DD37, MP), { t: lt + 2, face: tag === 'knew' ? 'smile' : 'happy', calm: true });
    warm(MP, 2.0, v3(1.5, 2.4, -3)); });

  // S59 / S60 line 38 "At six a.m., Dad tucked me in. For the first time ever."
  sub[38] = [{ tag: 'clock6', P: A(BR(-3.0, -3.0, 2.9)), L: A(CLK), drift: DD, ease: 'out', push: 0.2 },
    // HUNT (r1): from the foot end Dad's back covered Daniel. Dad tucks from the north bedside, so the lens stands on the south side
    // (between the two beds, Mia's foot end behind it): Daniel's face on the pillow and Dad bending over him, both to the lens.
    { at: 'dad', tag: 'tuck', P: A(BD0.p.clone().add(v3(0.2, 2.2, 2.3))), L: A(BD0.p.clone().add(v3(-0.75, 0.6, -0.65))), drift: D0, ease: 'out', push: 0.15, beats: [B.push('first', 0.93, 1.0)] }];
  shot(38, (tag, lt, T0) => { look('mmorning', BD0.p); SET.bedClock.set('6:00'); SET.brows('dan', 'burnt');
    SET.tuckIn14('dad', 'dan', BD0, clamp((T0 - W(38, 'dad')) / 1.4), lt, { side: 1, face: 'smile' }); SET.sleepIn('mia', BM0, lt); warm(BD0.p, 1.6, v3(1.5, 2.4, 0)); });

  // S61 line 39 "Now I work the night shift too."
  const RA = SET.onRim(-0.08, 20), RB = SET.onRim(0.12, 20);
  // W1 (r4): the black silhouettes (sil 0.85) read as two dark blots (the line's subject unreadable). Now lit by the crater:
  // no silhouette, a warm lava key from below in front, a closer lens: both dragons' faces read on the glowing rim.
  const RM = RA.clone().lerp(RB, 0.5);
  sub[39] = [{ tag: 'two', P: A(RM.clone().add(v3(3, 4.5, 26))), L: A(RM.clone().add(v3(0, 6.5, 0))), drift: DF, ease: 'out', beats: [B.push('night', 0.8, 0.7)] }];
  shot(39, (tag, lt, T0) => { look('mnight', v3(0, 40, -120)); lift(1.2); roarFlare(1, T0); E.CUR.fill = 1.6; show(RD, RA, 0.1, { t: lt, wing: 0.5, glow: 0.4 }); show(BD, RB, -0.1, { t: lt, wing: 0.5, glow: 0.3, brows: 0 }); warm(RM, 8, v3(0, 2, 9)); });

  // S62 line 40 "We bake the bread on the hot rocks."
  const HR = M.HotRocks, HRo = HR.clone().sub(M.Mtn).setY(0).normalize(), HRs = v3(HRo.z, 0, -HRo.x);
  // HUNT (r1): the slope at the hot rocks is ~50 deg: standing dragons sank / floated (Daniel stood inside a boulder). Both now
  // HOVER (wings beating) on the downhill side of the slab, facing up the slope (their wings along the contour, clear of the
  // ground); Daniel reaches his claw over the slab to the loaves, Dad hovers behind him. A side lens along the contour.
  const RP = (a, b, h) => HR.clone().addScaledVector(HRo, a).addScaledVector(HRs, b).add(v3(0, h, 0));
  // r2: the side lens put the slab behind Daniel; the lens now looks DOWN the slope over the slab and its loaves (foreground) to
  // Daniel hovering beyond, reaching for a loaf, Dad behind him and the valley below.
  // W1 (r4): the loaves (human-size, 0.46 u) were specks on the stones. For this shot they are dragon-size (x 2.3, the pair spread
  // apart on its stone; home() puts them back every frame) and the lens is low over the slab, the loaves in the foreground.
  for (const l of SET.hotRockLoaves || []) home(l);
  sub[40] = [{ tag: 'rocks', P: A(RP(-3.2, 0.8, 4.4)), L: A(RP(1.2, 0.2, 1.0)), drift: DD, ease: 'out', dof: true, beats: [B.crane('rocks', 2, { dur: 0.8 })] }];
  shot(40, (tag, lt) => { look('mpath', HR); (SET.hotRockLoaves || []).forEach((l, i) => { l.scale.setScalar(2.3); const c = SET.hotRockLoaves[i ^ 1]; if (c && i % 2 === 0) { const m = l.position.clone().lerp(c.position, 0.5), d = l.position.clone().sub(m).setY(0).setLength(0.34); l.userData.p31 = m.clone().add(d); c.userData.p31 = m.clone().sub(d); } }); (SET.hotRockLoaves || []).forEach(l => { if (l.userData.p31) l.position.copy(l.userData.p31); }); lift(1.25); E.CUR.fill = 1.6; const up = hd(HR.clone().addScaledVector(HRo, 1), HR);
    show(RD, RP(9.0, -4.5, 1.0), up, { t: lt, hover: 1, wing: 1, flap: lt * 3.6 + 1, glow: 0.3 });
    show(BD, RP(3.3, 1.0, -1.2), up, { t: lt, hover: 1, wing: 1, flap: lt * 5.2, brows: 0, clawR: { reach: 0.85, up: 0.6, close: 0.25 } });
    warm(HR, 2.6, v3(1, 3, 3)); });

  // S63 line 41 "And every morning, Mia gets warm bread."   S64 line 42 "Mine's a little burnt."
  const KM = v3(331.4, 0, 3.0), KDn = v3(329.6, 0, 3.4);
  // HUNT (r1): the two-shot was small in an empty room (head ~5 %); the lens comes in to a medium two-shot
  sub[41] = [{ tag: 'bread', P: A(KM.clone().add(v3(0.3, 1.45, 2.3))), L: A(KM.clone().add(v3(0.3, 1.4, 0))), drift: { ...D0, yaw: 0.2 }, ease: 'out', beats: [B.push('warm', 0.9, 0.7)] }];
  // HUNT (r3): the loaf is held up beside his shoulder (it sat inside the hand block, face-on to the lens); the lens aims between his face
  // and the loaf so the crash on "burnt" keeps both
  const DRY = ryTo(KDn, v3(330.5, 0, 7)) + 0.35, DRr = v3(Math.cos(DRY), 0, -Math.sin(DRY));
  sub[42] = [{ tag: 'burnt', P: A(KDn.clone().add(v3(0.5, 1.7, 2.8))), L: A(KDn.clone().add(v3(0, 1.72, 0)).addScaledVector(DRr, 0.38)), drift: D0, ease: 'out', beats: [B.crashIn('burnt', 0.5, { lead: -0.08 })] }];
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));   // R6 facing / its +X side
  const holdLoaf = (id, p, ry, lt, up, face) => { const ch = S(id, p, ry, { t: lt, calm: true, nostance: true, face }); ch.g.updateMatrixWorld(true);
    const tgt = p.clone().add(v3(0, 1.45, 0)).addScaledVector(fwdOf(ry), up > 0 ? 0.9 : 2.2).addScaledVector(rightOf(ry), up > 0 ? 1.55 : 0.75).add(v3(0, up * 2.2, 0));
    SET.reach2(id, 'ArmR', tgt); SET.aim(id, 'ArmL', 0.12, 0, -0.06); SET.brows(id, 'burnt');
    return SET.holdBread(id, 'ArmR', { burnt: true, steam: 0, t: lt, roll: 0.25, s: 1.2 }); };
  const kitchen = (lt, T0, i) => { look('mmorning', KM); SET.brows('dan', 'burnt');
    SET.eatBread('mia', KM, ryTo(KM, v3(330.5, 0, 7)) - 0.35, lt, { steam: 1, ph: 0.6 });
    // HUNT (r1/r2): eatBread's loaf at the mouth (k 1) put his arm across his face at the crash, and its 'far' hold laid the rigid
    // R6 arm across his chest. He now just holds the burnt loaf out on his right (low in 41; up to show it in 42), grinning.
    holdLoaf('dan', KDn, ryTo(KDn, v3(330.5, 0, 7)) + 0.35, lt, i === 42 ? 0.5 : -1.4, i === 42 ? 'grin' : 'smile'); warm(KM.clone().lerp(KDn, 0.5), 1.8, v3(0, 2.5, 3)); };
  shot(41, (tag, lt, T0) => kitchen(lt, T0, 41));
  shot(42, (tag, lt, T0) => kitchen(lt, T0, 42));

  return { lines: [A0, A1], shots, sub };
}
