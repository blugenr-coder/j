// s13 CAST CHECK (web/story/cast13.js): line-ups, pose sheets and face close-ups on a plain stage far from the sets
// (O = (-170, 0, 170): a ground disc, a stand-in bed / table + chairs / post / lantern posts, built here only).
// Run: TEST=cast13 STILLS=<dir> SHOTS=0,1,...,24 FRAC=0.5 node src/render.js stills 540 960
// Views (the test replaces lines 0-29's shots; line-local t drives every pose):
//   0 main cast by day      1 main cast at night (lanterns)  2 grown-ups line-up    3 kids line-up (+ Daniel)   4 guards
//   5 sleepwalk line        6 dig (3 diggers, side)          7 dig (front 3/4)       8 lantern to Daniel's face  9 tuck in
//   10 squish ears          11 staring contest               12 Mia crashes into a guard   13 run + kick post   14 hug
//   15 line 38: grown-ups holding shovels, guards holding open sacks of gold
//   16-27 faces: wide, half, blink, blink_smile, water, wide_tear, stare, stare_wet, awake, cry_closed, guards sus/greedy/yell, wax
//   28 blink TIMELINE check (SET.blinkFace on story time, Mia's double blink)   29 kids chain (blinkFace staggered)
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const O = v3(-170, 0, 170);   // inside the sky dome (r 500), clear of the s13 sets
  { const g = new THREE.Mesh(new THREE.CircleGeometry(70, 48), M(0x56683e)); g.rotation.x = -PI / 2; g.position.copy(O).add(v3(0, 0.001, 0)); g.receiveShadow = true; world.add(g);
    for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI, p = O.clone().add(v3(Math.sin(a) * 40, 0, Math.cos(a) * 40)); E.place(k % 2 ? 'nt_pine_tall' : 'nt_oak', p, k, 2.6); } }
  const box = (w, h, d, c, p, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c, o)); m.position.copy(p); m.castShadow = m.receiveShadow = true; world.add(m); return m; };
  // stand-in furniture: bed (mattress top at 1.0, 1.9 x 3.4, head toward -Z), table (top 1.55), two chairs (seat 1.0), a post
  const BED = { p: O.clone().add(v3(-20, 1.0, 0)), ry: 0, len: 3.4 };
  box(1.9, 0.6, 3.4, 0x8a6a44, BED.p.clone().add(v3(0, -0.7, 0))); box(1.8, 0.3, 3.3, 0xe8e4dc, BED.p.clone().add(v3(0, -0.15, 0)));
  box(1.2, 0.25, 0.6, 0xf4f0e8, BED.p.clone().add(v3(0, 0.12, -1.3))); box(2.0, 1.6, 0.2, 0x6b4a2e, BED.p.clone().add(v3(0, -0.2, -1.8)));
  const TB = { p: O.clone().add(v3(20, 1.55, 0)), ry: PI / 2, gap: 1.25, seatY: 1.0 };
  box(1.4, 0.1, 1.2, 0x9a7448, TB.p.clone().add(v3(0, -0.05, 0))); for (const [x, z] of [[-0.6, -0.5], [0.6, -0.5], [-0.6, 0.5], [0.6, 0.5]]) box(0.1, 1.5, 0.1, 0x6b4a2e, TB.p.clone().add(v3(x, -0.8, z)));
  for (const s of [-1, 1]) { box(0.9, 0.1, 0.9, 0x8a6038, v3(TB.p.x + s * 1.25, 0.95, TB.p.z)); box(0.1, 1.0, 0.9, 0x8a6038, v3(TB.p.x + s * 1.7, 1.5, TB.p.z)); }
  const POST = O.clone().add(v3(0, 0, -20)); box(0.45, 2.6, 0.45, 0x6b4a2e, POST.clone().add(v3(0, 1.3, 0))); box(3, 0.4, 0.5, 0x6b4a2e, POST.clone().add(v3(0, 2.7, 0)));
  const lamps = [[-6, -3], [6, -3], [-6, 6], [6, 6], [-17, 2], [17, 2], [0, -16]].map(([x, z]) => SET.lantern(O.clone().add(v3(x, 0, z)), 0, 1.2));
  const pt = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffb468, 0, 14, 1.4); world.add(l); return l; });
  const light = (k, p, I = 9) => { pt[k].position.copy(p); pt[k].intensity = I; };
  const off = () => pt.forEach(l => l.intensity = 0);
  const AD = Array.from({ length: 48 }, (_, k) => 's' + k), KD = Array.from({ length: 50 }, (_, k) => 'k' + k), GD = Array.from({ length: 8 }, (_, k) => 'g' + k);
  const row = (ids, z, x0, dx, t, f = 'normal', ry = PI) => ids.forEach((id, j) => E.S(id, O.clone().add(v3(x0 + j * dx, 0, z)), ry, { t, calm: true, face: f, nostance: true }));
  const ST = (id, p, ry, t, o = {}) => E.S(id, p, ry, { t, calm: true, nostance: true, ...o });
  const at = (x, y, z) => O.clone().add(v3(x, y, z));
  const views = {
    0: { look: 'bday', P: [0, 2.3, 13.2], L: [0, 1.4, 0], fn: t => { ['dan', 'mia', 'mom', 'dad', 'g0', 's0', 'k0'].forEach((id, j) => ST(id, at(-5.7 + j * 1.9, 0, 0), PI, t, { face: 'normal' })); } },
    1: { look: 'bnight', P: [0, 2.0, 7.8], L: [0, 1.5, 0], fn: t => { ['dan', 'mia', 'mom', 'dad', 'g1'].forEach((id, j) => ST(id, at(-3.8 + j * 1.9, 0, 0), PI, t, { face: id === 'g1' ? 'sus' : 'wide' }));
      SET.lantern13('g1', 'ArmR', { light: 9 }); SET.aim('g1', 'ArmR', 0.3, 0, 0.1); light(0, at(0, 2.6, 2.5), 8); } },
    2: { look: 'bday', P: [0, 4.4, 17.0], L: [0, 1.6, -2.5], fn: t => { row(AD.slice(0, 16), 0, -15.0, 2.0, t); row(AD.slice(16, 32), -3, -15.0 + 1.0, 2.0, t); row(AD.slice(32), -6, -15.0, 2.0, t); } },
    3: { look: 'bday', P: [0, 3.8, 14.0], L: [0, 1.2, -2.5], fn: t => { row(['dan', ...KD.slice(0, 16)], 0, -13.6, 1.7, t); row(KD.slice(16, 33), -2.6, -13.6 + 0.85, 1.7, t); row(KD.slice(33), -5.2, -13.6, 1.7, t); } },
    4: { look: 'bnight', P: [0, 2.3, 10.5], L: [0, 1.6, 0], fn: t => { GD.forEach((id, j) => { SET.guardWalk(id, at(-6.3 + j * 1.8, 0, (j % 2) * -1.4), PI, t, { stand: true, light: j % 3 === 0 ? 6 : 0 }); }); light(0, at(0, 3, 3), 6); } },
    5: { look: 'bnight', P: [1.2, 2.1, 8.5], L: [0, 1.5, 0], fn: t => {
      const ids = ['s0', 's1', 'k0', 'dan', 'mia', 's2', 'k1', 's3', 's4', 'k2', 's5', 's6', 's7', 'k3', 's8'];
      SET.sleepLine(ids, s => ({ p: at(0, 0, -8 + s), dir: v3(0, 0, 1) }), 6 + 0.9 * t, t, { lanes: 3, gap: 1.9 });
      SET.guardWalk('g2', at(3.2, 0, -2 + 1.6 * t), 0 + PI, t, { light: 7 }); light(0, at(-1, 3, 4), 7); } },
    6: { look: 'bnight', P: [0, 1.9, 7.0], L: [0, 1.15, 0], fn: t => { [-2.2, 0, 2.2].forEach((x, k) => SET.dig(['s3', 'dan', 'k5'][k], at(x, 0, 0), PI / 2, t + k * 0.6)); light(0, at(0, 3, 3), 9); } },
    7: { look: 'bnight', P: [2.8, 2.0, 4.2], L: [0, 1.15, 0], fn: t => { SET.dig('mia', at(-1.4, 0, -0.6), PI * 0.75, t); SET.dig('s9', at(1.2, 0, -1.2), PI * 1.2, t + 0.9); light(0, at(1.5, 3, 2.5), 9); } },
    8: { look: 'bnight', P: [0.9, 1.95, 3.3], L: [-0.6, 1.75, 0], fn: t => { const ch = ST('dan', at(0, 0, 0), PI, t, { face: 'wide_tear' }); ch.P.Head.quaternion.identity();
      SET.lanternToFace('g2', 'dan', t, { k: Math.min(1, t / 1.2), side: 1 }); } },
    9: { look: 'bhome', P: [-22.9, 3.3, 0.6], L: [-19.9, 1.45, -0.7], fn: t => { SET.tuckIn('mia', 'dan', BED, Math.min(1, t / 2.5), t, { df: 'normal', side: 1 }); light(0, at(-18, 3.5, 1), 8); } },
    10: { look: 'bhome', P: [-22.6, 3.0, -0.4], L: [-19.8, 1.5, -1.1], fn: t => { window.__sq = SET.squishEars('mia', 'dan', BED, Math.min(1, t / 1.2), t, { df: 'normal', side: 1 }).miss; light(0, at(-18, 3.5, 0), 8); } },
    11: { look: 'bday', P: [20, 2.2, 3.2], L: [20, 1.85, 0], fn: t => { SET.stareContest('dan', 'mia', TB, t); } },
    12: { look: 'bnight', P: [3.6, 2.2, 3.6], L: [0, 1.4, 0], fn: t => { const k = Math.min(1, t / 2.6); SET.crashInto('mia', 'g3', at(0, 0, 0), v3(1, 0, 0), k, t, { dur: 2.6 }); light(0, at(1, 3, 2), 8); } },
    13: { look: 'bnight', P: [4.0, 2.0, -15.5], L: [0, 1.0, -20], fn: t => { const k = (t * 0.6) % 1; SET.kickPost('dan', POST.clone().add(v3(0.28, 0.75, 0)), v3(-1, 0, 0), k, t);
      SET.kickPost('mia', POST.clone().add(v3(-0.28, 0.75, 0)), v3(1, 0, 0), (k + 0.0) % 1, t);
      ['k1', 'k2', 'k3'].forEach((id, j) => SET.run13(id, at(-6 + j * 1.5, 0, -12), at(-2 + j * 1.5, 0, -30), Math.min(1, t * 0.35), t)); light(0, at(1, 3, -17), 9); } },
    14: { look: 'bnight', P: [2.5, 2.0, -2.3], L: [-0.25, 1.45, -0.25], fn: t => { SET.hug13('mia', 'dan', at(0, 0, 0), PI / 4, t); light(0, at(1.5, 3, 1.5), 8); } },
    15: { look: 'bnight', P: [0, 2.6, 8], L: [0, 1.5, -2], fn: t => { AD.slice(10, 16).forEach((id, j) => SET.holdShovel(id, at(-4.5 + j * 1.8, 0, 1.5), PI + (j - 2.5) * 0.08, t, { face: j % 2 ? 'stare' : 'awake' }));
      ['g4', 'g5', 'g6'].forEach((id, j) => { ST(id, at(-2 + j * 2, 0, -4), PI, t, { face: 'shock' }); SET.reach2(id, 'ArmL', at(-2 + j * 2 + 0.35, 1.55, -3.3)); SET.reach2(id, 'ArmR', at(-2 + j * 2 - 0.35, 1.55, -3.3)); SET.sackChest13(id); });
      light(0, at(0, 3, 0), 9); } },
  };
  // the face close-ups: Daniel, Mia, a kid, a grown-up side by side, lit warm from the front
  const FACE_V = ['wide', 'half', 'blink', 'blink_smile', 'water', 'wide_tear', 'stare', 'stare_wet', 'awake', 'cry_closed'];
  FACE_V.forEach((f, k) => { views[16 + k] = { look: 'bnight', P: [0, 2.0, 3.9], L: [0, 1.85, 0], fn: t => {
    [['dan', -1.6], ['mia', -0.5], ['k4', 0.55], ['s6', 1.6]].forEach(([id, x]) => { const ch = ST(id, at(x, 0, -(id === 'mia' ? 0.3 : 0)), PI, t, { face: f }); ch.P.Head.quaternion.identity(); });
    light(0, at(0, 2.6, 2.4), 9); } }; });
  views[26] = { look: 'bnight', P: [0, 2.6, 4.8], L: [0, 2.3, 0], fn: t => { ['sus', 'greedy', 'yell'].forEach((f, j) => { const ch = ST('g' + j, at(-1.6 + j * 1.6, 0, 0), PI, t, { face: f }); ch.P.Head.quaternion.identity(); }); light(0, at(0, 3, 2.6), 9); } };
  views[27] = { look: 'bnight', P: [1.5, 2.05, 1.6], L: [0, 1.85, 0], fn: t => { ['dan', 'mia', 'k7'].forEach((id, j) => { const ch = ST(id, at(-1.4 + j * 1.2, 0, -j * 0.5), -PI / 2 + 0.2, t, { face: 'wide' }); ch.P.Head.quaternion.identity(); }); light(0, at(1.2, 2.6, 1.2), 9); } };
  // 28: blink timeline on story time (FRAC picks the frame: the double blink at 0.5 / 0.5 + 0.3 of the line)
  views[28] = { look: 'bnight', P: [0, 2.5, 2.2], L: [0, 2.3, 0], fn: (t, u, i) => { const L0 = E.TIMING.timing[i], mid = (L0.start + L0.end) / 2;
    const ch = ST('mia', at(0, 0, 0), PI, t, { face: SET.blinkFace('wide', [mid - 0.06, mid + 0.24], { smile: true }) }); ch.P.Head.quaternion.identity(); light(0, at(0, 2.8, 1.8), 9); } };
  views[29] = { look: 'bnight', P: [0, 2.2, 6.0], L: [0, 1.6, 0], fn: (t, u, i) => { const L0 = E.TIMING.timing[i], mid = (L0.start + L0.end) / 2;
    ['k10', 'k11', 'k12', 'k13', 'k14', 'k15', 'k16'].forEach((id, j) => { const ch = ST(id, at(-3.6 + j * 1.2, 0, -(j % 2) * 0.6), PI, t, { face: SET.blinkFace('wide', [mid - 0.3 + j * 0.06], { after: 'awake' }) }); ch.P.Head.quaternion.identity(); });
    light(0, at(0, 2.8, 2.5), 9); } };
  // 30-34: the dig stroke at u 0 / 0.28 / 0.45 / 0.64 / 0.82 (side view: Daniel, a grown-up, a kid; frozen with o.calm)
  [0, 0.28, 0.45, 0.64, 0.82].forEach((u, j) => { views[30 + j] = { look: 'bnight', P: [0, 1.6, 6.2], L: [0, 1.1, 0], fn: t => {
    [['s3', -2.2], ['dan', 0], ['k5', 2.0]].forEach(([id, x]) => SET.dig(id, at(x - 0.5, 0, 0), PI / 2, t, { calm: u })); light(0, at(0, 3, 3), 9); } }; });
  // 35 / 36: the squish from the foot of the bed (high) and from Mia's far side, k = 1
  views[35] = { look: 'bhome', P: [-20.3, 3.4, 2.6], L: [-20.0, 1.4, -1.0], fn: t => { SET.squishEars('mia', 'dan', BED, 1, t, { df: 'normal', side: 1 }); light(0, at(-18, 3.5, 0), 8); } };
  views[36] = { look: 'bhome', P: [-21.2, 3.1, -2.9], L: [-19.9, 1.4, -0.8], fn: t => { SET.squishEars('mia', 'dan', BED, 1, t, { df: 'normal', side: 1 }); light(0, at(-18, 3.5, 0), 8); } };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { off(); const f = O.clone().add(v3(...v.L)); look(v.look, f); v.fn(t, u, +i); E.CUR.fill = v.fill ?? 0.6;
      E.warm.position.copy(f).add(v3(1.5, 2.5, 2.5)); E.warm.intensity = v.warm ?? 2.0; cam(); };
    T.SUB[i] = [{ tag: 'd', P: O.clone().add(v3(...v.P)).toArray(), L: O.clone().add(v3(...v.L)).toArray(), drift: 0 }];
  }
  console.warn('cast13 test heights', JSON.stringify(Object.fromEntries(['dan', 'mia', 'mom', 'dad', 'g0', 'g3', 's0', 's7', 'k0', 'k9'].map(i => [i, +SET.bodyH(i).toFixed(2)]))));
}
