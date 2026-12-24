// s16hug "Hug Before Midnight" - ACT 3: engine lines 24-35 = docs/shotlist.md S53-S73 (the freeze, the chain, the crack, next year).
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [24, 35], shots: { i: fn }, sub: { i: [sub-shots] } })
// Ported from the runnable shot list web/test/sl16.js (SUB[24..35] + staging) and then fixed on stills / clips (docs/ACT_NOTES.md).
// EVERY camera key, beat and action is keyed on WORDS: W(line, 'word') / 'word#n' from E.TIMING (THROWS on a missing word), never
// absolute seconds, so the user's own recording can replace build/timing.json and everything moves with it.
// Everything is a pure function of story time T (no state carried between frames).
// Render-only staging (as sl16): the sound dry run (buildEvents: every frame at 60 Hz) only needs the cut list, so the shot
// functions skip the heavy staging (crowd, chain solve) unless a frame is being drawn (window.__R16, set by the renderFrame wrap).
if (!window.__rf16acts) { window.__rf16acts = 1; let rf = null;
  Object.defineProperty(window, 'renderFrame', { configurable: true, set(f) { rf = f; },
    get() { return rf && (t => { window.__R16 = true; try { return rf(t); } finally { window.__R16 = false; } }); } }); }
export default function act3(E) {
  const { B, v3, PI, SET, S, CH, look, cam, clamp } = E;
  const A0 = 24, A1 = 35;
  E.CAM.cutOffset = 0.03;
  const M = SET.MAP, TM = E.TIMING.timing;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w) => { let [k, n] = w.split('#'); n = +(n || 0); k = norm(k);
    for (const x of TM[i].words) if (norm(x.w) === k && n-- === 0) return x.s; throw new Error(`act3: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const pulse = (T, tw, a = 0.1, b = 0.5) => sm(tw - a, tw, T) * (1 - sm(tw + 0.05, tw + b, T));
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const A = p => p.toArray().map(x => +x.toFixed(2));
  // R6: rotY 0 FACES -Z. fw = facing direction, sd = the character's right side
  const fw = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), sd = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const rel = (b, ry, s, f, y = 0) => b.clone().addScaledVector(sd(ry), s).addScaledVector(fw(ry), f).setY(b.y + y);
  const orb = (b, ry, a, R, y) => rel(b, ry, Math.sin(a) * R, Math.cos(a) * R, y);
  const at = (p, y) => p.clone().setY(y);
  const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z) + PI;
  // ================================================================================================ the places (world, = sl16)
  const LRY = 0.535, FENNRY = -2.356;
  const F = M.Family, LEO = M.Leo, PH = M.Phone, SN = M.Sneeze, FE = M.Fenn;
  const SA = v3(-13.5, 0, 9.5), SAR = -PI / 2 - 0.35, SB = v3(13.2, 0, 5.4), SC = v3(-8.6, 0, -8.6);
  const CHN = [[W(20, 'one'), 1], [W(21, 'two'), 2], [W(21, 'three'), 3], [W(22, 'four'), 4], [W(22, 'five'), 5], [W(22, 'six'), 6], [W(23, 'seven'), 7],
    [W(24, 'eight'), 8], [W(25, 'nine'), 9], [W(25, 'ten'), 10], [W(26, 'eleven'), 11], [W(28, 'twelve'), 12]];
  const BELLS = [W(20, 'bong'), ...CHN.slice(1, 11).map(c => c[0] - 0.08), W(28, 'bong')];
  // ================================================================================================ per-frame dressing
  const warm = (p, k = 1.4, off = v3(0.6, 1.6, 1.2)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const statues = (T, o = {}) => {
    if (o.phone !== false) SET.statue16('phone', PH, 0.5, {});
    if (o.sneeze !== false) SET.statue16('sneeze', SN, 0.3, o.sneezeFace ? { face: o.sneezeFace } : {});
    if (o.fenn !== false) SET.statue16('fenn', FE, FENNRY, {});
    if (o.old !== false) {
      S('s_a', SA, SAR, { t: 3, face: 'happy', calm: true, nostance: true }); SET.aim('s_a', 'ArmR', 0.25, 0, 1.45); SET.ice('s_a', 1, { snow: 0.6 });
      S('s_b', SB, PI, { t: 3, face: 'happy', calm: true, nostance: true }); SET.aim('s_b', 'ArmR', 2.7, 0, -0.25); SET.aim('s_b', 'ArmL', 2.7, 0, 0.25); SET.ice('s_b', 1, { snow: 0.6 });
      S('s_c', SC, 0.9, { t: 3, face: 'normal', calm: true, nostance: true }); SET.aim('s_c', 'ArmR', 1.1, 0, 0.1); SET.ice('s_c', 1, { snow: 0.6 }); }
    if (o.leo) SET.leoStatue(LEO, LRY, T, { fist: o.fist || 'mitten', snow: o.snow ?? 0.7 });
  };
  const CLR = (extra = []) => [[LEO.x, LEO.z, 1.8], [PH.x, PH.z, 1.4], [SN.x, SN.z, 1.4], [FE.x, FE.z, 1.7], [SA.x, SA.z, 1.4], [SB.x, SB.z, 1.2], [SC.x, SC.z, 1.2], ...extra];
  const crowd = (T, mode, o = {}) => { const P = E.camera.position.clone(), L = E.camera.getWorldDirection(v3()).multiplyScalar(10).add(P);
    SET.crowd16(T, { cam: P, look: L, mode, ...o, clear: CLR(o.clear || []) }); };
  const night = (T, o = {}) => { SET.restroomDoor(0.55); if (o.fw !== false) SET.fwShow(T, { seed: o.seed ?? 7, T0: 0, T1: 140, every: o.every ?? 0.85 }); };
  const clockThis = T => SET.clockStory(T, W(14, 'this'), W(20, 'bong'));
  // a kid / adult hugging someone's back (the chains of 32): placed behind, arms to the front one's torso sides
  const backHug = (id, front, t, hy = 0.35) => { const Fc = CH[front]; Fc.g.updateMatrixWorld(true); const ry = Fc.g.rotation.y, p = Fc.g.position.clone().addScaledVector(fw(ry), -0.62 * Fc.sc / 0.407);
    S(id, p, ry, { t, face: 'happy', calm: true, nostance: true, headY: hy }); CH[id].g.updateMatrixWorld(true);
    const ty = Fc.P.Torso.getWorldPosition(v3()).y - 0.15 * Fc.sc / 0.407, c = Fc.g.position;
    SET.reach(id, 'ArmR', rel(c, ry, 0.44 * Fc.sc / 0.407, -0.05).setY(ty)); SET.reach(id, 'ArmL', rel(c, ry, -0.44 * Fc.sc / 0.407, -0.05).setY(ty)); };
  const lk = (name, f) => look(name, f);
  // the chain at the statue (23-31): the common per-frame staging. o.mia / o.parents / o.slam / o.faces -> SET.chainHug
  // Daniel's frost (0 feet .. 1 head top): legs on 8, knees / waist 9-10, the chest + chin on 11 (his face stays readable, pale)
  const FR24 = 0.36, FR25 = 0.58, FR26 = 0.76;
  // HUNT: at the default 4.2 m/s the glasses left the tight 'glasses' crash-in in ONE frame (103.96): a slower, low pop TOWARD the lens
  // (they upward flight left the frame top) keeps the arc in frame; the same options in 27-31 so they lie on the same spot in the snow
  const G27 = { v: 2.4, dir: fw(LRY).multiplyScalar(0.9).add(sd(LRY).multiplyScalar(0.15)).add(v3(0, 0.55, 0)).normalize() };   // toward the lens, a low pop
  // Chain lenses: Daniel's face (head turned 0.45 to Leo's front) reads only from side >= ~-0.4 (probes p6); further to Leo's
  // left you see the side of his head (a blank skin block once the glasses are off)
  const chainBase = (T, lt, o = {}) => { lk('hnight', LEO); night(T, o.night || {}); };

  // ================================================================================================ SHOTS
  const SH = {}, SUB = {}; const shot = (i, fn) => { SH[i] = fn; };

  // ---- L24 S53 "Frost crawled up my legs. Eight." tilt from his shoes up (frost 0.08 -> 0.35); "8"
  SUB[24] = [{ tag: 'legs', P: A(rel(LEO, LRY, -0.45, 2.4, 0.6)), P1: A(rel(LEO, LRY, -0.2, 2.6, 1.25)), L: A(rel(LEO, LRY, -0.9, 0, 0.5)), L1: A(rel(LEO, LRY, -0.9, 0, 1.75)), drift: DD, ease: 'inOut' }];
  shot(24, (tag, lt, T) => { chainBase(T, lt); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS);
    SET.chainHug(null, lt, {}); SET.frost('dan', 0.08 + (FR24 - 0.08) * sm(W(24, 'frost'), W(24, 'eight') + 0.2, T)); SET.breath('dan', T, { k: 1 });
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 4.0]] }); warm(LEO, 1.4, v3(-1.2, 1.2, 1.4)); });

  // ---- L25 S54 "Ice can't hug you back." / S55 "And nobody was hugging me. Nine. Ten." PULL OUT wide, the clear ring
  SUB[25] = [{ tag: 'back', P: A(rel(LEO, LRY, -0.3, 2.8, 1.8)), L: A(rel(LEO, LRY, -0.8, 0, 1.4)), drift: DD, ease: 'out' },
    { at: 'and', tag: 'alone', P: A(rel(LEO, LRY, -3.0, 4.5, 2.3)), L: A(rel(LEO, LRY, -0.8, 0, 1.2)), drift: DF, ease: 'out', beats: [B.pullOut('nobody', 1.45, 6, { dur: 1.1 })] }];
  shot(25, (tag, lt, T) => { chainBase(T, lt); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS);
    SET.chainHug(null, lt, {}); SET.frost('dan', FR24 + (FR25 - FR24) * sm(W(25, 'ice'), W(25, 'ten') + 0.2, T)); SET.breath('dan', T, { k: 1 });
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 6.0]] }); warm(LEO, 1.4, v3(-1.2, 1.6, 1.4)); });

  // ---- L26 S56 "I was going to be the next statue. Eleven." Daniel close, pale blue, frost to the chest; "11"
  SUB[26] = [{ tag: 'pale', P: A(rel(LEO, LRY, 0.0, 1.9, 1.8)), L: A(rel(LEO, LRY, -0.8, 0, 1.7)), drift: DD, ease: 'out', push: 0.12 }];
  shot(26, (tag, lt, T) => { chainBase(T, lt); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS);
    SET.chainHug(null, lt, { faces: { dan: 'scared' } }); SET.frost('dan', FR25 + (FR26 - FR25) * sm(W(26, 'i'), W(26, 'eleven') + 0.2, T)); SET.breath('dan', T, { k: 0.7 });
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 6.0]] }); warm(LEO, 1.4, v3(-1.2, 1.6, 1.4)); });

  // ---- L27 S57 "Then Mia slammed into my back." CRASH + THE ONE SHAKE / S58 "So hard, my glasses flew off." the glasses pop off
  SUB[27] = [{ tag: 'slam', P: A(rel(LEO, LRY, -0.1, 3.0, 2.0)), L: A(rel(LEO, LRY, -1.4, 0, 1.4)), drift: D0, ease: 'out', shakeAt: 'slammed', beats: [B.crashIn('slammed', 0.7, { lead: -0.05 })] },
    { at: 'so', tag: 'glasses', P: A(rel(LEO, LRY, 0.0, 2.1, 1.95)), L: A(rel(LEO, LRY, -0.9, 0.1, 1.75)), drift: DD, ease: 'out', beats: [B.crashIn('glasses', 0.75, { lead: -0.05 })] }];
  shot(27, (tag, lt, T) => { chainBase(T, lt); clockThis(T); statues(T, { leo: true });
    const ts = W(27, 'slammed'); SET.chainHug(null, lt, { mia: sm(ts - 0.9, ts, T), slam: T - ts }); SET.mittens('mia', 'left');
    SET.frost('dan', FR26); SET.glassesFly('dan', T - W(27, 'glasses'), G27);
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 5.0]] }); warm(LEO, 1.4, v3(-1.2, 1.6, 1.4)); });

  // ---- L28 S59 "Mom and Dad wrapped around us." / S60 "BONG." the bell / S61 "Twelve." high over the chain; BIG "12"
  SUB[28] = [{ tag: 'wrap', P: A(rel(LEO, LRY, 0.9, 3.0, 2.3)), L: A(rel(LEO, LRY, -1.3, 0, 1.7)), drift: D0, ease: 'out' },
    { at: 'bong', tag: 'bong', P: [1.2, 20.5, -17.5], L: [0, 21.5, -25], drift: DD, ease: 'out', beats: [B.crashIn('bong', 0.8, { lead: -0.03 })] },   // the bell + the clock at 12:00 in one frame,
    { at: 'twelve', tag: 'twelve', P: A(rel(LEO, LRY, 0.2, 4.6, 2.6)), L: A(rel(LEO, LRY, -1.1, 0, 1.3)), drift: DF, ease: 'out', beats: [B.crane('twelve', 6, { dur: 0.8 })] }];
  shot(28, (tag, lt, T) => { lk('hnight', tag === 'bong' ? M.Bell : LEO); night(T, { every: tag === 'twelve' ? 0.35 : 0.85, seed: 5 }); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS);
    SET.chainHug(null, lt, { mia: 1, parents: sm(W(28, 'mom') - 0.2, W(28, 'around') + 0.2, T) }); SET.mittens('mia', 'left');
    SET.frost('dan', FR26); SET.glassesFly('dan', T - W(27, 'glasses'), G27);
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 4.5]] }); warm(LEO, 1.4, v3(-1.2, 1.6, 1.4)); });

  // ---- L29 S62 "Mia hugged me. I hugged Leo." the gold warmth Mia -> Daniel / S63 "Her warmth flowed right through me, into him."
  const WT = [W(29, 'mia'), W(29, 'i'), W(29, 'into'), W(29, 'him')];
  // HUNT: the warmth's gold rim (ice16 WARM_EMIT, grazing normals) turned Daniel's near-black hair BLOND in L29b / L30a (it held
  // through all of L30: probe r3d0 = dark with his uWarm 0, brown at 0.3). His own glow: 0.6 while the warmth passes through him,
  // gone once it is in Leo (into .. him + 0.4); the gold motes Mia -> Daniel -> Leo and Leo's glow through the ice are untouched
  const damp = T => { const U = CH.dan && CH.dan.U16; if (U) U.uWarm.value *= 0.6 * (1 - sm(WT[2], WT[3] + 0.4, T)); };
  SUB[29] = [{ tag: 'warm', P: A(rel(LEO, LRY, 0.6, 3.2, 2.3)), P1: A(rel(LEO, LRY, 0.2, 3.0, 2.2)), L: A(rel(LEO, LRY, -1.4, 0, 1.6)), L1: A(rel(LEO, LRY, -0.9, 0, 1.6)), drift: DD, ease: 'inOut' },
    { at: 'her', tag: 'flow', P: A(rel(LEO, LRY, -0.4, 2.6, 2.0)), L: A(rel(LEO, LRY, -0.6, 0, 1.5)), drift: DD, ease: 'out', push: 0.15 }];
  shot(29, (tag, lt, T) => { chainBase(T, lt, { night: { every: 0.5, seed: 5 } }); SET.clock(12, 0); statues(T, { leo: true });
    SET.chainHug(null, lt, { mia: 1, parents: 1 }); SET.mittens('mia', 'left'); SET.glassesFly('dan', T - W(27, 'glasses'), G27);
    SET.frost('dan', FR26 - (FR26 - 0.4) * sm(WT[1], WT[3], T)); SET.warmth(['mia', 'dan', 'leo'], WT, T); damp(T);
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 4.5]] }); warm(LEO, 1.2, v3(-1.2, 1.6, 1.4)); });

  // ---- L30 S64 "My frost fell off like snow." / S65 "And then... CRACK!" crash-in on Leo's face, the shell breaks on "crack"
  SUB[30] = [{ tag: 'fall', P: A(rel(LEO, LRY, -0.4, 2.4, 1.85)), L: A(rel(LEO, LRY, -0.9, 0, 1.5)), drift: DD, ease: 'out', push: 0.1 },
    { at: 'and', tag: 'crack', P: A(orb(LEO, LRY, 0.2, 3.4, 1.85)), L: A(at(LEO, 1.62)), drift: DD, ease: 'out', beats: [B.crashIn('crack', 0.78, { lead: -0.08 })] }];
  shot(30, (tag, lt, T) => { chainBase(T, lt, { night: { every: 0.5, seed: 5 } }); SET.clock(12, 0);
    const cb = W(30, 'crack'); statues(T, { leo: T < cb });
    if (T >= cb) { SET.statue16('leo', LEO, LRY, { ice: 0, mitten: 'mitten' }); SET.shatter('leo', T, cb); S('leo', LEO, LRY, { t: lt, face: 'shock', calm: true, nostance: true }); SET.leoPose16('leo'); SET.fistMitten('leo', 'mitten', 'ArmL'); }
    else SET.crack('leo', sm(W(30, 'and'), cb, T));
    SET.chainHug(null, lt, { mia: 1, parents: 1 }); SET.mittens('mia', 'left'); SET.glassesFly('dan', T - W(27, 'glasses'), G27);
    SET.frostFall('dan', T, W(30, 'my'), W(30, 'then'), { from: 0.4 }); SET.warmth(['mia', 'dan', 'leo'], WT, T, { k: 1 - 0.5 * sm(cb, cb + 1.5, T) }); damp(T);
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 4.5]] }); warm(LEO, 1.3, v3(-1.0, 1.6, 1.6)); });

  // ---- L31 S66 "Leo burst out like a chick from an egg." wide on the shards / S67 '"Did I miss midnight?"' CRASH "midnight"
  SUB[31] = [{ tag: 'burst', P: A(orb(LEO, LRY, -0.35, 4.6, 1.9)), L: A(rel(LEO, LRY, -0.7, 0, 1.3)), drift: D0, ease: 'out' },
    { at: 'did', tag: 'miss', P: A(orb(LEO, LRY, 0.3, 3.2, 1.95)), L: A(at(LEO, 1.8)), drift: DD, ease: 'out', beats: [B.crashIn('midnight', 0.75, { lead: -0.06 })] }];
  shot(31, (tag, lt, T) => { chainBase(T, lt, { night: { every: 0.4, seed: 5 } }); SET.clock(12, 0.5); statues(T);
    const cb = W(30, 'crack'); SET.statue16('leo', LEO, LRY, { ice: 0, mitten: 'mitten' }); SET.shatter('leo', T, cb);
    S('leo', LEO, LRY, { t: lt, face: tag === 'miss' ? 'huh' : 'shock', calm: true, nostance: true, headY: tag === 'miss' ? 0.15 : 0 }); SET.leoPose16('leo'); SET.aim('leo', 'ArmR', 2.02 - 0.9 * sm(W(31, 'leo'), W(31, 'did'), T), 0, 0.1); SET.fistMitten('leo', 'mitten', 'ArmL');
    SET.blinkAt('leo', T, { at: W(31, 'like') });
    SET.chainHug(null, lt, { mia: 1, parents: 1, faces: { dan: 'happy', mia: 'happy' } }); SET.mittens('mia', 'left'); SET.glassesFly('dan', T - W(27, 'glasses'), G27);
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 4.5]] }); warm(LEO, 1.3, v3(-1.0, 1.6, 1.6)); });

  // ---- L32 S68 "Nobody had ever tried a chain." NEXT YEAR: a family chain round the phone statue / S69 "Now, every midnight," the
  //      high crane over chains round every statue / S70 "families chain-hug the statues free." the sneeze lady melting free
  // The chains are LINES on the statue's flank (hugStatue side), so the lens in front of the statue sees its face and every hugger
  // in profile, heads turned to the lens (HY -0.55: probes p3) (sl16's front back-hug chains read as a row of backs). CS -1: the chain on the statue's right.
  const CS = -1, HY = -0.55;
  const PHC = rel(PH, 0.5, -CS * 1.0, 0);
  SUB[32] = [{ tag: 'chain', P: A(orb(PH, 0.5, -CS * 0.35, 3.7, 2.2)), L: A(at(PHC, 1.1)), drift: D0, ease: 'out', push: 0.12 },
    { at: 'now', tag: 'wide', P: [-1.5, 9.5, 14.5], L: [-6.0, 0.5, -5.0], drift: DF, ease: 'out', beats: [B.crane('every', 5, { dur: 1.0 })] },
    { at: 'families', tag: 'free', P: A(orb(SN, 0.3, CS * 0.5, 3.6, 2.1)), L: A(at(rel(SN, 0.3, -CS * 0.5, 0), 1.5)), drift: D0, ease: 'out', push: 0.12 }];
  shot(32, (tag, lt, T) => { lk('hnight', tag === 'free' ? SN : PH); night(T, { every: 0.45, seed: 9 }); SET.clock(12, 0.5);
    const cs = CS, hy = HY, mS = sm(W(32, 'now'), W(32, 'free') + 0.3, T);
    statues(T, { old: true, sneezeFace: mS > 0.85 ? 'laugh' : undefined });
    SET.melt('s_phone', sm(W(32, 'nobody'), W(32, 'free'), T), { snow: 0.6 }); SET.melt('s_sneeze', mS, { snow: 0.6 });
    SET.hugStatue('dad', 's_phone', lt, { face: 'happy', side: cs * PI / 2, headY: hy }); backHug('dan', 'dad', lt, hy); backHug('mia', 'dan', lt, hy); SET.mittens('mia', 'pair');
    SET.hugStatue('s_hugger', 's_sneeze', lt, { face: 'happy', side: cs * PI / 2, headY: hy }); backHug('s_lone', 's_hugger', lt, hy);
    // Leo + Mom on the statue's other flank, cheering the chain on (out of the lens path)
    const lp = rel(PH, 0.5, cs * 1.35, 0.55), mp = rel(PH, 0.5, cs * 1.25, -0.5), lookAt = rel(PH, 0.5, -cs * 0.6, 2.5);
    S('leo', lp, faceTo(lp, lookAt), { t: lt, face: 'happy', calm: true }); S('mom', mp, faceTo(mp, lookAt), { t: lt, face: 'happy', calm: true });
    cam(); crowd(T, 'hug', { clear: [[PH.x, PH.z, 3.6], [SN.x, SN.z, 3.2]] }); warm(tag === 'free' ? SN : PH, 1.4); });

  // ---- L33 S71 "Mr. Fenn finally put down the toilet paper." thawed, embarrassed, the roll down on "put" .. "down"
  const FROLL = at(rel(FE, FENNRY, 0.55, 0.9), 0.06);
  SUB[33] = [{ tag: 'fenn', P: A(orb(FE, FENNRY, 0.55, 3.0, 1.7)), L: A(at(rel(FE, FENNRY, 0.3, 0.6), 1.15)), drift: DD, ease: 'out', beats: [B.push('put', 0.8, 0.8)] }];
  shot(33, (tag, lt, T) => { lk('hnight', FE); night(T, { every: 0.6, seed: 9 }); SET.clock(12, 1); statues(T, { fenn: false });
    const put = T > W(33, 'down');
    S('fenn', FE, FENNRY, { t: lt, face: 'embarrassed', calm: true, headX: put ? 0.15 : 0.35 });
    // HUNT: the arm snapped 0.3 rad and the roll teleported from his hand to the snow in one frame on "down": now the arm lowers
    // continuously ("put" .. "down" + 0.25) and the roll drops from his hand (0.22 s, tipping upright)
    SET.aim('fenn', 'ArmR', 1.25 - 0.9 * sm(W(33, 'put'), W(33, 'down') + 0.25, T), 0, -0.25 + 0.3 * sm(W(33, 'down'), W(33, 'down') + 0.25, T));
    if (put) { const u = clamp((T - W(33, 'down')) / 0.22), hp = SET.hand('fenn', 'ArmR'), p = FROLL.clone().lerp(hp, (1 - u) * (1 - u));
      const r = SET.fennRoll('put', { at: p, ry: 0.4, s: 2.4 }); if (r) r.rotation.set(0, 0.4, (1 - u) * PI / 2); }
    else SET.fennRoll('held', { s: 2.4 });   // the statue roll's size (act1 note: the default 1.25 is half of it)
    SET.melt('fenn', 1, { snow: 0.3 });
    cam(); crowd(T, 'hug', { clear: [[FE.x, FE.z, 2.2]] }); warm(FE, 1.5); });

  // ---- L34 S72 "Mia still hugs so hard my glasses fall off." / L35 S73 "But now, Leo catches them."
  // HUNT restage: Leo stood on Daniel's RIGHT, between the L34 lens and the hug (cut off by the frame edge, Daniel's hug arm ran
  // into him) and turned his back to the L35 lens (no face, the glasses hidden behind Daniel's arm). Now Leo waits on Daniel's
  // LEFT, a little behind, turned to the front: L34 (Daniel's right-front, Mia's face in profile) has him out of the way behind
  // the hug, L35 (Daniel's left-front) sees both boys' faces side by side and the catch in front of Leo's chest.
  // The flight Daniel's face -> Leo's hand spans W(34,'off') .. W(35,'catches') (1.6 s with the line pause): as a real 1.6 s
  // throw it rose 3 m out of the frame, so it plays as a SLOW-MO arc of 0.75 s ballistic time (apex ~0.7 m over their heads).
  const R35 = PI - 0.35, C35 = F.clone(), H35 = C35.clone().add(v3(-0.7, 0, 0)), L35 = rel(H35, R35, -1.3, -0.2), LRY35 = faceTo(L35, rel(H35, R35, -0.9, 2.6));
  const GOFF = W(34, 'off'), GCATCH = W(35, 'catches') - GOFF, GFLY = 0.75;
  const MID35 = rel(H35, R35, -0.65, 0, 1.55);
  SUB[34] = [{ tag: 'hug', P: A(orb(H35, R35, 0.8, 2.6, 2.0)), L: A(rel(H35, R35, 0.25, 0, 1.6)), drift: DD, ease: 'out', beats: [B.crashIn('glasses', 0.78, { lead: -0.06 })] }];
  SUB[35] = [{ tag: 'catch', P: A(orb(at(MID35, 0), R35, -0.55, 2.7, 2.35)), L: A(at(MID35, 1.15)), drift: DD, ease: 'out', beats: [B.push('catches', 0.85, 0.8)] }];
  const end = (tag, lt, T) => { lk('hnight', C35); night(T, { every: 0.6, seed: 9 }); SET.clock(12, 3); statues(T, { phone: false, sneeze: false, fenn: false, old: false });
    SET.hug16('dan', 'mia', H35, R35, lt, { lift: true, headY: 0.9, bHeadY: tag === 'catch' ? 0.3 : -0.35, bf: T > GOFF ? 'squint' : 'happy', sf: 'happy', squeeze: pulse(T, W(34, 'hugs') + 0.2, 0.2, 0.9) }); SET.mittens('mia', 'pair');
    const dt = T - GOFF, k = GFLY / GCATCH;
    SET.catchPose('leo', L35, LRY35, lt, dt < GCATCH ? (dt - GCATCH) * k : dt - GCATCH, { at: L35.clone().lerp(H35, 0.4).setY(1.55) });   // the catch toward Daniel, at chest height
    SET.glassesCatch('leo', 'dan', dt < 0 ? dt : dt * k, GFLY, {});
    cam(); crowd(T, 'hug', { clear: [[C35.x, C35.z, 3.2], [L35.x, L35.z, 1.2]] }); warm(C35, 1.4); };
  shot(34, end); shot(35, end);

  const shots = {};
  for (let i = A0; i <= A1; i++) shots[i] = (u, lt) => { if (!window.__R16) return; E.CUR.fill = 0.7; SH[i](E.CUR.tag, lt, E.CUR.T, u); };
  E.ACT3 = { SH, W, rel, orb, at, LEO, LRY, F, PH, SN, FE, FENNRY };   // for the lens probes (web/test/a3p.js)
  return { lines: [A0, A1], shots, sub: SUB };
}
