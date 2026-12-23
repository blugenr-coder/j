// s14 "Never Climb the Mountain" - ACT 2: engine lines 15-28 (S23-S44 of docs/shotlist.md): the flashlight and the climb, the hot
// rocks and the red sky, the crater + the huge red dragon gulping, Mia on the edge, the crack, the slip, the catch, "Got you,
// peanut", no eyebrows + flour = Dad, the lava bubbling up, THE ERUPTION (the one shake), the flashback of the kid, the river at the
// house, Mom asleep, Dad gulping in the street, the smoke sneeze, the FIRE sneeze, the hands glowing, the wings.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [15, 28], shots: { i: fn }, sub: { i: [sub-shots] } })
//
// The cut is docs/shotlist.md section 2 (S23-S44) as written in web/test/sl14.js (SUB[15..28]); the staging is that file's, on the
// sets / cast14 / dragons14 / erupt rigs, with the fixes noted per shot (HUNT). Crash-ins here: 3 "peanut" (20), 4 "dad" (21),
// 5 "blew" (23), 6 "fire" (27). Dissolves: 24 (flashback), 25 (river), 28b (wings). THE ONE SHAKE: 23 "blew".
// Everything is a pure function of story time (no state carried between frames).
import { home } from './sets.js';
export default function act2(E) {
  const { B, v3, PI, SET, S, CH, look, clamp, lerp } = E;
  const A0 = 15, A1 = 28;
  E.CAM.cutOffset = 0.03;                                   // the r8 reference: cuts land 1 frame after the first word (shotlist 1)
  const M = SET.MAP, TM = E.TIMING.timing, DR = SET.dragons, { dad: RD } = DR;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act2: no word ${w} in line ${i}`); };
  const LS = i => TM[i].start;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  // drift presets (shotlist 1)
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DL = { v: 0.2, yaw: 0.04, pitch: 0.03, push: 0, mode: 'wander' };
  const A = v => v.toArray ? v.toArray().map(x => +x.toFixed(2)) : v;
  const ryTo = (p, q) => Math.atan2(-(q.x - p.x), -(q.z - p.z));          // R6: ry that makes a character at p face q
  const hd = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);                    // dragon heading (+Z forward) from p to q
  const fw = ry => v3(Math.sin(ry), 0, Math.cos(ry)), rt = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const warm = (p, k = 2.5, off = v3(1.5, 2.5, 2.5)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const show = (d, p, ry, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(o); return d; };
  const gy = (x, z) => E.gy ? E.gy(x, z) : SET.mtnY(x, z);
  const onG = (x, z, h = 0) => v3(x, gy(x, z) + h, z);
  const PA = u => SET.path.at(u);
  // the flashback grade (shotlist "Looks": mnight desaturated + warm). Defined here if sets.js does not have it yet.
  if (!E.LOOKS.mflash) E.LOOKS.mflash = { ...E.LOOKS.mnight, sat: 0.55, con: 1.02, bri: 1.08, exp: 1.62, fog: [0x2a2a38, 70, 380] };
  // per-shot exposure lift (shotlist "lift(k)"): look() sets the renderer exposure from the look every frame, so scaling it after
  // the look() call touches this frame only (no LOOKS mutation, nothing carried to the next frame or to another act)
  const lk = (name, focus, k = 1) => { look(name, focus); if (k !== 1) E.renderer.toneMappingExposure *= k; };
  const erupt = T0 => SET.eruptAt(T0);
  // A2: Daniel under the lava light. On the face-on shots of him the orange lights turned his black hair brown and greyed his blue
  // hoodie. coolDan(k, kc) scales, for this frame only, the lights the rigs SET every frame and reset() puts back (erupt14: the
  // river front + mid lights (34 / 40 u, 0xff6a24) and the blast light (420 u), world14's crater light by kc); the crater's
  // second (static) light is cancelled by ANTI, a negative copy of it that home(.., false) hides again every frame.
  let FL = null; const rigLights = () => { if (FL === null) { FL = []; E.scene.traverse(n => { if (n.isPointLight && (((n.distance === 34 || n.distance === 40) && n.color.getHex() === 0xff6a24) || n.distance === 420)) FL.push(n); }); } return FL; };
  const ANTI = home((() => { const l = new E.THREE.PointLight(0xff7a30, 0, 60, 1.8); l.position.set(M.Mtn.x, M.DragonPool.y + 3, M.Mtn.z + 12); l.visible = false; E.scene.add(l); return l; })(), false);
  const coolDan = (k, kc = 1, ka = 0) => { for (const l of rigLights()) l.intensity *= k; if (SET.craterLight && kc !== 1) SET.craterLight.intensity *= kc;
    if (ka > 0) { ANTI.visible = true; ANTI.intensity = -260 * ka; } };

  // =================================================================================================================== POINTS
  const POOL = M.DragonPool.clone().add(v3(0, -1.5, 0)), RIM0 = M.Rim.clone(), RD0 = RIM0.clone().sub(POOL).setY(0).normalize();
  const RIM = onG(RIM0.x - RD0.x * 1.3, RIM0.z - RD0.z * 1.3);   // on the crest (MAP.Rim is 1.4 u down the outer slope: the lip hid Daniel)
  const toR = RIM.clone().sub(POOL).setY(0).normalize(), sideR = v3(toR.z, 0, -toR.x);
  if (!E.LOOKS.mcraterDan) E.LOOKS.mcraterDan = { ...E.LOOKS.mcrater, sun: [0xdfe6ff, 2.2, { x: -toR.x * 0.8, y: 0.7, z: -toR.z * 0.8 }], hemi: [0xa8b4d8, 0x4a3a40, 1.3], sat: 1.12, exp: 1.45 };
  const DADST = v3(0, 0, 4), DANST = v3(3.2, 0, 13);
  const ET = M.EdgeTop, EOUT = POOL.clone().sub(ET).setY(0).normalize();
  const catchRy = hd(POOL, M.Edge);

  const SH = {}, sub = {};

  // ---------------------------------------------------------------- S23 line 15 "So I grabbed a flashlight. And I climbed."
  // the beam switches on (medium), on "climbed" an orbit round behind him as he starts up the path
  // HUNT (r1): the sl14 lens sat behind him (his back, the flashlight hidden by his body on "flashlight"): now from up the path
  // ahead of him, 3/4 front, so the light in his hand and the beam switching on read; the orbit on "climbed" swings round to his side
  const PD = PA(0.03).sub(PA(0.0)).setY(0).normalize(), PS = v3(PD.z, 0, -PD.x);
  sub[15] = [{ tag: 'flash', P: A(PA(0.0).addScaledVector(PD, 3.6).addScaledVector(PS, 1.5).add(v3(0, 1.55, 0))), L: A(PA(-0.002).add(v3(0, 1.25, 0))), drift: D0, ease: 'out', beats: [B.orbit('climbed', -70, { dur: 0.9, lead: -0.1 })] }];
  SH[15] = (tag, lt, T0) => { lk('mnight', PA(0.0)); const on = sm(W(15, 'flashlight') - 0.1, W(15, 'flashlight') + 0.15, T0), go = clamp((T0 - W(15, 'and')) / 6);
    SET.hike('dan', PA(-0.004), PA(0.03), go, lt, { flash: true, on, at: PA(0.04), face: 'brave' }); warm(PA(0.0), 2.2, v3(1.5, 2.4, 2.5)); };

  // ---------------------------------------------------------------- S24 line 16 "The rocks got hotter. The sky turned red."
  // low past the glowing rocks, Daniel wiping his brow; "sky": a snap pull-out + crane up under the red sky
  sub[16] = [{ tag: 'hot', P: A(PA(0.31).add(v3(1.6, 0.9, 2.6))), L: A(PA(0.30).add(v3(0, 1.3, 0))), trk: ['dan', [0, 1.3, 0], 0.4], drift: D0, ease: 'out',
    beats: [B.pullOut('sky', 3.2, 16, { dur: 0.9, lead: -0.15 })] }];
  // HUNT (h1): "The sky turned red" read as a blue sky with a purple horizon (the mpath dome is a low additive band): a second
  // copy of world14's red dome, this shot only (registered with home(.., false): reset() hides it every frame), fading up from
  // "sky" to just after "red", so the sky visibly turns red in the frame
  const RED2 = SET.redSky ? home((() => { const d = SET.redSky.clone(); const T = E.THREE;
      const tx = E.canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(120,20,20,0)'); gr.addColorStop(0.12, 'rgba(120,22,24,0.35)');
        gr.addColorStop(0.3, 'rgba(165,34,28,0.7)'); gr.addColorStop(0.45, 'rgba(205,58,32,0.85)'); gr.addColorStop(0.5, 'rgba(235,96,44,0.9)'); gr.addColorStop(1, 'rgba(120,30,20,0.9)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
      d.material = new T.MeshBasicMaterial({ map: tx, side: T.BackSide, transparent: true, depthWrite: false, fog: false }); d.renderOrder = -1; d.visible = false; d.scale.setScalar(0.995); E.scene.add(d); return d; })(), false) : null;
  SH[16] = (tag, lt, T0) => { lk(T0 > W(16, 'sky') - 0.2 ? 'mpath' : 'mnight', PA(0.3), 1.1); E.CUR.fill = 1.6;
    if (RED2) { const k = sm(W(16, 'sky') - 0.1, W(16, 'red') + 0.25, T0); RED2.visible = k > 0.001; RED2.material.opacity = 0.85 * k; RED2.position.copy(SET.redSky.position); }
    SET.hike('dan', PA(0.29), PA(0.32), clamp(0.2 + lt * 0.12), lt, { flash: true, at: PA(0.33), wipe: sm(0.2, 0.7, lt) * (1 - sm(1.2, 1.6, lt)) });
    warm(PA(0.3), 2.2, v3(1.5, 2.4, 2.5)); };

  // ---------------------------------------------------------------- S25 / S26 line 17
  // S25 "At the top was a giant hole full of glowing lava." over Daniel's shoulder on the crest: the pool (riser)
  // S26 "And a huge red dragon, gulping it down." low from the rim: the head lifting, the bulge going down
  const crater = (lt, o = {}) => show(RD, POOL, hd(POOL, RIM) + (o.dry || 0), { t: lt, dip: 0.35, gulps: { rate: 0.8 }, wing: 0.25, smoke: 0.3, ...(o.pose || {}) });
  const rimDan = (lt, face = 'shock', cr = 0.6) => S('dan', RIM, ryTo(RIM, POOL), { t: lt, face, calm: true, crouch: cr });
  sub[17] = [{ tag: 'rim', P: A(RIM.clone().addScaledVector(toR, 2.4).addScaledVector(sideR, 1.1).add(v3(0, 3.4, 0))), L: A(POOL.clone().add(v3(0, 1.5, 0))), drift: D0, ease: 'out',
      riser: 0.5, beats: [B.push('lava', 0.92, 0.9)] },
    { at: 'and', tag: 'gulp', P: A(POOL.clone().addScaledVector(toR, 9.5).add(v3(0, 6.5, 0))), L: A(POOL.clone().add(v3(0, 8.5, 0))), drift: D0, ease: 'out', beats: [B.crane('gulping', -8, { dur: 0.8 })] }];
  SH[17] = (tag, lt) => { lk('mcrater', POOL, 1.12); crater(lt); rimDan(lt, 'shock', tag === 'rim' ? 0 : 0.6); };

  // ---------------------------------------------------------------- S27 / S28 line 18
  // S27 "Mia was standing on the edge." Mia on the lip, arms out, the lava glow under her
  // S28 "The rock cracked. She slipped." the crack spreads; "slipped": crane up to a high angle as she drops
  const TCR = W(18, 'cracked') - 0.2, TSL = W(18, 'slipped') - 0.1;
  const slipK = T0 => T0 < TSL ? 0.25 * sm(TCR, TSL, T0) : 0.3 + 0.7 * clamp((T0 - TSL) / 0.8);
  // HUNT (r1): the sl14 lens sat 1.4 u under her feet (the lip rock covered her legs, her face tipped away): now over the lava
  // in front of her at her chest height, so the whole girl stands on the lip with her face to the lens
  const ESD = v3(EOUT.z, 0, -EOUT.x);
  sub[18] = [{ tag: 'edge', P: A(ET.clone().addScaledVector(EOUT, 3.4).addScaledVector(ESD, 1.2).add(v3(0, 0.75, 0))), L: A(ET.clone().add(v3(0, 0.85, 0))), drift: D0, ease: 'out', beats: [B.push('edge', 0.85, 0.6)] },
    { at: 'the', tag: 'crack', P: A(POOL.clone().lerp(ET, 0.7).add(v3(3.6, 3.2, 3.0))), L: A(ET.clone().add(v3(0, 0.2, 0))), trk: ['mia', [0, 0.6, 0], 0.55], drift: D0, ease: 'out', beats: [B.crane('slipped', 12, { dur: 0.6, lead: -0.08 }), B.push('slipped', 0.8, 0.5, { lead: -0.08 })] }];   // A2: tracks her (0.55) + a push so the slip off the slab reads
  // HUNT (h1): the slip dropped her 7 + 5 u straight into the lava in 0.6 s (her torso 14 u under the surface by 62.0, out of frame
  // on "slipped", then popped 7 u up into the claw at k 0.55). Now ONE continuous fall, a pure function of T0: she tips off the
  // slab point she stood on at TSL, falls slowly out over the lava (feet never below ~1.5 over it), and from TB the claw scoops
  // her: her torso blends to the palm seat (the group slerps), limbs switch at the half-way point.
  const ckAt = T0 => T0 < TCR ? 0 : clamp((T0 - TCR) / 1.4);
  const TCAT0 = W(19, 'spun') - 0.1, TC = TCAT0 + 0.66, TB = TC - 0.45;
  let CRK = null; const crackMesh = () => { if (CRK === null) { CRK = false; E.scene.traverse(n => { if (n.isMesh && n.geometry && n.geometry.type === 'PlaneGeometry' && n.geometry.parameters.width === 3.2 && Math.abs(n.geometry.parameters.height - 0.09) < 1e-6) CRK = n; }); } return CRK; };
  const edge = T0 => { const f = SET.edgeCrack(ckAt(T0)); const c = crackMesh(); if (c) c.scale.x *= 0.6; return f; };   // (h1: the 3.2 u strip overhung the slab into the air)
  const miaFall = (T0, lt, face = 'scared') => { const ch = CH.mia;
    if (T0 < TSL) { const f = edge(T0); SET.slipOff('mia', (f && f.p) || ET, EOUT, slipK(T0), lt, { face: T0 > TCR ? 'scared' : 'happy', drop: 0 }); return; }
    const f0 = SET.edgeCrack(ckAt(TSL)), PSL = ((f0 && f0.p) || ET).clone();
    const s = clamp((T0 - TSL) / (TC - TSL)), kk = 0.3 + 0.7 * s;
    const w = sm(TB, TC, T0);
    let hp = null, hq = null, ht = null;
    if (w > 0) { DR.holdMia(RD, 'mia', lt, { face }); hp = ch.g.position.clone(); hq = ch.g.quaternion.clone(); ht = ch.P.Torso.getWorldPosition(v3()); }
    if (w < 0.5) SET.slipOff('mia', PSL, EOUT, kk, lt, { face, drop: 1.5, fwd: 2.0 });
    if (w > 0) { const tf = ch.P.Torso.getWorldPosition(v3());
      if (w >= 0.5) { const save = tf.clone(); DR.holdMia(RD, 'mia', lt, { face }); tf.copy(save); }
      // the fall torso point (re-derived when the hold limbs are on: the slip pose of this frame)
      const tFall = w >= 0.5 ? (() => { const q = ch.g.quaternion.clone(), p = ch.g.position.clone(); SET.slipOff('mia', PSL, EOUT, kk, lt, { face, drop: 1.5, fwd: 2.0 });
        const r = ch.P.Torso.getWorldPosition(v3()), qf = ch.g.quaternion.clone(); DR.holdMia(RD, 'mia', lt, { face }); return [r, qf]; })() : [tf, ch.g.quaternion.clone()];
      const tgt = tFall[0].clone().lerp(ht, w), q = tFall[1].clone().slerp(hq, w);
      ch.g.quaternion.copy(q); ch.g.updateMatrixWorld(true); const now = ch.P.Torso.getWorldPosition(v3()); ch.g.position.add(tgt.sub(now)); ch.g.updateMatrixWorld(true); }
    edge(T0); };
  SH[18] = (tag, lt, T0) => { lk('mcrater', ET); crater(lt, { dry: -0.4 }); E.CUR.fill = 1.2;
    miaFall(T0, lt, T0 > TCR ? 'scared' : 'happy'); warm(ET, 2.0, v3(1.5, 2.4, 2.5)); };

  // ---------------------------------------------------------------- S29 line 19 "The dragon spun around and caught her in one claw."
  const TCAT = W(19, 'spun') - 0.1, catchK = T0 => clamp((T0 - TCAT) / 1.1);
  const caught = (lt, T0, o = {}) => { const k = o.k ?? catchK(T0); show(RD, POOL, catchRy, { t: lt, ...DR.catchOpts(k, lt), ...(o.pose || {}) });
    if (o.k !== undefined || T0 >= TC) DR.holdMia(RD, 'mia', lt, { face: o.face || 'scared' }); else miaFall(T0, lt, 'scared'); };
  // the claw lenses: the catch pose (k 1) measured once at load, so the lens is built from the palm / head / chest
  show(RD, POOL, catchRy, { t: 0, ...DR.catchOpts(1, 0) }); const PM = RD.palm('R').p.clone(), RHD = RD.headPt().clone(), RCH = RD.chestPt().clone(); RD.g.visible = false;
  const cf = fw(catchRy), cr = rt(catchRy);
  sub[19] = [{ tag: 'catch', P: A(PM.clone().addScaledVector(cf, 9).addScaledVector(cr, -4).add(v3(0, 1.5, 0))), L: A(PM.clone().lerp(RCH, 0.25)), trk: ['mia', [0, 0.5, 0], 0.6], drift: D0, ease: 'out',
    beats: [B.orbit('spun', -22, { dur: 0.5, ease: 'inOut' }), B.push('caught', 0.62, 0.6, { lead: -0.1 })] }];   // A2: the push lands ON "caught" (was "claw"), Mia in the palm big
  SH[19] = (tag, lt, T0) => { lk('mcrater', PM); caught(lt, T0); warm(PM, 2.4, v3(2, 2.5, 3)); };

  // ---------------------------------------------------------------- S30 line 20 "Got you, peanut." CRASH 3 "peanut"
  sub[20] = [{ tag: 'peanut', P: A(PM.clone().lerp(RHD, 0.5).addScaledVector(cf, 6.5).addScaledVector(cr, -2.5).add(v3(0, -1.0, 0))), L: A(PM.clone().lerp(RHD, 0.5)), drift: D0, ease: 'out',
    beats: [B.crashIn('peanut', 0.55, { lead: -0.08 })] }];
  SH[20] = (tag, lt, T0) => { lk('mcrater', PM); const co = DR.catchOpts(1, lt); caught(lt, T0, { k: 1, face: 'happy', pose: { clawR: { ...co.clawR, lift: 1 }, look: [-0.3, 0.45], jaw: 0.15 } }); warm(PM, 2.4, v3(2, 2.5, 3)); };

  // ---------------------------------------------------------------- S31 / S32 line 21
  // S31 "The dragon had no eyebrows. And flour on its chest." the bare brow ridges; "flour": tilt down to the flour patch
  // S32 "It was Dad." CRASH 4 "dad": Daniel's face on the crest, shock -> crying smile
  // A2 (fix): THE KEY REVEAL. 'brows' (line start): the whole head in frame, the bare brow ridges (no eyebrows); on "flour" a cut
  // in close on the flour patch on his chest; from "chest" a SLOW push UP from the flour to the face (the whole head in frame,
  // no eyebrows) landing on "It was"; CRASH 4 on "Dad": Daniel's shocked face.
  const RUP = RHD.clone().sub(RCH);
  sub[21] = [{ tag: 'brows', P: A(RHD.clone().addScaledVector(cf, 9.5).addScaledVector(cr, -1.2).add(v3(0, 0.6, 0))), L: A(RHD.clone().add(v3(0, 0.25, 0))), drift: DD, ease: 'out',
      beats: [B.push('eyebrows', 0.9, 0.6)] },
    { at: 'flour', tag: 'flour', P: A(RCH.clone().addScaledVector(cf, 5.2).addScaledVector(cr, -0.8).add(v3(0, 0.2, 0))), L: A(RCH.clone()), drift: { ...DD, push: 0 }, ease: 'out',
      beats: [{ at: 'chest', move: A(RUP.clone().add(v3(0, 0.3, 0))), dur: 0.85, lead: -0.05, ease: 'inOut' }, { at: 'chest', dolly: 1.6, dur: 0.85, lead: -0.05, ease: 'inOut' }] },
    // HUNT (r1): the sl14 lens looked down from 4.4 u (he read as buried to the chest in the crest): now level with him from over
    // the inner slope, his whole upper body against the red sky
    { at: 'dad', tag: 'dad', P: A(RIM.clone().addScaledVector(toR, -2.9).addScaledVector(sideR, 0.5).add(v3(0, 1.85, 0))), L: A(RIM.clone().add(v3(0, 1.5, 0))), drift: D0, ease: 'out',
      beats: [B.crashIn(0, 0.7, { dur: 0.35 })] }];
  SH[21] = (tag, lt, T0) => { lk(tag === 'dad' ? 'mcraterDan' : 'mcrater', tag === 'dad' ? RIM : RHD, tag === 'dad' ? 1.35 : 1); caught(lt, T0, { k: 1, face: 'happy' });
    if (tag === 'dad') {   // A2: a cool moon key + camera fill on him (the orange lava light turned his black hair brown and bleached the hoodie)
      S('dan', RIM, ryTo(RIM, POOL), { t: lt, face: T0 > W(21, 'dad') + 0.5 ? 'cry_smile' : 'shock', calm: true, lookAt: 'cam' }); warm(RIM, 1.6, v3(0, 2.4, 0).addScaledVector(toR, -2.2)); E.warm.color.set(0xcfdcff); E.CUR.fill = 1.6; coolDan(1, 0.3, 0.75); }
    else warm(RHD, 2.0, v3(0, 2, 4)); };

  // ---------------------------------------------------------------- S33 / S34 line 22
  // S33 "But behind him, the lava bubbled up." the pool boiling, the dragon + Mia from behind
  // S34 "For one second, he'd stopped gulping." the dragon's head turning back to the pool, eyes wide
  // A2 (fix): "behind him, the lava bubbled up" from IN FRONT of Dad, a little high, so the pool behind his shoulders boils up and
  // rises (the pool beat is pulled onto "lava bubbled up": k = max(the rig's, 0 -> 1 over "lava" .. "up" + 0.3))
  sub[22] = [{ tag: 'bubble', P: A(RHD.clone().addScaledVector(cf, 8.5).addScaledVector(cr, -3.0).add(v3(0, -0.8, 0))), L: A(RHD.clone().addScaledVector(cf, -4).add(v3(0, -2.4, 0))), drift: D0, ease: 'out', beats: [B.crane('bubbled', 8, { dur: 0.9 })] },
    { at: 'for', tag: 'turn', P: A(RHD.clone().addScaledVector(cf, 7).addScaledVector(cr, -4).add(v3(0, 0.8, 0))), L: A(RHD.clone()), drift: D0, ease: 'out', beats: [B.push('stopped', 0.75, 0.7)] }];
  SH[22] = (tag, lt, T0) => { lk('mcrater', POOL); erupt(T0); const tr = T0 - SET.ERUPT.T0;
    SET.eruptPool(Math.max(sm(0.8, 3.0, tr), sm(W(22, 'lava') - 0.1, W(22, 'up') + 0.3, T0)));
    const ly = tag === 'turn' ? -0.9 * sm(W(22, 'for'), W(22, 'stopped'), T0) : 0;
    caught(lt, T0, { k: 1, face: 'scared', pose: { look: [ly, 0.1] } }); warm(POOL.clone().add(v3(0, 6, 0)), 2.0, v3(0, 2, 5)); };

  // ---------------------------------------------------------------- S35 line 23 "The mountain was a volcano. And it blew."
  // the town wide, the mountain filling the upper frame; CRASH 5 + THE ONE SHAKE on "blew"
  // A2 (fix): the summit sits in the upper middle with sky above it (room for the column), the crash on "blew" is a short one
  // (0.78) so the summit + the fountain stay in frame, and the blast is led by 0.12 s for this shot only (SET.erupt(tr + 0.12)):
  // the flash + the column's first burst are on screen on "blew" (rig blast 75.18 = the word start, but the column needs a few
  // frames to read; nothing later in act 2 depends on the 0.12 s)
  sub[23] = [{ tag: 'blew', P: [1.5, 6, -8], L: [0, 100, -236], drift: DL, ease: 'out', thump: 1.4, riser: 0.45,
    beats: [B.push('volcano', 0.92, 0.8), B.crashIn('blew', 0.78, { lead: -0.06, dur: 0.4 })], shakeAt: 'blew' }];
  SH[23] = (tag, lt, T0) => { lk('mnight', v3(0, 30, -120), T0 < W(23, 'blew') ? 1.32 : 1.1); SET.erupt(T0 - SET.ERUPT.T0 + 0.12, { t: T0 }); E.CUR.fill = 1.5; SET.lantern(v3(7.6, 0, -15), 0, 1); warm(v3(5, 1.5, -18), 4, v3(0, 3, 0)); };

  // ---------------------------------------------------------------- S36 line 24 "Just like fifty years ago, when that kid made the dragon look away."
  // FLASHBACK (mflash): the kid on the rim waving, the dragon turning from the pool to him, the old river spilling
  const KIDR = RIM.clone();
  // HUNT (r1): the kid was behind the sl14 lens (the shot read as a dragon alone): now over the kid's shoulder from behind the
  // crest, the kid waving in the lower corner, the dragon turning to him beyond
  // (r3: the drift push and the orbit about the pool carried the lens past the kid: no drift push here, a smaller orbit away from the
  // rim boulders on the +side (r4: the push ran the lens into one), L between the kid and the dragon)
  // A2 (fix): a SEPIA flashback (mflash24: the crater light, nearly no colour, a brown key + fog) in two beats: the kid's FACE
  // waving on the rim (from over the inner slope, the red-brown sky behind him) through "that kid made", then on "dragon" over his
  // shoulder: the dragon in the pool turning from the lava to him on "look away"
  if (!E.LOOKS.mflash24) E.LOOKS.mflash24 = { ...E.LOOKS.mcrater, redSky: 0.5, sat: 0.34, con: 1.04, bri: 1.1, exp: 1.6, bloomK: 0.3,
    sun: [0xffc080, 2.6, { x: 0.1, y: 0.5, z: -1 }], hemi: [0xe0b880, 0x5a4028, 1.3], fog: [0x6a4a30, 60, 300] };
  sub[24] = [{ tag: 'kid', P: A(KIDR.clone().addScaledVector(toR, -3.4).addScaledVector(sideR, 1.1).add(v3(0, 1.75, 0))), L: A(KIDR.clone().add(v3(0, 1.45, 0))), drift: { ...DF, push: 0 }, ease: 'out', dis: 0.15,
      beats: [B.push('that', 0.85, 0.8)] },
    { at: 'dragon', tag: 'look', P: A(RIM.clone().addScaledVector(toR, 3.6).addScaledVector(sideR, -1.0).add(v3(0, 3.0, 0))), L: A(RIM.clone().lerp(POOL, 0.55).add(v3(0, 3.0, 0))), drift: { ...DF, push: 0 }, ease: 'inOut',
      beats: [B.push('look', 0.94, 0.5)] }];   // HUNT (h1): the 0.8 push ran the lens into the kid's head on "away"
  SH[24] = (tag, lt, T0) => { lk('mflash24', KIDR, tag === 'kid' ? 1.45 : 1); E.CUR.fill = tag === 'kid' ? 1.6 : 0.7; S('t6', KIDR, ryTo(KIDR, POOL), { t: lt, face: 'happy', calm: true, act: [[0, 'wave']], lookAt: tag === 'kid' ? 'cam' : undefined });
    // HUNT (h1): from behind the 'wave' act read as arms at his sides (the kid did not "make the dragon look away"): the right arm
    // up over his head, waving
    if (SET.aim) SET.aim('t6', 'ArmR', 3.1, 0, 0.3 + 0.25 * Math.sin(lt * 9));
    const aw = sm(W(24, 'dragon'), W(24, 'away') + 0.2, T0);
    show(RD, POOL, hd(POOL, KIDR) - 1.3 * (1 - aw), { t: lt, dip: 0.45 * (1 - aw), wing: 0.3 });
    SET.oldRiver.set(0.15 + 0.3 * sm(W(24, 'look'), LS(25), T0), T0); warm(KIDR, 1.6); E.warm.color.set(0xffd8a8); };

  // ---------------------------------------------------------------- S37 / S38 line 25
  // S37 "Lava rolled down, straight at our house," high: the river racing down the slope; "straight": whip to the house
  // S38 "where Mom was sleeping." Mom asleep, the lava glow growing on the glass
  const MW = M.MomWindow;
  // A2 (fix): the river must READ: a high lens over the back of our house looking straight up the street, so the glowing river
  // runs down the frame from the slope toward the roof in the foreground (a slow push down the street on "straight"); then on
  // "where" inside Mom's room, high from the bed's foot: her sleeping face + glasses on the pillow, the lava's orange glow pouring
  // in through the window onto her and the wall (from outside the glass the bed's foot and her body hid her face; from beside the
  // bed her face read upside down)
  sub[25] = [{ tag: 'river', P: [7, 21, 47], L: [0, 4, -62], drift: DL, ease: 'out', dis: 0.15, beats: [B.push('straight', 0.8, 1.0, { lead: -0.1 })] },
    { at: 'where', tag: 'mom', P: [M.MomBed.head.x - 1.45, MW.y + 1.45, M.MomBed.head.z + 0.55], L: [M.MomBed.head.x + 0.05, M.MomBed.head.y + 0.35, M.MomBed.head.z - 0.15], drift: DD, ease: 'out', beats: [B.push('mom', 0.88, 1.0)] }];
  SH[25] = (tag, lt, T0) => { if (tag === 'mom') { lk('mnight', MW, 0.7); const gk = 0.45 + 0.55 * clamp((T0 - W(25, 'where')) / 1.0); SET.momGlow(gk); SET.sleepIn('mom', M.MomBed, lt, { face: 'sleep' });
      // HUNT (fin): sleepIn left her whole body under the bed model's duvet (head y 1.39, the duvet top ~1.6): lifted onto it
      CH.mom.g.position.y += E.SET.momLift ?? 0.3; warm(MW, 22 * gk, v3(0.6, 0.1, 0.7)); E.warm.color.set(0xff7a30); }   // A2: the lava glow pours in through the glass
    else { lk('mnight', v3(0, 8, -40)); erupt(T0); } };

  // ---------------------------------------------------------------- S39 / S40 line 26
  // S39 "Dad gulped and gulped." Dad in the street ahead of the front, a low side angle of the gulps
  // S40 "But it was too much lava for one dragon." a high wide: the river flowing past him toward the house
  const dadSt = lt => show(RD, DADST, PI, { t: lt, dip: 0.8, gulps: { rate: 1.4 }, wing: 0.6, glow: 0.5 });
  // HUNT (r1): a lamp post stood in front of him and his head was cut by the top of the frame: the lens backed off and up
  // A2 (fix): raised and moved upstream of him (the river front lobe glowing in the street between the lens and his face, the
  // ribbon behind it reading as lava, not a dark stain)
  sub[26] = [{ tag: 'gulps', P: [-7.5, 9.5, -12.5], L: [0.2, 3.6, 1.5], drift: D0, ease: 'out', beats: [B.push('gulped#1', 0.85, 0.6)] },
    { at: 'but', tag: 'toomuch', P: [14, 24, 26], L: [0, 1, 6], drift: DF, ease: 'out', beats: [B.crane('dragon', 8, { dur: 0.8 })] }];
  SH[26] = (tag, lt, T0) => { lk('mnight', DADST); erupt(T0); dadSt(lt); };

  // ---------------------------------------------------------------- S41 / S42 line 27
  // S41 "I was so scared, I sneezed." Daniel behind Dad in the street, scared; the smoke sneeze
  // S42 "And this time, it wasn't smoke. It was fire." CRASH 6 "fire": turned 3/4 so the fire crosses the frame
  const TSN2 = W(27, 'sneezed') + 0.05, TFIRE = W(27, 'fire');
  // A2 (fix): the smoke puff is already out on "sneezed" (k from 0.42); on "fire" the jet is out ON the word (k from 0.5), turned
  // 50 deg off the lens axis to screen right, the lens 4.4 u off at his eye line on the +X side (clear of Dad: from -X the lens
  // was inside his body), a short crash (0.8): his 3/4 face left of centre, the fire jet bursting out across the right half. A cool moon key + camera fill keeps his black hair
  // and blue hoodie (the orange warm light turned them brown / grey).
  const QF = v3(0.6, 0, -0.8).normalize(), RF = v3(QF.z, 0, -QF.x), FIRED = QF.clone().multiplyScalar(Math.cos(0.87)).addScaledVector(RF, Math.sin(0.87)).normalize();
  sub[27] = [{ tag: 'scared', P: A(DANST.clone().add(v3(-1.2, 1.7, -3.4))), L: A(DANST.clone().add(v3(0, 1.55, 0))), drift: D0, ease: 'out', beats: [B.push('sneezed', 0.8, 0.4)] },
    { at: 'and', tag: 'fire', P: A(DANST.clone().addScaledVector(QF, 4.4).add(v3(0, 1.8, 0))), L: A(DANST.clone().addScaledVector(FIRED, 1.2).add(v3(0, 1.55, 0))), drift: D0, ease: 'out', beats: [B.crashIn('fire', 0.8, { lead: -0.08, dur: 0.4 })] }];
  SH[27] = (tag, lt, T0) => { lk('mnight', DANST); erupt(T0);
    // HUNT (r2): Dad's tail (heading PI) swept through this lens as an orange plank across the frame: here he turns 0.45 rad so the
    // tail lies off the lens side (he still faces the river)
    show(RD, DADST, PI - 0.45, { t: lt, dip: 0.8, gulps: { rate: 1.4 }, wing: 0.6, glow: 0.5 });
    S('dan', DANST, ryTo(DANST, DANST.clone().add(tag === 'fire' ? FIRED : v3(-1.6, 0, -4))), { t: lt, calm: true, face: 'fright' });
    if (tag === 'scared') { SET.sneeze('dan', T0 - TSN2); DR.sneeze(clamp(0.42 + (T0 - TSN2) / 1.5), { id: 'dan' }); }
    else { SET.sneeze('dan', T0 - TFIRE + 0.12);
      DR.sneeze(clamp(0.5 + (T0 - TFIRE) / 1.3), { id: 'dan', fire: true, scale: 2.3 }); }
    warm(DANST, 1.4, v3(-1.5, 2.4, -2.5)); E.warm.color.set(0xcfdcff); E.CUR.fill = 1.5; coolDan(0.25); };

  // ---------------------------------------------------------------- S43 / S44 line 28
  // S43 "My hands glowed." medium, both arms up, hands glowing (NOT a hand close-up), a low orbit
  // S44 "And I grew wings." from behind: the wings sprouting (dissolve 0.15 mid-move)
  const trK = T0 => T0 < W(28, 'and') ? 0.18 + 0.24 * clamp((T0 - LS(28)) / 1.1) : 0.42 + 0.3 * clamp((T0 - W(28, 'and')) / 1.06);
  sub[28] = [{ tag: 'hands', P: A(DANST.clone().add(v3(-2.2, 0.9, -3.4))), L: A(DANST.clone().add(v3(0, 1.6, 0))), drift: D0, ease: 'out', beats: [B.orbit(0, 25, { dur: 1.0 })] },
    { at: 'and', tag: 'wings', P: A(DANST.clone().add(v3(1.6, 1.6, 3.6))), L: A(DANST.clone().add(v3(0, 1.7, 0))), drift: D0, ease: 'out', dis: 0.15, beats: [B.orbit(0, -20, { dur: 1.0 })] }];
  SH[28] = (tag, lt, T0) => { lk('mnight', DANST); erupt(T0); dadSt(lt); DR.transform(trK(T0), { p: DANST, ry: ryTo(DANST, DANST.clone().add(v3(-1.6, 0, -4))), t: lt });
    warm(DANST, 1.4, v3(-1.5, 2.4, -2.5)); E.warm.color.set(0xcfdcff); E.CUR.fill = 1.5; coolDan(0.25); };   // A2: a cool key (his black hair read brown under the orange)

  // the per-frame wrapper: defaults, then the per-frame staging the shotlist names (footprints on lines 13-16 only; Mia's bed
  // made on every line but 13), then the shot
  const shots = {};
  for (let i = A0; i <= A1; i++) shots[i] = (u, lt, d) => { E.CUR.fill = 0.7;
    if (SET.footprints) SET.footprints.visible = i <= 16; if (SET.miaBedEmpty) SET.miaBedEmpty(false);
    SH[i](E.CUR.tag, lt, E.CUR.T, u); };
  return { lines: [A0, A1], shots, sub };
}
