// s14 "Never Climb the Mountain" - ACT 2 (redo v2): engine lines 15-28 = docs/shotlist.md S29-S59. The flashlight off its hook and
// the climb past the TURN BACK sign, the hot rocks and the red sky, the crater + the huge red dragon rising out of the steam and
// gulping (ONE visible gulp), Mia's face on the ledge, the crack, the slip toward the lens, the SPIN and the catch in one fist (she
// never touches the lava), "Got you, Peanut" eye to eye, no eyebrows + the flour close-up from OUTSIDE his belly + the human-Dad
// memory flash = Dad, the pool rising behind him, THE ERUPTION seen from a panicking town (the one shake), the sepia flashback (the
// kid with a lantern, not waving), the lobed front + our street + Mom asleep under her duvet, Dad's TWO gulps in the street with
// Mia safe on the bakery awning, the terrified sneeze, the fire from the nose and mouth, the hands -> claws, the wings.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [15, 28], shots: { i: fn }, sub: { i: [sub-shots] } })
//
// Hard cuts only (no dissolves). Crash-ins here: "peanut" (20), "dad" (21), "blew" (23), "fire" (27). THE ONE SHAKE: 23 "blew".
// Gulps: one bolus per gulp word (L17 "gulping", L26 "gulped" x2), driven from the word times (no gulps.rate anywhere here).
// Every dragon lens is derived at load from the posed handles (d.headPt / chestPt / palm / mouth / headFwd) at the new sizes.
// Everything is a pure function of story time (no state carried between frames).
import { home } from './sets.js';
export default function act2(E) {
  const { B, v3, PI, SET, S, CH, look, clamp } = E;
  const A0 = 15, A1 = 28;
  E.CAM.cutOffset = 0.03;
  const M = SET.MAP, TM = E.TIMING.timing, DR = SET.dragons, { dad: RD } = DR;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act2: no word ${w} in line ${i}`); };
  const LS = i => TM[i].start;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' }, DL = { v: 0.2, yaw: 0.04, pitch: 0.03, push: 0, mode: 'wander' },
    DS = { v: 0.12, yaw: 0.3, pitch: 0.1, push: 0, mode: 'wander' };                    // small drift, no push (close to a body)
  const A = v => v.toArray ? v.toArray().map(x => +x.toFixed(3)) : v;
  const ryTo = (p, q) => Math.atan2(-(q.x - p.x), -(q.z - p.z));          // R6: ry that makes a character at p face q
  const hd = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);                    // dragon heading (+Z forward) from p to q
  const fw = ry => v3(Math.sin(ry), 0, Math.cos(ry)), rt = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const warm = (p, k = 2.5, off = v3(1.5, 2.5, 2.5)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const cool = (p, k, off) => { warm(p, k, off); E.warm.color.set(0xcfdcff); };       // a cool moon key (black hair stays black)
  const show = (d, p, ry, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(o); return d; };
  const gy = (x, z) => E.gy ? E.gy(x, z) : SET.mtnY(x, z);
  const onG = (x, z, h = 0) => v3(x, gy(x, z) + h, z);
  const PA = u => SET.path.at(u);
  // one swallow per gulp word: 0 -> 1 from the word (- 0.12 s) over dur
  const gulpAt = (T0, w, dur) => { const g = (T0 - w + 0.12) / dur; return g > 0 && g < 1 ? Math.max(1e-3, g) : undefined; };
  const lk = (name, focus, k = 1) => { look(name, focus); if (k !== 1) E.renderer.toneMappingExposure *= k; };
  const erupt = T0 => SET.eruptAt(T0);
  // coolDan(k, kc, ka): scales (this frame) the rigs' orange lights that turn Daniel's black hair brown (erupt14's river front + mid
  // lights and the blast light, the crater light by kc); ka cancels the crater's static second light with a negative copy (ANTI)
  let FL = null; const rigLights = () => { if (FL === null) { FL = []; E.scene.traverse(n => { if (n.isPointLight && (((n.distance === 34 || n.distance === 40) && n.color.getHex() === 0xff6a24) || n.distance === 420)) FL.push(n); }); } return FL; };
  const ANTI = home((() => { const l = new E.THREE.PointLight(0xff7a30, 0, 60, 1.8); l.position.set(M.Mtn.x, M.DragonPool.y + 3, M.Mtn.z + 12); l.visible = false; E.scene.add(l); return l; })(), false);
  const coolDan = (k, kc = 1, ka = 0) => { for (const l of rigLights()) l.intensity *= k; if (SET.craterLight && kc !== 1) SET.craterLight.intensity *= kc;
    if (ka > 0) { ANTI.visible = true; ANTI.intensity = -260 * ka; } };
  // a second, local key light (a SpotLight kept on one subject: the flour patch, Mia's face, the lantern kid). home(.., false):
  // reset() hides it every frame; each shot that uses it switches it on
  const KEY = home((() => { const l = new E.THREE.SpotLight(0xfff0dc, 0, 30, 0.5, 0.6, 1.2); l.visible = false; E.scene.add(l); E.scene.add(l.target); return l; })(), false);
  const key = (from, to, I, col = 0xfff0dc, ang = 0.5) => { KEY.visible = true; KEY.position.copy(from); KEY.target.position.copy(to); KEY.target.updateMatrixWorld(); KEY.intensity = I; KEY.color.set(col); KEY.angle = ang; };

  // =================================================================================================================== THE CRATER
  const LAVA_Y = M.DragonPool.y;                                   // 131 (the pool surface; eruptPool raises it 2.4 at L22-L23)
  const POOL = M.DragonPool.clone().add(v3(0, -1.5, 0)), RIM0 = M.Rim.clone(), RD0 = RIM0.clone().sub(POOL).setY(0).normalize();
  const RIM = onG(RIM0.x - RD0.x * 1.3, RIM0.z - RD0.z * 1.3);   // Daniel on the crest (MAP.Rim is 1.4 down the outer slope)
  const toR = RIM.clone().sub(POOL).setY(0).normalize(), sideR = v3(toR.z, 0, -toR.x);
  if (!E.LOOKS.mcraterDan) E.LOOKS.mcraterDan = { ...E.LOOKS.mcrater, sun: [0xdfe6ff, 2.2, { x: -toR.x * 0.8, y: 0.7, z: -toR.z * 0.8 }], hemi: [0xa8b4d8, 0x4a3a40, 1.3], sat: 1.12, exp: 1.45 };
  const ET = M.EdgeTop, EOUT = POOL.clone().sub(ET).setY(0).normalize(), ESD = v3(EOUT.z, 0, -EOUT.x);
  // ---- Mia's fall (L18 'slip' .. L19 'catch'): ONE continuous slip off the ledge lip out over the lava, a pure function of T0. Her
  // lowest point stays >= 1.5 over the lava (the guard): drop 0.75, out 2.3. The catch point = where the fall ends.
  const TCR = W(18, 'cracked') - 0.15, TSL = W(18, 'slipped') - 0.12, TSP = W(19, 'spun') - 0.08, TC = W(19, 'caught') - 0.05;
  const FALL = { drop: 0.75, fwd: 2.3 };
  const slipK = T0 => T0 < TCR ? 0 : T0 < TSL ? 0.28 * sm(TCR, TSL, T0) : 0.3 + 0.7 * sm(TSL, TC, T0) ** 0.8;
  // ---- Dad's spot: placed so his catch fist (the claw IK'd to AT, a model-space point in front of his right hip) closes exactly
  // where her fall ends: measured at load (the pose is linear in his position). He faces her ledge (catchRy) for the catch and
  // stands turned away (h0 = catchRy + PI) while he drinks: "spun around" is a real half turn.
  const catchRy = hd(POOL, ET), h0 = catchRy + PI;
  const AT = [-2.0, 5.0, 7.0], AT2 = [-1.6, 8.0, 7.2];             // the catch fist / the fist lifted to his face (L20-L22)
  const holdPose = (k, lt, o = {}) => ({ t: lt, twist: -0.4 * (1 - sm(0.0, 0.5, k)), claw: { side: 'R', reach: 0.3 + 0.7 * sm(0.05, 0.6, k), close: sm(0.55, 0.92, k), at: o.at || AT, lift: o.lift || 0 },
    look: o.look || [-0.32 * sm(0.3, 1, k), 0.3 * sm(0.3, 1, k)], neck: { lift: (o.nl ?? -0.15) * sm(0.3, 1, k), yaw: -0.25 * sm(0.3, 1, k) }, wing: o.wing ?? 0.35, flour: 1, singe: 0.85, ...(o.pose || {}) });
  // (at load the cast is not built yet: DP is solved from the dragon alone, her fall end estimated; the small rest is closed by
  // FOFF, measured on the first frame that stages the fall: the fall drifts onto the hold seat over the slip)
  const FEND = ET.clone().addScaledVector(EOUT, FALL.fwd + 0.45).add(v3(0, 0.05, 0));   // her torso at the fall end (estimate)
  let DP = POOL.clone();
  { show(RD, DP, catchRy, holdPose(1, 0)); const pm = RD.palm('R'); const want = FEND.clone().addScaledVector(pm.up, -0.25).add(v3(0, -0.42 * RD.S, 0));
    DP.add(want.sub(pm.p)); RD.g.visible = false; }
  let FOFF = null;
  const fallOff = () => { if (FOFF) return FOFF; const ch = CH.mia; SET.slipOff('mia', ET, EOUT, 1, 0, { face: 'terror', ...FALL }); const a = ch.P.Torso.getWorldPosition(v3());
    show(RD, DP, catchRy, holdPose(1, 0)); DR.holdMia(RD, 'mia', 0, { face: 'scared' }); const b = ch.P.Torso.getWorldPosition(v3()); FOFF = b.sub(a); return FOFF; };
  // Mia slipping (k = slipK): the slip pose + the drift onto the seat
  const slipMia = (T0, lt, face) => { const off = T0 > TSL ? fallOff().clone().multiplyScalar(sm(TSL, TC, T0)) : null;
    SET.slipOff('mia', ET, EOUT, slipK(T0), lt, { face, ...FALL }); if (off) { CH.mia.g.position.add(off); CH.mia.g.updateMatrixWorld(true); } };
  // the catch handles at the catch pose (k 1) and the lifted fist (L20-L22): the lenses are built from them
  show(RD, DP, catchRy, holdPose(1, 0)); const PM = RD.palm('R').p.clone(), RHD = RD.headPt().clone(), RCH = RD.chestPt().clone(), HF1 = RD.headFwd().clone();
  const LIFT = { at: AT2, look: [-0.3, 0.3], nl: -0.15 };   // (review fix) was look [-0.5, 0.55], nl -0.6: her head sat INSIDE his snout (0.4 u from the mouth)
  show(RD, DP, catchRy, holdPose(1, 0, LIFT)); const PM2 = RD.palm('R').p.clone(), RHD2 = RD.headPt().clone(), MO2 = RD.mouth().clone(), HF2 = RD.headFwd().clone();
  show(RD, DP, h0, { t: 0, dip: 0.55, flour: 1, singe: 0.85 }); const MOG = RD.mouth().clone(), HDG = RD.headPt().clone(), HFG = RD.headFwd().clone();
  show(RD, DP, h0, { t: 0, dip: 0.3 }); const RHD0 = RD.headPt().clone(), RCH0 = RD.chestPt().clone(), MOG3 = RD.mouth().clone();
  RD.g.visible = false;
  const cf = fw(catchRy), cr = rt(catchRy), gf = fw(h0), gr = rt(h0);
  const MIDC = DP.clone().lerp(ET, 0.5);

  const SH = {}, sub = {};

  // ---------------------------------------------------------------- S29 / S30 line 15 "So I grabbed a flashlight, and I climbed."
  // S29 'grab': at our front door under the porch lantern, 3/4 front: his arm up at the hook by the door, the torch comes down and
  // clicks ON on "flashlight" (beam + spot); S30 'climb' (at "and"): past the TURN BACK sign, the lens up the path ahead looking down
  // at him, the beam sweeping the ledges, the lit town behind him; orbit on "climbed"
  const DG = onG(0.9, 26.9), DGF = v3(-0.35, 0, -1).normalize(), DGry = ryTo(DG, DG.clone().add(DGF)), DGs = v3(DGF.z, 0, -DGF.x);
  const HOOK = DG.clone().add(v3(0.9, 2.15, 1.0));
  sub[15] = [{ tag: 'grab', P: A(DG.clone().addScaledVector(DGF, 2.5).addScaledVector(DGs, -1.25).add(v3(0, 1.6, 0))), L: A(DG.clone().add(v3(0.25, 1.55, 0.2))), drift: DS, ease: 'out',
      beats: [B.push('flashlight', 0.88, 0.5, { lead: -0.05 })] },
    { at: 'and', tag: 'climb', P: A(PA(0.036).add(v3(0, 2.6, 0)).addScaledVector(v3(1, 0, 0.25).normalize(), 1.2)), L: A(PA(0.008).add(v3(0, 1.0, 0))), trk: ['dan', [0, 1.2, 0], 0.6], drift: D0, ease: 'out',
      beats: [B.orbit('climbed', -20, { dur: 0.8, lead: -0.05 })] }];
  SH[15] = (tag, lt, T0) => { const TF = W(15, 'flashlight');
    if (tag === 'grab') { lk('mnight', DG, 1.05); const ch = S('dan', DG, DGry, { t: lt, face: 'brave', calm: true });
      const down = sm(TF - 0.35, TF - 0.02, T0), on = sm(TF - 0.02, TF + 0.06, T0);
      // the arm up at the hook beside the door -> down and forward (the beam ahead of him onto the porch steps)
      SET.aim('dan', 'ArmR', 2.55 - 1.95 * down, 0, 0.55 - 0.47 * down); SET.aim('dan', 'ArmL', 0.08, 0, -0.06);
      const dir = down < 0.5 ? HOOK.clone().sub(SET.handEnd('dan', 'ArmR')).normalize() : DGF.clone().add(v3(0, -0.45, 0)).normalize();
      SET.flashlight('dan', 'ArmR', { dir, on, len: 8 }); SET.lantern(DG.clone().add(v3(1.9, 0, 0.9)), 0, 1);
      warm(DG, 2.6, v3(1.4, 2.6, 1.2)); E.CUR.fill = 1.2; E.CUR.townMode = 'sleep'; }
    else { lk('mnight', PA(0.01), 1.1); const go = clamp((T0 - W(15, 'and') + 0.4) / 2.2);
      SET.hike('dan', PA(-0.004), PA(0.017), go, lt, { flash: true, on: 1, at: PA(0.04).add(v3(Math.sin(lt * 2.2) * 1.6, 0, 0)), face: 'brave', len: 9 });
      warm(PA(0.01), 2.4, v3(1.5, 2.4, -2.5)); E.CUR.fill = 1.3; } };

  // ---------------------------------------------------------------- S31 / S32 line 16 "The rocks got hotter. The sky turned red."
  // S31 'hot': low beside his sneakers on the hot path (the glowing cracks, the vents' steam, the hot rocks), Daniel wiping his brow,
  // his face 3/4; S32 'sky' (at "the"#1): a snap pull-out + crane up: Daniel on the switchback under the sky turning red (RED2 fades up
  // "sky" .. "red"), the town lights far below
  const HP = PA(0.305), HF = PA(0.315).sub(PA(0.295)).setY(0).normalize(), HS = v3(HF.z, 0, -HF.x);
  sub[16] = [{ tag: 'hot', P: A(HP.clone().addScaledVector(HF, 1.7).addScaledVector(HS, -1.1).add(v3(0, 0.45, 0))), L: A(HP.clone().addScaledVector(HF, -0.3).add(v3(0, 1.15, 0))), trk: ['dan', [0, 1.2, 0], 0.45], drift: DS, ease: 'out',
      beats: [B.push('hotter', 0.9, 0.5)] },
    { at: 'the', tag: 'sky', P: A(HP.clone().addScaledVector(HF, 2.6).addScaledVector(HS, 1.6).add(v3(0, 1.8, 0))), L: A(HP.clone().add(v3(0, 1.0, 0))), drift: D0, ease: 'out',
      beats: [B.pullOut('sky', 3.0, 16, { dur: 0.8, lead: -0.08 })] }];
  // a second copy of world14's red dome, this shot only (home(.., false): reset() hides it), fading up from "sky" to just after "red"
  const RED2 = SET.redSky ? home((() => { const d = SET.redSky.clone(); const T = E.THREE;
      const tx = E.canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(120,20,20,0)'); gr.addColorStop(0.12, 'rgba(120,22,24,0.35)');
        gr.addColorStop(0.3, 'rgba(165,34,28,0.7)'); gr.addColorStop(0.45, 'rgba(205,58,32,0.85)'); gr.addColorStop(0.5, 'rgba(235,96,44,0.9)'); gr.addColorStop(1, 'rgba(120,30,20,0.9)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
      d.material = new T.MeshBasicMaterial({ map: tx, side: T.BackSide, transparent: true, depthWrite: false, fog: false }); d.renderOrder = -1; d.visible = false; d.scale.setScalar(0.995); E.scene.add(d); return d; })(), false) : null;
  SH[16] = (tag, lt, T0) => { lk(T0 > W(16, 'sky') - 0.2 ? 'mpath' : 'mnight', HP, 1.1); E.CUR.fill = 1.5; if (SET.mtnHeat) SET.mtnHeat(1.6);
    if (RED2) { const k = sm(W(16, 'sky') - 0.1, W(16, 'red') + 0.25, T0); RED2.visible = k > 0.001; RED2.material.opacity = 0.85 * k; RED2.position.copy(SET.redSky.position); }
    const k = clamp(0.25 + (T0 - LS(16)) * 0.11);
    SET.hike('dan', PA(0.295), PA(0.315), k, lt, { flash: true, at: PA(0.33), face: 'fright', wipe: tag === 'hot' ? sm(0.25, 0.6, lt) * (1 - sm(0.95, 1.25, lt)) : 0 });
    warm(HP, 2.2, v3(1.5, 2.4, 2.5)); };

  // ---------------------------------------------------------------- S33 / S34 / S35 line 17
  // S33 'rim': over Daniel's shoulder (crouched on the crest, a cool moon rim on his hair): the bowl and the pool, push on "lava";
  // across the pool a dark shape in the steam (Dad with his head down in the lava, sil 0.6).
  // S34 'rise' (at "and"): low over the lava, 3/4 in front of him: Dad lifts out of the steam into the lava light ("huge" .. "red").
  // S35 'gulp' (at "gulping"): side 3/4 at jaw height, the pool in the lower third: the head dips, the jaw opens, the lava stream goes
  // INTO the mouth, ONE bolus down the throat, the belly glows. Push on "down". (flour 1 but his chest stays shadowed by the dip.)
  const TGU = W(17, 'gulping');
  const crater = (lt, T0, tag) => { let dip = 0.55, sil = 0, gulp;
    if (tag === 'rim' || tag === 'bowl') { dip = 0.88; sil = 0.3; }
    else if (tag === 'rise') { const u = sm(W(17, 'huge') - 0.1, W(17, 'red') + 0.35, T0); dip = 0.88 - 0.68 * u; sil = 0.6 * (1 - sm(W(17, 'huge'), W(17, 'red') + 0.2, T0)); }
    // (review fix) dip 0.55 put the whole snout under the surface: the lava going INTO the mouth never showed. A shallow dip (the
    // jaw just over the pool) so the stream rises into the open mouth, then the bolus down the throat
    else { dip = 0.15 + 0.15 * sm(TGU - 0.45, TGU - 0.05, T0); gulp = gulpAt(T0, TGU, 0.85); }
    show(RD, DP, h0, { t: lt, dip, gulp, lavaY: LAVA_Y, sil, wing: 0.3, smoke: 0.25, flour: 1, singe: 0.85, mouthGlow: tag === 'gulp' ? 0 : 0.4, glow: 0.3 });
    if (tag !== 'gulp' && SET.craterWisps) SET.craterWisps(lt, 1.4); };
  const rimDan = (lt, face = 'shock', cr = 0.6) => { const ch = S('dan', RIM, ryTo(RIM, DP), { t: lt, face, calm: true }); if (cr) SET.bend('dan', 0.3 * cr); return ch; };
  const RIS = DP.clone().addScaledVector(gf, 11.5).addScaledVector(gr, -5).setY(LAVA_Y + 2.6);
  const GSD = gr.clone().multiplyScalar(gr.dot(POOL.clone().sub(DP)) >= 0 ? 1 : -1), GPD = POOL.clone().sub(DP).setY(0).normalize(), GUL = MOG.clone().addScaledVector(GPD, 7.5).addScaledVector(GSD, 3.5).setY(LAVA_Y + 3.8);
  // (review fix) 'rim' alone never showed the hole: his face on the crest to "giant", then 'bowl' over his shoulder down into the
  // crater (the pool, the steam, the dark shape of Dad drinking) for "giant hole full of glowing lava"
  sub[17] = [{ tag: 'rim', P: [9.85, 139.3, -224.95], L: [10.23, 139.35, -223.09], drift: D0, ease: 'out', riser: 0.5 },
    { at: 'giant', tag: 'bowl', P: A(RIM.clone().addScaledVector(toR, 3.0).addScaledVector(sideR, 0.8).add(v3(0, 3.2, 0))), L: A(POOL.clone().add(v3(0, 1, 0))), drift: DS, ease: 'out',
      beats: [B.push('lava', 0.9, 0.9)] },
    { at: 'and', tag: 'rise', P: A(RIS), L: A(RCH0.clone().lerp(RHD0, 0.35)), drift: DS, ease: 'out', beats: [B.crane('red', 6, { dur: 0.8 })] },
    // (review fix) was from in front (his straight-front face, the snout into the lava): a side view at jaw height over the pool
    { at: 'gulping', tag: 'gulp', P: A(MOG3.clone().addScaledVector(gf, 2.5).addScaledVector(GSD, 7.5).add(v3(0, 0.4, 0))), L: A(MOG3.clone().addScaledVector(gf, -1.5).add(v3(0, -0.2, 0))), drift: DS, ease: 'out', beats: [B.push('down', 0.9, 0.5)] }];
  SH[17] = (tag, lt, T0) => { lk(tag === 'rim' ? 'mcraterDan' : 'mcrater', tag === 'rim' ? RIM : DP, tag === 'rim' ? 1.2 : 1.08); crater(lt, T0, tag);
    rimDan(lt, tag === 'rim' ? 'fright' : 'shock', tag === 'rim' ? 0.55 : 0.6);
    // (review fix) the rim close-up had brown hair + brown jeans (the rig's orange lights): the same cool key as L21 'dan'
    if (tag === 'rim') { cool(RIM, 1.7, v3(0, 2.4, 0).addScaledVector(toR, -2.2)); E.CUR.fill = 1.5; coolDan(1, 0.3, 0.75); }
    else if (tag === 'bowl') { cool(RIM, 1.4, v3(0, 2.6, 0).addScaledVector(toR, 1.6)); E.CUR.fill = 1.2; }
    else warm(RHD0, 2.2, v3(0, 4, 0).addScaledVector(gf, 6)); };

  // ---------------------------------------------------------------- S36 / S37 / S38 line 18
  // S36 'edge': over the lava IN FRONT of her at chest height (her FACE): SET.edgePeek on the lip (bowed, hands on her knees, the
  // teddy hugged, head tipped up), a cool key on her face (her hair stays brown); push on "edge".
  // S37 'crack' (at "the"#1): a low insert on the ledge: the crack runs (SET.edgeCrack), debris, the outer slab tilts on "cracked";
  // her sneakers in the top of the frame. S38 'slip' (at "she"): low from the lava side looking up: the teeter, arms windmilling, then
  // she falls BACK toward the lens, the lava below. Her lowest point stays >= 1.5 over the lava.
  const miaEdge = (T0, lt) => { const k = slipK(T0), f = SET.edgeCrack(clamp((T0 - TCR) / 1.4)), P = T0 < TSL ? ((f && f.p) || ET) : ET;
    slipMia(T0, lt, T0 < TCR ? 'happy' : T0 < TSL ? 'shock' : 'terror');
    if (T0 < TSL + 0.15) SET.teddy('mia', 'ArmR'); return P; };
  sub[18] = [{ tag: 'edge', P: A(ET.clone().addScaledVector(EOUT, 2.5).addScaledVector(ESD, 0.55).add(v3(0, 1.0, 0))), L: A(ET.clone().add(v3(0, 0.95, 0))), drift: DS, ease: 'out', beats: [B.push('edge', 0.86, 0.6)] },
    // (review fix) the old low insert looked at the outer lip: only her sneakers + the teddy. Now ALONG the break line (1.25 u in from
    // the lip): the glowing split opens across the frame, her sneakers on the outer slab, the slab tilting on "cracked"
    { at: 'the', tag: 'crack', P: A(ET.clone().addScaledVector(EOUT, -1.25).addScaledVector(ESD, 2.4).add(v3(0, 1.0, 0))), L: A(ET.clone().addScaledVector(EOUT, -1.25).add(v3(0, 0.25, 0))), drift: DS, ease: 'out',
      beats: [B.push('cracked', 0.85, 0.35)] },
    { at: 'she', tag: 'slip', P: A(ET.clone().addScaledVector(EOUT, 3.1).addScaledVector(ESD, -0.6).add(v3(0, 2.1, 0))), L: A(ET.clone().addScaledVector(EOUT, 1.0).add(v3(0, 0.9, 0))),   // (final pass, director: her FACE in the slip) above her face, she falls back toward the lens trk: ['mia', [0, 0.6, 0], 0.5], drift: DS, ease: 'out',
      beats: [B.crane('slipped', -6, { dur: 0.5 })] }];
  SH[18] = (tag, lt, T0) => { lk('mcrater', ET, tag === 'slip' ? 1.05 : 1.05); show(RD, DP, h0, { t: lt, dip: 0.55, wing: 0.3, smoke: 0.2, flour: 1, singe: 0.85, mouthGlow: 0.5, glow: 0.4 });
    miaEdge(T0, lt);
    // the cool key on her face from the lens side (her hair brown, not ginger), the lava light from below stays
    key(ET.clone().addScaledVector(EOUT, 3).addScaledVector(ESD, 1).add(v3(0, 2.6, 0)), ET.clone().add(v3(0, 1, 0)), tag === 'slip' ? 7 : 60, 0xdfe6ff, 0.45);   // (final pass) slip key 18 -> 7: her face was blown white
    cool(ET, 1.6, v3(0, 2.4, 0).addScaledVector(EOUT, 2.2)); E.CUR.fill = 1.3; coolDan(1, 0.75); };

  // ---------------------------------------------------------------- S39 / S40 line 19 "The dragon spun around and caught her in one claw."
  // S39 'spin': a wide from the crater wall: Dad's whole body yaws h0 -> catchRy ("spun" .. "around" + 0.3), the tail sweeping and
  // the wings flaring, Mia in the air falling beside him. S40 'catch' (at "and"): a medium on the claw from the palm side, Mia big:
  // the fist closes round her (DR.holdMia's contact grip: no clipping) on "caught". She never touches the lava.
  const spinK = T0 => sm(TSP, W(19, 'around') + 0.3, T0);
  const catchK = T0 => sm(TSP + 0.1, TC, T0);
  const dadCatch = (lt, T0, o = {}) => { const s = o.k ?? spinK(T0), ry = h0 + (catchRy + 2 * PI - h0) * s, k = o.k ?? catchK(T0);
    const wingF = Math.sin(PI * s) * 0.55;
    return show(RD, DP, ry, holdPose(k, lt, { wing: 0.35 + wingF, pose: { tailYaw: -0.8 * Math.sin(PI * s) } })); };
  // Mia: falling (slipOff k) until TC - 0.12, then blended onto the hold over 0.12 s (the fall end = the hold: measured above)
  const miaFall = (T0, lt) => { const w = sm(TC - 0.14, TC, T0);
    if (w >= 1) { DR.holdMia(RD, 'mia', lt, { face: 'scared' }); return; }
    slipMia(T0, lt, 'terror');
    if (w > 0) { const ch = CH.mia, p0 = ch.g.position.clone(), q0 = ch.g.quaternion.clone(); DR.holdMia(RD, 'mia', lt, { face: 'scared' });
      const p1 = ch.g.position.clone(), q1 = ch.g.quaternion.clone(); ch.g.position.copy(p0).lerp(p1, w); ch.g.quaternion.copy(q0).slerp(q1, w); ch.g.updateMatrixWorld(true); } };
  const SPW = MIDC.clone().addScaledVector(EOUT, 9).addScaledVector(ESD, ESD.dot(cr) > 0 ? -13 : 13).setY(MIDC.y + 7);
  sub[19] = [{ tag: 'spin', P: A(SPW), L: A(MIDC.clone().lerp(DP, 0.45).setY(LAVA_Y + 5.6)), drift: DS, ease: 'out', beats: [B.push('around', 0.88, 0.6)] },
    { at: 'and', tag: 'catch', P: A(PM.clone().addScaledVector(cf, 4.2).addScaledVector(cr, 1.4).add(v3(0, 1.0, 0))), L: A(PM.clone().add(v3(0, 0.7, 0))), drift: DS, ease: 'out',
      beats: [B.push('caught', 0.75, 0.5, { lead: -0.1 })] }];
  SH[19] = (tag, lt, T0) => { lk('mcrater', MIDC, 1.05); dadCatch(lt, T0); miaFall(T0, lt);
    SET.edgeCrack(1); key(PM.clone().addScaledVector(cf, 4).addScaledVector(cr, 2).add(v3(0, 3, 0)), PM.clone().add(v3(0, 0.8, 0)), tag === 'catch' ? 30 : 70, 0xe6ecff, 0.3);
    warm(PM, 2.0, v3(0, 3, 0).addScaledVector(cf, 3)); E.CUR.fill = 1.2; };

  // ---------------------------------------------------------------- S41 line 20 "Got you, Peanut." CRASH 3 "peanut"
  // a close two-shot: his eye + snout 3/4 on the left (the whole head in frame), Mia in the lifted fist on the right, looking at
  // each other; a soft jaw on "peanut"; crash k 0.75 so the head stays in frame
  const TWO = RHD2.clone().lerp(PM2, 0.45), TWD = PM2.clone().sub(RHD2).setY(0).normalize(), TWN = v3(-TWD.z, 0, TWD.x);
  if (TWN.dot(cf) < 0) TWN.negate();
  const MHL = PM2.clone().add(v3(-0.15, 0.75, 0.2));                 // her head in the lifted fist (measured: palm + this)
  sub[20] = [{ tag: 'peanut', P: A(MHL.clone().addScaledVector(cf, 5.6).addScaledVector(cr, 1.8).add(v3(0, 0.3, 0))), L: A(MHL.clone().add(v3(0, 0.6, 0))), drift: DS, ease: 'out',
    beats: [B.crashIn('peanut', 0.88, { lead: -0.08 })] }];
  const lifted = (lt, T0, o = {}) => { show(RD, DP, catchRy, holdPose(1, lt, { ...LIFT, look: o.look || LIFT.look, pose: o.pose }));
    DR.holdMia(RD, 'mia', lt, { face: o.face || 'happy' }); };
  SH[20] = (tag, lt, T0) => { lk('mcrater', TWO, 1.08); lifted(lt, T0, { face: 'happy', look: [-0.45, 0.42], pose: { jaw: 0.18 * sm(W(20, 'peanut') - 0.1, W(20, 'peanut') + 0.15, T0), squint: 0.25, gaze: [0, 0.35] } });
    key(TWO.clone().addScaledVector(TWN, 5).add(v3(0, 4, 0)), TWO, 80, 0xfff0e0, 0.5); warm(TWO, 1.8, v3(0, 3, 0).addScaledVector(TWN, 4)); E.CUR.fill = 1.2; };

  // ---------------------------------------------------------------- S42 / S43 / S44 / S45 line 21 "The dragon had no eyebrows and flour on its chest. It was Dad."
  // S42 'brows': Daniel's POV from the crest, a 3/4 close-up of the head: the bald singed brow shelf (singe 0.85); push on "eyebrows".
  // S43 'flour' (at "and"): a close-up of the flour patch from OUTSIDE his belly (the lens 4 u out along the chest normal, checked
  // clear of his body), a warm key so the white reads on the crimson; a slow tilt up from "chest".
  // S44 'memory' (at "it"): a flash insert, the bedroom at 11:59 in the warm grade: human Dad's floury apron in the L5 kiss pose,
  // tilting up to his face (moustache, yellow shirt); CRASH 4 on "dad". S45 'dan' (at "dad" + 0.24): Daniel on the crest, 3/4, cool
  // moon key: shock -> cry_smile.
  const BHF = HF1.clone().setY(0).normalize(), BHS = v3(BHF.z, 0, -BHF.x);
  const BRP = RHD.clone().addScaledVector(BHF, 4.4).addScaledVector(BHS, BHS.dot(cr) > 0 ? -3.2 : 3.2).add(v3(0, 1.0, 0));
  const CHN = cf.clone(), FLP = RCH.clone().addScaledVector(CHN, 7.0).addScaledVector(cr, 2.5).add(v3(0, 1.5, 0));
  const BM0 = M.BedMia, BR = (x, z, y) => SET.bedroomToWorld(x, z, y);
  sub[21] = [{ tag: 'brows', P: A(BRP), L: A(RHD.clone().add(v3(0, 0.35, 0))), drift: DS, ease: 'out', beats: [B.push('eyebrows', 0.88, 0.6)] },
    { at: 'and', tag: 'flour', P: A(FLP), L: A(RCH.clone().add(v3(0, 1.5, 0))), drift: { ...DS, yaw: 0.15 }, ease: 'out',
      beats: [{ at: 'chest', tilt: 9, dur: 0.6, ease: 'inOut' }] },
    { at: 'it', tag: 'memory', P: [295.2, 1.6, 10.05], L: [295.36, 0.95, 7.95], drift: 0, ease: 'out', thump: 1.3,
      beats: [{ at: 'it', tilt: 12, dur: 0.22, ease: 'out' }, B.crashIn('dad', 0.72, { lead: -0.04, dur: 0.22 })] },
    { at: (W(21, 'dad') + 0.24 - LS(21)) / (LS(22) - LS(21)), tag: 'dan', P: A(RIM.clone().addScaledVector(toR, -1.9).addScaledVector(sideR, 0.8).add(v3(0, 1.75, 0))), L: A(RIM.clone().add(v3(0, 1.5, 0))), drift: DS, ease: 'out',
      beats: [B.push(0.25, 0.9, 0.5)] }];
  SH[21] = (tag, lt, T0) => {
    if (tag === 'memory') { lk('mhome', BM0.p, 1.15); SET.bedClock.set('11:59'); SET.kissGoodnight('dad', 'mia', BM0, 1, lt, { side: 1 }); SET.lieIn14('dan', M.BedDan, lt, { face: 'normal' });
      warm(BR(-8.0, -3.5, 2.4), 3.0, v3(0, 0.6, 0)); E.warm.color.set(0xffd8a0); return; }
    lk(tag === 'dan' ? 'mcraterDan' : 'mcrater', tag === 'dan' ? RIM : RHD, tag === 'dan' ? 1.3 : 1.05);
    lifted(lt, T0, { face: 'happy', look: tag === 'brows' ? [-0.25, 0.4] : LIFT.look });
    if (tag === 'dan') { S('dan', RIM, ryTo(RIM, DP), { t: lt, face: T0 > W(21, 'dad') + 0.55 ? 'cry_smile' : 'shock', calm: true, lookAt: RHD2 });
      cool(RIM, 1.7, v3(0, 2.4, 0).addScaledVector(toR, -2.2)); E.CUR.fill = 1.6; coolDan(1, 0.3, 0.75); }
    else if (tag === 'flour') { key(RCH.clone().addScaledVector(CHN, 5).addScaledVector(cr, 3).add(v3(0, 3, 0)), RCH, 18, 0xfff2e0, 0.35); warm(RCH, 1.0, v3(0, 1, 0).addScaledVector(CHN, 3)); }
    else { key(RHD.clone().addScaledVector(BHF, 5).add(v3(0, 4, 0)), RHD, 110, 0xfff0e0, 0.45); warm(RHD, 2.0, v3(0, 2, 0).addScaledVector(BHF, 4)); } };

  // ---------------------------------------------------------------- S46 / S47 line 22 "But behind him, the lava bubbled up. For one second, he'd stopped gulping."
  // S46 'bubble': 3/4 front, a little high: Dad looks down tenderly at Mia in his fist (not at the lens); behind him the pool rises
  // (SET.eruptPool), crust plates split, the glow climbs his back; crane on "bubbled". S47 'turn' (at "for"): a 3/4 close-up: his eyes go
  // wide (lids 1) and the head turns back to the pool on "stopped". No gulps on this line.
  const BUB = RHD2.clone().addScaledVector(cr, 9).addScaledVector(cf, 4).add(v3(0, 2.0, 0));
  const TRN = RHD2.clone().addScaledVector(HF2.clone().setY(0).normalize(), 4.8).addScaledVector(cr, -3.4).add(v3(0, 0.6, 0));
  sub[22] = [{ tag: 'bubble', P: A(BUB), L: A(RHD2.clone().lerp(PM2, 0.4).add(v3(0, -0.8, 0))), drift: D0, ease: 'out', beats: [B.crane('bubbled', 8, { dur: 0.9 })] },
    { at: 'for', tag: 'turn', P: A(TRN), L: A(RHD2.clone().add(v3(0, 0.1, 0))), drift: DS, ease: 'out', beats: [B.push('stopped', 0.82, 0.6)] }];
  SH[22] = (tag, lt, T0) => { lk('mcrater', DP, 1.05); erupt(T0); const tr = T0 - SET.ERUPT.T0;
    SET.eruptPool(Math.max(sm(0.8, 3.0, tr), sm(W(22, 'lava') - 0.1, W(22, 'up') + 0.3, T0)));
    const tu = tag === 'turn' ? sm(W(22, 'stopped') - 0.1, W(22, 'stopped') + 0.45, T0) : 0;
    lifted(lt, T0, { face: 'scared', look: [LIFT.look[0] + 1.2 * tu, LIFT.look[1] - 0.65 * tu], pose: { lids: 1, squint: tag === 'bubble' ? 0.3 : 0, gaze: [0.15 * tu, 0] } });
    key(RHD2.clone().addScaledVector(cf, 6).addScaledVector(cr, -4).add(v3(0, 4, 0)), RHD2, 80, 0xfff0e0, 0.5); warm(POOL.clone().add(v3(0, 6, 0)), 2.0, v3(0, 2, 5)); };

  // ---------------------------------------------------------------- S48 line 23 "The mountain was a volcano, and it blew."
  // a hard cut down to the town street: the lens low in the street looking north to the summit over a panicking crowd (TOWN t1-t4 in
  // the foreground looking up and pointing, the panic runners beyond); the glow builds on "volcano" (a tilt up: safe on a far L); on
  // "blew" the eruption (billows, fountain, bombs), CRASH 5 (k 0.8) and THE ONE SHAKE. The blast is led 0.12 s here so the flash and
  // the column's first burst are on screen on "blew".
  // (review fix) the four townsfolk stood with their backs to the lens at the frame edges (one blonde back of a head): now two
  // pointers turned 3/4 to the lens (their faces read, the arm up at the summit) + three running AT the lens down the middle of
  // the street, away from the mountain (faces, fright), with the town's panic runners on the sidewalks behind them. No wrap: the
  // runners start at z0 and cover sp * 2 s, ending > 2.5 u short of the lens.
  const TWNP = [[-2.0, -17.5, 1, 0, 0.4], [2.4, -19.5, 1, 0, -0.4]], CAM23 = v3(0.4, 2.1, -6.4);
  const TRUN = [['t3', -0.9, -27, 4.4], ['t4', 1.3, -31, 4.8], ['t5', 0.3, -22, 3.6]];
  sub[23] = [{ tag: 'blew', P: [0.4, 2.1, -6.4], L: [0, 62, -236], drift: { v: 0.05, yaw: 0.004, pitch: 0.003, push: 0, mode: 'wander' }, ease: 'out', thump: 1.4, riser: 0.45,
    beats: [{ at: 'volcano', tilt: 5, dur: 0.8, ease: 'inOut' }, B.crashIn('blew', 0.8, { lead: -0.06, dur: 0.4 })], shakeAt: 'blew' }];
  SH[23] = (tag, lt, T0) => { lk('mnight', v3(0, 30, -120), T0 < W(23, 'blew') ? 1.3 : 1.08); SET.erupt(T0 - SET.ERUPT.T0 + 0.12, { t: T0 }); E.CUR.fill = 1.5;
    const MT = v3(0, 120, -238), blown = T0 > W(23, 'blew');
    TWNP.forEach(([x, z, pt, sc, turn], i) => { const id = 't' + (i + 1), p = onG(x, z); S(id, p, ryTo(p, CAM23) + turn, { t: lt + i * 1.7, face: 'fright', lookAt: MT, point: pt && !blown ? 1 : 0, scared: sc || blown ? 1 : 0, calm: false }); });
    TRUN.forEach(([id, x, z0, sp], i) => { const d = sp * (T0 - LS(23)), p = onG(x, z0 + d); S(id, p, PI, { t: lt + i * 0.9, walk: (T0 + i) * 9, dist: d, run: 1, amp: 1.2, face: 'fright', calm: false }); });
    E.CUR.townMode = 'panic'; warm(v3(0, 1.5, -14), 3.2, v3(0, 3, 3)); };

  // ---------------------------------------------------------------- S49 / S50 line 24 "Just like 50 years ago, when that kid made the dragon look away."
  // mflash24 sepia, hard cuts in and out. S49 'kid': the kid (t6) on the rim, 3/4 front, holding up a lantern and calling out: scared,
  // NOT waving. S50 'look' (at "dragon"): over the kid's shoulder: the dragon (sil 0.35) turns his head from the pool to the kid on
  // "look away", and the pool rises behind him.
  const KIDR = RIM.clone();
  if (!E.LOOKS.mflash24) E.LOOKS.mflash24 = { ...E.LOOKS.mcrater, redSky: 0.6, sat: 0.88, con: 1.06, bri: 1.04, exp: 1.42, bloomK: 0.3,   // (final pass, director: 'grey washed-out filter -> normal colour') a warm memory grade in colour
    sun: [0xffc080, 2.6, { x: 0.1, y: 0.5, z: -1 }], hemi: [0xe0b880, 0x5a4028, 1.3], fog: [0x6a4a30, 60, 300] };
  // the kid's hand lantern (the town's t14_town_handlantern model, or a small glowing box), this act only
  const HL = home((() => { const T = E.THREE, g = new T.Group(); g.name = 'KidLantern';
    const src = E.G && E.G.t14_town_handlantern; if (src && src.scene) { const m = src.scene.clone(true); g.add(m); }
    else { const b = new T.Mesh(new T.BoxGeometry(0.25, 0.36, 0.25), new T.MeshStandardMaterial({ color: 0x3a2a1a, emissive: 0xffa040, emissiveIntensity: 1.2 })); b.position.y = -0.25; g.add(b); }
    const l = new T.PointLight(0xffb060, 0, 9, 1.6); l.position.y = -0.25; g.add(l); g.userData.l = l; g.visible = false; E.scene.add(g); return g; })(), false);
  const kidPose = (lt, toLens) => { const ch = S('t6', KIDR, ryTo(KIDR, DP), { t: lt, face: 'fright', calm: true, lookAt: toLens ? 'cam' : RHD0 });
    SET.aim('t6', 'ArmR', 2.4 + 0.08 * Math.sin(lt * 5), 0, 0.25); SET.aim('t6', 'ArmL', 0.9 + 0.1 * Math.sin(lt * 3.3), 0, -0.4);
    const hp = SET.handEnd('t6', 'ArmR'); HL.visible = true; HL.position.copy(hp).add(v3(0, -0.05, 0)); HL.rotation.set(0, ch.g.rotation.y, 0); HL.userData.l.intensity = 14; return ch; };
  sub[24] = [{ tag: 'kid', P: A(KIDR.clone().addScaledVector(toR, -2.9).addScaledVector(sideR, 1.3).add(v3(0, 1.55, 0))), L: A(KIDR.clone().add(v3(0, 1.55, 0))), drift: DS, ease: 'out',
      beats: [B.push('that', 0.86, 0.8)] },
    { at: 'dragon', tag: 'look', P: A(KIDR.clone().addScaledVector(toR, 2.2).addScaledVector(sideR, -1.0).add(v3(0, 2.6, 0))), L: A(KIDR.clone().lerp(DP, 0.6).add(v3(0, 5.0, 0))), drift: DS, ease: 'inOut',
      beats: [B.push('look', 0.94, 0.5)] }];
  SH[24] = (tag, lt, T0) => { lk('mflash24', KIDR, tag === 'kid' ? 1.12 : 1.1); E.CUR.fill = tag === 'kid' ? 1.1 : 0.8; kidPose(lt, tag === 'kid');
    const aw = sm(W(24, 'look') - 0.1, W(24, 'away') + 0.25, T0), hk = hd(DP, KIDR);
    show(RD, DP, hk - 1.4 * (1 - aw), { t: lt, dip: 0.6 * (1 - aw), sil: 0.35, wing: 0.3, look: [0, 0.1 * aw], flour: 0, singe: 0 });
    SET.eruptPool(0.25 + 0.45 * sm(W(24, 'look'), LS(25), T0)); warm(KIDR, 1.6, v3(0, 2.2, 0).addScaledVector(toR, -2)); E.warm.color.set(0xffd8a8); };

  // ---------------------------------------------------------------- S51 / S52 / S53 line 25 "Lava rolled down, straight at our house, where Mom was sleeping."
  // S51 'flow': high over the lower slope: the lobed front (toes, crust plates, banks) meanders down the gully; push on "rolled".
  // S52 'street' (at "straight"): low in OUR street at z 23 looking north: the front coming in at the street's end, villagers running
  // past the lens, our porch rail in the right foreground; push on "house". S53 'mom' (at "where"): Mom asleep UNDER her duvet, 3/4 from
  // the pillow side; the window behind her going orange (momGlow capped 0.7, a cool fill: not a salmon room).
  const MW = M.MomWindow, MB = M.MomBed;
  sub[25] = [{ tag: 'flow', P: [16, 34, -72], L: [0, 12, -118], drift: DF, ease: 'out', beats: [B.push('rolled', 0.85, 0.8)] },
    { at: 'straight', tag: 'street', P: [2.6, 1.55, 23.2], L: [0.4, 2.6, -40], drift: DF, ease: 'out', beats: [B.push('house', 0.9, 0.5)] },
    { at: 'where', tag: 'mom', P: [MB.head.x - 0.75, MB.head.y + 1.85, MB.head.z + 1.6], L: [MB.head.x - 0.55, MB.head.y + 0.35, MB.head.z], drift: DD, ease: 'out', beats: [B.push('mom', 0.9, 1.0)] }];
  SH[25] = (tag, lt, T0) => {
    if (tag === 'mom') { lk('mnight', MW, 0.95); const gk = 0.7 * (0.45 + 0.55 * clamp((T0 - W(25, 'where')) / 1.0)); SET.momGlow(gk);
      // (review fix) the hand-made duvet ran off the FOOT of the bed (its ry was along +f) and her body was lifted 0.32 over it: her
      // shirt and jeans showed. cast14's own SET.sleepIn (lieIn + the duvet to her shoulders, as Mia's bed in L5 / L9)
      SET.sleepIn('mom', MB, lt, { face: 'sleep', headY: 0.45, duvet: false });
      { const f = MB.head.clone().sub(MB.p).setY(0).normalize(), foot = MB.p.clone().addScaledVector(f, -(MB.len ?? 3.2) * 0.5 + 0.1), sc = CH.mom.sc;
        const len = MB.head.clone().sub(foot).dot(f) - 0.62;        // up to her shoulders, her face on the pillow clear
        SET.duvet14(foot.clone().setY(MB.p.y + 0.01), Math.atan2(-f.x, -f.z), len, 1, { w: Math.min((MB.w ?? 1.6) - 0.06, 4.6 * sc), h: (1.0 * sc + 0.1) / 0.3, pink: false }); }
      warm(MW, 14 * gk, v3(0.6, 0.1, 0.7)); E.warm.color.set(0xff7a30);
      key(MB.head.clone().add(v3(1.6, 2.6, 1.2)), MB.head.clone().add(v3(0, 0.4, 0)), 18, 0xb8c8ff, 0.6); return; }
    lk('mnight', tag === 'flow' ? v3(0, 8, -100) : v3(0, 2, 0), tag === 'street' ? 1.15 : 1.05); erupt(T0); E.CUR.townMode = 'panic';
    if (tag === 'street') { E.CUR.fill = 1.3; warm(v3(1.5, 1.6, 18), 2.6, v3(0, 2.5, 2)); } };

  // ---------------------------------------------------------------- S54 / S55 line 26 "Dad gulped and gulped. But it was too much lava for one dragon."
  // S54 'gulps': a low side 3/4 of Dad at DADST facing the front, Mia set down safe on the bakery awning (MIAROOF) at the frame edge
  // hugging her teddy; he dips and there are exactly TWO gulps, on the two "gulped" words, each with the stream into the jaw; push on
  // "gulped"#1. S55 'toomuch' (at "but"): high and wide from behind our house: the front pours past both sides of him toward the house,
  // villagers fleeing; crane on "dragon".
  const DADST = v3(0, 0, 4), DANST = v3(3.2, 0, 13), DRY = PI;
  const MIAROOF = v3(9.55, 3.24, 11.6);
  const TG1 = W(26, 'gulped', 0), TG2 = W(26, 'gulped', 1);
  const DFWD = v3(0, 0, -12.5), dadAt = T0 => DADST.clone().addScaledVector(DFWD, 1 - sm(W(26, 'too') - 0.1, W(26, 'dragon') + 0.2, T0));
  show(RD, DADST.clone().add(DFWD), DRY, { t: 0, dip: 0.6 }); const MOS = RD.mouth().clone(), HDS = RD.headPt().clone(); RD.g.visible = false;
  const dadStreet = (lt, T0, o = {}) => { const g = o.gulps ? (gulpAt(T0, TG1, 0.6) ?? gulpAt(T0, TG2, 0.6)) : undefined;
    return show(RD, dadAt(T0), DRY + (o.dry || 0), { t: lt, dip: o.dip ?? 0.6, gulp: g, lavaY: 0.55, lava: true, wing: o.wing ?? 0.55, glow: 0.45, mouthGlow: g ? 0 : 0.5, flour: 1, singe: 0.85, tailYaw: o.tail || 0 }); };
  const miaRoof = lt => { const ch = S('mia', MIAROOF, ryTo(MIAROOF, v3(0, 0, 6)), { t: lt, sit: 1, calm: true, face: 'scared', lookAt: HDS }); SET.teddy('mia', 'ArmL'); return ch; };
  // (review fix) the old lens (x 7.4) had his head cut at the frame edge over a bare street (the front was 6 u ahead of him): side
  // 3/4 at jaw height on his left, the mouth in the upper half, the lava he wades into below it
  const GCAM = MOS.clone().add(v3(8.0, -0.4, -3.2));                 // (the lens: kept clear of the sidewalk runners)
  sub[26] = [{ tag: 'gulps', P: A(GCAM), L: A(MOS.clone().add(v3(-0.4, -1.6, -0.6))), drift: DS, ease: 'out', beats: [B.push('gulped#1', 0.88, 0.5)] },
    { at: 'but', tag: 'toomuch', P: [9, 21, 47], L: [0, 1.5, 0], drift: DF, ease: 'out', beats: [B.crane('dragon', 7, { dur: 0.8 })] }];
  SH[26] = (tag, lt, T0) => { lk('mnight', DADST, 1.05); erupt(T0); dadStreet(lt, T0, { gulps: tag === 'gulps', dip: tag === 'gulps' ? 0.6 : 0.7 }); miaRoof(lt);
    const dp = dadAt(T0), cp = GCAM; E.CUR.townMode = 'panic'; E.CUR.townClear = [[dp.x, dp.z - 2, 7], [MIAROOF.x, MIAROOF.z, 1.5], [cp.x, cp.z, 4]];
    if (tag === 'gulps') { key(MOS.clone().add(v3(6, 5, 1)), MOS.clone().add(v3(0, -1, -1)), 120, 0xdfe6ff, 0.5); warm(MOS, 1.6, v3(3, 2, 2)); }
    else { warm(v3(0, 4, 20), 3.0, v3(0, 6, 6)); E.CUR.fill = 1.3; } };

  // ---------------------------------------------------------------- S56 / S57 line 27 "I was so scared, I sneezed. And this time, it wasn't smoke. It was fire."
  // S56 'scared': a 3/4 front close-up (head ~22 %): frightened eyes, the lava light rising on his face, arms pulled in; villagers
  // running behind him (soft, dof); on "sneezed" the head snap and the smoke puff at the NOSE. S57 'fire' (at "and"): a 3/4 medium
  // from the +X side, clear of Dad: on "fire" a cone of fire from his nose and mouth lights his face and the paving; the lantern post
  // beside him catches fire. CRASH 6.
  const TSN = W(27, 'sneezed') + 0.05, TFIRE = W(27, 'fire');
  const TRY = ryTo(DANST, DANST.clone().add(v3(0.9, 0, -4)));
  const QF = fw(TRY + PI), QR = rt(TRY + PI);                     // his facing (R6 faces -Z: forward = fw(ry + PI)) and his right
  const FIRED = QF.clone().multiplyScalar(Math.cos(0.75)).addScaledVector(QR, -Math.sin(0.75)).normalize();   // he turns 43 deg toward +X
  const LAMP = DANST.clone().addScaledVector(QR, -2.3).addScaledVector(QF, 2.6).setY(0);
  sub[27] = [{ tag: 'scared', P: A(DANST.clone().addScaledVector(QF, 1.35).addScaledVector(QR, -1.05).add(v3(0, 1.72, 0))), L: A(DANST.clone().add(v3(0, 1.62, 0))), trk: ['dan', [0, 1.55, 0], 1], drift: DS, ease: 'out', dof: true,
      beats: [B.push('scared', 0.92, 0.6)] },
    // (review fix) was from the +X side: the jet came AT the lens and covered his face, Dad's tail swept the frame. Now from his
    // front (Dad behind the lens): he turns 43 deg to his left, his face 3/4, the jet leaving diagonally out of the frame onto the lamp post
    { at: 'and', tag: 'fire', P: A(DANST.clone().addScaledVector(QF, 3.8).addScaledVector(QR, 0.3).add(v3(0, 1.7, 0))), L: A(DANST.clone().addScaledVector(FIRED, 0.6).add(v3(0, 1.5, 0))), drift: DS, ease: 'out',
      beats: [B.crashIn('fire', 0.8, { lead: -0.08, dur: 0.4 })] }];
  SH[27] = (tag, lt, T0) => { lk('mnight', DANST, 1.05); erupt(T0); dadStreet(lt, T0, { dry: -0.7, dip: 0.75, tail: 1.4 }); miaRoof(lt);
    E.CUR.townMode = 'panic'; E.CUR.townClear = [[DANST.x, DANST.z, 2.5], [DADST.x, DADST.z - 2, 7]];
    SET.lantern(LAMP, 0, 1);
    if (tag === 'scared') { S('dan', DANST, TRY, { t: lt, calm: true, face: T0 > TSN - 0.4 ? 'fright' : 'scared', hold: 0.6 });
      SET.sneeze('dan', T0 - TSN); DR.sneeze(clamp(0.42 + (T0 - TSN) / 1.5), { id: 'dan' }); }
    else { const tf = sm(W(27, 'it', 1) - 0.25, TFIRE - 0.05, T0), ry = TRY - 0.75 * tf;
      S('dan', DANST, ry, { t: lt, calm: true, face: 'fright', hold: 0.5 }); SET.sneeze('dan', T0 - TFIRE + 0.12);
      DR.sneeze(clamp(0.5 + (T0 - TFIRE) / 1.3), { id: 'dan', fire: true, scale: 2.3 });
      // the lantern post catches: flames lick up its head from just after "fire"
      const lf = sm(TFIRE + 0.15, TFIRE + 0.5, T0); if (lf > 0 && DR.FX && DR.FX.tongue) { const top = LAMP.clone().add(v3(0, 2.9, 0));
        DR.FX.tongue('a2lamp').set(top, v3(0, 1, 0), 1.1 * lf, 0.45, lf, T0, { seed: 4 }); DR.FX.glow('a2lamp').set(top, 2.2, 0.6 * lf, 0xff8a30); DR.sneeze(0); } }   // (sneeze(0) registers the new fx with reset)
    cool(DANST, 1.5, v3(0, 2.4, 0).addScaledVector(QF, 2.2)); E.CUR.fill = 1.5; coolDan(0.3); };

  // ---------------------------------------------------------------- S58 / S59 line 28 "My hands glowed, and I grew wings."
  // S58 'hands': a chest-up medium, his raised hands in the middle of the frame, his face at the top: the veins + flames turn the
  // fingers into blue claws (DR.transform 0.16 -> 0.42). S59 'wings' (at "and"): a hard cut, 3/4 from behind: the wing bones tear out
  // of the hoodie back (0.42 -> 0.72), fire at the roots.
  const trK = T0 => T0 < W(28, 'and') ? 0.17 + 0.25 * clamp((T0 - LS(28)) / 1.05) : 0.42 + 0.3 * clamp((T0 - W(28, 'and')) / 1.0);
  sub[28] = [{ tag: 'hands', P: A(DANST.clone().addScaledVector(QF, 2.0).addScaledVector(QR, -0.9).add(v3(0, 1.75, 0))), L: A(DANST.clone().add(v3(0, 1.55, 0))), drift: DS, ease: 'out', beats: [B.orbit(0.1, 18, { dur: 0.9 })] },
    // (review fix) from straight behind: Dad's bulk filled the frame and no face; now back-left (a town lamp stood in the back-right
    // lens): the wings + his profile, Dad far behind him
    { at: 'and', tag: 'wings', P: A(DANST.clone().addScaledVector(QF, -4.3).addScaledVector(QR, 4.6).add(v3(0, 2.7, 0))), L: A(DANST.clone().add(v3(0, 2.0, 0))),   // (final pass) pulled back: at 2.4 u the transform's fire column filled the whole frame from 'wings' on
      drift: DS, ease: 'out', beats: [B.orbit(0.05, -18, { dur: 0.9 })] }];
  SH[28] = (tag, lt, T0) => { lk('mnight', DANST, 1.05); erupt(T0); dadStreet(lt, T0, { dry: -0.7, dip: 0.75, tail: 1.4 }); miaRoof(lt);
    E.CUR.townMode = 'panic'; E.CUR.townClear = [[DANST.x, DANST.z, 2.5], [DADST.x, DADST.z - 2, 7]]; SET.lantern(LAMP, 0, 1);
    const tr = DR.transform(trK(T0), { p: DANST, ry: TRY, t: lt });
    // (review fix) no SET.aim after DR.transform: it moved the arms AFTER the paws + hand flames were placed (flames off the hands)
    cool(DANST, 1.5, v3(0, 2.4, 0).addScaledVector(QF, 2.2)); E.CUR.fill = 1.5; coolDan(0.3); return tr; };

  // the per-frame wrapper: defaults, then the shot (footprints only up to line 16; Mia's bed made)
  const shots = {};
  for (let i = A0; i <= A1; i++) shots[i] = (u, lt, d) => { E.CUR.fill = 0.7;
    if (SET.footprints) SET.footprints.visible = i <= 16; if (SET.miaBedEmpty) SET.miaBedEmpty(false);
    SH[i](E.CUR.tag, lt, E.CUR.T, u);
    const dc = window.A2CAM; if (dc) { E.camera.position.set(...dc.P); E.camera.lookAt(...dc.L); E.camera.fov = dc.fov || 85; E.camera.updateProjectionMatrix(); E.CUR.camDone = true; } };
  window.A2E = E; window.A2P = { RIM, DP, POOL, ET, EOUT, ESD, PM, RHD, RCH, RHD2, PM2, MOG, HDG, RHD0, RCH0, TWO, TWN, TWD, cf, cr, gf, gr, MIDC, DANST, DADST, MOS, HDS, QF, QR, KIDR, toR, sideR, HP, HF, HS, DG, DGF };   // scratch probes only: window.A2CAM = { P, L, fov } overrides the lens (null in every render)
  return { lines: [A0, A1], shots, sub };
}
