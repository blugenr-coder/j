// s23 "Never Look Back" - SOUND CUES (the sound part; s22's cues.js is the model: its anchors, gating, report).
// The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz and writes one ambience bed per run of frames with
// the same `st.amb`, the walkers' footsteps, and the r8 cut sounds (a cut_hit thump + a cut_air lead-in on every hard cut). This adds:
//   ambience(E, H, st)  per frame: the bed of the place (src/audio.py s23_amb): c23_street (dusk: wind, pigeons, the church clock and
//                       the LOW RUMBLE: it's the worm), c23_sunset (18-32: the same, sparser, the rumble up), c23_square (1, 16-17: the
//                       clock + pigeons, no rumble: not over the drains), c23_high (the steeple: wind, the clock close), c23_roof (the
//                       rooftops: wind, the net ropes), c23_room (the bedroom, 8-9), c23_hush (26-30: the rumble ALONE), c23_nest (33),
//                       c23_day (35: birds; no rumble, the drains are bolted), c23_off (the pure silences).
//   beats(E, H)         once, after the dry run: 'look23' (the schedule: the gate on the USER'S TRACK music/user_bg.wav, the silences),
//                       the story sounds on WORDS (OBJ), the crash-in whooshes (read off the cut list's crash beats), the flash-cut
//                       flicks (28, 30: read off the cut list), the cut-thump mutes under the big hits, and the report (window.SND23:
//                       every cue with its line, the nearest word and its time; src/snd23_report.js prints it).
//
// THE SOUND IN ONE LINE (SCRIPT.md "Sound design note" + the brief): dusk = wind + pigeons + the church clock + a faint low rumble under
// every street shot (the worm); every dive = two huge wing beats + the air rush + a macaw SCREECH; the talons on a drain cover = a
// metal CLANG + spark crackle (0 the cover clanks shut, 10 sparks, 13 CLANG); every copied voice ends each word with a slight squawk
// ("Peter!", "Zoe! Dinner!", "Mia! Cookies!", "Daniel! Help!"); the crossing heartbeat (20-22) over the rumble swelling under his
// sneakers (the clue); the net CRASH (24) + the rooftop cheer; the music CUTS on 26 into a tense PURE silence (voice only) until the
// cover SLIDES, the worm rises out (a wet groan) with its breathing drone under 27-30; flash flicks + memory echoes (28, 30); the lunge,
// the rise into WHOOSH (31-32), the SNAP on air; the warm end. MUSIC = the user's track only (the house format), flat ~10 dB under the
// voice where it plays: from frame 0, DROPPED for "Peter!" (back HARD with the talons on "Gone"), DROPPED from the beak opening (9)
// until the CLANG on "hit" (10), DROPPED for "Mia! Cookies!" until CLANG (13), sinking -9 dB under the tremble (20), DROPPED from
// "Daniel! Help!" through the dive (21-23: the heartbeat alone), back HARD on the net CRASH (24), CUT on 26 (the reveal: silence, then the
// worm's drone), back soft and warm on "reaching to save me" (29), DROPPED for the lunge (31), back HARD on WHOOSH (32), -6 dB for the
// Second Look (34), warm to the end (35-36).
//
// HOW IT IS AUTHORED: every cue is tied to a WORD of the voice (build/timing.json: W(line, 'word')), a line / shot start, or a rig
// time that the staging itself keys to words (web/test/sl23.js -> the acts: the grab tG, the cover ramps, the net drop, the worm rise /
// snap: each one is noted with its source below). NEVER absolute seconds: re-running the voice install re-times every cue. cues.js
// OWNS THE SOUND (cues an act pushes in events(H) are not mixed).

const ND = true;
// rig times (KEEP IN STEP with web/test/sl23.js / the acts): the net lands 0.45 s after W(24,'falls') - 0.05 (netDrop), the L34
// replay grab tG = W(34,'next') + 0.05 (R34 tS + 0.15)
const NET_LAND = ['falls', 0.4];
// ---------------------------------------------------------------------------------------------------------------------
// WORD cues, per line (0-based = timing.json i). at: 'word' | 'word#n' (n-th occurrence, 0-based) | ['word', dt] | number
// (fraction of the voiced line) | { start: dt } (the line's shot start) | { end: dt } (the line's last word end) | { next: dt }
// (the next line's shot start) | { we: 'word', dt } (a word's END) | { line, word, dt }. dur: number | { to: anchor }.
// lead: starts `lead` s before its anchor (its peak lands on the anchor). Extra fields (kind, g, far, per0, per1) pass to audio.py.
const OBJ = [
  // ---- ACT 1: the hook, the steeple, Mr. Pike, the robots, the gags, Mia, the voices, the window, Zoe ----
  { i: 0, at: { start: 0.0 }, id: 'dive23', dur: { to: ['takes', -0.02] }, nd: ND },                    // FRAME 0 mid-dive (sl23 L0: u 0.8 -> 1 eased to 'takes'): the air rush peaks on the grab
  { i: 0, at: { start: 0.04 }, id: 'screech23', kind: 'dive', nd: ND },                                   // the screech already in the air on frame 0
  { i: 0, at: ['takes', -0.02], id: 'talon23', kind: 'grab', nd: ND },                                    // "takes": the talons close round his torso (grab tG = 'takes'), the yank up
  { i: 0, at: ['takes', 0.56], id: 'clank23', nd: ND },                                                    // the cover CLANKS shut (cover23 ramp(tG + 0.35, 0.25): shut at tG + 0.6)
  { i: 0, at: ['takes', 0.3], id: 'flyoff23', dur: { to: { next: -0.05 } }, nd: ND },                     // the climb away with him (lift from tG + 0.2)
  { i: 1, at: 'lives', lead: 0.95, id: 'land23', nd: ND },                                                 // PAR.land eased ST(1) .. 'lives': the wing brakes, the talons on the stone on 'lives'
  { i: 1, at: { end: 0.05 }, id: 'squawk23', kind: 'call', g: 0.6, nd: ND },                              // settled on the steeple: one call over the town (far)
  { i: 2, at: { we: 'peter', dt: 0.0 }, id: 'squawk23', kind: 'tail', nd: ND },                           // the copied voice: "Peter!" ends in a squawk
  { i: 2, at: 'he', id: 'dive23', dur: { to: ['gone', -0.12] }, nd: ND },                                  // the replay dive (sl23 L2: u 0.55 -> 1 from 'he' to tG = 'gone' - 0.12)
  { i: 2, at: ['he', 0.1], id: 'screech23', kind: 'dive', g: 0.85, nd: ND },
  { i: 2, at: ['gone', -0.14], id: 'talon23', kind: 'grab', nd: ND },                                     // "Gone.": the grab
  { i: 2, at: ['gone', 0.25], id: 'case23', nd: ND },                                                      // the briefcase hits the cobbles (drop23 from tG; QA=1 measured the landing 0.37 s later), spins
  { i: 2, at: ['gone', 0.45], id: 'clank23', g: 0.8, nd: ND },                                            // the cover clanks shut (ramp(tG + 0.3, 0.25))
  { i: 4, at: ['corner', -0.05], id: 'sign23', nd: ND },                                                   // the DON'T TURN sign squeaks on its pole (the gag)
  { i: 4, at: ['grandpa', 0.2], id: 'brace23', dur: 1.3, nd: ND },                                         // Grandpa turning like a tank (turn23 stiff 1.3 s from 'grandpa' + 0.2): the brace squeaks
  { i: 5, at: 'name', id: 'twitch23', nd: ND },                                                            // her head twitches (twitch23 times: 'name', 'twitches' - 0.15)
  { i: 5, at: ['twitches', -0.15], id: 'twitch23', nd: ND },
  { i: 6, at: ['this', -0.05], id: 'waves23', dur: { to: { end: 0.3 } }, nd: ND },                         // the sound-wave rings flowing up to the steeple (fx23.waves from 'this')
  { i: 7, at: ['staring', -0.2], id: 'ruffle23', nd: ND },                                                 // the head tilts DOWN (tiltDown from 'staring' - 0.2): feathers ruffle
  { i: 9, at: ['opened', -0.2], id: 'beak23', nd: ND },                                                    // the beak opens WIDE (PAR.call from 'opened' - 0.2)
  { i: 9, at: { we: 'zoe' }, id: 'squawk23', kind: 'tail', nd: ND },                                      // "Zoe!" ... squawk
  { i: 9, at: { we: 'dinner' }, id: 'squawk23', kind: 'tail', nd: ND },                                   // "Dinner!" ... squawk
  { i: 10, at: { line: 9, word: 'dinner', dt: 0.4 }, id: 'dive23', dur: { to: ['hit', -0.02] }, nd: ND }, // the dive (from 'dinner' + 0.4) into the strike (u eased to 'hit')
  { i: 10, at: ['wings', -0.1], id: 'screech23', kind: 'dive', nd: ND },                                   // "Wings."
  { i: 10, at: ['hit', -0.01], id: 'clang23', kind: 'strike', nd: ND },                                    // "hit": the talons SLAM the iron cover: CLANG + sparks (fx23.sparks from 'hit')
  { i: 10, at: ['sparks', -0.15], id: 'spark23', dur: 0.8, nd: ND },                                       // the second spark burst ('sparks' - 0.15)
  { i: 10, at: ['flew', 0.08], id: 'talon23', kind: 'grab', nd: ND },                                     // the grab (zoeGrabT = 'flew' + 0.1)
  { i: 11, at: { line: 10, word: 'flew', dt: 1.735 }, id: 'pack23', nd: ND },                              // her backpack hits the street (let go at tG + 0.25 from the rising grab; QA=1 measured the landing 1.39 s later)
  { i: 11, at: ['nobody', -0.5], id: 'flyoff23', dur: 2.2, far: 0.7, nd: ND },                             // the parrot flying home, small, up the street
  // ---- ACT 2: Mia, CLANG, the shoe, the nest, the net, the bait, sunset, the crossing, the call, the turn, the dive, CRASH ----
  { i: 12, at: { we: 'mia#1' }, id: 'squawk23', kind: 'tail', nd: ND },                                   // "Mia!" ... squawk (Mom is AHEAD at the bakery door)
  { i: 12, at: { we: 'cookies' }, id: 'squawk23', kind: 'tail', nd: ND },                                 // "Cookies!" ... squawk
  { i: 13, at: { line: 12, word: 'cookies', dt: 0.0 }, id: 'dive23', dur: { to: ['clang', -0.02] }, nd: ND }, // the dive (from 'cookies' to the strike on 'clang')
  { i: 13, at: ['she', 0.0], id: 'screech23', kind: 'dive', nd: ND },
  { i: 13, at: ['grabbed', -0.05], id: 'swish', g: 0.7, nd: ND },                                         // I grabbed her hand (grabHand23 from 'grabbed' - 0.1)
  { i: 13, at: ['clang', -0.01], id: 'clang23', kind: 'strike', g: 1.1, nd: ND },                          // CLANG! the talons slam the cover in front of them (+ sparks)
  { i: 13, at: ['talons', 0.08], id: 'talon23', kind: 'grab', nd: ND },                                   // "Talons.": the grab (tG = 'talons' + 0.1)
  { i: 13, at: ['talons', 0.14], id: 'gasp1', g: 1.1, nd: ND },                                            // Mia's gasp
  { i: 14, at: { start: 0.0 }, id: 'flyoff23', dur: { to: ['too', 0.25] }, nd: ND },                      // lifted off his feet with her (the beats overhead)
  { i: 14, at: ['too', 0.25], id: 'shoe23', kind: 'slip', nd: ND },                                       // the shoe slips off in his hands (tRel14 = 'too' + 0.25)
  { i: 14, at: ['too', 0.67], id: 'shoe23', kind: 'land', nd: ND },                                       // he drops onto the cobbles (0.42 s fall: land23 at tLand14)
  { i: 15, at: { start: 0.1 }, id: 'flyoff23', dur: { to: { end: 0.4 } }, far: 0.5, nd: ND },             // the parrot carrying Mia up to the nest
  { i: 16, at: ['grabbed', 0.05], id: 'net23', kind: 'rip', nd: ND },                                     // the net ripped off the wall hooks (ripNet23 eased 0.6 s from 'grabbed')
  { i: 17, at: ['me', -0.1], id: 'swish', g: 0.7, nd: ND },                                                // "Me.": he points at himself (pointSelf23 from 'me' - 0.1)
  { i: 19, at: ["don't", 0.05], id: 'sign23', g: 0.7, nd: ND },                                            // the DON'T TURN sign passing
  { i: 20, at: { start: 0.05 }, id: 'rumble23', kind: 'shake', dur: { to: { end: 0.6 } }, nd: ND },       // THE CLUE: the cobbles tremble under his sneakers (fx23.pebbles rising from 'street')
  { i: 20, at: 'my', id: 'heart23', dur: { to: { line: 22, word: 'turn', dt: 0.0 } }, per0: 0.85, per1: 0.5, nd: ND }, // the heartbeat, faster to "don't turn" (stops dead)
  { i: 21, at: ['daniel', -0.12], id: 'beak23', nd: ND },                                                  // the beak opens (PAR.call from 'daniel' - 0.1)
  { i: 21, at: { we: 'daniel' }, id: 'squawk23', kind: 'tail', nd: ND },                                  // "Daniel!" ... squawk (Mia's voice)
  { i: 21, at: { we: 'help' }, id: 'squawk23', kind: 'tail', nd: ND },                                    // "Help!" ... squawk
  { i: 22, at: 'everything', id: 'whine23', dur: { to: { we: 'turn' } }, nd: ND },                        // "Everything in me screams don't turn": an inner ring rising, cut dead
  { i: 22, at: ['i', 0.1], id: 'swish', g: 0.8, nd: ND },                                                   // "I turn." (turn23 from 'i' + 0.05)
  { i: 23, at: { start: -0.1 }, id: 'dive23', dur: { to: { line: 24, word: 'falls', dt: 0.35 } }, nd: ND }, // the dive straight at him (dive23 u ST(23) - 0.1 ..), caught by the net
  { i: 23, at: ['parrot', -0.05], id: 'screech23', kind: 'dive', g: 1.1, nd: ND },
  { i: 24, at: ['falls', -0.05], id: 'net23', kind: 'drop', dur: 0.45, nd: ND },                          // the net falls (netDrop: 0.45 s from 'falls' - 0.05)
  { i: 24, at: NET_LAND, id: 'net23', kind: 'crash', nd: ND },                                            // CRASH: the net lands on the parrot, pinned on the cobbles
  { i: 24, at: [NET_LAND[0], NET_LAND[1] + 0.12], id: 'screech23', kind: 'thrash', nd: ND },             // tangled, screeching
  { i: 24, at: ['got', -0.05], id: 'cheer23', dur: { to: { line: 25, word: 'but', dt: 0.2 } }, nd: ND },  // "GOT IT!": the rooftops jump up cheering (cheer23 from 'got' - 0.1)
  // ---- ACT 3: the claw, the drain, THE WORM, the flash cuts, the grab, WHOOSH, the snap, the nest, the Second Look, the bread, the wave ----
  { i: 25, at: { start: 0.0 }, id: 'net23', kind: 'thrash', dur: { to: { end: 0.15 } }, nd: ND },         // the parrot thrashing in the net
  { i: 25, at: ['clawing', -0.05], id: 'talon23', kind: 'claw', nd: ND },                                 // one claw shoved through the net at his chest (netThrash t0 'clawing' - 0.05, fast 0.3)
  { i: 25, at: ['clawing', 0.02], id: 'screech23', kind: 'thrash', g: 1.1, nd: ND },
  { i: 25, at: ['clawing', 0.12], id: 'swish', g: 0.6, nd: ND },                                          // Daniel stumbles back (stumbleBack23 from 'clawing')
  { i: 26, at: ['slides', -0.1], id: 'slide23', dur: 0.9, nd: ND },                                       // the cover SLIDES aside as one block (cover23 0 -> 1 over 0.9 s from 'slides' - 0.1)
  { i: 26, at: ['slides', 0.0], id: 'rumble23', kind: 'surge', dur: { to: { line: 27, word: 'giant', dt: 0.1 } }, nd: ND }, // the rumble rising under the hole
  { i: 27, at: ['giant', -0.2], id: 'worm23', kind: 'rise', dur: 1.6, nd: ND },                           // THE WORM rises out (WORM.riseOut from 'giant' - 0.2, 1.6 s)
  { i: 27, at: ['mouth', -0.3], id: 'worm23', kind: 'mouth', dur: 1.3, nd: ND },                          // "All mouth.": the round toothy mouth opens (mouthAt 'mouth' - 0.3)
  { i: 27, at: 'rises', id: 'worm23', kind: 'drone', g: 0.55, dur: { to: { line: 31, word: 'worm', dt: -0.1 } }, nd: ND }, // its breathing under 27-30 (sound design, not music)
  { i: 28, at: { start: 0.0 }, id: 'memory19', nd: ND },                                                  // the 0.5 s flashback (the shaking sneakers)
  { i: 28, at: { start: 0.0 }, id: 'rumble23', kind: 'memory', dur: 0.5, nd: ND },
  { i: 29, at: { start: 0.05 }, id: 'ruffle23', g: 0.6, nd: ND },                                         // the open claw reaching, not grabbing (calm)
  { i: 29, at: ['save', -0.5], id: 'realise21', g: 1.1, nd: ND },                                         // "...to save me": the realisation
  { i: 30, at: { start: 0.08 }, id: 'screech23', kind: 'far', g: 0.5, nd: ND },                           // flash: the hook (the dive overhead) - a memory echo
  { i: 30, at: ['your', 0.04], id: 'spark23', dur: 0.7, g: 0.6, nd: ND },                                  // flash: the sparks off Zoe's disc (slowed 0.3x)
  { i: 30, at: ['then', 0.04], id: 'clang23', kind: 'memory', nd: ND },                                   // flash: the CLANG at Mia's feet
  { i: 31, at: ['worm', -0.08], id: 'worm23', kind: 'lunge', nd: ND },                                    // the worm lunges (WORM.lunge 0.6 s from 'worm' - 0.05)
  { i: 31, at: ['yank', -0.05], id: 'net23', kind: 'lift', nd: ND },                                      // "I yank up the net" (net23 lift eased 0.4 s from 'yank' - 0.05)
  { i: 31, at: ['yank', 0.0], id: 'riser23', dur: { to: { line: 32, word: 'whoosh', dt: -0.12 } }, nd: ND }, // the big rise into WHOOSH
  { i: 31, at: ['grab', 0.0], id: 'talon23', kind: 'catch', nd: ND },                                    // "...and grab that claw" (the claw eased into his fists by 'grab')
  { i: 32, at: ['whoosh', -0.1], id: 'burst23', nd: ND },                                                 // WHOOSH: bursting out from under the net, up (PAR.burst from 'whoosh' - 0.1)
  { i: 32, at: ['fly', 0.1], id: 'flyoff23', dur: { to: { next: -0.1 } }, nd: ND },
  { i: 32, at: ['air', 0.0], id: 'worm23', kind: 'snap', nd: ND },                                        // the worm bites the AIR under his sneakers (WORM.snap shut ON 'air': act3 hunt3)
  { i: 32, at: ['air', 0.35], id: 'worm23', kind: 'sink', dur: 1.4, nd: ND },                             // ...and sinks back down (from tS + 0.35, 1.4 s; tS = 'air')
  { i: 33, at: ['mia', -0.05], id: 'nest23', kind: 'jump', nd: ND },                                      // Mia jumps up (jumpUp23 from 'mia' - 0.05)
  { i: 33, at: ['alive', -0.15], id: 'nest23', kind: 'kids', nd: ND },                                    // all alive: happy cries
  { i: 33, at: ['bird', 0.05], id: 'squawk23', kind: 'happy', nd: ND },                                   // "It's a bird.": the parrot chirps at the back of the nest
  { i: 34, at: { start: 0.0 }, id: 'memory19', g: 1.1, nd: ND },                                          // THE SECOND LOOK: into the overhead replay
  { i: 34, at: { start: 0.2 }, id: 'slide23', dur: 0.8, g: 0.7, nd: ND },                                 // the cover slides open one step ahead (ramp(ST(34) + 0.2, 0.8))
  { i: 34, at: { start: 0.6 }, id: 'squawk23', kind: 'call', g: 0.7, nd: ND },                            // the parrot calls (PAR.call from tO + 0.4)
  { i: 34, at: ['next', -1.05], id: 'dive23', dur: 1.08, nd: ND },                                        // the dive (from tS - 1.0) to the grab
  { i: 34, at: ['next', 0.03], id: 'talon23', kind: 'grab', nd: ND },                                     // the talons lift him (tG = 'next' + 0.05)
  { i: 34, at: ['next', 0.45], id: 'worm23', kind: 'snap', g: 0.75, nd: ND },                             // the worm snaps on air (mouth shut by tG + 0.45)
  { i: 34, at: ['next', 1.17], id: 'clank23', nd: ND },                                                    // the cover clanks down (ramp(tG + 0.9, 0.25))
  { i: 35, at: ['bolted', -0.05], id: 'bars23', nd: ND },                                                 // the drains bolted: the iron bars
  { i: 35, at: ['best', -0.05], id: 'squawk23', kind: 'happy', nd: ND },                                  // the baker's best bread: a happy chirp
  { i: 36, at: ['calls', -0.1], id: 'squawk23', kind: 'call', g: 0.8, nd: ND },                           // the Parrot calls (PAR.call from 'calls' - 0.1)
  { i: 36, at: ['you', 0.45], id: 'swish', g: 0.6, nd: ND },                                               // they turn around and wave (turn23 0.6 s from 'you' - 0.1 -> wave23)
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
  const W = (i, w) => wordT(H, i, w), ss = j => H.shotStart(j), netLand = W(24, NET_LAND[0]) + NET_LAND[1];
  // the music (the user's track): [from, to, kind]; between them it is DROPPED. kind: 'open' (frame 0), 'hit' (back HARD on a word: no
  // fade-in), 'tense' (0.3 s fade-in), 'warm' (1.5 s), 'soft' (-6 dB), 'low' (-9 dB), 'warmsoft' (-6 dB, 1.5 s in). Every drop is a 15 ms
  // cut just before its hit; a window that starts where the last one ends glides to its level (audio.py s23_finish).
  const mus = [
    [0, W(2, 'peter') - 0.08, 'open'],                          // the hook ... Pike walking. DROPPED for "Peter!" (the copied voice in the hush)
    [W(2, 'gone') - 0.15, W(9, 'opened') - 0.22, 'hit'],        // back HARD with the talons on "Gone." ... the gags, the window. DROPPED as the beak opens
    [W(10, 'hit') - 0.02, W(12, 'mia#1') - 0.08, 'hit'],        // back HARD on the CLANG ("hit", the sparks) ... walking home. DROPPED for "Mia! Cookies!"
    [W(13, 'clang') - 0.02, W(20, 'my') - 0.05, 'hit'],         // back HARD on CLANG! ... the shoe, the net, the bait, sunset, the count
    [W(20, 'my') - 0.05, W(21, 'then') - 0.08, 'low'],          // sinks -9 dB under the tremble (the clue must be heard). DROPPED for "Daniel! Help!" .. the dive
    [netLand - 0.01, ss(26) - 0.03, 'hit'],                     // back HARD on the net CRASH ... the cheer, the claw. CUT on 26: the reveal
    [W(29, 'save') - 0.45, W(31, 'worm') - 0.1, 'warmsoft'],    // "...to save me": back soft and warm, the explanation. DROPPED for the lunge
    [W(32, 'whoosh') - 0.12, ss(34) - 0.02, 'hit'],             // back HARD on WHOOSH ... the nest
    [ss(34) - 0.02, ss(35) - 0.02, 'soft'],                     // the Second Look: -6 dB
    [ss(35) - 0.02, H.TOTAL + 1, 'warm'],                       // the bolted drains, the bread, the wave, to the end
  ].filter(w => w[1] - w[0] > 0.1);
  // silences: 'pure' = everything but the voice off (fx, beds, cut thumps, music): THE TENSE SILENCE before the drain slides (26) and
  // the breath before "I turn." (22)
  const sw = [[ss(26) + 0.3, W(26, 'slides') - 0.12, 'pure'], [wordEnd(H, 22, 'turn') + 0.03, W(22, 'i') - 0.03, 'pure']].filter(w => w[1] - w[0] > 0.1);
  // the beds' hush windows (by time, read by ambience): the reveal (26-30): the rumble alone
  const hush = [[ss(26), ss(31), 'reveal']];
  return { mus, sw, hush, netLand };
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
  S.K = schedule(E, H);
  for (const c of OBJ) { const g = anchor(E, H, c.i, c.at); S.cues.push({ c, nd: true, g, t: g - (c.lead || 0), src: '-' }); }
}
export function dry(E, H) {
  const T0 = performance.now();
  try { if (!S) setup(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
// the bed of the place: by the line + the sub-shot on screen (sl23 tags) + the look; the hush windows; the pure silences
function bedOf(E, H, lk) {
  const i = H.i, tag = (E.CUR && E.CUR.tag) || (H.E && H.E.CUR && H.E.CUR.tag) || '';
  if (lk === 'fday') return 'c23_day';
  if (i === 33) return 'c23_nest';
  if (lk === 'froom' || i === 8 || (i === 9 && tag === 'beak')) return 'c23_room';
  if (i === 1 || i === 16 || i === 17) return 'c23_square';
  if ((i === 6 && tag === 'waves') || i === 7 || (i === 21 && tag === 'beak')) return 'c23_high';
  if ((i === 18 && tag === 'roofs') || ((i === 24 || i === 25) && tag === 'got')) return 'c23_roof';
  return lk === 'fsunset' ? 'c23_sunset' : 'c23_street';
}
export function ambience(E, H, st) {
  if (!S) setup(E, H);
  const lk = E.curLookName || '', t = H.t;
  let k = bedOf(E, H, lk);
  if (inW(S.K.hush, t, ['reveal']) && k !== 'c23_day') k = 'c23_hush';
  if (inW(S.K.sw, t)) k = 'c23_off';
  st.amb = k; st.lake = false; st.crowd = ''; st.fire = false;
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
  const put = (t, id, o = {}, key = '', why) => { const { line, ...p } = o; H.push(t, id, p); log(t, id, { ...o, key }, why); };
  const mute = (t, w = 0.15) => H.push(t, 'cutmute17', { w });
  const pureAt = t => inW(K.sw, t, ['pure']);
  const r3 = x => +x.toFixed(3);

  // ---- the schedule (one event; audio.py s23_finish gates the user's track and the silences) ----
  put(0, 'look23', { mus: K.mus.map(w => [r3(w[0]), r3(w[1]), w[2]]), sw: K.sw.map(w => [r3(w[0]), r3(w[1]), w[2]]), line: 0 },
    `schedule: ${K.mus.length} music windows, ${K.sw.length} silences`);
  for (const w of K.mus) { log(w[0], `music on (${w[2]})`, { key: 'gate' }, 'schedule'); log(w[1], 'music off', { key: 'gate' }, 'schedule'); }
  for (const w of K.sw) { log(w[0], `silence(${w[2]}) ${(w[1] - w[0]).toFixed(2)} s`, { key: 'from' }, 'schedule'); log(w[1], 'silence end', { key: 'to' }, 'schedule'); }
  for (const w of K.hush) log(w[0], `bed hush (${w[2]}) ${(w[1] - w[0]).toFixed(2)} s`, { key: 'hush' }, 'schedule');

  // ---- non-diegetic: the crash-in whooshes, read off the cut list's crash beats ----
  const crash = [];
  for (const g of (E.SEGS || [])) for (const b of g.beats || []) if (b.dolly !== undefined && b.dolly < 0.8 && (b.dur ?? 0.5) <= 0.3 && b.T !== undefined) crash.push({ T: b.T, dur: b.dur ?? 0.25 });
  for (const b of crash.sort((x, y) => x.T - y.T)) { const pk = b.T + 0.5 * b.dur; if (pureAt(pk)) continue; put(pk - 0.14, 'zoom', { g: 0.55, line: lineOf(pk) }, 'crash-in', 'crash-in (cut list)'); }
  // the flashbacks: a tape flick on EVERY cut into / inside lines 28 and 30 (read off the cut list: they follow any re-cut)
  for (const c of CUTL || []) if ((c.line === 28 || c.line === 30) && !c.dis && !pureAt(c.t)) put(c.t - 0.06, 'flash23', { line: c.line }, 'flash cut', `cut list (line ${c.line} flash cuts)`);
  // the big hits own their cut: the engine's cut thump (and its air lead-in) on a hard cut within 0.35 s is dropped
  const big = [[0, 'takes'], [2, 'gone'], [10, 'hit'], [13, 'clang'], [26, 'slides'], [27, 'giant'], [31, 'worm'], [32, 'whoosh'], [32, 'bites']];
  for (const [i, w] of big) { const t = W(i, w), c = hardNear(t, 0.35); if (c) mute(c.t, 0.06); }
  { const c = hardNear(K.netLand, 0.35); if (c) mute(c.t, 0.06); }
  for (const c of CUTL || []) if (pureAt(c.t + 0.01)) mute(c.t, 0.05);

  // ---- the word cues ----
  const PASS = ['kind', 'g', 'n', 'pre', 'cut', 'far', 'per0', 'per1'];
  const opts = (c, q) => { const o = {}; for (const k of PASS) if (c[k] !== undefined) o[k] = c[k];
    if (c.dur !== undefined) o.dur = typeof c.dur === 'number' ? c.dur : +Math.max(0.1, anchor(E, H, c.i, c.dur.to ?? c.dur) - q.g).toFixed(3);
    if (c.lead) o.pre = c.lead;
    return o; };
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = { ...opts(c, q), line: c.i }, key = `${JSON.stringify(c.at)}`;
    if (pureAt(q.t)) { log(q.t, c.id, { ...base, key }, 'NOT PUSHED: in a pure silence'); skipped++; continue; }
    // a cue whose tail would run into a pure silence is cut at its start (the silence is total)
    for (const w of K.sw) if (q.t < w[0] && q.t + (base.dur || 2.5) > w[0]) base.cut = Math.min(base.cut ?? 9, +(w[0] - q.t).toFixed(3));
    put(q.t, c.id, base, key, 'pushed (word)');
  }
  LOG.sort((a, b) => a.t - b.t);
  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND23 = LOG; window.SND_REPORT = LOG; window.SND_MISSING_WORDS = [...new Set(S.missingWords)]; window.SND_MS = Math.round(S.ms || 0);
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + [...new Set(S.missingWords)].join(' '));
  if (skipped) console.log(`cues.js: ${skipped} cues not placed: ` + LOG.filter(r => r.status.startsWith('NOT')).map(r => `${r.line}:${r.id}`).join(' '));
}
