// s22 "We Sleep Standing Up" - SOUND CUES (the sound part; s21's cues.js is the model: its anchors, gating, report).
// The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz and writes one ambience bed per run of frames with
// the same `st.amb`, and the r8 cut sounds (a cut_hit thump + a cut_air lead-in on every hard cut). This file adds:
//   WALKS / walkSteps   THE LONG MAN'S FOOTSTEPS: every plant of his walks (the acts' word-keyed LM.walkPose configs), while the
//                       sub-shot that stages the walk is on screen: 'near' = a BOOM (up Main Street at the lens), 'in' = through
//                       the bedroom wall (a muffled thud + our window jingling in its frame). Plus word steps (far / mid / in).
//   ambience(E, H, st)  per frame: the bed of the place (src/audio.py s22_amb): c22_night (crickets, wind, a far glass jingle),
//                       c22_room (the bedroom at night: room tone, crickets through the window, the boards creaking), c22_hush
//                       (lines 18-19: room tone only, one cricket), c22_day, c22_dusk, c22_dawn, c22_sun (the sunrise: birds),
//                       c22_fly (wind over the rooftops), c22_flyhush (the stone from above, the reveal: thin air), c22_fire
//                       (the bonfire crackling), c22_off (the pure silence).
//   beats(E, H)         once, after the dry run: 'stand22' (the schedule: the gate on the USER'S TRACK music/user_bg.wav, the
//                       silences), the story sounds on WORDS (OBJ), the Long Man's steps (WALKS), the crash-in whooshes (read
//                       off the cut list's crash beats), the cut-thump mutes under the big hits, and the report (window.SND22:
//                       every cue with its line, the nearest word and its time; src/snd22_report.js prints it).
//
// THE SOUND IN ONE LINE (SCRIPT.md "Sound design note" + the brief): night = crickets + wind + slow distant THUD steps + a glass
// jingle; every step of the Long Man near the lens is a BOOM; "tik" on every tap (12, 32); the window SMASH (15) and the huge
// glass explosion on CRASH (20) with the shards; the grab whoosh (0, 8, 20), the yank (21); wind over the rooftops in the flight;
// the squeeze creak (24), the release + the fall + the awning BOING (30); the stone scratching (31); the bonfire (34); sunrise birds
// (12); the last line DRY (voice, music, bed). MUSIC = the user's track only (the house format), flat ~10 dB under the voice where
// it plays, DROPPED for the night grabs (8, 11-12, 15), near-silence 18-19 (the head at the glass), back HARD on CRASH (20), cut to
// a tense silence from "One crooked word" (26) through the recap (27, with 0.6 s of pure silence before "They were lying."), back on
// the shout (28), dropped for the landing and the scratch, soft for the paint, dropped for the tap, warm from the bonfire to the end.
//
// HOW IT IS AUTHORED: every cue is tied to a WORD of the voice (build/timing.json: W(line, 'word')), a line / shot start, or a rig
// event that the staging itself keys to words (the Long Man's walk t0's are word times in the acts). NEVER absolute seconds:
// re-running the voice install re-times every cue. cues.js OWNS THE SOUND (cues an act pushes in events(H) are not mixed).

const ND = true;
// ---------------------------------------------------------------------------------------------------------------------
// WORD cues, per line (0-based = timing.json i). at: 'word' | 'word#n' (n-th occurrence, 0-based) | ['word', dt] | number
// (fraction of the voiced line) | { start: dt } (the line's shot start) | { end: dt } (the line's last word end) | { next: dt }
// (the next line's shot start) | { we: 'word', dt } (a word's END) | { line, word, dt }. dur: number | { to: anchor }.
// lead: starts `lead` s before its anchor (its peak lands on the anchor). Extra fields (kind, g, n, ...) pass to audio.py.
const OBJ = [
  // ---- ACT 1: the hook, the rule, the boards, the gags, the stone, the Mayor, the bedroom, Monday, the morning, Tuesday ----
  { i: 0, at: { start: 0.0 }, id: 'presence22', dur: { to: ['takes', 0.0] }, nd: ND },                           // frame 0: his weight over the house (a low swell)
  { i: 0, at: { start: 0.0 }, id: 'slide22', dur: { to: ['takes', -0.02] }, kind: 'sill', nd: ND },              // the long fingers sliding over the sill, the sash rattling
  { i: 0, at: ['takes', -0.04], id: 'grab22', kind: 'board', nd: ND },                                            // "takes": the board ripped off the wall, out through the window
  { i: 1, at: ['slide', -0.05], id: 'slide22', dur: { to: ['out', 0.1] }, kind: 'sill', g: 0.85, nd: ND },       // "slide through windows": fingers over the sill
  { i: 1, at: ['pull', -0.02], id: 'grab22', kind: 'pull', g: 0.7, nd: ND },                                     // "pull you out": a quick drawing-out whoosh
  { i: 2, at: { start: 0.05 }, id: 'snore', dur: { to: ['we', -0.1] }, g: 0.8, nd: ND },                         // the neighbours' dad asleep upright, moustache flapping
  { i: 2, at: ['ever', 0.15], id: 'step22', kind: 'far', g: 0.8, nd: ND },                                        // a slow distant THUD outside (the town's night)
  { i: 2, at: ['strapped', -0.05], id: 'buckle22', kind: 'creak', nd: ND },                                       // the leather straps creak as the family breathes
  { i: 3, at: ['dog', -0.05], id: 'dog22', kind: 'grumble', nd: ND },                                            // the grumpy dog on its tiny board: a low grumble
  { i: 3, at: ['tiny', 0.0], id: 'board22', kind: 'tiny', nd: ND },                                              // its tiny board knocks the wall
  { i: 3, at: ['babies', -0.05], id: 'baby22', dur: { to: { end: 0.3 } }, nd: ND },                               // the babies kicking in their hanging backpacks: coos, hooks creaking
  { i: 4, at: ['carved', -0.1], id: 'brush22', dur: { to: { next: -0.1 } }, nd: ND },                             // the Mayor's servants scrubbing the stone (wet brush strokes)
  { i: 5, at: ['his', 0.4], id: 'pat22', nd: ND },                                                                // his hand lands on the gold board (act1 reach ramp 'his' + 0.4)
  { i: 5, at: ['gold', 0.0], id: 'gleam22', nd: ND },                                                             // ...gold: a little gleam
  { i: 6, at: ['board', -0.05], id: 'board22', kind: 'creak', g: 0.8, nd: ND },                                   // Mia's board creaks as she shifts in her sleep
  { i: 7, at: ['green', -0.1], id: 'flies22', dur: { to: { next: -0.05 } }, nd: ND },                             // the green fuzzy loaf: flies buzzing round it
  { i: 7, at: ['fresh', -0.05], id: 'squish22', nd: ND },                                                         // "Fresh today!": the loaf shoved forward, a fuzzy squish
  { i: 8, at: ['later', 0.1], id: 'step22', kind: 'far', nd: ND },                                                // an hour later: his step over the square
  { i: 8, at: { start: 0.0 }, id: 'slide22', dur: { to: ['pulled', -0.02] }, kind: 'sill', nd: ND },              // the hand slides in the baker's window (act1: u eased ST(8) .. 'pulled')
  { i: 8, at: ['pulled', -0.04], id: 'grab22', kind: 'board', nd: ND },                                           // pulled out, board and all
  { i: 8, at: ['board', -0.02], id: 'grab22', kind: 'pull', g: 0.8, nd: ND },                                     // the arm drawn back out of the window (act1: u 0.6 -> 0 from 'board')
  { i: 8, at: ['board', 0.1], id: 'hat22', nd: ND },                                                              // his hat floats down (a soft flutter)
  { i: 9, at: ['strap', -0.1], id: 'strap22', kind: 'flap', nd: ND },                                             // the Mayor holds up the snapped strap: it flaps
  { i: 9, at: ['then', 0.0], id: 'banner22', nd: ND },                                                            // TRIPLE STRAPS: the banner unrolls
  { i: 9, at: ['sold', 0.1], id: 'coins19', kind: 'palm', nd: ND },                                               // ...sold: coins into the Mayor's palm
  { i: 10, at: ['board', -0.1], id: 'rattle22', dur: { to: { end: 0.2 } }, nd: ND },                              // Mia's board rattles against the wall while she shakes
  { i: 11, at: ['snapped', -0.02], id: 'strap22', kind: 'snap', nd: ND },                                         // the strap SNAPS (leather crack + the buckle flying)
  { i: 11, at: ['snapped', 0.48], id: 'floor22', kind: 'fall', nd: ND },                                          // he lands flat on the floor (strapFall22: 0.5 s after the snap)
  // ---- ACT 2: the tap, the sun, the theory, Wednesday, Thursday, the floor, the head, Yep, CRASH, the flight, the squeeze ----
  { i: 12, at: ['tapped', 0.05], id: 'tik22', kind: 'glass', nd: ND },                                           // ONE fingertip on Mia's window (the touch: tapped + 0.05)
  { i: 12, at: ['sun', -0.2], id: 'sun22', nd: ND },                                                              // the sunrise floods in: a warm swell
  { i: 13, at: ['boards', 0.0], id: 'board22', kind: 'creak', g: 0.6, nd: ND },                                   // the empty board above him
  { i: 14, at: ['yelled', -0.15], id: 'sash22', nd: ND },                                                         // the friend's dad shoves his window up, leans out
  { i: 14, at: ['wednesday', 0.3], id: 'step22', kind: 'far', g: 0.8, nd: ND },                                   // the night: a far step
  { i: 15, at: ['smashed', -0.02], id: 'smash22', kind: 'out', g: 1.1, nd: ND },                                          // "His window smashed.": the glass bursts OUT, shards on the street
  { i: 15, at: ['straps', -0.05], id: 'buckle22', kind: 'swing', dur: { to: { next: -0.05 } }, nd: ND },          // the empty buckled straps swinging on the brackets
  { i: 16, at: ['shouted', -0.1], id: 'mega21', nd: ND },                                                         // the Mayor's megaphone: click + feedback
  { i: 16, at: ['seven', -0.05], id: 'hit', g: 0.55, nd: ND },                                                    // the pan lands on the 7th empty window
  { i: 17, at: ['night', 0.2], id: 'step22', kind: 'far', nd: ND },                                               // that night: he is out there
  { i: 17, at: { start: 0.6 }, id: 'buckle22', kind: 'open', nd: ND },                                            // Daniel's hands reach Mia's buckle (act2 reach ST(17)+0.2 .. +0.7): clicks, the strap out
  { i: 17, at: ['mia', -0.1], id: 'floor22', kind: 'lie', nd: ND },                                               // the cut to them flat on the floorboards (act2 'lie' sub from 'mia')
  { i: 17, at: ['window', 0.1], id: 'step22', kind: 'mid', g: 0.85, nd: ND },                                     // ...closer
  { i: 18, at: ['thud', -0.02], id: 'step22', kind: 'in', g: 1.25, nd: ND },                                      // "Thud.": right outside the wall (the glass jingles)
  { i: 18, at: ['filled', -0.1], id: 'glass22', kind: 'press', dur: { to: ['moved', 0.0] }, nd: ND },             // the head fills the glass: the pane creaks, a slow breath fogs it
  { i: 18, at: ['moved', 0.2], id: 'step22', kind: 'in', g: 0.7, nd: ND },                                        // ...and moved on (steps going away)
  { i: 18, at: { end: 0.5 }, id: 'step22', kind: 'far', g: 0.6, nd: ND },
  { i: 20, at: ['crash', -0.02], id: 'smash22', kind: 'in', g: 1.35, nd: ND },                                             // CRASH: the window explodes INWARD, shards over the floor
  { i: 20, at: ['black', -0.3], id: 'slide22', kind: 'reach', dur: { to: ['grabbed', 0.0] }, nd: ND },            // the black fingers reach down past the sill (act2: eased 'black' -0.3 .. +0.25)
  { i: 20, at: ['grabbed', 0.0], id: 'grab22', kind: 'close', nd: ND },                                           // the hand closes round her (cloth, the fingers' creak)
  { i: 20, at: ['grabbed', 0.12], id: 'gasp1', g: 1.1, nd: ND },                                                  // Mia's gasp
  { i: 20, at: ['grabbed', 0.35], id: 'grab22', kind: 'lift', g: 0.8, nd: ND },                                   // ...off the floor (bedHold: closed in 0.35 s, THEN the lift)
  { i: 21, at: ['grabbed', -0.02], id: 'grab22', kind: 'ankle', nd: ND },                                         // Daniel grabs her ankle (a cloth grab)
  { i: 21, at: ['yanked', -0.05], id: 'yank22', nd: ND },                                                         // YANKED up over the rooftops: a huge upward rush
  { i: 22, at: ['nobody', -0.05], id: 'board22', kind: 'creak', g: 0.5, nd: ND },                                 // a neighbour's board creaks (nobody moves)
  { i: 24, at: ['squeezed', -0.1], id: 'squeeze22', nd: ND },                                                     // the fingers SQUEEZE: a slow creaking groan
  { i: 24, at: ['my', 0.0], id: 'slip22', dur: { to: { end: 0.15 } }, nd: ND },                                    // his hands slipping down her ankle
  // ---- ACT 3: the flashback, the stone from above, the recap, TELL THE TRUTH, the release, the scratch, the tap, the bonfire, the beds ----
  { i: 25, at: { start: 0.0 }, id: 'memory19', g: 1.1, nd: ND },                                                  // into the 0.5 s flashback (the floor, the reach past him)
  { i: 25, at: { start: 0.05 }, id: 'slide22', kind: 'reach', dur: { to: ['he', -0.05] }, g: 0.7, nd: ND },
  { i: 26, at: ['glowed', -0.05], id: 'glow22', nd: ND },                                                         // the crooked DOWN glows white (soft shimmer)
  { i: 27, at: ['they', -0.1], id: 'realise21', g: 1.1, nd: ND },                                                // Daniel gets it: a soft rising shimmer
  { i: 28, at: ['mia', -0.02], id: 'hit', g: 0.8, nd: ND },                                                       // the shout: the music comes back on a low hit
  { i: 29, at: ['really', 0.0], id: 'squeeze22', kind: 'tremble', nd: ND },                                       // the fingers tremble...
  { i: 30, at: ['opened', -0.08], id: 'release22', nd: ND },                                                      // ...and OPEN (the creak of the joints letting go)
  { i: 30, at: ['dropped', -0.1], id: 'fall22', dur: { to: ['awning', 0.0] }, nd: ND },                            // the fall: the wind in their ears, rising
  { i: 30, at: ['awning', 0.0], id: 'awning22', nd: ND },                                                         // BOING: onto the striped awning (the bounce + the dent: W(30,'awning'))
  { i: 31, at: ['scratched', -0.05], id: 'scratch22', dur: { to: ['underneath', 0.0] }, nd: ND },                 // the thumbnail scraping the paint, flakes falling
  { i: 31, at: ['underneath', 0.0], id: 'glow22', kind: 'reveal', g: 0.8, nd: ND },                               // the real carving: AT NIGHT, IF YOU LIE
  { i: 32, at: ['yawned', -0.1], id: 'nightcap22', nd: ND },                                                      // the Mayor's waving hand (a sleeve swish)
  { i: 32, at: ['tap', 0.05], id: 'tik22', kind: 'shoulder', g: 2.0, nd: ND },                                            // TAP: one black finger on his shoulder (touch: tap + 0.05)
  { i: 33, at: ['okay', -0.05], id: 'swish', g: 0.8, nd: ND },                                                    // hands up!
  { i: 33, at: ['the', 0.0], id: 'away22', nd: ND },                                                              // the finger slides away into the dark (act3 'away' sub from 'the')
  { i: 34, at: { start: 0.0 }, id: 'whoomp22', nd: ND },                                                          // the bonfire flares up as the boards go on
  { i: 34, at: ['board', -0.1], id: 'boards22', nd: ND },                                                         // every board thrown on (wooden clatter into the fire)
  { i: 34, at: ['every', 0.0], id: 'bark', n: 2, g: 0.75, nd: ND },                                               // the dog running happy circles
  { i: 34, at: ['lay', -0.05], id: 'blanket', nd: ND },                                                           // under the covers in real beds
  { i: 35, at: ['the', -0.4], id: 'step22', kind: 'in', g: 0.6, nd: ND },                                         // the Long Man walks right past (outside the window)
];
const ACT_CUES = 'ignore';
// ---------------------------------------------------------------------------------------------------------------------
let S = null;
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
function shotEnd(H, j) { return j + 1 < H.TIMING.timing.length ? H.shotStart(j + 1) : H.TOTAL; }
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
// THE SCHEDULE (pure in the words): the gate on the user's music track and the silences
function schedule(E, H) {
  const W = (i, w) => wordT(H, i, w), ss = j => H.shotStart(j);
  // the music (the user's track): [from, to, kind]; between them it is DROPPED. kind: 'open' (frame 0), 'tense', 'hit' (back
  // HARD on a word: no fade-in), 'soft' (-3 dB), 'warm' (a slow 1.5 s fade-in). Every drop is a 15 ms cut just before its hit.
  const mus = [
    [0, ss(8) - 0.04, 'open'],                                  // the hook ... the green bread. DROPPED for the bakery grab (8)
    [ss(9) - 0.02, W(11, 'snapped') - 0.05, 'tense'],           // the morning, the triple straps, Tuesday. DROPPED on the strap snap
    [W(12, 'sun') - 0.2, W(15, 'smashed') - 0.05, 'warm'],      // the sunrise (relief), the theory, Wednesday. DROPPED for the SMASH
    [ss(16) - 0.02, W(18, 'thud') - 0.06, 'tense'],             // Thursday, the seven windows, the floor. NEAR-SILENCE 18-19 (the head)
    [W(20, 'crash') - 0.01, W(26, 'one') - 0.08, 'hit'],        // back HARD on CRASH ... the flight. TENSE SILENCE from "One crooked word"
    [W(28, 'mia') - 0.02, W(30, 'awning') - 0.04, 'hit'],       // back on the shout ... the fall. DROPPED for the awning BOING
    [W(31, 'underneath') - 0.1, W(32, 'tap') - 0.06, 'soft'],   // AT NIGHT, IF YOU LIE ... the Mayor's lie. DROPPED for the tap
    [W(33, 'the') - 0.1, H.TOTAL + 1, 'warm'],                  // the finger slides away ... the bonfire, the beds, to the end
  ].filter(w => w[1] - w[0] > 0.1);
  // silences: 'pure' = everything but the voice off (fx, beds, cut thumps, music): the beat before "They were lying."
  const sw = [[wordEnd(H, 27, 'down') + 0.04, W(27, 'they#1') - 0.03, 'pure']].filter(w => w[1] - w[0] > 0.1);
  // the beds' hush windows (by time, read by ambience): the head at the glass + Yep (18-19), the stone from above + the recap
  const hush = [[W(18, 'thud') + 0.4, ss(20), 'room'], [W(26, 'one') - 0.08, ss(28), 'fly']];
  return { mus, sw, hush };
}
const inW = (ws, t, kinds) => ws.some(w => t >= w[0] && t < w[1] && (!kinds || kinds.includes(w[2])));

function setup(E, H) {
  S = { cues: [], report: [], missingWords: [], missingWalks: [], ms: 0, steps: [] };
  const orig = H.push; S.actCues = [];
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats && ACT_CUES !== 'keep') { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    return orig(t, id, o);
  };
  S.K = schedule(E, H);
  for (const c of OBJ) { const g = anchor(E, H, c.i, c.at); S.cues.push({ c, nd: true, g, t: g - (c.lead || 0), src: '-' }); }
}

// THE LONG MAN'S STEPS. The acts skip the poses in the engine's sound dry run (only the lens is staged before READY), so the rig
// cannot be heard there: his walks are read here from the same word-keyed configs the acts give LM.walkPose (plant j of a walk lands
// at t0 + j T, j = 1..steps: longman22.js walkPlants), and only while the sub-shot that stages that walk is on screen (its cut times
// come from E.SEGS, so they follow every re-cut). src/snd22_report.js (QA=1) stages each plant after READY and checks that a foot
// of the rig really comes down and stops there. KEEP IN STEP with the acts (file:line of each walk below).
const WALKS = [
  { i: 1, tag: 'walk', t0: H => H.L(1).start - 1.2, steps: 5, T: 1.6, kind: 'near' },          // act1.js L88 walkStreet(t, ST(1) - 1.2): up Main Street at the lens
  { i: 12, tag: 'legs', t0: H => H.L(12).start - 0.9, steps: 6, T: 1.6, kind: 'near' },        // act2.js L107 walkPose(.. t0: ST(12) - 0.9): along the street under our window (lens outside)
  { i: 12, tag: 'sun', t0: H => H.W(12, 'and') - 2.0, steps: 6, T: 1.6, kind: 'in' },          // act2.js L109 walkPast(t, W(12,'and') - 2.0): striding away at sunrise
  { i: 35, tag: 'past', t0: H => H.W(35, 'the') - 0.9, steps: 6, T: 1.6, kind: 'in' },         // act3.js L273 walkPast(t, W(35,'the') - 0.9): right past the window
];
function walkSteps(E, H) {
  const out = [];
  for (const w of WALKS) {
    const segs = (E.SEGS || []).filter(g => g.line === w.i && g.s && g.s.tag === w.tag);
    if (!segs.length) { S.missingWalks.push(`${w.i}:${w.tag}`); continue; }
    const t0 = w.t0(H);
    for (let j = 1; j <= w.steps; j++) { const t = t0 + j * w.T; if (segs.some(g => t >= g.T0 + 0.05 && t < g.T1 - 0.05)) out.push({ t, kind: w.kind, line: w.i, key: `${w.i}${w.tag} plant ${j}`, walk: w.tag, j }); }
  }
  return out;
}
export function dry(E, H) {
  const T0 = performance.now();
  try { if (!S) setup(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
// the bed of the place, by the look (and the hush windows of the schedule)
export function ambience(E, H, st) {
  if (!S) setup(E, H);
  const lk = E.curLookName || '', t = H.t;
  let k = { fnight: 'c22_night', fbed: 'c22_room', fday: 'c22_day', fdusk: 'c22_dusk', fdawn: 'c22_dawn', fsunrise: 'c22_sun', fflight: 'c22_fly', ffire: 'c22_fire' }[lk]
    || (H.indoor ? 'c22_room' : 'c22_night');
  if (H.i === 12 && E.CUR && E.CUR.tag === 'legs') k = 'c22_night';   // act2 L12 'legs': the lens is out in the street (the look stays fbed)
  if (k === 'c22_room' && inW(S.K.hush, t, ['room'])) k = 'c22_hush';
  if ((k === 'c22_fly' || k === 'c22_night') && inW(S.K.hush, t, ['fly'])) k = 'c22_flyhush';
  if (inW(S.K.sw, t)) k = 'c22_off';
  st.amb = k; st.lake = false; st.crowd = (lk === 'fday' || lk === 'ffire') ? st.crowd : ''; st.fire = false;
}

export function beats(E, H) {
  if (!S) return;
  S.inBeats = true;
  const K = S.K, LOG = S.report, TM = H.TIMING.timing;
  const CUTL = (E.CUTS && E.CUTS.length) ? E.CUTS : null;
  const hardNear = (t, tol) => { let best = null; if (CUTL) for (const c of CUTL) if (!c.dis && Math.abs(c.t - t) < tol && (!best || Math.abs(c.t - t) < Math.abs(best.t - t))) best = c; return best; };
  const W = (i, w) => wordT(H, i, w);
  const lineOf = t => { let j = 0; while (j + 1 < TM.length && t >= TM[j + 1].start - 0.15) j++; return j; };
  const nearWord = t => { const j = lineOf(t); let best = null; for (const k of [j - 1, j, j + 1]) for (const o of (TM[k] && TM[k].words) || []) if (!best || Math.abs(o.s - t) < Math.abs(best.s - t)) best = { ...o, i: k }; return best; };
  const log = (t, id, o, why) => { const nw = nearWord(t); LOG.push({ t: +t.toFixed(3), id, kind: o.kind, line: o.line ?? lineOf(t), key: o.key || '', word: nw ? `${nw.i}:${norm(nw.w)}@${nw.s.toFixed(2)}` : '', status: why || 'pushed' }); };
  const lastLine = TM.length - 1, dryFrom = H.shotStart(lastLine) - 0.05;   // THE LAST LINE IS DRY: no fx from its shot on (tails cut there)
  const put = (t, id, o = {}, key = '', why) => { const { line, ...p } = o; if (id !== 'stand22' && t < dryFrom && dryFrom - t < 3.5) p.cut = Math.min(p.cut ?? 9, +(dryFrom - t).toFixed(3));
    H.push(t, id, p); log(t, id, { ...o, key }, why); };
  const mute = (t, w = 0.15) => H.push(t, 'cutmute17', { w });
  const pureAt = t => inW(K.sw, t, ['pure']);
  const r3 = x => +x.toFixed(3);

  // ---- the schedule (one event; audio.py s22_finish gates the user's track and the silences) ----
  put(0, 'stand22', { mus: K.mus.map(w => [r3(w[0]), r3(w[1]), w[2]]), sw: K.sw.map(w => [r3(w[0]), r3(w[1]), w[2]]), line: 0 },
    `schedule: ${K.mus.length} music windows, ${K.sw.length} silences`);
  for (const w of K.mus) { log(w[0], `music on (${w[2]})`, { key: 'gate' }, 'schedule'); log(w[1], 'music off', { key: 'gate' }, 'schedule'); }
  for (const w of K.sw) { log(w[0], `silence(${w[2]}) ${(w[1] - w[0]).toFixed(2)} s`, { key: 'from' }, 'schedule'); log(w[1], 'silence end', { key: 'to' }, 'schedule'); }
  for (const w of K.hush) log(w[0], `bed hush (${w[2]}) ${(w[1] - w[0]).toFixed(2)} s`, { key: 'hush' }, 'schedule');

  // ---- THE LONG MAN'S STEPS (his walks: plant times from the acts' word-keyed walk configs, while the walk is on screen) ----
  S.steps = walkSteps(E, H);
  const wordSteps = S.cues.filter(q => q.c.id === 'step22').map(q => q.t);
  for (const s of S.steps) {
    if (s.t >= dryFrom || pureAt(s.t)) continue;
    if (wordSteps.some(x => Math.abs(x - s.t) < 0.6)) continue;   // a word step already there
    const g = s.kind === 'near' ? 1.0 : s.kind === 'mid' ? 0.85 : s.kind === 'in' ? 0.85 : 0.7;
    put(s.t, 'step22', { kind: s.kind, g, line: s.line }, s.key, 'rig (Long Man plant)');
  }
  if (S.missingWalks.length) console.warn('cues.js: walk sub-shots not in the cut (no steps): ' + S.missingWalks.join(' '));
  // ---- non-diegetic: the crash-in whooshes, read off the cut list's crash beats ----
  const crash = [];
  for (const g of (E.SEGS || [])) for (const b of g.beats || []) if (b.dolly !== undefined && b.dolly < 0.8 && (b.dur ?? 0.5) <= 0.3 && b.T !== undefined) crash.push({ T: b.T, dur: b.dur ?? 0.25 });
  for (const b of crash.sort((x, y) => x.T - y.T)) { const pk = b.T + 0.5 * b.dur; if (pureAt(pk) || pk >= dryFrom) continue; put(pk - 0.14, 'zoom', { g: 0.55, line: lineOf(pk) }, 'crash-in', 'crash-in (cut list)'); }
  // the recap (line 27): a small tape flick on EVERY cut of the line (read off the cut list: they follow any re-cut)
  for (const c of CUTL || []) if (c.line === 27 && !c.dis && !pureAt(c.t)) put(c.t - 0.06, 'flash22', { line: 27 }, 'recap cut', 'cut list (line 27 flash cuts)');
  // the big hits own their cut: the engine's cut thump (and its air lead-in) on a hard cut within 0.35 s is dropped
  const big = [[0, 'takes'], [8, 'pulled'], [11, 'snapped'], [15, 'smashed'], [18, 'thud'], [20, 'crash'], [20, 'grabbed'], [21, 'yanked'], [30, 'awning'], [32, 'tap']];
  for (const [i, w] of big) { const t = W(i, w), c = hardNear(t, 0.35); if (c) mute(c.t, 0.06); }
  for (const c of CUTL || []) if (pureAt(c.t + 0.01)) mute(c.t, 0.05);

  // ---- the word cues ----
  const PASS = ['kind', 'g', 'n', 'pre', 'cut'];
  const opts = (c, q) => { const o = {}; for (const k of PASS) if (c[k] !== undefined) o[k] = c[k];
    if (c.dur !== undefined) o.dur = typeof c.dur === 'number' ? c.dur : +Math.max(0.1, anchor(E, H, c.i, c.dur.to ?? c.dur) - q.g).toFixed(3);
    if (c.lead) o.pre = c.lead;
    return o; };
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = { ...opts(c, q), line: c.i }, key = `${JSON.stringify(c.at)}`;
    if (pureAt(q.t)) { log(q.t, c.id, { ...base, key }, 'NOT PUSHED: in a pure silence'); skipped++; continue; }
    if (q.t >= dryFrom) { log(q.t, c.id, { ...base, key }, 'NOT PUSHED: the last line is dry'); skipped++; continue; }
    put(q.t, c.id, base, key, 'pushed (word)');
  }
  LOG.sort((a, b) => a.t - b.t);
  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND22 = LOG; window.SND_REPORT = LOG; window.SND_STEPS = S.steps; window.SND_MISSING_WORDS = [...new Set(S.missingWords)]; window.SND_MS = Math.round(S.ms || 0);
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + [...new Set(S.missingWords)].join(' '));
  if (skipped) console.log(`cues.js: ${skipped} cues not placed: ` + LOG.filter(r => r.status.startsWith('NOT')).map(r => `${r.line}:${r.id}`).join(' '));
}
