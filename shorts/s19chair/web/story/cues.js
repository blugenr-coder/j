// s19 "Never Sit Down" - SOUND CUES (the sound part; the s18 cues.js is the model, the s15 / s17 / s18 gating rules are kept).
// The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz and writes one ambience bed per run of frames with
// the same `st.amb`, the footsteps of the walkers, and the r8 cut sounds (a cut_hit thump + a cut_air lead-in on every hard cut).
// This file adds:
//   dry(E, H)           every dry-run frame: THE CHAIR TRACKER. Every living-chair rig instance (chairs19 C.make: a world child
//                       with a 'Frame' + a 'Lid') that is drawn AND in frame is read off the screen: (1) its floor speed while
//                       upright = THE SCRAPE (a 30 Hz envelope, summed over every creeping chair, louder near the lens; fast
//                       waddles / roll-ins = the 'roll' envelope: legs clattering); (2) its lid (Lid vs Frame angle): a fast open
//                       = the wet mouth flap, a fast shut = the lid clack / the sky bite; (3) its up vector: upright -> upside down =
//                       Mia's flip (whoosh) + the LIMP deflate creak when it lands; upside down -> upright = the SHIVER awake.
//                       So a chair is only ever heard when it is seen, and every chair that creeps on screen SCRAPEs.
//   ambience(E, H, st)  per frame: the bed of the place (src/audio.py s19_amb: c19_room / c19_bakery / c19_school / c19_class /
//                       c19_bath / c19_bus / c19_day / c19_gold / c19_nightin / c19_night / c19_mem / c19_sun / c19_final), and
//                       c19_off (nothing) in the silences.
//   beats(E, H)         once, after the dry run: 'chairs19' (the scrape / roll envelopes + the schedule: music sections, the
//                       silences, the end scrape), the story sounds on WORDS, the auto chair cues, the crash-in whooshes (read off
//                       the cut list's crash beats), the cut-thump mutes, and the report (window.SND19: every cue with its line,
//                       the nearest word and its time).
//
// THE SOUND IN ONE LINE: the SCRAPE is danger (dry, close, wood on floor, under every creeping chair; spoken 4 times: 8, 16, 24 x2
// get a hard close accent on the word), the GULP is a wet glomp + the lid's clack + the cushion's squash (spoken 1, 9, 18), the
// Big Chair is a body (belly BURP 3 / 19, the snore 21, the fabric creak + button "plink" 22, the lean groan 26, the tip groan,
// THOOM, the coughs, the pinata pops 32). The music is original and procedural (audio.py music19): a sneaky pizzicato + reed
// "creep" theme, flat ~10 dB under the voice when it plays, DROPPED in the tense stretches; a 0.6 s dead silence after "Mia...
// flip it."; the marching band (an original march) is diegetic; the last line has only a soft room tone; black; 0.5 s; one 1 s
// SCRAPE over the black; end.
//
// HOW IT IS AUTHORED (as s15 / s17 / s18):
//  * Every cue is tied to a WORD of the voice (build/timing.json: W(line, 'word')), a line / shot start, or a rig event that is
//    itself keyed to words (the shots' rigs are pure functions of word times). NEVER absolute seconds: re-running the voice install
//    re-times every cue.
//  * THE USER'S RULE: a sound that comes from an object is pushed only if that object is IN FRAME (the chair tracker; C('id') cues
//    gate on a character). nd: true = not gated (the spoken words' sounds, the non-diegetic stabs, the Big Chair's body sounds that
//    the whole square hears).
//  * cues.js OWNS THE SOUND. Cues an act pushes in its events(H) are NOT mixed (window.SND_ACT_IGNORED + a warning).
//  * Preview only: index.html?snd=all pushes the gated cues ungated. NEVER for the final.

const C = (...ids) => ({ ch: ids });
const ND = true;
// ---------------------------------------------------------------------------------------------------------------------
// WORD cues, per line (0-based = timing.json i). at: 'word' | 'word#n' (n-th occurrence, 0-based) | ['word', dt] | number
// (fraction of the voiced line) | { start: dt } (the line's shot start) | { end: dt } (the line's last word end) | { next: dt }
// (the next line's shot start) | { we: 'word', dt } (a word's END) | { tag: 'sub', dt } | { climb: line, k: 'phase', dt } (the
// shot's climb into the Big Chair: C.climbTimes on that line's word keys). src: C('id'...) (gated) or nd. while: [from, to].
// lead: starts `lead` s before its anchor (its peak lands on the anchor). Extra fields (kind, dur, g, n, pre) pass to audio.py.
const OBJ = [
  // ACT 1: the hook (mid-sit, the lid teasing), GULP + the one shoe, the town, the climb + BURP, so we stand, Daniel + Mia, the
  // bakery (SCRAPE, GULP on the ribbon, the offended flip), the hallway
  { i: 0, at: { start: 0.0 }, id: 'sit19', kind: 'hover', nd: ND },                                         // frame 0: he hovers over the armchair, the cushion creaks
  { i: 0, at: { start: 0.25 }, id: 'tease19', dur: 1.6, nd: ND },                                           // the lid teasing open: a sticky wet creak
  { i: 0, at: ['because', -0.05], id: 'sit19', kind: 'sink', nd: ND },                                      // he sinks: a tired "ohhh" sigh + the armchair's leather
  { i: 0, at: ['eats', -0.1], id: 'tease19', dur: 0.8, g: 1.3, nd: ND },                                    // the mouth getting wider
  { i: 1, at: ['gulp', 0.0], id: 'gulp19', kind: 'big', pre: 0.06, lead: 0.06, nd: ND },                    // GULP (the lid's clack ON the word)
  { i: 1, at: ['gulp', 0.55], id: 'thud19', kind: 'sneaker', nd: ND },                                      // the one sneaker drops onto the rug
  { i: 1, at: ['shoe', 0.32], id: 'burp19', kind: 'small', nd: ND },                                        // the armchair burps softly
  { i: 3, at: { climb: 3, k: 'foot', dt: 0 }, id: 'clamber19', nd: ND },                                    // the full armchair hops up the Big Chair
  { i: 3, at: { climb: 3, k: 'arm', dt: 0 }, id: 'clamber19', g: 1.2, nd: ND },
  { i: 3, at: { climb: 3, k: 'tip', dt: -0.1 }, id: 'tipin19', nd: ND },                                    // tips its mouth in: a muffled tumble into the giant cushion
  { i: 3, at: { climb: 3, k: 'snap', dt: 0 }, id: 'lid19', kind: 'bigsnap', nd: ND },                        // the Big Chair's lid snaps
  { i: 3, at: ['burps', -0.02], id: 'burp19', kind: 'big', nd: ND },                                         // BURP (deep belly)
  { i: 4, at: { start: 0.0 }, id: 'chains19', dur: { to: { tag: 'photo', dt: 0 } }, nd: ND },               // the bus cutaway: the seats chained down, rattling
  { i: 4, at: { tag: 'flash', dt: 0 }, id: 'camera19', lead: 0.12, nd: ND },                                 // the class photo: shutter + flash (the 'flash' sub = the fflash look)
  { i: 5, at: { start: 0.3 }, id: 'snore', dur: 1.0, g: 0.5, src: C('gma') },                               // Grandma asleep on her broom
  { i: 5, at: ['face', 0.02], id: 'splat19', nd: ND },                                                       // face in the mashed potatoes: SPLAT
  { i: 6, at: ["i'm", 0.05], id: 'swish18', g: 0.8, src: C('dan') },                                         // Daniel waves
  { i: 6, at: ['down', 0.2], id: 'giggle', g: 0.8, src: C('mia') },                                          // Mia: the flip + a giggle
  { i: 7, at: ['put', -0.02], id: 'stab19', nd: ND },                                                         // "MIA, PUT IT BACK!" (the beat)
  { i: 8, at: ['yawned', -0.2], id: 'yawn19', nd: ND },                                                      // Mia yawns hugely
  { i: 8, at: ['scrape', -0.05], id: 'scrape19', kind: 'hit', dur: 0.55, lead: 0.04, nd: ND },              // SCRAPE (spoken: the hard close accent)
  { i: 8, at: ['knees', -0.15], id: 'swish18', g: 0.6, src: C('mia') },                                      // her knees bend
  { i: 9, at: ['i', -0.25], id: 'swish18', g: 0.9, src: C('dan') },                                          // I grabbed her
  { i: 9, at: ['gulp', 0.0], id: 'gulp19', kind: 'mid', pre: 0.06, lead: 0.06, nd: ND },                    // GULP on the ribbon
  { i: 10, at: ['flipped', 0.0], id: 'huff19', src: C('mia') },                                              // Mia, offended: "hmph"
  { i: 10, at: ['put', -0.02], id: 'stab19', g: 0.9, nd: ND },                                                // the baker: "MIA, PUT IT BACK!"
  { i: 11, at: { start: 0.02 }, id: 'whistle19', nd: ND },                                                   // after gym: the gym whistle through the door
  { i: 11, at: ['jelly', 0.0], id: 'wobble19', dur: 1.3, src: C('dan') },                                    // jelly legs: knees knocking, sneakers squeaking
  // ACT 2: the teacher, the bathroom, Dad home, the porch swing, the tug of war, GULP, the swing rolls off, night, the square,
  // the squeaky board, the button eyes, every chair rolls in, the circle, the lean
  { i: 13, at: ['sighed', -0.05], id: 'sigh19', src: C('tchr', 'teacher') },                                 // my teacher sighed
  { i: 14, at: { start: 0.02 }, id: 'door19', nd: ND },                                                       // he bursts in, leans on the door
  { i: 14, at: ['the', 0.1], id: 'toilet19', dur: { to: ['lifted', 0.45] }, nd: ND },                        // the toilet seat lifts by itself (the rig: W(14,'the') + 0.1 .. W(14,'lifted') + 0.45)
  { i: 14, at: ['nope', 0.35], id: 'sink19', nd: ND },                                                        // he leans on the sink instead
  { i: 15, at: { start: 0.05 }, id: 'bag18', kind: 'carry', dur: { to: ['groceries', 0.6] }, src: C('dad') }, // the grocery bags rustling as he sways
  { i: 15, at: ['swaying', -0.1], id: 'boards19', dur: 1.4, src: C('dad') },                                  // the porch boards under his work boots
  { i: 16, at: { start: 0.0 }, id: 'chain19', kind: 'sway', dur: { to: ['behind', 0.1] }, nd: ND },           // the porch swing's chains creaking
  { i: 16, at: ['behind', 0.1], id: 'chain19', kind: 'unhook', nd: ND },                                      // it unhooks one chain... then the other (C.swingDrop t0)
  { i: 16, at: ['scrape', -0.05], id: 'scrape19', kind: 'hit', dur: 0.6, lead: 0.04, nd: ND },              // SCRAPE (spoken)
  { i: 17, at: ['pulled', -0.1], id: 'tug19', dur: { to: ['gave', 0.0] }, nd: ND },                           // the tug of war: strain, hoodie stretching, boards
  { i: 17, at: ['gave', 0.05], id: 'slump19', nd: ND },                                                       // his knees gave out
  { i: 18, at: ['gulp', 0.0], id: 'gulp19', kind: 'big', pre: 0.06, lead: 0.06, nd: ND },                   // GULP (Dad)
  { i: 18, at: ['gulp', 0.35], id: 'bag18', kind: 'drop', dur: 0.5, nd: ND },                                // the groceries spill
  { i: 18, at: ['hat', -0.05], id: 'thud19', kind: 'hat', nd: ND },                                          // just his hat...
  { i: 18, at: ['and', 0.33], id: 'thud19', kind: 'boot', nd: ND },                                          // ...and one boot
  { i: 19, at: { climb: 19, k: 'foot', dt: 0 }, id: 'clamber19', g: 0.7, nd: ND },                            // the swing up the Big Chair (far)
  { i: 19, at: { climb: 19, k: 'snap', dt: 0 }, id: 'lid19', kind: 'bigsnap', g: 0.7, nd: ND },
  { i: 19, at: ['burped', -0.02], id: 'burp19', kind: 'big', g: 0.85, nd: ND },                              // BURP
  { i: 19, at: ['burped', 0.0], id: 'toot19', nd: ND },                                                      // the trumpet in its seam toots
  { i: 20, at: { start: 0.2 }, id: 'cloth19', g: 0.6, src: C('mia') },                                       // Mia hugging the hat
  { i: 21, while: [{ start: 0.0 }, { line: 22, word: 'squeaky', dt: 0.05 }], id: 'snore19', nd: ND },        // the Big Chair snores (the cushion breathing)
  { i: 22, at: ['squeaky', -0.1], id: 'plank19', nd: ND },                                                    // the squeaky board
  { i: 22, at: ['opened', -0.08], id: 'eyes19', pre: 0.35, lead: 0.35, nd: ND },                              // two button eyes POP open (fabric creak, plink)
  { i: 23, at: { start: -0.3 }, id: 'rollin19', kind: 'bed', dur: { to: { next: 0.3 } }, nd: ND },          // every chair in town rolls in
  { i: 23, at: ['couches', 0.08], id: 'rollin19', kind: 'couch', nd: ND },
  { i: 23, at: ['benches', 0.08], id: 'rollin19', kind: 'bench', nd: ND },
  { i: 23, at: ['dentist', 0.05], id: 'rollin19', kind: 'dentist', nd: ND },
  { i: 23, at: ['high', 0.1], id: 'rollin19', kind: 'high', nd: ND },
  { i: 24, at: ['scrape', -0.05], id: 'scrape19', kind: 'hit', dur: 0.6, lead: 0.04, g: 1.1, nd: ND },     // SCRAPE (spoken, the ring shoves)
  { i: 24, at: ['scrape#1', -0.05], id: 'scrape19', kind: 'hit', dur: 0.6, lead: 0.04, g: 1.15, nd: ND },  // SCRAPE (spoken)
  { i: 24, at: ['closer', -0.05], id: 'scrape19', kind: 'hit', dur: 0.5, lead: 0.04, g: 0.8, nd: ND },
  { i: 24, at: { start: 0.0 }, id: 'circle19', dur: { to: ['touched', 0.0] }, nd: ND },                      // the circle closing: a low swell
  { i: 24, at: ['touched', 0.0], id: 'backs19', nd: ND },                                                     // our backs touched
  { i: 25, at: ['buckled', -0.1], id: 'slump19', kind: 'kid', src: C('mia') },                                // Mia's knees buckled
  { i: 25, at: ['shook', -0.2], id: 'wobble19', dur: 1.0, g: 0.7, src: C('dan') },                             // my legs shook too
  { i: 26, at: ['leaned', -0.35], id: 'lean19', dur: 1.6, nd: ND },                                            // the Big Chair leans down: the huge leather / wood groan
  { i: 26, at: ['wide', -0.05], id: 'maw19', dur: { to: { next: 0.0 } }, nd: ND },                             // wide open: the dark wet mouth breathing
  { i: 26, at: ['waving', 0.15], id: 'glint19', nd: ND },                                                       // the button eye in Daniel's glasses
  // ACT 3: the idea, "Mia... flip it.", the flip montage, the town, THOOM, the cough-up, the band, the coins, sunrise, the badge
  { i: 27, at: { tag: 'mem6', dt: 0 }, id: 'memory19', nd: ND },                                                // the memory inserts
  { i: 27, at: { tag: 'mem12', dt: 0 }, id: 'memory19', g: 0.8, nd: ND },
  { i: 29, at: ['flip', 0.1], id: 'knuckle19', src: C('mia') },                                                 // she cracks her knuckles
  { i: 30, at: ['flip', 0.0], id: 'fliphit19', lead: 0.18, nd: ND },                                                      // Flip.
  { i: 30, at: ['flip#1', 0.0], id: 'fliphit19', lead: 0.18, nd: ND },                                                    // Flip.
  { i: 30, at: ['flip#2', 0.0], id: 'fliphit19', lead: 0.18, nd: ND },                                                    // Flip.
  { i: 30, at: ['bench', 0.1], id: 'giggle', g: 0.8, nd: ND },                                                  // Mia, grinning again
  { i: 30, at: ['limp', -0.05], id: 'limp19', kind: 'chorus', nd: ND },                                         // every one went limp
  { i: 31, at: ['the#1', -0.3], id: 'windows19', nd: ND },                                                      // the windows light up all round the square
  { i: 31, while: [['the#1', -0.2], { line: 32, word: 'thoom', dt: -0.3 }], id: 'townrush19', nd: ND },        // the whole town runs in
  { i: 31, at: ['grab', 0.25], id: 'grunt15', kind: 'men', g: 0.9, nd: ND },                                    // the teams heave
  { i: 31, at: ['leg', 0.3], id: 'grunt15', kind: 'men', g: 1.0, nd: ND },
  { i: 31, at: ['grab', 0.0], id: 'groan19', dur: { to: { line: 32, word: 'thoom', dt: -0.02 } }, nd: ND },    // the huge groan as it tips
  { i: 32, at: ['thoom', -0.01], id: 'thoom19', lead: 0.02, nd: ND },                                            // THOOM + the shake rumble + dust
  { i: 32, at: ['coughed', -0.15], id: 'cough19', n: 3, nd: ND },                                                // it coughs (3 x 0.42 s)
  { i: 32, at: ['coughed', -0.05], id: 'pinata19', kind: 'trumpet', nd: ND },                                    // things fly out on arcs (launch + land)
  { i: 32, at: ['coughed', 0.37], id: 'pinata19', kind: 'shoe', nd: ND },
  { i: 32, at: ['coughed', 0.79], id: 'pinata19', kind: 'boot', nd: ND },
  { i: 32, at: ['coughed', 1.21], id: 'pinata19', kind: 'mailbag', nd: ND },
  { i: 32, at: ['coughed', 0.75], id: 'coins19', kind: 'rain', nd: ND },                                         // a rain of coins
  { i: 33, at: { start: -0.05 }, id: 'band19', dur: { to: { line: 34, start: 0.5 } }, nd: ND },                 // A marching band (an original march, diegetic)
  { i: 33, at: ['1987', -0.1], id: 'letters19', nd: ND },                                                         // the mailman's letters
  { i: 33, at: ['and', 0.15], id: 'tumble19', nd: ND },                                                           // Dad tumbles out (cushion thumps, crumbs)
  { i: 33, at: ['ribbon', 0.1], id: 'cloth19', g: 0.9, nd: ND },                                                  // the group hug
  { i: 33, at: ['ribbon', 0.35], id: 'giggle', g: 0.7, nd: ND },
  { i: 34, at: ['coins', -0.1], id: 'coins19', kind: 'palm', nd: ND },                                            // like a couch keeps coins
  { i: 35, at: ['sat', 0.05], id: 'sitdown19', nd: ND },                                                          // the whole town sat down (creaks + relieved sighs)
  { i: 36, at: { start: 0.15 }, id: 'badge19', nd: ND },                                                          // the CHAIR FLIPPER badge
  { i: 36, at: ['twitched', 0.0], id: 'twitch19', nd: ND },                                                       // ...it twitched
];
const ACT_CUES = 'ignore';
// the spoken GULPs / the montage flips: the auto lid snaps / flip whooshes this close to them are folded into the word's sound
const SPOKEN_GULP = [[1, 'gulp'], [9, 'gulp'], [18, 'gulp']];
const FLIP_WORDS = [[30, 'flip'], [30, 'flip#1'], [30, 'flip#2']];
// the beds by place: [line range, sub tag test, kind]; the first match wins (look name as a fallback)
const PLACE = [
  [[4, 4], tg => tg === 'bus', 'c19_bus'], [[4, 4], null, 'c19_class'], [[8, 10], null, 'c19_bakery'], [[11, 12], null, 'c19_school'],
  [[13, 13], null, 'c19_class'], [[14, 14], null, 'c19_bath'], [[20, 20], null, 'c19_nightin'], [[27, 27], tg => /^mem/.test(tg), 'c19_mem'],
  [[36, 36], null, 'c19_bakery'], [[37, 37], null, 'c19_final']];
const AMB = [[/^fflash/, 'c19_class'], [/^fmem/, 'c19_mem'], [/^fgold/, 'c19_gold'], [/^fnightin/, 'c19_nightin'], [/^fnight/, 'c19_night'],
  [/^fsun/, 'c19_sun'], [/^froom/, 'c19_room'], [/^fday/, 'c19_day']];
// ---------------------------------------------------------------------------------------------------------------------
let S = null;
const DT = 1 / 60, RATE = 30;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function shotEnd(H, j) { return j + 1 < H.TIMING.timing.length ? H.shotStart(j + 1) : H.TOTAL; }
function tagT(H, i, tag, fbWord) { const t = H.subTag(i, tag); if (t !== null && t !== undefined) return t; S.missingTags.push(`${i}:${tag}`); return fbWord ? wordT(H, i, fbWord) - 0.03 : H.shotStart(i); }
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
function wordT(H, i, w) { // H.W, but a word the voice does not have is reported (it would silently fall to mid-line)
  const [wn, n] = w.split('#'), key = norm(wn), hits = (H.L(i).words || []).filter(o => norm(o.w) === key);
  if (!hits.length || (n !== undefined && !hits[+n])) S.missingWords.push(`${i}:${w}`);
  return H.W(i, w);
}
function wordEnd(H, i, w) { const [wn, n] = w.split('#'), key = norm(wn), hits = (H.L(i).words || []).filter(x => norm(x.w) === key), o = hits[+(n || 0)];
  if (!o) { S.missingWords.push(`${i}:${w}(end)`); return H.L(i).end; } return o.e ?? (o.s + 0.3); }
// the climb into the Big Chair (the shots' climb3 / climb19 + chairs19 C.climbTimes), from word keys only
function climbT(E, H, line, k) {
  const W = (i, w) => wordT(H, i, w), C = E.SET && E.SET.chairs19;
  let t0, kk;
  if (line === 3) { const t1 = W(3, 'then'), tb = W(3, 'burps'); kk = (tb - 0.3 - t1) / (3.79 - 1.0); t0 = t1 - 1.0 * kk; }
  else { const t1 = W(19, 'the#1'), tb = W(19, 'burped'); kk = (tb - 0.3 - t1) / (3.79 - 1.3); t0 = t1 - 1.3 * kk; }
  if (C && C.climbTimes) return C.climbTimes(t0, kk)[k];
  const CL = [['foot', 0.5], ['arm', 0.62], ['back', 0.8], ['turn', 0.35], ['tip', 0.45], ['hold', 0.55], ['untip', 0.4]]; let a = t0; const T = {};
  for (const [n, d] of CL) { a += d * kk; T[n] = a; } T.snap = T.untip + 0.12 * kk; return T[k];
}
function anchor(E, H, i, a) {
  if (a === undefined || a === null) return H.L(i).start;
  if (typeof a === 'number') return H.at(i, a);
  if (typeof a === 'string') return wordT(H, i, a);
  if (Array.isArray(a)) return anchor(E, H, i, a[0]) + a[1];
  if (a.climb !== undefined) return climbT(E, H, a.climb, a.k) + (a.dt || 0);
  if (a.word !== undefined) return wordT(H, a.line ?? i, a.word) + (a.dt || 0);
  if (a.we !== undefined) return wordEnd(H, a.line ?? i, a.we) + (a.dt || 0);
  const j = a.line ?? i;
  if (a.tag !== undefined) return tagT(H, j, a.tag) + (a.dt || 0);
  if (a.next !== undefined) return shotEnd(H, j) + a.next;
  if (a.start !== undefined) return H.shotStart(j) + a.start;
  if (a.end !== undefined) return H.L(j).end + a.end;
  return H.L(i).start;
}
const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
function ptsSeen(H, pts, maxD) { for (const p of pts) if (H.inView(p) && p.distanceTo(H.camera.position) < maxD) return true; return false; }
function chSeen(E, H, id, maxD = 30) {
  const ch = E.CH[id]; if (!ch || !ch.g.userData.active || !ch.g.visible) return false;
  const p = ch.g.position, s = ch.g.scale.y || 1;
  return ptsSeen(H, [0.3, 0.9, 1.6, 2.0].map(y => p.clone().setY(p.y + y * s)), maxD);
}

// ---------------------------------------------------------------------------------------------------------------------
// THE SCHEDULE (pure in the words): the music sections, the silences, the end
function schedule(E, H) {
  const W = (i, w) => wordT(H, i, w), WE = (i, w) => wordEnd(H, i, w), TM = H.TIMING.timing, ss = j => H.shotStart(j);
  const black = TM[37].end + 0.04;                 // the shot list's black card (in-world) from the last word's line end + 0.04
  // the music: [from, to, kind]; between them it is DROPPED (the tense stretches, the spoken GULPs, the silences, the band, the end)
  const mus = [
    [0, W(0, 'eats') - 0.05, 'creep'],             // the hook: the sneaky creep theme... cut under "eats you" (GULP / one shoe dry)
    [ss(2), W(8, 'scrape') - 0.06, 'creep'],       // the town, the photo, dinner, Daniel + Mia, PUT IT BACK, the bakery yawn
    [ss(10), ss(15), 'creep2'],                    // the offended flip, the hallway, the teacher, "Nope." (the B variation)
    [ss(15), W(16, 'scrape') - 0.06, 'tired'],     // Dad's 12-hour shift (slow, tired) ... dropped on SCRAPE
    [ss(17), W(18, 'gulp') - 0.06, 'pulse'],       // the tug of war: a tense pulse ... GULP: silence
    [ss(20), ss(21), 'sad'],                       // Mia holds his hat all night (a slow music box)
    [ss(21), W(22, 'squeaky') - 0.1, 'sneak'],     // tiptoeing into the square ... stops dead on the squeak
    [ss(23), ss(24), 'dread'],                     // every chair rolls in (a low dread drone)
    [ss(24), W(24, 'touched') + 0.6, 'heart'],     // the circle: only a heartbeat
    [ss(26), ss(27), 'dread'],                     // the lean
    [ss(27), ss(29), 'idea'],                      // the idea: a soft rising shimmer
    [ss(30), W(32, 'thoom') - 0.3, 'flip'],        // FLIP FLIP FLIP: the theme back in major, fast; building through the town ... the air sucks out
    [ss(34) + 0.6, ss(37), 'warm'],                      // it was keeping them; sunrise; the Chair Flipper (warm, major)
  ].filter(w => w[1] - w[0] > 0.1);
  // silences: 'bed' = the place bed + the music off (fx still play), 'pure' = everything off (fx, cut thumps, beds, scrape)
  const sw = [
    [W(18, 'gulp') + 0.55, ss(19), 'bed'],         // "GULP. Silence." (only the hat, the boot)
    [WE(29, 'it') + 0.02, W(30, 'flip') - 0.2, 'pure'], // "Mia... flip it." + 0.6 s of dead silence (no SCRAPE) until the montage's first whoosh
    [black, H.TOTAL + 2, 'pure'],                  // the black (the end scrape is laid over it after the gate)
  ].filter(w => w[1] - w[0] > 0.05);
  return { mus, sw, black, endScrape: black + 0.5, quiet: [ss(37), black] };
}
const inW = (ws, t, kinds) => ws.some(w => t >= w[0] && t < w[1] && (!kinds || kinds.includes(w[2])));

// ---------------------------------------------------------------------------------------------------------------------
// THE CHAIR TRACKER
function chairList(E) {
  const W = E.world || E.scene; if (!W) return [];
  if (S.chN === W.children.length && S.chairs) return S.chairs;
  const big = (E.SET && (E.SET.bigChair19 || (E.SET.chairs19 && E.SET.chairs19.big && E.SET.chairs19.big.ob))) || null;
  for (const o of W.children) {
    if (S.seen.has(o)) continue; S.seen.add(o);
    if (o === big) continue;
    const F = o.getObjectByName && o.getObjectByName('Frame'), L = o.getObjectByName && o.getObjectByName('Lid');
    if (F && L && F !== o) S.chairList.push({ G: o, F, L, name: o.name, st: null });
  }
  S.chN = W.children.length; S.chairs = S.chairList; return S.chairs;
}
function chairsDry(E, H) {
  const THREE = E.THREE, t = H.t, n = H.n, cam = H.camera.position, gy = (E.SET && E.SET.gy) || (() => 0);
  let sc = 0, rl = 0, nc = 0;
  const qF = S.qF || (S.qF = new THREE.Quaternion()), qL = S.qL || (S.qL = new THREE.Quaternion()), up = S.up || (S.up = new THREE.Vector3());
  const wp = S.wp || (S.wp = new THREE.Vector3()), c2 = S.c2 || (S.c2 = new THREE.Vector3());
  const silent = inW(S.K.sw, t, ['pure']);
  for (const c of chairList(E)) {
    if (!c.G.visible || !shown(c.G)) { c.st = null; continue; }
    c.G.updateMatrixWorld(true);
    c.G.getWorldPosition(wp);
    up.set(0, 1, 0).applyQuaternion(c.G.getWorldQuaternion(qF)).normalize();
    c.F.getWorldQuaternion(qF); c.L.getWorldQuaternion(qL);
    const ang = 2 * Math.acos(clamp(Math.abs(qF.dot(qL)), 0, 1));
    const d = wp.distanceTo(cam);
    c2.copy(wp).addScaledVector(up, 0.45);
    const seen = S.all || ptsSeen(H, [wp, c2], 45);
    const prev = c.st && c.st.n === n - 1 ? c.st : null;
    const st = { n, p: wp.clone(), up: up.y, ang, base: prev ? Math.min(prev.base, ang) : ang, lid: [], upT: prev ? prev.upT : null, upDir: prev ? prev.upDir : 0, lastShut: prev ? prev.lastShut : -9, lastOpen: prev ? prev.lastOpen : -9, pend: prev ? prev.pend : null, still: prev ? prev.still : 0, flipped: prev ? prev.flipped : up.y < 0 };
    const lidF = clamp((ang - st.base) / 1.22, 0, 1.3);
    st.lid = prev ? prev.lid.concat([lidF]).slice(-20) : [lidF];
    const g = clamp(3.6 / Math.max(1.2, d), 0.12, 1);
    if (prev) {
      const dx = wp.x - prev.p.x, dz = wp.z - prev.p.z, dh = Math.hypot(dx, dz), v = dh / DT;
      const floorY = gy(wp.x, wp.z), onFloor = wp.y - floorY < 0.35;
      if (dh < 0.35 && up.y > 0.8 && onFloor && seen && !silent) {
        if (v > 2.6) { rl += g * clamp(v / 8, 0.3, 1.2); nc++; }
        else if (v > 0.05) { sc += g * clamp(v / 0.9, 0, 1.25); nc++; }
      }
      // the lid: a fast shut (>= 0.42 open within the last 0.3 s, now < 0.08) = a clack; a fast open = the wet mouth flap
      const L = st.lid, mx = Math.max(...L.slice(-18, -1)), mn = Math.min(...L.slice(-15, -1));
      if (seen && lidF < 0.08 && mx > 0.42 && t - st.lastShut > 0.25) { S.auto.push({ t, id: 'lid19', kind: st.up < 0 ? 'bite' : 'snap', g: +(g * clamp(mx, 0.5, 1)).toFixed(2), line: H.i, src: c.name }); st.lastShut = t; }
      if (seen && st.up > 0 && lidF > 0.5 && mn < 0.12 && L.length >= 6 && t - st.lastOpen > 0.35) { S.auto.push({ t: t - 0.06, id: 'lid19', kind: 'open', g: +g.toFixed(2), line: H.i, src: c.name }); st.lastOpen = t; }
      // the flip: track the time the up vector left its rest, fire when it reaches the other side (continuous frames only)
      if (dh < 0.5) {
        if (!st.flipped && prev.up >= 0.9 && up.y < 0.9) st.upT = t;
        if (st.flipped && prev.up <= -0.9 && up.y > -0.9) st.upT = t;
        if (!st.flipped && up.y < -0.6 && st.upT !== null) { st.pend = { t0: st.upT, tc: t, seen, g, line: H.i }; st.flipped = true; st.upT = null; st.still = 0; }
        if (st.pend) { st.still = Math.abs(up.y - prev.up) < 0.002 && dh < 0.004 ? st.still + 1 : 0;
          if (st.still >= 3 || t - st.pend.tc > 1.0) { const P = st.pend; if (P.seen || seen) S.flips.push({ t0: P.t0, t1: t - (st.still >= 3 ? 3 * DT : 0), dir: 1, g: Math.max(P.g, g), line: P.line, src: c.name }); st.pend = null; } }
        else if (st.flipped && up.y > 0.6 && st.upT !== null) { if (seen) S.flips.push({ t0: st.upT, t1: t, dir: -1, g, line: H.i, src: c.name }); st.flipped = false; st.upT = null; }
      } else {   // a jump (the held spin handing over to the resting pose, or a cut): a pending flip lands now
        if (st.pend) { const P = st.pend; if (P.seen || seen) S.flips.push({ t0: P.t0, t1: t, dir: 1, g: Math.max(P.g, g), line: P.line, src: c.name }); }
        st.upT = null; st.flipped = up.y < 0; st.pend = null; }
    }
    c.st = st;
  }
  if (H.n % (60 / RATE)) return;
  S.env.SC.push(+sc.toFixed(3)); S.env.RL.push(+rl.toFixed(3)); S.env.NC.push(nc);
}

function setup(E, H) {
  S = { all: E.Q && E.Q.get && E.Q.get('snd') === 'all', cues: [], report: [], pushed: [], missingWords: [], missingTags: [], ms: 0,
    env: { SC: [], RL: [], NC: [] }, auto: [], flips: [], seen: new WeakSet(), chairList: [], chairs: null, chN: -1 };
  if (!S.all) { try { S.all = new URLSearchParams(location.search).get('snd') === 'all'; } catch (e) { } }
  const orig = H.push; S.actCues = [];
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats && ACT_CUES !== 'keep') { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    S.pushed.push({ t, id }); return orig(t, id, o);
  };
  S.K = schedule(E, H);
  for (const c of OBJ) {
    if (c.nd || !c.src) { const g = anchor(E, H, c.i, c.at); const w = c.while ? [anchor(E, H, c.i, c.while[0]), anchor(E, H, c.i, c.while[1])] : null;
      S.cues.push({ c, nd: true, g: w ? w[0] : g, t: (w ? w[0] : g) - (c.lead || 0), lead: c.lead || 0, w, src: '-' }); continue; }
    const w = c.while ? [anchor(E, H, c.i, c.while[0]), anchor(E, H, c.i, c.while[1])] : null;
    const g = w ? w[0] : anchor(E, H, c.i, c.at);
    S.cues.push({ c, ch: (c.src.ch || []), g, t: g - (c.lead || 0), lead: c.lead || 0, w, seen: false, src: (c.src.ch || []).join('|') });
  }
}
export function dry(E, H) {
  const T0 = performance.now();
  try { dry_(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
function dry_(E, H) {
  if (!S) setup(E, H);
  const t = H.t;
  for (const q of S.cues) {
    if (q.nd || q.seen || t < q.g - 0.05 || t > q.g + 0.25) continue;
    if (S.all || q.ch.some(id => chSeen(E, H, id, 30))) q.seen = true;
  }
  chairsDry(E, H);
}
export function ambience(E, H, st) {
  const lk = E.curLookName || '', i = H.i, tg = (E.CUR && E.CUR.tag) || '';
  const p = PLACE.find(([r, f]) => i >= r[0] && i <= r[1] && (!f || f(tg)));
  let k = p ? p[2] : null;
  if (!k) { const m = AMB.find(([re]) => re.test(lk)); k = m ? m[1] : (H.indoor ? 'c19_room' : 'c19_day'); }
  if (/^fmem/.test(lk)) k = 'c19_mem';
  if (S && inW(S.K.sw, H.t)) k = 'c19_off';
  st.amb = k; st.lake = false; st.crowd = ''; st.fire = false;
}

export function beats(E, H) {
  if (!S) return;
  S.inBeats = true;
  const K = S.K, LOG = S.report, TM = H.TIMING.timing;
  const CUTL = (E.CUTS && E.CUTS.length) ? E.CUTS : (H.E && H.E.CUTS && H.E.CUTS.length ? H.E.CUTS : null);
  const hardNear = (t, tol) => { let best = null; if (CUTL) for (const c of CUTL) if (!c.dis && Math.abs(c.t - t) < tol && (!best || Math.abs(c.t - t) < Math.abs(best.t - t))) best = c; return best; };
  const W = (i, w) => wordT(H, i, w);
  const lineOf = t => { let j = 0; while (j + 1 < TM.length && t >= TM[j + 1].start - 0.15) j++; return j; };
  const nearWord = t => { const j = lineOf(t); let best = null; for (const k of [j - 1, j, j + 1]) for (const o of (TM[k] && TM[k].words) || []) if (!best || Math.abs(o.s - t) < Math.abs(best.s - t)) best = { ...o, i: k }; return best; };
  const log = (t, id, o, why) => { const nw = nearWord(t); LOG.push({ t: +t.toFixed(3), id, kind: o.kind, line: o.line ?? lineOf(t), key: o.key || '', word: nw ? `${nw.i}:${norm(nw.w)}@${nw.s.toFixed(2)}` : '', status: why || 'pushed' }); };
  const put = (t, id, o = {}, key = '', why) => { const { line, ...p } = o; H.push(t, id, p); log(t, id, { ...o, key }, why); };
  const mute = (t, w = 0.15) => H.push(t, 'cutmute17', { w });
  const pureAt = t => inW(K.sw, t, ['pure']);

  // ---- the schedule + the chair envelopes (one event; audio.py renders the music, the scrape / roll beds, the gates, the end) ----
  put(0, 'chairs19', { rate: RATE, SC: S.env.SC, RL: S.env.RL, NC: S.env.NC, mus: K.mus.map(w => [+w[0].toFixed(3), +w[1].toFixed(3), w[2]]),
    sw: K.sw.map(w => [+w[0].toFixed(3), +w[1].toFixed(3), w[2]]), endScrape: +K.endScrape.toFixed(3), black: +K.black.toFixed(3), quiet: K.quiet.map(x => +x.toFixed(3)), line: 0 },
    `schedule: ${K.mus.length} music sections, ${K.sw.length} silences, ${S.env.SC.length} env samples`);
  for (const w of K.mus) { log(w[0], `music(${w[2]})`, { key: 'on' }, 'schedule'); log(w[1], `music off`, { key: 'off' }, 'schedule'); }
  for (const w of K.sw) log(w[0], `silence(${w[2]})`, { key: 'from' }, 'schedule');
  log(K.black, 'BLACK', { key: '' }, 'schedule'); log(K.endScrape, 'scrape19 (end, over black, 1 s)', { line: 37, key: 'black + 0.5' }, 'schedule');
  // the scrape envelope's own report: where the SCRAPE bed is on (runs of SC > 0.05)
  { const sc = S.env.SC, rl = S.env.RL; let a = -1;
    for (let k = 0; k <= sc.length; k++) { const on = k < sc.length && (sc[k] > 0.05 || rl[k] > 0.05); if (on && a < 0) a = k; else if (!on && a >= 0) { if (k - a >= 3) log(a / RATE, `SCRAPE bed (${((k - a) / RATE).toFixed(2)} s, ${Math.max(...S.env.NC.slice(a, k))} chairs)`, { key: 'auto' }, 'auto (chair in frame)'); a = -1; } } }

  // ---- the spoken GULPs, the montage flip words (the auto cues near them are folded in) ----
  const gulps = SPOKEN_GULP.map(([i, w]) => W(i, w)), flipW = FLIP_WORDS.map(([i, w]) => W(i, w));
  const bigSnaps = [3, 19].map(j => climbT(E, H, j, 'snap'));
  // ---- the auto chair cues (read off the screen) ----
  let lastLid = -9, dropped = 0;
  for (const a of S.auto.sort((x, y) => x.t - y.t)) {
    if (pureAt(a.t)) { dropped++; continue; }
    if (a.kind !== 'open' && gulps.some(g => Math.abs(a.t - g) < 0.35)) { log(a.t, 'lid19', { ...a, key: a.src }, 'folded into the spoken GULP'); continue; }
    if (bigSnaps.some(g => Math.abs(a.t - g) < 0.25) && a.kind === 'snap') { log(a.t, 'lid19', { ...a, key: a.src }, 'folded into the Big Chair snap'); continue; }
    if (a.t - lastLid < 0.12) { dropped++; continue; }
    put(a.t, 'lid19', { kind: a.kind, g: a.g, line: a.line }, a.src, 'auto (chair in frame)'); lastLid = a.t;
  }
  // flips: the whoosh as it leaves (Mia's spin), the limp deflate creak when it lands upside down; back: the shiver awake
  let lastF = -9, lastLimp = -9, nLimp = 0;
  const hitW = [W(30, 'flip'), W(30, 'flip#1'), W(30, 'flip#2')].filter(Number.isFinite);
  for (const f of S.flips.sort((x, y) => x.t1 - y.t1)) {
    if (pureAt(f.t1) || pureAt(f.t0)) { dropped++; continue; }
    if (f.dir > 0 && hitW.some(w => f.t1 > w - 0.45 && f.t1 < w + 0.3)) { dropped++; continue; }   // the montage's FLIP hit is that flip's sound
    if (f.dir > 0) {
      const dur = Math.max(0.15, f.t1 - f.t0);
      const nearWord_ = flipW.some(w => Math.abs(f.t1 - w) < 0.5);
      if (f.t0 - lastF > 0.14) { put(f.t0, 'flip19', { dur: +dur.toFixed(3), g: +(f.g * (nearWord_ ? 0.7 : 1)).toFixed(2), line: f.line }, f.src, 'auto (chair in frame)'); lastF = f.t0; }
      const lt = f.t1 + 0.04, crowded = lt < W(30, 'limp') + 1.5 && lt > W(30, 'stool') - 0.5;
      if (lt - lastLimp > (crowded ? 0.22 : 0.12) && !(crowded && nLimp > 10)) { put(lt, 'limp19', { kind: 'one', g: +(f.g * (crowded ? 0.7 : 1)).toFixed(2), line: f.line }, f.src, 'auto (chair in frame)'); lastLimp = lt; if (crowded) nLimp++; }
    } else put(f.t1 - 0.05, 'shiver19', { g: +f.g.toFixed(2), line: f.line }, f.src, 'auto (chair in frame)');
  }
  // ---- the end: one 1 s SCRAPE over the black (laid after the pure gate by audio.py: K.endScrape) ----
  // ---- non-diegetic: the crash-in whooshes, read off the cut list's crash beats (a dolly-in < 0.8 over <= 0.3 s) ----
  const crash = [];
  for (const g of (E.SEGS || [])) for (const b of g.beats || []) if (b.dolly !== undefined && b.dolly < 0.8 && (b.dur ?? 0.5) <= 0.3 && b.T !== undefined) crash.push({ T: b.T, dur: b.dur ?? 0.25 });
  for (const b of crash.sort((x, y) => x.T - y.T)) { const pk = b.T + 0.5 * b.dur; if (pureAt(pk)) continue; put(pk - 0.14, 'zoom', { g: 0.55, line: lineOf(pk) }, 'crash-in', 'crash-in (cut list)'); }
  // the cut thump is dropped under the big hits that land on a cut (the hit IS the cut's weight)
  for (const [i, w] of [[1, 'gulp'], [9, 'gulp'], [18, 'gulp'], [24, 'scrape'], [32, 'thoom'], [30, 'flip']]) { const t = W(i, w); if (hardNear(t, 0.15)) mute(t + 0.03, 0.12); }
  // the cut into the pure silence (L29 -> L30 is a hit, kept) and nothing on the black
  for (const c of CUTL || []) if (pureAt(c.t + 0.01)) mute(c.t, 0.05);

  // ---- the word cues ----
  const PASS = ['kind', 'g', 'n'];
  const opts = (c, q) => { const o = {}; for (const k of PASS) if (c[k] !== undefined) o[k] = c[k];
    if (c.dur !== undefined) o.dur = typeof c.dur === 'number' ? c.dur : +Math.max(0.1, anchor(E, H, c.i, c.dur.to) - q.g).toFixed(3);
    if (c.pre !== undefined) o.pre = c.pre; else if (c.lead) o.pre = c.lead;
    return o; };
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = { ...opts(c, q), line: c.i }, key = `${JSON.stringify(c.at ?? c.while)}`;
    if (q.w) base.dur = +Math.max(0.2, q.w[1] - q.w[0]).toFixed(3);
    if (pureAt(q.t)) { log(q.t, c.id, { ...base, key }, 'NOT PUSHED: in a pure silence'); skipped++; continue; }
    if (q.nd) { put(q.t, c.id, base, key, 'pushed (nd)'); continue; }
    if (q.seen) put(q.t, c.id, base, key, S.all ? 'pushed (snd=all)' : 'pushed (in frame)');
    else { skipped++; log(q.t, c.id, { ...base, key }, (q.ch || []).some(id => E.CH[id]) ? 'NOT PUSHED: not in frame' : 'NOT PUSHED: no such character'); }
  }
  LOG.sort((a, b) => a.t - b.t);
  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND19 = LOG; window.SND_REPORT = LOG; window.SND_MISSING_WORDS = [...new Set(S.missingWords)]; window.SND_MISSING_TAGS = [...new Set(S.missingTags)]; window.SND_MS = Math.round(S.ms || 0);
  window.SND_CHAIRS = S.chairList.map(c => c.name); window.SND_AUTO = { lids: S.auto.length, flips: S.flips.length, dropped };
  if (S.all) console.warn('cues.js: ?snd=all PREVIEW: gated cues ungated (never for the final)');
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + [...new Set(S.missingWords)].join(' '));
  if (skipped) console.log(`cues.js: ${skipped} cues not placed: ` + LOG.filter(r => r.status.startsWith('NOT')).map(r => `${r.line}:${r.id}`).join(' '));
}
