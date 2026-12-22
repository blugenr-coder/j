// s10 "The Last Street" - ACT 2: lines 13-25, shots S21-S35 (docs/shotlist.md is the authority for the cut; docs/STAGING.md
// for positions, poses and contacts). The words do not change (stories/r5/q_1).
//  13 "Horses jump over stuff, Danny! With me on top!"                 S21 plant (LIV)
//  14 "Mia, nobody picks the horse. It's the baby piece." "Again, Danny!"  S22 knight (LIV, dissolve)
//  15 "I'll always come back for you." "You can't, Danny. Pawns can't go back."   S23 pact (LIV)
//  16 Midnight. Mia on Second, Mom frozen behind her.                     S24 midnight
//  17 DONG. One. I stepped onto Last Street.                              S25 step
//  18 Stone pawns rolled out and ringed Mia.                              S26 ring (crash "ringed")
//  19 DONG. Two. Kyle zoomed down to save her.                            S27 kyle (tracked)
//  20 He hit that ring like a bird hits a window.                         S28 hit (crash "hit")
//  21 "A queen goes far," he groaned. "Just not through stone."           S29 groan
//  22 DONG. Three. The Gate lit up. Queen. Rook. Bishop. Knight.          S30 gatelit
//  23 Kids chanted. "QUEEN! QUEEN! QUEEN!"                                S31 chant
//  24 DONG. Four. DONG. Five. DONG. Six. | Then, tiny: | "Danny?"           S32 dongs / S33 far / S34 tiny
//  25 Horses jump over stuff.                                             S35 horses (crash "jump"), the crowns go down
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [13, 25], shots, sub }). Every cut and beat is keyed on a WORD.
// Characters hold clear poses while the camera acts. Props this act adds (the crown stack in Daniel's arms and on the paving,
// the held toy knight, dust puffs, Kyle's speed streaks) are visible only in the frames that stage them (gated on the staging).
// Continuity handed to act 3 (line 26): Daniel at (3, 0, 46.5) facing -Z, fully bent (bend 1) over the 3-crown stack standing
// on the paving at (3, 0, 45.9); the ring r 3.4 round d2 with Mia inside; Kyle sitting on e3 at (5.5, 0, -16.5) facing the ring.
export default function act2(E) {
  const { THREE, B, v3, PI, S, look, cam, clamp, lerp, CH, SET, CUR, scene } = E;
  const C = () => SET.cast;
  const MOFF = 0.28; // Mia rides a little to his left so her laughing face clears his hat from the S21 angle

  const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
  E.CAM.cutOffset = 0.03;   // the reference cut (shotlist §1); every act's cut times assume it

  // ------------------------------------------------------------------------------------------------ small helpers
  const at = (i, w) => { const x = E.lineWordTime(i, w, 0); return x === null ? E.TIMING.timing[i].start : x; };   // absolute word time
  const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const g = (x, z) => SET.groundY(x, z);
  const P3 = (x, z, dy = 0) => v3(x, g(x, z) + dy, z);
  const LV = (x, y, z) => v3(420 + x, y, z);
  const M = SET.MAP || {};
  const KY = 0.5, M_HM = 0.36;   // head-mesh heights for head: framing (Kyle x1.08, Mia x0.88)
  // drift presets (shotlist §1)
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' }, DL = { v: 0.05, yaw: 0.2, pitch: 0.1, push: 0.15, mode: 'wander' };

  // gate an object to the staging that showed it (a dissolve stages two shots at the same story time: the key has the line too)
  const key = () => `${E.T}|${CUR.i}|${CUR.forced ? 1 : 0}`;
  const gate = o => { o.userData._k = ''; Object.defineProperty(o, 'visible', { configurable: true, get() { return o.userData._k === key(); }, set() {} }); return o; };
  const show = o => { o.userData._k = key(); return o; };

  // ------------------------------------------------------------------------------------------------ props
  // the crown stack (this act's own copy: in his arms, lowered, set down; the cast's attached one stays hidden here)
  const STK = gate(C().crownStack(3)); scene.add(STK);
  // the toy knight he holds up on the couch (line 14), x1.6 so it reads in a medium
  const TOY = E.G.ch_toy_knight ? gate(E.G.ch_toy_knight.scene.clone(true)) : null;
  if (TOY) { TOY.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; } }); TOY.scale.setScalar(2.0); scene.add(TOY); }
  // dust puffs (soft grey sprites, deterministic on story time)
  const dustTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const PUFF = []; for (let k = 0; k < 28; k++) { const s = gate(new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, color: 0xc8c4bc, transparent: true, depthWrite: false, fog: true }))); scene.add(s); PUFF.push(s); }
  let puffN = 0;
  const puff = (c, t0, n = 8, r = 1.2, col = 0xc8c4bc) => {   // a ring of dust at c, born at t0 (absolute), 0.9 s life
    const a = E.T - t0; if (a < 0 || a > 0.9) return;
    for (let k = 0; k < n && puffN < PUFF.length; k++) { const s = show(PUFF[puffN++]), th = k / n * 2 * PI + 0.4 * k, u = 1 - Math.pow(1 - a / 0.9, 2);
      s.position.set(c.x + Math.cos(th) * r * (0.3 + u), c.y + 0.25 + 0.5 * u * (0.6 + 0.4 * Math.sin(k * 1.7)), c.z + Math.sin(th) * r * (0.3 + u));
      s.scale.setScalar(0.5 + 1.3 * u); s.material.opacity = 0.75 * (1 - a / 0.9); s.material.color.set(col); } };
  // Kyle's speed streaks: three thin additive gold ribbons from his shoulders and crown back along his path (ASSETS 6.5)
  const streakM = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: true });
  const STREAK = [0, 1, 2].map(() => { const geo = new THREE.PlaneGeometry(1, 0.07); geo.translate(0.5, 0, 0); const m = gate(new THREE.Mesh(geo, streakM)); scene.add(m); return m; });
  const streaks = (ch, dir, len) => { if (len < 0.2) return; ch.g.updateMatrixWorld(true);
    const hp = ch.P.HeadMesh.getWorldPosition(v3(0, 0, 0)), side = v3(-dir.z, 0, dir.x).normalize();
    [[0.45, -0.55], [-0.45, -0.55], [0, 0.42]].forEach(([s, dy], k) => { const m = show(STREAK[k]), o = hp.clone().addScaledVector(side, s).add(v3(0, dy, 0)).addScaledVector(dir, 0.25);
      m.position.copy(o); m.scale.set(len, 1, 1); m.rotation.set(0, -Math.atan2(dir.z, dir.x), 0); m.rotateX(k === 2 ? 0 : PI / 2); }); };

  // ------------------------------------------------------------------------------------------------ the crown stack in his arms
  // Daniel-local (front -Z): the stack's base at (0, y, -0.5), both arms aimed at the bottom band's sides (x +-0.29): a hug from
  // the sides (STAGING 0.5). lift 1 = chest height (band at 0.75), lower values sink it (S33, so his face clears it)
  const stackHug = (pos, ry, o = {}, lift = 1, wk = null) => {
    const y = lerp(0.25, 0.75, lift), q = new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), ry);
    const L = (x, yy, z) => v3(x, yy, z).applyQuaternion(q).add(pos);
    const arms = { pointAt: L(-0.31, y + 0.12, -0.5), reachAt: L(0.31, y + 0.12, -0.5), reachArm: 'L' };
    if (wk) E.walk('dan', wk[0], wk[1], wk[2], E.T, { ...arms, ...o }); else S('dan', pos, ry, { calm: true, ...arms, ...o });
    show(STK); STK.position.copy(L(0, y, -0.5)); STK.rotation.set(0, ry, 0);
  };
  // ...and setting it down (line 25): he bends (0 -> 1 over 0.55 s from t0), the stack follows his hands to the paving 0.6 in front
  const stackDown = (pos, ry0, ry1, t0, o = {}) => {   // (turns from ry0 to ry1 as he bends)
    const u = sm((E.T - t0) / 0.55), ry = lerp(ry0, ry1, u), q = new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), ry);
    const L = (x, yy, z) => v3(x, yy, z).applyQuaternion(q).add(pos);
    // (hunt fix: the stack stays low (his face clear) but his hands hold its sides at mid-height (hy 0.62 -> 0.12 as he bends);
    // aiming them at its base, out of reach, splayed his arms out to the sides with the hands off the stack)
    const by = lerp(0.25, 0.0, u), bz = lerp(-0.5, -0.6, u), hy = lerp(0.62, 0.12, u);
    S('dan', pos, ry, { ...(u > 0 ? { bend: u } : { calm: true }), pointAt: L(-0.31, by + hy, bz), reachAt: L(0.31, by + hy, bz), reachArm: 'L', pointW: 1 - 0.35 * u, reachW: 1 - 0.35 * u, ...o });
    show(STK); STK.position.copy(L(0, by, bz)); STK.rotation.set(0, ry, 0);
  };

  // ------------------------------------------------------------------------------------------------ the town at midnight
  const KIDSQ = ['b2', 'f2', 'h2', 'c3', 'e3', 'h3', 'b4', 'e4', 'g4', 'c5', 'f5', 'a6', 'd6', 'g6', 'c7', 'd7', 'h7'];
  const KIDS = ['p1', 'p2', 'p3', 'p6', 'p9', 'p10', 'p11', 'p12', 'p13', 'p15', 'p16', 'p17', 'p0', 'p4', 'p5', 'p8', 'p14'];
  const GATEK = [['p1', -0.6, 44.6], ['p2', -2.6, 46.4], ['p3', -4.6, 44.4], ['p6', -0.4, 47.9], ['p9', -3.8, 48.3], ['p10', -6.4, 46.6]];
  const STEP = () => at(17, 'stepped');
  // the kids on their kid spots (rows 3-7: Second is Mia's alone, STAGING #17); one stride forward on "stepped" (line 17)
  const kids = (skip = []) => { const t = E.T, u = sm((t - STEP()) / 0.5);
    KIDS.forEach((id, k) => { if (skip.includes(id) || /2$/.test(KIDSQ[k])) return; const p = SET.kid(KIDSQ[k]); p.x += (k % 3 - 1) * 1.2;
      const a = P3(p.x, p.z), b = P3(p.x, p.z + 2.6), ry = PI + (k % 5 - 2) * 0.12;
      if (u > 0 && u < 1) E.walk(id, a, b, u, t, { calm: true }); else S(id, u >= 1 ? b : a, ry, { t, calm: true }); }); };
  // the grown-ups on First, frozen mid-gesture (STAGING 0.2); Mom mid-wave behind Mia, Dad chatting
  const adults = () => ['c0', 'c1', 'c2', 'c5', 'c6', 'c7'].forEach((id, k) => { const f = [0, 1, 2, 5, 6, 7][k], x = -42 + 12 * f + (f % 2 ? 1.6 : -1.4);
    S(id, P3(x, -37.5), PI + (f % 3 - 1) * 0.3, { t: E.T, calm: true, frozenPose: ['wave', 'chat', 'chin'][f % 3], frost: 1, face: 'frozen' }); });
  const parents = () => { S('mom', P3(-6, -37.5), PI, { t: E.T, calm: true, frozenPose: 'wave', frost: 1, face: 'frozen' });
    S('dad', P3(6, -37.5), PI - 0.3, { t: E.T, calm: true, frozenPose: 'chat', frost: 1, face: 'frozen' }); };
  // the chime bulbs: one per DONG said so far, with a flash on each DONG (decays in 0.6 s)
  const DONGS = []; for (const tm of E.TIMING.timing) for (const w of tm.words || []) if (/^dong/i.test(w.w)) DONGS.push(w.s);
  const chimes = () => { const t = E.T, n = DONGS.filter(s => s <= t + 0.02).length, last = n ? DONGS[n - 1] : -9;
    SET.chimes(n, { pulse: Math.max(0, 1 - (t - last) / 0.6) }); };
  // the stone ring (r 3.4 round d2) and the roll-in (line 18). Pawn k's ring spot is SET.ringSpot(k) (angle k * 30 deg, pawn 0
  // due east). They roll in along Second from the west in a column (two lanes), split at the ring's west point and run round it
  // to their spots, all locking in by "ringed". Each rocks on its base rim as it rolls.
  const RC = M.Ring_d2 || v3(-6, 0, -30), RR = 3.4;
  const ringNow = () => SET.pawns.forEach((o, k) => { const p = SET.ringSpot(k); o.position.set(p.x, 0, p.z); o.rotation.set(0, Math.atan2(RC.x - p.x, RC.z - p.z), 0); });
  const ROLL = (() => {   // per pawn: angle a, lane side s (+1 north, -1 south), arc length A, arrival time offset
    const L = []; for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI, d = Math.abs(((a - PI) + 3 * PI) % (2 * PI) - PI); L.push({ k, a, d, s: Math.sin(a) > 1e-6 ? 1 : Math.sin(a) < -1e-6 ? -1 : 0 }); }
    L.sort((x, y) => y.d - x.d); let rank = 0; const byD = {}; for (const o of L) { const kk = o.d.toFixed(3); if (byD[kk] === undefined) byD[kk] = rank++; o.rank = byD[kk]; o.A = o.d * RR; } return L; })();
  const rollRing = () => { const t = E.T, tr = at(18, 'ringed') + 0.02, v = 10, gap = 2.7, dA = RR * PI / 6;
    for (const o of ROLL) { const P = SET.pawns[o.k]; if (!P) continue;
      // column spacing on the straight = gap: v * (arrive_n - arrive_n-1) - (arc_n - arc_n-1) = gap, the arcs shrink by dA per rank
      const arrive = tr - 6 * (gap - dA) / v + o.rank * (gap - dA) / v, q = Math.max(0, v * (arrive - t));   // path still to go
      const lane = (o.s || (o.d > 3 ? 0 : 0)) * 0.95, ent = Math.asin(Math.min(0.99, Math.abs(lane) / RR));
      const arc = Math.max(0, o.d - ent) * RR, dir = o.s < 0 ? -1 : 1;   // angles in (0, PI) are reached from PI - ent going down
      let x, z, yaw;
      if (q <= arc) { const ang = o.a + dir * q / RR; x = RC.x + RR * Math.cos(ang); z = RC.z - RR * Math.sin(ang); yaw = Math.atan2(RC.x - x, RC.z - z); }
      else { x = RC.x - RR * Math.cos(ent) - (q - arc); z = RC.z - lane; yaw = PI / 2; }
      const moving = q > 0.02, rock = moving ? Math.sin(q * 2.4 + o.k) * 0.16 * Math.min(1, q / 1.2) : 0;
      P.position.set(x, 0.65 * Math.abs(Math.sin(rock)), z); P.rotation.set(0, yaw, 0);
      if (moving) { P.rotateZ(rock); P.rotateX(0.06 * Math.min(1, q / 1.2)); }
    } };
  const ringOn = () => (E.T >= at(18, 'ringed') + 0.02 ? ringNow() : rollRing());

  // ------------------------------------------------------------------------------------------------ Kyle's run, hit and bounce
  // a straight diagonal (x - z = 25.24) through ring pawn 11 (330 deg, the ring's north-east side): he glides from h6 (44, 18.8)
  // and stops flat against the pawn on "hit" (his front 0.05 off the stone), bounces back (airborne 0.55 s, apex 1.5, tipping
  // onto his back) and lands on e3 with his hips at (5.5, -16.5), head away from the ring (STAGING #21-22)
  const KDIR = v3(-1, 0, -1).normalize(), KRY = PI / 4;
  const P11 = SET.ringSpot(11), KHIT = v3(P11.x, 0, P11.z).addScaledVector(KDIR, -1.05), KSTART = v3(44, 0, 44 - 25.24);
  const KHIPS = v3(5.5, 0, -16.5), KFEET = KHIPS.clone().addScaledVector(KDIR, 1.0);   // lying: feet toward the ring
  const kyleT0 = () => at(19, 'dong') + 0.35, kyleT1 = () => at(20, 'hit');
  const kyleRun = t => { const u = clamp((t - kyleT0()) / (kyleT1() - kyleT0())), e = u * u * (1.6 - 0.6 * u); return KSTART.clone().lerp(KHIT, e); };
  const placeBody = (ch, feet, tilt) => {   // Kyle tipped back by `tilt` about his own sideways axis, pivot at the feet, lowest point on y 0
    ch.g.quaternion.setFromEuler(tmpE.set(tilt, KRY, 0, 'YXZ')); ch.g.position.copy(feet); ch.g.updateMatrixWorld(true);
    let lo = 1e9; for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { const m = C().part(ch, k); if (!m) continue;
      const P = m.geometry.attributes.position, w = v3(0, 0, 0); for (let i = 0; i < P.count; i++) { w.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); lo = Math.min(lo, w.y); } }
    ch.g.position.y += feet.y - lo; ch.g.updateMatrixWorld(true); };
  const kyle = () => { const t = E.T, t0 = kyleT0(), t1 = kyleT1(), tl = t1 + 0.55;
    if (t < t0) { S('kyle', KSTART, KRY, { t, crouch: 0.35, face: 'grin', calm: true }); return; }
    if (t < t1) { const p = kyleRun(t), ch = S('kyle', p, KRY, { t, glide: 1, face: 'grin' }); streaks(ch, KDIR.clone().negate(), Math.min(6, (t - t0) * 9)); return; }
    if (t < tl) { const u = (t - t1) / 0.55, ch = S('kyle', KHIT, KRY, { t, face: 'dazed', leap: 0.4 * (1 - u) });
      const feet = KHIT.clone().lerp(KFEET, u); feet.y = 4 * 1.5 * u * (1 - u);
      placeBody(ch, feet, (PI / 2) * Math.pow(u, 0.8));
      return; }
    // landed on his back (a small settle), then sits up only in line 21 (its shot)
    const ch = S('kyle', KFEET, KRY, { t, face: 'dazed', lie: 1 }); placeBody(ch, KFEET.clone(), PI / 2);
    const b = Math.max(0, 1 - (t - tl) / 0.3); ch.g.position.y += 0.12 * Math.sin(PI * Math.min(1, (t - tl) / 0.3)) * b; };

  // ------------------------------------------------------------------------------------------------ the Gate
  const gateKids = o => GATEK.forEach(([id, x, z], k) => S(id, P3(x, z), -PI / 2 + (k % 3 - 1) * 0.25, { t: E.T, calm: true, ...o(k) }));
  const medals = (lit) => { for (const m of 'QRBN') SET.medal(m, lit); };
  const DAN_G = P3(3, 46.5);

  // ================================================================================================ SHOTS (staging per line)
  const shots = {};
  // 13 LR: the piggyback standing on the rug after the hop, both laughing; Mia's right arm goes up on "With me on top"
  shots[13] = () => { look('evening', LV(0, 1.6, 1.6)); SET.toyKnight && (SET.toyKnight.visible = true);
    const t = E.T, w = sm((t - at(13, 'with') + 0.05) / 0.3);
    const r = C().piggy(LV(-0.5, 0, 1.6), PI - 0.25, { off: [MOFF, 0.56, 0.42], dan: { t, face: 'laugh', hat: 'pawn' }, mia: { t, face: 'laugh' } });
    if (w > 0) { const A = r.mia.P.ArmR; A.quaternion.slerp(tmpQ.setFromEuler(tmpE.set(2.85, 0, 0.55, 'XYZ')), w); }
    cam(); };
  // 14 LR: Daniel flopped on the couch (SitL), holding the toy knight up at his chest; Mia on the rug beside the table, arms
  // up on "Again"
  shots[14] = () => { look('evening', LV(0, 1.1, -4)); const t = E.T, ta = at(14, 'again');
    if (SET.toyKnight) SET.toyKnight.visible = false;
    sitDan(t, { face: t < at(14, 'again') ? 'happy' : 'laugh', hold: 'toy' });
    S('mia', LV(1.0, 0, -3.95), PI - 0.4, { t, calm: true, face: t > ta - 0.05 ? 'laugh' : 'happy', ...(t > ta - 0.08 ? { armsUp: sm((t - ta + 0.08) / 0.25) * 0.7 } : {}), lookAt: LV(-0.6, 1.5, -5.0) });
    cam(); };
  // 15 LR: both on the couch (SitL / SitR), Daniel smiling at her; on "Pawns" Mia reaches up and taps the ball of his hat
  shots[15] = () => { look('evening', LV(0, 1.6, -5)); const t = E.T; if (SET.toyKnight) SET.toyKnight.visible = true;
    const d = sitDan(t, { face: 'happy', lookAt: LV(0.75, 1.5, -5.1) });
    const tp = at(15, 'pawns'), w = Math.max(0, Math.min(1, (t - tp + 0.15) / 0.25)) * (1 - sm((t - tp - 0.55) / 0.35));
    d.g.updateMatrixWorld(true); const top = v3(0, C().headTop(d), 0); const hp = d.P.HeadMesh.getWorldPosition(v3(0, 0, 0)); top.x = hp.x; top.z = hp.z;
    sitMia(t, { face: 'happy', lookAt: hp.clone() }, w, top);
    cam(); };
  // sitting: the seat empties of gd_couch, the engine 'sit' clip, hands resting on the knees (arms aimed at the knee tops)
  const SITL = () => (M.LIV_SitL ? M.LIV_SitL.clone() : LV(-0.75, 0.85, -5.4)), SITR = () => (M.LIV_SitR ? M.LIV_SitR.clone() : LV(0.75, 0.85, -5.4));
  const knees = (ch, p, ry, sx = 0.22) => { const q = new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), ry); return [v3(sx, 0, -0.85).applyQuaternion(q).add(p), v3(-sx, 0, -0.85).applyQuaternion(q).add(p)]; };
  const sitDan = (t, o = {}) => { const s = SITL(), ry = PI + 0.12, p = v3(s.x, 0, s.z);
    const hold = o.hold; delete o.hold;
    const [kR, kL] = knees(null, v3(s.x, s.y + 0.15, s.z), ry);
    let pa = kR; if (hold === 'toy') pa = v3(-0.38, 1.38, -0.62).applyQuaternion(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), ry)).add(p);
    const d = S('dan', p, ry, { t, sit: 1, calm: true, pointAt: pa, reachAt: kL, reachArm: 'L', ...o });
    if (hold === 'toy' && TOY) { show(TOY); const tip = C().armTip(d, 'R'); TOY.position.copy(tip).add(v3(0, 0.02, 0)); TOY.rotation.set(0, ry + PI + 0.5, 0); }
    seatOn(d, s.y); return d; };
  const sitMia = (t, o = {}, tap = 0, tapAt = null) => { const s = SITR(), ry = PI - 0.15, p = v3(s.x, 0, s.z);
    const [kR, kL] = knees(null, v3(s.x, s.y + 0.12, s.z), ry, 0.18);
    const m = S('mia', p, ry, { t, sit: 1, calm: true, pointAt: tap > 0 && tapAt ? kR.clone().lerp(tapAt, tap) : kR, reachAt: kL, reachArm: 'L', ...o });
    seatOn(m, s.y); return m; };
  // put the seat of the sitting body (the lowest point of the torso / thighs) on the cushion top
  const seatOn = (ch, y) => { ch.g.updateMatrixWorld(true); let lo = 1e9;   // the thighs' undersides at the hips (the top end of each R6 leg box)
    for (const k of ['LegL', 'LegR']) { const m = C().part(ch, k); if (!m) continue; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
      for (const cx of [bb.min.x, bb.max.x]) for (const cz of [bb.min.z, bb.max.z]) lo = Math.min(lo, v3(cx, bb.max.y, cz).applyMatrix4(m.matrixWorld).y); }
    if (lo < 1e8) { ch.g.position.y += y - lo; ch.g.updateMatrixWorld(true); } };
  // 16 midnight: Mia alone on d2 facing the Gate, glancing back at Mom; Mom frozen mid-wave behind her, Dad frozen chatting
  shots[16] = () => { look('midnight', v3(-6, 1.3, -30)); const t = E.T; chimes();
    const gl = sm((t - at(16, 'mom') + 0.1) / 0.35) * (1 - sm((t - at(16, 'her') - 0.2) / 0.4));
    S('mia', P3(-6, -30), PI, { t, calm: true, face: 'f_c_worried', headY: 0.9 * gl }); parents(); adults(); kids(); cam(); };
  // 17 DONG one: Daniel (the crown stack in his arms) takes one stride from f7's kid spot over the line onto Eighth on "stepped";
  // the kids on rows 3-7 step too
  shots[17] = () => { look('midnight', v3(18, 2, 37)); chimes(); const t = E.T, ts = STEP(), u = clamp((t - ts) / 0.45);
    const a = P3(18, 35), b = P3(18, 37.4);
    if (u > 0 && u < 1) stackHug(a.clone().lerp(b, u), PI, { face: 'f_c_brave' }, 1, [a, b, u]);
    else stackHug(u >= 1 ? b : a, PI, { t, face: 'f_c_brave', headX: u >= 1 ? -0.25 * sm((t - ts - 0.45) / 0.4) : 0 });
    if (u >= 1) puff(b, ts + 0.45, 6, 0.5);
    kids(['p12', 'p13', 'p14', 'p15', 'p16', 'p17']); cam(); };
  // 18 the stone pawns roll in along Second and lock into the ring round Mia on "ringed"; she turns her head after them
  shots[18] = () => { look('midnight', v3(-6, 1, -30)); chimes(); const t = E.T, tr = at(18, 'ringed'); ringOn();
    const lead = SET.pawns[ROLL[0].k].position;
    S('mia', P3(-6, -30), PI, { t, calm: true, face: t > tr ? 'f_c_shock' : 'f_c_worried', scared: 0.25 + 0.15 * sm((t - tr) / 0.3), lookAt: t < tr ? v3(lead.x, 1.4, lead.z) : null });
    if (t > tr) for (let k = 0; k < 12; k += 3) { const p = SET.ringSpot(k); puff(v3(p.x, 0, p.z), tr + 0.02, 3, 0.6); }
    parents(); adults(); kids(); cam(); };
  // (hunt fix, 19-21: the e3 kid p9 is left out: Kyle lands on e3 and his head came down at that kid's feet)
  // 19 DONG two: Kyle (a queen) glides the diagonal from h6 toward the ring; tracked from his right, high
  shots[19] = () => { look('midnight', v3(24, 1, 0)); chimes(); ringNow(); const t = E.T; kyle();
    S('mia', P3(-6, -30), PI, { t, calm: true, face: 'f_c_worried', scared: 0.3 }); parents(); adults(); kids(['p9']); cam(); };
  // 20 the hit on "hit": flat against pawn 11, dust off the stone, the bounce back, flat on his back on e3
  shots[20] = () => { look('midnight', v3(0, 1, -24)); chimes(); ringNow(); const t = E.T, th = at(20, 'hit'); kyle();
    puff(v3(KHIT.x, 0.9, KHIT.z).addScaledVector(KDIR, 0.55), th, 9, 0.7, 0xb8b6b2); puff(KFEET.clone().addScaledVector(KDIR, -1.1), th + 0.55, 8, 1.0);
    S('mia', P3(-6, -30), PI, { t, calm: true, face: t > th ? 'f_c_shock' : 'f_c_worried', scared: 0.3, lookAt: v3(KHIT.x, 1.2, KHIT.z) }); parents(); adults(); kids(['p9']); cam(); };
  // 21 Kyle sits up on e3 (sitGround), rubbing his head, crown crooked; the ring and Mia beyond
  shots[21] = () => { look('midnight', v3(5.5, 1, -16.5)); chimes(); ringNow(); const t = E.T;
    S('kyle', P3(KHIPS.x, KHIPS.z), KRY, { t, sitGround: 1, rub: sm((t - (E.TIMING.timing[21].start + 0.1)) / 0.3), crownTilt: 0.21, face: 'dazed' });
    S('mia', P3(-6, -30), PI, { t, calm: true, face: 'f_c_worried', lookAt: v3(KHIPS.x, 1, KHIPS.z) }); parents(); adults(); kids(['p9']); cam(); };
  // 22 DONG three: Daniel at the foot of the Gate with the stack, looking up; the medallions light one by one on their names
  shots[22] = () => { look('midnight', v3(0, 6, 50)); chimes(); ringNow(); const t = E.T, tl = at(22, 'lit');
    for (const [m, w] of [['Q', 'queen'], ['R', 'rook'], ['B', 'bishop'], ['N', 'knight']]) { const tw = at(22, w), a = t - tw + 0.05;
      SET.medal(m, a > 0 ? 1.0 + 0.9 * Math.exp(-a * 3) : (t > tl ? 0.45 : 0.2)); }
    stackHug(DAN_G, PI, { t, face: 'happy', headX: -0.3 }); gateKids(k => ({ face: 'happy', headX: -0.25 })); kids(GATEK.map(x => x[0])); cam(); };
  // 23 the chant: the Eighth kids pump their fists, QUEEN; Daniel holds the stack and looks at them
  shots[23] = () => { look('midnight', v3(0, 2, 46)); chimes(); ringNow(); medals(1.0); const t = E.T, tc = at(23, 'chanted');
    stackHug(DAN_G, PI / 2 - 0.35, { t, face: 'f_c_worried', lookAt: v3(-3, 1.6, 46.2) });
    gateKids(k => ({ face: 'f_c_grin', pump: sm((t - tc + 0.1) / 0.3) })); kids(GATEK.map(x => x[0])); cam(); };
  // 24 DONG 4-6 on the tower face; "Then, tiny": Daniel turns toward the board, listening (the stack lowered so his face is
  // clear); "Danny?": Mia in the ring looking up
  shots[24] = () => { const t = E.T, tt = at(24, 'then') - 0.05, tdn = at(24, 'danny') - 0.05;
    look('midnight', t < tt ? v3(34, 19, 51) : t < tdn ? v3(3, 1.8, 46.5) : v3(-6, 1, -30)); chimes(); ringNow(); medals(1.0);
    const turn = sm((t - tt + 0.3) / 0.5);
    stackHug(DAN_G, lerp(PI / 2 - 0.35, -0.45, turn), { t, face: t < tt ? 'f_c_worried' : 'worried', headX: -0.05 }, lerp(1, 0, turn));
    gateKids(k => ({ face: 'happy', pump: 1 - sm((t - at(24, 'six')) / 0.4) }));
    S('mia', P3(-6, -30), PI, { t, calm: true, face: 'f_c_worried', headX: -0.35 });
    S('kyle', P3(KHIPS.x, KHIPS.z), KRY, { t, sitGround: 1, crownTilt: 0.21, face: 'dazed' }); parents(); adults(); kids(GATEK.map(x => x[0])); cam(); };
  // 25 "Horses jump over stuff.": Daniel, brave; from "stuff" he bends and sets the crown stack down on the paving in front of him
  shots[25] = () => { look('midnight', v3(3, 1.8, 46.5)); chimes(); ringNow(); medals(1.0); const t = E.T;
    stackDown(DAN_G, -0.5, 0, at(25, 'stuff') - 0.05, { t, face: 'f_c_brave' });
    gateKids(k => ({ face: 'happy' })); kids(GATEK.map(x => x[0])); cam(); };

  // ================================================================================================ THE CUT (shotlist §2, S21-S35)
  const sub = {
    // S21 KEY PLANT: piggyback medium, side 3/4 (Mia's side); push on "Danny"
    13: [{ tag: 'plant', fr: 'LIV', L: [-0.5, 1.75, 1.6], a: -65, e: 12, head: 0.09, drift: DR, beats: [B.push('danny', 0.85, 0.7)] }],
    // S22 the couch: Daniel holding the toy knight up (dissolve in during S21's push); "Again": up to Mia
    14: [{ tag: 'knight', fr: 'LIV', P: [1.05, 1.22, -1.7], L: [0.3, 1.1, -4.4], dis: 0.15, drift: D0,
      beats: [B.push('baby', 0.85, 0.6), { at: 'again', lookTo: [1.1, 1.2, -3.6], P: [1.7, 1.6, -0.9], dur: 0.6, ease: 'out' }] }],
    // S23 the pact on the couch: medium on Daniel, "You": orbit to Mia
    15: [{ tag: 'pact', fr: 'LIV', L: [0, 1.75, -5.1], a: 24, e: 4, head: 0.08, drift: D0,
      beats: [B.push('always', 0.88, 0.8), B.orbit('you', -40, { dur: 0.85 })] }],
    // S24 midnight: Mia alone on Second, Mom frozen behind: near-still, then a push on "Mom"
    16: [{ tag: 'midnight', L: [-6, 1.25, -31.2], a: 26, e: 10, r: 9.0, drift: DR, beats: [B.push('mom', 0.7, 1.0, { ease: 'inOut' })] }],
    // S25 DONG one: low behind Daniel, the tower beyond; down to the step on "stepped", up to the Gate on "last"
    17: [{ tag: 'step', P: [15.4, 1.2, 31.2], L: [22, 7.5, 46], drift: DL,
      beats: [B.whipTo('stepped', [18.2, 0.8, 36.6], { dur: 0.45, lead: -0.1 }), { at: 'last', P: [16.6, 1.5, 32.4], lookTo: [12.5, 4.2, 50], dur: 0.7, ease: 'out' }] }],
    // S26 high on Second, the pawns roll in: CRASH 2 on "ringed"
    18: [{ tag: 'ring', P: [1.5, 7.5, -39.5], L: [-7, 0.6, -30], drift: D0, beats: [B.crashIn('ringed', 0.5, { lead: -0.12 })] }],
    // S27 Kyle zooms the diagonal: tracked from his right side, high
    // (hunt fix: from his LEFT side (a -55), inside the lamp line 7.4 u to his left, so no lamp passes between lens and Kyle; the
    // old head-on lens (a -135) hid the glide lean and the streaks and swept the e/f lamps through the frame)
    19: [{ tag: 'kyle', trk: ['kyle', [0, 1.2, 0], 1], L: [0, 0, 0], a: -55, e: 20, r: 6, drift: DF, beats: [B.orbit('kyle', -18, { dur: 0.8 })] }],
    // S28 the hit: CRASH 3 onto the impact on "hit", then a snap pull-out to see him land
    // (restaged: tracked from the east side of his line (clear of the e2 / e3 / f2 / f3 lamps), so the hit, the bounce and the landing all stay in frame at a
    // readable size; the shotlist's fixed SE camera lost him out of frame right during the bounce)
    // (hunt fix: a fixed lens behind his landing spot looking up his line at the impact, so he bounces back toward us and lands
    // in the foreground with the ring and Mia beyond; the tracked lens left him lying on bare paving with the ring out of frame)
    20: [{ tag: 'hit', P: [10.5, 6.5, -9], L: [-1.5, 0.2, -23.5], drift: DF,
      beats: [B.crashIn('hit', 0.72, { lead: -0.12, dur: 0.3 }), { at: 'that', dolly: 1.35, dur: 0.5, ease: 'out' }, B.push('bird', 0.92, 0.6)] }],
    // S29 Kyle sitting up, rubbing his head; "Just": over the board onto the stone ring
    21: [{ tag: 'groan', L: [5.5, 0.95, -16.5], a: -160, e: 6, head: 0.085, hm: KY, drift: DF,
      beats: [B.push('groaned', 0.88, 0.7)] },
      // "Just not through stone.": a cut (sentence start) over the board onto the stone ring with Mia inside (the shotlist's
      // move here swung through a frame of bare paving and the e2 lamp; the cut keeps every frame readable)
      { at: 'just', tag: 'ringview', P: [-1.8, 5.2, -22.8], L: [-6, 0.9, -30], drift: DL, beats: [B.push('stone', 0.85, 0.6)] }],
    // S30 DONG three: from behind Daniel, the tower face first, then the Gate; a push per name, the last onto the Knight
    22: [{ tag: 'gatelit', P: [6.2, 2.0, 36.6], L: [30, 18, 51], drift: DL,
      beats: [B.whipTo('gate', [0, 8.5, 53], { dur: 0.6 })] },
      // (QA_STORY: a cut on "Queen." to the medallion row, close (was: pushes from 18 u away, where the four icons were ~6 % of the
      // width and their one-by-one light-up did not read); a push per name, the last onto the small Knight)
      { at: 'queen', tag: 'medals', P: [0.4, 8.4, 44.6], L: [-0.2, 10.3, 52.4], drift: DR,
        beats: [B.push('rook', 0.93, 0.35), B.push('bishop', 0.93, 0.35), { at: 'knight', lookTo: [-2.97, 10.5, 52], dolly: 0.8, dur: 0.4, ease: 'out' }] }],
    // S31 the chant: past Daniel onto the kids; a snap per QUEEN
    23: [{ tag: 'chant', P: [5.6, 2.4, 43.6], L: [-2.5, 1.5, 46.2], drift: D0,
      beats: [B.push('queen', 0.9, 0.35), B.orbit('queen#1', 8, { dur: 0.35 }), B.push('queen#2', 0.85, 0.4)] }],
    // S32 DONG four, five, six: the tower face, an eased snap on each DONG; S33 "Then, tiny:" Daniel listening, near-still;
    // S34 "Danny?": Mia in the ring looking up, high
    24: [{ tag: 'dongs', P: [26.5, 9.5, 40], L: [34, 18.8, 50.7], drift: DL,
        beats: [B.push(0.0, 0.9, 0.35), B.orbit('dong', -10, { dur: 0.4 }), B.push('dong#1', 0.85, 0.4)] },
      { at: 'then', tag: 'listen', L: [3, 1.8, 46.5], a: 100, e: 4, head: 0.075, drift: DR, beats: [B.push('tiny', 0.88, 0.9)] },
      { at: 'danny', tag: 'tiny', P: [-6.2, 3.9, -25.6], L: [-6, 1.35, -30.2], drift: DR }],
    // S35 "Horses jump over stuff.": Daniel's face, CRASH 4 on "jump"
    25: [{ tag: 'horses', L: [3, 1.85, 46.5], a: 142, e: 2, head: 0.075, drift: D0, dof: true, beats: [B.crashIn('jump', 0.5, { lead: -0.15, dur: 0.42 })] }],
  };
  return { lines: [13, 25], shots, sub };
}
