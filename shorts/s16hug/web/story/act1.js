// s16hug "Hug Before Midnight" - ACT 1: engine lines 0-12 (the rule, the statues, Daniel + Mia, last year).
// docs/shotlist.md section 2 ACT 1 (S01-S27), ported from its runnable version web/test/sl16.js and finished here.
// Every cut / camera beat / action is keyed to a WORD of build/timing.json: W(line, 'word') / W(line, 'word#n') (throws on a
// missing word), sub-shot `at: 'word'`. Never absolute seconds: the Piper placeholder voice is swapped for the user's recording.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 12], shots: { i: fn }, sub: { i: [sub-shots] } }).
// render-only staging (the act3 guard, shared: installs the renderFrame wrap once, whoever loads first): window.__R16 is true
// while a frame is DRAWN. In the 60 Hz sound dry run act1's shots only set the look + last year's bells (cheap), not the cast.
if (!window.__rf16acts) { window.__rf16acts = 1; let rf = null;
  Object.defineProperty(window, 'renderFrame', { configurable: true, set(f) { rf = f; },
    get() { return rf && (t => { window.__R16 = true; try { return rf(t); } finally { window.__R16 = false; } }); } }); }
export default function act1(E) {
  const { B, v3, PI, SET, S, CH, look, cam, clamp } = E;
  E.CAM.cutOffset = 0.03;                                   // cuts land 1 frame after the first word
  const SUB = {}, M = SET.MAP, TM = E.TIMING.timing;
  // (hunt, docs/HUNT_NOTES.md) av2_dad's body texture is #14's YELLOW raincoat: it showed as a yellow band between his puffer
  // sleeve and his mitten whenever he reached (L9, L16-L18, L28). Recolour its yellow texels to the puffer's navy ONCE at load
  // (deterministic, every act): the torso / arms under the puffer are never meant to be yellow in #16.
  if (CH.dad && !window.__dadNavy16) { window.__dadNavy16 = 1; const seen = new Set();
    CH.dad.g.traverse(n => { const m = n.isMesh && n.material, tx = m && m.map; if (!tx || seen.has(tx) || !/dad_body/.test(m.name || '')) return; seen.add(tx);
      const im = tx.image; if (!im || !im.width) return; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
      for (let i = 0; i < a.length; i += 4) { const r = a[i], gg = a[i + 1], b = a[i + 2];
        if (r > 120 && gg > 85 && r - b > 70 && gg - b > 40) { const f = (r + gg) / 470; a[i] = 44 * f * 1.15; a[i + 1] = 58 * f * 1.15; a[i + 2] = 92 * f * 1.15; } }
      g.putImageData(d, 0, 0); tx.image = c; tx.needsUpdate = true; }); }
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  // W(line, 'word') / W(line, 'word#n'): the start of the (n-th) occurrence of a word in a line. THROWS on a missing word.
  const W = (i, w) => { let [k, n] = w.split('#'); n = +(n || 0); k = norm(k);
    for (const x of TM[i].words) if (norm(x.w) === k && n-- === 0) return x.s; throw new Error(`act1: no word ${w} in line ${i}`); };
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
  const BELL_LY = [W(8, 'chiming'), W(9, 'then'), W(9, 'into'), W(10, 'but')];   // last year's chimes heard under 8-10
  // ================================================================================================ per-frame dressing
  const EXP0 = Object.fromEntries(Object.entries(E.LOOKS).map(([n, L]) => [n, L.exp]));
  const lift = (k = 1) => { for (const n in EXP0) if (EXP0[n] !== undefined) E.LOOKS[n].exp = EXP0[n] * k; };
  const warm = (p, k = 1.4, off = v3(0.6, 1.6, 1.2)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const statues = (T, o = {}) => {
    if (o.phone !== false) SET.statue16('phone', PH, 0.5, {});
    if (o.sneeze !== false) SET.statue16('sneeze', SN, 0.3, {});
    if (o.fenn !== false) { const r = SET.statue16('fenn', FE, FENNRY, { ice: 0 });   // the roll stays PAPER WHITE in the ice (the joke reads)
      if (r && r.prop) r.prop.traverse(n => { if (n.isMesh) { n.userData.noIce = 1; if (n.userData.ice16) n.material = n.userData.ice16.m0; } });
      SET.ice('fenn', 1, { snow: 0.55 }); }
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
  // a hug from behind: `id` stands behind `front` (posed first), arms round the front one's chest (sl16.js backHug)
  const backHug = (id, front, t, o = {}) => { const Fc = CH[front]; Fc.g.updateMatrixWorld(true); const ry = Fc.g.rotation.y, k = Fc.sc / 0.407;
    const p = Fc.g.position.clone().addScaledVector(fw(ry), -(o.d ?? 0.62) * k).addScaledVector(sd(ry), o.s || 0);   // o.s: a side step (her face clears his)
    S(id, p, ry, { t, face: o.face || 'happy', calm: true, nostance: true, headY: o.headY ?? 0.35 }); CH[id].g.updateMatrixWorld(true);
    const ty = Fc.P.Torso.getWorldPosition(v3()).y + (o.dy ?? -0.15) * k, c = Fc.g.position;
    SET.reach(id, 'ArmR', rel(c, ry, 0.44 * k, o.f ?? -0.05).setY(ty)); SET.reach(id, 'ArmL', rel(c, ry, -0.44 * k, o.f ?? -0.05).setY(ty)); };
  // ================================================================================================ SHOTS
  const SH = {}; const shot = (i, fn) => { SH[i] = fn; };
  const LOOKP = { 'hmia': ['hflash', 'mia'] };
  const lk = (name, f) => { const m = LOOKP[name]; look(m ? m[0] : name, f); if (m) SET.flashTint(m[1]); };
  // ================================================================ ACT 1 (lines 0-12): the rule, the statues, Daniel + Mia, last year
  // ================================================================ THE HOOK (lines 0-1, rebuilt for the user's recording, v2)
  // "In this town, at midnight on New Year's, if you're not in a hug, you turn to ice. Forever." /
  // "Frost climbs up you with every chime. Twelve chimes, and you're a statue."
  // Frame 0 is ALREADY mid-action (no establishing pan): s_lone, the one man outside the hugs, SCREAMING, one arm out to the
  // hugging couples, the frost already on his boots; the lit clock tower (12:00, the bell swinging) over his shoulder and the
  // hugging crowd all round. The frost front is ONE pure function of T over both lines (HFROST): it creeps in line 0, jumps on
  // "ice", and in line 1 jumps on every bell hit (HBELL = the spoken words "frost" "up" "every" "chime" "twelve"); on
  // "statue" he LOCKS into ice (snap zoom + shake + cold flash). Every time is a word: W(0|1, ...).
  const HU = SL.clone().sub(SET.MAP.Tower).setY(0).normalize();          // tower -> s_lone (the lens stands on this side)
  const rotU = (u, a) => v3(u.x * Math.cos(a) + u.z * Math.sin(a), 0, -u.x * Math.sin(a) + u.z * Math.cos(a));
  const HP = (a, R, y) => SL.clone().addScaledVector(rotU(HU, a), R).setY(y);
  // a look-at point between s_lone (at y ys) and the tower (k toward the tower), d metres out from the lens
  const HL = (P, ys, k, y = ys) => { const dS = at(SL, ys).sub(P).normalize(), dT = at(SET.MAP.Tower, y).sub(P).normalize();
    return P.clone().addScaledVector(dS.lerp(dT, k).normalize(), 4); };
  const HRY = faceTo(SL, SL.clone().add(HU));                            // he faces straight away from the tower
  // the lenses orbit him (orb: a = 0 dead in front): a > 0 puts the tower to frame left of him (his head never covers the clock)
  const HP0 = orb(SL, HRY, 0.52, 2.7, 1.05), HP1 = orb(SL, HRY, -0.42, 5.4, 2.25), HP2 = orb(SL, HRY, 0.14, 2.3, 2.02),
    HP3 = orb(SL, HRY, 0.22, 3.1, 0.7), HP3b = orb(SL, HRY, 0.3, 3.3, 1.0), HP4 = orb(SL, HRY, 0.3, 3.5, 1.0);
  // keep-out circles for the crowd: him + the corridor to each lens (nobody between the lens and his face)
  const HCLR = P => [[SL.x, SL.z, 1.5], ...[0.35, 0.7].map(k => { const q = SL.clone().lerp(P, k); return [q.x, q.z, 0.9]; })];
  // the round-glasses accessory of his avatar (av_crowd_29) off: glasses are DANIEL's (nobody else may read as him)
  if (CH.s_lone) CH.s_lone.g.traverse(n => { if (/glasses/i.test(n.name)) { n.visible = false; n.userData.hide16 = 1; } });
  const HBELL = () => [W(1, 'frost'), W(1, 'up'), W(1, 'every'), W(1, 'chime'), W(1, 'twelve')];
  // (user notes, hook review) the frost climbs GRADUALLY with the bell hits and never reaches the face before "statue":
  //   feet at frame 0 -> shins by "ice" -> knees by "Forever" -> hips by "every chime" -> chest + arms by "Twelve chimes" ->
  //   (the neck, face still skin) -> the face + the full lock into ice EXACTLY on W(1,'statue') (hookMan: SET.ice + the snap zoom).
  //   k is the front on his standing height (ice16 FR = 1.08 k - 0.04; R6: knee ~0.2, hip ~0.39, chest ~0.6, chin ~0.76).
  const HFROST = T => { const ramp = (a, b, a0, b0) => (b - a) * sm(a0, b0, T);
    let k = 0.035;
    k += ramp(0, 0.075, W(0, 'in'), W(0, 'to'));                      // creeps up the boots
    k += ramp(0, 0.05, W(0, 'ice') - 0.03, W(0, 'ice') + 0.15);       // jump on "ice": the shins (FR ~0.13)
    k += ramp(0, 0.075, W(0, 'ice') + 0.2, W(0, 'forever') + 0.1);   // creeps to the knees by "Forever" (FR ~0.22)
    for (const w of ['frost', 'up', 'every', 'chime']) k += ramp(0, 0.045, W(1, w) - 0.04, W(1, w) + 0.16);   // the hips by "every chime" (FR ~0.41)
    k += ramp(0, 0.13, W(1, 'twelve') - 0.04, W(1, 'twelve') + 0.16);  // "Twelve": the belly + the low arm
    k += ramp(0, 0.1, W(1, 'chimes') - 0.04, W(1, 'chimes') + 0.2);   // "chimes": the chest + arms (FR ~0.68)
    k += ramp(0, 0.04, W(1, 'and'), W(1, 'statue') - 0.02);           // the collar; the face stays skin until "statue"
    return Math.min(0.715, k); };
  const HPALE = T => 0.22 * sm(W(1, 'twelve'), W(1, 'statue'), T);   // a touch of cold skin late; the face stays readable
  const hookMan = (T, lt, o = {}) => {
    const iced = T >= W(1, 'statue'), Tl = iced ? W(1, 'statue') : T;
    // the scream: both arms out to the hugging couples (pleading, wide of his face), a shiver; the legs never move (frozen)
    const sh = Math.sin(Tl * 23) * 0.03, wv = Math.sin(Tl * 4.1) * 0.12;
    S('s_lone', SL, HRY, { t: Tl, face: o.face || (T >= W(0, 'forever') && T < W(1, 'frost') ? 'terror' : 'scream'), calm: true, nostance: true, headX: -0.16, headY: iced ? 0.1 : Math.sin(Tl * 2.4) * 0.22 });
    // R6 arms are rigid: no T-pose, no hands over the face: the LEFT arm reaches high and out to the couples (frame right, clear of
    // the clock tower at frame left), the right one flails low and back
    SET.aim('s_lone', 'ArmL', 2.45 + wv + sh, 0, -0.3); SET.aim('s_lone', 'ArmR', -0.35 - wv * 0.8 + sh, 0, 0.38);   // (user notes) the RAISED arm is his LEFT = frame right: the clock tower (frame left) stays clear
    if (iced) { SET.ice('s_lone', 1, { snow: 0.15 }); SET.flash(0.25 * pulse(T, W(1, 'statue'), 0.02, 0.4)); /* (user notes) a soft cold pulse only: never bleaches the iced face */ }
    else { SET.frost('s_lone', HFROST(T), { pale: HPALE(T) }); SET.breath('s_lone', T, { k: 1.1 }); }
  };
  const hookSet = (T, focus) => { lk('hnight', focus); night(T, { every: 0.6 }); SET.clock(12, 0); SET.bellAt(T, HBELL()); statues(T, { leo: true }); };
  SUB[0] = [
    // S01 (frame 0): mid-action. Low 3/4 lens, s_lone screaming at frame right of centre, the tower + clock to frame left over his shoulder
    { tag: 'scream', P: A(HP0), P1: A(orb(SL, HRY, 0.58, 2.85, 1.15)), L: A(HL(HP0, 1.5, 0.4, 1.7)), drift: { v: 0.12, yaw: 0.2, pitch: 0.08, push: 0.04, mode: 'wander' }, ease: 'inOut' },
    // S02 "if you're not in a hug": wider from his left, couples hugging all round him, he alone; CRASH on "ice"
    { at: 'if', tag: 'alone', P: A(HP1), L: A(at(SL, 1.95)), drift: D0, ease: 'out', beats: [B.crashIn('ice', 0.45, { lead: -0.06, dur: 0.42 })] },
    // S03 "Forever." the held beat: his face, close and frontal, the frost at his chest; almost still (slow push)
    { at: 'forever', tag: 'forever', P: A(HP2), L: A(at(SL, 1.72)), drift: DF, ease: 'out', beats: [B.push('forever', 0.9, 1.1)] }];
  shot(0, (tag, lt, T) => { hookSet(T, SL); hookMan(T, lt);
    cam(); crowd(T, 'hug', { clear: HCLR(tag === 'alone' ? HP1 : tag === 'forever' ? HP2 : HP0) }); warm(SL, 1.5, v3(0.4, 1.8, 0).add(rotU(HU, 0.2).multiplyScalar(1.4))); });
  SUB[1] = [
    // S04 "Frost climbs up you with every chime.": low at his boots, tilting up his body WITH the frost front (each bell hit jumps it)
    { tag: 'climb', P: A(HP3), P1: A(HP3b), L: A(at(SL, 1.4)), L1: A(at(SL, 1.6)), drift: DD, ease: 'inOut' },
    // S05 "Twelve chimes, and you're a statue.": low wide, him + the tower + the swinging bell; on "statue" he locks: SNAP ZOOM
    { at: 'twelve', tag: 'statue', P: A(HP4), L: A(at(SL, 1.9)), drift: DF, ease: 'out',
      beats: [B.crashIn('statue', 0.52, { lead: -0.04, dur: 0.24, ease: 'snap' })] }];
  shot(1, (tag, lt, T) => { hookSet(T, SL); hookMan(T, lt);
    cam(); crowd(T, 'hug', { clear: HCLR(tag === 'climb' ? HP3b : HP4) }); warm(SL, 1.5, v3(0.4, 1.8, 0).add(rotU(HU, 0.2).multiplyScalar(1.4))); });
  // S05 (9.23-10.89) "Our square is full of statues." over the west half: phone, sneeze, s_c, Mr. Fenn among the hugging crowd. CRASH 3 "statues"
  // S06 (10.89-12.01) "A man on his phone." the phone statue, a lateral track
  // S07 (12.01-12.91) "A lady mid-sneeze." the sneeze statue, a push
  SUB[2] = [{ tag: 'statues', P: [-12.6, 2.3, 6.2], L: [-9.6, 0.9, -8.8], drift: DF, ease: 'out', beats: [B.crashIn('statues', 0.82, { lead: -0.08 })] },   // (hunt) statues in depth: phone near, s_c, sneeze, Fenn
    { at: 'a', tag: 'phone', P: A(orb(PH, 0.5, -0.55, 3.3, 2.0)), P1: A(orb(PH, 0.5, -0.3, 3.0, 2.0)), L: A(at(PH, 1.9)), drift: DD, ease: 'inOut' },
    { at: 'a#1', tag: 'sneeze', P: A(orb(SN, 0.3, 0.15, 2.1, 2.05)), L: A(at(SN, 1.85)), drift: DD, ease: 'out', beats: [B.push('midsneeze', 0.8, 0.6)] }];   // (hunt) near-frontal at head height: the >< sneeze face reads (was a head top)
  shot(2, (tag, lt, T) => { lk('hnight', tag === 'statues' ? v3(-10, 0, -6) : tag === 'phone' ? PH : SN); night(T); clockThis(T); statues(T, { leo: true });
    cam(); const C2 = tag === 'statues' ? [PH, SC, SN, FE].flatMap(q => [0.3, 0.55, 0.8].map(k => { const c = E.camera.position.clone().lerp(q, k); return [c.x, c.z, 1.1]; })) : [];
    crowd(T, 'hug', { far: 32, clear: C2 }); warm(tag === 'phone' ? PH : tag === 'sneeze' ? SN : v3(-8, 0, -4), 1.6); });
  // S08 (13.27-15.82) "Mr. Fenn ran out of the bathroom on chime eleven." MEMORY insert (a past year, the cool tint): Mr. Fenn bursting
  //   out of the kiosk door, roll raised, frost already at his chest
  // S09 (15.82-17.92) "Now he's ice. Still holding the toilet paper." the Fenn statue 3/4; whip up to the roll on "still", push "toilet"
  const ROLLW = v3(-17.42, 2.2, -13.75);                    // the roll in the statue's raised fist (measured: SET.hand('fenn', 'ArmR'))
  SUB[3] = [{ tag: 'run', P: A(DOOR.clone().addScaledVector(DF_, 4.8).add(v3(1.5, 1.7, 0.6))), L: A(at(DOOR.clone().addScaledVector(DF_, 1.0), 1.8)), trk: ['fenn', [0, 1.8, 0], 0.75], drift: D0, ease: 'out' },
    { at: 'now', tag: 'ice', P: A(orb(FE, FENNRY, -0.3, 3.4, 1.8)), L: A(at(FE.clone().lerp(ROLLW, 0.5), 2.05)), drift: DD, ease: 'out', beats: [B.push('toilet', 0.8, 0.7)] }];
  shot(3, (tag, lt, T) => { lk('hnight', FE); night(T); clockThis(T);
    if (tag === 'run') { SET.flashTint('last', 0.8); statues(T, { fenn: false, leo: true }); SET.restroomDoor(1.0);
      const u = sm(W(3, 'mr'), W(3, 'now') - 0.2, T); E.walk('fenn', DOOR.clone().addScaledVector(DF_, -0.4), FE, u, lt, { speed: 13, face: 'shock' });
      SET.aim('fenn', 'ArmR', 2.6, 0, 0.08); SET.fennRoll('raised', { s: 2.4 }); SET.frost('fenn', 0.55 + 0.3 * u); }   // roll s 2.4 = the statue's (ice16 statueHold)
    else statues(T, { leo: true });
    cam(); crowd(T, 'hug', { clear: [[DOOR.x, DOOR.z, 2.5]] }); warm(FE, 1.6); });
  // S10 (18.50-19.95) "And you can't hug a statue free." a woman (s_hugger) hugging the waving statue s_a, the frost starting at her feet
  // S11 (19.95-21.86) "Ice can't hug you back, so you just freeze too." closer on her cheek on the ice; her frost climbs to 0.8; push
  SUB[4] = [{ tag: 'hug', P: A(orb(SA, SAR, 1.2, 3.4, 1.9)), L: A(at(rel(SA, SAR, 0, 0.3), 1.6)), drift: D0, ease: 'out' },   // her face over his shoulder
    { at: 'ice', tag: 'freeze', P: A(orb(SA, SAR, 1.4, 2.6, 1.95)), L: A(at(rel(SA, SAR, 0, 0.3), 1.8)), drift: DD, ease: 'out', beats: [B.push('freeze', 0.8, 0.8)] }];
  shot(4, (tag, lt, T) => { lk('hnight', SA); night(T); clockThis(T); statues(T, { leo: true });
    SET.hugStatue('s_hugger', 's_a', lt, {}); SET.frost('s_hugger', 0.08 + 0.72 * sm(W(4, 'and'), W(4, 'too') + 0.2, T));
    cam(); crowd(T, 'hug', { clear: [[SA.x, SA.z, 2.6]] }); warm(SA, 1.5); });
  // S12 (22.64-25.80) "I'm Daniel. My midnight hug is my little sister, Mia." Daniel close (glasses), Mia (pink coat, left mitten to
  //   the lens) at his side; pull out a little on "little" so she reads
  // S13 (25.80-27.44) "She squeezes so hard my glasses fall off." the lift hug; his glasses pop off on "glasses". CRASH 4 "glasses"
  const DAN5 = F.clone(), MIA5 = rel(F, FRY, 0.95, 0.35);
  SUB[5] = [{ tag: 'dan', P: A(orb(rel(F, FRY, 0.45, 0), FRY, 0.15, 2.5, 1.6)), L: A(at(rel(F, FRY, 0.45, 0), 1.45)), drift: DD, ease: 'out', beats: [B.pullOut('little', 1.2, 0, { dur: 0.7 })] },   // the 2-shot: both faces, her mitten
    { at: 'she', tag: 'squeeze', P: A(orb(F, FRY, 0.45, 2.3, 1.95)), L: A(at(F, 1.62)), drift: DD, ease: 'out', beats: [B.crashIn('glasses', 0.75, { lead: -0.06 })] }];   // (hunt) his face over her head   // his face over her head (his right side)
  shot(5, (tag, lt, T) => { lk('hnight', F); night(T); clockThis(T); statues(T, { leo: true });
    if (tag === 'dan') { S('dan', DAN5, FRY, { t: lt, face: 'happy', calm: true }); S('mia', MIA5, FRY - 0.25, { t: lt + 1, face: 'happy', calm: true }); SET.mittens('mia', 'left');
      const wv = sm(W(5, 'little') - 0.25, W(5, 'sister'), T); SET.aim('mia', 'ArmL', 0.12 + 1.58 * wv, 0, -0.07 - 0.08 * wv + 0.25 * wv * Math.sin((T - W(5, 'little')) * 9)); }   // waves her mitten at the lens
    else { SET.hug16('dan', 'mia', F, FRY, lt, { lift: false, bf: T > W(5, 'glasses') ? 'squint' : 'cry_smile', sf: 'happy', squeeze: pulse(T, W(5, 'squeezes') + 0.2, 0.2, 0.9) });
      SET.mittens('mia', 'left'); SET.reach('mia', 'ArmL', rel(F, FRY, 0.52, 0.05, 1.3)); SET.glassesFly('dan', T - W(5, 'glasses'), {}); }   // her mitten on his shoulder, to the lens
    cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 2.4]] }); warm(F, 1.4); });
  // S14 (28.02-29.61) "My best friend Leo always hugged with us." LAST YEAR (hflash): the family hug, Leo (alive) side-hugging Dad
  SUB[6] = [{ tag: 'family', P: A(rel(F, PI - 0.55, 0.45, 4.3, 1.8)), L: A(rel(F, PI - 0.55, 0.45, 0, 1.4)), drift: DD, ease: 'out', push: 0.12 }];   // all five, Leo's face (Dad's left) in
  shot(6, (tag, lt, T) => { lk('hflash', F); night(T, { seed: 11 }); clockLast(T); statues(T);
    SET.familyHug(['dad', 'dan', 'leo', 'mom', 'mia'], F, PI - 0.55, lt, {}); SET.mittens('mia', 'pair');
    // (hunt) the kids' near arms went straight out at the lens (a zombie arm across Dad's front): round Dad's back at the waist
    // (the kids face Dad's side: their FRONT arm (Daniel's right, Leo's left) went horizontally across Dad's chest = a stick at the
    // lens): down onto Dad's waist in front, a diagonal arm round him
    SET.reach('dan', 'ArmR', rel(F, PI - 0.55, 0.2, 0.3, 0.8)); SET.reach('leo', 'ArmL', rel(F, PI - 0.55, -0.2, 0.3, 0.8));
    cam(); crowd(T, 'hug', { clear: [[F.x, F.z, 3.2]] }); warm(F, 1.4); });
  // S15 (30.09-32.31) "Last year, a firework fell into the crowd." the shell falls, skids across the cobbles, BURSTS (whip-follow)
  // S16 (32.31-33.35) "Everyone ran." the crowd scattering out of the burst, smoke billowing; Daniel pulling Mia (foreground)
  // S17 (33.35-34.92) "Mia's hand slipped out of mine." the hands insert: her pink mitten slides out of his hand (she keeps both mittens)
  const D7 = v3(-3.4, 0, 6.2), M7 = v3(-4.4, 0, 6.5), RY7 = faceTo(D7, v3(-12, 0, 12));
  SUB[7] = [{ tag: 'skid', P: [0.2, 1.4, 5.2], L: [5.5, 0.6, -3.2], L1: [3.2, 0.8, -0.4], drift: D0, ease: 'inOut' },
    { at: 'everyone', tag: 'scatter', P: [-6.4, 1.25, 12.6], L: [1.0, 1.6, 1.5], drift: D0, ease: 'out', push: 0.15 },
    { at: "mia's", tag: 'hands', P: A(rel(D7, RY7, -0.75, 2.9, 1.1)), L: A(rel(D7, RY7, -0.8, 0, 0.95)), drift: DD, ease: 'out', beats: [B.push('slipped', 0.94, 0.6)] }];   // (hunt) both faces in frame
  shot(7, (tag, lt, T) => { lk('hflash', D7); night(T, { seed: 11 }); clockLast(T); statues(T);
    const TB = W(7, 'everyone') - 0.25;
    SET.skid(T, { T0: FW_T, T1: TB }); SET.smoke(T, { T0: TB, at: SMK, r: 8 }); SET.flash(0.5 * pulse(T, TB, 0.02, 0.3));
    const k = sm(W(7, 'hand'), W(7, 'mine'), T);
    if (tag !== 'hands') { S('dan', D7, RY7, { t: lt, face: 'scared', calm: true, walk: lt * 9, run: true });
      S('mia', M7, RY7 + 0.3, { t: lt + 1, face: 'terror', calm: true, walk: lt * 11, run: true });
      const mid = D7.clone().lerp(M7, 0.5).setY(0.82), dir = M7.clone().sub(D7).setY(0).normalize();
      SET.reach2('dan', 'ArmL', mid.clone().addScaledVector(dir, -0.28 * k).add(v3(0, 0.05 * k, 0)));
      SET.reach2('mia', 'ArmR', mid.clone().addScaledVector(dir, 0.38 * k).add(v3(0, -0.06 * k, 0))); }
    else { const k2 = sm(W(7, 'slipped') - 0.05, W(7, 'mine') + 0.15, T), MH = rel(D7, RY7, -0.92 - 0.7 * k2, -0.12 * k2);
      S('dan', D7, RY7 - 0.25 * k2, { t: lt, face: 'scared', calm: true, nostance: true });
      S('mia', MH, RY7 + 0.35 * k2, { t: lt + 1, face: 'terror', calm: true, nostance: true }); CH.mia.P.Torso.rotation.z += 0.18 * k2;
      const hp = rel(D7, RY7, -0.46, 0.12, 0.66);                      // the joined hands, between them at hip height
      SET.reach2('dan', 'ArmL', hp.clone().addScaledVector(sd(RY7), -0.12 * k2).addScaledVector(fw(RY7), 0.2 * k2).setY(0.66 + 0.3 * k2));
      SET.reach2('mia', 'ArmR', hp.clone().addScaledVector(sd(RY7), -0.75 * k2).addScaledVector(fw(RY7), 0.15 * k2).setY(0.66 + 0.05 * k2)); }
    SET.mittens('mia', 'pair');
    cam(); crowd(T, T < TB ? 'look' : 'scatter', { at: v3(0, 30, -48), from: SMK, clear: [[D7.x, D7.z, 2.2]] }); warm(D7, 1.4); });
  // S18 (34.92-37.43) "I screamed her name. The clock was already chiming." Daniel screaming into the smoke, low 3/4 up at him, the
  //   clock tower behind; crane up to the face on "clock"; the bell swings on "chiming"
  const D8 = v3(-3.6, 0, 6.6), RY8 = faceTo(D8, v3(-2.6, 0, 12));
  SUB[8] = [{ tag: 'scream', P: A(D8.clone().add(v3(0.7, 0.95, 2.1))), L: A(D8.clone().add(v3(0.1, 1.9, -1.5))), drift: { v: 0.2, yaw: 0.15, pitch: 0.08, push: 0.05, mode: 'wander' }, ease: 'out', beats: [B.crane('clock', 4, { dur: 0.8 })] }];
  shot(8, (tag, lt, T) => { lk('hflash', D8); night(T, { seed: 11 }); clockLast(T); statues(T); SET.bellAt(T, BELL_LY);
    SET.smoke(T, { T0: W(7, 'everyone') - 0.25, at: SMK, r: 8 });
    SET.scream('dan', D8, RY8, lt, { at: D8.clone().add(v3(2.5, 1.6, -2)) });
    cam(); crowd(T, 'scatter', { from: SMK, clear: [[D8.x, D8.z, 2.0]] }); warm(D8, 1.6, v3(0.8, 1.6, 2.0)); });
  // S19 (37.43-40.22) "Then Mia came flying out of the smoke, into Dad's arms." side-on at the catch point: Mia shoots out of the
  //   smoke (a mitten first), into Dad's arms on "into" (her right hand already bare: the right mitten stayed in Leo's fist)
  // S20 (40.22-42.18) "I grabbed Mom. We made it." Daniel grabbing Mom in the smoke, his face over her shoulder
  const DRY9 = LRY + PI;                                      // Dad faces back toward Leo's spot (SSE)
  const M9 = v3(-4.4, 0, 6.0), MRY9 = faceTo(M9, v3(-3.0, 0, 3.0));
  SUB[9] = [{ tag: 'fly', P: A(rel(LEO, LRY, 0, 0.9).lerp(rel(DADC, LRY, 0, -0.8), 0.6).addScaledVector(sd(LRY), 4.3).setY(1.55)), L: A(rel(LEO, LRY, 0, 0.9).lerp(DADC, 0.66).setY(1.3)), drift: DF, ease: 'out' },   // (hunt) side-on: out of the smoke into Dad's arms   // Dad's face over her, the smoke behind
    { at: 'i', tag: 'mom', P: A(orb(M9, MRY9, -0.35, 2.9, 1.9)), L: A(at(M9, 1.75)), drift: DD, ease: 'out', beats: [B.push('grabbed', 0.8, 0.6)] }];   // both faces
  shot(9, (tag, lt, T) => { lk('hflash', tag === 'fly' ? DADC : M9); night(T, { seed: 11 }); clockLast(T); statues(T); SET.bellAt(T, BELL_LY);
    SET.smoke(T, { T0: W(7, 'everyone') - 0.25, at: SMK, r: 8, haze: tag === 'mom' ? 0.25 : 0 });
    if (tag === 'fly') { const k = sm(W(9, 'mia') - 0.1, W(9, 'into'), T);
      if (k < 1) { fly('mia', rel(LEO, LRY, 0, 0.9), rel(DADC, LRY, 0, -0.8), k, LRY - 0.55); S('dad', DADC, DRY9, { t: lt, face: 'shock', calm: true, reach: 0.6 }); }
      else SET.hug16('dad', 'mia', DADC, DRY9, lt, { lift: true, bf: 'cry_smile', sf: 'tears' });
      SET.mittens('mia', 'left'); }
    else { S('dan', M9, MRY9, { t: lt, face: 'scared', calm: true }); backHug('mom', 'dan', lt + 0.5, { face: 'tears', s: -0.35, headY: 0 });   // Mom wraps him from behind, both faces to the lens
      SET.reach('dan', 'ArmL', rel(M9, MRY9, -0.25, 0.28, 1.15)); SET.reach('dan', 'ArmR', rel(M9, MRY9, 0.25, 0.28, 1.15)); }   // he grips her arms
    cam(); crowd(T, 'scatter', { from: SMK, clear: [[DADC.x, DADC.z, 2.0], [M9.x, M9.z, 2.0], [LEO.x, LEO.z, 2.5]] }); warm(tag === 'fly' ? DADC : M9, 1.6); });
  // S21 (42.18-44.52) "But when the smoke cleared, there was a new statue." the smoke drifts off a SHAPE: Leo, iced, arm out toward the
  //   tower and the fireworks (no fist close, no pink readable); a slow push
  SUB[10] = [{ tag: 'clear', P: A(orb(LEO, LRY, -0.95, 4.0, 1.7)), L: A(at(LEO, 1.7)), drift: DF, ease: 'inOut', push: 0.25 }];
  shot(10, (tag, lt, T) => { lk('hflash', LEO); night(T, { seed: 11 }); clockLast(T); statues(T, { leo: true, snow: 0 }); SET.bellAt(T, BELL_LY);
    SET.smoke(T, { T0: W(7, 'everyone') - 0.25, Tclear: W(10, 'smoke') - 0.15, clearDur: 1.7, at: SMK, r: 8 });
    cam(); crowd(T, 'look', { at: v3(0, 30, -48), clear: [[LEO.x, LEO.z, 3.0]] }); warm(LEO, 1.3, v3(-1.5, 2.0, 2.5)); });
  // S22 (44.52-46.02) "Leo. Alone." his iced face, 3/4 front (the ice engraving reads as Leo)
  // S23 (46.02-48.14) "One arm out, pointing at the fireworks." low behind his right shoulder ALONG the arm: the arm + the bursts over
  //   the tower in ONE frame (bursts keyed on "pointing" / "fireworks")
  // S24 (48.14-50.65) "His other hand, squeezing something pink." the fist close: the small pink blob (could be candy). CRASH 5 "pink"
  // S25 (50.65-52.53) "Leo always had candy." Daniel (last year) shrugging at the statue, palms up
  const FIST = rel(LEO, LRY, -0.6, 0.13, 0.9);
  const D11 = rel(LEO, LRY, -2.0, 2.6), RY11 = faceTo(D11, orb(LEO, LRY, -0.2, 6.5, 0));
  SUB[11] = [{ tag: 'face', P: A(orb(LEO, LRY, 0.4, 2.3, 1.85)), L: A(at(LEO, 1.62)), drift: DD, ease: 'out', push: 0.15 },
    { at: 'one', tag: 'arm', P: A(rel(LEO, LRY, 1.3, -2.4, 0.7)), L: A(rel(LEO, LRY, -2.5, 6.0, 3.4)), L1: A(rel(LEO, LRY, -2.7, 6.0, 3.9)), drift: DF, ease: 'inOut' },
    { at: 'his', tag: 'fist', P: A(FIST.clone().add(rel(v3(), LRY, -0.6, 1.0, -0.1))), L: A(FIST.clone().add(v3(0, -0.22, 0))), drift: DD, ease: 'out', beats: [B.crashIn('pink', 0.85, { lead: -0.06 })] },
    { at: 'leo#1', tag: 'shrug', P: A(orb(D11, RY11, 0.25, 2.4, 1.75)), L: A(at(D11, 1.45).lerp(at(LEO, 1.5), 0.25)), drift: DD, ease: 'out' }];
  shot(11, (tag, lt, T) => { lk('hflash', tag === 'shrug' ? D11 : LEO); night(T, { seed: 11 }); SET.clock(12, 1); statues(T, { leo: true, snow: 0 });
    if (tag === 'arm') SET.fw([{ t0: W(11, 'pointing') - 0.1, p: A(rel(LEO, LRY, -5, 40, 20)), col: 0xff4878, col2: 0xffc0d0, kind: 'peony', r: 12 },
      { t0: W(11, 'fireworks') - 0.1, p: A(rel(LEO, LRY, -10, 46, 25)), col: 0x50c8ff, kind: 'ring', r: 10 }], T);
    if (tag === 'shrug') SET.shrug('dan', D11, RY11, lt, sm(W(11, 'leo#1'), W(11, 'candy'), T), { face: 'sad' });
    cam(); crowd(T, 'look', { at: v3(0, 30, -48), clear: [[LEO.x, LEO.z, 3.2], [D11.x, D11.z, 1.6]] }); warm(tag === 'shrug' ? D11 : LEO, 1.4); });
  // S26 (52.53-54.47) "I thought he let go of us to watch the fireworks." over the statue's shoulder: Daniel turning his back, walking off
  // S27 (54.47-56.55) "I was so mad, I never visited him." DAYS PASS (hday): Daniel crossing the square past the statue, head turned away
  const A12 = rel(LEO, LRY, -0.9, 2.2), B12 = rel(LEO, LRY, -1.8, 9.0);
  const A12b = rel(LEO, LRY, -6.0, 6.5), B12b = rel(LEO, LRY, 3.0, 7.5);
  SUB[12] = [{ tag: 'turn', P: A(rel(LEO, LRY, -0.75, -1.25, 2.2)), L: A(at(A12.clone().lerp(B12, 0.35), 1.3)), drift: DD, ease: 'out' },
    { at: 'i#1', tag: 'never', P: A(rel(LEO, LRY, -0.5, 11.5, 1.7)), L: A(at(rel(LEO, LRY, -1.5, 6.5), 1.4)), trk: ['dan', [0, 1.3, 0], 0.6], drift: DF, ease: 'inOut' }];   // follows him (r1: he walked out of frame)
  shot(12, (tag, lt, T) => {
    if (tag === 'turn') { lk('hflash', LEO); night(T, { seed: 11 }); SET.clock(12, 2); statues(T, { leo: true, snow: 0 });
      SET.walkAway('dan', A12, B12, sm(W(12, 'i') - 0.2, W(12, 'i#1') + 0.3, T) * 0.6, lt, {}); cam(); crowd(T, 'hug', { clear: [[A12.x, A12.z, 2], [LEO.x, LEO.z, 2.6]] }); warm(LEO, 1.2); }
    else { lk('hday', LEO); SET.clock(10, 25); statues(T, { leo: true, snow: 0.5 });
      SET.walkAway('dan', A12b, B12b, clamp((T - W(12, 'i#1')) / 2.6), lt, {}); CH.dan.P.Head.rotation.y += 0.9;   // the stiff angry walk (as S26), head turned away from the statue
      E.walk('v3', v3(-14, 0, 14), v3(4, 0, 16), clamp(lt / 6), lt + 2, { speed: 8, face: 'happy' });
      E.walk('v12', v3(14, 0, -14), v3(-2, 0, -18), clamp(lt / 6), lt, { speed: 8, face: 'normal' });
      S('v29', rel(LEO, LRY, 4.2, 6.5), 0.4, { t: lt, face: 'happy', calm: true }); S('v7', rel(LEO, LRY, 5.0, 6.0), 0.9 + PI, { t: lt + 1, face: 'happy', calm: true });
      // (hunt2) the day square read EMPTY behind him (only the statues): a chatting pair past the statue + a walker crossing behind it
      { const a = rel(LEO, LRY, 3.6, 0.4), b = rel(LEO, LRY, 4.5, 1.0); S('v15', a, Math.atan2(b.x - a.x, b.z - a.z) + PI, { t: lt + 3, face: 'happy', calm: true, talk: 1 });
        S('v20', b, Math.atan2(a.x - b.x, a.z - b.z) + PI, { t: lt + 2, face: 'happy', calm: true }); }
      E.walk('v30', rel(LEO, LRY, -7.5, -2.5), rel(LEO, LRY, 6.5, -3.5), clamp(lt / 5), lt + 1, { speed: 7, face: 'happy' });
      cam(); warm(LEO, 0.8); } });

  const shots = {};
  // the dry run (no frame drawn): the look of the line (the ambience reads it) + last year's bells (cues read the swing)
  const LIGHT = (i, tag, T) => { lk(i <= 5 ? 'hnight' : i === 12 && tag === 'never' ? 'hday' : 'hflash', F); if (i >= 8 && i <= 10) SET.bellAt(T, BELL_LY); };
  for (let i = 0; i <= 12; i++) shots[i] = (u, lt) => { if (!window.__R16) return LIGHT(i, E.CUR.tag, E.CUR.T); E.CUR.fill = 0.7; lift(1); SH[i](E.CUR.tag, lt, E.CUR.T, u); };
  // lens probes (act1 author's tool, inert in a normal render): window.A1PROBE = [{ line, tag, T, P, L }] set before boot draws view j
  // on engine line j, staged by line `line`'s shot function at story time T (P / L: arrays, or expressions of this file's helpers)
  if (typeof window !== 'undefined' && window.A1PROBE) window.A1PROBE.forEach((v, j) => {
    const ev = x => (typeof x === 'string' ? A(eval(x)) : x);   // eslint-disable-line no-eval
    SUB[j] = [{ tag: v.tag, P: ev(v.P), L: ev(v.L), drift: 0 }];
    shots[j] = (u, lt) => { if (!window.__R16) return; E.CUR.fill = 0.7; lift(1); E.CUR.tag = v.tag; SH[v.line](v.tag, lt, v.T, u); if (v.after) eval(v.after); }; });   // eslint-disable-line no-eval
  return { lines: [0, 12], shots, sub: SUB };
}
