// s12 "You Go, I Go" - ACT 1: lines 0-13 (S01-S19 of docs/shotlist.md): the rule, Daniel and Mia, the slips, the pick.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 13], shots: { i: fn }, sub: { i: [sub-shots] } })
// Camera keys = docs/shotlist.md / web/test/sl12.js SUB[0..13] (fov 85, drift + eased beats on words). Staging = docs/STAGING.md
// with the E.SET.C helpers (sets.js castKit), lake #1 assets only. Story time is absolute (E.T); action times are keyed on words
// (W(line, word, offset)), so the user's recording moves them with the voice. Where one line has several sub-shots in different
// places, the shot function picks the staging by the sub-shot TAG (CUR.tag), not by time, so the outgoing picture of a
// dissolve (staged again past its cut) keeps its own set.
export default function act1(E) {
  const { v3, PI, S, look, SET, CH, THREE, clamp, ease, CUR } = E, K = E.B, C = SET.C, M = SET.MAP;
  const W = (i, w, o = 0) => E.atAbs([i, w, o]);           // absolute word start (story time)
  const A = () => E.T;
  const k01 = (t0, t1) => clamp((A() - t0) / (t1 - t0));
  const lan = (i, x, y, z, k = 1.6) => SET.lantern(i, v3(x, y, z), k);
  const arm = (id, j, x, y = 0, z = 0) => { if (CH[id]) CH[id].P[j].quaternion.setFromEuler(new THREE.Euler(x, y, z)); };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' };   // near L
  const DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' };     // far L / long lens travel
  const DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };      // dread: near-still creep

  // ---------------------------------------------------------------- Dad "went white": a pale head tint, frame-gated (story time)
  // HeadMesh's colour / emissive read through getters that only return the pale values in frames where shot 12 asked for them
  // (E.T stamp), so no other frame (other acts, renders in any order) ever sees a pale Dad.
  const PALE = { k: 0, t: -1 };
  if (CH.dad && CH.dad.P.HeadMesh) { const m = CH.dad.P.HeadMesh.material, c0 = m.color.clone(), e0 = m.emissive.clone();
    const cP = new THREE.Color(0xb8d0e8), eP = new THREE.Color(0x4a5560), cOut = new THREE.Color(), eOut = new THREE.Color();
    Object.defineProperty(m, 'color', { configurable: true, get() { const k = PALE.t === E.T ? PALE.k : 0; return cOut.copy(c0).lerp(cP, k); }, set(v) { c0.copy(v); } });
    Object.defineProperty(m, 'emissive', { configurable: true, get() { const k = PALE.t === E.T ? PALE.k : 0; return eOut.copy(e0).lerp(eP, k); }, set(v) { e0.copy(v); } }); }
  const pale = k => { PALE.k = clamp(k); PALE.t = E.T; };
  // HUNT1: Dad's 'closed' face (faces/sleep.png) puts the shut eyes at 0.47 of the head, exactly under av2_dad's moustache mesh:
  // on the shore (S04/S05) he read as eyeless. Per frame (after S), his head map is swapped for a copy of that face shifted up 40 px
  // (eyes at ~0.32, where his other faces' eyes show under the hat brim). setFace resets the map on any later face change.
  const DADC = {};
  const dadClosed = () => { const ch = CH.dad, m = ch && ch.P.HeadMesh && ch.P.HeadMesh.material; if (!m || !m.map || !m.map.image) return;
    const src = m.map.image, key = m.map.uuid; if (!DADC[key]) { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
      const g = c.getContext('2d'), sh = Math.round(src.height * 0.155); g.drawImage(src, 0, 0); const px = g.getImageData(4, src.height - 4, 1, 1).data;
      g.fillStyle = `rgb(${px[0]},${px[1]},${px[2]})`; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, -sh);
      const t = new THREE.CanvasTexture(c); t.colorSpace = m.map.colorSpace; t.flipY = m.map.flipY; t.anisotropy = 4; DADC[key] = t; }
    if (m.map !== DADC[key]) { m.map = DADC[key]; m.needsUpdate = true; } };

  // ---------------------------------------------------------------- the square at Lake Night (lake #1's festival square)
  // family in the front row facing the table (+Z), the crowd in two rows behind, the mayor behind the table facing them
  const FAM = { dad: v3(-2.9, 0, 10.4), mom: v3(-1.0, 0, 10.6), dan: v3(0.9, 0, 10.6), mia: v3(3.0, 0, 10.6) };
  const MAYOR = v3(0, 0, 14.9), MHEAD = v3(0, 2.7, 14.9);
  const crowdSq = (face) => { for (let k = 0; k < 14; k++) { const r = k < 7 ? 0 : 1, x = -6.2 + (k % 7) * 2.05 + (r ? 1.0 : 0), z = r ? 6.0 : 8.2;
    S('c' + k, v3(x, 0, z), PI + ((k * 37) % 7 - 3) * 0.05, { t: A() + k, calm: true, face, lookAt: MHEAD }); } };
  const family = (o = {}) => { for (const id of ['dad', 'mom', 'dan', 'mia']) if (!(o.skip || []).includes(id))
    S(id, FAM[id], PI, { t: A(), calm: true, face: (o.faces || {})[id] || 'worried', lookAt: o.lookAt || MHEAD }); };
  const mayor = (o = {}) => S('mayor', MAYOR, 0, { t: A(), calm: true, face: o.face || 'normal', ...(o.pose || {}) });
  const sqLights = () => { lan(0, 1.3, 2.8, 12.4, 1.6); lan(1, 0.4, 3.0, 13.0, 1.8); lan(2, -1.8, 2.8, 12.2, 1.4); };
  const square = (lk = 'lakeNight', focus = v3(0, 1.5, 11)) => { look(lk, focus); if (lk !== 'lakeDay') sqLights(); };
  // the readable slip: SET.slipAt prints the word vertically mirrored (docs/shotlist.md 6): negate its local Z scale
  const slipFix = (pos, target, word, s = 1.6) => { const o = SET.slipAt(pos, target, word, s); if (o) { o.scale.z = -s; o.updateMatrixWorld(true); } return o; };
  // the mayor's right hand: k 0 = down at the bowl rim, 1 = the slip up at chest height
  const slipUp = (word, target, k = 1, s = 1.6) => { arm('mayor', 'ArmR', 0.6 + 0.9 * k, 0, -0.25); const hp = C.palm('mayor', 'ArmR');
    return slipFix(v3(hp.x, hp.y + 0.12, hp.z - 0.08), target, word, s); };

  // ---------------------------------------------------------------- the shore row (backs to the lake = ry PI = facing the town)
  // HUNT1: the row closes up on the family (mayor -3.0, Mom -1.0, Dad 1.2), 2.0 apart, so the S04 wide reads as the whole town
  const shoreXs = [-13.0, -11.0, -9.0, -7.0, -5.0, 3.3, 5.3, 7.3, 9.3, 11.3, 13.3];
  const shoreRow = (ry = PI, face = 'closed') => shoreXs.forEach((x, k) => S('c' + k, v3(x, 0, -7.4 + (k % 2) * 0.5), ry, { t: A() + k, calm: true, face }));

  // ---------------------------------------------------------------- the boat (fs_rowboat x1.8; bow = local +X)
  const BT = (p = v3(0, 0, -40), ry = 0) => ({ p, ry, s: 1.8 });
  const bt0 = BT();
  const seatMid = (b = bt0) => C.boatPt(b, -0.07, 0.30, 0);
  const floorAt = (b, x, z) => C.boatPt(b, x, 0.05, z);
  const boat = (b = bt0) => SET.boatAt(b.p, b.ry);
  const lanternFloor = (b = bt0, k = 2.0) => { const L = SET.prop.lantern0; L.visible = true; L.quaternion.identity(); L.rotation.y = b.ry;
    L.position.copy(floorAt(b, -0.6 / 1.8, 0.3 / 1.8)); L.updateMatrixWorld(true);
    const p = L.position; lan(0, p.x, p.y + 0.6, p.z, k); SET.pool(0, p.x, p.z, 4.5, 0.8); };
  const lap = id => { C.setRot(id, 'ArmR', 0.55, 0, -0.18); C.setRot(id, 'ArmL', 0.55, 0, 0.18); };
  const lake = (focus = v3(0, 1, -42)) => look('lakeNight', focus);

  // ---------------------------------------------------------------- the kitchen (bt_kitchen at KIT) and the bedroom (bt_bedroom)
  const KS = () => M.kit.SeatDaniel, KMIA = () => M.kit.SeatMia, KTC = () => M.kit.TableCentre;

  // ================================================================ word times (absolute, from build/timing.json at boot)
  const T = {
    pulls: W(0, 'pulls'), midnight: W(1, 'midnight', -0.04), and1: W(1, 'and', -0.04),
    not1: W(2, 'not#1', 0), kid: W(2, 'kid'),
    turned: W(4, 'turned'), old: W(4, 'old'), my: W(5, 'my'),
    write0: W(6, 'every'), write1: W(6, 'slip#1'),
    everything: W(8, 'everything'), dumped: W(9, 'dumped'), bowl9: W(9, 'bowl'),
    pulled: W(10, 'pulled'), grabbed: W(12, 'grabbed'), went: W(12, 'went'), she13: W(13, 'she'),
  };
  // the second "not" in line 2 (atAbs ignores '#n'): the word list itself
  { const ws = (E.TIMING.timing[2].words || []).filter(w => w.w.toLowerCase().replace(/[^a-z]/g, '') === 'not'); if (ws[1]) T.not1 = ws[1].s; }

  // ================================================================ the shot functions
  const st = {};
  // S01 hook (0 + 1 to "midnight"): the square at Lake Night; Daniel lit in the front row in frame 1; the mayor's hand goes into
  // the bowl and comes up with a folded slip on "pulls"
  st[0] = () => { square(); crowdSq(); family(); mayor();
    const k = ease(k01(T.pulls + 0.15, T.pulls + 1.05)), dip = Math.sin(PI * clamp(k * 1.6)) * 0.25;   // in (dip), then up: after the lens lands on him
    arm('mayor', 'ArmR', 0.6 + 1.0 * k - dip, 0, -0.2);
    if (k > 0.35) { const hp = C.palm('mayor', 'ArmR'); slipFix(v3(hp.x, hp.y + 0.1, hp.z - 0.06), v3(1.6, 2.0, 11.5), '', 1.2); } };
  // line 1: (hook cont) -> S02 the square clock at 12 ("midnight") -> S03 the empty boat drifting out with one lantern
  st[1] = () => { const t = A(), tag = CUR.tag;
    if (tag === 'hook') return st[0]();
    if (tag === 'clock') { square('lakeNight', v3(7.4, 8, 15.2)); SET.clockAt(12, 0); lan(3, 6.0, 7.0, 13.4, 0.8); return; }
    lake(v3(0, 0.5, -30)); const b = BT(v3(0, 0, -26 - 0.6 * (t - T.and1)), PI / 2 + 0.2); boat(b); lanternFloor(b);
    SET.ring(b.p.x + 1.0, b.p.z + 1.6, Math.floor(t / 0.8) * 0.8, 0.35); };
  // line 2: S04 / S05 the town on the shore, eyes shut, backs to the lake; S06 "Not the kid": Daniel in the boat, eyes shut
  st[2] = () => { const t = A();
    if (CUR.tag !== 'kid') { look('lakeNight', v3(0, 1.5, -8)); shoreRow(PI, 'closed'); S('mom', v3(-1.0, 0, -6.6), PI, { t, calm: true, face: 'closed' });
      S('dad', v3(1.2, 0, -6.4), PI, { t, calm: true, face: 'closed' }); S('mayor', v3(-3.0, 0, -5.6), PI, { t, calm: true, face: 'closed' });
      dadClosed(); lan(0, 0, 3.0, -4.2, 2.0); lan(1, -4, 2.6, -4.6, 1.2); lan(2, 4, 2.6, -4.6, 1.2); lan(3, -9, 2.6, -4.8, 1.2); lan(4, 9, 2.6, -4.8, 1.2); return; }
    lake(); boat(); C.sitOn('dan', seatMid(), PI / 2, { face: 'closed' }); C.lantern('dan', SET.prop.lantern0, 0, { lap: true }); SET.prop.lantern0.visible = true;
    lan(0, -1.4, 2.0, -38.6, 1.6); lan(1, -2.2, 2.4, -38.2, 0.8); SET.pool(0, -0.3, -40, 4, 0.7); };
  // S07 still black water, a faint ripple where the boat would be
  st[3] = () => { lake(v3(0, 0, -40)); if (SET.boat) SET.boat.visible = false; const t0 = W(3, 'nobody'); SET.ring(0, -40, t0 + 0.4, 0.6); SET.ring(0.6, -39.4, t0 + 0.9, 0.4); SET.ring(-0.4, -40.5, t0 + 1.5, 0.3);
    SET.pool(0, 0, -40, 3.5, 0.35); };
  // S08 / S09 the kitchen, Mia's birthday; Daniel standing by the table; his smile drops at the LAKE NIGHT poster on "Old"
  // Daniel stands at the table's back-left corner (between Mia's seat and his own chair), turned to Mia; on "Old" he turns to the
  // LAKE NIGHT poster on the back wall and his smile drops (S09 sees it from the room's +X side: his face 3/4 + the poster)
  const DK = v3(399.1, 0, -1.55), PST = v3(401.6, 1.85, -4.32);
  // in_poster's art shows upside down from the room (sets.js flips its UVs in x only): turn it 180 deg about the wall normal
  const posterFix = () => { const p = SET.poster; if (p) { p.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), PI)); p.updateMatrixWorld(true); } };
  const wrapA = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
  st[4] = () => { const t = A(), sm = KMIA(); look('kitNight', v3(400, 1.3, -0.5)); SET.birthday(true); posterFix();
    const drop = t > T.old, tn = ease(k01(T.old + 0.03, T.old + 0.55)), ryM = E.face2(DK, v3(sm.x, 0, sm.z)) + PI, ryP = E.face2(DK, PST) + PI;
    // the body turns to +X through the camera side (S09's lens), the head finishes the look at the poster
    const ryX = E.face2(DK, v3(DK.x + 3, 0, DK.z + 1.45)) + PI, camD = v3(2.8, 0, 2.75).normalize();
    let dR = wrapA(ryX - ryM); { const mid = ryM + dR / 2; if (-Math.sin(mid) * camD.x - Math.cos(mid) * camD.z < 0) dR += dR > 0 ? -2 * PI : 2 * PI; }
    S('dan', DK, ryM + dR * tn, { t, calm: true, face: drop ? 'worried' : 'happy', lookAt: drop ? v3(402.4, 1.8, -2.2) : v3(sm.x, 1.5, sm.z) });   // (the poster is at PST; the eye line is cheated 0.3 rad toward the S09 lens: a 3/4 face, not the back of his head)
    // HUNT1: no clap clip / bare sit arms (both shot straight out at the lens as two big blocks): her hands come together in
    // front of her chest, small fast claps on "turned seven", resting a little lower before and after
    const ryMia = -PI / 2 - 0.5; C.sitOn('mia', sm, ryMia, { face: 'happy' });
    const cl = t > T.turned - 0.3 && t < T.turned + 0.8, Fm = C.fwd(ryMia), Rm = C.right(ryMia);
    const mid = C.shoulder('mia', 'ArmR').add(C.shoulder('mia', 'ArmL')).multiplyScalar(0.5).addScaledVector(Fm, cl ? 0.5 : 0.42).add(v3(0, cl ? -0.3 : -0.5, 0));
    const gap = cl ? 0.03 + 0.1 * Math.abs(Math.sin((t - T.turned) * 12)) : 0.13;
    C.reachTo('mia', 'ArmR', mid.clone().addScaledVector(Rm, gap)); C.reachTo('mia', 'ArmL', mid.clone().addScaledVector(Rm, -gap)); };
  // S10 his bedroom: "MY name", determined, a small nod on MY (no hand on the chest: rigid R6 arms clip the torso)
  st[5] = () => { const t = A(), e = M.bed.BedDanielEdge; look('bedNight', v3(458, 1.3, -1));
    lan(0, e.x + 1.0, 2.3, e.z + 2.4, 0.7);   // HUNT1: a warm fill on his face from the lens side (the room lamp is behind him: his face read grey)
    S('dan', v3(e.x + 0.4, 0, e.z + 1.2), PI + 0.3, { t, calm: true, face: t > T.my - 0.12 ? 'f_c_brave' : 'worried' });
    if (t > T.my - 0.12) C.addRot('dan', 'Head', 0.12 * Math.sin(Math.min(1, (t - T.my + 0.12) / 0.35) * PI)); };
  // S11-S13 the kitchen table at night, writing slips; Mia copies with her purple crayon; the glasses push
  const writing = (o = {}) => { const t = A(), sd = KS(), sm = KMIA(), tc = KTC(); look('kitNight', v3(399.4, 1.2, -0.3)); posterFix();
    // HUNT1: heads up a little (headX 0.38 hid both faces from every lens), Mia square to the table side (profile from +Z: her
    // crayon hand on the lens side, her arms across the frame, not at the lens), the pile beside Daniel's left hand (it lay out at the table's front, far from his writing)
    C.write('dan', v3(sd.x, 0.7, sd.z), PI, v3(400, 1.15, -0.35), t, { face: o.danFace || 'normal', headX: 0.22, ...(o.dan || {}) });
    if (o.mia !== false) C.write('mia', v3(sm.x, 0.7, sm.z), -PI / 2 + 0.15, v3(398.85, 1.15, 0.3), t + 0.4, { crayon: SET.prop.crayon, face: o.miaFace || 'happy', ph: 1.3, headX: 0.22, ...(o.miaO || {}) });
    SET.pile(o.pile ?? 20, tc.x + 0.6, tc.y, tc.z - 0.6, 0.3);
    // HUNT1: C.write centres the crayon IN her fist (since the palm fix it is buried in the hand block: no purple anywhere); slide it
    // out along its own axis so the purple tip pokes out of the fist onto the paper
    // (C.inHand never set it visible either: the crayon was hidden in every writing shot)
    const cr = SET.prop.crayon; if (o.mia !== false && cr) { cr.visible = true; cr.translateZ(o.crayOut ?? 0.17); cr.updateMatrixWorld(true); } };
  st[6] = () => writing({ mia: false, pile: Math.round(6 + 14 * k01(T.write0, T.write1 + 0.5)) });
  st[7] = () => writing({ pile: 24 });
  st[8] = () => { writing({ pile: 30 }); const t = A(), g0 = T.everything;
    const g1 = E.holdW(t - g0, 0, 0.55), g2 = E.holdW(t - g0 - 0.25, 0, 0.55);   // he pushes his glasses up, she copies 0.25 s later (nothing there)
    // HUNT1: the hand goes to the glasses' hinge at the side of the head (it used to stop 0.35 in front of the face: the arm block hid both faces)
    const hinge = (id, ry) => C.headC(id).addScaledVector(C.right(ry), 0.36).addScaledVector(C.fwd(ry), 0.2).add(v3(0, 0.02, 0));
    if (g1 > 0.01) C.reachTo('dan', 'ArmR', hinge('dan', PI), g1);
    if (g2 > 0.01) C.reachTo('mia', 'ArmR', hinge('mia', -PI / 2 + 0.15), g2); };
  // S14 by day: Daniel tips the pile into the bowl, Mia proud beside him
  // Daniel at the -X end of the picnic table (clear of its benches), the pile in both hands; on "dumped" he lifts it over the bowl
  // and tips it: the slips drop one by one off the top of the stack into the bowl (each a short gravity fall to SlipTop, hidden
  // as it goes in). Mia beside him, proud.
  const DD = v3(-1.55, 0, 13.45), MD = v3(-2.6, 0, 12.9), NP = 18;
  st[9] = () => { const t = A(); square('lakeDay', v3(0, 1.2, 12.5));
    const bowlTop = M.slipTop || v3(0, 1.69, 13.5), ryD = E.face2(DD, bowlTop) + PI;
    S('dan', DD, ryD, { t, calm: true, face: 'happy', lookAt: v3(0, 1.75, 13.5) });
    S('mia', MD, E.face2(MD, v3(0.6, 0, 11.6)) + PI, { t, calm: true, face: 'happy', clap: t > T.dumped && t < T.bowl9 + 0.6 ? 1 : 0, lookAt: v3(-1.0, 1.9, 13.4) });   // HUNT1: clap, not armsUp (arms stuck out sideways)
    const F = C.fwd(ryD), R = C.right(ryD), up = ease(k01(T.dumped - 0.2, T.dumped + 0.25));
    const aim = DD.clone().addScaledVector(F, 0.55 + 0.3 * up); aim.y = 1.15 + 0.75 * up;
    C.reachTo('dan', 'ArmR', aim.clone().addScaledVector(R, 0.17)); C.reachTo('dan', 'ArmL', aim.clone().addScaledVector(R, -0.17));
    const hp = C.palm('dan', 'ArmR').add(C.palm('dan', 'ArmL')).multiplyScalar(0.5);
    const r0 = T.dumped + 0.25, r1 = T.bowl9 + 0.1, rel = j => r0 + (NP - 1 - j) / (NP - 1) * (r1 - r0);   // the top slip goes first
    let n = 0; for (let j = 0; j < NP; j++) if (rel(j) > t) n = j + 1;
    const pile = SET.pile(n, hp.x, hp.y + 0.03, hp.z, ryD); const g = SET.pileGroup; if (!g || !pile) return;
    g.scale.setScalar(0.72); g.rotation.set(0, ryD, 0); g.rotateX(-0.6 * ease(k01(r0 - 0.15, r0 + 0.25)));   // the stack tips toward the bowl
    g.visible = true; g.updateMatrixWorld(true);
    for (let j = 0; j < n; j++) { const o = pile[j]; o.position.set(((j * 37) % 5 - 2) * 0.008, 0.012 * j, ((j * 53) % 5 - 2) * 0.008); o.rotation.set(0, ((j * 13) % 7 - 3) * 0.06, 0); }   // a tight stack in the hands
    for (let j = n; j < NP; j++) { const a = t - rel(j), d = 0.38, o = pile[j]; if (a > d) { o.visible = false; continue; }
      const u = clamp(a / d), lip = hp.clone().addScaledVector(F, 0.12), to = bowlTop.clone().add(v3(((j * 37) % 7 - 3) * 0.04, 0, ((j * 53) % 7 - 3) * 0.04));
      const w = v3(lip.x + (to.x - lip.x) * u, lip.y + (to.y - lip.y) * u * u + 0.12 * Math.sin(PI * u), lip.z + (to.z - lip.z) * u);
      o.visible = true; o.position.copy(g.worldToLocal(w)); o.rotation.set(1.2 * u * ((j % 3) - 1), (j * 1.7) % 6.28, 0.8 * u); } };
  // S15 Lake Night, the square full; the mayor's hand into the bowl on "pulled"; clock near 12
  st[10] = () => { square(); crowdSq(); family(); mayor(); SET.clockAt(11, 58); arm('mayor', 'ArmR', 0.6 + 0.5 * ease(k01(T.pulled - 0.05, T.pulled + 0.55)), 0, -0.1); };
  // S16 "It was in purple crayon. Daniel." the slip turned to the crowd
  st[11] = () => { square(); crowdSq('shock'); family({ faces: { dan: 'shock', mia: 'shock', mom: 'shock', dad: 'shock' } }); mayor(); slipUp('Daniel', v3(0.3, 2.05, 11.2)); };
  // S17 / S18 Mom grabs Daniel; Dad goes white
  // Mom grabs him by the upper arm: she turns to him and her left hand (forward-down, the natural reach of a rigid R6 arm) lands on
  // the outside of his right upper arm; he is pulled 0.3 toward her and turns to her. Her position is solved so the arm's length
  // ends ON his sleeve (no arm through his arm).
  const grab = (w, t) => { const e = clamp(w), dp = v3(0.9 - 0.3 * e, 0, 10.65), dry = PI - 0.25 * e;
    S('dan', dp, dry, { t, calm: true, face: 'scared', lookAt: MHEAD });
    C.addRot('dan', 'Torso', 0, 0, -0.06 * e);
    const hit = C.palm('dan', 'ArmR', 0.75).addScaledVector(C.right(dry), 0.24).addScaledVector(C.fwd(dry), 0.12);
    let mp = v3(-0.5 + 0.15 * e, 0, 10.6 + 0.35 * e);
    for (let it = 0; it < 4; it++) { const mry = PI + wrapA(E.face2(mp, dp) + PI - PI) * e * 0.8;   // HUNT1: + PI (she turned AWAY from him and reached back at the lens)
      S('mom', mp, mry, { t, calm: true, face: 'worried', lookAt: v3(dp.x, 1.9, dp.z) });
      const sh = C.shoulder('mom', 'ArmR'), L = C.palm('mom', 'ArmR').distanceTo(sh), d = hit.clone().sub(sh), dl = d.length();
      if (e < 0.02) break; mp = mp.clone().addScaledVector(v3(d.x, 0, d.z).normalize(), (dl - L) * 0.9); }
    if (e > 0.02) C.reachTo('mom', 'ArmR', hit, e); return dp; };
  st[12] = () => { const t = A(); square(); crowdSq('shock'); mayor(); slipUp('Daniel', v3(0.3, 2.05, 11.2));
    const w = ease(k01(T.grabbed - 0.1, T.grabbed + 0.25)); grab(w, t);
    S('dad', FAM.dad, PI - 0.3, { t, calm: true, face: t > T.went ? 'f_c_terror' : 'shock', lookAt: v3(0.6, 1.6, 10.6) });
    pale(ease(k01(T.went, T.went + 0.5)));
    S('mia', FAM.mia, PI, { t, calm: true, face: 'shock' }); };
  // S19 Mia stares at her crayon, then up at Daniel
  st[13] = () => { const t = A(); square(); crowdSq(); mayor(); grab(1, t);
    S('dad', FAM.dad, PI, { t, calm: true, face: 'f_c_terror' }); pale(1);
    // the crayon held up in front of her chest (right arm forward-in), she looks down at it; on "She" she looks up at Daniel
    const up = t > T.she13, ryM = PI - 0.6, F = C.fwd(ryM), R = C.right(ryM);
    const cp = FAM.mia.clone().addScaledVector(F, 0.62).addScaledVector(R, -0.02); cp.y = 1.12;
    const pose = lk => { S('mia', FAM.mia, ryM, { t, calm: true, face: up ? 'f_c_cry' : 'sad', lookAt: lk }); C.reachTo('mia', 'ArmR', cp); };
    pose(undefined); const hp = C.palm('mia', 'ArmR'); pose(up ? v3(0.6, 1.85, 10.75) : hp);
    SET.hold(SET.prop.crayon2, 'mia', 'ArmR', 1.9, PI / 2); lan(3, 3.6, 2.6, 12.6, 1.4); };
  const shots = {};
  for (const [k, f] of Object.entries(st)) shots[+k] = (u, t) => { f(u, t); E.cam(); };

  // ================================================================ the cut: sub-shot lists (world coordinates, fov 85)
  const sub = {};
  // S01 HOOK 0.00-5.70: Daniel lit in the front row (frame 1), orbit past him, lens travels to the mayor at the bowl, push, crane up
  sub[0] = [{ tag: 'hook', P: [2.0, 1.95, 12.6], L: [0.9, 1.8, 10.6], drift: D0, ease: 'out',
    beats: [K.orbit('town', 14, { dur: 0.8 }), { at: 'the', P: [1.95, 2.75, 9.2], lookTo: [0.0, 2.2, 14.6], dur: 0.85, ease: 'inOut', lead: -0.05 },   // back over the family's heads (between Daniel and Mia, 1 u clear of the crowd row)
      K.push('one', 0.88, 0.8, { ease: 'out' })] }];
  sub[1] = [
    { cont: true, tag: 'hook', beats: [K.crane('rows', 18, { dur: 0.8 })] },
    { at: 'midnight', tag: 'clock', P: [5.0, 6.4, 13.0], L: [7.4, 8.2, 15.2], drift: D0, beats: [K.push(0.05, 0.8, 0.7, { ease: 'out' })] },   // S02
    { at: 'and', tag: 'empty', P: [4.6, 2.6, -18.5], L: [0.6, 0.4, -27.5], drift: DR, beats: [K.crashIn('never', 0.45, { lead: -0.05 })] },   // S03
  ];
  // S04 + S05 + S06 (line 2)
  sub[2] = [
    // HUNT1: wide on the whole shore row first (was a 2-person medium: "the rule" had no town in it), push in to Mom + Dad
    { tag: 'rule', P: [0.5, 1.95, 0.6], L: [0, 1.75, -7.2], drift: DF, ease: 'out', beats: [K.push('nobody', 0.7, 0.8), K.whip('looks', -8, { dur: 0.65 })] },
    { at: 'not', tag: 'grown', P: [-0.2, 1.95, -3.2], L: [0.0, 2.1, -6.6], drift: D0, beats: [K.orbit('grownups', 14, { dur: 0.75 })] },
    { at: 'not#1', tag: 'kid', P: [-2.6, 1.8, -37.0], L: [-0.2, 1.25, -40], dis: 0.15, drift: D0, beats: [K.push('kid', 0.8, 0.7, { ease: 'out' })] },
  ];
  // S07 (line 3): still black water, a faint ripple; near-still creep
  sub[3] = [{ tag: 'water', P: [3.2, 2.2, -33.0], L: [0, 0.2, -40], drift: DR, beats: [K.push('what', 0.82, 1.4, { ease: 'in' })] }];
  // S08 + S09 (line 4): the kitchen birthday; the poster on "Old"
  sub[4] = [
    // "I'm Daniel" on him, then the lens turns onto Mia and the cake for "sister Mia", push on "turned" (she claps)
    // HUNT1: from the table's +X front corner: Daniel + the cake on "I'm Daniel" (he was a speck behind Mia's arms), the lens turns
    // onto Mia's face on "sister" (it used to land on the cake), push on "turned" (she claps, arms clear of the lens)
    { tag: 'bday', P: [399.2, 2.2, 2.9], L: [399.15, 1.7, -1.3], drift: D0, ease: 'out',
      beats: [{ at: 'sister', lookTo: [398.2, 1.3, 0.3], dur: 0.75, ease: 'inOut', lead: -0.1 }, K.push('turned', 0.88, 0.8)] },
    // HUNT1: Daniel AND the LAKE NIGHT poster in one frame (the poster was 30 deg off the right edge, so "Old enough for the bowl" had no bowl)
    { at: 'old', tag: 'poster', P: [401.0, 1.85, 1.6], L: [400.13, 1.75, -2.3], drift: D0, beats: [K.push('bowl', 0.9, 0.7, { lead: -0.2 })] },
  ];
  // S10 (line 5): the bedroom, "MY name" (push, not a crash), "pick me"
  sub[5] = [{ tag: 'room', P: [459.6, 1.95, 2.6], L: [458.2, 1.7, -0.4], drift: D0, ease: 'out',
    beats: [K.push('my', 0.82, 0.65, { ease: 'out', lead: -0.08 }), K.orbit('pick', -16, { dur: 0.75 })] }];
  // S11 (line 6): Daniel writing slip after slip, the pile grows
  sub[6] = [{ tag: 'write', P: [400.9, 2.15, 1.75], L: [400.05, 1.4, -0.9], drift: D0, beats: [K.crane('i', -10, { dur: 0.7 }), K.push('slip', 0.82, 0.8)] }];
  // S12 (line 7): Mia beside him with her purple crayon (dissolve in during an orbit)
  sub[7] = [{ tag: 'mia', P: [399.9, 2.8, 1.7], L: [398.55, 1.2, 0.0], dis: 0.15, drift: D0,   // HUNT1: high over the table's front edge: both kids writing, Mia's crayon hand on the paper in view (it was hidden under her arm blocks)
    beats: [K.orbit('mia', 14, { dur: 0.75 }), K.push('purple', 0.8, 0.7, { ease: 'out' }), K.orbit('writing', -12, { dur: 0.75 })] }];
  // S13 (line 8): the copy gag
  sub[8] = [{ tag: 'copy', P: [401.6, 2.1, 2.9], L: [399.46, 1.45, 0.13], drift: D0, beats: [K.push('everything', 0.9, 0.65)] }];
  // S14 (line 9): by day, the pile into the bowl
  sub[9] = [{ tag: 'dump', P: [1.4, 2.2, 10.4], L: [-0.75, 1.5, 13.1], drift: D0, ease: 'out', beats: [K.crane('pile', -10, { dur: 0.7 }), K.push('bowl', 0.8, 0.6)] }];
  // S15 (line 10): Lake Night, the square full; high wide from outside the lantern strings, push onto the bowl
  sub[10] = [{ tag: 'night', P: [2.4, 6.5, 2.0], L: [0, 1.4, 13.0], drift: DF, ease: 'out',
    beats: [K.push('mayor', 0.88, 0.85, { ease: 'inOut' }), K.orbit('slip', 8, { dur: 0.7 })] }];   // HUNT1: orbit, not crane -6 (the crane dropped the lens into the first lantern string: big paper lanterns over the crowd's heads)   // 0.88 (not 0.8): the nearest lantern string stays below the frame
  // S16 (line 11): crash onto the slip on "purple"; DANIEL readable >= 1 s
  sub[11] = [{ tag: 'slip', P: [0.5, 2.2, 10.4], L: [0, 1.8, 14.4], drift: D0, thump: 1.3,
    beats: [K.crashIn('purple', 0.55, { lead: -0.05 }), K.pullOut('daniel', 1.5, 6, { dur: 0.7 })] }];
  // S17 + S18 (line 12): Mom grabs Daniel / Dad goes white
  sub[12] = [
    { tag: 'grab', P: [1.8, 1.9, 13.0], L: [0.1, 1.55, 10.4], drift: D0, beats: [K.orbit('grabbed', -14, { dur: 0.7 })] },
    { at: 'dad', tag: 'dad', P: [-2.4, 2.55, 12.6], L: [-2.9, 2.45, 10.4], drift: D0, beats: [K.push('white', 0.8, 0.6, { ease: 'out' })] },
  ];
  // S19 (line 13): Mia stares at her crayon, then up at Daniel
  sub[13] = [{ tag: 'mia', P: [1.5, 1.75, 12.9], L: [2.8, 1.45, 10.6], drift: D0, ease: 'out',
    beats: [K.crane('crayon', -8, { dur: 0.7 }), K.orbit('she', 16, { dur: 0.75 }), K.push('fault', 0.8, 0.6)] }];

  return { lines: [0, 13], shots, sub };
}
