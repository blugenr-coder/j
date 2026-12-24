// docs/shotlist.md as runnable sub-shot lists (TEST=sl16): the #16 cut, keyed on WORDS of build/timing.json (Piper placeholder
// voice now; the user's recording replaces timing.json later and every cut / beat / action moves with it).
// Camera AND the minimum staging each shot needs, on the current world / cast / ice / fx (sets.js, m16/*, cast16.js), so every
// shot's framing, light and blocking can be judged on a still. The act authors copy SUB[i] + the staging into act1.js (lines 0-12),
// act2.js (13-23), act3.js (24-35). docs/STAGING.md is the pose authority; where this file differs, docs/shotlist.md says so.
// Run: TEST=sl16 STILLS=<dir> SHOTS=<lines> FRAC=0.5 node src/render.js stills 540 960            (one still per LINE)
//      one still per SHOT: /tmp/claude-0/s/949951425115/scratchpad/s16hug/shotlist/shots.js (OUT=<dir> SEGS=1,5 FRAC=0.5)
// Shot functions get (tag, lt = seconds since the line's cut, T = STORY time). Everything keyed to words uses T (E.CUR.T).
// render-only staging: the sound dry run (buildEvents, every frame at 60 Hz) only needs the cut list, not the cast, so the shot
// functions of this TEST skip the staging unless a frame is being drawn (keeps a still pass at minutes, not tens of minutes).
let RENDER = false;
if (!window.__rf16) { window.__rf16 = 1; let rf = null;
  Object.defineProperty(window, 'renderFrame', { configurable: true, set(f) { rf = f; }, get() { return rf && (t => { RENDER = true; try { return rf(t); } finally { RENDER = false; } }); } }); }
// opt.probe = [{ line, tag, T (story s), P, L }]: lens probes (sl16p.js): view j is drawn on engine line j with line's staging
export default function (E, T_, opt = {}) {
  const { B, v3, PI, SET, S, CH, look, cam, clamp } = E;
  window.E16 = E;
  E.CAM.cutOffset = 0.03;                                   // cuts land 1 frame after the first word
  const SUB = T_.SUB, M = SET.MAP, TM = E.TIMING.timing;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  // W(line, 'word') / W(line, 'word#n'): the start of the (n-th) occurrence of a word in a line. THROWS on a missing word.
  const W = (i, w) => { let [k, n] = w.split('#'); n = +(n || 0); k = norm(k);
    for (const x of TM[i].words) if (norm(x.w) === k && n-- === 0) return x.s; throw new Error(`sl16: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const pulse = (T, tw, a = 0.1, b = 0.5) => sm(tw - a, tw, T) * (1 - sm(tw + 0.05, tw + b, T));
  // drift presets (#12 / #14 grammar): the camera is never still
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const A = p => p.toArray().map(x => +x.toFixed(2));
  // R6: rotY 0 FACES -Z. fw = facing direction, sd = the character's right side
  const fw = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), sd = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z) + PI;
  const rel = (b, ry, s, f, y = 0) => b.clone().addScaledVector(sd(ry), s).addScaledVector(fw(ry), f).setY(b.y + y);
  const orb = (b, ry, a, R, y) => rel(b, ry, Math.sin(a) * R, Math.cos(a) * R, y);
  const at = (p, y) => p.clone().setY(y);
  // ================================================================================================ the places (world)
  const LRY = 0.535, FENNRY = -2.356, FRY = -PI / 2 - 0.35;
  const F = M.Family, LEO = M.Leo, PH = M.Phone, SN = M.Sneeze, FE = M.Fenn, DOOR = M.RestroomDoor, DF_ = M.RestroomFace || v3(0.6, 0, 0.8);
  const SA = v3(-13.5, 0, 9.5), SAR = -PI / 2 - 0.35;        // s_a: an older statue (a man waving) = the one the woman hugs (4)
  const SB = v3(13.2, 0, 5.4), SC = v3(-8.6, 0, -8.6);        // s_b (a kid cheering), s_c (a woman with her arm out)
  const SL = v3(5.2, 0, 11.2), SLR = PI - 0.45;               // s_lone: the man outside the hugs (0-1)
  const DADC = rel(LEO, LRY, 0, 4.3);                         // last year: where Dad caught Mia (Leo's push lands her here; 9, 16-18)
  const SMK = v3(5.0, 0, -2.5);                               // last year's smoke bank centre (covers Leo's spot + the push line)
  const FW_T = W(7, 'fell');                                  // last year's shell hits the cobbles
  const PATH = [F.clone(), v3(-0.8, 0, 3.2), v3(3.4, 0, -1.4), rel(LEO, LRY, -1.25, 0.05)];   // Daniel's run (21-23), ends at Leo's left
  // the chimes (absolute, keyed on the words): BONG/one on line 20 ... twelve on 28
  const CHN = [[W(20, 'one'), 1], [W(21, 'two'), 2], [W(21, 'three'), 3], [W(22, 'four'), 4], [W(22, 'five'), 5], [W(22, 'six'), 6], [W(23, 'seven'), 7],
    [W(24, 'eight'), 8], [W(25, 'nine'), 9], [W(25, 'ten'), 10], [W(26, 'eleven'), 11], [W(28, 'twelve'), 12]];
  const BELLS = [W(20, 'bong'), ...CHN.slice(1, 11).map(c => c[0] - 0.08), W(28, 'bong')];
  const BELL_LY = [W(8, 'chiming'), W(9, 'then'), W(9, 'into'), W(10, 'but')];   // last year's chimes heard under 8-10
  // ================================================================================================ per-frame dressing
  const EXP0 = Object.fromEntries(Object.entries(E.LOOKS).map(([n, L]) => [n, L.exp]));
  const lift = (k = 1) => { for (const n in EXP0) if (EXP0[n] !== undefined) E.LOOKS[n].exp = EXP0[n] * k; };
  const warm = (p, k = 1.4, off = v3(0.6, 1.6, 1.2)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const statues = (T, o = {}) => {
    if (o.phone !== false) SET.statue16('phone', PH, 0.5, {});
    if (o.sneeze !== false) SET.statue16('sneeze', SN, 0.3, {});
    if (o.fenn !== false) SET.statue16('fenn', FE, FENNRY, {});
    if (o.old !== false) {
      S('s_a', SA, SAR, { t: 3, face: 'happy', calm: true, nostance: true }); SET.aim('s_a', 'ArmR', 0.25, 0, 1.45); SET.ice('s_a', 1, { snow: 0.6 });
      S('s_b', SB, PI, { t: 3, face: 'happy', calm: true, nostance: true }); SET.aim('s_b', 'ArmR', 2.7, 0, -0.25); SET.aim('s_b', 'ArmL', 2.7, 0, 0.25); SET.ice('s_b', 1, { snow: 0.6 });
      S('s_c', SC, 0.9, { t: 3, face: 'normal', calm: true, nostance: true }); SET.aim('s_c', 'ArmR', 1.1, 0, 0.1); SET.ice('s_c', 1, { snow: 0.6 }); }
    if (o.leo) SET.leoStatue(LEO, LRY, T, { fist: o.fist || 'blob', snow: o.snow ?? 0.7 });
  };
  const CLR = (extra = []) => [[LEO.x, LEO.z, 1.8], [PH.x, PH.z, 1.4], [SN.x, SN.z, 1.4], [FE.x, FE.z, 1.7], [SA.x, SA.z, 1.4], [SB.x, SB.z, 1.2], [SC.x, SC.z, 1.2], ...extra];
  // the crowd AFTER cam(): o.cam = the real lens of this frame (crowd16 fills the slots nearest it, inside its view)
  const crowd = (T, mode, o = {}) => { const P = E.camera.position.clone(), L = E.camera.getWorldDirection(v3()).multiplyScalar(10).add(P);
    SET.crowd16(T, { cam: P, look: L, mode, ...o, clear: CLR(o.clear || []) }); };
  const night = (T, o = {}) => { SET.restroomDoor(0.55); if (o.fw !== false) SET.fwShow(T, { seed: o.seed ?? 7, T0: 0, T1: 140, every: o.every ?? 0.85 }); };
  // the clock: this year 11:59 (0-5, the hook), 11:58 at W(14,'this') -> 12:00 at W(20,'bong'); last year 11:59 -> 12:00 on W(8,'chiming')
  const clockThis = T => { if (T < W(14, 'this')) SET.clock(11, 59); else SET.clockStory(T, W(14, 'this'), W(20, 'bong')); };
  const clockLast = T => SET.clockStory(T, W(6, 'my') - 60, W(8, 'chiming'));
  const armsDown = id => { SET.aim(id, 'ArmL', 0.12, 0, -0.07); SET.aim(id, 'ArmR', 0.12, 0, 0.07); };
  const fly = (id, A0, B0, k, ry, o = {}) => { const p = A0.clone().lerp(B0, k); p.y += Math.sin(PI * k) * (o.h ?? 0.5);
    const ch = S(id, p, ry, { t: 1, face: o.face || 'terror', calm: true, nostance: true, headX: -0.15 });
    SET.aim(id, 'ArmL', 2.2, 0, -0.1); SET.aim(id, 'ArmR', 2.2, 0, 0.1); SET.aim(id, 'LegL', -0.35, 0, -0.03); SET.aim(id, 'LegR', 0.15, 0, 0.03); return ch; };
  // Daniel's run (21-23): u over the path from W(21,'and') to W(23,'i')
  const runU = T => clamp((T - W(21, 'and')) / (W(23, 'i') - W(21, 'and')));
  const runAt = u => { let L = 0; const seg = []; for (let k = 0; k + 1 < PATH.length; k++) { const l = PATH[k].distanceTo(PATH[k + 1]); seg.push([PATH[k], PATH[k + 1], L, l]); L += l; }
    let s = u * L; for (const g of seg) if (s <= g[2] + g[3] + 1e-6) return { p: g[0].clone().lerp(g[1], (s - g[2]) / g[3]), d: g[1].clone().sub(g[0]).normalize() }; const g = seg[seg.length - 1]; return { p: g[1].clone(), d: g[1].clone().sub(g[0]).normalize() }; };
  const runP = (T, off) => { const r = runAt(runU(T)), side = v3(-r.d.z, 0, r.d.x); return r.p.clone().addScaledVector(r.d, off[2]).addScaledVector(side, off[0]).setY(off[1]); };
  // a kid hugging someone's back (the chains of 32): placed behind, arms to the front one's torso sides
  const backHug = (id, front, t) => { const Fc = CH[front]; Fc.g.updateMatrixWorld(true); const ry = Fc.g.rotation.y, p = Fc.g.position.clone().addScaledVector(fw(ry), -0.62 * Fc.sc / 0.407);
    S(id, p, ry, { t, face: 'happy', calm: true, nostance: true, headY: 0.35 }); CH[id].g.updateMatrixWorld(true);
    const ty = Fc.P.Torso.getWorldPosition(v3()).y - 0.15 * Fc.sc / 0.407, c = Fc.g.position;
    SET.reach(id, 'ArmR', rel(c, ry, 0.44 * Fc.sc / 0.407, -0.05).setY(ty)); SET.reach(id, 'ArmL', rel(c, ry, -0.44 * Fc.sc / 0.407, -0.05).setY(ty)); };
  // ================================================================================================ SHOTS
  const SH = {}; const shot = (i, fn) => { SH[i] = fn; };
  for (let i = 0; i < TM.length; i++) T_.SHOTS[i] = (u, lt) => { if (!RENDER) return; E.CUR.fill = 0.7; lift(1); SH[i](E.CUR.tag, lt, E.CUR.T, u); };
  const LOOKP = { 'hmia': ['hflash', 'mia'] };
  const lk = (name, f) => { const m = LOOKP[name]; look(m ? m[0] : name, f); if (m) SET.flashTint(m[1]); };

  // ================================================================ ACT 1 (lines 0-12): the rule, the statues, Daniel + Mia, last year
  // S01 HOOK (0.15-2.02) the clock tower at 11:59 over the full square, the crowd PAIRING into hugs, s_lone alone in the front right
  // S02 (2.02-3.74) "you have to be in a hug when the clock strikes twelve" couples closing; CRASH 1 on s_lone's face "twelve"
  SUB[0] = [{ tag: 'hook', P: [3.6, 2.1, 17.5], L: [0, 10, -24], drift: D0, ease: 'out', beats: [B.push('new', 0.8, 1.0)] },
    { at: 'you', tag: 'pair', P: A(orb(SL, SLR, -0.35, 4.3, 1.75)), L: A(at(rel(SL, SLR, 0.5, 0), 1.3)), drift: D0, ease: 'out',
      beats: [B.crashIn('twelve', 0.5, { lead: -0.08 })] }];
  shot(0, (tag, lt, T) => { lk('hnight', SL); night(T); clockThis(T); statues(T, { leo: true });
    S('s_lone', SL, SLR, { t: lt, face: T > W(0, 'clock') ? 'scared' : 'worried', calm: true, headY: Math.sin(lt * 2.2) * 0.5 }); armsDown('s_lone');
    cam(); crowd(T, 'pair', { k: sm(W(0, 'in'), W(0, 'hug') + 0.3, T), clear: [[SL.x, SL.z, 2.2]] }); warm(SL, 1.4); });
  // S03 (4.22-6.60) "If you're not, frost climbs up you with every chime." s_lone 3/4, the frost climbing with each chime, tilt up him
  // S04 (6.60-8.55) "On the twelfth, you're ice. Forever." his face; he locks into ice on "ice" (a cold flash). CRASH 2 "ice"
  SUB[1] = [{ tag: 'frost', P: A(orb(SL, SLR, 0.5, 3.5, 1.35)), L: A(at(SL, 0.8)), L1: A(at(SL, 1.45)), drift: DD, ease: 'inOut' },
    { at: 'on', tag: 'ice', P: A(orb(SL, SLR, -0.3, 3.8, 1.95)), L: A(at(SL, 1.75)), drift: DD, ease: 'out', beats: [B.crashIn('ice', 0.7, { lead: -0.08 })] }];
  shot(1, (tag, lt, T) => { lk('hnight', SL); night(T); clockThis(T); statues(T, { leo: true });
    const iced = T >= W(1, 'ice');
    S('s_lone', SL, SLR, { t: iced ? W(1, 'ice') - W(1, 'if') : lt, face: T > W(1, 'twelfth') ? 'shock' : 'scared', calm: true, headY: iced ? -0.2 : Math.sin(lt * 2.6) * 0.45 }); armsDown('s_lone'); if (T > W(1, 'twelfth')) { SET.aim('s_lone', 'ArmL', 0.9, 0, -0.35); SET.aim('s_lone', 'ArmR', 0.9, 0, 0.35); }
    if (iced) { SET.ice('s_lone', 1, { snow: 0 }); SET.flash(0.6 * pulse(T, W(1, 'ice'), 0.02, 0.35)); }
    else { // stepped per chime: the bell is heard under the line, the front jumps on each
      const steps = [W(1, 'frost'), W(1, 'up'), W(1, 'every'), W(1, 'chime'), W(1, 'on'), W(1, 'twelfth')];
      let k = 0.04; for (const s of steps) k += 0.14 * sm(s - 0.05, s + 0.18, T); SET.frost('s_lone', Math.min(0.95, k)); }
    cam(); crowd(T, 'hug', { clear: [[SL.x, SL.z, 2.4]] }); warm(SL, 1.5); });
  // S05 (9.23-10.89) "Our square is full of statues." over the west half: phone, sneeze, s_c, Mr. Fenn among the hugging crowd. CRASH 3 "statues"
  // S06 (10.89-12.01) "A man on his phone." the phone statue, a lateral track
  // S07 (12.01-12.91) "A lady mid-sneeze." the sneeze statue, a push
  SUB[2] = [{ tag: 'statues', P: [-4.0, 3.0, 4.6], L: [-10.5, 1.0, -8.0], drift: DF, ease: 'out', beats: [B.crashIn('statues', 0.4, { lead: -0.08 })] },
    { at: 'a', tag: 'phone', P: A(orb(PH, 0.5, -0.85, 3.4, 1.75)), P1: A(orb(PH, 0.5, -0.55, 3.2, 1.75)), L: A(at(PH, 1.6)), drift: DD, ease: 'inOut' },
    { at: 'a#1', tag: 'sneeze', P: A(orb(SN, 0.3, -1.0, 3.1, 1.35)), L: A(at(SN, 1.75)), drift: DD, ease: 'out', beats: [B.push('midsneeze', 0.8, 0.6)] }];
  shot(2, (tag, lt, T) => { lk('hnight', tag === 'statues' ? v3(-10, 0, -6) : tag === 'phone' ? PH : SN); night(T); clockThis(T); statues(T, { leo: true });
    cam(); crowd(T, 'hug', { far: 32 }); warm(tag === 'phone' ? PH : tag === 'sneeze' ? SN : v3(-8, 0, -4), 1.6); });
  // S08 (13.27-15.82) "Mr. Fenn ran out of the bathroom on chime eleven." MEMORY insert (a past year, the cool tint): Mr. Fenn bursting
  //   out of the kiosk door, roll raised, frost already at his chest
  // S09 (15.82-17.92) "Now he's ice. Still holding the toilet paper." the Fenn statue 3/4; whip up to the roll on "still", push "toilet"
  const ROLL = rel(FE, FENNRY, 0.5, 0.25, 3.1);
  SUB[3] = [{ tag: 'run', P: A(DOOR.clone().addScaledVector(DF_, 5.2).add(v3(1.4, 1.8, 0.6))), L: A(at(DOOR.clone().addScaledVector(DF_, 1.4), 1.7)), drift: D0, ease: 'out' },
    { at: 'now', tag: 'ice', P: A(orb(FE, FENNRY, -0.45, 3.9, 1.6)), L: A(at(FE, 2.0)), drift: DD, ease: 'out', beats: [B.push('toilet', 0.8, 0.7)] }];
  shot(3, (tag, lt, T) => { lk('hnight', FE); night(T); clockThis(T);
    if (tag === 'run') { SET.flashTint('last', 0.8); statues(T, { fenn: false, leo: true }); SET.restroomDoor(1.0);
      const u = sm(W(3, 'mr'), W(3, 'now') - 0.2, T); E.walk('fenn', DOOR.clone().addScaledVector(DF_, -0.4), FE, u, lt, { speed: 13, face: 'shock' });
      SET.aim('fenn', 'ArmR', 2.6, 0, 0.08); SET.fennRoll('raised'); SET.frost('fenn', 0.55 + 0.3 * u); }
    else statues(T, { leo: true });
    cam(); crowd(T, 'hug', { clear: [[DOOR.x, DOOR.z, 2.5]] }); warm(FE, 1.6); });
  // S10 (18.50-19.95) "And you can't hug a statue free." a woman (s_hugger) hugging the waving statue s_a, the frost starting at her feet
  // S11 (19.95-21.86) "Ice can't hug you back, so you just freeze too." closer on her cheek on the ice; her frost climbs to 0.8; push
  SUB[4] = [{ tag: 'hug', P: A(SA.clone().add(v3(-2.1, 1.75, 4.2))), L: A(SA.clone().add(v3(-0.3, 1.3, 0))), drift: D0, ease: 'out' },
    { at: 'ice', tag: 'freeze', P: A(SA.clone().add(v3(-2.6, 1.9, 3.4))), L: A(SA.clone().add(v3(-0.25, 1.7, 0.35))), drift: DD, ease: 'out', beats: [B.push('freeze', 0.8, 0.8)] }];
  shot(4, (tag, lt, T) => { lk('hnight', SA); night(T); clockThis(T); statues(T, { leo: true });
    SET.hugStatue('s_hugger', 's_a', lt, {}); SET.frost('s_hugger', 0.08 + 0.72 * sm(W(4, 'and'), W(4, 'too') + 0.2, T));
    cam(); crowd(T, 'hug', { clear: [[SA.x, SA.z, 2.6]] }); warm(SA, 1.5); });
  // S12 (22.64-25.80) "I'm Daniel. My midnight hug is my little sister, Mia." Daniel close (glasses), Mia (pink coat, left mitten to
  //   the lens) at his side; pull out a little on "little" so she reads
  // S13 (25.80-27.44) "She squeezes so hard my glasses fall off." the lift hug; his glasses pop off on "glasses". CRASH 4 "glasses"
  const DAN5 = F.clone(), MIA5 = rel(F, FRY, 0.95, 0.35);
  SUB[5] = [{ tag: 'dan', P: A(orb(F, FRY, 0.3, 1.9, 1.75)), L: A(at(rel(F, FRY, 0.25, 0), 1.55)), drift: DD, ease: 'out', beats: [B.pullOut('little', 1.35, 0, { dur: 0.7 })] },
    { at: 'she', tag: 'squeeze', P: A(orb(F, FRY, 0.45, 2.4, 1.85)), L: A(at(rel(F, FRY, 0.3, 0), 1.6)), drift: DD, ease: 'out', beats: [B.crashIn('glasses', 0.7, { lead: -0.06 })] }];
  shot(5, (tag, lt, T) => { lk('hnight', F); night(T); clockThis(T); statues(T, { leo: true });
    if (tag === 'dan') { S('dan', DAN5, FRY, { t: lt, face: 'happy', calm: true }); S('mia', MIA5, FRY - 0.25, { t: lt + 1, face: 'happy', calm: true }); SET.mittens('mia', 'left'); }
    else { SET.hug16('dan', 'mia', F, FRY, lt, { lift: true, bf: T > W(5, 'glasses') ? 'squint' : 'cry_smile', sf: 'happy', squeeze: pulse(T, W(5, 'squeezes') + 0.2, 0.2, 0.9) });
      SET.mittens('mia', 'left'); SET.glassesFly('dan', T - W(5, 'glasses'), {}); }
    cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 2.4]] }); warm(F, 1.4); });
  // S14 (28.02-29.61) "My best friend Leo always hugged with us." LAST YEAR (hflash): the family hug, Leo (alive) side-hugging Dad
  SUB[6] = [{ tag: 'family', P: A(rel(F, PI - 0.55, 0.9, 4.9, 1.75)), L: A(rel(F, PI - 0.55, 0.7, 0, 1.3)), drift: DD, ease: 'out', push: 0.12 }];
  shot(6, (tag, lt, T) => { lk('hflash', F); night(T, { seed: 11 }); clockLast(T); statues(T);
    SET.familyHug(['dad', 'dan', 'leo', 'mom', 'mia'], F, PI - 0.55, lt, {}); SET.mittens('mia', 'pair');
    cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 3.2]] }); warm(F, 1.4); });
  // S15 (30.09-32.31) "Last year, a firework fell into the crowd." the shell falls, skids across the cobbles, BURSTS (whip-follow)
  // S16 (32.31-33.35) "Everyone ran." the crowd scattering out of the burst, smoke billowing; Daniel pulling Mia (foreground)
  // S17 (33.35-34.92) "Mia's hand slipped out of mine." the hands insert: her pink mitten slides out of his hand (she keeps both mittens)
  const D7 = v3(-3.4, 0, 6.2), M7 = v3(-4.4, 0, 6.5), RY7 = faceTo(D7, v3(-12, 0, 12));
  SUB[7] = [{ tag: 'skid', P: [0.2, 1.4, 5.2], L: [5.5, 0.6, -3.2], L1: [3.2, 0.8, -0.4], drift: D0, ease: 'inOut' },
    { at: 'everyone', tag: 'scatter', P: [-6.4, 1.7, 12.6], L: [1.0, 1.7, 1.5], drift: D0, ease: 'out', push: 0.15 },
    { at: "mia's", tag: 'hands', P: A(D7.clone().lerp(M7, 0.5).add(v3(0.6, 1.3, 2.6))), L: A(D7.clone().lerp(M7, 0.5).add(v3(0, 0.95, 0))), drift: DD, ease: 'out', beats: [B.push('slipped', 0.8, 0.6)] }];
  shot(7, (tag, lt, T) => { lk('hflash', D7); night(T, { seed: 11 }); clockLast(T); statues(T);
    const TB = W(7, 'everyone') - 0.25;
    SET.skid(T, { T0: FW_T, T1: TB }); SET.smoke(T, { T0: TB, at: SMK, r: 8 }); SET.flash(0.5 * pulse(T, TB, 0.02, 0.3));
    const k = sm(W(7, 'hand'), W(7, 'mine'), T);
    S('dan', D7, RY7, { t: lt, face: 'scared', calm: true, walk: tag === 'hands' ? 0 : lt * 9, run: tag !== 'hands' });
    S('mia', M7, RY7 + 0.3, { t: lt + 1, face: 'terror', calm: true, walk: tag === 'hands' ? 0 : lt * 11, run: tag !== 'hands' });
    SET.mittens('mia', 'pair');
    const mid = D7.clone().lerp(M7, 0.5).setY(0.82), dir = M7.clone().sub(D7).setY(0).normalize();
    SET.reach2('dan', 'ArmL', mid.clone().addScaledVector(dir, -0.28 * k).add(v3(0, 0.05 * k, 0)));
    SET.reach2('mia', 'ArmR', mid.clone().addScaledVector(dir, 0.38 * k).add(v3(0, -0.06 * k, 0)));
    cam(); crowd(T, T < TB ? 'look' : 'scatter', { at: v3(0, 30, -48), from: SMK, clear: [[D7.x, D7.z, 2.2]] }); warm(D7, 1.4); });
  // S18 (34.92-37.43) "I screamed her name. The clock was already chiming." Daniel screaming into the smoke, low 3/4 up at him, the
  //   clock tower behind; crane up to the face on "clock"; the bell swings on "chiming"
  const D8 = v3(-3.6, 0, 6.6), RY8 = faceTo(D8, v3(-2.6, 0, 12));
  SUB[8] = [{ tag: 'scream', P: A(D8.clone().add(v3(0.9, 0.95, 2.7))), L: A(D8.clone().add(v3(0.2, 2.3, -3.0))), drift: D0, ease: 'out', beats: [B.crane('clock', 7, { dur: 0.8 })] }];
  shot(8, (tag, lt, T) => { lk('hflash', D8); night(T, { seed: 11 }); clockLast(T); statues(T); SET.bellAt(T, BELL_LY);
    SET.smoke(T, { T0: W(7, 'everyone') - 0.25, at: SMK, r: 8 });
    SET.scream('dan', D8, RY8, lt, { at: D8.clone().add(v3(2.5, 1.6, -2)) });
    cam(); crowd(T, 'scatter', { from: SMK, clear: [[D8.x, D8.z, 2.0]] }); warm(D8, 1.6, v3(0.8, 1.6, 2.0)); });
  // S19 (37.43-40.22) "Then Mia came flying out of the smoke, into Dad's arms." side-on at the catch point: Mia shoots out of the
  //   smoke (a mitten first), into Dad's arms on "into" (her right hand already bare: the right mitten stayed in Leo's fist)
  // S20 (40.22-42.18) "I grabbed Mom. We made it." Daniel grabbing Mom in the smoke, his face over her shoulder
  const DRY9 = LRY + PI;                                      // Dad faces back toward Leo's spot (SSE)
  const M9 = v3(-4.4, 0, 6.0), MRY9 = faceTo(M9, v3(-3.0, 0, 3.0));
  SUB[9] = [{ tag: 'fly', P: A(rel(DADC, DRY9, 1.7, 3.3, 1.5)), L: A(rel(DADC, DRY9, 0, 1.0, 1.45)), drift: D0, ease: 'out' },
    { at: 'i', tag: 'mom', P: A(orb(M9, MRY9, 0.5, 3.4, 1.9)), L: A(rel(M9, MRY9, 0, 0.4, 1.5)), drift: DD, ease: 'out', beats: [B.push('grabbed', 0.8, 0.6)] }];
  shot(9, (tag, lt, T) => { lk('hflash', tag === 'fly' ? DADC : M9); night(T, { seed: 11 }); clockLast(T); statues(T); SET.bellAt(T, BELL_LY);
    SET.smoke(T, { T0: W(7, 'everyone') - 0.25, at: SMK, r: 8, haze: tag === 'mom' ? 0.25 : 0 });
    if (tag === 'fly') { const k = sm(W(9, 'mia') - 0.1, W(9, 'into'), T);
      if (k < 1) { fly('mia', rel(LEO, LRY, 0, 0.9), rel(DADC, LRY, 0, -0.8), k, LRY); S('dad', DADC, DRY9, { t: lt, face: 'shock', calm: true, reach: 0.9 }); }
      else SET.hug16('dad', 'mia', DADC, DRY9, lt, { lift: true, bf: 'cry_smile', sf: 'tears' });
      SET.mittens('mia', 'left'); }
    else { SET.hug16('mom', 'dan', M9, MRY9, lt, { bf: 'tears', sf: 'scared' }); }
    cam(); crowd(T, 'scatter', { from: SMK, clear: [[DADC.x, DADC.z, 2.0], [M9.x, M9.z, 2.0], [LEO.x, LEO.z, 2.5]] }); warm(tag === 'fly' ? DADC : M9, 1.6); });
  // S21 (42.18-44.52) "But when the smoke cleared, there was a new statue." the smoke drifts off a SHAPE: Leo, iced, arm out toward the
  //   tower and the fireworks (no fist close, no pink readable); a slow push
  SUB[10] = [{ tag: 'clear', P: A(orb(LEO, LRY, -0.95, 5.0, 1.7)), L: A(at(LEO, 1.7)), drift: DF, ease: 'inOut', push: 0.25 }];
  shot(10, (tag, lt, T) => { lk('hflash', LEO); night(T, { seed: 11 }); clockLast(T); statues(T, { leo: true, snow: 0 }); SET.bellAt(T, BELL_LY);
    SET.smoke(T, { T0: W(7, 'everyone') - 0.25, Tclear: W(10, 'but') - 0.8, at: SMK, r: 8 });
    cam(); crowd(T, 'look', { at: v3(0, 30, -48), clear: [[LEO.x, LEO.z, 3.0]] }); warm(LEO, 1.3, v3(-1.5, 2.0, 2.5)); });
  // S22 (44.52-46.02) "Leo. Alone." his iced face, 3/4 front (the ice engraving reads as Leo)
  // S23 (46.02-48.14) "One arm out, pointing at the fireworks." low behind his right shoulder ALONG the arm: the arm + the bursts over
  //   the tower in ONE frame (bursts keyed on "pointing" / "fireworks")
  // S24 (48.14-50.65) "His other hand, squeezing something pink." the fist close: the small pink blob (could be candy). CRASH 5 "pink"
  // S25 (50.65-52.53) "Leo always had candy." Daniel (last year) shrugging at the statue, palms up
  const FIST = rel(LEO, LRY, -0.6, 0.13, 0.9);
  const D11 = rel(LEO, LRY, -2.0, 2.6), RY11 = faceTo(D11, orb(LEO, LRY, -0.2, 6.5, 0));
  SUB[11] = [{ tag: 'face', P: A(orb(LEO, LRY, 0.4, 2.3, 1.85)), L: A(at(LEO, 1.62)), drift: DD, ease: 'out', push: 0.15 },
    { at: 'one', tag: 'arm', P: A(rel(LEO, LRY, 0.55, -1.5, 1.35)), L: A(rel(LEO, LRY, 0.6, 6.0, 4.5)), L1: A(rel(LEO, LRY, 0.6, 10, 6.5)), drift: D0, ease: 'inOut' },
    { at: 'his', tag: 'fist', P: A(FIST.clone().add(rel(v3(), LRY, -1.3, 0.9, 0.15))), L: A(FIST.clone()), drift: DD, ease: 'out', beats: [B.crashIn('pink', 0.45, { lead: -0.06 })] },
    { at: 'leo#1', tag: 'shrug', P: A(orb(D11, RY11, 0.25, 2.4, 1.75)), L: A(at(D11, 1.45).lerp(at(LEO, 1.5), 0.25)), drift: DD, ease: 'out' }];
  shot(11, (tag, lt, T) => { lk('hflash', tag === 'shrug' ? D11 : LEO); night(T, { seed: 11 }); SET.clock(12, 1); statues(T, { leo: true, snow: 0 });
    if (tag === 'arm') SET.fw([{ t0: W(11, 'pointing') - 0.1, p: A(rel(LEO, LRY, 1, 44, 30)), col: 0xff4878, col2: 0xffc0d0, kind: 'peony', r: 14 },
      { t0: W(11, 'fireworks') - 0.1, p: A(rel(LEO, LRY, -6, 48, 26)), col: 0x50c8ff, kind: 'ring', r: 11 }], T);
    if (tag === 'shrug') SET.shrug('dan', D11, RY11, lt, sm(W(11, 'leo#1'), W(11, 'candy'), T), { face: 'sad' });
    cam(); crowd(T, 'look', { at: v3(0, 30, -48), clear: [[LEO.x, LEO.z, 3.2], [D11.x, D11.z, 1.6]] }); warm(tag === 'shrug' ? D11 : LEO, 1.4); });
  // S26 (52.53-54.47) "I thought he let go of us to watch the fireworks." over the statue's shoulder: Daniel turning his back, walking off
  // S27 (54.47-56.55) "I was so mad, I never visited him." DAYS PASS (hday): Daniel crossing the square past the statue, head turned away
  const A12 = rel(LEO, LRY, -0.9, 2.2), B12 = rel(LEO, LRY, -1.8, 9.0);
  const A12b = rel(LEO, LRY, -6.0, 6.5), B12b = rel(LEO, LRY, 3.0, 7.5);
  SUB[12] = [{ tag: 'turn', P: A(rel(LEO, LRY, -0.75, -1.25, 2.2)), L: A(at(A12.clone().lerp(B12, 0.35), 1.3)), drift: DD, ease: 'out' },
    { at: 'i#1', tag: 'never', P: A(rel(LEO, LRY, -0.5, 11.5, 1.7)), L: A(at(rel(LEO, LRY, -1.5, 6.5), 1.4)), drift: DF, ease: 'inOut', pan: -6 }];
  shot(12, (tag, lt, T) => {
    if (tag === 'turn') { lk('hflash', LEO); night(T, { seed: 11 }); SET.clock(12, 2); statues(T, { leo: true, snow: 0 });
      SET.walkAway('dan', A12, B12, sm(W(12, 'i') - 0.2, W(12, 'i#1') + 0.3, T) * 0.6, lt, {}); cam(); crowd(T, 'hug', { clear: [[A12.x, A12.z, 2], [LEO.x, LEO.z, 2.6]] }); warm(LEO, 1.2); }
    else { lk('hday', LEO); SET.clock(10, 25); statues(T, { leo: true, snow: 0.5 });
      const ch = E.walk('dan', A12b, B12b, clamp((T - W(12, 'i#1')) / 2.6), lt, { speed: 9, face: 'angry', amp: 0.6 }); ch.P.Head.rotation.y += 0.9;
      E.walk('v3', v3(-14, 0, 14), v3(4, 0, 16), clamp(lt / 6), lt + 2, { speed: 8, face: 'happy' });
      E.walk('v12', v3(14, 0, -14), v3(-2, 0, -18), clamp(lt / 6), lt, { speed: 8, face: 'normal' });
      S('v29', rel(LEO, LRY, 4.2, 6.5), 0.4, { t: lt, face: 'happy', calm: true }); S('v7', rel(LEO, LRY, 5.0, 6.0), 0.9 + PI, { t: lt + 1, face: 'happy', calm: true });
      cam(); warm(LEO, 0.8); } });

  // ================================================================ ACT 2 (lines 13-23): the day, Mia's confession, the reveal, the run
  // S28 (56.55-58.12) "But Mia hugs his leg every day." DAY: from behind Daniel far across the square, Mia kneeling at the statue's leg
  // S29 (58.12-60.27) '"So he's not lonely," she says.' Mia close at the leg (left mitten to the lens)
  const D13 = rel(LEO, LRY, -2.6, 9.5), RY13 = faceTo(D13, LEO);
  SUB[13] = [{ tag: 'far', P: A(rel(D13, RY13, 0.9, -1.6, 1.75)), L: A(at(D13, 1.4).lerp(at(LEO, 1.0), 0.7)), drift: DD, ease: 'out', push: 0.1 },
    { at: 'so', tag: 'leg', P: A(rel(LEO, LRY, 1.3, 2.2, 1.0)), L: A(rel(LEO, LRY, 0.35, 0.4, 0.75)), drift: DD, ease: 'out', push: 0.12 }];
  shot(13, (tag, lt, T) => { lk('hday', LEO); SET.clock(10, 40); statues(T, { leo: true, snow: 0.5 });
    SET.legHug('mia', 'leo', lt, {}); SET.mittens('mia', 'left');
    if (tag === 'far') S('dan', D13, RY13, { t: lt, face: 'sad', calm: true, headX: 0.15 });
    E.walk('v3', v3(-16, 0, 10), v3(6, 0, 14), clamp(lt / 7), lt, { speed: 8, face: 'happy' });
    S('v29', rel(LEO, LRY, 5.5, 5.0), 0.4, { t: lt, face: 'happy', calm: true }); S('v7', rel(LEO, LRY, 6.2, 4.5), 0.9 + PI, { t: lt + 1, face: 'happy', calm: true });
    cam(); warm(LEO, 0.8); });
  // S30 (60.27-62.26) "This year, right before midnight," the clock face at 11:58 (the hands start moving), the bell, a slow push
  // S31 (62.26-63.55) "Mia started crying." Mia close, her chin wobbling, breath fog (left mitten in frame)
  SUB[14] = [{ tag: 'clock', P: [1.6, 13.6, -12.6], L: [0, 18.4, -24], drift: DD, ease: 'out', push: 0.18 },
    { at: 'mia', tag: 'cry', P: A(rel(F, PI - 0.3, -0.35, 1.45, 1.15)), L: A(rel(F, PI - 0.3, 0, 0, 0.98)), drift: DD, ease: 'out' }];
  shot(14, (tag, lt, T) => { lk('hnight', tag === 'clock' ? v3(0, 16, -24) : F); night(T); clockThis(T); statues(T, { leo: true });
    SET.cry('mia', F, PI - 0.3, lt, { face: 'wobble', hands: 0 }); SET.mittens('mia', 'left'); SET.breath('mia', T, { k: 1 });
    S('dan', rel(F, PI - 0.3, 1.7, -0.7), PI - 0.3 - 0.9, { t: lt, face: 'worried', calm: true });
    cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 2.6]] }); warm(F, 1.5); });
  // S32 (63.55-65.09) '"It's my fault Leo is ice.' this year: Mia to Daniel, over his shoulder, tears
  // S33 (65.09-67.02) 'Last year, I got lost.' MIA'S MEMORY (hmia): Mia alone in the smoke at her eye height, crying (both mittens)
  // S34 (67.02-67.93) 'Leo found me."' Leo coming through the smoke to her, reaching for her hand
  const D15 = rel(F, PI - 0.3, 0.95, -0.5), RYD15 = faceTo(D15, F);
  const M15 = rel(LEO, LRY, 0.4, -4.6), RYM15 = faceTo(M15, rel(LEO, LRY, 3.6, -5.6));
  SUB[15] = [{ tag: 'fault', P: A(rel(D15, RYD15, 2.2, -0.2, 1.5)), L: A(at(F, 1.0)), drift: DD, ease: 'out', push: 0.12 },
    { at: 'last', tag: 'lost', P: A(orb(M15, RYM15, 0.25, 2.2, 1.1)), L: A(at(M15, 0.95)), drift: DD, ease: 'out', push: 0.15 },
    { at: 'leo#1', tag: 'found', P: A(rel(M15, RYM15, -0.9, -1.3, 1.3)), L: A(at(orb(M15, RYM15, 0.1, 2.3, 0), 1.45)), drift: D0, ease: 'out' }];
  shot(15, (tag, lt, T) => {
    if (tag === 'fault') { lk('hnight', F); night(T); clockThis(T); statues(T, { leo: true });
      SET.cry('mia', F, PI - 0.3, lt, { face: 'tears', hands: 0 }); SET.mittens('mia', 'left'); SET.breath('mia', T, { k: 0.9 });
      S('dan', D15, RYD15, { t: lt, face: 'worried', calm: true, headX: 0.2 }); cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 2.6]] }); warm(F, 1.5); return; }
    lk('hmia', M15); night(T, { seed: 11 }); SET.clock(11, 59.8); statues(T); SET.smoke(T, { T0: T - 3, at: SMK, r: 8, haze: 0.45 });
    SET.cry('mia', M15, RYM15, lt, { face: 'wail', hands: tag === 'lost' ? 0.8 : 0.2 }); SET.mittens('mia', 'pair');
    if (tag === 'found') { const lp = orb(M15, RYM15, 0.1, 2.3 - 0.9 * sm(W(15, 'leo#1'), W(15, 'me') + 0.3, T), 0);
      S('leo', lp, faceTo(lp, M15), { t: lt, face: 'worried', calm: true, reach: 0.7 }); }
    cam(); crowd(T, 'scatter', { from: SMK, clear: [[M15.x, M15.z, 2.6]] }); warm(M15, 1.3); });
  // S35 (67.93-69.42) '"He dragged me to Dad and pushed me.' side-on: Leo running her to Dad by the hand, then THE SHOVE on "pushed"
  //   (his right arm thrusts out to THE angle; his left hand still closing on her mitten); Dad catching at the catch point
  // S36 (69.42-70.74) 'Then the crowd swallowed him.' her view from Dad's arms: the running crowd closing over Leo, frozen in the push
  // S37 (70.74-72.52) 'I was too scared to tell."' this year: Mia crying hard (hands to her eyes)
  const DA16 = rel(LEO, LRY, 0.2, -4.0), SMK2 = rel(LEO, LRY, -4.5, 0.5);   // the bank on Leo's LEFT (away from the right-side lenses)
  SUB[16] = [{ tag: 'drag', P: A(rel(LEO, LRY, 3.4, 0.8, 1.35)), L: A(rel(LEO, LRY, 0, 0.6, 1.1)), drift: D0, ease: 'out', beats: [B.push('pushed', 0.85, 0.5, { lead: -0.05 })] },
    { at: 'then', tag: 'swallow', P: A(rel(LEO, LRY, -2.8, 6.5, 1.9)), L: A(at(LEO, 1.3)), drift: D0, ease: 'out', push: 0.12 },
    { at: 'i', tag: 'scared', P: A(rel(F, PI - 0.3, -0.4, 1.45, 1.2)), L: A(rel(F, PI - 0.3, 0, 0, 1.0)), drift: DD, ease: 'out' }];
  shot(16, (tag, lt, T) => {
    if (tag === 'scared') { lk('hnight', F); night(T); clockThis(T); statues(T, { leo: true });
      SET.cry('mia', F, PI - 0.3, lt, { face: 'wail', hands: 1 }); SET.mittens('mia', 'left'); cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 2.6]] }); warm(F, 1.5); return; }
    lk('hmia', LEO); night(T, { seed: 11 }); SET.clock(11, 59.9); statues(T); SET.smoke(T, { T0: T - 4, at: rel(LEO, LRY, -7, -2), r: 6, k: 0.4 });
    const T0p = W(16, 'and'), k = sm(T0p - 0.25, W(16, 'me#1') + 0.6, T);
    if (T < T0p - 0.25) { SET.dragBy('leo', 'mia', DA16, LEO, sm(W(16, 'he') - 0.4, T0p - 0.25, T), lt, {}); SET.mittens('mia', 'pair'); }
    else { SET.push16('leo', 'mia', LEO, LRY, 0.25 + 0.75 * k, lt, { to: rel(DADC, LRY, 0, -0.8) }); SET.mittens('mia', k > 0.55 ? 'left' : 'pair'); if (k > 0.55) SET.fistMitten('leo', 'blob', 'ArmL'); }
    if (tag === 'swallow') SET.frost('leo', 0.25);
    S('dad', DADC, LRY + PI, { t: lt, face: 'shock', calm: true, reach: 0.9 });
    cam(); crowd(T, 'scatter', { from: SMK, clear: [[LEO.x, LEO.z, tag === 'swallow' ? 1.2 : 2.6], [DADC.x, DADC.z, 1.8]] }); warm(LEO, 1.4); });
  // S38 (72.52-73.68) "Leo wasn't pointing." Mia's memory: Leo in the follow-through of the shove (THE pose, not iced), Mia flying
  //   off toward Dad; the lens L_REV
  // S39 (73.68-74.88) "He was pushing." MATCH CUT on "He": the statue in the SAME pose, SAME lens. CRASH 6 "pushing"
  const LREV_P = orb(LEO, LRY, 1.15, 3.6, 1.7), LREV_L = rel(LEO, LRY, 0.15, 0.2, 1.55);
  SUB[17] = [{ tag: 'push', P: A(LREV_P), L: A(LREV_L), drift: 0.05, ease: 'out' },
    { at: 'he', tag: 'statue', P: A(LREV_P), L: A(LREV_L), drift: 0.05, ease: 'out', beats: [B.crashIn('pushing', 0.7, { lead: -0.05 })] }];
  shot(17, (tag, lt, T) => {
    if (tag === 'push') { lk('hmia', LEO); night(T, { seed: 11 }); SET.clock(11, 59.9); statues(T); SET.smoke(T, { T0: T - 4, at: rel(LEO, LRY, -7, -2), r: 6, k: 0.3 });
      SET.statue16('leo', LEO, LRY, { ice: 0, mitten: 'blob', face: 'determined' });
      fly('mia', rel(LEO, LRY, 0, 1.6), rel(DADC, LRY, 0, -0.8), 0.6, LRY); SET.mittens('mia', 'left');
      S('dad', DADC, LRY + PI, { t: lt, face: 'shock', calm: true, reach: 0.9 }); cam(); crowd(T, 'scatter', { from: SMK, clear: [[LEO.x, LEO.z, 2.4], [DADC.x, DADC.z, 1.8]] }); warm(LEO, 1.4); return; }
    lk('hnight', LEO); night(T); clockThis(T); statues(T, { leo: true }); cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 2.4]] }); warm(LEO, 1.4); });
  // S40 (74.88-77.18) "And the pink thing in his fist? Not candy." the fist close (blob still): CRASH 7 "pink"
  // S41 (77.18-78.08) "Mia's mitten." a closer, lower angle: the WHOLE mitten (thumb, cuff, pom-pom) for the first time. CRASH 8 "mitten"
  // S42 (78.08-79.80) "It came off in his hand." Mia's memory insert: his left hand closing on her mitten as she flies away
  SUB[18] = [{ tag: 'fist', P: A(FIST.clone().add(rel(v3(), LRY, -1.9, 1.2, 0.1))), L: A(FIST.clone().add(v3(0, -0.05, 0))), drift: DD, ease: 'out', beats: [B.crashIn('pink', 0.65, { lead: -0.06 })] },
    { at: "mia's", tag: 'mitten', P: A(FIST.clone().add(rel(v3(), LRY, -0.95, 0.95, 0.05))), L: A(FIST.clone().add(v3(0, 0.0, 0))), drift: DD, ease: 'out', beats: [B.crashIn('mitten', 0.35, { lead: -0.05 })] },
    { at: 'it', tag: 'came', P: A(rel(LEO, LRY, -1.6, 2.3, 1.0)), L: A(rel(LEO, LRY, -0.5, 1.0, 0.95)), drift: D0, ease: 'out' }];
  shot(18, (tag, lt, T) => {
    if (tag !== 'came') { lk('hnight', FIST); night(T); clockThis(T); statues(T, { leo: true, fist: tag === 'fist' ? 'blob' : 'mitten' }); cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 2.4]] }); warm(FIST, 1.2, v3(-0.8, 0.8, 1.2)); return; }
    lk('hmia', LEO); night(T, { seed: 11 }); SET.clock(11, 59.9); statues(T); SET.smoke(T, { T0: T - 4, at: rel(LEO, LRY, 4.5, -1.0), r: 7, k: 0.8 });
    const k = 0.42 + 0.35 * sm(W(18, 'it'), W(18, 'hand'), T);
    SET.push16('leo', 'mia', LEO, LRY, k, lt, { to: rel(DADC, LRY, 0, -0.8) });
    const off = T > W(18, 'off'); SET.mittens('mia', off ? 'left' : 'pair'); if (off) SET.fistMitten('leo', 'mitten', 'ArmL');
    cam(); crowd(T, 'scatter', { from: SMK, clear: [[LEO.x, LEO.z, 2.4]] }); warm(LEO, 1.4); });
  // S43 (79.80-80.95) "He didn't save himself." this year: Mia facing the lens holds up her BARE right hand (the first time it shows), Daniel looking down at it
  // S44 (80.95-82.44) "He saved my sister." Daniel close, looking across the square at the statue, determined
  const D19 = F.clone().add(v3(-0.5, 0, 0.2)), M19 = F.clone().add(v3(0.55, 0, 0)), RYD19 = faceTo(D19, LEO);
  const BARE_P = M19.clone().lerp(D19, 0.4).add(v3(0, 1.45, 2.3));
  SUB[19] = [{ tag: 'bare', P: A(BARE_P), L: A(at(M19.clone().lerp(D19, 0.35), 1.05)), drift: DD, ease: 'out', push: 0.12 },
    { at: 'he#1', tag: 'saved', P: A(orb(D19, RYD19, -0.75, 1.75, 1.8)), L: A(at(D19, 1.55)), drift: DD, ease: 'out', push: 0.15 }];
  shot(19, (tag, lt, T) => { lk('hnight', F); night(T); clockThis(T); statues(T, { leo: true });
    S('mia', M19, faceTo(M19, BARE_P) + 0.35, { t: lt, face: 'sad', calm: true, nostance: true, headX: 0.35 }); SET.aim('mia', 'ArmR', 1.15, 0, -0.15); SET.aim('mia', 'ArmL', 0.1, 0, -0.06); SET.mittens('mia', 'left');
    if (tag === 'bare') S('dan', D19, faceTo(D19, M19) - 0.5, { t: lt, face: 'sad', calm: true, headX: 0.4 }); else S('dan', D19, RYD19, { t: lt, face: 'determined', calm: true });
    cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 2.6]] }); warm(F, 1.5); });
  // S45 (82.44-84.24) "Then the clock chimed. BONG." the clock at 12:00 + the bell swinging; crash-in on BONG (no shake: THE ONE SHAKE is L27)
  // S46 (84.24-84.95) "One." the square: everyone grabbing partners; BIG "1"
  SUB[20] = [{ tag: 'bong', P: [2.0, 16.0, -14.0], L: [0, 20.4, -25], drift: DD, ease: 'out', beats: [B.crashIn('bong', 0.3, { lead: -0.05 })] },
    { at: 'one', tag: 'one', P: [-2.6, 2.6, 15.5], L: [2.5, 3.0, -12], drift: D0, ease: 'out', push: 0.15 }];
  shot(20, (tag, lt, T) => { lk('hnight', tag === 'bong' ? v3(0, 18, -24) : v3(0, 0, 0)); night(T); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS); SET.chimes(T, CHN);
    S('dan', F, FRY, { t: lt, face: 'determined', calm: true }); S('mia', rel(F, FRY, 0.9, 0.4), FRY - 0.2, { t: lt, face: 'sad', calm: true }); SET.mittens('mia', 'left');
    S('dad', rel(F, LRY, 0.4, 3.0), LRY + PI, { t: lt, face: 'worried', calm: true }); S('mom', rel(F, LRY, -0.9, 2.8), LRY + PI, { t: lt, face: 'worried', calm: true });
    cam(); crowd(T, 'pair', { k: 0.4 + 0.6 * sm(W(20, 'one') - 0.1, W(20, 'one') + 0.6, T), clear: [[F.x, F.z, 4.0]] }); warm(F, 1.2); });
  // S47 (84.92-87.21) "I pushed Mia to Dad, just like Leo did." the mirror of S35: Daniel shoves Mia to Dad, the SAME arm angle
  // S48 (87.21-89.48) "And I ran. Two. Three." Daniel sprinting off toward the statue, tracked from in front-left; "2" "3"
  const DADT = rel(F, LRY, 0, 3.9);
  SUB[21] = [{ tag: 'push', P: A(rel(F, LRY, -3.4, 2.4, 1.5)), L: A(rel(F, LRY, 0, 2.0, 1.2)), drift: D0, ease: 'out', beats: [B.push('dad', 0.85, 0.5, { lead: -0.05 })] },
    { at: 'and', tag: 'run', P: A(runP(W(21, 'and'), [1.6, 1.6, 3.4])), P1: A(runP(W(22, 'through'), [1.6, 1.6, 3.4])), L: A(runP(W(21, 'and'), [0, 1.3, 0])), L1: A(runP(W(22, 'through'), [0, 1.3, 0])), drift: D0, ease: 'lin' }];
  shot(21, (tag, lt, T) => { lk('hnight', F); night(T); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS); SET.chimes(T, CHN);
    if (tag === 'push') { SET.push16('dan', 'mia', F, LRY, sm(W(21, 'i'), W(21, 'dad') + 0.3, T), lt, { to: rel(DADT, LRY, 0, -0.7), leftHold: false }); SET.mittens('mia', 'left');
      S('dad', DADT, LRY + PI, { t: lt, face: 'shock', calm: true, reach: 0.9 }); }
    else { SET.weave('dan', PATH, runU(T), lt, {}); SET.hug16('dad', 'mia', DADT, LRY + PI, lt, { lift: true, bf: 'worried', sf: 'tears' }); SET.mittens('mia', 'left'); }
    cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 2.5], [DADT.x, DADT.z, 1.8]], path: [[F.x, F.z, LEO.x, LEO.z, 1.2]] }); warm(tag === 'push' ? F : CH.dan.g.position, 1.5); });
  // S49 (89.48-91.17) "Through the crowd. Four. Five." low and IN FRONT of him running at the lens, the hugging crowd whipping past
  // S50 (91.17-92.78) "Six." over his shoulder: the statue ahead getting bigger
  SUB[22] = [{ tag: 'weave', P: A(runP(W(22, 'through'), [0.4, 0.95, 3.3])), P1: A(runP(W(22, 'five'), [0.4, 0.95, 3.3])), L: A(runP(W(22, 'through'), [0, 1.45, 0])), L1: A(runP(W(22, 'five'), [0, 1.45, 0])), drift: D0, ease: 'lin' },
    { at: 'five', tag: 'ahead', P: A(runP(W(22, 'five'), [0.9, 1.85, -2.6])), P1: A(runP(W(23, 'i') - 0.4, [0.9, 1.85, -2.6])), L: A(at(LEO, 1.5)), drift: D0, ease: 'lin' }];
  shot(22, (tag, lt, T) => { lk('hnight', CH.dan.g.position); night(T); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS); SET.chimes(T, CHN);
    SET.weave('dan', PATH, runU(T), lt, {}); SET.breath('dan', T, { k: 0.8 });
    cam(); crowd(T, 'hug', { path: [[F.x, F.z, LEO.x, LEO.z, 1.2]] }); warm(CH.dan.g.position, 1.5); });
  // S51 (92.75-93.76) "I hugged Leo." Daniel throwing his arms round ice Leo, 3/4 front of both faces. CRASH 9 "hugged"
  // S52 (93.76-95.68) "Cold as a freezer. Seven." Daniel close, cheek on the ice, breath fog; "7"
  SUB[23] = [{ tag: 'hug', P: A(rel(LEO, LRY, -0.4, 3.2, 2.1)), L: A(rel(LEO, LRY, -0.7, 0, 1.55)), drift: DD, ease: 'out', beats: [B.crashIn('hugged', 0.75, { lead: -0.05 })] },
    { at: 'cold', tag: 'cold', P: A(rel(LEO, LRY, -0.5, 2.4, 2.0)), L: A(rel(LEO, LRY, -0.8, 0, 1.65)), drift: DD, ease: 'out', push: 0.12 }];
  shot(23, (tag, lt, T) => { lk('hnight', LEO); night(T); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS); SET.chimes(T, CHN);
    SET.chainHug(null, lt, {}); SET.breath('dan', T, { k: 1.2 }); SET.frost('dan', 0.05 * sm(W(23, 'seven') - 0.1, W(23, 'seven') + 0.3, T));
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 4.0]] }); warm(LEO, 1.4, v3(-1.2, 1.6, 1.4)); });

  // ================================================================ ACT 3 (lines 24-35): the freeze, the chain, the crack, next year
  // S53 (95.68-97.71) "Frost crawled up my legs. Eight." tilt from his shoes up (frost 0.08 -> 0.35); "8"
  SUB[24] = [{ tag: 'legs', P: A(rel(LEO, LRY, -0.7, 2.2, 0.5)), L: A(rel(LEO, LRY, -0.85, 0, 0.45)), L1: A(rel(LEO, LRY, -0.85, 0, 1.4)), drift: DD, ease: 'inOut' }];
  shot(24, (tag, lt, T) => { lk('hnight', LEO); night(T); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS); SET.chimes(T, CHN);
    SET.chainHug(null, lt, {}); SET.frost('dan', 0.08 + 0.27 * sm(W(24, 'frost'), W(24, 'eight') + 0.2, T)); SET.breath('dan', T, { k: 1 });
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 4.0]] }); warm(LEO, 1.4, v3(-1.2, 1.2, 1.4)); });
  // S54 (97.71-98.92) "Ice can't hug you back." side-on medium: Daniel hugging the statue, frost at his knees, the statue's arm away
  // S55 (98.92-101.72) "And nobody was hugging me. Nine. Ten." PULL OUT wide: a clear ring round them, everyone else in hugs; "9" "10"
  SUB[25] = [{ tag: 'back', P: A(rel(LEO, LRY, -0.6, 2.6, 1.8)), L: A(rel(LEO, LRY, -0.8, 0, 1.3)), drift: DD, ease: 'out' },
    { at: 'and', tag: 'alone', P: A(rel(LEO, LRY, -3.0, 4.5, 2.3)), L: A(rel(LEO, LRY, -0.8, 0, 1.2)), drift: DF, ease: 'out', beats: [B.pullOut('nobody', 2.4, 10, { dur: 1.1 })] }];
  shot(25, (tag, lt, T) => { lk('hnight', LEO); night(T); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS); SET.chimes(T, CHN);
    SET.chainHug(null, lt, {}); SET.frost('dan', 0.35 + 0.25 * sm(W(25, 'ice'), W(25, 'ten') + 0.2, T)); SET.breath('dan', T, { k: 1 });
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 6.0]] }); warm(LEO, 1.4, v3(-1.2, 1.6, 1.4)); });
  // S56 (101.72-104.14) "I was going to be the next statue. Eleven." Daniel close (face ~30 %), pale blue, frost at his chest; "11"
  SUB[26] = [{ tag: 'pale', P: A(rel(LEO, LRY, -0.5, 1.9, 1.85)), L: A(rel(LEO, LRY, -0.8, 0.05, 1.65)), drift: DD, ease: 'out', push: 0.15 }];
  shot(26, (tag, lt, T) => { lk('hnight', LEO); night(T); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS); SET.chimes(T, CHN);
    SET.chainHug(null, lt, { faces: { dan: 'scared' } }); SET.frost('dan', 0.6 + 0.25 * sm(W(26, 'i'), W(26, 'eleven') + 0.2, T)); SET.breath('dan', T, { k: 0.7 });
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 6.0]] }); warm(LEO, 1.4, v3(-1.2, 1.6, 1.4)); });
  // S57 (104.14-105.57) "Then Mia slammed into my back." Mia running in from behind, SLAMS into his back. CRASH 10 "slammed" + the shake
  // S58 (105.57-107.87) "So hard, my glasses flew off." closer on his face: the glasses pop off on "glasses" and arc out
  SUB[27] = [{ tag: 'slam', P: A(rel(LEO, LRY, -0.2, 3.4, 1.9)), L: A(rel(LEO, LRY, -1.2, 0, 1.3)), drift: D0, ease: 'out', shakeAt: 'slammed', beats: [B.crashIn('slammed', 0.7, { lead: -0.05 })] },
    { at: 'so', tag: 'glasses', P: A(rel(LEO, LRY, -0.4, 2.2, 1.95)), L: A(rel(LEO, LRY, -0.9, 0.1, 1.7)), drift: DD, ease: 'out', beats: [B.crashIn('glasses', 0.6, { lead: -0.05 })] }];
  shot(27, (tag, lt, T) => { lk('hnight', LEO); night(T); clockThis(T); statues(T, { leo: true }); SET.chimes(T, CHN);
    const ts = W(27, 'slammed'); SET.chainHug(null, lt, { mia: sm(ts - 0.9, ts, T), slam: T - ts }); SET.mittens('mia', 'left');
    SET.frost('dan', 0.85); SET.glassesFly('dan', T - W(27, 'glasses'), {});
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 5.0]] }); warm(LEO, 1.4, v3(-1.2, 1.6, 1.4)); });
  // S59 (107.87-109.53) "Mom and Dad wrapped around us." Mom + Dad coming round and wrapping the kids (front lens, every face)
  // S60 (109.53-110.25) "BONG." the bell close at 12:00, swinging (crash-in, no shake)
  // S61 (110.25-111.18) "Twelve." HIGH over the whole chain from the front, the first big bursts; BIG "12"
  SUB[28] = [{ tag: 'wrap', P: A(rel(LEO, LRY, 0.2, 3.4, 2.5)), L: A(rel(LEO, LRY, -1.1, 0, 1.45)), drift: D0, ease: 'out' },
    { at: 'bong', tag: 'bong', P: [1.8, 21.4, -21.0], L: [0, 23.4, -27], drift: DD, ease: 'out', beats: [B.crashIn('bong', 0.25, { lead: -0.03 })] },
    { at: 'twelve', tag: 'twelve', P: A(rel(LEO, LRY, 0.2, 4.6, 2.6)), L: A(rel(LEO, LRY, -1.1, 0, 1.3)), drift: DF, ease: 'out', beats: [B.crane('twelve', 6, { dur: 0.8 })] }];
  shot(28, (tag, lt, T) => { lk('hnight', tag === 'bong' ? M.Bell : LEO); night(T, { every: tag === 'twelve' ? 0.35 : 0.85, seed: 5 }); clockThis(T); statues(T, { leo: true }); SET.bellAt(T, BELLS); SET.chimes(T, CHN);
    SET.chainHug(null, lt, { mia: 1, parents: sm(W(28, 'mom') - 0.2, W(28, 'around') + 0.2, T) }); SET.mittens('mia', 'left');
    SET.frost('dan', 0.85); SET.glassesFly('dan', T - W(27, 'glasses'), {});
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 4.5]] }); warm(LEO, 1.4, v3(-1.2, 1.6, 1.4)); });
  // S62 (111.18-113.09) "Mia hugged me. I hugged Leo." a slow lateral track along the chain Mia -> Daniel: the gold warmth lights her,
  //   then him (SET.warmth keyed on W(29,'mia'), W(29,'i'), W(29,'into'), W(29,'him'))
  // S63 (113.09-115.31) "Her warmth flowed right through me, into him." closer on Daniel -> Leo: the gold flows into the ice
  const WT = [W(29, 'mia'), W(29, 'i'), W(29, 'into'), W(29, 'him')];
  SUB[29] = [{ tag: 'warm', P: A(rel(LEO, LRY, 0.0, 3.5, 2.4)), P1: A(rel(LEO, LRY, 0.4, 3.1, 2.3)), L: A(rel(LEO, LRY, -1.3, 0, 1.4)), L1: A(rel(LEO, LRY, -0.7, 0, 1.5)), drift: DD, ease: 'inOut' },
    { at: 'her', tag: 'flow', P: A(rel(LEO, LRY, 0.5, 2.6, 2.1)), L: A(rel(LEO, LRY, -0.6, 0, 1.5)), drift: DD, ease: 'out', push: 0.15 }];
  shot(29, (tag, lt, T) => { lk('hnight', LEO); night(T, { every: 0.5, seed: 5 }); SET.clock(12, 0); statues(T, { leo: true });
    SET.chainHug(null, lt, { mia: 1, parents: 1 }); SET.mittens('mia', 'left'); SET.glassesFly('dan', T - W(27, 'glasses'), {});
    SET.frost('dan', 0.85 - 0.45 * sm(WT[1], WT[3], T)); SET.warmth(['mia', 'dan', 'leo'], WT, T);
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 4.5]] }); warm(LEO, 1.2, v3(-1.2, 1.6, 1.4)); });
  // S64 (115.31-116.74) "My frost fell off like snow." Daniel close: the frost falls off him like snow, the glow on him
  // S65 (116.74-118.28) "And then... CRACK!" crash-in on Leo's iced face: cracks spread (glowing gold), the shell BREAKS on "CRACK". CRASH 11
  SUB[30] = [{ tag: 'fall', P: A(rel(LEO, LRY, -1.0, 2.6, 1.85)), L: A(rel(LEO, LRY, -1.1, 0, 1.35)), drift: DD, ease: 'out', push: 0.1 },
    { at: 'and', tag: 'crack', P: A(orb(LEO, LRY, 0.25, 2.5, 1.9)), L: A(at(LEO, 1.72)), drift: DD, ease: 'out', beats: [B.crashIn('crack', 0.4, { lead: -0.08 })] }];
  shot(30, (tag, lt, T) => { lk('hnight', LEO); night(T, { every: 0.5, seed: 5 }); SET.clock(12, 0);
    const cb = W(30, 'crack'); statues(T, { leo: T < cb });
    if (T >= cb) { SET.statue16('leo', LEO, LRY, { ice: 0, mitten: 'mitten' }); SET.shatter('leo', T, cb); S('leo', LEO, LRY, { t: lt, face: 'shock', calm: true, nostance: true }); SET.leoPose16('leo'); SET.fistMitten('leo', 'mitten', 'ArmL'); }
    else SET.crack('leo', sm(W(30, 'and'), cb, T));
    SET.chainHug(null, lt, { mia: 1, parents: 1 }); SET.mittens('mia', 'left'); SET.glassesFly('dan', T - W(27, 'glasses'), {});
    SET.frostFall('dan', T, W(30, 'my'), W(30, 'then'), { from: 0.4 }); SET.warmth(['mia', 'dan', 'leo'], WT, T, { k: 1 - 0.5 * sm(cb, cb + 1.5, T) });
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 4.5]] }); warm(LEO, 1.3, v3(-1.0, 1.6, 1.6)); });
  // S66 (118.28-119.94) "Leo burst out like a chick from an egg." wide: the shards still flying / landing round the chain, Leo blinking
  // S67 (119.94-121.38) '"Did I miss midnight?"' Leo close, confused, the mitten still in his hand. CRASH 12 "midnight"
  SUB[31] = [{ tag: 'burst', P: A(orb(LEO, LRY, -0.35, 4.6, 1.9)), L: A(rel(LEO, LRY, -0.7, 0, 1.3)), drift: D0, ease: 'out' },
    { at: 'did', tag: 'miss', P: A(orb(LEO, LRY, 0.3, 3.2, 1.95)), L: A(at(LEO, 1.8)), drift: DD, ease: 'out', beats: [B.crashIn('midnight', 0.75, { lead: -0.06 })] }];
  shot(31, (tag, lt, T) => { lk('hnight', LEO); night(T, { every: 0.4, seed: 5 }); SET.clock(12, 0.5); statues(T);
    const cb = W(30, 'crack'); SET.statue16('leo', LEO, LRY, { ice: 0, mitten: 'mitten' }); SET.shatter('leo', T, cb);
    S('leo', LEO, LRY, { t: lt, face: tag === 'miss' ? 'huh' : 'shock', calm: true, nostance: true, headY: tag === 'miss' ? 0.15 : 0 }); SET.leoPose16('leo'); SET.aim('leo', 'ArmR', 2.02 - 0.9 * sm(W(31, 'leo'), W(31, 'did'), T), 0, 0.1); SET.fistMitten('leo', 'mitten', 'ArmL');
    SET.blinkAt('leo', T, { at: W(31, 'like') });
    SET.chainHug(null, lt, { mia: 1, parents: 1, faces: { dan: 'happy', mia: 'happy' } }); SET.mittens('mia', 'left'); SET.glassesFly('dan', T - W(27, 'glasses'), {});
    cam(); crowd(T, 'hug', { clear: [[LEO.x, LEO.z, 4.5]] }); warm(LEO, 1.3, v3(-1.0, 1.6, 1.6)); });
  // S68 (121.38-122.90) "Nobody had ever tried a chain." NEXT YEAR: a family chain round the phone statue (a man hugging it, a kid on
  //   his back, Mom on hers); the statue starts melting
  // S69 (122.90-124.57) "Now, every midnight," HIGH wide crane over the square: chains round every statue, fireworks
  // S70 (124.57-126.42) "families chain-hug the statues free." the sneeze lady melting free in her chain, stepping out laughing
  SUB[32] = [{ tag: 'chain', P: A(orb(PH, 0.5, -1.9, 4.0, 2.0)), L: A(at(PH, 1.4)), drift: D0, ease: 'out', push: 0.12 },
    { at: 'now', tag: 'wide', P: [-1.5, 9.5, 14.5], L: [-6.0, 0.5, -5.0], drift: DF, ease: 'out', beats: [B.crane('every', 5, { dur: 1.0 })] },
    { at: 'families', tag: 'free', P: A(orb(SN, 0.3, 1.75, 4.5, 2.0)), L: A(at(SN, 1.4)), drift: D0, ease: 'out', push: 0.12 }];
  shot(32, (tag, lt, T) => { lk('hnight', tag === 'free' ? SN : PH); night(T, { every: 0.45, seed: 9 }); SET.clock(12, 0.5);
    statues(T, { old: true });
    SET.melt('s_phone', sm(W(32, 'nobody'), W(32, 'free'), T), { snow: 0.6 }); SET.melt('s_sneeze', sm(W(32, 'now'), W(32, 'free') + 0.3, T), { snow: 0.6 });
    // the chains (the cast, not crowd extras: crowd16 owns v*/t*): Dad hugs the phone man, Daniel on Dad's back, Mia on Daniel's;
    // the woman of line 4 (s_hugger, thawed) hugs the sneeze lady, s_lone (thawed) on her back. s_a / s_c wait for their chain (ice)
    SET.hugStatue('dad', 's_phone', lt, { face: 'happy' }); backHug('dan', 'dad', lt); backHug('mia', 'dan', lt); SET.mittens('mia', 'left');
    SET.hugStatue('s_hugger', 's_sneeze', lt, { face: 'happy' }); backHug('s_lone', 's_hugger', lt);
    S('leo', rel(PH, 0.5, 2.6, 0.2), 0.5 + 1.4, { t: lt, face: 'happy', calm: true }); S('mom', rel(PH, 0.5, 1.7, -0.9), 0.5 + 0.9, { t: lt, face: 'happy', calm: true });
    cam(); crowd(T, 'hug', { clear: [[PH.x, PH.z, 3.4], [SN.x, SN.z, 3.0]] }); warm(tag === 'free' ? SN : PH, 1.4); });
  // S71 (126.42-128.87) "Mr. Fenn finally put down the toilet paper." Mr. Fenn (thawed, embarrassed) looks at the roll, puts it down on
  //   the bench by the kiosk on "put"; push on the hand
  const FB = rel(FE, FENNRY, 0.2, 0.75), FROLL = at(rel(FE, FENNRY, 0.55, 0.9), 0.06);
  SUB[33] = [{ tag: 'fenn', P: A(orb(FE, FENNRY, 0.55, 3.0, 1.7)), L: A(at(rel(FE, FENNRY, 0.3, 0.6), 1.15)), drift: DD, ease: 'out', beats: [B.push('put', 0.8, 0.8)] }];
  shot(33, (tag, lt, T) => { lk('hnight', FE); night(T, { every: 0.6, seed: 9 }); SET.clock(12, 1); statues(T, { fenn: false });
    const put = T > W(33, 'down');
    S('fenn', FE, FENNRY, { t: lt, face: 'embarrassed', calm: true, headX: put ? 0.15 : 0.35 });
    if (put) { SET.fennRoll('put', { at: FROLL, ry: 0.4 }); SET.aim('fenn', 'ArmR', 0.35, 0, 0.05); }
    else { SET.aim('fenn', 'ArmR', 1.25 - 0.6 * sm(W(33, 'put'), W(33, 'down'), T), 0, -0.25); SET.fennRoll('held'); }
    SET.melt('fenn', 1, { snow: 0.3 });
    cam(); crowd(T, 'hug', { clear: [[FE.x, FE.z, 2.2]] }); warm(FE, 1.5); });
  // S72 (128.87-131.33) "Mia still hugs so hard my glasses fall off." Mia's lift hug, his glasses pop off on "off"; Leo beside them
  // S73 (131.33-133.04) "But now, Leo catches them." the glasses drop into Leo's hand on "catches"; end on the three faces
  const C35 = F.clone(), H35 = C35.clone().add(v3(-0.7, 0, 0)), L35 = C35.clone().add(v3(1.0, 0, -0.3));
  const GOFF = W(34, 'off'), GCATCH = W(35, 'catches') - GOFF;
  SUB[34] = [{ tag: 'hug', P: A(orb(H35, PI - 0.35, -1.3, 2.8, 1.8)), L: A(at(H35, 1.6)), drift: DD, ease: 'out', beats: [B.crashIn('glasses', 0.75, { lead: -0.06 })] }];
  SUB[35] = [{ tag: 'catch', P: A(orb(H35, PI - 0.35, -0.5, 4.4, 1.8)), L: A(at(H35.clone().lerp(L35, 0.45), 1.6)), drift: DD, ease: 'out', push: 0.1 }];
  const end = (tag, lt, T) => { lk('hnight', C35); night(T, { every: 0.6, seed: 9 }); SET.clock(12, 3); statues(T, { phone: false, sneeze: false, fenn: false, old: false });
    SET.hug16('dan', 'mia', H35, PI - 0.35, lt, { lift: true, bf: T > GOFF ? 'squint' : 'happy', sf: 'happy', squeeze: pulse(T, W(34, 'hugs') + 0.2, 0.2, 0.9) }); SET.mittens('mia', 'left');
    const dt = T - GOFF; SET.catchPose('leo', L35, PI + 0.45, lt, T - W(35, 'catches'), {});
    SET.glassesCatch('leo', 'dan', dt, GCATCH, {});
    cam(); crowd(T, 'hug', { clear: [[C35.x, C35.z, 3.2]] }); warm(C35, 1.4); };
  shot(34, end); shot(35, end);
  if (opt.probe) opt.probe(E, { v3, rel, orb, at, LEO, LRY, F, FRY, PH, SN, FE, FENNRY, SA, SL, SLR, DADC, FIST, M15, RYM15, D15, RYD15, M19, D19, RYD19, H35, C35, L35, W }).forEach((v, j) => {
    T_.SUB[j] = [{ tag: v.tag, P: A(v.P), L: A(v.L), drift: 0 }];
    T_.SHOTS[j] = (u, lt) => { if (!RENDER) return; E.CUR.fill = 0.7; lift(1); E.CUR.tag = v.tag; SH[v.line](v.tag, lt, v.T, u); }; });
}
