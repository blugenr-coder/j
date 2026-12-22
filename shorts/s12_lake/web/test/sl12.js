// docs/shotlist.md as runnable sub-shot lists (TEST=sl12): the #12 cut, camera keys of every shot over a STAND-IN staging.
// The staging here is the minimum to judge framing / light / blocking from the fov-85 lens (who stands where, faces, lanterns,
// the boat, the monster). It is NOT the act staging: the act authors copy the SUB lists into act1-3.js and stage for real
// (docs/STAGING.md + the E.SET.C helpers). Run:
//   TEST=sl12 STILLS=<dir> SHOTS=<lines> FRAC=0.5 node src/render.js stills 540 960
//   or one still per SHOT (mid of every segment): node <scratch>/segstills.js <dir>   (see docs/shotlist.md section 4)
export default function (E, T) {
  const { v3, PI, S, look, SET, CH, THREE, clamp, ease, walk } = E, K = E.B, C = SET.C, M = SET.MAP;
  const SUB = T.SUB, SH = T.SHOTS;
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' };   // near L
  const DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' };     // far L / long lens travel
  const DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };      // dread: near-still creep
  const A = () => E.T;                                     // absolute story time
  const k01 = (t0, t1) => clamp((A() - t0) / (t1 - t0));   // eased 0..1 between two absolute times
  const lan = (i, x, y, z, k = 1.6) => SET.lantern(i, v3(x, y, z), k);
  const arm = (id, j, x, y = 0, z = 0) => { if (CH[id]) CH[id].P[j].quaternion.setFromEuler(new THREE.Euler(x, y, z)); };

  // ------------------------------------------------------------------ shared stagings
  // A: the square at night. Family in the front row facing the table (+Z), the crowd behind, the mayor behind the table.
  const FAM = { dad: v3(-2.9, 0, 10.4), mom: v3(-1.0, 0, 10.6), dan: v3(0.9, 0, 10.6), mia: v3(3.0, 0, 10.6) };
  const MAYOR = v3(0, 0, 14.9), MHEAD = v3(0, 2.7, 14.9);
  const crowdSq = (face) => { for (let k = 0; k < 14; k++) { const r = k < 7 ? 0 : 1, x = -6.2 + (k % 7) * 2.05 + (r ? 1.0 : 0), z = r ? 6.0 : 8.2;
    S('c' + k, v3(x, 0, z), PI + ((k * 37) % 7 - 3) * 0.05, { t: A() + k, calm: true, face, lookAt: MHEAD }); } };
  const family = (o = {}) => { for (const id of ['dad', 'mom', 'dan', 'mia']) if (!(o.skip || []).includes(id))
    S(id, FAM[id], PI, { t: A(), calm: true, face: (o.faces || {})[id] || 'worried', lookAt: o.lookAt || MHEAD }); };
  const mayor = (o = {}) => S('mayor', MAYOR, 0, { t: A(), calm: true, face: o.face || 'normal', ...(o.pose || {}) });
  const sqLights = () => { lan(0, 1.3, 2.8, 12.4, 1.6); lan(1, 0.4, 3.0, 13.0, 1.8); lan(2, -1.8, 2.8, 12.2, 1.4); };
  const square = (lk = 'lakeNight', focus = v3(0, 1.5, 11)) => { look(lk, focus); if (lk !== 'lakeDay') sqLights(); };
  // SET.slipAt shows the word vertically MIRRORED (upside down, letters in reading order; sets.js, also its own set-sheet shot 30;
  // no rotation fixes a mirror): workaround here = negate the slip's local Z scale. The sets owner should fix slipFace / slipAt itself.
  const slipFix = (pos, target, word, s = 1.6) => { const o = SET.slipAt(pos, target, word, s); if (o) { o.scale.z = -s; o.updateMatrixWorld(true); } return o; };
  const slipUp = (word, target, k = 1) => { arm('mayor', 'ArmR', 0.6 + 0.9 * k, 0, -0.25); const hp = C.palm('mayor', 'ArmR');
    slipFix(v3(hp.x, hp.y + 0.12, hp.z - 0.08), target, word); };
  // D: the dock and the shore row (backs to the lake = ry PI = facing +Z / the town; turned = ry 0)
  const shoreXs = [-13.5, -11.4, -9.3, -7.2, -5.1, -3.0, 3.0, 5.1, 7.2, 9.3, 11.4, 13.5];
  const shoreRow = (ry = () => PI, face = 'closed') => shoreXs.forEach((x, k) => { const p = v3(x, 0, -7.4 + (k % 2) * 0.5);
    const r = typeof ry === 'function' ? ry(k) : ry; S('c' + k, p, r, { t: A() + k, calm: true, face }); });
  const turnRow = (t0, face = 'shock') => shoreXs.forEach((x, k) => C.turn('c' + k, v3(x, 0, -7.4 + (k % 2) * 0.5), PI, 0, A(), t0 + ((k * 5) % 12) * 0.09, { face }));
  // E: the boat
  const BT = (p = v3(0, 0, -40), ry = 0) => ({ p, ry, s: 1.8 });
  const bt0 = BT();
  const seatMid = (b = bt0) => C.boatPt(b, -0.07, 0.30, 0), seatBack = (b = bt0) => C.boatPt(b, -1.2, 0.35, 0);
  const floorAt = (b, x, z) => C.boatPt(b, x, 0.05, z);
  const boat = (b = bt0) => SET.boatAt(b.p, b.ry);
  const lanternFloor = (b = bt0) => { const L = SET.prop.lantern0; L.visible = true; L.quaternion.identity(); L.position.copy(floorAt(b, -0.6 / 1.8, 0.3 / 1.8)); L.updateMatrixWorld(true);
    const p = L.position; lan(0, p.x, p.y + 0.6, p.z, 2.0); SET.pool(0, p.x, p.z, 4.5, 0.8); };
  const lap = id => { C.setRot(id, 'ArmR', 0.55, 0, -0.18); C.setRot(id, 'ArmL', 0.55, 0, 0.18); };
  const danSeated = (face = 'worried', o = {}) => { const c = C.sitOn('dan', seatMid(), PI / 2, { face, ...o }); lap('dan'); return c; };
  const miaSeated = (face = 'worried', o = {}) => { C.hairTail(true); const c = C.sitOn('mia', seatBack(), -PI / 2, { face, ...o }); lap('mia'); return c; };
  const danLantern = (lift, k = 2.0) => { const lp = C.lantern('dan', SET.prop.lantern0, lift); SET.prop.lantern0.visible = true; SET.lantern(0, lp, k); SET.pool(0, lp.x, lp.z, 4.5, 0.8); return lp; };
  const lake = (focus = v3(0, 1, -42)) => look('lakeNight', focus);
  const fillBoat = (k = 1.2) => lan(1, -2.2, 2.4, -38.2, k);             // a camera-side warm fill for faces in the boat
  // B: kitchen, C: bedroom
  const KM = () => M.kit, KS = () => M.kit.SeatDaniel, KMIA = () => M.kit.SeatMia, KTC = () => M.kit.TableCentre;

  // ------------------------------------------------------------------ the shot functions (stand-in staging per line)
  const st = {};
  // 0 hook: the square at Lake Night; Daniel lit in the front row; the mayor lifts a slip out of the bowl
  st[0] = () => { square(); crowdSq(); family(); mayor(); const k = k01(2.69, 3.6); arm('mayor', 'ArmR', 0.6 + 1.0 * ease(k), 0, -0.2);
    if (k > 0.3) { const hp = C.palm('mayor', 'ArmR'); slipFix(v3(hp.x, hp.y + 0.1, hp.z - 0.06), v3(1.6, 2.0, 11.5), '', 1.2); } };
  // 1: (hook cont) then the clock at 12 ("midnight"), then the empty boat drifting out with one lantern ("And never comes back")
  st[1] = () => { const t = A();
    if (t < 5.70) return st[0]();
    if (t < 6.47) { square('lakeNight', v3(7.4, 8, 15.2)); SET.clockAt(12, 0); return; }
    lake(v3(0, 0.5, -30)); const b = BT(v3(0, 0, -26 - 0.6 * (t - 6.47)), PI / 2 + 0.2); boat(b); lanternFloor(b); };
  // 2: the rule: the town on the shore, eyes shut, backs to the lake; "Not the kid": Daniel in the boat, eyes shut
  st[2] = () => { const t = A();
    if (t < 10.63) { look('lakeNight', v3(0, 1.5, -8)); shoreRow(PI, 'closed'); S('mom', v3(-1.0, 0, -6.6), PI, { t, calm: true, face: 'closed' });
      S('dad', v3(1.2, 0, -6.4), PI, { t, calm: true, face: 'closed' }); S('mayor', v3(-3.0, 0, -5.6), PI, { t, calm: true, face: 'closed' });
      lan(0, 0, 3.0, -4.2, 2.0); lan(1, -4, 2.6, -4.6, 1.2); lan(2, 4, 2.6, -4.6, 1.2); return; }
    lake(); boat(); danSeated('closed'); C.lantern('dan', SET.prop.lantern0, 0, { lap: true }); SET.prop.lantern0.visible = true; lan(0, -1.4, 2.0, -38.6, 1.6); fillBoat(0.8); SET.pool(0, -0.3, -40, 4, 0.7); };
  // 3: still black water, a faint ripple where the boat would be
  st[3] = () => { lake(v3(0, 0, -40)); SET.ring(0, -40, 11.9, 0.6); SET.ring(0.6, -39.4, 12.4, 0.4); SET.pool(0, 0, -40, 3.5, 0.35); };
  // 4: kitchen, Mia's birthday; Daniel standing by the table; his smile drops at the LAKE NIGHT poster
  st[4] = () => { const t = A(), sd = KS(), sm = KMIA(); look('kitNight', v3(400, 1.3, -0.5)); SET.birthday(true);
    const drop = t > 17.0, tn = ease(k01(17.0, 17.5)); S('dan', v3(398.9, 0, -1.2), PI - 0.4 + (-0.70 - (PI - 0.4)) * tn, { t, calm: true, face: drop ? 'worried' : 'happy', lookAt: drop ? undefined : v3(sm.x, 1.6, sm.z) });
    C.sitOn('mia', sm, -PI / 2 - 0.5, { face: 'happy', clap: t > 15.9 && t < 17 ? 1 : 0 }); };
  // 5: his bedroom: "MY name", hand on his chest, determined
  st[5] = () => { const t = A(), e = M.bed.BedDanielEdge; look('bedNight', v3(458, 1.3, -1)); S('dan', v3(e.x + 0.4, 0, e.z + 1.2), PI + 0.3, { t, calm: true, face: t > 19.3 ? 'f_c_brave' : 'worried' });
    if (t > 19.3) C.addRot('dan', 'Head', 0.12 * Math.sin(Math.min(1, (t - 19.3) / 0.35) * PI)); };   // a nod on MY (no hand on chest: rigid R6 arms clip the torso)
  // 6-8: the kitchen table at night, writing slips; Mia copies with her purple crayon; the glasses push
  const writing = (o = {}) => { const t = A(), sd = KS(), sm = KMIA(), tc = KTC(); look('kitNight', v3(399.4, 1.2, -0.3));
    C.write('dan', v3(sd.x, 0.7, sd.z), PI, v3(400, 1.15, -0.35), t, { face: o.danFace || 'normal' });
    if (o.mia !== false) C.write('mia', v3(sm.x, 0.7, sm.z), -PI / 2, v3(398.85, 1.15, 0.3), t + 0.4, { crayon: SET.prop.crayon, face: o.miaFace || 'happy' });
    SET.pile(o.pile ?? 20, tc.x - 0.15, tc.y, tc.z - 0.35, 0.3); };
  st[6] = () => writing({ mia: false, pile: Math.round(6 + 14 * k01(21.9, 24.8)) });
  st[7] = () => writing({ pile: 24 });
  st[8] = () => { writing({ pile: 30, danFace: 'normal', miaFace: 'happy' }); const t = A();
    const g1 = E.holdW(t - 28.9, 0, 0.55), g2 = E.holdW(t - 29.15, 0, 0.55);   // he pushes his glasses up, she copies 0.25 s later (nothing there)
    if (g1 > 0.01) { C.reachTo('dan', 'ArmR', C.headC('dan').add(v3(0, -0.1, 0.35)), g1); }
    if (g2 > 0.01) { C.reachTo('mia', 'ArmR', C.headC('mia').add(v3(0.3, -0.1, 0)), g2); } };
  // 9: by day, Daniel tips the pile into the bowl, Mia proud beside him
  st[9] = () => { const t = A(); square('lakeDay', v3(0, 1.2, 12.5)); S('dan', v3(-0.5, 0, 12.0), PI, { t, calm: true, face: 'happy', reach: 0.6 });
    S('mia', v3(1.3, 0, 11.9), PI - 0.25, { t, calm: true, face: 'happy', armsUp: 0.3 }); SET.pile(Math.round(18 * (1 - k01(30.3, 31.2))), -0.5, M.table.y, 12.95); };
  // 10: Lake Night, the square full; the mayor's hand into the bowl; clock near 12
  st[10] = () => { square(); crowdSq(); family(); mayor(); SET.clockAt(11, 58); arm('mayor', 'ArmR', 0.6 + 0.5 * ease(k01(33.0, 33.6)), 0, -0.1); };
  // 11: "It was in purple crayon. Daniel." the slip turned to the crowd
  st[11] = () => { square(); crowdSq('shock'); family({ faces: { dan: 'shock', mia: 'shock', mom: 'shock', dad: 'shock' } }); mayor(); slipUp('Daniel', v3(0.3, 2.05, 11.2)); };
  // 12: Mom grabs Daniel; Dad goes white
  st[12] = () => { const t = A(); square(); crowdSq('shock'); mayor(); slipUp('Daniel', v3(0.3, 2.05, 11.2));
    const w = ease(k01(36.75, 37.1)); C.grab('mom', 'dan', v3(-0.6, 0, 10.6), PI, w, { t, kidFace: 'scared', side: -1 });
    S('dad', FAM.dad, PI - 0.3, { t, calm: true, face: t > 37.9 ? 'f_c_terror' : 'shock', lookAt: v3(0.6, 1.6, 10.6) });
    S('mia', FAM.mia, PI, { t, calm: true, face: 'shock' }); };
  // 13: Mia looks at her crayon, then up at Daniel
  st[13] = () => { const t = A(); square(); crowdSq(); mayor(); C.grab('mom', 'dan', v3(-0.6, 0, 10.6), PI, 1, { t, kidFace: 'scared', side: -1 }); S('dad', FAM.dad, PI, { t, calm: true, face: 'f_c_terror' });
    const up = t > 40.1; S('mia', FAM.mia, PI - 0.6, { t, calm: true, face: up ? 'f_c_cry' : 'sad', headX: up ? 0 : 0.45, lookAt: up ? v3(1.0, 1.9, 10.6) : undefined });
    arm('mia', 'ArmR', 1.1, 0, 0.1); SET.hold(SET.prop.crayon2, 'mia', 'ArmR', 1.9, PI / 2); lan(3, 3.6, 2.6, 12.6, 1.4); };
  // 14: Mia runs off crying into the street; Mom reaches after her, then tells Dad
  st[14] = () => { const t = A(); if (t < 42.72) { look('lakeNight', v3(-6, 1, 2)); C.run('mia', v3(1.6, 0, 6.0), v3(-14, 0, -3.5), clamp((t - 41.5) / 2.0), t);
      S('mom', v3(-0.2, 0, 8.6), PI / 2 + 0.9, { t, calm: true, face: 'worried', reach: 0.6 }); S('dan', v3(1.4, 0, 9.0), PI / 2 + 0.6, { t, calm: true, face: 'scared' });
      lan(0, -3, 2.8, 4.5, 1.5); lan(1, -8, 2.6, 0.5, 1.2); return; }
    square(); crowdSq(); S('mom', v3(-0.6, 0, 9.4), -PI / 2 - 0.3, { t, calm: true, face: 'worried', lookAt: v3(-2.4, 2.4, 9.8) });
    S('dad', v3(-2.4, 0, 9.8), PI / 2 + 0.3, { t, calm: true, face: 'f_c_terror', lookAt: v3(-0.6, 2.2, 9.4) }); lan(3, -1.5, 2.8, 7.4, 1.5); };
  // 15: the dock: the mayor hands Daniel a lantern and an oar, the boat waiting
  st[15] = () => { const t = A(); look('lakeNight', v3(0, 1.4, -12.5)); SET.boatAt(M.boatDock, 0);
    S('dan', v3(0.25, 0.45, -13.2), PI - 0.2, { t, calm: true, face: 'scared' }); S('mayor', v3(-0.35, 0.45, -11.2), -0.15, { t, calm: true, face: 'normal' });
    if (t > 45.72) { arm('dan', 'ArmR', 0.9, 0, 0.1); SET.hold(SET.prop.lantern0, 'dan', 'ArmR'); } else { arm('mayor', 'ArmR', 1.2, 0, 0); SET.hold(SET.prop.lantern0, 'mayor', 'ArmR'); }
    if (t > 46.17) { arm('dan', 'ArmL', 0.5, 0, -0.1); SET.hold(SET.prop.oar, 'dan', 'ArmL', 1.9, 0, v3(0, 1.0, 0)); }
    lan(0, 1.2, 2.4, -11.6, 1.8); lan(1, -1.0, 2.6, -10.0, 1.0); };
  // 16: Mom whispers the rule on the dock
  st[16] = () => { const t = A(); look('lakeNight', v3(0, 1.6, -12.4)); SET.boatAt(M.boatDock, 0);
    S('mom', v3(-0.35, 0.45, -11.4), -0.6, { t, calm: true, face: 'worried', headX: 0.25 });
    S('dan', v3(0.2, 0.45, -12.9), PI + 0.6, { t, calm: true, face: 'worried', headX: -0.25, lookAt: v3(-0.35, 2.6, -11.4) });
    arm('dan', 'ArmR', 0.2, 0, 0.1); SET.hold(SET.prop.lantern0, 'dan', 'ArmR'); lan(0, 1.4, 2.4, -12.0, 1.8); lan(1, -1.4, 2.4, -12.4, 1.0); };
  // 17: every grown-up turns their back (from the water); Mom last on the dock
  st[17] = () => { const t = A(); look('lakeNight', v3(0, 1.4, -9)); SET.boatAt(M.boatDock, 0);
    shoreXs.forEach((x, k) => C.turn('c' + k, v3(x, 0, -7.4 + (k % 2) * 0.5), 0, PI, t, 50.45 + ((k * 5) % 12) * 0.08, { face: 'closed' }));
    C.turn('dad', v3(1.6, 0, -6.6), 0, PI, t, 50.9, { face: 'closed' }); C.turn('mom', v3(-0.4, 0.45, -11.6), 0, PI, t, 51.2, { face: 'closed' });
    S('dan', v3(0.3, 0.45, -13.8), PI, { t, calm: true, face: 'scared' }); lan(0, 0.2, 2.6, -15.2, 1.6); lan(1, -5, 2.6, -9.5, 1.2); lan(2, 5, 2.6, -9.5, 1.2); };
  // 18: Daniel rows out onto the black lake, lantern low
  const rowB = () => BT(v3(0.4, 0, -19.5 - 0.9 * clamp(A() - 52.2, 0, 4)), PI / 2);
  st[18] = () => { const t = A(), b = rowB(); lake(v3(0, 0.8, -22)); boat(b); C.row('dan', SET.prop.oar, b, t * 2 * PI / 1.8, { face: 'worried' }); SET.prop.oar.visible = true;
    lanternFloor(b); SET.ring(b.p.x - 1.4, b.p.z + 0.5, Math.floor(t / 0.9) * 0.9, 0.5); };
  // 19-28: in the boat at BP
  const crayonAt = (x, z, spin = 0) => { const c = SET.prop.crayon; c.visible = true; c.position.copy(floorAt(bt0, x, z)); c.position.y += 0.035; c.rotation.set(PI / 2, spin, 0, 'YXZ'); c.updateMatrixWorld(true); };
  st[19] = () => { const t = A(); lake(); boat(); danSeated(t > 57.1 ? 'shock' : 'worried', { headX: t > 57.1 ? 0.4 : 0 }); lanternFloor(); fillBoat(0.9);
    const k = ease(k01(55.7, 57.1)); crayonAt(-1.0 + 0.55 * k, 0.12, k * 9); C.miaUnder(bt0); };
  st[20] = () => { lake(); boat(); danSeated('shock', { headX: 0.4 }); lanternFloor(); fillBoat(0.9); crayonAt(-0.45, 0.12, 0.3); C.miaUnder(bt0); };
  st[21] = () => { const t = A(); lake(); boat(); danSeated('shock', { headX: 0.3 }); danLantern(0.15 + 0.6 * ease(k01(59.7, 60.3)));
    fillBoat(0.8); crayonAt(-0.45, 0.12, 0.3); C.miaUnder(bt0, { face: 'worried', lookAt: CH.dan ? v3(0, 2.4, -40) : undefined }); };
  st[22] = () => { const t = A(); lake(); boat(); danSeated('shock'); danLantern(0.55); fillBoat(0.9);
    miaSeated('f_c_brave'); if (t > 64.9) C.lantern('mia', null, 0.8); else arm('mia', 'ArmR', 1.1, 0, 0.1); SET.hold(SET.prop.crayon2, 'mia', 'ArmR', 1.9, PI / 2); lan(2, -1.6, 2.3, -41.2, 0.9); };
  st[23] = () => { lake(); boat(); danSeated('scared', { headY: -0.5 }); miaSeated('scared', { headY: 0.5 }); danLantern(0.4); fillBoat(0.8);
    SET.churn(0, -40, 66.0, 2.5, 4.5); };
  const mon = (o) => SET.monster(o);
  st[24] = () => { const t = A(); lake(v3(0.2, 1.8, -46)); boat(); danSeated('f_c_terror', { lookAt: v3(0.4, 2, -50.5) }); miaSeated('f_c_terror', { lookAt: v3(0.4, 2, -50.5) }); danLantern(0.4); fillBoat(0.8);
    mon({ rise: ease(k01(69.3, 70.3)) * 0.85 + 0.15 * (t > 67.6 ? 1 : 0) }); SET.churn(0.4, -50.5, 67.4, 3, 3); };
  st[25] = () => { lake(v3(0, 1.4, -45)); boat(); danSeated('f_c_terror'); miaSeated('f_c_terror'); danLantern(0.4); fillBoat(0.8);
    mon({ rise: 1, jaws: ease(k01(70.7, 71.6)), open: 0.6 * ease(k01(72.5, 73.1)) }); };
  st[26] = () => { const t = A(); lake(); boat(); danSeated(t > 75.8 ? 'closed' : 'scared'); C.lantern('dan', SET.prop.lantern0, 0, { lap: true }); SET.prop.lantern0.visible = true;
    lan(0, -1.6, 2.1, -38.8, 1.7); SET.pool(0, 0, -40, 4.5, 0.8); miaSeated('scared'); mon({ rise: 1, jaws: 1, open: 0.6 }); };
  st[27] = () => { const t = A(); lake(); boat(); danSeated(t > 77.2 && t < 77.7 ? 'normal' : 'closed'); C.lantern('dan', SET.prop.lantern0, 0, { lap: true }); SET.prop.lantern0.visible = true;
    lan(0, -1.6, 2.1, -38.8, 1.4); lan(2, -2.6, 2.2, -41.6, 1.2); SET.pool(0, 0, -40, 4.5, 0.8);
    miaSeated('closed'); arm('mia', 'ArmR', 0.55, 0, -0.18); arm('mia', 'ArmL', 0.55, 0, 0.18); if (t > 80.4) C.addRot('mia', 'Torso', 0, 0, 0.03 * Math.sin(40 * t)); mon({ rise: 1, jaws: 1, open: 0.6 }); };
  // 28: the high pull-back: the boat beside the eye; the town's backs and lanterns on the far shore
  st[28] = () => { lake(v3(0, 1, -30)); boat(); danSeated('closed'); miaSeated('closed'); C.lantern('dan', SET.prop.lantern0, 0, { lap: true }); SET.prop.lantern0.visible = true;
    lan(0, -1.0, 2.0, -39.2, 1.6); SET.pool(0, 0, -40, 4.5, 0.8); mon({ rise: 1, jaws: 1, open: 0.3 }); shoreRow(PI, 'closed'); SET.boatAt(bt0.p, 0); };
  // 29-33: standing up, the look, the squint, the slide, MOM
  const danStand = (k, lift) => { C.standUp('dan', seatMid(), floorAt(bt0, -0.2 / 1.8, 0.25 / 1.8), PI / 2 + 0.5 * k, k, { face: k > 0.5 ? 'f_c_brave' : 'scared' }); return danLantern(lift, 2.4); };
  const miaStand = (k, crayonUp) => { C.hairTail(true); C.standUp('mia', seatBack(), floorAt(bt0, -1.3 / 1.8, -0.35 / 1.8), -PI / 2 + 0.4 * k, k, { face: k > 0.5 ? 'f_c_brave' : 'scared' });
    if (crayonUp) C.lantern('mia', null, crayonUp); SET.hold(SET.prop.crayon2, 'mia', 'ArmR', 1.9, PI / 2); };
  st[29] = () => { lake(v3(0.2, 2.6, -45)); boat(); const k = ease(k01(85.2, 85.7)); danStand(k, 0.3 + 0.7 * ease(k01(86.0, 86.5))); miaSeated('scared'); fillBoat(0.8); mon({ rise: 1, jaws: 1, open: 0 }); };
  st[30] = () => { lake(v3(0.2, 2.6, -45)); boat(); danStand(1, 1); miaStand(ease(k01(88.5, 89.0)), ease(k01(89.0, 89.4))); fillBoat(0.8); mon({ rise: 1, jaws: 1, open: 0 }); };
  st[31] = () => { lake(v3(0.4, 1.6, -50.5)); boat(); danStand(1, 1); miaStand(1, 1); mon({ rise: 1, jaws: 0, squint: ease(k01(91.2, 91.6)) }); lan(3, 0.4, 3.0, -44.0, 1.2); };
  st[32] = () => { const t = A(); lake(v3(0.4, 1.4, -47)); boat(); danStand(1, 1); miaStand(1, 1); fillBoat(0.6);
    const sl = ease(k01(92.6, 93.6)); mon({ rise: 1, jaws: 1, open: 0.6 + 0.4 * ease(k01(94.0, 94.5)), slide: sl, squint: 0.4 });
    if (t > 94.0) SET.boatAt(bt0.p, 0, 0.05 * Math.sin((t - 94) * 9) * Math.exp(-(t - 94) * 0.8)); };
  st[33] = () => { const t = A(); lake(v3(-1.4, 2, -40)); boat(); danStand(1, 1); C.hairTail(true);
    C.standUp('mia', seatBack(), floorAt(bt0, -1.3 / 1.8, -0.35 / 1.8), PI * 0.98, 1, { face: t > 95.3 ? 'f_c_scream' : 'scared' });
    if (t > 95.35) { const hc = C.headC('mia'); C.reachTo('mia', 'ArmR', hc.clone().add(v3(0.25, -0.05, 0.3))); C.reachTo('mia', 'ArmL', hc.clone().add(v3(-0.25, -0.05, 0.3))); }
    mon({ rise: 1, jaws: 1, open: 1, slide: 1 }); lan(2, -2.6, 2.6, -37.6, 1.6); };
  // 34-35: Mom's lantern turns first, then Dad's, then the whole town's; the light on the eye
  const momP = v3(-0.3, 0.45, -13.8), dadP = v3(0.8, 0.45, -11.2);
  const lanternUp = (id, ob, k) => { const lp = C.lantern(id, ob, k); ob.visible = true; return lp; };
  st[34] = () => { const t = A(); look('lakeNight', v3(0, 1.6, -12)); SET.boatAt(M.boatDock, 0); shoreRow(PI, 'closed');
    C.turn('mom', momP, PI, 0, t, 97.85, { face: 'shock' }); const lp = lanternUp('mom', SET.prop.lantern1, ease(k01(98.5, 99.0))); SET.lantern(0, lp, 2.2);
    S('dad', dadP, PI, { t, calm: true, face: 'closed' }); };
  st[35] = () => { const t = A(); look('lakeNight', v3(0, 1.4, -20)); SET.boatAt(M.boatDock, 0);
    S('mom', momP, 0, { t, calm: true, face: 'f_c_brave' }); SET.lantern(0, lanternUp('mom', SET.prop.lantern1, 1), 2.2);
    C.turn('dad', dadP, PI, 0, t, 99.95, { face: 'f_c_brave' }); SET.lantern(1, lanternUp('dad', SET.prop.lantern2, ease(k01(100.4, 100.8))), 1.8);
    turnRow(100.95, 'f_c_brave'); const k = ease(k01(101.0, 102.4)); SET.townLight(k); SET.lakeLanterns(k);
    if (t > 102.0) { boat(); mon({ rise: 1, jaws: 1, open: 0.6, slide: 1, squint: 1 }); danStand(1, 1); miaStand(1, 1); } };
  // 36: the eye blinks, sinks, never comes back
  st[36] = () => { const t = A(); lake(v3(0.4, 1.0, -48)); boat(); danStand(1, 1); miaStand(1, 0.6); SET.townLight(1); SET.lakeLanterns(1);
    const sk = ease(k01(104.1, 105.3)); mon({ rise: 1, jaws: 1, open: 0.3 * (1 - sk), slide: 1, blink: t > 103.45 && t < 103.62 ? 1 : 0, sink: sk });
    if (t > 104.1) SET.churn(0.4, -48.5, 104.1, 1.6, 3); };
  // 37: the hug on the dock; Daniel's glasses fall onto the planks
  st[37] = () => { const t = A(); look('lakeNight', v3(0, 1.5, -12.5)); SET.boatAt(M.boatDock, 0); SET.lakeLanterns(1);
    const ng = t > 107.1, kid = ng ? 'danNG' : 'dan'; C.hug('mom', kid, v3(-0.1, 0.45, -11.9), PI, { back: 'mia', kidFace: ng ? 'happy' : 'closed', momFace: 'cry', t });
    S('dad', v3(-1.3, 0.45, -13.4), PI + 0.9, { t, calm: true, face: 'happy' });
    if (ng) { const g = SET.prop.glasses, kk = ease(k01(107.1, 107.5)), hc = C.headC('danNG'), to = v3(-0.55, 0.47, -11.0);   // off his face, down beside him on the camera side (not under Mom's feet)
      g.visible = true; g.position.set(hc.x + (to.x - hc.x) * kk, hc.y + (to.y - hc.y) * kk * kk, hc.z + (to.z - hc.z) * kk); g.rotation.set(-PI / 2 * kk, 0.4, 0.5 * Math.sin(PI * kk)); g.updateMatrixWorld(true); } lan(0, 1.2, 2.6, -12.4, 1.8); lan(1, -1.6, 2.6, -13.2, 1.2); };
  // 38-41: next year in the square
  st[38] = () => { const t = A(); square(); crowdSq('happy'); family({ faces: { dan: 'happy', mia: 'grin', mom: 'happy', dad: 'happy' }, skip: [] });
    const u = clamp((t - 108.3) / 1.9); walk('mayor', v3(-4.5, 0, 15.6), v3(0, 0, 14.9), Math.min(u, 0.999), t, { speed: 1.6 });
    SET.lakeLanterns(1); };
  st[39] = () => { const t = A(); square(); crowdSq('happy'); family({ faces: { dan: 'happy', mia: 'grin', mom: 'happy', dad: 'happy' } }); mayor();
    SET.bowlFill(false); SET.slipText('Nobody'); const sl = SET.prop.slip; sl.visible = true; sl.scale.setScalar(1.0); sl.position.set(0.02, M.bowl.y + 0.16, 13.5); sl.rotation.set(0, 0.5 + PI, 0); sl.scale.z = -1; sl.updateMatrixWorld(true); };
  st[40] = () => { square(); crowdSq('f_c_gasp'); family({ faces: { dan: 'f_c_gasp', mia: 'grin', mom: 'f_c_gasp', dad: 'f_c_gasp' } }); mayor(); SET.bowlFill(false);
    slipUp('Nobody', v3(0, 2.2, 20), ease(k01(114.0, 114.5)));   // he reads it himself first (face away from the crowd)
  };
  st[41] = () => { square(); crowdSq('happy'); family({ faces: { dan: 'grin', mia: 'grin', mom: 'happy', dad: 'happy' } }); mayor({ face: 'happy' }); SET.bowlFill(false); slipUp('Nobody', v3(0.3, 2.05, 11.2)); SET.lakeLanterns(1); };
  for (const [k, f] of Object.entries(st)) SH[+k] = (u, t) => { f(u, t); E.cam(); };

  // ------------------------------------------------------------------ the cut: sub-shot lists (world coordinates, fov 85)
  // ACT 1 ---------------------------------------------------------------------------------------------------------------------
  // S01 HOOK 0.00-5.70: Daniel lit in the front row (frame 1), orbit past him, whip to the mayor at the bowl, push in, crane up
  SUB[0] = [{ tag: 'hook', P: [2.0, 1.95, 12.6], L: [0.9, 1.8, 10.6], drift: D0, ease: 'out',
    beats: [K.orbit('town', 14, { dur: 0.8 }), { at: 'the', P: [2.3, 2.6, 8.5], lookTo: [0.0, 2.2, 14.6], dur: 0.85, ease: 'inOut', lead: -0.05 },
      K.push('one', 0.88, 0.8, { ease: 'out' })] }];
  SUB[1] = [
    { cont: true, tag: 'hook', beats: [K.crane('rows', 18, { dur: 0.8 })] },
    { at: 'midnight', tag: 'clock', P: [5.0, 6.4, 13.0], L: [7.4, 8.2, 15.2], drift: D0, beats: [K.push(0.05, 0.8, 0.7, { ease: 'out' })] },   // S02 clock at 12
    { at: 'and', tag: 'empty', P: [4.6, 2.6, -18.5], L: [0.6, 0.4, -27.5], drift: DR,                                                  // S03 the empty boat
      beats: [K.crashIn('never', 0.45, { lead: -0.05 })] },
  ];
  // S04 + S05 + S06 (line 2): the shore row eyes shut, backs to the lake; Mom / Dad; "Not the kid": Daniel in the boat
  SUB[2] = [
    { tag: 'rule', P: [0.8, 2.2, -1.6], L: [0, 1.5, -8.2], drift: DF, ease: 'out', beats: [K.push('nobody', 0.75, 0.8), K.whip('looks', -10, { dur: 0.65 })] },
    { at: 'not', tag: 'grown', P: [-0.2, 1.95, -3.2], L: [0.0, 2.1, -6.6], drift: D0, beats: [K.orbit('grownups', 14, { dur: 0.75 })] },
    { at: 'not#1', tag: 'kid', P: [-2.6, 1.8, -37.0], L: [-0.2, 1.25, -40], dis: 0.15, drift: D0, beats: [K.push('kid', 0.8, 0.7, { ease: 'out' })] },
  ];
  // S07 (line 3): still black water, a faint ripple; near-still creep down
  SUB[3] = [{ tag: 'water', P: [3.2, 2.2, -33.0], L: [0, 0.2, -40], drift: DR, beats: [K.push('what', 0.82, 1.4, { ease: 'in' })] }];
  // S08 (line 4): the kitchen birthday; whip to Mia on "Mia"; the poster on "Old"
  SUB[4] = [
    { tag: 'bday', P: [399.9, 2.0, 2.6], L: [398.6, 1.5, -0.4], drift: D0, ease: 'out',
      beats: [K.orbit('sister', -12, { dur: 0.7 }), K.push('turned', 0.8, 0.8)] },
    { at: 'old', tag: 'poster', P: [398.1, 2.4, 0.6], L: [401.6, 1.85, -4.3], drift: D0, beats: [K.push('bowl', 0.8, 0.7, { lead: -0.2 })] },
  ];
  // S10 (line 5): the bedroom, "MY name" (push, not a crash), "pick me"
  SUB[5] = [{ tag: 'room', P: [459.6, 1.95, 2.6], L: [458.2, 1.7, -0.4], drift: D0, ease: 'out',
    beats: [K.push('my', 0.82, 0.65, { ease: 'out', lead: -0.08 }), K.orbit('pick', -16, { dur: 0.75 })] }];
  // S11 (line 6): Daniel writing slip after slip, the pile grows
  SUB[6] = [{ tag: 'write', P: [401.9, 2.25, 1.4], L: [400.0, 1.45, -0.9], drift: D0, beats: [K.crane('i', -10, { dur: 0.7 }), K.push('slip', 0.82, 0.8)] }];
  // S12 (line 7): Mia beside him with her purple crayon (dissolve in during an orbit)
  SUB[7] = [{ tag: 'mia', P: [399.6, 2.2, 2.6], L: [398.9, 1.45, 0.1], dis: 0.15, drift: D0,
    beats: [K.orbit('mia', 14, { dur: 0.75 }), K.push('purple', 0.8, 0.7, { ease: 'out' }), K.orbit('writing', -12, { dur: 0.75 })] }];
  // S13 (line 8): the copy gag: he pushes his glasses, she pushes nothing
  SUB[8] = [{ tag: 'copy', P: [400.9, 2.0, 2.4], L: [399.2, 1.55, -0.3], drift: D0, beats: [K.push('everything', 0.78, 0.65)] }];
  // S14 (line 9): by day, the pile into the bowl
  SUB[9] = [{ tag: 'dump', P: [1.6, 2.4, 16.4], L: [0, 1.3, 12.6], drift: D0, ease: 'out', beats: [K.crane('pile', -10, { dur: 0.7 }), K.push('bowl', 0.8, 0.6)] }];
  // S15 (line 10): Lake Night, the square full; high wide, crane down onto the bowl
  SUB[10] = [{ tag: 'night', P: [2.4, 6.5, 2.0], L: [0, 1.4, 13.0], drift: DF, ease: 'out',   // outside the lantern strings (z 5.6 / 10.6 / 16.4): the lens never crosses them
    beats: [K.push('mayor', 0.8, 0.85, { ease: 'inOut' }), K.crane('slip', -6, { dur: 0.7 })] }];
  // S16 (line 11): crash onto the slip on "purple"; hold DANIEL readable >= 1 s
  SUB[11] = [{ tag: 'slip', P: [0.5, 2.2, 10.4], L: [0, 1.8, 14.4], drift: D0, thump: 1.3,
    beats: [K.crashIn('purple', 0.55, { lead: -0.05 }), K.pullOut('daniel', 1.5, 6, { dur: 0.7 })] }];
  // S17 + S18 (line 12): Mom grabs Daniel / Dad goes white
  SUB[12] = [
    { tag: 'grab', P: [1.8, 1.9, 13.0], L: [0.1, 1.55, 10.4], drift: D0, beats: [K.orbit('grabbed', -14, { dur: 0.7 })] },
    { at: 'dad', tag: 'dad', P: [-2.4, 2.55, 12.6], L: [-2.9, 2.45, 10.4], drift: D0, beats: [K.push('white', 0.8, 0.6, { ease: 'out' })] },
  ];
  // S19 (line 13): Mia stares at her crayon, then up at Daniel
  SUB[13] = [{ tag: 'mia', P: [1.5, 1.75, 12.9], L: [2.8, 1.45, 10.6], drift: D0, ease: 'out',
    beats: [K.crane('crayon', -8, { dur: 0.7 }), K.orbit('she', 16, { dur: 0.75 }), K.push('fault', 0.8, 0.6)] }];
  // ACT 2 ---------------------------------------------------------------------------------------------------------------------
  // S20 + S21 (line 14): Mia runs off into the dark street; Mom tells Dad
  SUB[14] = [
    { tag: 'run', P: [3.4, 2.4, 8.4], L: [-3.5, 0.9, 2.5], drift: DF, beats: [K.whipTo('off', [-10.5, 0.9, -2.8], { dur: 0.8, ease: 'out' })] },
    { at: 'mom', tag: 'momdad', P: [-1.6, 2.2, 13.6], L: [-1.3, 1.9, 9.6], dis: 0.15, drift: D0, beats: [K.orbit('hide', -14, { dur: 0.75 })] },
  ];
  // S22 (line 15): the dock, torches; lantern, then the oar
  SUB[15] = [{ tag: 'give', P: [2.6, 2.0, -12.6], L: [0, 1.6, -12.2], drift: D0, ease: 'out',
    beats: [K.push('lantern', 0.8, 0.6), K.crane('oar', -8, { dur: 0.7 })] }];
  // S23 + S24 (line 16): Mom whispers; reverse onto Daniel on "Close"
  SUB[16] = [
    { tag: 'whisper', P: [2.4, 2.0, -12.3], L: [-0.1, 1.9, -12.1], drift: D0, beats: [K.push('still', 0.82, 0.7)] },
    { at: 'close', tag: 'rev', P: [-2.2, 3.1, -10.4], L: [0.2, 1.6, -12.9], drift: D0, beats: [K.push("don't", 0.8, 0.6, { ease: 'out' })] },
  ];
  // S25 (line 17): from the water, the whole shore turns its back (staggered), Mom last
  SUB[17] = [{ tag: 'turn', P: [1.6, 3.8, -19.5], L: [0, 1.6, -8.5], drift: DF, beats: [K.pullOut('turned', 1.35, 6, { dur: 0.8 })] }];
  // S26 (line 18): rowing out, lantern low (stern-high 3/4, the dock behind); dissolve in during the push
  SUB[18] = [{ tag: 'row', P: [-4.4, 3.2, -20.4], L: [0.3, 1.0, -21.5], dis: 0.15, drift: DF, ease: 'out',
    beats: [K.orbit('rowed', 18, { dur: 0.8 }), K.push('lantern', 0.8, 0.7)] }];
  // S27 (line 19): low inside the boat, the crayon rolls to his shoe
  SUB[19] = [{ tag: 'roll', P: [-0.6, 2.6, -36.9], L: [-0.5, 0.4, -40.0], drift: D0, beats: [K.whipTo('hit', [-0.3, 0.35, -39.75], { dur: 0.6 }), K.push('shoe', 0.82, 0.5)] }];
  // S28 (line 20): "A purple crayon." on the floor in the lantern light (floor level, not a hand)
  SUB[20] = [{ tag: 'crayon', P: [-1.6, 2.3, -37.6], L: [-0.7, 0.3, -39.8], drift: DR, beats: [K.push('purple', 0.85, 0.7, { ease: 'out' })] }];
  // S29 + S30 (line 21): he lifts the lantern; POV over it: under the back seat, Mia (crash on "Mia")
  SUB[21] = [
    { tag: 'lift', P: [-3.2, 1.85, -37.6], L: [-0.2, 1.6, -40.0], drift: D0, beats: [K.crane('lantern', 10, { dur: 0.6 })] },
    { at: 'under', tag: 'pov', P: [0.1, 3.0, -39.0], L: [-2.3, 0.5, -40.0], drift: D0, beats: [K.crashIn('mia', 0.6, { lead: -0.06 })] },
  ];
  // S31 (line 22): "You go, I go" two-shot in lantern light, held through "I copy you" (orbit, then a push onto Mia's raised crayon)
  SUB[22] = [{ tag: 'two', P: [-1.0, 2.3, -35.4], L: [-1.2, 1.4, -40.0], drift: D0,
    beats: [K.orbit('go#1', -14, { dur: 0.75 }), K.push('copy', 0.8, 0.6, { ease: 'out' })] }];
  // S33 (line 23): wide, bubbles + rings round the boat
  SUB[23] = [{ tag: 'bubble', P: [7.5, 3.6, -30.5], L: [0, 0.4, -41.0], drift: DF, beats: [K.push('bubbling', 0.82, 0.8)] }];
  // S34 (line 24): over Daniel's shoulder: crash on "eye", snap pull-out on "big"
  SUB[24] = [{ tag: 'eye', P: [3.4, 2.7, -33.6], L: [0.3, 1.8, -47], drift: D0,
    beats: [K.crashIn('eye', 0.5, { lead: -0.05 }), K.pullOut('big', 2.0, 8, { dur: 0.7 }), K.crane('rose', 6, { dur: 0.8 })] }];
  // S35 (line 25): wide profile, the jaws slide open, boat small
  SUB[25] = [{ tag: 'jaws', P: [14.5, 2.0, -40.0], L: [0, 1.5, -45.0], drift: DF, beats: [K.push('teeth', 0.85, 0.8), K.crane('open', 4, { dur: 0.7 })] }];
  // S36 (line 26): Daniel eyes shut, lantern in his lap: medium push in
  SUB[26] = [{ tag: 'shut', P: [-2.9, 1.8, -37.4], L: [-0.1, 1.35, -40.0], drift: D0, ease: 'out', beats: [K.push('sat', 0.85, 0.7), K.push('closed', 0.85, 0.7)] }];
  // S37 + S38 (line 27): he peeks; Mia exactly like him, eyes shut, shaking
  SUB[27] = [
    { tag: 'peek', P: [-2.6, 1.9, -36.8], L: [-0.3, 1.45, -40.0], drift: D0, beats: [K.whip('mia', -14, { dur: 0.6 })] },
    { at: 'she', tag: 'twin', P: [0.2, 2.6, -38.7], L: [-2.1, 1.3, -40.0], drift: D0, beats: [K.push('exactly', 0.85, 0.7), K.push('shaking', 0.85, 0.6)] },
  ];
  // ACT 3 ---------------------------------------------------------------------------------------------------------------------
  // S39 (line 28): slow high pull-back: the boat beside the eye, the shore's backs and lanterns (dissolve in on the move)
  SUB[28] = [{ tag: 'back', P: [-1.4, 6.5, -32.0], L: [0.2, 1.0, -42.5], dis: 0.18, drift: DR, ease: 'out',
    beats: [K.pullOut('before', 1.25, 6, { dur: 1.4, ease: 'inOut' }), K.whipTo('town', [0, 2.0, -12], { dur: 0.9, ease: 'inOut' })] }];
  // S40 (line 29): low hero: he stands, lifts the lantern; crash on "looked"
  SUB[29] = [{ tag: 'hero', P: [-3.4, 1.6, -35.4], L: [-0.1, 2.0, -40.0], drift: D0,
    beats: [K.crane('stood', 8, { dur: 0.6 }), K.crashIn('looked', 0.5, { lead: -0.05 })] }];
  // S41 (line 30): Mia stands up and copies him, both standing (snap pull-out)
  SUB[30] = [{ tag: 'both', P: [-2.0, 2.2, -33.2], L: [-0.6, 1.9, -40.0], drift: D0, beats: [K.pullOut('stood', 1.4, 4, { dur: 0.6 }), K.orbit('too', -10, { dur: 0.7 })] }];
  // S42 (line 31): close on the eye from above the jaw line: it stops, squints
  SUB[31] = [{ tag: 'squint', P: [0.4, 3.4, -42.0], L: [0.4, 1.6, -50.5], drift: DR, beats: [K.push('squinted', 0.8, 0.7, { ease: 'out' })] }];
  // S43 + S44 (line 32): it slides closer (high 3/4); "The jaws opened wider" low -- THE ONE SHAKE on "wider"
  SUB[32] = [
    { tag: 'slide', P: [6.0, 3.6, -33.6], L: [0.4, 1.0, -46.0], drift: D0, beats: [K.push('closer', 0.8, 0.9)] },
    { at: 'the', tag: 'wider', P: [6.5, 2.2, -35.5], L: [-0.6, 1.4, -44.5], drift: D0, riser: 0.45, thump: 1.4, shakeAt: 'wider',
      beats: [K.push('opened', 0.85, 0.5)] },
  ];
  // S45 (line 33): Mia screams MOM toward the shore: crash on "MOM"
  SUB[33] = [{ tag: 'scream', P: [-1.7, 2.1, -33.6], L: [-1.4, 1.9, -40.0], drift: D0, beats: [K.crashIn('mom', 0.5, { lead: -0.05 })] }];
  // S46 (line 34): from the water: one lantern on the dock turns around. Mom's.
  SUB[34] = [{ tag: 'mom', P: [2.2, 2.6, -18.6], L: [-0.2, 1.8, -13.6], drift: D0, beats: [K.push('lantern', 0.8, 0.7), K.crane("mom's", 6, { dur: 0.7 })] }];
  // S47 + S48 (line 35): Dad, the whole town (wide, lanterns across the water); "Every light on it": the lit eye
  SUB[35] = [
    { tag: 'town', P: [3.2, 3.0, -22.0], L: [0, 1.4, -10.0], dis: 0.15, drift: DF, beats: [K.pullOut('whole', 1.45, 10, { dur: 0.8 })] },
    { at: 'every', tag: 'lit', P: [-6.0, 3.2, -33.5], L: [0.4, 1.6, -48.0], drift: D0, beats: [K.push('light', 0.82, 0.7)] },
  ];
  // S49 (line 36): the eye blinks, sinks; the water goes flat
  SUB[36] = [{ tag: 'sink', P: [4.0, 2.6, -36.0], L: [0.4, 1.0, -48.0], drift: DR, beats: [K.crane('sank', -6, { dur: 0.8 }), K.push('never', 0.85, 0.9)] }];
  // S50 (line 37): the hug on the dock, the glasses drop (medium-wide, 3/4 of Mom)
  SUB[37] = [{ tag: 'hug', P: [-2.4, 2.5, -9.4], L: [-0.1, 1.5, -11.7], drift: D0, ease: 'out', beats: [K.push('hard', 0.85, 0.6), K.crane('glasses', -10, { dur: 0.6 })] }];
  // S51 (line 38): next year, the mayor carries the bowl (wide square, dissolve in on the move)
  SUB[38] = [{ tag: 'next', P: [3.2, 3.6, 6.4], L: [-0.8, 1.6, 14.0], dis: 0.18, drift: DF, ease: 'out', beats: [K.push('bowl', 0.82, 0.7)] }];
  // S52 + S53 (line 39): the one slip in the bowl (from above); "Purple crayon": Mia + Daniel grin in the front row
  SUB[39] = [
    { tag: 'one', P: [0.3, 3.0, 12.6], L: [0, 1.0, 13.5], drift: D0, beats: [K.push('slip', 0.82, 0.6)] },
    { at: 'purple', tag: 'grin', P: [2.0, 2.0, 13.4], L: [1.95, 1.6, 10.6], drift: D0, beats: [K.orbit('crayon', 12, { dur: 0.7 })] },
  ];
  // S54 (line 40): he unfolds it, the town holds its breath
  SUB[40] = [{ tag: 'unfold', P: [1.6, 2.1, 11.6], L: [0, 2.2, 14.9], drift: D0, beats: [K.orbit('whole', -12, { dur: 0.75 }), K.push('breath', 0.85, 0.6)] }];
  // S55 (line 41): "Nobody." crash onto the slip, then the snap pull-out over the grinning kids to the end
  SUB[41] = [{ tag: 'nobody', P: [0.5, 2.2, 10.4], L: [0, 1.8, 14.4], drift: D0, thump: 1.3,
    beats: [K.crashIn('nobody', 0.55, { lead: -0.04 }), K.pullOut(0.75, 2.4, 10, { dur: 0.7 })] }];
}
