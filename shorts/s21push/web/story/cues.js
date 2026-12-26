// s21 "Never Stop Pushing" - SOUND CUES (the sound part; s20's cues.js is the model: its anchors, gating, report).
// The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz and writes one ambience bed per run of frames with
// the same `st.amb`, and the r8 cut sounds (a cut_hit thump + a cut_air lead-in on every hard cut). This file adds:
//   ambience(E, H, st)  per frame: the bed of the place (src/audio.py s21_amb). EXTERIOR until the BONK = the constant low STONE
//                       CREAK + the poles' wooden strain + the dust / pebble trickle, one level per notch (c21_dusk_0..3, the fall
//                       = _4; c21_night_*, c21_storm_* = + the HAIL); interiors: c21_room / c21_nroom (no creak); after the BONK:
//                       c21_calm (dusk, nothing but air: the silence is the relief), c21_sun (birds), c21_night2 (the final
//                       night: crickets); c21_off in the pure silence after the BONK.
//   beats(E, H)         once, after the dry run: 'push21' (the schedule: the music gate on the USER'S TRACK music/user_bg.wav, the
//                       rise through 23-29, the pure silence after BONK, the megaphone + echo windows on the voice), the rig
//                       events of the Leaners (SET.K21: every notch BOOM, every stone piece, every pole split - all keyed to WORDS
//                       by kings21), the story sounds on WORDS (OBJ), the crash-in whooshes (read off the cut list's crash
//                       beats), the cut-thump mutes under the big hits, and the report (window.SND21: every cue with its line,
//                       the nearest word and its time; the dump prints it).
//
// THE SOUND IN ONE LINE (SCRIPT.md "Sound design note"): the Leaners are a constant low stone creak over the whole town until the
// BONK (then none: the silence is the relief); BOOM is spoken 4 times = the notch drop ON the word (deep BOOM + rumble + pebble
// rain bouncing on the roofs); CRACK CRACK CRACK = three sharp wood splits on the three words, then a fast chain under line 25;
// the slow fall whooshes into ONE huge bell-like stone BONK on the word, then 0.8 s of total silence; sunshine = birds; the hands
// lace with a soft stone grind; the last line dry. MUSIC = the user's track (the house format), flat ~10 dB under the voice where
// it plays, DROPPED in the tense silences (before each BOOM, "I can't.", the three CRACKs), rising through 23-29, cut to nothing for
// the BONK, back soft from line 32's sunshine to the end.
//
// HOW IT IS AUTHORED: every cue is tied to a WORD of the voice (build/timing.json: W(line, 'word')), a line / shot start, or a rig
// event that is itself keyed to words (SET.K21.events / .sched: kings21 reads them from timing.json). NEVER absolute seconds:
// re-running the voice install re-times every cue. cues.js OWNS THE SOUND (cues an act pushes in events(H) are not mixed).

const ND = true;
// ---------------------------------------------------------------------------------------------------------------------
// WORD cues, per line (0-based = timing.json i). at: 'word' | 'word#n' (n-th occurrence, 0-based) | ['word', dt] | number
// (fraction of the voiced line) | { start: dt } (the line's shot start) | { end: dt } (the line's last word end) | { next: dt }
// (the next line's shot start) | { we: 'word', dt } (a word's END) | { line, word, dt }. dur: number | { to: anchor }.
// lead: starts `lead` s before its anchor (its peak lands on the anchor). Extra fields (kind, g, n, ...) pass to audio.py.
const OBJ = [
  // ---- ACT 1: the hook, Mr. Gary, the drone, the meter, Daniel, the book, Mom, the town gags, night shift ----
  { i: 0, at: { start: 0.0 }, id: 'heave21', dur: { to: ['because', -0.05] }, kind: 'crowd', nd: ND },          // frame 0: the whole street heaving on the poles
  { i: 1, at: ['pancake', -0.1], id: 'flat21', nd: ND },                                                          // the pancaked house: a sad dusty "fwump"
  { i: 1, at: ['he', 0.0], id: 'mailbox21', kind: 'flap', nd: ND },                                               // the mailbox flap lifts: Gary pops out
  { i: 1, at: ['mailbox', 0.15], id: 'mailbox21', kind: 'plink', nd: ND },                                        // a pebble plinks on the mailbox
  { i: 2, at: ['every', 0.0], id: 'heave21', dur: { next: -0.05 }, kind: 'crowd', g: 0.8, nd: ND },               // the porches: every pole in a king
  { i: 3, at: ['slip', -0.15], id: 'skid21', dur: 0.55, kind: 'slip', nd: ND },                                   // the crew slips (house 14.5 N)
  { i: 3, at: ['boom', 0.0], id: 'notch21', kind: 'demo', lead: 0.3, nd: ND },                                     // BOOM #1: the demo dip, ON the word
  { i: 4, at: ['read', -0.05], id: 'page', g: 0.7, nd: ND },                                                       // reading with his back to the pole
  { i: 5, at: ['face', -0.1], id: 'book21', kind: 'set', nd: ND },                                                 // the book set down open, face down
  { i: 6, at: { start: 0.0 }, id: 'spoon21', kind: 'spin', nd: ND },                                               // Mom spins round from the stove, spoon up
  { i: 6, at: ['close', -0.05], id: 'spoon21', kind: 'point', nd: ND },                                            // "Close it!": the spoon jabs at the book
  { i: 6, at: ['stands', 0.0], id: 'book21', kind: 'tap', nd: ND },                                                // he taps it: it wobbles, stays standing
  { i: 7, at: ['copies', 0.0], id: 'book21', kind: 'set', g: 0.8, nd: ND },                                        // Mia's yellow book: two tiny roofs
  { i: 7, at: ['dad', 0.1], id: 'heave21', kind: 'dad', dur: { next: -0.05 }, nd: ND },                            // Dad's shoulder in the family pole
  { i: 8, at: ['c', -0.08], id: 'card21', nd: ND },                                                                // the report card snapped up: "C"
  { i: 8, at: ['push', -0.1], id: 'cake21', dur: { to: ['forehead', 0.35] }, nd: ND },                             // the cake nudged with a forehead
  { i: 9, at: { start: 0.1 }, id: 'snore', dur: { to: ['grandma', -0.1] }, nd: ND },                               // Dad asleep against the wall
  { i: 9, at: ['grandma', 0.05], id: 'walker21', dur: { next: -0.05 }, nd: ND },                                   // Grandma's walker (tennis balls)
  { i: 10, at: { start: 0.2 }, id: 'clap', n: 6, g: 0.7, nd: ND },                                                // one-handed clapping guests
  { i: 10, at: ['cheek#1', 0.05], id: 'kiss', g: 1.1, nd: ND },                                                    // the sideways kiss, cheek to cheek
  { i: 11, at: ['dad', 0.1], id: 'snore', dur: { to: ['mia', -0.1] }, g: 0.8, nd: ND },                            // Dad asleep on the couch
  { i: 11, at: ['held', -0.1], id: 'heave21', kind: 'kids', dur: { next: -0.05 }, g: 0.7, nd: ND },                // Mia and I held our pole
  // ---- ACT 2: notch one, the kitchen, the hail, notch two, the flagpole, PUSH HARDER, notch three, I can't, back to back, CRACK ----
  { i: 12, at: ['nodded', 0.0], id: 'snore', dur: { to: ['the', -0.1] }, g: 0.45, nd: ND },                        // Mia nods off standing up (a tiny snore)
  { i: 12, at: ['pole', -0.05], id: 'skid21', dur: { to: ['slipped', 0.45] }, kind: 'skid', nd: ND },              // the pole skids off its notch: a scrape
  { i: 13, at: ['boom', 0.0], id: 'notch21', kind: 'notch', lead: 0.3, nd: ND },                                   // BOOM #2: NOTCH ONE (25 -> 30)
  { i: 14, at: ['cups', -0.25], id: 'kitchen21', nd: ND },                                                         // PLANT B (slow motion): cups, plates, the fruit bowl (offsets from the words below)
  { i: 15, at: ['shoved', -0.05], id: 'shove21', nd: ND },                                                         // Daniel throws his back into it: the pole thunks back
  { i: 15, at: ['shoved', -0.1], id: 'grunt15', kind: 'kid', g: 1.2, nd: ND },
  { i: 16, at: ['slippery', -0.05], id: 'hands21', nd: ND },                                                       // wet hands sliding on the shaft
  { i: 16, at: { start: 0.1 }, id: 'heave21', kind: 'crowd', dur: { to: ['slippery', -0.1] }, g: 0.7, nd: ND },    // the crews under king b in the hail
  { i: 17, at: ['boom', 0.0], id: 'notch21', kind: 'notch', lead: 0.3, nd: ND },                                   // BOOM #3: NOTCH TWO (30 -> 35)
  { i: 18, at: ['jammed', -0.1], id: 'drag21', dur: { to: ['now', -0.15] }, nd: ND },                              // the church flagpole dragged + wedged in (k 0 -> 1 by 'now')
  { i: 18, at: ['church', 0.05], id: 'clang21', kind: 'soft', nd: ND },                                            // the bell rope tugs the bell on the way
  { i: 18, at: ['now', -0.15], id: 'clang21', kind: 'jam', nd: ND },                                               // ...the pole goes IN: the bell CLANGS
  { i: 18, at: ['scraped', -0.35], id: 'scrape21', dur: { to: ['stone', 0.1] }, nd: ND },                          // roofs scraping the stone robes, shingles flying
  { i: 19, at: ['yelled', 0.0], id: 'mega21', nd: ND },                                                            // the Mayor's megaphone: click + feedback squeal
  { i: 19, at: ['more', 0.0], id: 'heave21', kind: 'crowd', dur: { to: ['split', -0.05] }, nd: ND },               // more poles, more weight: the town heaves
  { i: 19, at: ['weight', 0.0], id: 'groan21', dur: { to: ['split', -0.02] }, nd: ND },                            // the extra poles bow under the weight
  { i: 20, at: ['boom', 0.0], id: 'notch21', kind: 'notch', lead: 0.3, g: 1.05, nd: ND },                          // BOOM #4: NOTCH THREE (35 -> 40)
  { i: 21, at: { start: 0.05 }, id: 'shuffle21', dur: { to: ['mom', -0.05] }, nd: ND },                            // walking bent in half under the stone
  { i: 21, at: ['close', -0.05], id: 'spoon21', kind: 'sill', nd: ND },                                            // "Close your book!": the spoon taps the sill
  { i: 22, at: { start: 0.05 }, id: 'strain17', dur: { next: -0.05 }, g: 1.0, nd: ND },                            // Mia's arms shake: a held, wobbling strain
  { i: 22, at: ['i', -0.05], id: 'skid21', kind: 'slide', dur: { next: -0.05 }, nd: ND },                          // ...the pole starts to slide
  { i: 23, at: ['back', 0.0], id: 'bump21', nd: ND },                                                              // my back against hers
  { i: 23, at: ['pushed', -0.1], id: 'grunt15', kind: 'kid', g: 1.1, nd: ND },                                     // back to back, we pushed
  { i: 23, at: ['held', 0.0], id: 'thunk21', nd: ND },                                                             // ...it held: the slide stops dead
  { i: 24, at: ['then', 0.0], id: 'groan21', kind: 'poles', dur: { to: ['crack', -0.02] }, nd: ND },               // "Then..." every pole groaning
  // ---- ACT 3: bare hands, the fall, the book, STOP PUSHING, letting go, BONK, the sun, the hands ----
  { i: 25, at: { start: 0.0 }, id: 'crowd21', dur: { to: ['the', 0.0] }, nd: ND },                                 // bare hands on stone: screaming, sliding
  { i: 25, at: ['fall', 0.05], id: 'gasp', g: 0.9, nd: ND },                                                        // every face looks up
  { i: 26, at: ['standing', -0.05], id: 'memory19', g: 1.2, nd: ND },                                              // the 0.5 s flashback insert (the book in the mess)
  { i: 27, at: ['because', -0.1], id: 'realise21', nd: ND },                                                       // Daniel's eyes go wide
  { i: 28, at: { start: 0.0 }, id: 'run20', dur: { to: ['stop', -0.1] }, g: 0.9, nd: ND },                         // he sprints into the middle of Main Street
  { i: 28, at: ['onto', 0.0], id: 'murmur21', dur: { next: -0.05 }, nd: ND },                                      // the crowd stares: a confused murmur
  { i: 29, at: ['pulled', -0.05], id: 'pull21', nd: ND },                                                           // Dad yanks his broken pole out, pulls Mom + Mia back
  { i: 29, at: ['go', -0.05], id: 'letgo21', nd: ND },                                                              // everyone lets go: poles clatter, feet scuffle back
  { i: 32, at: ['mayor', -0.05], id: 'plink21', nd: ND },                                                           // ONE pebble bounces off the Mayor's top hat
  { i: 32, at: ['dust', -0.1], id: 'settle21', dur: { to: ['then', 0.0] }, nd: ND },                               // the dust settles (a last soft hiss, thinning)
  { i: 32, at: ['sunshine', -0.2], id: 'sun21', nd: ND },                                                           // first sunshine ever: a warm air swell
  { i: 33, at: ['apart', 0.0], id: 'sigh21', nd: ND },                                                              // townsfolk lean on the stone and each other: relieved sighs
  { i: 33, at: ['the', 0.05], id: 'mailbox21', kind: 'out', nd: ND },                                               // Mr. Gary climbs out of his mailbox
  { i: 34, at: ['open', -0.1], id: 'book21', kind: 'set', nd: ND },                                                 // Mom sets the book face down herself
  { i: 35, at: ['leaning', -0.1], id: 'bump21', kind: 'stone', g: 0.7, nd: ND },                                    // Daniel + Mia lean back to back on a stone robe
];
const ACT_CUES = 'ignore';
// ---------------------------------------------------------------------------------------------------------------------
let S = null;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function shotEnd(H, j) { return j + 1 < H.TIMING.timing.length ? H.shotStart(j + 1) : H.TOTAL; }
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
function wordT(H, i, w) { // H.W, but a word the voice does not have is reported (it would silently fall to mid-line)
  const [wn, n] = w.split('#'), key = norm(wn), hits = (H.L(i).words || []).filter(o => norm(o.w) === key);
  if (!hits.length || (n !== undefined && !hits[+n])) S.missingWords.push(`${i}:${w}`);
  return H.W(i, w);
}
function wordEnd(H, i, w) { const [wn, n] = w.split('#'), key = norm(wn), hits = (H.L(i).words || []).filter(x => norm(x.w) === key), o = hits[+(n || 0)];
  if (!o) { S.missingWords.push(`${i}:${w}(end)`); return H.L(i).end; } return o.e ?? (o.s + 0.3); }
function anchor(E, H, i, a) {
  if (a === undefined || a === null) return H.L(i).start;
  if (typeof a === 'number') return H.at(i, a);
  if (typeof a === 'string') return wordT(H, i, a);
  if (Array.isArray(a)) return anchor(E, H, i, a[0]) + a[1];
  if (a.word !== undefined) return wordT(H, a.line ?? i, a.word) + (a.dt || 0);
  if (a.we !== undefined) return wordEnd(H, a.line ?? i, a.we) + (a.dt || 0);
  const j = a.line ?? i;
  if (a.next !== undefined) return shotEnd(H, j) + a.next;
  if (a.start !== undefined) return H.shotStart(j) + a.start;
  if (a.end !== undefined) return H.L(j).end + a.end;
  return H.L(i).start;
}

// ---------------------------------------------------------------------------------------------------------------------
// THE SCHEDULE (pure in the words): the gate on the user's music track, the rise, the pure silence, the voice windows
// the Leaners' story keys: kings21's own (SET.K21.keys) when the rig is built, else the same words read here (kings21 L76)
function keysOf(E, H) {
  if (E.SET && E.SET.K21 && E.SET.K21.keys) return E.SET.K21.keys;
  const W = (i, w) => wordT(H, i, w);
  return { demo: W(3, 'boom'), n1: W(13, 'boom'), n2: W(17, 'boom'), n3: W(20, 'boom'), fall0: W(25, 'began'), bonk: W(30, 'bonk'),
    crack: [W(24, 'crack'), W(24, 'crack#1'), W(24, 'crack#2')], lace0: W(35, 'nights'), lace1: W(36, 'tag') };
}
function schedule(E, H) {
  const W = (i, w) => wordT(H, i, w), TM = H.TIMING.timing, ss = j => H.shotStart(j), K = keysOf(E, H);
  // the music (the user's track): [from, to, kind]; between them it is DROPPED. kind: 'tense' (the middle), 'rise' (23-29:
  // +0 -> +3 dB), 'warm' (line 32's sunshine to the end: a slow 1.5 s fade-in). Hard cuts before the hits ('cut' = 15 ms).
  const mus = [
    [0, W(3, 'boom') - 0.32, 'open'],               // frame 0 mid-push ... "Every time we slip..." DROPPED for the slip + BOOM #1
    [W(3, 'it') - 0.08, W(12, 'the') - 0.06, 'tense'],   // "It gets smaller." ... "The pole slipped." DROPPED (creak only) -> BOOM #2
    [ss(14), W(16, 'the') - 0.06, 'tense'],         // the kitchen mess ... "The bakery's pole snapped." DROPPED -> BOOM #3
    [ss(18), W(19, 'they') - 0.06, 'tense'],        // the flagpole, PUSH HARDER ... "They split." DROPPED -> BOOM #4
    [ss(21), W(22, 'i') - 0.06, 'tense'],           // bent in half ... "I can't." DROPPED
    [ss(23), W(24, 'then') - 0.04, 'rise'],         // back to back (rising) ... "Then... CRACK CRACK CRACK" DROPPED
    [W(24, 'pole') - 0.05, W(30, 'bonk') - 0.03, 'rise'],   // pole after pole ... rising through 25-29, the fall ... CUT TO NOTHING for the BONK
    [W(32, 'then') - 0.3, H.TOTAL + 1, 'warm'],     // "Then... our first sunshine." to the end (soft)
  ].filter(w => w[1] - w[0] > 0.1);
  const rise = [ss(23), ss(29), 3.0];               // the rise: +0 dB at line 23 -> +3 dB by line 29 (then held to the BONK)
  // silences: 'pure' = EVERYTHING off (fx, beds, cut thumps, music): the 0.8 s after the BONK (the clang rings under the word)
  const bonkEnd = Math.max(wordEnd(H, 30, 'bonk') + 0.1, K.bonk + 0.28);
  const sw = [[bonkEnd, ss(31) - 0.02, 'pure']].filter(w => w[1] - w[0] > 0.05);
  // the voice: the megaphone layer under "PUSH HARDER!" (a parallel copy, bandpassed + driven, + a street slap) and the stone
  // echo under "STOP PUSHING! Let them fall... onto EACH OTHER!" (Daniel shouting up at the kings). The words are the user's.
  const mega = [W(19, 'push') - 0.03, wordEnd(H, 19, 'harder') + 0.08];
  const echo = [W(28, 'stop') - 0.02, wordEnd(H, 28, 'other') + 0.05];
  return { mus, rise, sw, mega, echo, bonkEnd };
}
const inW = (ws, t, kinds) => ws.some(w => t >= w[0] && t < w[1] && (!kinds || kinds.includes(w[2])));

function setup(E, H) {
  S = { cues: [], report: [], missingWords: [], ms: 0 };
  const orig = H.push; S.actCues = [];
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats && ACT_CUES !== 'keep') { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    return orig(t, id, o);
  };
  S.K = schedule(E, H); S.keys = keysOf(E, H);
  for (const c of OBJ) { const g = anchor(E, H, c.i, c.at); S.cues.push({ c, nd: true, g, t: g - (c.lead || 0), src: '-' }); }
}
export function dry(E, H) {
  const T0 = performance.now();
  try { if (!S) setup(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
// the bed: exterior = the creak (level = notches passed; 4 = the fall) until the BONK; interiors none; after it: calm / sun / night
export function ambience(E, H, st) {
  if (!S) setup(E, H);
  const lk = E.curLookName || '', i = H.i, t = H.t, K = S.keys, tag = (E.CUR && E.CUR.tag) || '';
  const room = H.indoor || lk === 'froom' || (i === 9 && tag === 'sleep') || (i === 11 && tag === 'couch');
  const lvl = t >= K.fall0 ? 4 : t >= K.n3 ? 3 : t >= K.n2 ? 2 : t >= K.n1 ? 1 : 0;
  let k;
  if (room) k = /^fnight/.test(lk) ? 'c21_nroom' : 'c21_room';
  else if (t < K.bonk) k = (/^fstorm/.test(lk) ? 'c21_storm_' : /^fnight/.test(lk) ? 'c21_night_' : 'c21_dusk_') + lvl;
  else k = /^fsun/.test(lk) ? 'c21_sun' : /^fnight/.test(lk) ? 'c21_night2' : 'c21_calm';
  if (inW(S.K.sw, t)) k = 'c21_off';
  st.amb = k; st.lake = false; st.crowd = ''; st.fire = false;
}

export function beats(E, H) {
  if (!S) return;
  S.inBeats = true;
  const K = S.K, LOG = S.report, TM = H.TIMING.timing, R = (E.SET && E.SET.K21) || { events: [], pieces: [], sched: {} }, KK = S.keys;
  if (!E.SET || !E.SET.K21) console.warn('cues.js: SET.K21 (kings21) missing: no rig cues (pieces, pole splits)');
  const CUTL = (E.CUTS && E.CUTS.length) ? E.CUTS : null;
  const hardNear = (t, tol) => { let best = null; if (CUTL) for (const c of CUTL) if (!c.dis && Math.abs(c.t - t) < tol && (!best || Math.abs(c.t - t) < Math.abs(best.t - t))) best = c; return best; };
  const W = (i, w) => wordT(H, i, w);
  const lineOf = t => { let j = 0; while (j + 1 < TM.length && t >= TM[j + 1].start - 0.15) j++; return j; };
  const nearWord = t => { const j = lineOf(t); let best = null; for (const k of [j - 1, j, j + 1]) for (const o of (TM[k] && TM[k].words) || []) if (!best || Math.abs(o.s - t) < Math.abs(best.s - t)) best = { ...o, i: k }; return best; };
  const log = (t, id, o, why) => { const nw = nearWord(t); LOG.push({ t: +t.toFixed(3), id, kind: o.kind, line: o.line ?? lineOf(t), key: o.key || '', word: nw ? `${nw.i}:${norm(nw.w)}@${nw.s.toFixed(2)}` : '', status: why || 'pushed' }); };
  const put = (t, id, o = {}, key = '', why) => { const { line, ...p } = o; H.push(t, id, p); log(t, id, { ...o, key }, why); };
  const mute = (t, w = 0.15) => H.push(t, 'cutmute17', { w });
  const pureAt = t => inW(K.sw, t, ['pure']);
  const r3 = x => +x.toFixed(3);
  // an exterior hit whose tail would run on into the next INTERIOR shot ends with its shot (audio.py 'cut' + a 0.12 s fade): the
  // only notch one runs straight into an interior (line 14, the kitchen); the other hits are followed by exteriors
  const ROOMS = [H.shotStart(14)];
  const extCut = t => { const nx = ROOMS.find(x => x > t && x - t < 5); return nx ? { cut: r3(nx - t) } : {}; };

  // ---- the schedule (one event; audio.py s21_finish gates the user's track, the rise, the pure silence, the voice layers) ----
  put(0, 'push21', { mus: K.mus.map(w => [r3(w[0]), r3(w[1]), w[2]]), rise: K.rise.map(r3), sw: K.sw.map(w => [r3(w[0]), r3(w[1]), w[2]]),
    mega: K.mega.map(r3), echo: K.echo.map(r3), line: 0 }, `schedule: ${K.mus.length} music windows, ${K.sw.length} silences`);
  for (const w of K.mus) { log(w[0], `music on (${w[2]})`, { key: 'gate' }, 'schedule'); log(w[1], 'music off', { key: 'gate' }, 'schedule'); }
  for (const w of K.sw) { log(w[0], `silence(${w[2]}) ${(w[1] - w[0]).toFixed(2)} s`, { key: 'from' }, 'schedule'); log(w[1], 'silence end', { key: 'to' }, 'schedule'); }
  log(K.mega[0], 'voice: megaphone layer', { key: 'mega' }, 'schedule'); log(K.echo[0], 'voice: stone echo layer', { key: 'echo' }, 'schedule');

  // ---- THE LEANERS (SET.K21.events: kings21's own times, every one keyed to a word) ----
  // the notch BOOMs are the OBJ cues on the spoken BOOM (the rig's hard stop of king b lands on that word: K21 'notch' b);
  // here: the stone pieces cracking off and landing, the pole splits, the fall, the BONK, the hands lacing.
  const ev = R.events;
  const pieceHit = { TipL3: 'swing21', ElbowL: 'bakery21', Jewel: 'chimney21' };
  for (const e of ev) {
    if (e.id === 'snap') put(e.t, 'snapst21', { kind: e.piece === 'Jewel' ? 'jewel' : 'stone', line: lineOf(e.t) }, `K21 snap ${e.piece}`, 'rig (stone piece cracks off)');
    else if (e.id === 'hit' && pieceHit[e.piece]) put(e.t - 0.02, pieceHit[e.piece], { ...extCut(e.t - 0.02), line: lineOf(e.t) }, `K21 hit ${e.piece}`, 'rig (piece lands)');
    else if (e.id === 'hit' && /:road$/.test(e.piece)) put(e.t, 'jewelroad21', { line: lineOf(e.t) }, `K21 hit ${e.piece}`, 'rig (bounces on the road)');
  }
  // the falling pieces: a heavy stone whoosh from release to impact
  for (const pc of R.pieces || []) { const t0 = pc.tRel ?? pc.tSnap, d = pc.tHit - t0; if (d > 0.15 && !pureAt(pc.tHit)) put(t0, 'drop21', { dur: r3(d), line: lineOf(t0) }, `K21 piece ${pc.name} release`, 'rig (falling piece)'); }
  // the pole splits (SET.K21.sched: BAKERY = W(16,'snapped'); the extra poles = W(19,'split') (+0.18); the three CRACKs =
  // W(24,'crack#0..2'); the chain W(24,'pole') .. W(25,'pushed'); TOWNHALL = W(25,'snapped'))
  const crackT = KK.crack.map(x => +x.toFixed(3));
  for (const [key, t] of Object.entries(R.sched).sort((a, b) => a[1] - b[1])) {
    const isCrack = crackT.some(c => Math.abs(c - t) < 0.002);
    const kind = key === 'BAKERY' ? 'snap' : /^MORE/.test(key) ? 'extra' : key === 'TOWNHALL' ? 'last' : isCrack ? 'crack' : 'chain';
    put(t, 'polesnap21', { kind, g: kind === 'chain' ? 0.75 : 1, line: lineOf(t) }, `K21 sched ${key}`, 'rig (pole split)');
  }
  // the fall: W(25,'began') -> BONK, the slow-motion whoosh + the stone groaning, cut dead ON the BONK
  put(KK.fall0, 'fall21', { dur: r3(KK.bonk - KK.fall0), line: 25 }, "K21 fall0 = W(25,'began')", 'rig (the fall)');
  // BONK: the clang rings under the spoken word and is CUT at the pure silence (audio.py 'cut': its tail must not come back after it)
  put(KK.bonk - 0.01, 'bonk21', { cut: r3(K.bonkEnd - (KK.bonk - 0.01)), line: 30 }, "K21 bonk = W(30,'bonk')", 'rig (BONK)');
  // the hands lacing (the rig: W(35,'nights') -> W(36,'tag')): a soft stone grind under "...I swear... the kings hold hands.", faded
  // out by the last line's start: THE FINAL LINE IS DRY (the voice, the music and the night bed only)
  const lend = H.shotStart(36) - 0.05; put(KK.lace0, 'lace21', { dur: r3(lend - KK.lace0), line: 35 }, "K21 lace0 W(35,'nights') .. line 36 start", 'rig (hands lacing)');
  // the kitchen mess offsets (slow motion 0.6x from W(14,'cups')): the cups, then the plates, then everything
  const kitT = W(14, 'cups') - 0.25;
  const kq = S.cues.find(q => q.c.id === 'kitchen21'); if (kq) Object.assign(kq.c, { p1: r3(W(14, 'plates') - kitT), p2: r3(W(14, 'everything') - kitT), p3: r3(W(14, 'fell') - kitT) });

  // ---- non-diegetic: the crash-in whooshes, read off the cut list's crash beats ----
  const crash = [];
  for (const g of (E.SEGS || [])) for (const b of g.beats || []) if (b.dolly !== undefined && b.dolly < 0.8 && (b.dur ?? 0.5) <= 0.3 && b.T !== undefined) crash.push({ T: b.T, dur: b.dur ?? 0.25 });
  for (const b of crash.sort((x, y) => x.T - y.T)) { const pk = b.T + 0.5 * b.dur; if (pureAt(pk)) continue; put(pk - 0.14, 'zoom', { g: 0.55, line: lineOf(pk) }, 'crash-in', 'crash-in (cut list)'); }
  // the big hits own their cut: the engine's cut thump (and its air lead-in) on a hard cut within 0.35 s is dropped
  const big = [[3, 'boom'], [13, 'boom'], [17, 'boom'], [20, 'boom'], [24, 'crack'], [24, 'crack#1'], [24, 'crack#2'], [30, 'bonk'], [13, 'crushed'], [17, 'flattened'], [20, 'knocked'], [16, 'snapped'], [25, 'snapped']];
  for (const [i, w] of big) { const t = W(i, w), c = hardNear(t, 0.35); if (c) mute(c.t, 0.06); }
  for (const c of CUTL || []) if (pureAt(c.t + 0.01)) mute(c.t, 0.05);

  // ---- the word cues ----
  const PASS = ['kind', 'g', 'n', 'pre', 'p1', 'p2', 'p3', 'cut'];
  const opts = (c, q) => { const o = {}; for (const k of PASS) if (c[k] !== undefined) o[k] = c[k];
    if (c.dur !== undefined) o.dur = typeof c.dur === 'number' ? c.dur : +Math.max(0.1, anchor(E, H, c.i, c.dur.to ?? c.dur) - q.g).toFixed(3);
    if (c.lead) o.pre = c.lead;
    return o; };
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = { ...opts(c, q), line: c.i }, key = `${JSON.stringify(c.at)}`;
    if (pureAt(q.t)) { log(q.t, c.id, { ...base, key }, 'NOT PUSHED: in a pure silence'); skipped++; continue; }
    put(q.t, c.id, (c.id === 'notch21' ? { ...base, ...extCut(q.t) } : base), key, 'pushed (word)');
  }
  LOG.sort((a, b) => a.t - b.t);
  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND21 = LOG; window.SND_REPORT = LOG; window.SND_MISSING_WORDS = [...new Set(S.missingWords)]; window.SND_MS = Math.round(S.ms || 0);
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + [...new Set(S.missingWords)].join(' '));
  if (skipped) console.log(`cues.js: ${skipped} cues not placed: ` + LOG.filter(r => r.status.startsWith('NOT')).map(r => `${r.line}:${r.id}`).join(' '));
}
