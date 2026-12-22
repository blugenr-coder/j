// s10 "The Last Street" - ACT 3: lines 26-38 (SCRIPT #27-39), shots S36-S51 of docs/shotlist.md (the authority for every
// camera key; web/test/sl_10.js SUB[26..38] is the same list). Staging: docs/STAGING.md (positions, poses, continuity).
//   26 S36 DONG seven: Daniel stands up from setting the crowns down, turns 3/4 to the lens and points at the Knight; it flares
//   27 S37 the reveal (pawn hat -> knight head in a gold flash, CRASH 5 on "horse")  S38 the kids stop chanting (gasp)
//   28 S39 he walks to the e8 kid spot and crouches; up to the aerial on "Two"
//   29 S40 jump 1 over the bakery to d6        30 S41 jump 2 over the school to e4 (dissolve in)
//   31 S42 jump 3 over Kyle (ducking) and the ring's east pawns, into the ring beside Mia
//   32 S43 he turns his back to her, crouches, she hops on    S44 "Horsey?" "Horsey." medium
//   33 S45 KEY: the escape L with Mia on his back, CRASH 6 at the apex, snap out on the landing (c4)
//   34 S46 DONG twelve on the tower    S47 the ring slams shut on nothing: THE SHAKE; the first fireworks
//   35 S48 the Fog slides back a street (dissolve in); the grown-ups thaw, Mom runs round the ring to c4
//   36 S49 Mia laughs, pats the horse head     37 S50 "I came back, didn't I?" CRASH 7     38 S51 the crane up to the board
// Props this act owns (shown only on its own frames, see `mine`): the crown stack on the paving, the reveal's gold flash,
// landing dust rings, the fireworks (in-world points in the sky, no 2D).
export default function act3(E) {
  const { B, v3, PI, S, look, cam, clamp, lerp, THREE } = E;
  const SET = E.SET, C = () => SET.cast, CH = E.CH;
  E.CAM.cutOffset = 0.03;   // shotlist §1: the reference cut, one frame after the sentence's first word (same value as acts 1-2)
  // drift presets (shotlist §1)
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' }, DL = { v: 0.05, yaw: 0.2, pitch: 0.1, push: 0.15, mode: 'wander' };
  const at = (i, w) => { const x = E.lineWordTime(i, w, 0); return x === null ? E.TIMING.timing[i].start : x; };
  const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const g = (x, z) => SET.groundY(x, z);
  const P3 = (x, z) => v3(x, g(x, z), z);
  const RC = v3(-6, 0, -30);                                // the ring's centre (d2), Mia's square

  // ---------------------------------------------------------------- props owned by this act (hidden on every other frame)
  const mine = [];   // objects shown only when one of this act's shots staged the frame being rendered
  let stamp = -1;
  const own = o => { mine.push(o); o.visible = false; E.scene.add(o); return o; };
  { const prev = E.scene.onBeforeRender; E.scene.onBeforeRender = function (...a) { if (stamp !== E.T) for (const o of mine) o.visible = false; if (prev) prev.apply(this, a); }; }
  const begin = (name, focus) => { stamp = E.T; for (const o of mine) o.visible = false; look(name, focus); };
  // the crown stack Daniel set down at (3, 0, 45.9) on line 25 (act 2); any other loose stack in the scene is hidden here so
  // the two never overlap
  let stack = null;
  const stackOn = () => { if (!stack) { stack = own(C().crownStack(3)); stack.name = 'CrownStackA3'; }
    for (const o of E.scene.children) if (o.name === 'CrownStack' && o !== stack) o.visible = false;
    stack.visible = true; stack.position.set(3, g(3, 45.75), 45.75); stack.rotation.set(0, 0.3, 0); };
  // the reveal's gold flash: a warm point light + an additive glow ball at his head
  const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), rg = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.25, 'rgba(255,235,180,0.8)'); rg.addColorStop(1, 'rgba(255,200,90,0)'); x.fillStyle = rg; x.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const flashL = own(new THREE.PointLight(0xffd27a, 0, 9, 1.6));
  const flashS = own(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: 0xffe0a0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })));
  const flash = (p, k) => { if (k <= 0.01) return; flashL.visible = flashS.visible = true; flashL.position.copy(p); flashL.intensity = 30 * k;
    flashS.position.copy(p); flashS.scale.setScalar(0.6 + 1.6 * k); flashS.material.opacity = 0.85 * k; };
  // landing dust: a flat soft ring on the paving that grows and fades (0.55 s)
  const dustM = [0, 1].map(() => own(new THREE.Mesh(new THREE.RingGeometry(0.55, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xc9ccd6, transparent: true, depthWrite: false, side: THREE.DoubleSide }))));
  let dustN = 0;
  const dust = (p, t0) => { const u = (E.T - t0) / 0.55; if (u < 0 || u > 1) return; const m = dustM[dustN++ % 2]; m.visible = true;
    m.position.set(p.x, g(p.x, p.z) + 0.04, p.z); m.rotation.set(-PI / 2, 0, 0); m.scale.setScalar(0.8 + 1.6 * Math.sqrt(u)); m.material.opacity = 0.45 * (1 - u); };

  // ---------------------------------------------------------------- fireworks (from "closed", line 34): in-world bursts
  const FW = (() => { const N = 70, bursts = [], cols = [0xffd36a, 0xff6f91, 0x7fd6ff, 0xb6ff8a, 0xffffff, 0xffa04a, 0xc79bff];
    let s = 12345; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const t0 = at(34, 'closed') + 0.1, t1 = E.TOTAL + 0.5;
    for (let t = t0, k = 0; t < t1; t += 0.42 + 0.25 * rnd(), k++) {   // sites ring the board so that every lens sees some sky bursts
      const a = rnd() * 2 * PI, r = 62 + 26 * rnd(); bursts.push({ t, p: v3(Math.cos(a) * r, 30 + 22 * rnd(), Math.sin(a) * r + 6), c: new THREE.Color(cols[k % cols.length]), v: 7 + 4 * rnd(), d: [] });
      const b = bursts[bursts.length - 1]; for (let j = 0; j < N; j++) { const z = 2 * rnd() - 1, ph = 2 * PI * rnd(), q = Math.sqrt(1 - z * z); b.d.push(v3(q * Math.cos(ph), z, q * Math.sin(ph)).multiplyScalar(0.8 + 0.2 * rnd())); } }
    const M = bursts.length * N, pos = new Float32Array(M * 3), col = new Float32Array(M * 3), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 1.5, map: glowT, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, sizeAttenuation: true, fog: false }));
    pts.frustumCulled = false; pts.renderOrder = -1; own(pts);
    return t => { pts.visible = true; let n = 0;
      for (const b of bursts) { const dt = t - b.t, on = dt > 0 && dt < 2.0, f = on ? Math.pow(1 - dt / 2.0, 1.6) : 0, r = b.v * (1 - Math.exp(-2.6 * Math.max(dt, 0)));
        for (const d of b.d) { pos[3 * n] = b.p.x + d.x * r; pos[3 * n + 1] = b.p.y + d.y * r - 1.2 * Math.max(dt, 0) ** 2; pos[3 * n + 2] = b.p.z + d.z * r;
          col[3 * n] = b.c.r * f * 1.6; col[3 * n + 1] = b.c.g * f * 1.6; col[3 * n + 2] = b.c.b * f * 1.6; n++; } }
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; }; })();

  // ---------------------------------------------------------------- world state helpers
  const DONGS = []; for (const tm of E.TIMING.timing) for (const w of tm.words || []) if (/^dong/i.test(w.w)) DONGS.push(w.s);
  const chimes = t => { const past = DONGS.filter(s => s <= t + 0.02); const last = past.length ? past[past.length - 1] : -9;
    SET.chimes(past.length, { pulse: Math.exp(-Math.max(0, t - last) / 0.35) }); };
  const ringAt = (r = 3.4) => SET.pawns.forEach((o, k) => { const a = k / 12 * 2 * PI; o.position.set(RC.x + r * Math.cos(a), g(RC.x + r * Math.cos(a), RC.z - r * Math.sin(a)), RC.z - r * Math.sin(a));
    o.rotation.set(0, Math.atan2(RC.x - o.position.x, RC.z - o.position.z), 0); });
  // the ring closes from r 3.4 to 2.55 in 0.16 s ending on "closed" (a slam: accelerating), with a 2 cm settle bounce
  const ringR = t => { const tc = at(34, 'closed'); if (t < tc - 0.16) return 3.4; if (t < tc) { const u = (t - (tc - 0.16)) / 0.16; return 3.4 - 0.85 * u * u; }
    return 2.55 + 0.05 * Math.exp(-(t - tc) / 0.08) * Math.abs(Math.sin((t - tc) * 40)); };   // the settle only bounces outward (r 2.55: bases 2 cm apart)
  const ring = t => ringAt(t === undefined ? 3.4 : ringR(t));
  const gateKids = o => [['p1', -0.6, 44.6], ['p2', -2.6, 46.4], ['p3', -4.6, 44.4], ['p6', -0.4, 47.9], ['p9', -3.8, 48.3], ['p10', -6.4, 46.6]].forEach(([id, x, z], k) =>
    S(id, P3(x, z), -PI / 2 + (k % 3 - 1) * 0.25, { t: E.T, calm: true, ...o(k) }));
  const adults = (frost) => ['c0', 'c1', 'c2', 'c5', 'c6', 'c7'].forEach((id, k) => { const f = [0, 1, 2, 5, 6, 7][k], x = -42 + 12 * f + (f % 2 ? 1.6 : -1.4);
    S(id, P3(x, -37.5), PI + (f % 3 - 1) * 0.3, frost > 0 ? { t: E.T, calm: true, frozenPose: ['wave', 'chat', 'chin'][f % 3], frost, face: 'frozen' } : { t: E.T, calm: true, face: 'happy' }); });
  const mom0 = (o = {}) => S('mom', P3(-6, -37.5), PI, { t: E.T, calm: true, frozenPose: 'wave', frost: 1, face: 'frozen', ...o });
  const dad0 = (o = {}) => S('dad', P3(6, -37.5), PI - 0.3, { t: E.T, calm: true, frozenPose: 'chat', frost: 1, face: 'frozen', ...o });
  const parents = () => { mom0(); dad0(); adults(1); };
  const kyleDown = (o = {}) => S('kyle', P3(5.5, -16.5), PI / 4, { t: E.T, sitGround: 1, face: 'dazed', crownTilt: 0.21, ...o });

  // a jump along an L: a crouch (0.25 s) before t0, straight leg a -> corner, the hook corner -> land, an arc of apex h at the
  // fraction ua of the flight (so it clears what it has to clear), a landing crouch and dust after t1. ry turns from ry0 to
  // ry1 on the hook. pig: Mia rides (piggy()). Returns Daniel's ground point.
  const jump = (a, corner, land, t0, t1, h, ry0, ry1, o = {}) => {
    const t = E.T; let pos, ry, pose = {};
    if (t < t0) { pos = a.clone(); ry = ry0; pose = { crouch: lerp(o.crouch0 ?? 0, 0.75, sm((t - (t0 - 0.3)) / 0.25)) }; }
    else if (t > t1) { pos = land.clone(); ry = ry1; pose = { crouch: 0.85 * (1 - sm((t - t1 - 0.1) / 0.35)) }; dust(land, t1); }
    else { const u = (t - t0) / (t1 - t0), L1 = a.distanceTo(corner), L2 = corner.distanceTo(land), s = (o.sEase ? 1 - Math.pow(1 - u, o.sEase) : u) * (L1 + L2), ua = o.ua ?? 0.5;
      pos = s < L1 ? a.clone().lerp(corner, s / L1) : corner.clone().lerp(land, (s - L1) / L2);
      ry = lerp(ry0, ry1, sm((s - L1 * 0.85) / (L2 * 0.8 + L1 * 0.15)));
      const q = u < ua ? (ua - u) / ua : (u - ua) / (1 - ua); pose = { leap: 1, air: h * (1 - q * q) }; }
    pos.y = g(pos.x, pos.z);
    if (o.pig) C().piggy(pos, ry, { carryArms: CARRY, dan: { hat: 'knight', face: 'c_brave', ...pose }, mia: { face: pose.leap ? 'laugh' : 'happy', rideSwing: pose.leap ? 1 : 0 } });
    else S('dan', pos, ry, { t, hat: 'knight', face: 'c_brave', ...pose });
    return pos;
  };
  const CARRY = [-0.5, 0.35];   // his arms down and back, hands under her knees (cast PIGGY_CARRY [-1, .25] reads as arms straight out at these angles); arm/leg contact -0.08 (cast default -0.05)
  const pig = (p, ry, d = {}, m = {}, off) => C().piggy(p, ry, { carryArms: CARRY, ...(off ? { off } : {}), dan: { hat: 'knight', t: E.T, ...d }, mia: { t: E.T, ...m } });
  // (hunt fix: on c4 (lines 36-38) Mia rides 0.28 to his right, the lens side (act 2's MOFF idea, line 13) so her face clears the horse head; centred
  // behind him the knight piece hid her face in the "Mia laughed" medium)
  const OFF_C4 = [-0.28, 0.56, 0.42];

  // the three L jumps and the escape (STAGING continuity: e8 kid spot -> d6 -> e4 -> d2 ring -> c4). Facing: ry 0 = -Z, PI/2 = -X.
  const J1 = { a: v3(6, 0, 44), c: v3(6, 0, 21), l: v3(-6, 0, 18), t0: () => at(29, 'back') - 0.1, t1: () => at(29, 'bakery') + 0.15, h: 13 };
  const J2 = { a: v3(-6, 0, 18), c: v3(-6, 0, -3), l: v3(6, 0, -6), t0: () => at(30, 'back') - 0.1, t1: () => at(30, 'school') + 0.15, h: 13.5 };
  const J3 = { a: v3(6, 0, -6), c: v3(6, 0, -27), l: v3(-4.4, 0, -30), t0: () => at(31, 'over') - 0.05, t1: () => at(31, 'ring') - 0.05, h: 10, ua: 0.62 };
  const JE = { a: v3(-4.6, 0, -30), c: v3(-5.4, 0, -9), l: v3(-18, 0, -6), t0: () => at(33, 'jump') - 0.05, t1: () => at(33, 'stone') + 0.35, h: 11, ua: 0.42 };
  const C4 = v3(-18, 0, -6);
  
  const shots = {}, sub = {};
  // ================================================================== 26 DONG seven; "Knight," I said. The baby piece.
  // He comes up from setting the stack down (facing -Z, his face to the lens), turns square to the Knight medallion and points at it (seen
  // 3/4 from behind, the shotlist's lens), which flares on "Knight" with a pulse of the Gate's veil. The Eighth kids still chant (it stops on 27).
  const N = v3(-2.97, 10.5, 52.03), RYG = Math.atan2(3 - N.x, 46.5 - N.z);   // facing the Knight medallion (ry 0 faces -Z)
  shots[26] = () => { begin('midnight', v3(3, 2, 47)); chimes(E.T); ring(); stackOn(); const t = E.T, tk = at(26, 'knight'), ts = at(26, 'seven');
    for (const m of 'QRB') SET.medal(m, 0.6); SET.medal('N', t > tk - 0.05 ? 2.0 + 0.6 * Math.exp(-(t - tk) / 0.3) : 0.7);
    SET.veil(t > tk - 0.05 ? 0.15 + 0.5 * Math.exp(-(t - tk) / 0.35) : 0.12);
    if (t < tk - 0.45) S('dan', P3(3, 46.5), 0, { t, bend: 1 - sm((t - ts) / 0.45), face: 'c_brave' });
    else { const u = sm((t - (tk - 0.45)) / 0.4); S('dan', P3(3, 46.5), lerp(0, RYG, u), { t, pointAt: N, pointW: sm((t - (tk - 0.2)) / 0.25), face: 'c_brave' }); }
    gateKids(k => ({ pump: 1, face: 'grin' })); parents(); cam(); };
  sub[26] = [{ tag: 'seven', P: [6.4, 0.9, 43.6], L: [3, 0.9, 46], drift: DL,
    beats: [{ at: 'knight', P: [5.6, 1.0, 42.6], lookTo: [1.6, 3.6, 49.5], dur: 0.7, ease: 'out' }] },
    // (QA_STORY: a cut on "The baby piece." to the Knight medallion alone, close (was a push on the wide from behind him, where
    // the four icons were small and alike, so which piece he chose did not read)
    { at: 'the', tag: 'babyN', P: [-3.3, 9.6, 48.4], L: [-3.55, 10.45, 52.03], drift: DR, beats: [B.push('baby', 0.9, 0.6)] }];

  // ================================================================== 27 the reveal; "The chanting stopped."
  // He turns from the medallion to face the lens (3/4). On "became" a gold flash at his head: the pawn hat shrinks away inside it and the knight head pops in (0.6 -> 1.06 -> 1).
  // He stands tall, arms down, grinning. The kids stop mid-pump on "chanting" and freeze in a gasp.
  shots[27] = () => { begin('midnight', v3(3, 2, 47)); chimes(E.T); ring(); stackOn(); for (const m of 'QRB') SET.medal(m, 0.6); SET.medal('N', 1.3);
    const t = E.T, tb = at(27, 'became'), tc = at(27, 'chanting'), u = (t - tb) / 0.3;
    const hat = u < 0.35 ? 'pawn' : 'knight', ks = u < 0.35 ? 1 : u < 1 ? 0.6 + 0.46 * sm((u - 0.35) / 0.4) - 0.06 * sm((u - 0.75) / 0.25) : 1;
    const d = S('dan', P3(3, 46.5), lerp(RYG, PI + 0.6, sm((t - E.TIMING.timing[27].start) / 0.35)), { t, calm: true, hat, hatS: hat === 'pawn' ? 1 - 0.5 * clamp(u / 0.35) : ks,
      ...(hat === 'knight' && u < 1 ? { hat2: 'pawn', hat2S: Math.max(0.01, 0.5 * (1 - (u - 0.35) / 0.4)) } : {}), face: t > tb + 0.1 ? 'grin' : 'c_brave' });
    const fk = Math.exp(-Math.pow((t - (tb + 0.09)) / 0.16, 2)); if (fk > 0.01) { const hp = C().headTop(d) || P3(3, 46.5).add(v3(0, 2.4, 0)); flash(v3(3, hp.y - 0.25, 46.5), fk); }
    SET.veil(0.12 + 0.4 * fk);
    gateKids(k => t < tc ? { pump: 1, face: 'grin' } : { gasp: 1, face: 'f_c_gasp' }); parents(); cam(); };
  sub[27] = [{ tag: 'reveal', L: [3, 2.0, 46.5], a: 8, e: 6, head: 0.07, drift: D0, dof: true,
      beats: [B.crashIn('horse', 0.45, { lead: -0.2, dur: 0.45 })] },
    // (hunt fix: P 0.2, 2.1, 50.0 sat 2 u from kid p6, whose pink arm filled the bottom-right corner as a flat slab; now p6 is
    // the subject at 4 u, the others behind, their gasping faces toward the lens)
    { at: 'the', tag: 'silent', P: [2.4, 2.0, 50.6], L: [-2.5, 1.4, 46.6], drift: DR }];

  // ================================================================== 28 Knights jump in an L. Two streets, one house over.
  // He walks from the Gate to the e8 kid spot (6, 44), turns down the board (-Z) and crouches ready; the kids stay frozen.
  shots[28] = () => { begin('midnight', v3(6, 1, 36)); chimes(E.T); ring(); stackOn(); SET.medal('N', 1.0); const t = E.T, t0 = E.TIMING.timing[28].start + 0.05, u = clamp((t - t0) / 0.85);
    if (u < 1) E.walk('dan', P3(3, 46.5), P3(6, 44), sm(u) * 0.15 + u * 0.85, t, { hat: 'knight', face: 'c_brave' });
    else { const k = sm((t - t0 - 0.85) / 0.3); S('dan', P3(6, 44), lerp(E.face2(v3(3, 0, 46.5), v3(6, 0, 44)) + PI, 0, k), { t, hat: 'knight', face: 'c_brave', crouch: 0.6 * sm((t - t0 - 1.0) / 0.35) }); }
    gateKids(k => ({ gasp: 1, face: 'f_c_gasp' })); kyleDown(); S('mia', P3(-6, -30), PI, { t, calm: true, face: 'worried' }); parents(); cam(); };
  // (hunt fix: L aimed at his walk (3, 46.5) -> (6, 44); the old aim (5.4, 1.4, 41.5) opened on an empty frame, Daniel off its left edge)
  sub[28] = [{ tag: 'L', P: [9.8, 1.7, 48.8], L: [4.6, 1.3, 45.0], drift: DL,
    beats: [{ at: 'two', P: [3, 46, 22], lookTo: [1, 0, 31], dur: 1.0, ease: 'inOut' }] }];

  // ================================================================== 29 DONG eight. Back to Sixth, over the bakery. (jump 1)
  shots[29] = () => { begin('midnight', v3(0, 6, 30)); chimes(E.T); ring(); stackOn(); SET.medal('N', 1.0);
    jump(J1.a, J1.c, J1.l, J1.t0(), J1.t1(), J1.h, 0, PI / 2, { crouch0: 0.6 }); gateKids(k => ({ gasp: 0.6, face: 'f_c_gasp' })); kyleDown(); S('mia', P3(-6, -30), PI, { t: E.T, calm: true, face: 'worried' }); parents(); cam(); };
  // (hunt fix: r 8 / e 10 skimmed the bakery roof (the bread sign and the shop sign's black edge filled the lens); r 12 / e 24 clears it, the whole bakery under the jump; a 100 keeps the f8 lamp out of the opening)
  sub[29] = [{ tag: 'bakery', trk: ['dan', [0, 0.6, 0], 0.9], L: [6, 0, 36], a: 100, e: 24, r: 12, drift: DF, beats: [B.orbit('bakery', 14, { dur: 0.7 })] }];   // orbit away from e6's lamp

  // ================================================================== 30 DONG nine. Back to Fourth, over the school. (jump 2)
  // On d6 he turns from -X back to -Z during the crouch, then jumps d6 -> d4 -> e4.
  shots[30] = () => { begin('midnight', v3(-6, 6, 6)); chimes(E.T); ring(); const t = E.T, t0 = J2.t0();
    if (t < t0) S('dan', P3(J2.a.x, J2.a.z), lerp(PI / 2, 0, sm((t - E.TIMING.timing[30].start) / 0.4)), { t, hat: 'knight', face: 'c_brave', crouch: lerp(0.3, 0.75, sm((t - (t0 - 0.35)) / 0.3)) });
    else jump(J2.a, J2.c, J2.l, t0, J2.t1(), J2.h, 0, -PI / 2);
    kyleDown(); S('mia', P3(-6, -30), PI, { t, calm: true, face: 'worried' }); parents(); cam(); };
  sub[30] = [{ tag: 'school', trk: ['dan', [0, 0.6, 0], 0.9], L: [-6, 0, 10], a: -100, e: 6, r: 12, dis: 0.15,   /* r 12: the lens stays clear of the school roof */ drift: DF, beats: [B.orbit('school', 14, { dur: 0.7 })] }];

  // ================================================================== 31 DONG ten. Back to Second. Over Kyle, over the stone, into the ring.
  // e4 -> e2 straight over Kyle (who throws himself flat, arms over his face, as Daniel comes) -> the hook west over the ring's
  // east pawns (apex late so he is >= 4 u over them) -> lands inside the ring 1.6 east of Mia, facing her.
  shots[31] = () => { begin('midnight', v3(0, 1, -20)); chimes(E.T); ring(); const t = E.T, t0 = J3.t0();
    if (t < t0) S('dan', P3(J3.a.x, J3.a.z), lerp(-PI / 2, 0, sm((t - E.TIMING.timing[31].start) / 0.4)), { t, hat: 'knight', face: 'c_brave', crouch: lerp(0.3, 0.75, sm((t - (t0 - 0.35)) / 0.3)) });
    else jump(J3.a, J3.c, J3.l, t0, J3.t1(), J3.h, 0, PI / 2, { ua: J3.ua, sEase: 1.5 });   // ease-out ground track: over the ring's inside before he comes down
    const tk = at(31, 'kyle') - 0.55;   // Kyle sees him coming: from sitting to flat on his back with his arms over his face
    if (t < tk) kyleDown(); else S('kyle', P3(5.5, -16.5), PI / 4, { t, lie: 1, duck: sm((t - tk) / 0.2), face: 'dazed', crownTilt: 0.21 });
    S('mia', P3(-6, -30), -PI / 2 * sm((t - (J3.t1() - 0.6)) / 0.5), { t, calm: true, face: t > J3.t1() ? 'happy' : 'worried' }); parents(); cam(); };
  // (hunt fix: high behind the ring (over First Street's lawn) looking up the board, so he comes at us over Kyle and drops into
  // the ring in the foreground; the old lens from the south-east lost Daniel off the top edge at the apex, the ring half off the right)
  sub[31] = [{ tag: 'jump3', P: [-13, 7.5, -36.5], L: [2, 4.5, -17], drift: DL,   // QA_STORY: L y 2.5 -> 4.5, he left the top edge at the apex over the stone
    beats: [{ at: 'over', lookTo: [3, 7, -24], dur: 0.7, ease: 'out' }, { at: 'ring', dolly: 0.85, lookTo: [-5, 1.0, -29], dur: 0.6, ease: 'out' }] }];   // QA_STORY: tilt up to his arc on 'over' (was a push in: he left the frame at the apex; a pull-back hits the First St roofs)

  // ================================================================== 32 Mia climbed on my back. "Horsey?" "Horsey."
  // Facing her (-X) he turns his back to her (to +X) and crouches; she hops up onto his back (0.35 s, never through him), then
  // he stands up carrying her. Face to face with Mia's "Horsey?" from his shoulder, his "Horsey." grin.
  shots[32] = () => { begin('midnight', v3(-6, 1, -30)); chimes(E.T); ring(); const t = E.T, t0 = E.TIMING.timing[32].start, th = t0 + 0.55, te = th + 0.32;
    const dp = P3(J3.l.x, J3.l.z), ry = lerp(PI / 2, 3 * PI / 2, sm((t - t0) / 0.4)) - (PI / 2) * sm((t - te - 0.15) / 0.5), cr = t < te ? 0.55 * sm((t - t0 - 0.1) / 0.3) : 0.55 * (1 - sm((t - te - 0.05) / 0.4));
    if (t < th) { S('dan', dp, ry, { t, hat: 'knight', crouch: cr, face: 'c_brave' }); S('mia', P3(-6, -30), -PI / 2, { t, calm: true, face: 'happy' }); }
    else { const r = pig(dp, ry, { crouch: cr, face: t > at(32, 'horsey#1') ? 'grin' : 'happy' }, { face: 'happy' });
      if (t < te) { const u = (t - th) / (te - th), m = r.mia.g.position.clone(), s = P3(-6, -30); const p = s.clone().lerp(m, sm(u)); p.y += 0.5 * Math.sin(PI * u) * (1 - u);
        S('mia', p, ry, { t, leap: 1 - u, face: 'happy' }); } }
    kyleDown(); parents(); cam(); };
  sub[32] = [{ tag: 'climb', P: [-3.0, 7.2, -22.4], L: [-6, 0.9, -30.2], drift: D0, beats: [B.crane('back', -6, { dur: 0.6 })] },
    // (hunt fix: P was 3.7 u from the ring's centre, on top of pawn 7, a blurred stone ball filling the bottom-left; now 6.6 u out
    // on the same bearing and above the pawn tops, the pawns framing them)
    { at: 'horsey', tag: 'horsey', P: [-10.6, 5.0, -26.4], L: [-5.7, 1.7, -30], drift: D0, beats: [B.push('horsey#1', 0.9, 0.5)] }];

  // ================================================================== 33 DONG eleven. One jump, back over the stone. (KEY: the escape)
  // He shuffles to the ring's north side, turns to +Z (carrying her), crouches, and jumps the L d2 -> d4 -> c4 over the north pawns.
  shots[33] = () => { begin('midnight', v3(-10, 4, -18)); chimes(E.T); ring(); const t = E.T, t0 = JE.t0(), tl = E.TIMING.timing[33].start;
    if (t < t0) { const u = sm((t - tl - 0.1) / 0.5), p = P3(lerp(J3.l.x, JE.a.x, u), lerp(J3.l.z, JE.a.z, u));
      pig(p, PI, { crouch: 0.75 * sm((t - (t0 - 0.3)) / 0.25), face: 'c_brave' }, { face: 'worried' }); }
    else jump(JE.a, JE.c, JE.l, t0, JE.t1(), JE.h, PI, PI / 2, { pig: true, ua: JE.ua });
    parents(); kyleDown(); cam(); };
  sub[33] = [{ tag: 'escape', trk: ['dan', [0, 1.0, 0], 1], L: [0, 0, 0], a: -88, e: 20, r: 10.5, drift: DR, dof: true,
    beats: [B.crashIn('over', 0.55, { lead: -0.25, dur: 0.4 }), B.pullOut('stone', 1.9, 6, { dur: 0.6 })] }];

  // ================================================================== 34 DONG twelve. The ring closed on nothing.
  // On c4 they turn to look at the ring; the pawns slam to r 2.55 on the empty square on "closed"; the fireworks start.
  const RYR = Math.atan2(RC.x - C4.x, RC.z - C4.z) + PI - 2 * PI;   // facing the ring from c4 (continuous with RYW)
  shots[34] = () => { begin('midnight', v3(-10, 2, -20)); chimes(E.T); const t = E.T; ring(t); FW(t);
    pig(P3(C4.x, C4.z), lerp(PI / 2, RYR, sm((t - E.TIMING.timing[34].start - 0.2) / 0.6)), { face: 'c_brave' }, { face: t > at(34, 'nothing') ? 'happy' : 'worried' });
    parents(); kyleDown(); cam(); };
  sub[34] = [{ tag: 'twelve', P: [22, 1.8, 38.5], L: [34, 18, 51.5], drift: DL, beats: [B.push('twelve', 0.8, 0.6)] },
    { at: 'the', tag: 'closed', P: [-1.5, 6.5, -23.5], L: [-6, 0.6, -30.4], drift: DL, shakeAt: 'closed', thump: 1.4,
      beats: [B.crane('nothing', 16, { dur: 0.6 })] }];

  // ================================================================== 35 First time in a hundred years, the Fog took nobody. It slid back a street.
  // The Fog's front 78 -> 90 on "slid", its eyes narrow; the grown-ups thaw (frost fades from "nobody"); Mom runs round the ring's
  // west side to c4; Dad and Kyle start over too. Daniel turns toward where Mom comes from.
  const RY36 = 0.45, RY37 = 0.65;   // c4 facing: line 36 side-front so Mia's face shows beside the horse head, 37-38 more to the lens for Daniel   // line 36-38 facing (south-west)
  const momRun = t => { const a = P3(-6, -37.5), w = P3(-10.6, -30), b = P3(-16.4, -8.4), t0 = at(35, 'fog') - 0.3, t1 = at(35, 'street');
    const L1 = a.distanceTo(w), L2 = w.distanceTo(b), u = clamp((t - t0) / (t1 - t0)), s = u * (L1 + L2);
    if (u <= 0 || u >= 1) return null; return s < L1 ? ['mom', a, w, s / L1] : ['mom', w, b, (s - L1) / L2]; };
  const thaw = () => 1 - sm((E.T - (at(35, 'nobody') - 0.6)) / 0.8);
  shots[35] = () => { begin('midnight', v3(0, 6, 40)); chimes(E.T); const t = E.T; ring(t); FW(t); const u = sm((t - at(35, 'slid')) / 1.3);
    SET.fogAt(78 + 12 * u); SET.fogEyes(lerp(0.6, 0.25, u), lerp(1, 0.4, u));
    pig(P3(C4.x, C4.z), lerp(RYR, RY36, sm((t - at(35, 'nobody')) / 1.2)), { face: 'happy' }, { face: 'happy' });
    const fr = thaw(), mr = momRun(t);
    if (fr > 0) { mom0({ frost: fr }); dad0({ frost: fr }); adults(fr); }
    else { if (mr) E.walk(...mr, t, { speed: 13, face: 'happy' }); else if (t > at(35, 'street')) S('mom', P3(-16.4, -8.4), PI - 0.6, { t, calm: true, face: 'happy' }); else S('mom', P3(-6, -37.5), PI, { t, calm: true, face: 'happy' });
      dad0({ frost: 0, frozenPose: null, face: 'happy' }); adults(0); }
    kyleDown(); cam(); };
  sub[35] = [{ tag: 'fog', P: [-12, 26, -34], L: [-2, 4, 30], dis: 0.15, drift: DL,
    beats: [B.push('fog', 0.85, 1.0)] },
    // (QA_STORY: "It slid back a street." cuts to the balustrade facing the bank, so the front visibly pulls back over the grey board;
    // the old move flew the high wide toward the Fog as it retreated and the two cancelled out)
    { at: 'it', tag: 'slide', P: [-25, 7, 41], L: [-11, 4.5, 80], drift: DL }];

  // ================================================================== 36-38 on c4 under the fireworks
  // Dad walks over from e1, Kyle gets up and walks over from e3 (both arrive for the crane-up, line 38).
  const walker = (id, a, b, t0, t1, ryEnd, o = {}) => { const t = E.T, u = clamp((t - t0) / (t1 - t0));
    if (u > 0 && u < 1) E.walk(id, a, b, u, t, { speed: o.speed || 9, face: o.face || 'happy', ...o }); else S(id, u <= 0 ? a : b, u <= 0 ? (o.ry0 ?? PI) : ryEnd, { t, calm: true, face: o.face || 'happy', ...(u <= 0 ? o.pre || {} : {}) }); };
  const others = () => { const tl = E.TIMING.timing[36].start;
    S('mom', P3(-16.4, -8.4), PI - 0.6, { t: E.T, calm: true, face: 'happy' });
    walker('dad', P3(6, -37.5), P3(-14.6, -9.6), tl - 3.0, tl + 2.6, PI - 0.9, { speed: 11 });
    walker('kyle', P3(5.5, -16.5), P3(-12.4, -10.8), tl - 1.0, tl + 3.4, -PI / 2 - 0.4, { speed: 9, face: 'grin', crownTilt: 0.21, ry0: PI / 4, pre: { sitGround: 1, face: 'grin' } });
    adults(0); };
  // 36 Mia laughs; on "picked" she reaches forward and pats the horse head's cheek (a touch, never inside)
  shots[36] = () => { begin('midnight', v3(-18, 2, -6)); chimes(E.T); ring(2.55); FW(E.T); SET.fogAt(90); SET.fogEyes(0.25, 0.4); const t = E.T;
    const r = pig(P3(C4.x, C4.z), RY36, { face: 'happy' }, { face: 'laugh' }, OFF_C4);
    const tp = at(36, 'picked'), k = sm((t - (tp - 0.25)) / 0.3) * (1 - sm((t - (at(36, 'danny') + 0.1)) / 0.3));
    if (k > 0.01) patHorse(r, k, t);
    others(); cam(); };
  sub[36] = [{ tag: 'laugh', L: [-18, 1.9, -6], a: -82, e: 4, head: 0.085, drift: D0, beats: [B.orbit('you', 16, { dur: 0.8 })] }];
  // 37 "I came back, didn't I?": he turns his head to her over his shoulder, grinning
  shots[37] = () => { begin('midnight', v3(-18, 2, -6)); chimes(E.T); ring(2.55); FW(E.T); SET.fogAt(90); SET.fogEyes(0.25, 0.4);
    pig(P3(C4.x, C4.z), RY37, { face: 'grin', headY: 0.5 * sm((E.T - E.TIMING.timing[37].start) / 0.35) }, { face: 'happy' }, OFF_C4); others(); cam(); };
  sub[37] = [{ tag: 'came', L: [-18, 2.0, -6], a: -100, e: 2, head: 0.08, drift: D0, dof: true, beats: [B.crashIn("didn't", 0.55, { lead: -0.15, dur: 0.42 })] }];
  // 38 the crane up: the family and Kyle round them on c4, the closed ring, the Fog a street back, fireworks over the board
  shots[38] = () => { begin('midnight', v3(-10, 1, 0)); chimes(E.T); ring(2.55); FW(E.T); SET.fogAt(90); SET.fogEyes(0.25, 0.4);
    pig(P3(C4.x, C4.z), RY37, { face: 'happy' }, { face: 'happy' }, OFF_C4); others(); cam(); };
  sub[38] = [{ tag: 'end', L: [-18, 1.7, -6], a: 205, e: 8, r: 6, drift: DL,
    beats: [{ at: 'town', P: [-22, 14, -22], dur: 1.2, ease: 'inOut' }, { at: 'horses', P: [-12, 52, -50], lookTo: [-4, 0, 12], dur: 1.4, ease: 'inOut' }] }];

  // Mia's right arm reaches to the near cheek of the knight head (after piggy() posed her): aim the arm joint at a point just
  // outside the piece and tap twice (2 cm in / out). The joint is turned directly (piggy() already wrote her pose).
  const _q = new THREE.Quaternion(), _p = new THREE.Vector3();
  function patHorse(r, k, t) {
    const m = r.mia, d = r.dan, J = m.P.ArmR, kn = d.wear && d.wear.knight; if (!J || !kn) return; d.g.updateMatrixWorld(true); m.g.updateMatrixWorld(true);
    const bx = new THREE.Box3().setFromObject(kn, true), c = bx.getCenter(new THREE.Vector3()), sh = J.getWorldPosition(new THREE.Vector3());
    const out = sh.clone().sub(c); out.y = 0; out.normalize();   // from the piece toward her shoulder: its near cheek
    const half = Math.min(bx.max.x - bx.min.x, bx.max.z - bx.min.z) / 2, tap = 0.03 * Math.max(0, Math.sin(t * 14));
    const to = c.clone().add(v3(0, -0.1, 0)).addScaledVector(out, half + 0.15 + tap);
    const dir = to.clone().sub(sh).normalize(); J.parent.getWorldQuaternion(_q).invert(); dir.applyQuaternion(_q);
    const q = new THREE.Quaternion().setFromUnitVectors(v3(0, -1, 0), dir); J.quaternion.slerp(q, k); m.g.updateMatrixWorld(true);
  }

  return { lines: [26, 38], shots, sub };
}
