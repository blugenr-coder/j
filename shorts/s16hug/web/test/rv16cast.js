// s16 MODEL REVIEW 2 (cast + poses + hugs): the cast helpers at their STORY spots (SET.MAP) from the STAGING.md lens ideas.
// Run: TEST=rv16cast STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
//  0 L5 Daniel + Mia hug (lift) over Mia's shoulder to Daniel's face   1 L5 the same hug side-on (arms, mittens)
//  2 L6 the family hug last year (faces)        3 L11 ice Leo: face + the pointing arm      4 L11 the fist close (pink blob)
//  5 L13 day: Mia hugging the statue's leg      6 L14 Mia close, crying (one mitten)        7 L16 the shove side-on (thrust)
//  8 L18 the fist: the whole mitten             9 L19 Daniel + Mia's bare right hand       10 L23 Daniel hugging ice Leo, 3/4 front
// 11 L27 Mia slammed into Daniel's back        12 L28 the full chain (Mom + Dad)          13 L31 Leo thawed, the mitten in his hand
// 14 L34 Mia's hug, the glasses flying          15 L35 the catch, three faces              16 L4 the woman hugging a statue
// 17 L21 Daniel pushes Mia to Dad side-on       18 L28 the chain from the SSW (STAGING)    19 L29 the chain lateral (warmth track)
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const M = () => SET.MAP;
  const fw = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), sd = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const rel = (b, ry, s, f, y = 0) => b.clone().addScaledVector(sd(ry), s).addScaledVector(fw(ry), f).setY(b.y + y);
  const LOG = {}; const chk = (i, what, list) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${list && list.length ? JSON.stringify(list) : 'clear'}`); };
  const LRY = 0.535, FRY = -PI / 2 - 0.35;   // Leo's statue yaw; the family hug yaw (Daniel faces ~WNW)
  const LEO = (t, o = {}) => SET.leoStatue(M().Leo, LRY, t, o);
  const V = {};
  const F = () => M().Family;
  // L5: Daniel (big) at Family facing FRY, Mia in front of him (lifted)
  V[0] = { look: 'hnight', P: () => rel(F(), FRY, 1.15, 2.1, 1.6), L: () => rel(F(), FRY, 0, 0.1, 1.45),
    fn: t => { const r = SET.hug16('dan', 'mia', F(), FRY, t, { lift: true, bf: 'cry_smile', sf: 'happy', check: true }); SET.mittens('mia', 'left'); chk(0, 'dan+mia ' + r.rig, r.clash); } };
  V[1] = { look: 'hnight', P: () => rel(F(), FRY, -2.3, 0.6, 1.45), L: () => rel(F(), FRY, 0, 0.35, 1.3),
    fn: t => { SET.hug16('dan', 'mia', F(), FRY, t, { lift: true, bf: 'cry_smile', sf: 'happy' }); SET.mittens('mia', 'left'); } };
  V[2] = { look: 'hflash', P: () => rel(F(), PI - 0.55, 0.9, 4.9, 1.75), L: () => rel(F(), PI - 0.55, 0.7, 0, 1.3),
    fn: t => { const r = SET.familyHug(['dad', 'dan', 'leo', 'mom', 'mia'], F(), PI - 0.55, t, { check: true }); SET.mittens('mia', 'pair'); chk(2, 'family', r.clash); } };
  V[3] = { look: 'hflash', P: () => rel(M().Leo, LRY, -1.1, 2.6, 2.0), L: () => rel(M().Leo, LRY, 0.6, 0.2, 2.1), fn: t => LEO(t) };
  V[4] = { look: 'hflash', P: () => rel(M().Leo, LRY, -1.3, 1.25, 1.05), L: () => rel(M().Leo, LRY, -0.45, 0.25, 0.8), fn: t => LEO(t) };
  V[5] = { look: 'hday', P: () => rel(M().Leo, LRY, -0.2, 2.6, 1.1), L: () => rel(M().Leo, LRY, 0.15, 0.2, 0.75),
    fn: t => { LEO(t); const r = SET.legHug('mia', 'leo', t, { check: true }); SET.mittens('mia', 'left'); chk(5, 'legHug', r.clash); } };
  V[6] = { look: 'hnight', P: () => rel(F(), PI - 0.3, 0.1, 1.35, 1.12), L: () => rel(F(), PI - 0.3, 0, 0, 1.0),
    fn: t => { SET.cry('mia', F(), PI - 0.3, t, { face: 'wobble', hands: 0.45 }); SET.mittens('mia', 'left'); } };
  const PP = () => v3(0, 0, -10);
  V[7] = { look: 'hflash', P: () => v3(-0.6, 1.25, -5.6), L: () => v3(0.2, 1.0, -10.4),
    fn: t => { SET.push16('leo', 'mia', PP(), -PI / 2, 0.55, t, { to: v3(3.4, 0, -10) }); SET.mittens('mia', 'right'); SET.fistMitten('leo', 'none', 'ArmL'); } };
  V[8] = { look: 'hnight', P: () => rel(M().Leo, LRY, -1.25, 1.0, 1.0), L: () => rel(M().Leo, LRY, -0.45, 0.2, 0.8), fn: t => LEO(t, { fist: 'mitten' }) };
  V[9] = { look: 'hnight', P: () => rel(F(), PI, -0.9, 1.6, 1.45), L: () => rel(F(), PI, 0.5, -0.3, 0.75),
    fn: t => { S('mia', F().clone().add(v3(0.55, 0, 0)), PI - 0.4, { t, face: 'sad', calm: true, nostance: true }); SET.aim('mia', 'ArmR', 0.75, 0, 0.12); SET.aim('mia', 'ArmL', 0.1, 0, -0.06); SET.mittens('mia', 'left');
      S('dan', F().clone().add(v3(-0.5, 0, 0.2)), PI + 0.7, { t, face: 'sad', calm: true, headX: 0.35 }); } };
  V[10] = { look: 'hnight', P: () => rel(M().Leo, LRY, -1.0, 2.5, 1.7), L: () => rel(M().Leo, LRY, -0.6, 0, 1.45),
    fn: t => { LEO(t); const r = SET.chainHug(null, t, { check: true }); SET.frost('dan', 0.2); chk(10, 'dan+leo', r.clash); } };
  V[11] = { look: 'hnight', P: () => rel(M().Leo, LRY, -1.5, 3.4, 1.7), L: () => rel(M().Leo, LRY, -1.4, 0, 1.25),
    fn: t => { LEO(t); const r = SET.chainHug(null, t, { mia: 1, check: true, slam: 0.08 }); SET.frost('dan', 0.85); SET.mittens('mia', 'left'); chk(11, 'slam', r.clash); } };
  V[12] = { look: 'hnight', P: () => rel(M().Leo, LRY, -0.6, 4.4, 2.45), L: () => rel(M().Leo, LRY, -1.6, 0, 1.3),
    fn: t => { LEO(t); const r = SET.chainHug(null, t, { mia: 1, parents: 1, check: true }); SET.frost('dan', 0.85); SET.mittens('mia', 'left'); chk(12, 'chain', r.clash); } };
  V[13] = { look: 'hnight', P: () => rel(M().Leo, LRY, -0.3, 2.2, 1.6), L: () => rel(M().Leo, LRY, 0, 0, 1.5),
    fn: t => { S('leo', M().Leo, LRY, { t, face: 'huh', calm: true, nostance: true, headX: -0.1 }); SET.aim('leo', 'ArmL', 0.9, 0, -0.1); SET.aim('leo', 'ArmR', 0.35, 0, 0.1); SET.fistMitten('leo', 'mitten', 'ArmL'); } };
  V[14] = { look: 'hnight', P: () => rel(F(), FRY, -2.2, 1.4, 1.5), L: () => rel(F(), FRY, 0, 0.4, 1.5),
    fn: t => { SET.hug16('dan', 'mia', F(), FRY, t, { lift: true, bf: 'shock', sf: 'happy', squeeze: 0.5 }); SET.mittens('mia', 'left'); SET.glassesFly('dan', 0.16, {}); } };
  V[15] = { look: 'hnight', P: () => rel(F(), PI, 0.2, 2.9, 1.55), L: () => rel(F(), PI, 0, 0, 1.4),
    fn: t => { const c = F(); SET.hug16('dan', 'mia', c.clone().add(v3(-0.7, 0, 0)), PI - 0.35, t, { bf: 'squint', sf: 'happy' }); SET.mittens('mia', 'left');
      SET.catchPose('leo', c.clone().add(v3(1.0, 0, -0.3)), PI + 0.45, t, 0.6, {}); SET.glassesCatch('leo', 'dan', 1.0, 0.4, {}); SET.glassesOff && SET.glassesOff('dan'); } };
  V[16] = { look: 'hnight', P: () => v3(-1.6, 1.7, 4.0), L: () => v3(0, 1.3, 0),
    fn: t => { S('s_a', v3(0.3, 0, 0), -PI / 2 - 0.35, { t: 3, face: 'happy', calm: true, nostance: true }); SET.aim('s_a', 'ArmR', 0.25, 0, 1.45); SET.ice('s_a', 1, { snow: 0.6 });
      const r = SET.hugStatue('s_hugger', 's_a', t, { check: true }); SET.frost('s_hugger', 0.45); chk(16, 'hugStatue', r.clash); } };
  V[17] = { look: 'hnight', P: () => v3(-0.6, 1.35, -5.4), L: () => v3(0.2, 1.05, -10.4),
    fn: t => { SET.push16('dan', 'mia', PP(), -PI / 2, 0.55, t, { to: v3(3.4, 0, -10), leftHold: false }); SET.mittens('mia', 'left'); S('dad', v3(4.2, 0, -10), PI / 2, { t, face: 'shock', calm: true, reach: 0.8 }); } };
  V[18] = { look: 'hnight', P: () => { const L = M().Leo; return v3(L.x - 3.2, 1.9, L.z + 5.2); }, L: () => rel(M().Leo, LRY, -1.6, 0, 1.3),
    fn: t => { LEO(t); const r = SET.chainHug(null, t, { mia: 1, parents: 1, look: -1, check: true }); chk(18, 'chain look-1', r.clash); SET.frost('dan', 0.85); SET.mittens('mia', 'left'); } };
  V[19] = { look: 'hnight', P: () => rel(M().Leo, LRY, -2.2, 3.4, 2.3), L: () => rel(M().Leo, LRY, -1.9, 0, 1.3),
    fn: t => { LEO(t); SET.chainHug(null, t, { mia: 1, parents: 1 }); SET.frost('dan', 0.5); SET.mittens('mia', 'left'); } };
  V[20] = { look: 'hflash', P: () => rel(F(), PI - 0.55, 0.9, 4.9, 1.75), L: () => rel(F(), PI - 0.55, 0.7, 0, 1.3),
    fn: t => { SET.familyHug(['dad', 'dan', 'leo', 'mom', 'mia'], F(), PI - 0.55, t, { miaHeadY: 0.9, momHeadY: 0.5 }); SET.mittens('mia', 'pair'); } };
  V[21] = { look: 'hflash', P: () => rel(F(), PI - 0.55, 0.9, 4.9, 1.75), L: () => rel(F(), PI - 0.55, 0.7, 0, 1.3),
    fn: t => { SET.familyHug(['dad', 'dan', 'leo', 'mom', 'mia'], F(), PI - 0.55, t, { miaHeadY: -0.9, momHeadY: -0.5 }); SET.mittens('mia', 'pair'); } };
  for (const [i, v] of Object.entries(V)) {
    const P0 = v.P().toArray(), L0 = v.L().toArray();
    T.SHOTS[i] = (u, t) => { const P = v3(...P0), L = v3(...L0); look(v.look, L); v.fn(t, P, L); E.CUR.fill = v.fill ?? 0.6;
      E.warm.position.copy(P).add(v3(0.5, 1.5, 0)); E.warm.intensity = v.warm ?? 1.2; cam(); };
    T.SUB[i] = [{ tag: 'r', P: P0, L: L0, drift: 0 }];
  }
}
