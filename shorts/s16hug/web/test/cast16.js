// s16 CAST CHECK (cast part, web/story/cast16.js): lineups, wear, glasses, mittens, faces, pose sheets, hug close-ups.
// Fixed lenses replacing lines 0-.. Run: TEST=cast16 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
//   0 named lineup A (Daniel, Mia, Leo) day      1 lineup B (Mom, Dad, Mr. Fenn, the statue hugger) day     2 A night 3/4
//   3 B back (night)       4 Daniel's glasses close (front)    5 Daniel's glasses 3/4 + profile (night)
//   6-7 crowd wear sheets   8 Mia's mittens (pair) + Leo's fist: blob / whole mitten
//   9 Daniel + Mia hug (hug16) close     10 THE CHAIN (Leo ice, Daniel, Mia slammed, Mom + Dad)    11 Daniel + ice Leo close
//   12 family hug (last year)   13 hugging a statue + Mia's leg hug   14 the shove (k 0.5, mid-flight)   15 glasses flying + landed
//   16 the catch (Leo, glasses in his hand)   17 shrug / cry / scream / walk away    18 faces A (Daniel)   19 faces B
//   20 adult couple hugs (crowd hugAA -> hug16)   21 the chain from the lens side (SSW)   22 the run (weave) + drag
// Contact checks print 'CHK <view> ...' (console.warn).
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const LOG = {}; const chk = (i, what, list) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${list && list.length ? JSON.stringify(list) : 'clear'}`); };
  const Z0 = 14.5;
  const row = (ids, t, ry, o = {}) => { const n = ids.length, sp = o.sp ?? 1.7;
    ids.forEach((id, k) => S(id, v3((o.x ?? 0) + (k - (n - 1) / 2) * sp, 0, Z0 + (o.dz ? o.dz(k) : 0)), ry + (o.yaw ? o.yaw(k) : 0), { t: t + k, face: (o.f && o.f[id]) || o.face || 'normal', calm: true })); };
  const fw = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), sd = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const rel = (b, ry, s, f, y = 0) => b.clone().addScaledVector(sd(ry), s).addScaledVector(fw(ry), f).setY(b.y + y);
  const V = {};
  V[0] = { look: 'hday', P: [0, 1.45, Z0 + 4.6], L: [0, 1.2, Z0], fn: t => { row(['dan', 'mia', 'leo'], t, PI, { sp: 1.25, f: { dan: 'happy', mia: 'happy', leo: 'grin' } }); SET.mittens('mia', 'pair'); } };
  V[1] = { look: 'hday', P: [0, 1.7, Z0 + 6.2], L: [0, 1.45, Z0], fn: t => row(['mom', 'dad', 'fenn', 's_hugger'], t, PI, { sp: 1.45, f: { mom: 'happy', dad: 'happy', fenn: 'embarrassed' } }) };
  V[2] = { look: 'hnight', P: [-2.6, 1.6, Z0 + 3.9], L: [0, 1.2, Z0], fn: t => row(['dan', 'mia', 'leo'], t, PI - 0.5, { sp: 1.25 }) };
  V[3] = { look: 'hnight', P: [0.5, 1.8, Z0 - 6.0], L: [0, 1.4, Z0], fn: t => row(['mom', 'dad', 'fenn', 's_hugger', 'leo', 'mia'], t, PI, { sp: 1.35 }) };
  V[4] = { look: 'hday', P: [0, 1.72, Z0 + 1.25], L: [0, 1.7, Z0], fn: t => S('dan', v3(0, 0, Z0), PI, { t, face: 'happy', calm: true }) };
  V[5] = { look: 'hnight', P: [-0.1, 1.72, Z0 + 1.5], L: [-0.1, 1.65, Z0], fn: t => { S('dan', v3(-0.3, 0, Z0), -PI / 2 - 0.45, { t, face: 'normal', calm: true }); S('leo', v3(0.75, 0, Z0 - 0.6), PI / 2 + 0.3, { t, face: 'grin', calm: true }); } };
  V[24] = { look: 'hday', P: [0.0, 1.35, Z0 + 2.3], L: [0, 1.0, Z0], fn: t => { S('dad', v3(-0.55, 0, Z0), PI - 0.3, { t, face: 'happy', calm: true }); SET.aim('dad', 'ArmR', 0.9, 0, 0.1); S('mia', v3(0.6, 0, Z0 + 0.2), PI + 0.3, { t, face: 'happy', calm: true, nostance: true }); SET.aim('mia', 'ArmL', 0.9, 0, -0.1); SET.aim('mia', 'ArmR', 0.9, 0, 0.1); SET.mittens('mia', 'left'); } };
  const ex = (a, b) => Array.from({ length: b - a }, (_, k) => 'v' + (a + k));
  V[6] = { look: 'hday', P: [0, 1.9, Z0 + 7.2], L: [0, 1.4, Z0 - 0.6], fn: t => { row(ex(0, 6), t, PI, { sp: 1.35 }); row(ex(6, 12), t, PI, { sp: 1.35, x: 0.65, dz: () => -2.2 }); } };
  V[7] = { look: 'hday', P: [0, 1.9, Z0 + 7.2], L: [0, 1.4, Z0 - 0.6], fn: t => { row([...ex(28, 34)], t, PI, { sp: 1.1 }); row([...ex(12, 16), 't1', 't2', 't4'], t, PI, { sp: 1.25, x: 0.5, dz: () => -2.2 }); } };
  V[8] = { look: 'hday', P: [0.1, 0.95, Z0 + 2.0], L: [0.1, 0.75, Z0], fn: t => { S('mia', v3(-0.45, 0, Z0), PI, { t, face: 'happy', calm: true, nostance: true }); SET.aim('mia', 'ArmR', 0.5, 0, 0.15); SET.aim('mia', 'ArmL', 0.3, 0, -0.1); SET.mittens('mia', 'pair');
    S('leo', v3(0.7, 0, Z0 - 0.3), PI - 0.6, { t, face: 'normal', calm: true, nostance: true }); SET.aim('leo', 'ArmL', 0.22, 0, -0.04); SET.aim('leo', 'ArmR', 0.9, 0, 0.1); SET.fistMitten('leo', 'blob', 'ArmL'); SET.fistMitten('leo', 'mitten', 'ArmR'); } };
  V[9] = { look: 'hnight', P: [1.6, 1.55, Z0 + 1.9], L: [0, 1.25, Z0], fn: t => { const r = SET.hug16('dan', 'mia', v3(-0.35, 0, Z0), -PI / 2 - 0.35, t, { bf: 'cry_smile', sf: 'happy', check: true }); chk(9, 'dan+mia ' + r.rig, r.clash); } };
  // the chain at a test spot (Leo facing NNW like the square)
  const LP = v3(0, 0, Z0), LRY = 0.535;
  const chain = (t, o) => { SET.leoStatue(LP, LRY, t, {}); return SET.chainHug(null, t, { mia: 1, parents: 1, check: true, ...o }); };
  V[10] = { look: 'hnight', P: rel(LP, LRY, -1.6, -5.4, 2.0).toArray(), L: rel(LP, LRY, -1.4, 0, 1.2).toArray(), fn: t => { const r = chain(t); chk(10, 'chain', r.clash); } };
  V[11] = { look: 'hnight', P: rel(LP, LRY, -0.9, 2.6, 1.75).toArray(), L: rel(LP, LRY, -0.6, 0, 1.45).toArray(), fn: t => { SET.leoStatue(LP, LRY, t, {}); const r = SET.chainHug(null, t, { check: true }); SET.frost('dan', 0.55); chk(11, 'dan+leo', r.clash); } };
  V[12] = { look: 'hflash', P: [0.3, 1.7, Z0 + 4.4], L: [0, 1.35, Z0], fn: t => { const r = SET.familyHug(['dad', 'dan', 'leo', 'mom', 'mia'], v3(-0.6, 0, Z0 - 0.6), PI - 0.55, t, { check: true }); SET.mittens('mia', 'pair'); chk(12, 'family', r.clash); } };
  V[13] = { look: 'hnight', P: [0.3, 1.7, Z0 + 4.2], L: [0, 1.3, Z0], fn: t => {
    S('s_a', v3(0.6, 0, Z0 - 0.3), -PI / 2 - 0.35, { t: 3, face: 'happy', calm: true, nostance: true }); SET.aim('s_a', 'ArmR', 0.25, 0, 1.45); SET.ice('s_a', 1, { snow: 0.6 }); chk(13, 'statue self', SET.selfClash('s_a'));
    const r = SET.hugStatue('s_hugger', 's_a', t, { check: true }); SET.frost('s_hugger', 0.45); chk(13, 'hugStatue', r.clash); } };
  V[23] = { look: 'hnight', P: [0.9, 1.1, Z0 + 3.4], L: [0, 0.8, Z0], fn: t => { SET.leoStatue(v3(-0.2, 0, Z0 - 0.5), PI - 0.4, t, {}); const r2 = SET.legHug('mia', 'leo', t, { check: true }); SET.mittens('mia', 'left'); chk(23, 'legHug', r2.clash); } };
  V[14] = { look: 'hflash', P: [1.0, 1.4, Z0 + 4.8], L: [0, 1.1, Z0], fn: t => { const r = SET.push16('leo', 'mia', v3(-2.0, 0, Z0), -PI / 2, 0.62, t, { to: v3(2.6, 0, Z0) }); SET.mittens('mia', 'left'); SET.fistMitten('leo', 'mitten', 'ArmL');
    S('dad', v3(3.3, 0, Z0), PI / 2, { t, face: 'shock', calm: true, reach: 0.8 }); } };
  V[15] = { look: 'hnight', P: [1.6, 1.5, Z0 + 3.2], L: [0.2, 1.3, Z0], fn: t => { SET.hug16('dan', 'mia', v3(-0.4, 0, Z0), PI / 2 + 0.4, t, { bf: 'shock', sf: 'happy', squeeze: 0.5 }); SET.glassesFly('dan', 0.28, {}); } };
  V[16] = { look: 'hnight', P: [0.9, 1.6, Z0 + 2.6], L: [0, 1.5, Z0], fn: t => { S('dan', v3(-0.75, 0, Z0), PI - 0.7, { t, face: 'squint', calm: true }); SET.catchPose('leo', v3(0.5, 0, Z0 - 0.2), PI + 0.5, t, 0.5, {}); SET.glassesCatch('leo', 'dan', 0.9, 0.4, {}); } };
  V[17] = { look: 'hday', P: [0, 1.7, Z0 + 6.4], L: [0, 1.25, Z0], fn: t => { SET.shrug('dan', v3(-2.4, 0, Z0), PI, t, 1); SET.cry('mia', v3(-0.8, 0, Z0), PI, t, {}); SET.scream('leo', v3(0.8, 0, Z0), PI, t, {}); SET.walkAway('mom', v3(2.4, 0, Z0 + 0.5), v3(2.4, 0, Z0 - 4), 0.2, t, {}); } };
  const faces = (ids, fs, t) => ids.forEach((id, k) => S(id, v3((k - (ids.length - 1) / 2) * 1.1, 0, Z0), PI, { t, face: fs[k], calm: true }));
  const FV = { look: 'hday', P: [0, 1.62, Z0 + 3.3], L: [0, 1.5, Z0] };
  V[18] = { ...FV, fn: t => faces(['dan', 'leo', 'mia'], ['angry', 'huh', 'wail'], t) };
  V[19] = { ...FV, fn: t => faces(['dan', 'mia', 'leo'], ['determined', 'wobble', 'grin'], t) };
  V[25] = { ...FV, fn: t => faces(['dan', 'mia', 'fenn'], ['scared', 'happy', 'embarrassed'], t) };
  V[26] = { ...FV, P: [0, 1.75, Z0 + 3.6], L: [0, 1.6, Z0], fn: t => faces(['dan', 'mom', 'dad'], ['cry_smile', 'cry_smile', 'happy'], t) };
  V[27] = { ...FV, fn: t => { faces(['leo', 'dan', 'mia'], ['shock', 'normal', 'tears'], t); SET.blinkAt('dan', t, { at: t - 0.05 }); SET.surprised('leo', 0.5, { face: false }); } };
  V[20] = { look: 'hnight', P: [0.2, 1.7, Z0 + 5.0], L: [0, 1.4, Z0], fn: t => { const a = SET.hug16('v0', 'v1', v3(-1.6, 0, Z0), -2.2, t, { check: true }), b = SET.hug16('v2', 'v3', v3(1.0, 0, Z0 - 0.5), 2.2, t, { check: true }), c = SET.hug16('v4', 'v28', v3(-0.2, 0, Z0 - 2.6), -2.0, t, { check: true });
    chk(20, 'v0v1 ' + a.rig, a.clash); chk(20, 'v2v3 ' + b.rig, b.clash); chk(20, 'v4v28 ' + c.rig, c.clash); } };
  V[21] = { look: 'hnight', P: rel(LP, LRY, 2.6, -3.6, 1.7).toArray(), L: rel(LP, LRY, -1.2, 0, 1.3).toArray(), fn: t => { chain(t); } };
  V[22] = { look: 'hnight', P: [3.2, 1.3, Z0 + 2.4], L: [0, 1.0, Z0], fn: t => { SET.weave('dan', [v3(-6, 0, Z0 + 1), v3(6, 0, Z0 - 1)], 0.5, t, {}); SET.dragBy('leo', 'mia', v3(-5, 0, Z0 - 2.5), v3(5, 0, Z0 - 2.5), 0.55, t, {}); } };
  for (const [i, v] of Object.entries(V)) {
    T.SHOTS[i] = (u, t) => { const f = v3(...v.L); look(v.look, f); v.fn(t, v3(...v.P), f); E.CUR.fill = v.fill ?? 0.6;
      E.warm.position.copy(v3(...v.P)).add(v3(0.5, 1.5, 0)); E.warm.intensity = v.warm ?? 1.2; cam(); };
    T.SUB[i] = [{ tag: 'c', P: v.P, L: v.L, drift: 0 }];
  }
}
