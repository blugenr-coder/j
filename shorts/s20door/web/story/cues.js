// s20 "I Was Too Big For The Door" - SOUND CUES (the sound part; s19's cues.js is the model: its anchors, gating, report).
// The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz and writes one ambience bed per run of frames with
// the same `st.amb`, the footsteps of the walkers, and the r8 cut sounds (a cut_hit thump + a cut_air lead-in on every hard cut).
// This file adds:
//   dry(E, H)           every dry-run frame: THE STOMPER FOOTSTEP TRACKER. m20/stompers20.js registers every footstep / slam /
//                       pound as SET.stompFX20.imp ({ age, p, amp, cobbles }) on the frame that poses it, and the camera shake is
//                       computed from exactly that list (each impact younger than 0.25 s, by its distance to the lens). The tracker
//                       reads the same list, so every impact that shakes the camera gets its BOOM (deep boom + rumble + the cobble
//                       rattle when it lands on the square) at the impact's own time, gained by the same distance law as the shake.
//                       An impact is taken only when it is seen in two consecutive frames at the same impact time (a held pose
//                       that re-registers the same age every frame is not a footstep) and first seen < 0.07 s old (not one that
//                       happened before the cut).
//   ambience(E, H, st)  per frame: the bed of the place (src/audio.py s20_amb: c20_day / c20_fest / c20_room / c20_night /
//                       c20_night3 / c20_sun) and c20_off in the silences.
//   beats(E, H)         once, after the dry run: 'door20' (the schedule: the music sections + the silences + the black), the
//                       tracked footstep BOOMs, the story sounds on WORDS (OBJ), the crash-in whooshes (read off the cut list's
//                       crash beats), the cut-thump mutes under the big hits, and the report (window.SND20: every cue with its
//                       line, the nearest word and its time; src/snd20_report.js prints it).
//
// THE SOUND IN ONE LINE: the Stompers are FELT (every footstep a deep BOOM + rumble + cobbles rattling, on the shake), the Door is
// an old wooden thing that is failing (creak, the nail PING on the spoken "Ping", the bulge groan, the warm hum, three nails
// firing, the white-hot roar, the explosion), the four roles each have their own flash (Brick: a stone thud-chime, Stilt: a rising
// wooden slide-whistle shimmer, Stretch: a rubbery boing-zip, Puff: an airy balloon-bell) and their own power sound; Daniel is the
// comedy (BONK, the cricket in the dead silence, the marker squeak, the splash, the sandbags) until the grow (a rising swell, the
// hoodie stretching, a seam rip on "crop"). The music is ORIGINAL and procedural (audio.py music20, one theme in many dresses),
// flat ~10 dB under the voice when it plays, DROPPED in the tense stretches (the carving hold, the dead silence, the PING, the
// heartbeat, the white-hot run, the explosion, the new door's creak + PING); 1 s hold; black (nothing).
//
// HOW IT IS AUTHORED (as s15 / s17 / s18 / s19):
//  * Every cue is tied to a WORD of the voice (build/timing.json: W(line, 'word')), a line / shot start, or a rig event that is
//    itself keyed to words (the shots' rigs are pure functions of word times: the footsteps). NEVER absolute seconds: re-running the
//    voice install re-times every cue. Offsets after a word mirror the shot's rig offsets (e.g. the new door's nail pops at
//    W(37, 'creaking') + 0.25 because the shot pops it there).
//  * THE USER'S RULE: a sound that comes from an object is on screen when it sounds: every OBJ cue is placed on the beat the shot
//    list stages on screen (docs/shotlist.md); C('id') cues are gated on that character being in frame.
//  * cues.js OWNS THE SOUND. Cues an act pushes in its events(H) are NOT mixed (window.SND_ACT_IGNORED + a warning).

const C = (...ids) => ({ ch: ids });
const ND = true;
// ---------------------------------------------------------------------------------------------------------------------
// WORD cues, per line (0-based = timing.json i). at: 'word' | 'word#n' (n-th occurrence, 0-based) | ['word', dt] | number
// (fraction of the voiced line) | { start: dt } (the line's shot start) | { end: dt } (the line's last word end) | { next: dt }
// (the next line's shot start) | { we: 'word', dt } (a word's END) | { line, word, dt }. dur: number | { to: anchor }.
// lead: starts `lead` s before its anchor (its peak lands on the anchor). Extra fields (kind, g, n, per, pre) pass to audio.py.
const OBJ = [
  // ---- ACT 1: the hook, the flattened house, the four bodies, the wall asleep, the carving, the hoodie, the birthday, BONK ----
  { i: 0, at: { start: 0.0 }, id: 'flash20', kind: 'brick', pre: 0.0, nd: ND },                                  // frame 0: mid-step, the RED flash already up
  { i: 0, at: ['body', -0.22], id: 'flex20', nd: ND },                                                             // out a Brick kid, fists up
  { i: 0, at: ['so', -0.03], id: 'night20', kind: 'hook', nd: ND },                                                 // HARD CUT to the crest: a low air drop + the moon's hush
  { i: 0, at: ['so', 0.1], id: 'rise20', dur: 1.5, nd: ND },                                                        // three Stompers stand up: rock grinding, the cracks lighting
  { i: 1, at: ['only', -0.05], id: 'mat20', nd: ND },                                                               // the WELCOME mat: a sad little dust settle, one pebble
  { i: 2, at: ['one', -0.15], id: 'flash20', kind: 'brick', nd: ND },                                               // the four flashes in a row, each its own
  { i: 2, at: ['of', -0.15], id: 'flash20', kind: 'stilt', nd: ND },
  { i: 2, at: ['four', -0.15], id: 'flash20', kind: 'stretch', nd: ND },
  { i: 2, at: ['bodies', -0.15], id: 'flash20', kind: 'puff', nd: ND },
  { i: 3, at: ['bounce', -0.9], id: 'boulder20', dur: 0.9, nd: ND },                                                // the boulder flies in (0.9 s, the rig)
  { i: 3, at: ['bounce', 0.0], id: 'crumble20', nd: ND },                                                           // smash on his shoulder, crumbles to gravel
  { i: 3, at: ['bounce', 0.4], id: 'brush20', nd: ND },                                                             // he brushes off his shoulder
  { i: 4, at: ['you', -0.1], id: 'stilt20', dur: { to: ['over', 0.25] }, nd: ND },                                  // the long leg swings over the roof: a long creaky stride
  { i: 5, at: ['rubber', -0.3], id: 'wail20', nd: ND },                                                             // the toddler slips off the balcony: "waah"
  { i: 5, at: ['rubber', 0.05], id: 'zip20', dur: { to: ['catch', -0.05] }, nd: ND },                               // the arms SHOOT across the square: rubber zip
  { i: 5, at: ['catch', 0.0], id: 'catch20', nd: ND },                                                              // caught: a rubbery thwap + a giggle
  { i: 6, at: ['puff', -0.1], id: 'inflate20', dur: 0.55, nd: ND },                                                 // she balloons up
  { i: 6, at: ['you', 0.0], id: 'floaty20', dur: { to: ['roofs', 0.3] }, nd: ND },                                  // floating up with the little kids
  { i: 6, at: ['roofs', 0.25], id: 'giggle', g: 0.8, nd: ND },                                                      // set down on the roof
  { i: 7, at: { start: 0.1 }, id: 'snore20', dur: { to: { next: 0.0 } }, nd: ND },                                  // the Brick kids asleep standing up
  { i: 7, at: ['they', 0.4], id: 'coo20', nd: ND },                                                                 // the pigeon on his head
  { i: 8, at: ['and', -0.05], id: 'carve20', kind: 'hint', nd: ND },                                                // THE FIFTH PANEL: a low stone shimmer (the motif, unresolved)
  { i: 9, at: ['mom', 0.0], id: 'hoodie20', nd: ND },                                                                // Mom holds the huge hoodie up against him
  { i: 9, at: ["you'll", 0.2], id: 'hoodie20', g: 0.6, nd: ND },
  { i: 10, at: ['brick', -0.15], id: 'flash20', kind: 'brick', g: 1.1, nd: ND },                                    // Kyle: RED flash
  { i: 10, at: ['cracking', 0.0], id: 'knuckle20', nd: ND },                                                        // knuckles crack with gravel (SET.crackKnuckles20 t0)
  { i: 10, at: ['knuckles', 0.0], id: 'knuckle20', g: 1.1, nd: ND },
  { i: 11, at: ['bonked', -0.02], id: 'bonk20', nd: ND },                                                           // BONK (wooden, comedic)
  { i: 11, at: ['bonked', 0.12], id: 'glasses20', nd: ND },                                                         // his glasses fly off
  { i: 11, at: ['bonked', 0.25], id: 'gasp20', g: 0.7, nd: ND },                                                    // the line goes "ooh"
  { i: 12, at: ['came', 0.1], id: 'cricket20', dur: { to: { next: -0.05 } }, nd: ND },                             // DEAD SILENCE: one cricket
  { i: 12, at: ['sleeves', 0.0], id: 'flap20', dur: { to: { next: -0.1 } }, nd: ND },                               // sleeves flapping
  // ---- ACT 2: DOOR!, the laugh, the mop, the marker, night 1 (half moon), the fountain, PING, day 2, night 2, the nails ----
  { i: 13, at: ['his', 0.1], id: 'laughs20', kind: 'kids', dur: { to: { next: 0.0 } }, nd: ND },                    // the kids laugh at the mime
  { i: 14, at: { start: 0.0 }, id: 'laughs20', kind: 'square', dur: { to: { next: 0.1 } }, nd: ND },                // THE SQUARE CRACKED UP
  { i: 14, at: ['even', 0.05], id: 'hoho20', nd: ND },                                                              // the Mayor laughs hardest
  { i: 14, at: ['mop', -0.12], id: 'mop20', kind: 'hand', nd: ND },                                                 // he hands me a MOP
  { i: 15, at: ['drew', 0.0], id: 'marker20', dur: { to: ['forehead', -0.05] }, nd: ND },                           // the marker on my forehead: squeaks
  { i: 15, at: ['forehead', 0.15], id: 'sniff20', nd: ND },                                                         // the trembling lip
  { i: 16, at: ['reached', -0.25], id: 'grind20', dur: 1.6, nd: ND },                                               // the block arm comes over the wall
  { i: 16, at: ['reached', 0.3], id: 'grunt15', kind: 'kid', g: 1.1, nd: ND },                                      // the Brick kids shove it back
  { i: 16, at: ['i', 0.0], id: 'run20', dur: { to: { next: 0.0 } }, nd: ND },                                       // I ran to help: sneakers + sleeves flapping
  { i: 17, at: { start: 0.15 }, id: 'scoop20', nd: ND },                                                            // scooped up by the hood
  { i: 17, at: ['floated', 0.0], id: 'floaty20', dur: { to: ['into', 0.0] }, g: 0.7, nd: ND },                      // floated off
  { i: 17, at: ['floated', 0.35], id: 'pat20', n: 3, nd: ND },                                                      // pat pat pat on my head
  { i: 17, at: ['fountain', 0.0], id: 'splash20', nd: ND },                                                         // SPLASH (SET.splash20 from W(17,'fountain'))
  { i: 18, at: ['creaked', -0.25], id: 'creak20', kind: 'old', dur: { to: ['a', 0.3] }, nd: ND },                   // The Door creaked (the planks shudder)
  { i: 18, at: ['ping', -0.05], id: 'ping20', kind: 'pop', lead: 0.0, nd: ND },                                     // PING: the nail pops ON the spoken "Ping" (pops k 7 t0)
  { i: 18, at: ['ping', 0.55], id: 'tink20', nd: ND },                                                              // ...and lands at the Mayor's feet
  { i: 19, at: { start: 0.0 }, id: 'groan20', dur: { to: ['bulging', 0.45] }, nd: ND },                             // the planks bow out (bulge 0 -> 1)
  { i: 19, at: { start: 0.2 }, id: 'mopping20', dur: { to: { next: 0.0 } }, nd: ND },                               // Daniel mopping the cobbles
  { i: 19, at: ['bulging', 0.0], id: 'hum20', kind: 'leak', dur: { to: { next: 0.0 } }, nd: ND },                   // light leaking: a faint warm hum
  { i: 20, at: { start: 0.0 }, id: 'hum20', kind: 'warm', dur: { to: ['a', 0.6] }, nd: ND },                        // "Warm. Humming." (palm on the planks)
  { i: 20, at: { start: 0.12 }, id: 'palm20', nd: ND },
  { i: 20, at: ['stepped', -0.4], id: 'stilt20', kind: 'pass', dur: { to: ['over', 0.5] }, nd: ND },                // a Stilt kid steps over me
  { i: 20, at: ['over', 0.15], id: 'bucket20', nd: ND },                                                            // the bucket rocks
  { i: 21, at: ['bricks', -0.25], id: 'crack20', n: 4, dur: { to: ['cracking', 0.35] }, nd: ND },                   // Bricks cracking
  { i: 21, at: ['buried', -0.38], id: 'sandbag20', nd: ND },                                                        // the stack falls on him (bags animate tb-0.35 .. tb+0.05)
  { i: 22, at: ['three', 0.0], id: 'ping20', kind: 'fire', nd: ND },                                                // The Door spat three nails (pops k 2 / 11 / 16)
  { i: 22, at: ['three', 0.18], id: 'ping20', kind: 'stick', nd: ND },                                              //   (one sticks in a lamp post: thunk + twang)
  { i: 22, at: ['nails', 0.0], id: 'ping20', kind: 'fire', g: 1.1, nd: ND },
  { i: 23, at: { start: 0.1 }, id: 'dig20', dur: { to: ['looked', -0.1] }, nd: ND },                                // digging out of the sandbags
  { i: 23, at: ['shorter', 0.05], id: 'carve20', kind: 'tell', g: 0.6, nd: ND },                                    // ...looked shorter (a tiny dark tell)
  // ---- ACT 2 end: full moon, five Stompers, the four clause cuts ----
  { i: 24, at: { start: 0.0 }, id: 'night20', kind: 'full', nd: ND },                                               // Full moon: a deep dread swell
  { i: 25, at: ['shattered', -0.02], id: 'shatter20', nd: ND },                                                     // The wall shattered (Bricks fly)
  { i: 25, at: ['shattered', 0.2], id: 'kidyell20', kind: 'whoa', nd: ND },
  { i: 25, at: ['bowling', -0.35], id: 'strike20', nd: ND },                                                        // Stilts fell like bowling pins: STRIKE (tip tb-0.35 .. tb+0.6)
  { i: 25, at: ['stretches', 0.0], id: 'knot20', dur: { to: ['knotted', 0.25] }, nd: ND },                          // Stretches got knotted
  { i: 25, at: ['popped', -0.02], id: 'pop20', nd: ND },                                                            // Puffs got popped (swat, POP, the air out)
  { i: 25, at: ['popped', 0.6], id: 'hay20', nd: ND },                                                              //   ...she drops into the hay cart
  // ---- ACT 3: the grab, DOOR BOY RUN, white-hot, the shadow, the match, THE FIFTH ONE, the throw, the explosion, the GROW ----
  { i: 26, at: ['grabbed', -1.0], id: 'grind20', dur: 1.0, g: 0.8, nd: ND },                                        // the arm reaching down
  { i: 26, at: ['grabbed', 0.0], id: 'crunch20', nd: ND },                                                          // the fist closes round Kyle: rock CRUNCH
  { i: 26, at: ['grabbed', 0.08], id: 'kidyell20', kind: 'yelp', nd: ND },                                          // Kyle: "hey-!"
  { i: 26, at: ['lifted', -0.1], id: 'mouth20', dur: { to: { next: 0.2 } }, nd: ND },                               // lifted toward the glowing mouth: a growing furnace growl
  { i: 27, at: ['door', -0.08], id: 'shout20', dur: { to: { we: 'run', dt: 0.15 } }, nd: ND },                     // the crowd: "DOOR BOY, RUN!"
  { i: 27, at: ['at', -0.3], id: 'run20', kind: 'hard', dur: { to: { line: 28, word: 'my', dt: 0.0 } }, nd: ND },  // he sprints AT it
  { i: 27, at: ['at', 0.12], id: 'mop20', kind: 'drop', nd: ND },                                                   // the mop dropped on the cobbles
  { i: 28, at: { start: -0.15 }, id: 'roar20', dur: { to: { line: 31, word: 'exploded', dt: 0.0 } }, nd: ND },     // the Door WHITE-HOT: a roaring furnace hum (blazes on "blazed")
  { i: 28, at: ['blazed', -0.05], id: 'blaze20', nd: ND },                                                          // ...the flare
  { i: 28, at: ['huge', -0.6], id: 'swell20', dur: 0.6, nd: ND },                                                   // the shadow climbs the fronts: a deep swell ON "huge"
  { i: 29, at: ['feet', -0.1], id: 'carve20', kind: 'hint', g: 0.9, nd: ND },                                       // the carving's two giant feet (the motif again)
  { i: 29, at: ['then', -0.05], id: 'dis20', nd: ND },                                                              // the dissolve, feet onto feet
  { i: 29, at: ['matching', 0.0], id: 'carve20', kind: 'match', nd: ND },                                           // ...matching them (the motif RESOLVES)
  { i: 30, at: ['snapped', 0.0], id: 'snap20', nd: ND },                                                            // he snaps off a brick knuckle (crack, gravel)
  { i: 30, at: ['threw', 0.1], id: 'throw20', kind: 'small', nd: ND },                                              // throw whoosh (the chunk flies threw+0.12 .. door+0.25)
  { i: 30, at: ['door', 0.25], id: 'smack20', nd: ND },                                                             // it smacks into the white-hot frame
  { i: 31, at: ['exploded', -0.03], id: 'explode20', nd: ND },                                                      // THE DOOR EXPLODED
  { i: 31, at: ['white', -0.1], id: 'beam20', dur: { to: { line: 32, word: 'and', dt: 0.0 } }, nd: ND },           // the light column bends across the square
  { i: 31, at: ['hit', 0.0], id: 'hitchest20', nd: ND },                                                            // ...and hits my chest (onto his toes)
  { i: 32, at: ['and', -0.05], id: 'grow20', dur: { to: ['stompers', 0.25] }, nd: ND },                             // THE GROW: a rising swell, the hoodie stretching
  { i: 32, at: ['stompers', 0.25], id: 'growhit20', nd: ND },                                                       // the size beat lands (head past the Stomper's)
  { i: 32, at: ['crop', -0.05], id: 'rip20', nd: ND },                                                              // the seam rip: CROP TOP
  { i: 33, at: ['fingers', -0.2], id: 'pluck20', nd: ND },                                                          // the fist pried open, Kyle plucked out
  { i: 33, at: ['fingers', 0.15], id: 'kidyell20', kind: 'whoa', g: 0.8, nd: ND },
  { i: 33, at: ['threw', -0.3], id: 'throw20', kind: 'giant', nd: ND },                                             // THREW that Stomper: a huge whoosh
  { i: 33, at: ['threw', 0.2], id: 'tumble20', dur: { to: { next: 0.0 } }, nd: ND },                               // ...tumbling away, flailing, fading
  { i: 33, at: ['threw', 2.6], id: 'farthud20', nd: ND },                                                            // it lands far over the mountain (stompThrown20 dur 2.6)
  { i: 34, at: ['at', 0.0], id: 'blink20', nd: ND },                                                                // they look at me (a nervous little rock creak)
  { i: 34, at: ['at#1', 0.0], id: 'blink20', g: 0.8, nd: ND },                                                      // ...at each other
  { i: 34, at: ['and', -0.3], id: 'comedy20', dur: { to: { next: 0.0 } }, nd: ND },                                 // and RAN (comedy footsteps, arms pumping)
  { i: 35, at: ['my', 0.0], id: 'carve20', kind: 'trace', dur: { to: ['door', 0.2] }, nd: ND },                     // the light traces the fifth figure into a GIANT
  { i: 35, at: ['grew', 0.0], id: 'hoodie20', kind: 'tug', g: 0.9, nd: ND },                                        // tugging the crop top down
  { i: 36, at: ['rides', 0.1], id: 'thermos20', nd: ND },                                                           // Kyle offers the tiny thermos
  { i: 37, at: ['last', -0.2], id: 'skip20', dur: { to: ['try', 0.2] }, nd: ND },                                   // Mia skips through (no flash)
  { i: 37, at: ['and', -0.1], id: 'creak20', kind: 'new', dur: { to: ['creaking', 0.6] }, nd: ND },                 // the new door CREAKS
  { i: 37, at: ['creaking', 0.25], id: 'ping20', kind: 'pop', g: 1.05, nd: ND },                                    // ...PING (newDoorRig20 pops k 7 at 'creaking' + 0.25)
  { i: 37, at: ['creaking', 0.8], id: 'tink20', kind: 'spin', nd: ND },                                             // the nail spinning onto the cobbles
];
const ACT_CUES = 'ignore';
// the beds by place: [line range, kind]; the first match wins (else the look name)
const PLACE = [[[10, 11], 'c20_fest'], [[13, 14], 'c20_fest']];
const AMB = [[/^froom/, 'c20_room'], [/^fsun/, 'c20_sun'], [/^fnight/, 'night'], [/^fday/, 'c20_day']];
// ---------------------------------------------------------------------------------------------------------------------
let S = null;
const DT = 1 / 60;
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
function chSeen(E, H, id, maxD = 30) {
  const ch = E.CH[id]; if (!ch || !ch.g.userData.active || !ch.g.visible) return false;
  const p = ch.g.position, s = ch.g.scale.y || 1;
  for (const y of [0.3, 0.9, 1.6, 2.0]) { const q = p.clone().setY(p.y + y * s); if (H.inView(q) && q.distanceTo(H.camera.position) < maxD) return true; }
  return false;
}

// ---------------------------------------------------------------------------------------------------------------------
// THE SCHEDULE (pure in the words): the music sections, the silences, the black
function schedule(E, H) {
  const W = (i, w) => wordT(H, i, w), TM = H.TIMING.timing, ss = j => H.shotStart(j);
  const black = TM[37].end + 1.0;                  // the shot list's black card: 1 s hold on Mia's grin after the last word
  // the music: [from, to, kind]; between them it is DROPPED
  const mus = [
    [0, W(0, 'so') - 0.04, 'heroic'],              // frame 0: the red flash, a Brick kid flexing: the theme, heroic
    [W(0, 'so') - 0.04, ss(2), 'dread'],           // HARD CUT: the Stompers rise under the full moon; the flattened house
    [ss(2), ss(7), 'town'],                        // the four bodies (bouncy town theme)
    [ss(7), ss(8), 'lull'],                        // the wall asleep (a night lullaby)
    [ss(8), W(8, 'and') - 0.06, 'myst'],           // tilt up to the carving ... DROPPED for the hold on the feet
    [W(8, 'the#1') - 0.05, ss(9), 'town2'],        // "The carver ran out of room." (the shrug)
    [ss(9), ss(10), 'box'],                        // Mom's hoodie (a music box)
    [ss(10), W(11, 'bonked') - 0.08, 'fest'],      // the birthday line ... cut dead before the BONK
    [ss(13), ss(15), 'tease'],                     // "He got DOOR!", the laugh, the mop
    [ss(15), ss(16), 'sad'],                       // the marker door, the trembling lip
    [ss(16), ss(18), 'sneak'],                     // night 1: the reach, I ran to help, the Puff, the fountain
    [ss(19), ss(21), 'myst2'],                     // day 2: bulging, leaking, warm, humming
    [ss(21), W(22, 'heartbeat') - 0.15, 'pulse'],  // night 2: the pounding, the sandbags, the nails ... the heartbeat: DROPPED
    [ss(24), ss(26), 'battle'],                    // full moon, five Stompers, the four cuts
    [ss(26), ss(27), 'dread2'],                    // the grab, the glowing mouth
    [ss(27), W(27, 'at') - 0.05, 'battle2'],       // DOOR BOY, RUN! ... "At it.": DROPPED (the white-hot roar, the shadow)
    [ss(29), ss(30), 'myst'],                      // Kyle sees the carving (the realisation)
    [ss(30), W(31, 'exploded') - 0.05, 'rise'],    // THE FIFTH ONE DIDN'T FIT, the throw: building ... the explosion: DROPPED
    [W(32, 'my') - 0.05, ss(34), 'hero'],          // the crop top; plucked, thrown: the theme, HEROIC, major
    [ss(34), ss(35), 'comic'],                     // the four run away
    [ss(35), ss(37), 'warm'],                      // I grew into it; morning, the wall, Kyle on my shoulder
    [ss(37), W(37, 'and') - 0.12, 'box'],          // the new door, Mia ... the creak + PING alone; hold; black
  ].filter(w => w[1] - w[0] > 0.1);
  // silences: 'bed' = the place bed + the music off (fx still play), 'pure' = everything off (fx, cut thumps, beds)
  const sw = [
    [ss(12) - 0.02, ss(13) - 0.02, 'bed'],         // "I came out... exactly the same.": DEAD SILENCE (one cricket, the sleeves)
    [black, H.TOTAL + 2, 'pure'],                  // the black
  ].filter(w => w[1] - w[0] > 0.05);
  return { mus, sw, black };
}
const inW = (ws, t, kinds) => ws.some(w => t >= w[0] && t < w[1] && (!kinds || kinds.includes(w[2])));

// ---------------------------------------------------------------------------------------------------------------------
// THE STOMPER FOOTSTEP TRACKER (reads SET.stompFX20.imp: the same list the camera shake is computed from)
function impactsDry(E, H) {
  const FX = E.SET && E.SET.stompFX20; if (!FX || FX.stamp !== E.T || !FX.imp || !FX.imp.length) return;
  const cam = H.camera.position, shake = FX.shakeK ?? 1;
  for (const im of FX.imp) {
    const tImp = H.t - im.age;
    if (S.imps.some(x => x.seed === im.seed && Math.abs(x.t - tImp) < 0.08)) continue;
    const c = S.cand.find(x => x.seed === im.seed && Math.abs(x.t - tImp) < 0.004);
    if (c && c.n === H.n - 1 && c.age0 < 0.07) {
      const d = im.p.distanceTo(cam), env = (im.amp ?? 1) * clamp(30 / Math.max(12, d), 0.12, 1.25) * (shake > 0 ? 1 : 0.6);
      S.imps.push({ t: c.t, seed: im.seed, amp: im.amp ?? 1, d: +d.toFixed(1), env: +env.toFixed(3), cob: !!im.cobbles, dust: im.dust ?? 1, line: H.i, tag: (E.CUR && E.CUR.tag) || '' });
      S.cand = S.cand.filter(x => x !== c); continue;
    }
    if (c) { c.n = H.n; continue; }
    S.cand.push({ seed: im.seed, t: tImp, n: H.n, age0: im.age });
  }
  if (S.cand.length > 400) S.cand = S.cand.filter(x => H.n - x.n < 3);
}

function setup(E, H) {
  S = { all: E.Q && E.Q.get && E.Q.get('snd') === 'all', cues: [], report: [], missingWords: [], ms: 0, imps: [], cand: [] };
  const orig = H.push; S.actCues = [];
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats && ACT_CUES !== 'keep') { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    return orig(t, id, o);
  };
  S.K = schedule(E, H);
  for (const c of OBJ) {
    const g = anchor(E, H, c.i, c.at);
    if (c.nd || !c.src) { S.cues.push({ c, nd: true, g, t: g - (c.lead || 0), src: '-' }); continue; }
    S.cues.push({ c, ch: (c.src.ch || []), g, t: g - (c.lead || 0), seen: false, src: (c.src.ch || []).join('|') });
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
    if (q.ch.some(id => chSeen(E, H, id, 30))) q.seen = true;
  }
  impactsDry(E, H);
}
export function ambience(E, H, st) {
  const lk = E.curLookName || '', i = H.i;
  const p = PLACE.find(([r]) => i >= r[0] && i <= r[1]);
  let k = p && !/^fnight/.test(lk) ? p[1] : null;
  if (!k) { const m = AMB.find(([re]) => re.test(lk)); k = m ? m[1] : (H.indoor ? 'c20_room' : 'c20_day'); }
  if (k === 'night') k = i >= 24 ? 'c20_night3' : 'c20_night';
  if (S && inW(S.K.sw, H.t)) k = 'c20_off';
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

  // ---- the schedule (one event; audio.py s20_finish renders the music, gates the silences) ----
  put(0, 'door20', { mus: K.mus.map(w => [+w[0].toFixed(3), +w[1].toFixed(3), w[2]]), sw: K.sw.map(w => [+w[0].toFixed(3), +w[1].toFixed(3), w[2]]), black: +K.black.toFixed(3), line: 0 },
    `schedule: ${K.mus.length} music sections, ${K.sw.length} silences`);
  for (const w of K.mus) { log(w[0], `music(${w[2]})`, { key: 'on' }, 'schedule'); log(w[1], 'music off', { key: 'off' }, 'schedule'); }
  for (const w of K.sw) log(w[0], `silence(${w[2]})`, { key: 'from' }, 'schedule');
  log(K.black, 'BLACK', { key: '' }, 'schedule');

  // ---- the Stomper footsteps (tracked: on the shake) ----
  const imps = S.imps.sort((a, b) => a.t - b.t); let lastB = -9;
  for (const m of imps) {
    if (pureAt(m.t)) continue;
    const g = clamp(Math.pow(m.env, 0.6), 0.18, 1.25), far = clamp((m.d - 25) / 140, 0, 1);
    const comic = m.line === 34 && m.amp < 0.9, pound = !m.cob && m.dust > 0 && m.line >= 21 && m.line <= 23 && m.amp < 1.35;   // the fists on the wall (the 'One footstep' is amp 1.4)
    const kind = comic ? 'run' : m.dust === 0 ? 'land' : pound ? 'pound' : 'step';
    const close = m.t - lastB < 0.09; lastB = m.t;
    put(m.t, 'boom20', { kind, g: +(g * (close ? 0.6 : 1)).toFixed(2), far: +far.toFixed(2), cob: kind === 'pound' ? 0 : m.cob ? 1 : 0.5, line: m.line }, `${m.tag} d ${m.d} env ${m.env}`, 'auto (tracked footstep, on the shake)');   // cob 1: the square's setts (they jump on screen); 0.5: the ridge / road stones
  }
  // L22-23: the footsteps the leak light pulses with (sl20 beat22: max(0, sin((t - W(22,'footsteps')) * 2.9)) ** 6 peaks), far
  // BOOMs under the heartbeat; and the heartbeat itself (lub at W(22,'heartbeat') + k * 0.86, dub + 0.18: beat22's own curve)
  { const tf = W(22, 'footsteps'), th = W(22, 'heartbeat'), end = H.shotStart(24) - 0.1;
    for (let s = tf + (Math.PI / 2) / 2.9; s < end; s += 2 * Math.PI / 2.9) put(s, 'boom20', { kind: 'pound', g: 0.55, far: 0.7, cob: 0, line: lineOf(s) }, "W(22,'footsteps') pulse", 'pushed (the light pulse)');
    put(th - 0.01, 'heart20', { per: 0.86, dur: +(end - th + 0.01).toFixed(3), line: 22 }, "W(22,'heartbeat')", 'pushed (nd)');
    // the Door's hum through night 2's end, throbbing on those same footstep pulses and, from the heartbeat, on the lub-dub
    const h0 = H.shotStart(22); put(h0, 'hum20', { kind: 'pulse', dur: +(end + 0.1 - h0).toFixed(3), p0: +(tf + (Math.PI / 2) / 2.9 - h0).toFixed(3), per: +(2 * Math.PI / 2.9).toFixed(4), h0: +(th - h0).toFixed(3), hper: 0.86, line: 22 }, 'shot 22 start', 'pushed (nd)'); }

  // ---- non-diegetic: the crash-in whooshes, read off the cut list's crash beats (a dolly-in < 0.8 over <= 0.3 s) ----
  const crash = [];
  for (const g of (E.SEGS || [])) for (const b of g.beats || []) if (b.dolly !== undefined && b.dolly < 0.8 && (b.dur ?? 0.5) <= 0.3 && b.T !== undefined) crash.push({ T: b.T, dur: b.dur ?? 0.25 });
  for (const b of crash.sort((x, y) => x.T - y.T)) { const pk = b.T + 0.5 * b.dur; if (pureAt(pk)) continue; put(pk - 0.14, 'zoom', { g: 0.55, line: lineOf(pk) }, 'crash-in', 'crash-in (cut list)'); }
  // the cut thump is dropped under the big hits that land on a cut (the hit IS the cut's weight)
  // the big comic / impact hits own their cut: the engine's cut thump (and its air lead-in) on a hard cut within 0.35 s is dropped
  for (const [i, w] of [[11, 'bonked'], [25, 'shattered'], [31, 'exploded'], [18, 'ping'], [26, 'grabbed'], [25, 'popped'], [17, 'fountain']]) { const t = W(i, w), c = hardNear(t, 0.35); if (c) mute(c.t, 0.06); }
  for (const c of CUTL || []) if (pureAt(c.t + 0.01)) mute(c.t, 0.05);

  // ---- the word cues ----
  const PASS = ['kind', 'g', 'n', 'pre', 'per', 'p0', 'h0', 'hper'];
  const opts = (c, q) => { const o = {}; for (const k of PASS) if (c[k] !== undefined) o[k] = c[k];
    if (c.dur !== undefined) o.dur = typeof c.dur === 'number' ? c.dur : +Math.max(0.1, anchor(E, H, c.i, c.dur.to) - q.g).toFixed(3);
    return o; };
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = { ...opts(c, q), line: c.i }, key = `${JSON.stringify(c.at)}`;
    if (pureAt(q.t)) { log(q.t, c.id, { ...base, key }, 'NOT PUSHED: in a pure silence'); skipped++; continue; }
    if (q.nd) { put(q.t, c.id, base, key, 'pushed (nd)'); continue; }
    if (q.seen) put(q.t, c.id, base, key, 'pushed (in frame)');
    else { skipped++; log(q.t, c.id, { ...base, key }, (q.ch || []).some(id => E.CH[id]) ? 'NOT PUSHED: not in frame' : 'NOT PUSHED: no such character'); }
  }
  LOG.sort((a, b) => a.t - b.t);
  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND20 = LOG; window.SND_REPORT = LOG; window.SND_MISSING_WORDS = [...new Set(S.missingWords)]; window.SND_MS = Math.round(S.ms || 0);
  window.SND_IMPS = S.imps;
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + [...new Set(S.missingWords)].join(' '));
  if (skipped) console.log(`cues.js: ${skipped} cues not placed: ` + LOG.filter(r => r.status.startsWith('NOT')).map(r => `${r.line}:${r.id}`).join(' '));
}
