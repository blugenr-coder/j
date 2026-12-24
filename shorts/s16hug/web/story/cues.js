// s16hug "Hug Before Midnight" - sound cues (sound part). src/audio.py's "s16" block (the last block before `fx = np.zeros`)
// synthesizes every id used here (prefix h_ ; plus the older shared ids step / subboom / zoom / riser / drip / shimmer / catch).
//
// HOW IT IS KEYED (the voice will be swapped for the user's recording: build/timing.json changes, every cue moves with it):
//  * Every cue sits on a WORD of the narration (W(line, 'word') or 'word#n' = the n-th occurrence), a fraction of a voiced line,
//    or a line / sub-shot start. NEVER absolute seconds. A word the voice does not have is reported in window.SND_MISSING_WORDS
//    (+ a console warning) and the cue falls back to mid-line, it is never silently dropped.
//  * The film's chimes: the BIG BELL on L20 "BONG" (chime 1) and L28 "BONG" (chime 12), and one bell strike ON each spoken
//    number "two" ... "eleven" (the engine swings the bell for exactly these: sl16 BELLS). "One" / "Twelve" (said right after
//    their BONG) get the number SLAM (a sub thump with the big on-screen number) + the bell's hum swelling, not a second strike
//    (two strikes would sound like two chimes). Last year's bells (L8 "chiming", L9 "then" / "into", L10 "but") are far + muffled.
//  * The fireworks are read off the SAME deterministic show the picture draws (SET.fwList with the seed / rate each line's
//    night() uses in web/test/sl16.js; SHOWFW below): a boom per burst (+ a crackle tail for 'crackle' bursts, a long sizzle for
//    'willow'), a rising whistle for 1 in 3 rockets, quiet + far before midnight, big after "twelve".
//  * The sound dry run (scene.js buildEvents) does not stage the cast in this cut (sl16 skips staging unless a frame is drawn),
//    so nothing is read off characters: footsteps (running on snow), frost and hugs are placed here on their words. Steps this
//    file pushes carry h16: 1; audio.py's s16 block drops any engine-generated 'step' when such steps exist (no double feet).
//  * Cues the acts push in their events(H) are NOT mixed (cues.js owns the sound): window.SND_ACT_IGNORED + a warning.
//  * The engine adds the cut sounds itself (cut_hit sub thump on every hard cut, cut_air lead-in; scene.js buildEvents step 3).
//  * window.SND_TABLE: every cue this file pushed with its line / word / time (src/cue_table.py prints it against the words).

const AMB_DEFAULT = 'h_night';
// the beds by place / time, keyed on lines + words (the dry run has no look in this cut): [fromLine, fromWord|null, kind]
// (each entry holds until the next one; a null word = the line's shot start)
const BEDS = [[0, null, 'h_night'], [6, null, 'h_flash'], [12, 'i#1', 'h_day'], [14, null, 'h_night'], [15, 'last', 'h_mia'],
  [16, 'i', 'h_night'], [17, null, 'h_mia'], [17, 'he', 'h_night'], [28, 'twelve', 'h_fest']];
// the fireworks each line shows (= sl16 night(): seed, every); null = no show (the day)
const SHOWFW = { 6: [11, 0.85], 7: [11, 0.85], 8: [11, 0.85], 9: [11, 0.85], 10: [11, 0.85], 11: [11, 0.85], 12: [11, 0.85], 13: null,
  15: [11, 0.85], 16: [11, 0.85], 17: [11, 0.85], 18: [11, 0.85], 29: [5, 0.5], 30: [5, 0.5], 31: [5, 0.4], 32: [9, 0.45], 33: [9, 0.6] };
const ACT_CUES = 'ignore';

let S = null;
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
function wordT(H, i, w) {
  const [wn, n] = w.split('#'), key = norm(wn), hits = (H.L(i).words || []).filter(o => norm(o.w) === key);
  if (!hits.length || (n !== undefined && !hits[+n])) { S.missingWords.push(`${i}:${w}`); return H.at(i, 0.5); }
  return hits[n === undefined ? 0 : +n].s;
}
function wordE(H, i, w) { // the END of a word (for things that follow it)
  const [wn, n] = w.split('#'), key = norm(wn), hits = (H.L(i).words || []).filter(o => norm(o.w) === key);
  const o = hits[n === undefined ? 0 : +n]; if (!o) { S.missingWords.push(`${i}:${w}`); return H.at(i, 0.5); } return o.e ?? o.s + 0.3;
}
function setup(E, H) {
  S = { missingWords: [], actCues: [], table: [], inBeats: false };
  const orig = H.push;
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats && ACT_CUES !== 'keep') { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    return orig(t, id, o);
  };
  // the bed schedule in absolute time
  S.beds = BEDS.map(([i, w, kind]) => ({ t: w ? wordT(H, i, w) - 0.05 : (i ? H.shotStart(i) : 0), kind })).sort((a, b) => a.t - b.t);
}
export function dry(E, H) { if (!S) setup(E, H); }
export function ambience(E, H, st) {
  if (!S) setup(E, H);
  let k = AMB_DEFAULT; for (const b of S.beds) if (H.t >= b.t) k = b.kind;
  st.amb = k; st.lake = false; st.crowd = ''; st.fire = false;   // the crowd murmur is inside the h_ beds (festive, with far music)
}

export function beats(E, H) {
  if (!S) setup(E, H);
  S.inBeats = true;
  const W = (i, w) => wordT(H, i, w), WE = (i, w) => wordE(H, i, w), Ls = i => H.L(i).start, Le = i => H.L(i).end;
  const at = (i, a) => {   // an anchor: 'word' | ['word', dt] | number (fraction of the line) | { start } | { end } | { next }
    if (typeof a === 'string') return W(i, a);
    if (Array.isArray(a)) return at(i, a[0]) + a[1];
    if (typeof a === 'number') return H.at(i, a);
    if (a.start !== undefined) return H.shotStart(i) + a.start;
    if (a.end !== undefined) return Le(i) + a.end;
    if (a.next !== undefined) return (i + 1 < H.TIMING.timing.length ? H.shotStart(i + 1) : H.TOTAL) + a.next;
    return Ls(i);
  };
  const put = (i, a, id, o = {}, note = '') => {   // one cue on a word
    const t = at(i, a) - (o.lead || 0); const oo = { ...o }; delete oo.lead;
    if (t < 0 || t >= H.TOTAL) return;
    H.push(t, id, { ...oo, why: `L${i} ${Array.isArray(a) ? a[0] : typeof a === 'string' ? a : ''}: ${note}` }); S.table.push({ t: +t.toFixed(3), id, line: i, at: Array.isArray(a) ? `${a[0]}${a[1] >= 0 ? '+' : ''}${a[1]}` : typeof a === 'object' ? JSON.stringify(a) : String(a), note, kind: o.kind });
  };
  const span = (i, a, j, b, id, o = {}, note = '') => {   // a cue lasting from (i, a) to (j, b)
    const t0 = at(i, a), t1 = at(j, b); if (t1 - t0 < 0.15) return; put(i, a, id, { ...o, dur: +(t1 - t0).toFixed(3) }, note);
  };
  // running feet on snow from (i, a) to (j, b): a step every `per` s (both feet), a little uneven
  const run = (i, a, j, b, o = {}, note = 'running feet on snow') => {
    const t0 = at(i, a), t1 = at(j, b), per = o.per ?? 0.27; let n = 0;
    for (let t = t0; t < t1; t += per * (0.92 + 0.16 * E.hash(n, 77)), n++) {
      H.push(t, 'step', { s: 'snow', g: +((o.g ?? 0.55) * (0.85 + 0.3 * E.hash(n, 78))).toFixed(2), run: true, h16: 1 });
    }
    S.table.push({ t: +t0.toFixed(3), id: 'step x' + n, line: i, at: `${a}..${j}:${b}`, note });
  };

  // ======================================================================== beds that are not the place (tick-tock, pads, pulses)
  span(0, { start: 0.05 }, 4, { end: 0.4 }, 'h_tick', { g: 0.8 }, 'the tower clock tick-tock under the rule');
  span(14, { start: 0 }, 20, 'bong', 'h_tick', { g: 1.0, fast: 1 }, 'tick-tock back before midnight, to the BONG');
  span(10, 'there', 12, { end: 0.3 }, 'h_pad', { kind: 'sad' }, 'the soft sad pad: the Leo memory');
  span(14, 'mia', 15, 'last', 'h_tone', { kind: 'held' }, 'a held tone under Mia crying');
  span(15, 'last', 16, 'i', 'h_heart', {}, 'heartbeat under Mia\'s memory');
  span(16, 'i', 17, 'he', 'h_pad', { kind: 'sad', g: 0.7 }, 'the sad pad (too scared to tell)');
  span(19, { start: 0 }, 20, 'bong', 'h_pulse', {}, 'a rising pulse into the BONG');
  span(25, 'nobody', 27, 'then', 'h_tone', { kind: 'thin' }, 'the thin cold tone (nobody was hugging me)');

  // ======================================================================== ACT 1: the rule, the statues, Daniel + Mia, last year
  // the hook (rebuilt for the user's lines 0-1): the man outside the hugs screaming, frost on every bell hit, locks on "statue"
  put(0, { start: 0 }, 'h_frostbed', { dur: 4.4, k: 0.7 }, 'frost already creeping up his legs (frame 0)');
  put(0, 'hug', 'h_hugs', { n: 4 }, 'the hugging couples round him (coats)');
  put(0, 'ice', 'zoom', { lead: 0.14, g: 0.6 }, 'crash-in on "ice"');
  put(0, 'ice', 'h_frost', { size: 0.8 }, 'the frost jumps on "ice"');
  put(0, 'forever', 'h_wind', { dur: 2.2 }, 'a cold gust under the held "Forever."');
  for (const w of ['frost', 'up', 'every', 'chime', 'twelve']) { put(1, w, 'h_bell', { kind: w === 'twelve' ? 'bong' : 'chime', g: w === 'twelve' ? 0.7 : 0.38 }, 'hook bell hit: ' + w); put(1, [w, 0.04], 'h_frost', { size: 0.65 }, 'the frost front jumps with the bell'); }
  put(1, 'statue', 'h_icelock', {}, 'he LOCKS into ice on "statue"');
  put(1, 'statue', 'zoom', { lead: 0.1, g: 0.7 }, 'snap zoom');
  put(2, { start: 0.02 }, 'h_tink', { n: 0 }, 'statue cut tink');
  put(2, 'statues', 'zoom', { lead: 0.14, g: 0.5 }, 'crash-in');
  put(2, 'a', 'h_tink', { n: 1 }, 'statue cut tink (phone)');
  put(2, 'a#1', 'h_tink', { n: 2 }, 'statue cut tink (sneeze)');
  put(3, { start: 0.0 }, 'h_flush', {}, 'the toilet flush (memory)');
  put(3, ['ran', -0.05], 'h_doorbang', {}, 'the kiosk door bangs open');
  run(3, ['ran', 0.05], 3, 'chime', { per: 0.3, g: 0.45 }, 'Mr. Fenn running out');
  put(3, 'eleven', 'h_bell', { kind: 'far' }, 'chime eleven (a past year, far)');
  put(3, ['eleven', 0.05], 'h_frost', { size: 0.8 }, 'frost on Fenn at chime eleven');
  put(3, 'now', 'h_tink', { n: 3 }, 'the Fenn statue cut');
  put(3, 'toilet', 'h_comic', { kind: 'wah' }, 'comic sting "toilet"');
  span(4, 'and', 4, ['too', 0.4], 'h_frostbed', {}, 'her frost climbing (hugging a statue)');
  put(4, 'hug', 'h_creak', { size: 0.5 }, 'her cheek on the ice: a small creak');
  put(5, 'squeezes', 'h_squeeze', {}, 'the squeeze');
  put(5, 'glasses', 'h_glasses', {}, 'glasses pop off + clatter');
  put(6, { start: 0 }, 'h_rwhoosh', { lead: 0.55 }, 'reverse whoosh into the flashback');
  put(6, 'hugged', 'h_hugs', { n: 2, g: 0.7 }, 'the family hug');
  span(7, ['firework', -0.2], 7, 'fell', 'h_fall', {}, 'the shell falling (a descending whistle)');
  span(7, 'fell', 7, ['everyone', -0.25], 'h_skid', {}, 'the shell skids + fizzes on the cobbles');
  put(7, ['everyone', -0.25], 'h_burst', {}, 'the ground BURST');
  put(7, ['everyone', -0.25], 'subboom', { g: 0.8 }, '(sub weight under the burst)');
  put(7, ['everyone', -0.2], 'h_smoke', {}, 'the smoke bank whooshes out');
  span(7, ['everyone', -0.1], 9, 'then', 'h_screams', {}, 'the crowd screaming, panic');
  span(7, 'everyone', 9, 'then', 'h_stampede', {}, 'everyone running');
  run(7, 'everyone', 7, "mia's", { per: 0.26, g: 0.55 }, 'Daniel + Mia running');
  put(7, 'slipped', 'h_slip', {}, 'her mitten slides out of his hand');
  put(8, 'chiming', 'h_bell', { kind: 'last' }, 'last year\'s first chime');
  put(9, 'then', 'h_bell', { kind: 'last' }, 'last year\'s chime');
  put(9, ['flying', -0.15], 'whoosh', { g: 0.8 }, 'Mia flying out of the smoke');
  put(9, 'into', 'h_bell', { kind: 'last' }, 'last year\'s chime');
  put(9, ['arms', 0.05], 'catch', { small: true, g: 0.9 }, 'into Dad\'s arms');
  put(9, ['grabbed', 0.05], 'h_hugs', { n: 1, g: 0.8 }, 'I grabbed Mom');
  put(10, 'but', 'h_bell', { kind: 'last' }, 'the last bell of last year');
  put(10, 'cleared', 'h_smoke', { kind: 'clear' }, 'the smoke clearing');
  put(11, 'leo', 'h_creak', { size: 0.35 }, 'the new statue (ice settling)');
  put(11, 'fireworks', 'h_fwcrackle', {}, 'a firework crackle on "fireworks"');
  put(11, 'pink', 'zoom', { lead: 0.14, g: 0.5 }, 'crash-in on the fist');
  put(11, 'pink', 'h_tink', { n: 4, g: 0.6 }, 'a tiny glint on the pink');
  put(11, 'candy', 'h_wrapper', {}, 'a candy-wrapper rustle');
  run(12, ['i', -0.1], 12, 'i#1', { per: 0.42, g: 0.35 }, 'Daniel walking away');
  put(12, 'i#1', 'h_rwhoosh', { lead: 0.5, kind: 'time' }, 'the time-cut whoosh into the day');
  run(12, ['i#1', 0.1], 12, { end: 0.3 }, { per: 0.36, g: 0.32 }, 'Daniel stomping off (day)');

  // ======================================================================== ACT 2: the day, Mia's confession, the reveal, the run
  span(13, 'so', 13, { end: 1.2 }, 'h_musicbox', {}, 'Mia\'s music-box motif');
  put(15, 'last', 'h_rwhoosh', { lead: 0.5, kind: 'soft' }, 'into Mia\'s memory');
  put(15, ['found', 0.0], 'h_hugs', { n: 1, g: 0.6 }, 'Leo takes her hand');
  run(16, ['he', 0.05], 16, ['pushed', -0.1], { per: 0.25, g: 0.45 }, 'Leo dragging Mia to Dad');
  put(16, ['pushed', -0.12], 'h_push', {}, 'THE SHOVE (whoosh + cloth)');
  put(16, ['me#1', 0.25], 'catch', { small: true, g: 0.8 }, 'Dad catches her');
  put(16, 'swallowed', 'h_roar', {}, 'the crowd roar swells over Leo');
  put(16, ['swallowed', 0.2], 'h_frost', { size: 0.7, g: 0.8 }, 'frost takes Leo');
  put(17, 'he', 'h_revcym', { lead: 1.0, dur: 1.0 }, 'reverse cymbal into "He"');
  put(17, 'pushing', 'h_reveal', { kind: 'hard' }, 'REVEAL STING "pushing"');
  put(17, 'pushing', 'subboom', { g: 0.7 }, '(sub weight under the reveal)');
  put(18, 'pink', 'h_tink', { n: 5 }, 'a glass tick on "pink"');
  put(18, 'pink', 'zoom', { lead: 0.14, g: 0.45 }, 'crash-in');
  put(18, "mia's", 'h_revcym', { lead: 0.7, dur: 0.7, g: 0.6 }, 'a short rise into "Mia\'s mitten"');
  put(18, 'mitten', 'h_reveal', { kind: 'soft' }, 'REVEAL STING "mitten" (soft swell)');
  put(18, ['off', 0.0], 'h_slip', { g: 0.7 }, 'the mitten coming off in his hand');

  // ======================================================================== the chimes (BONG 1 ... BONG 12)
  const CHN = [['one', 20], ['two', 21], ['three', 21], ['four', 22], ['five', 22], ['six', 22], ['seven', 23], ['eight', 24], ['nine', 25],
    ['ten', 25], ['eleven', 26], ['twelve', 28]];
  put(20, 'bong', 'h_bell', { kind: 'bong' }, 'BONG (chime 1): the big bell');
  put(20, 'bong', 'subboom', { g: 1.0 }, '(sub weight under BONG)');
  put(20, 'one', 'h_numslam', { n: 1 }, 'the big "1" slams on screen');
  for (const [w, i] of CHN.slice(1, 11)) put(i, w, 'h_bell', { kind: 'chime' }, 'chime ' + w);
  for (const [w, i] of CHN.slice(6, 11)) put(i, [w, 0.06], 'h_frost', { size: 0.85 }, 'frost climbs Daniel on chime ' + w);
  put(28, 'bong', 'h_bell', { kind: 'bong12' }, 'BONG (chime 12): the biggest bell');
  put(28, 'bong', 'subboom', { g: 1.2 }, '(sub weight under BONG 12)');
  put(28, 'twelve', 'h_numslam', { n: 12 }, 'the big "12" slams on screen');
  put(28, ['twelve', 0.5], 'h_cheer', { dur: 2.2, kind: 'far' }, 'the square cheers midnight (far)');

  // ======================================================================== the run, the ice hug, the chain
  put(21, ['pushed', -0.1], 'h_push', { g: 0.8 }, 'Daniel pushes Mia to Dad (like Leo)');
  put(21, ['dad', 0.25], 'catch', { small: true, g: 0.7 }, 'Dad catches Mia');
  run(21, 'and', 23, ['i', -0.05], { per: 0.26, g: 0.6 }, 'Daniel running on snow');
  span(21, 'ran', 23, 'i', 'h_pant', {}, 'Daniel panting');
  put(22, ['through', 0.15], 'swish', { g: 0.8 }, 'dodging through the crowd');
  put(22, ['crowd', 0.15], 'swish', { g: 0.7 }, 'dodging');
  put(23, 'hugged', 'h_creak', { size: 1.0 }, 'the ICE HUG creak');
  put(23, ['hugged', 0.05], 'h_frost', { size: 0.6, g: 0.8 }, 'ice contact crackle');
  span(24, 'frost', 24, ['eight', 0.3], 'h_frostbed', { k: 1.2 }, 'frost crawling up his legs');
  span(26, { end: 0.15 }, 27, ['slammed', -0.05], 'h_dash', {}, 'Mia running in');
  put(27, 'slammed', 'h_slam', {}, 'SLAMMED into his back');
  put(27, 'slammed', 'subboom', { g: 0.9 }, '(the one shake)');
  put(27, 'glasses', 'h_glasses', { far: 1 }, 'his glasses fly off + clatter');
  put(28, 'wrapped', 'h_hugs', { n: 3 }, 'Mom and Dad wrap around');
  put(29, 'mia', 'h_hugs', { n: 1, g: 0.6 }, 'Mia hugged me');
  put(29, 'her', 'h_warm', { lead: 0.6, dur: 4.2 }, 'the WARM SWELL ("warmth flowed")');
  put(29, 'warmth', 'shimmer', { dur: 2.6, g: 0.8 }, 'the gold shimmer flowing');
  span(30, 'my', 30, 'then', 'h_snowfall', {}, 'his frost falls off like snow');
  span(30, 'and', 30, ['crack', -0.02], 'h_cracking', {}, 'the cracks spreading over Leo');
  put(30, 'crack', 'h_crack', {}, 'THE CRACK');
  put(30, 'crack', 'subboom', { g: 1.1 }, '(sub weight under CRACK)');
  put(30, ['crack', 0.25], 'h_shards', { dur: 2.0 }, 'ice shards flying, landing');
  put(31, 'burst', 'h_shards', { dur: 1.6, g: 0.7 }, 'shards tinkling down (he bursts out)');
  put(31, { end: 0.12 }, 'h_laugh', {}, 'the crowd laughs ("Did I miss midnight?")');
  put(31, { end: 0.3 }, 'h_cheer', { dur: 3.6, kind: 'near' }, 'cheering');
  put(32, 'statues', 'h_drips', { dur: 2.4 }, 'statues melting (drips)');
  put(32, 'free', 'h_crack', { small: 1, g: 0.6 }, 'a statue cracks free');
  put(32, ['free', 0.15], 'h_cheer', { dur: 2.2, kind: 'near', g: 0.8 }, 'a family cheers');
  put(33, ['down', 0.1], 'h_paper', {}, 'the toilet paper set down');
  put(33, ['paper', 0.2], 'h_comic', { kind: 'tada' }, 'comic sting');
  put(33, { end: 0.1 }, 'h_laugh', { g: 0.7 }, 'a laugh');
  put(34, 'hugs', 'h_squeeze', {}, 'the squeeze');
  put(34, 'glasses', 'zoom', { lead: 0.14, g: 0.45 }, 'crash-in');
  put(34, 'off', 'h_glasses', { nofall: 1 }, 'glasses fly off (no clatter: Leo catches them)');
  put(35, ['catches', 0.0], 'h_catch', {}, 'Leo CATCHES them (snap)');
  put(35, ['catches', 0.2], 'h_chord', {}, 'the final warm chord');

  // ======================================================================== the fireworks, off the picture's own show
  const fwl = E.SET && E.SET.fwList; let nfw = 0;
  if (fwl) {
    const N = H.TIMING.timing.length, cache = {};
    for (let i = 0; i < N; i++) {
      if (i === 12) continue;                              // handled below (night until 'i#1', then day)
      const s = SHOWFW[i] === undefined ? [i === 28 ? 5 : 7, 0.85] : SHOWFW[i]; if (!s) continue;
      const a = H.shotStart(i), b = i + 1 < N ? H.shotStart(i + 1) : H.TOTAL;
      const ranges = i === 28 ? [[a, W(28, 'twelve') - 0.03, [5, 0.85]], [W(28, 'twelve') - 0.03, b, [5, 0.35]]] : [[a, b, s]];
      for (const [r0, r1, [seed, every]] of ranges) {
        const key = seed + '|' + every; cache[key] = cache[key] || fwl(seed, -3, 140, { every });
        for (const f of cache[key]) {
          if (f.t0 < r0 || f.t0 >= r1) continue;
          const after = f.t0 >= W(28, 'twelve') - 0.05, last = (i >= 6 && i <= 11) || (i >= 15 && i <= 18);
          const g = after ? 0.8 + 0.3 * E.hash(f.seed, 3) : 0.3 + 0.15 * E.hash(f.seed, 3);
          const dist = Math.hypot(f.p[0], f.p[1], f.p[2] - 8);   // the square's middle to the burst
          H.push(f.t0 + dist / 343, 'h_fw', { kind: f.kind, g: +g.toFixed(2), far: after ? 0 : 1, muf: last ? 1 : 0, seed: f.seed % 997 });
          if (E.hash(f.seed, 9) < (after ? 0.45 : 0.3)) H.push(f.t0 - 1.1, 'h_whistle', { g: +(g * 0.7).toFixed(2), muf: last ? 1 : 0, seed: f.seed % 991 });
          nfw++;
        }
      }
    }
    // line 12: last year's show until the day cut
    const c11 = cache['11|0.85'] || fwl(11, -3, 140, { every: 0.85 });
    for (const f of c11) if (f.t0 >= H.shotStart(12) && f.t0 < W(12, 'i#1') - 0.2) { H.push(f.t0 + 0.18, 'h_fw', { kind: f.kind, g: 0.3, far: 1, muf: 1, seed: f.seed % 997 }); nfw++; }
  } else console.warn('cues.js: SET.fwList missing: no firework sounds');
  S.table.push({ t: 0, id: 'h_fw x' + nfw, line: -1, at: 'SET.fwList show', note: 'fireworks read off the picture\'s show' });

  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND_TABLE = S.table.sort((a, b) => a.t - b.t); window.SND_MISSING_WORDS = S.missingWords;
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + S.missingWords.join(' '));
}
