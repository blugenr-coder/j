// s14 "Never Climb the Mountain" - ACT 3: lines 29-42 (shots S60-S84 of docs/shotlist.md v2, the redo): the blue dragon, "Swallow
// with me, son!", the dive and the three gulps, the spicy soup, the lava stops one step from the door, the roar is Dad (the
// crowd, then the rim gulp), the whole town tucked in, the sunrise flight with Mia on Daniel's back, Mom's laugh on the porch,
// the 6 a.m. tuck-in, the night shift, the bread on the hot rocks, Mia's warm bread, the burnt one.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [29, 42], shots: { i: fn }, sub: { i: [sub-shots] } })
//
// REDO (docs/shotlist.md v2 + docs/audit14/AUDIT_14.md): every dragon lens is derived from the B dragons' handles (d.headPt(),
// d.mouth(), d.headFwd(), d.back()) posed once at build, not from v1 numbers (Dad ~14.4 tall, Daniel-dragon ~3.3). Hard cuts only
// (no dissolve). Crash-ins here: 7 "dragon" (29), 8 "burnt" (42). Gulps: ONE bolus per gulp word (31: three, 34: one, 39: one each),
// driven off W(line, word); no gulps.rate anywhere. Dad's face 3/4 or profile (never straight front). Mia sits on the bakery's
// porch roof (MIAROOF, local) from 29 to 34. Crowds: the town14v 'watch' crowd on 29-34 (34 forced), 'sleep' on 35, 'dawn' on 36-37.
// Every pose is a pure function of story time T0 / shot time lt.
// Per-shot exposure lift(k): renderer.toneMappingExposure = look.exp * k for THIS frame only.
import { home } from './sets.js';

export default function act3(E) {
  const { B, v3, PI, SET, S, CH, look, clamp } = E;
  const THREE = E.THREE;
  const A0 = 29, A1 = 42;
  window.A3E = E;   // scratch probes: window.A3CAM = { P, L, fov } overrides the lens (null in every render)
  E.CAM.cutOffset = 0.03;
  const M = SET.MAP, TM = E.TIMING.timing, DR = SET.dragons, { dad: RD, dan: BD } = DR;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act3: no word ${w} in line ${i}`); };
  const LS = i => TM[i].start;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' }, DL = { v: 0.2, yaw: 0.04, pitch: 0.03, push: 0, mode: 'wander' };
  const A = v => v.toArray ? v.toArray().map(x => +x.toFixed(2)) : v;
  const ryTo = (p, q) => Math.atan2(-(q.x - p.x), -(q.z - p.z));          // R6: ry that makes a character at p face q
  const hd = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);                    // dragon heading (+Z forward) from p to q
  const fwdH = h => v3(Math.sin(h), 0, Math.cos(h)), sideH = h => v3(Math.cos(h), 0, -Math.sin(h));   // dragon forward / its left (-X..)
  const warm = (p, k = 2.5, off = v3(1.5, 2.5, 2.5)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const show = (d, p, h, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, h, 0); d.pose(o); return d; };
  const lift = (k = 1) => { if (E.curLook) E.renderer.toneMappingExposure = E.curLook.exp * k; };
  const erupt = T0 => SET.eruptAt(T0);
  // a lens: from point c along the direction of heading h turned by yaw (deg) and raised by pitch (deg), dist away
  const lensFrom = (c, h, yaw, pitch, dist) => { const a = h + yaw * PI / 180, e = pitch * PI / 180; return c.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(dist)); };
  // pose a dragon once (build time), read its handles, hide it again
  const probe = (d, p, h, o) => { show(d, p, h, o); d.g.updateMatrixWorld(true); const r = { head: d.headPt().clone(), mouth: d.mouth().clone(), chest: d.chestPt().clone(), fwd: d.headFwd().clone(), back: d.back() };
    d.g.visible = false; return r; };
  const DADO = { singe: 0.85 };                                     // Dad from line 17 on: the singed brow shelf (flour defaults to 1)
  const town = (mode, clear) => { if (mode) E.CUR.townMode = mode; if (clear) E.CUR.townClear = clear; };

  // ---- Mia on the bakery's porch roof (the flat awning roof at y 3.2 over the shop front, x 9.6-10.5, z 14-18), facing the street
  const MIAROOF = (() => { const bk = SET.bakery; if (!bk) return v3(9.95, 3.2, 16.2); const rc = new THREE.Raycaster(); rc.set(v3(10.05, 20, 16.2), v3(0, -1, 0));
    const r = rc.intersectObject(bk, true).find(x => x.point.y < 4.5); return v3(10.05, r ? r.point.y : 3.2, 16.2); })();
  const miaRoof = (lt, face = 'worried', o = {}) => { const ch = DR.seatOn('mia', MIAROOF, v3(0, 1, 0), v3(-1, 0, 0), lt, { face, lift: 0.02 });
    if (o.hug) { SET.aim('mia', 'ArmL', 0.9, 0, -0.35); SET.aim('mia', 'ArmR', 0.9, 0, 0.35); }
    if (o.cheer) { SET.aim('mia', 'ArmL', 2.6 + 0.2 * Math.sin(lt * 9), 0, -0.3); SET.aim('mia', 'ArmR', 2.6 + 0.2 * Math.sin(lt * 9 + 1), 0, 0.3); }
    return ch; };

  // ---- points
  const DANST = v3(3.2, 0, 13);                                     // where act2's transformation stands (line 28)
  const DADP = v3(-1.6, 0, 5.2);                                    // Dad in the river, turned to his son (lines 29-30)
  const H_DAD = hd(DADP, DANST) - 0.15, H_DAN = hd(DANST, DADP) + 0.25;  // Daniel faces Dad's forefoot (north-west), Dad looks down at him
  const BD0 = M.BedDan, BM0 = M.BedMia, CLK = M.Clock;

  const SH = {}, shots = {}, sub = {};
  const shot = (i, fn) => { SH[i] = fn; shots[i] = (u, lt) => { E.CUR.fill = 0.7;
    if (SET.footprints) SET.footprints.visible = false; if (SET.miaBedEmpty) SET.miaBedEmpty(false);
    fn(E.CUR.tag, lt, E.CUR.T, u);
    const dc = window.A3CAM; if (dc) { E.camera.position.set(...dc.P); if (dc.up) E.camera.up.set(...dc.up); E.camera.lookAt(...dc.L); E.camera.up.set(0, 1, 0); E.camera.fov = dc.fov || 85; E.camera.updateProjectionMatrix(); E.CUR.camDone = true; } }; };

  // ================================================================================================ L29 "I was a dragon..."
  // S60 reveal: the fire column sinks off him head first (k -> 1 by "dragon" + 0.25), CRASH 7 on "dragon"; a medium from his
  // front-left (north-west), our house, the watch neighbours and Mia on the bakery roof behind him.
  // S61 small (at "small"): full body 3/4 front, low, beside Dad's huge forefoot (Dad's head out of the top on purpose); orbit "blue".
  // S62 rings (at "with"): a 3/4 front close-up of the eye rings (dof), from the WEST of the street (no lamp post / lantern in view):
  // a blink on "eyes", a look down at his claws on "glasses".
  const P29 = probe(BD, DANST, H_DAN, { t: 0, brows: 1, wing: 0.25 });
  const trK = T0 => 0.72 + 0.28 * clamp((T0 - LS(29)) / (W(29, 'dragon') + 0.25 - LS(29)));
  sub[29] = [{ tag: 'reveal', P: A(lensFrom(P29.head, H_DAN, -18, 8, 6.4).setY(3.0)), L: A(P29.head.clone().add(v3(0, -0.7, 0))), drift: D0, ease: 'out', thump: 1.3,
    beats: [B.crashIn('dragon', 0.62, { lead: -0.08 })] },
    { at: 'small', tag: 'small', P: A(lensFrom(DANST, H_DAN, -40, 0, 5.4).setY(1.05)), L: A(DANST.clone().add(v3(0, 1.75, 0))), drift: D0, ease: 'out', beats: [B.orbit('blue', -12, { dur: 0.8 })] },
    { at: 'with', tag: 'rings', P: A(lensFrom(P29.head.clone().lerp(P29.mouth, 0.5), H_DAN, -28, 5, 2.15)), L: A(P29.head.clone().lerp(P29.mouth, 0.5).add(v3(0, -0.12, 0))), drift: DD, ease: 'out', dof: true, beats: [B.push('glasses', 0.9, 0.5)] }];
  shot(29, (tag, lt, T0) => { look('mnight', DANST); erupt(T0); town('watch');
    show(RD, DADP, H_DAD, { t: lt, ...DADO, wing: 0.2, neck: { lift: -0.35, yaw: 0 }, look: [0, 0.3], glow: 0.35 });
    const k = trK(T0);
    if (tag === 'reveal' && k < 1) DR.transform(k, { p: DANST, ry: H_DAN + PI, t: lt, pose: { look: [0, -0.1], brows: 1 } });
    else { const blink = T0 > W(29, 'eyes') - 0.02 && T0 < W(29, 'eyes') + 0.16, down = sm(W(29, 'glasses'), W(29, 'glasses') + 0.3, T0);
      show(BD, DANST, H_DAN, { t: lt, brows: 1, wing: 0.25, lids: blink ? 0.05 : 1, blink: false, look: [0.05, tag === 'small' ? 0.0 : 0.05 + 0.3 * down], gaze: [0, -0.3 * down] }); }
    miaRoof(lt, 'shock');
    warm(DANST, 2.6, v3(-2.5, 3, -2.5)); E.CUR.fill = 1.0; });

  // ================================================================================================ L30 "Dad roared, swallow with me, son!"
  // S63 roar: a low two-shot from the side (west-south-west of the pair): Dad 3/4 profile roaring, his head thrown up toward the
  // lava, breath vapour at his nostrils; Daniel-dragon looks up at him wide-eyed. Push on "swallow".
  const MID30 = DADP.clone().lerp(DANST, 0.55), AX30 = hd(DADP, DANST);
  const H30 = hd(DANST, DADP) + 1.4;   // (review) Daniel's body turned 3/4 to the lens, his head up at Dad
  sub[30] = [{ tag: 'roar', P: [-5.2, 2.8, 25.0], L: [1.8, 6.4, 10.6],   // (final pass) pulled back: Dad's roaring head was cut by the top edge
    drift: DF, ease: 'out',
    beats: [B.push('swallow', 0.97, 0.7)] }];
  shot(30, (tag, lt, T0) => { look('mnight', MID30); erupt(T0); town('watch');
    const r = sm(W(30, 'roared') - 0.1, W(30, 'roared') + 0.35, T0) * (1 - 0.55 * sm(W(30, 'swallow'), W(30, 'son'), T0));
    show(RD, DADP, H_DAD, { t: lt, ...DADO, roar: r, wing: 0.35 + 0.45 * r, smoke: 0.9 * r, glow: 0.4, look: [0, 0.3 * sm(W(30, 'swallow'), W(30, 'son'), T0)] });
    show(BD, DANST, H30, { t: lt, brows: 1, wing: 0.3, look: [0.45, -0.25], lids: 1, blink: false });
    miaRoof(lt, 'shock');
    warm(MID30, 2.6, v3(-4, 4, 2)); E.CUR.fill = 1.0; });

  // ================================================================================================ L31 "So I dove at the lava... Gulp. Gulp. Gulp."
  // S64 dive: Daniel-dragon hops up off the pavement and dives into the river (DR.flyAlong on an arc, wings tucked), a side lens
  // from the west that whips after him on "lava". "swallowed" = the landing + the first dip (no bolus).
  // S65 gulps (at "gulp"): low 3/4 front at jaw height, the lava in the lower third: three gulps exactly on W(31,'gulp',0..2), the
  // belly glow 0.3 -> 0.6 -> 0.9. Dad is behind the lens (his own drinking has no bolus).
  const DG31 = v3(1.2, 0, 19.0), G31H = -PI / 2 + 0.25;              // in the river, facing upstream-west, the bakery + Mia behind him
  const DIVE = new THREE.CatmullRomCurve3([DANST.clone().add(v3(0, 1.25, 0)), v3(2.9, 3.5, 14.3), v3(2.3, 2.9, 17.0), DG31.clone().add(v3(0.3, 1.3, 0))]);
  const diveU = T0 => clamp((T0 - LS(31) - 0.05) / (W(31, 'swallowed') - LS(31) - 0.1));
  const DIP31 = 0.12, P31 = probe(BD, DG31, G31H, { t: 0, dip: DIP31, brows: 1, wing: 0.4 });
  sub[31] = [{ tag: 'dive', P: [-3.6, 2.6, 18.6], L: [2.8, 3.1, 14.8], drift: D0, ease: 'out', beats: [B.whipTo('lava', A(DG31.clone().add(v3(0, 1.0, 0))), { dur: 0.7, lead: -0.1 })] },
    { at: 'swallowed', tag: 'gulps', P: A(lensFrom(P31.mouth, G31H, 40, 24, 3.7)), L: A(P31.mouth.clone().lerp(P31.chest, 0.3).add(v3(0, -0.1, 0))), drift: DD, ease: 'out',
      beats: [B.push('gulp#0', 0.95, 0.3), B.push('gulp#1', 0.95, 0.3), B.push('gulp#2', 0.95, 0.3)] }];
  const G31 = () => [W(31, 'gulp', 0), W(31, 'gulp', 1), W(31, 'gulp', 2)];
  const gulpK = (T0, ws) => { for (let j = ws.length - 1; j >= 0; j--) if (T0 >= ws[j] - 0.12) return { k: clamp((T0 - ws[j] + 0.12) / 0.38), n: j + 1 }; return { k: 0, n: 0 }; };
  shot(31, (tag, lt, T0) => { look('mnight', DG31); erupt(T0); town('watch');
    show(RD, v3(-1.0, 0, -3.0), PI - 0.15, { t: lt, ...DADO, dip: 0.8, wing: 0.3, mouthGlow: 0.5, glow: 0.4 });
    const u = diveU(T0);
    if (u < 1) DR.flyAlong(BD, DIVE, u, lt, { flap: lt * 7, dive: sm(0.35, 0.8, u), pose: { brows: 1, wing: 1 - 0.7 * sm(0.4, 0.8, u) } });
    else { const g = gulpK(T0, G31()), lg = T0 - W(31, 'swallowed');
      show(BD, DG31, G31H, { t: lt, brows: 1, dip: DIP31 * sm(0, 0.35, lg), wing: 0.4, gulp: g.k > 0 && g.k < 1 ? g.k : undefined, mouthGlow: 0.3, glow: [0.15, 0.3, 0.6, 0.9][g.n] * (g.n ? 0.8 + 0.2 * sm(0, 0.5, g.k) : 1), lava: true, lavaY: 0.1 }); }
    miaRoof(lt, 'worried');
    warm(DG31, 2.4, v3(-3, 2.5, 3)); E.CUR.fill = 1.1; });

  // ================================================================================================ L32 "It tasted like the spiciest soup in the world."
  // S66 spicy: a 3/4 front close-up (head ~30 %): eyes squeezed, blush, tongue out, tears, steam from the ears, a claw fanning his
  // mouth; brows 0 from here on (singed). The lens stays ~2 head lengths from him. Push on "spiciest".
  const P32 = probe(BD, DG31, G31H, { t: 0, brows: 0, spicy: 1, wing: 0.3 });
  sub[32] = [{ tag: 'spicy', P: A(lensFrom(P32.head, G31H, -30, 6, 3.0)), L: A(P32.head.clone().add(v3(0, -0.3, 0))), drift: DD, ease: 'out',
    beats: [B.push('spiciest', 0.92, 0.6)] }];
  shot(32, (tag, lt, T0) => { look('mnight', DG31); erupt(T0); town('watch');
    const k = sm(LS(32), W(32, 'tasted') + 0.3, T0);
    show(BD, DG31, G31H, { t: lt, brows: 0, spicy: k, smoke: 0.5 * k, glow: 0.7, mouthGlow: 0.4, wing: 0.3 + 0.2 * k, claw: { side: 'L', reach: 0.55, up: 0.6, lift: 0.55 + 0.25 * Math.sin(lt * 14), close: 0.1 } });
    warm(DG31, 2.3, v3(-2, 2.5, 2)); E.CUR.fill = 1.2; });

  // ================================================================================================ L33 "The lava stopped. One step from our front door."
  // S67 stop: medium-high from the east: the front stops on "stopped" (crust, steam), our porch beyond, the two dragons pant behind
  // it, the watch crowd, Mia on the roof cheering after the stop. S68 step (at "one"): ground level from the porch step: the doormat
  // in the foreground, the stopped nose one step away, steam; on "door" a tilt up to the dragons beyond.
  // (review) the v2 'stop' lens looked north AWAY from the house and the 'step' lens stood on the porch with the door behind it,
  // so no frame showed the door; Dad's head was cut on both. Now: 'stop' = high from in front of our house looking up the street
  // (the river, both dragons 3/4 to the lens, heads in frame, the watch crowd); 'step' = low from the street looking at the door:
  // the stopped nose in the foreground, the stoop and the front door one step behind it.
  const DAD33 = v3(-1.5, 0, 13.5), DAN33 = v3(1.4, 0, 20.5);
  sub[33] = [{ tag: 'stop', P: [-3.0, 7.5, 27.4], L: [0.5, 5.2, 18.0], drift: DD, ease: 'out', beats: [B.push('stopped', 0.9, 0.8)] },
    { at: 'one', tag: 'step', P: [-2.1, 1.3, 23.9], L: [0.2, 1.05, 28.6], drift: DD, ease: 'out', beats: [B.push('door', 0.9, 0.6)] }];
  shot(33, (tag, lt, T0) => { look('mnight', M.LavaStop); erupt(T0); town('watch', [[7, 27.5, 2.6]]);
    const st = sm(W(33, 'stopped'), W(33, 'stopped') + 0.5, T0);
    show(RD, DAD33, 0.5, { t: lt, ...DADO, wing: 0.35, look: [0, 0.2], glow: 0.4, breathe: 1 });
    show(BD, DAN33, 0.0, { t: lt, brows: 0, wing: 0.3, glow: 0.6, blush: 0.4 * (1 - sm(LS(33), LS(34), T0)), look: [0, -0.1] });
    miaRoof(lt, st > 0.5 ? 'happy' : 'worried', { cheer: st > 0.5 });
    warm(v3(0.5, 1, 25.5), 1.6, v3(1, 2.5, 3)); lift(tag === 'step' ? 1.15 : 1.0); E.CUR.fill = 1.2; });

  // ================================================================================================ L34 "The roar we all fear is Dad, gulping the lava so it never spills."
  // S69 fear: low among the watch crowd (a wall of faces 3/4 to the lens) looking up at Dad, who roars softly at the sky (3/4). The
  // street flow is cooled black (lavaCool 1): no flowing lava on this line.
  // S70 rim (at "gulping"): Dad on the town-side crater rim, lit from the pool below, ONE gulp on "gulping" (the glow runs down his
  // throat); the lava stays in the crater; the valley + the town's lights below behind him. DL: a slow tilt only.
  const DAD34 = v3(-1.5, 0, 14.0), H34 = 0.05;
  const P34D = probe(RD, DAD34, H34, { t: 0, ...DADO, roar: 0.45, wing: 0.55, neck: { lift: 0.5, yaw: 0 }, look: [0, -0.3] });
  // (as act2's crater: Dad stands IN the pool, 1.5 down, here by the town-side wall, facing into the crater)
  const LAVA_Y = M.DragonPool.y, RIMD = M.DragonPool.clone().add(v3(1.5, -1.5, 10.5)), RIMH = PI + 0.15;
  const P34 = probe(RD, RIMD, RIMH, { t: 0, ...DADO, dip: 0.6, wing: 0.4 });
  // the fear crowd: the town14v 'watch' villagers re-placed here as a knot on the east pavement, every face turned up to Dad
  const CROWD34 = [['v0', 5.2, 20.6, { lantern: 1 }], ['v1', 6.3, 21.4], ['v28', 4.6, 21.9], ['v2', 7.4, 20.5], ['v3', 5.6, 22.9], ['v29', 6.9, 22.6], ['v4', 8.2, 21.9],
    ['v5', 4.4, 23.6], ['v6', 7.8, 23.8], ['v30', 6.2, 24.4], ['v7', 9.1, 23.0], ['v8', 5.0, 25.2]];
  const crowd34 = (lt, T0, look) => { E.CUR.townMode = 'watch'; E.CUR.townClear = [[0, 24, 60]];
    CROWD34.forEach(([id, x, z, o = {}], k) => { if (!CH[id]) return; const p = v3(x, 0, z), h = E.hash(k, 3);
      S(id, p, ryTo(p, look) + (h - 0.5) * 0.3, { t: lt + 5 * h, calm: true, lookAt: look, face: h < 0.5 ? 'worried' : 'shock', scared: h > 0.75 ? 0.5 : 0 });
      if (o.lantern) { SET.aim(id, 'ArmR', 0.42, 0, 0.12); } }); };
  // (review) + 'dad' (at "dad"): over the crowd's heads up at Dad roaring 3/4 - the v2 'fear' frame never showed him
  sub[34] = [{ tag: 'fear', P: [1.2, 2.0, 16.6], L: [6.4, 2.35, 22.8],   // (final pass) 2 u further back: the lantern villager's head filled + cut the frame
    drift: D0, ease: 'out', beats: [B.push('fear', 0.94, 0.5)] },
    { at: 'dad', tag: 'dad', P: [8.9, 2.6, 25.9], L: A(P34D.head.clone().lerp(P34D.chest, 0.45)), drift: D0, ease: 'out', beats: [B.push('dad', 0.93, 0.6)] },
    { at: 'gulping', tag: 'rim', P: A(lensFrom(P34.mouth, RIMH, -42, 0, 13).setY(LAVA_Y + 3.4)), L: A(P34.mouth.clone().lerp(P34.chest, 0.4)), drift: DL, ease: 'out', beats: [{ at: 'never', tilt: -4, dur: 0.9, ease: 'inOut' }] }];
  shot(34, (tag, lt, T0) => {
    if (tag === 'fear' || tag === 'dad') { look('mnight', v3(4, 2, 20)); erupt(T0); if (SET.lavaCool) SET.lavaCool(1, T0); town('watch');
      const r = 0.55 * sm(W(34, 'roar') - 0.1, W(34, 'roar') + 0.4, T0) * (1 - sm(W(34, 'dad') + 0.3, W(34, 'gulping'), T0));
      show(RD, DAD34, H34, { t: lt, ...DADO, roar: r, wing: 0.4 + 0.3 * r, smoke: 0.7 * r, neck: { lift: 0.5, yaw: 0 }, look: [0, -0.3], glow: 0.4 });
      crowd34(lt, T0, RD.headPt().clone()); warm(v3(5, 3, 21), 2.8, v3(-3, 3, -3)); E.CUR.fill = 1.3; }
    else { look('mcrater', RIMD); lift(1.1); town('sleep');
      const g = gulpK(T0, [W(34, 'gulping')]);
      show(RD, RIMD, RIMH, { t: lt, ...DADO, dip: 0.6, wing: 0.45, gulp: g.k > 0 && g.k < 1 ? g.k : undefined, glow: 0.35 + 0.4 * sm(0, 1, g.k), lava: true, lavaY: LAVA_Y + 0.05 });
      warm(P34.mouth, 6, v3(0, -2, 4)); E.CUR.fill = 1.4; } });

  // ================================================================================================ L35 "Dad never tucked me in. Because every night, he was tucking in the whole town."
  // S71 windows: a slow lateral dolly down the sleeping street past the lit windows (forced 'sleep': half the windows dark, two
  // night owls with lanterns), Dad's huge shape far up the street drinking.
  // S72 blanket (at "because"): a high wide from the south over our roof: Dad in the street, 3/4, his wings spread out over the lit
  // roofs on both sides, his head bowed; the pull-out + crane on "tucking" shows the whole street under his wings.
  const TK = v3(0, 0, 10);
  sub[35] = [{ tag: 'windows', P: [-2.6, 2.3, 23.0], L: [0.6, 4.6, -8.0], drift: DF, ease: 'lin', beats: [{ at: 0, move: [3.0, 0, -1.2], dur: 1.6, ease: 'inOut' }] },
    { at: 'because', tag: 'blanket', P: [3.2, 13.0, 30.5], L: [0, 7.0, 10.0], drift: DF, ease: 'out', beats: [B.pullOut('tucking', 1.3, 6, { dur: 1.1 })] }];
  shot(35, (tag, lt, T0) => { look('mnight', v3(0, 4, 14)); lift(1.15); town('sleep');
    const wk = sm(W(35, 'because'), W(35, 'tucking') + 0.6, T0);
    if (tag === 'windows') show(RD, v3(0, 0, -16), 0.6, { t: lt, ...DADO, dip: 0.7, wing: 0.3, mouthGlow: 0.4, glow: 0.3 });
    else show(RD, TK, 0.95, { t: lt, ...DADO, wing: 0.6 + 0.4 * wk, dip: 0.3, neck: { lift: -0.3, yaw: 0 }, look: [0, -0.2], glow: 0.35 });
    warm(TK.clone().add(v3(0, 0, 8)), 2.8, v3(0, 6, 4)); E.CUR.fill = 1.4; });

  // ================================================================================================ L36 "At sunrise, two dragons flew home. Mia rode on my back."
  // S73 fly: a HARD cut to mdawn: an air-to-air wide of both dragons over the town, the volcano steaming quietly behind, the dawn
  // crowd below waving. The lens tracks with them. S74 ride (at "mia"): an air-to-air medium, the lens above and ahead of Mia on
  // the side away from his raised head: Mia astride his shoulders (DR.rideMia), laughing, her face to the lens; Dad's wing tip in
  // the corner (his head kept out).
  const FY = 30, FZ = 12, VX = 3.2;
  const FL = x => v3(x, FY, FZ);
  const flX = T0 => -10 + VX * (T0 - LS(36));
  show(BD, FL(0), PI / 2, { t: 0, fly: 1, wing: 1, flap: 0, brows: 0, look: [0, 0.2] }); BD.g.updateMatrixWorld(true); const BK0 = BD.back().p.clone(), BH0 = BD.headPt().clone(); BD.g.visible = false;
  const xRide = flX(W(36, 'mia'));
  sub[36] = [{ tag: 'fly', P: [-15, FY + 3, FZ + 11], L: [-6.5, FY - 0.5, FZ - 1], drift: DF, ease: 'inOut', beats: [{ at: 0, move: [VX * 2.4, 0, 0], dur: 2.4, ease: 'lin' }] },
    { at: 'mia', tag: 'ride', P: A(BK0.clone().add(v3(xRide + 3.5, 1.0, 2.5))), L: A(BK0.clone().add(v3(xRide + 0.7, 0.75, 0))), drift: DD, ease: 'lin', beats: [{ at: 0, move: [VX * 1.3, 0, 0], dur: 1.3, ease: 'lin' }] }];
  shot(36, (tag, lt, T0) => { look('mdawn', FL(0)); town('dawn');
    const x = flX(T0), p = FL(x);
    show(BD, p, PI / 2, { t: lt, fly: 1, wing: 1, flap: lt * 5.5, brows: 0, look: tag === 'ride' ? [0.4, 0.1] : [0, 0.05] });
    SET.rideDragon('mia', BD, lt, { wave: 0, face: 'laugh' });
    if (tag === 'fly') show(RD, FL(x + 6.5).add(v3(0, -4.5, -8.5)), PI / 2, { t: lt, ...DADO, fly: 1, wing: 1, flap: lt * 4 + 1 });
  });

  // ================================================================================================ L37 "Mom was on the porch. She just laughed. "There go your eyebrows." She always knew."
  // S75 porch: Mom on the porch in the dawn light, 3/4 front medium, Mia running up the step into her arms.
  // S76 laugh (at "she"): Mom's laugh, upper body only (head back, a hand to her mouth, feet planted). Push on "laughed".
  // S77 brows (at "there"): a close-up of human Daniel's singed bald brows, a sheepish grin, Dad's floury hand on his shoulder.
  // S78 knew (at "she"): a three-shot from the street side: Mom (knowing smile, 3/4), Mia beside her, Dad (3/4, proud); the dawn
  // neighbours waving. B.orbit 10.
  const MP = v3(0.4, 0.36, 28.75), DP37 = v3(-1.1, 0, 25.9), DD37 = v3(-2.5, 0, 26.6), MIA37 = v3(1.45, 0.36, 28.55);
  const upperLaugh = (id, p, ry, lt, k) => { const ch = S(id, p, ry, { t: lt, calm: true, face: 'laugh', nostance: true }); ch.g.updateMatrixWorld(true);
    const hm = ch.P.HeadMesh, chest = ch.P.Torso.localToWorld(v3(0.15, 0.25, -1.05)); SET.reach2(id, 'ArmR', chest); SET.aim(id, 'ArmL', 0.35 + 0.1 * Math.sin(lt * 11), 0, -0.15);
    ch.P.Head.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.22 * k + 0.05 * Math.sin(lt * 13), 0, 0))); return ch; };
  sub[37] = [{ tag: 'porch', P: A(MP.clone().add(v3(1.2, 1.95, -2.8))), L: A(MP.clone().add(v3(0.55, 1.6, 0))), drift: D0, ease: 'out' },
    { at: 'she', tag: 'laugh', P: A(MP.clone().add(v3(0.9, 2.2, -2.6))), L: A(MP.clone().add(v3(0, 2.15, 0))), drift: DD, ease: 'out', beats: [B.push('laughed', 0.86, 0.6)] },
    { at: 'there', tag: 'brows', P: A(DP37.clone().add(v3(0.85, 1.95, 1.95))), L: A(DP37.clone().add(v3(0, 1.95, 0))), drift: DD, ease: 'out', beats: [B.push('eyebrows', 0.85, 0.6)] },
    { at: 'she', tag: 'knew', P: [1.9, 2.35, 24.0], L: [-0.15, 1.85, 27.9], drift: D0, ease: 'out', beats: [B.orbit('knew', 10, { dur: 0.8 })] }];
  shot(37, (tag, lt, T0) => { look('mdawn', MP); town('dawn', [[0, 27, 4]]); SET.brows('dan', 'burnt');
    const run = sm(LS(37), W(37, 'porch') + 0.2, T0);
    if (tag === 'laugh') upperLaugh('mom', MP, ryTo(MP, v3(1.6, 0, 24)), lt, sm(W(37, 'she'), W(37, 'laughed') + 0.2, T0));
    else if (tag === 'porch') { S('mom', MP, ryTo(MP, MP.clone().add(v3(1.2, 0, -2.8))) - 0.4, { t: lt, face: 'happy', calm: true, nostance: true }); SET.aim('mom', 'ArmL', 1.1, 0, -0.2); SET.aim('mom', 'ArmR', 1.1, 0, 0.2); }
    else S('mom', MP, ryTo(MP, tag === 'knew' ? v3(2.5, 0, 22) : DP37), { t: lt, face: 'smile', calm: true });
    if (tag === 'porch') { const mp = MIA37.clone().add(v3(1.4 * (1 - run), -0.36 * (1 - run), -2.2 * (1 - run))); S('mia', mp, ryTo(mp, MP), { t: lt, face: 'happy', walk: run < 1 ? lt * 11 : undefined, run: run < 1 ? 1 : 0 }); }
    else S('mia', MIA37, ryTo(MIA37, tag === 'knew' ? v3(3, 0, 22) : MP), { t: lt, face: 'happy', calm: true });
    const dp = tag === 'knew' ? v3(-2.6, 0, 25.6) : DP37, ddp = tag === 'knew' ? v3(-0.95, 0, 27.55) : DD37;
    S('dan', dp, ryTo(dp, tag === 'brows' ? v3(0.2, 0, 28.6) : MP), { t: lt, face: 'grin', calm: true });
    S('dad', ddp, ryTo(ddp, tag === 'knew' ? v3(3.5, 0, 22.5) : DP37.clone().lerp(MP, 0.5)), { t: lt + 2, face: tag === 'knew' ? 'proud' : 'happy', calm: true });
    if (tag === 'brows') { CH.dad.g.updateMatrixWorld(true); CH.dan.g.updateMatrixWorld(true); const sh = CH.dan.P.Torso.localToWorld(v3(-0.75, 0.9, 0)); SET.reach2('dad', 'ArmR', sh); }
    warm(MP, 2.0, v3(1.5, 2.4, -3)); });

  // ================================================================================================ L38 "At 6 a.m., Dad tucked me in. For the first time ever."
  // S79 clock6: the clock at 6:00 large in the foreground, Daniel's bed beyond in the same frame (no empty corner).
  // S80 tuck (at "dad"): Daniel UNDER the duvet, Dad on the far side of the bed 3/4 to the lens, pulling the duvet up to his chin;
  // push on "first".
  // (review) v2's clock6 + tuck lenses stood OUTSIDE the head wall (x < 294) and the clock was out of frame; now inside the room
  sub[38] = [{ tag: 'clock6', P: [297.0, 2.6, 8.0], L: [294.4, 2.0, 5.0], drift: DD, ease: 'out' },
    { at: 'dad', tag: 'tuck', P: [296.7, 3.0, 4.7], L: [295.45, 1.15, 3.25],   // (final pass) high over the bed's side: Daniel's face on the pillow + Dad 3/4 bending in (the old lens saw the back of Daniel's head)
      drift: D0, ease: 'out', beats: [B.push('first', 0.94, 1.0)] }];
  shot(38, (tag, lt, T0) => { look('mmorning', BD0.p); SET.bedClock.set('6:00'); SET.brows('dan', 'burnt');
    SET.tuckIn14('dad', 'dan', BD0, tag === 'clock6' ? 0.35 : clamp(0.35 + 0.65 * (T0 - W(38, 'dad')) / 1.3), lt, { side: 1, face: 'smile', kf: 'happy' });
    SET.sleepIn('mia', BM0, lt); warm(BD0.p, 1.6, v3(1.5, 2.4, 0)); });

  // ================================================================================================ L39 "Now I work the night shift too."
  // S81 shift: both dragons on the town-side rim, side by side, lit from the pool below; they dip and drink: Dad's gulp on "night",
  // Daniel's smaller one on "too" (3/4 front: the rings catch the light). The town's lights far below. Push on "night".
  const RIMN = RIMD.clone().add(v3(-4.6, 1.15, -4.2)), RIMNH = PI - 0.25;   // Daniel-dragon in the shallows at Dad's right, nearer the lens
  const P39 = probe(BD, RIMN, RIMNH, { t: 0, dip: 0.5, brows: 0, wing: 0.3 });
  const MID39 = P39.head.clone().lerp(P34.head, 0.3);
  sub[39] = [{ tag: 'shift', P: A(lensFrom(P39.head, RIMNH, 62, 0, 7.5).setY(LAVA_Y + 3.4)), L: A(MID39.clone().add(v3(0, 0.6, 0))), drift: DL, ease: 'out', beats: [B.push('night', 0.88, 0.7)] }];
  shot(39, (tag, lt, T0) => { look('mcrater', RIMN); lift(1.15); E.CUR.fill = 1.5;
    const gd = gulpK(T0, [W(39, 'night')]), gn = gulpK(T0, [W(39, 'too')]);
    show(RD, RIMD, RIMH, { t: lt, ...DADO, dip: 0.6, wing: 0.4, gulp: gd.k > 0 && gd.k < 1 ? gd.k : undefined, glow: 0.35 + 0.3 * sm(0, 1, gd.k), lava: true, lavaY: LAVA_Y + 0.05 });
    show(BD, RIMN, RIMNH, { t: lt, brows: 0, dip: 0.5, wing: 0.3, gulp: gn.k > 0 && gn.k < 1 ? gn.k : undefined, glow: 0.3 + 0.3 * sm(0, 1, gn.k), lava: true, lavaY: LAVA_Y + 0.05 });
    warm(MID39, 7, v3(0, -1.5, 5)); });

  // ================================================================================================ L40 "We bake the bread on the hot rocks."
  // S82 rocks: low over MAP.HotRocks: the scored loaves (warmCrust) on the dark stones, steam; Daniel-dragon reaches a claw down to
  // turn one; Dad's head in frame behind him (3/4); the dawn rising behind. B.crane 4 on "rocks".
  const HR = M.HotRocks, HRo = HR.clone().sub(M.Mtn).setY(0).normalize(), HRs = v3(HRo.z, 0, -HRo.x);
  const RP = (a, b, h) => HR.clone().addScaledVector(HRo, a).addScaledVector(HRs, b).add(v3(0, h, 0));
  for (const l of SET.hotRockLoaves || []) home(l);
  const UP40 = hd(HR.clone().addScaledVector(HRo, 1), HR);
  sub[40] = [{ tag: 'rocks', P: A(RP(-2.6, 2.4, 3.2)), L: A(RP(1.6, 0.0, 1.6)), drift: DD, ease: 'out', dof: true, beats: [B.crane('rocks', 4, { dur: 0.8 })] }];
  shot(40, (tag, lt) => { look('mpath', HR); lift(1.2); E.CUR.fill = 1.6;
    const L = SET.hotRockLoaves || []; L.forEach(l => l.scale.setScalar(2.3));
    for (let i = 0; i + 1 < L.length; i += 2) { const a = L[i], c = L[i + 1], m = a.position.clone().lerp(c.position, 0.5), d = a.position.clone().sub(m).setY(0).setLength(0.34); a.position.copy(m.clone().add(d)); c.position.copy(m.clone().sub(d)); }
    show(RD, RP(10.5, -3.5, -6.5), UP40 + 0.35, { t: lt, ...DADO, hover: 1, wing: 1, flap: lt * 3.6 + 1, glow: 0.3, look: [0.25, 0.2] });
    show(BD, RP(3.4, 0.6, -1.0), UP40, { t: lt, brows: 0, hover: 1, wing: 1, flap: lt * 5.2, look: [0, 0.35], claw: { side: 'R', reach: 0.9, up: 0.3, close: 0.3 + 0.2 * Math.sin(lt * 3) } });
    warm(HR, 2.6, v3(1, 3, 3)); });

  // ================================================================================================ L41 "And every morning, Mia gets warm bread."   L42 "Mine's a little burnt."
  const KM = v3(331.4, 0, 3.0), KDn = v3(329.6, 0, 3.4);
  sub[41] = [{ tag: 'bread', P: A(KM.clone().add(v3(0.5, 1.75, 3.1))), L: A(KM.clone().add(v3(0.45, 1.35, 0))), drift: { ...D0, yaw: 0.2 }, ease: 'out', beats: [B.push('warm', 0.88, 0.7)] }];
  const DRY = ryTo(KDn, v3(330.5, 0, 7)) + 0.35, DRr = v3(Math.cos(DRY), 0, -Math.sin(DRY));
  sub[42] = [{ tag: 'burnt', P: A(KDn.clone().add(v3(0.35, 1.6, 6.0))), fov: 50, L: A(KDn.clone().add(v3(0, 1.4, 0)).addScaledVector(DRr, 0.6)), drift: D0, ease: 'out', beats: [B.crashIn('burnt', 0.86, { lead: -0.08 })] }];
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const holdLoaf = (id, p, ry, lt, up, face, shrug = 0) => { const ch = S(id, p, ry, { t: lt, calm: true, nostance: true, face }); ch.g.updateMatrixWorld(true);
    const tgt = up === 'chest' ? p.clone().add(v3(0, 1.12, 0)).addScaledVector(fwdOf(ry), 1.05).addScaledVector(rightOf(ry), 0.95)   // (final pass, director: the loaf read as floating over his shoulder) held out at chest height, in the fist
      : p.clone().add(v3(0, 1.45, 0)).addScaledVector(fwdOf(ry), up > 0 ? 0.9 : 2.2).addScaledVector(rightOf(ry), up > 0 ? 1.15 : 0.75).add(v3(0, up * 2.2, 0));
    SET.reach2(id, 'ArmR', tgt); SET.aim(id, 'ArmL', 0.12 + 0.9 * shrug, 0, -0.06 - 0.5 * shrug); SET.brows(id, 'burnt');
    if (shrug) ch.P.Head.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.12 * shrug)));
    return SET.holdBread(id, 'ArmR', { burnt: true, steam: 0, t: lt, roll: 0.25, s: 1.2 }); };
  const kitchen = (lt, T0, i) => { look('mmorning', KM); SET.brows('dan', 'burnt'); if (SET.kitchenSunK) SET.kitchenSunK(1.4);
    SET.eatBread('mia', KM, ryTo(KM, v3(330.5, 0, 7)) - 0.35, lt, { steam: 1, k: i === 41 ? 0.25 + 0.75 * sm(W(41, 'gets'), W(41, 'warm') + 0.15, T0) : 0.3 });
    const sh = i === 42 ? sm(W(42, 'burnt'), W(42, 'burnt') + 0.3, T0) * (1 - 0.6 * sm(W(42, 'burnt') + 0.6, W(42, 'burnt') + 1.0, T0)) : 0;
    // (final pass, director: 'Dad should be in the morning kitchen shot with the family') human Dad behind Mia with the basket, smiling down at her
    if (i === 41) { const KDd = v3(332.5, 0, 1.75); S('dad', KDd, ryTo(KDd, KM.clone().add(v3(0.6, 0, 2.6))), { t: lt, face: 'happy', calm: true, hold: 1, lookAt: KM.clone().add(v3(0, 1.2, 0)) });
      SET.aim('dad', 'ArmL', 0.08 * Math.sin(lt * 1.3), 0, -0.06); SET.holdBasket('dad', { arm: 'ArmR', steam: 1, t: lt }); }
    holdLoaf('dan', KDn, DRY, lt, i === 42 ? 'chest' : -1.4, i === 42 ? 'grin' : 'smile', sh); warm(KM.clone().lerp(KDn, 0.5), 1.8, v3(0, 2.5, 3)); };
  shot(41, (tag, lt, T0) => kitchen(lt, T0, 41));
  shot(42, (tag, lt, T0) => kitchen(lt, T0, 42));

  window.A3P = { P29, P31, P32, P34, P39, BK0, BH0, MIAROOF, xRide, sub };
  return { lines: [A0, A1], shots, sub };
}
