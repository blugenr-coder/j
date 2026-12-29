// s24 "Get To The Bank" - SOUND CUES (the sound part; s23's cues.js is the model: its anchors, gating, report).
// The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz and writes one ambience bed per run of frames with
// the same `st.amb`, the walkers' footsteps, and the r8 cut sounds (a cut_hit thump + a cut_air lead-in on every hard cut). This adds:
//   ambience(E, H, st)  per frame: the bed of the place (src/audio.py s24_amb): c24_street (dusk: wind, swallows, a FAINT mountain
//                       rumble under every street shot), c24_run (2-5: the rumble up, pebbles, the town running down + shouting),
//                       c24_chase (17-25: the rumble high, wind), c24_lib (the library: room tone, a wall clock, the street muffled),
//                       c24_night (8-9 last spring: night wind, crickets), c24_bank (21: inside the bank hall, the crowd murmuring),
//                       c24_hush (26-29 the reveal: only a breath of wind), c24_still (32-33 after the THWUMP), c24_memory (the
//                       replays: the street, thinner), c24_day (35-36: birds, the mountain wind), c24_calm (37: evening, no rumble),
//                       c24_off (the pure silences).
//   beats(E, H)         once, after the dry run: 'look24' (the schedule: the gate on the USER'S TRACK music/user_bg.wav, the silences),
//                       THE RAM'S HOOF DRUM HITS (one per hoof plant of the rig: build/hooves24.json, src/snd24_hooves.js), the people's
//                       running steps (same file), the story sounds on WORDS (OBJ), the crash-in whooshes and the count whips (read
//                       off the cut list), the flash-cut flicks (28-29), the cut-thump mutes under the big hits, and the report
//                       (window.SND24: every cue with its line, the nearest word and its time; src/snd24_report.js prints it).
//
// THE SOUND IN ONE LINE (SCRIPT.md "Sound design note" + the brief): dusk = wind + swallows + a faint mountain rumble under every
// street shot, the rumble growing from line 2 (pebbles ticking on the cobbles); the Ram = hoof THUNDER (a deep drum hit per hoof
// plant read off the rig), its breath, a bleat-ROAR on the gate burst (15), a sniff + a SNORT (33), a yawn (37); the door = a huge
// metal GONG BOOM (1, the replay 7, the night butts 8-9 far through the wall, the flashes 28); Mr. Platt = a tiny tinny leak of the
// user's track out of his earbuds whenever he is on screen (6, 21, 29, 36), the rag squeaking in slow circles; the run = the town's
// feet, the heartbeat from "we run" (17) to the cut (26), the far gallop when the Ram is off screen; the music CUTS on 26 into a
// tense PURE silence (voice only) until "see", then the reveal drone (26-29) under slowed hooves; flash flicks + memory hits (28-29);
// the big rise (30-31) into the awning THWUMP, then silence (32); the skid + sparks, sniff, snort, the calm walk home (33).
// MUSIC = the user's track only (the house format), flat ~10 dB under the voice where it plays: from frame 0, DROPPED on the BOOM
// ("steps", 1: the ring alone), back on "Now" (2), -9 dB under the earbud gag (6), DROPPED for the night butts (8-9), back HARD on
// "I pass" (10), DROPPED on "The ground jumps" (15), back HARD on "bursts" (the gate), CUT on 26 (the reveal: silence, the drone;
// nothing through the decisive act 30-33), back soft for the Second Look (34-35), warm to the end (36-37).
//
// HOW IT IS AUTHORED: every cue is tied to a WORD of the voice (build/timing.json: W(line, 'word')), a line / shot start, or a rig
// time that the staging itself keys to words (web/test/sl24.js -> the acts: HC, HIT, TURN, the bags, the toss, the butt loop, the
// gate, the bar, the bangs, the trip, the book, the gap, the shove, the awning drop, the skid, the yawn: each one is noted with its
// source below). NEVER absolute seconds: re-running the voice install re-times every cue. cues.js OWNS THE SOUND.
import { gh24, LAYOUT24 } from './m24/world24.js';

const ND = true;
// ---------------------------------------------------------------------------------------------------------------------
// THE RIG'S OWN SOUND DATA: build/hooves24.json (src/snd24_hooves.js stages every frame after READY and records each Ram hoof plant
// and each person's heel strike). Missing -> the hooves fall back to the off-screen gallop windows only (reported).
let HOOVES = null;
try { const r = await fetch('/build/hooves24.json', { cache: 'no-store' }); if (r.ok) HOOVES = await r.json(); } catch (e) { HOOVES = null; }
// ---------------------------------------------------------------------------------------------------------------------
// rig constants (KEEP IN STEP with web/test/sl24.js / the acts)
const HOOK = { uC: 0.31, uR: 0.76, Th: 3.4, fly: 2.4 };            // sl24 H: the scoop at HC, the toss from tR = HC + (uR - uC) Th, landing tR + fly
const TOSS = (HOOK.uR - HOOK.uC) * HOOK.Th;                         // 1.53 s after 'takes'
const LAND = TOSS + HOOK.fly;                                       // 3.93 s after 'takes': onto its woolly back
const BAGS = [0.51, 0.56];                                          // the bags (fly24 from tau -0.35, vy 2.4 / 2.9 from ~1.5 m): down at tau ~0.51 / 0.56
const BUTT8 = { lead: 0.4, T: 1.5 };                                // sl24 L8 buttLoop(t - W(8,'it') + 0.75, 0.35, period 1.5): hits at W(8,'it') - 0.4 + 1.5 k
const BANG14 = { hz: 2.6, land: 0.85 };                             // cast24 bang24: palm k lands when frac(t * 2.6 + ph) = 0.85 (ph 0 / 0.5)
const GATE = { bleat: 0.25, bleatDur: 1.3 };                        // sl24 gateRam: bleatAt(t, tGate + 0.25, 1.3), tGate = W(15,'bursts')
const BOOK20 = { land: 0.66 };                                      // sl24 bk20: the book lands on the planted FR spot 0.66 s after the trip (shotlist 64.77)
const AWN = { drop: 0.35, fall: 0.4 };                              // sl24 tDrop = W(32,'slams') - 0.35, awningDrop24: 0.4 s to flat -> THWUMP on 'slams' + 0.05
const SKID = { lead: 0.15, dur: 1.0 };                              // sl24 L33: skid from W(33,'skids') - 0.15, 1.0 s
const TUMBLE = { lead: 0.1, land: 0.62 };                           // sl24 t31 = W(31,'shove') - 0.1; tumble24 dur 0.75: onto the boxes ~0.62 s in
const DOVE_BITE = { per: 2.6, at: 0.3 };                            // cast24 ledgeSit24: bite = sm(0.05, 0.3, x): the teeth close at x 0.3 of a 2.6 s cycle
// the gate bar (world24 gateBurst24: launched 5 m up at (0, 4, 9) m/s, lands where gh24(z) - HG + 0.28 is reached)
function barHit() { const HG = LAYOUT24.HG, gz = z => gh24(z) - HG; for (let q = 0; q < 3; q += 0.005) { const yy = 5.0 + 4.0 * q - 4.9 * q * q, zz = 1.45 + 9.0 * q; if (yy <= gz(zz) + 0.28) return q; } return 1.2; }
function hsh(id) { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973; return (h % 1000) / 1000; }   // = cast24 hsh

// ---------------------------------------------------------------------------------------------------------------------
// WORD cues, per line (0-based = timing.json i). at: 'word' | 'word#n' (n-th occurrence, 0-based) | ['word', dt] | number
// (fraction of the voiced line) | { start: dt } (the line's shot start) | { end: dt } (the line's last word end) | { next: dt }
// (the next line's shot start) | { we: 'word', dt } (a word's END) | { line, word, dt }. dur: number | { to: anchor }.
// lead: starts `lead` s before its anchor (its peak lands on the anchor). Extra fields (kind, g, far, per0, per1, ph, hz) pass to audio.py.
const OBJ = [
  // ---- ACT 1: the hook, BOOM, the rumble, the run up Main Street, the gags, the rules ----
  { i: 0, at: { start: 0.0 }, id: 'breath24', kind: 'charge', dur: { to: ['takes', 0.4] }, nd: ND },     // FRAME 0: the Ram's huffing breath over the gallop
  { i: 0, at: { start: BAGS[0] }, id: 'bags24', nd: ND },                                                  // the grocery bags hit the plaza (paper, oranges rolling)
  { i: 0, at: { start: BAGS[1] }, id: 'bags24', g: 0.8, nd: ND },
  { i: 0, at: { start: 0.0 }, id: 'hinge24', kind: 'haul', dur: 3.0, nd: ND },                            // the haulers drag the round door shut (open 0.11 -> 0.05 over 3 s)
  { i: 0, at: { start: 0.05 }, id: 'crowd24', kind: 'inside', dur: { to: { line: 1, word: 'steps', dt: -0.05 } }, nd: ND }, // shouts from inside the bank
  { i: 0, at: ['takes', -0.02], id: 'scoop24', nd: ND },                                                   // "takes": the horn scoops her from behind (tC = HC)
  { i: 1, at: { line: 0, word: 'takes', dt: TOSS }, id: 'toss24', nd: ND },                                // the toss: one back flip high over it
  { i: 1, at: { line: 0, word: 'takes', dt: LAND }, id: 'wool24', nd: ND },                                // ...onto its woolly back
  { i: 1, at: ['steps', -0.55], id: 'breath24', kind: 'lunge', nd: ND },                                   // the lunge (tLun = HIT - 0.55): a grunt of effort
  { i: 1, at: 'steps', id: 'boom24', kind: 'hit', nd: ND },                                                // "steps": THE BOOM, forehead into the door (+ the new dent)
  { i: 1, at: ['bank', 0.15], id: 'bleat24', kind: 'grunt', g: 0.7, nd: ND },                              // turning home (TURN = 'bank' - 0.1)
  { i: 2, at: ['now', -0.25], id: 'rumble24', kind: 'mtn', dur: { to: { line: 3, word: "i'm", dt: 0.0 } }, nd: ND }, // "the mountain's rumbling again"
  { i: 2, at: ['now', 0.1], id: 'pebbles24', dur: { to: 'and' }, nd: ND },                                // the pebbles bouncing on the cobbles (fx24.pebbles in 'rumble')
  { i: 3, at: ['running', -0.2], id: 'jump24', nd: ND },                                                    // he jumps off the steps and sprints (dan3 tg = 'running' - 0.2)
  { i: 4, at: ['one', -0.15], id: 'cape24', dur: { to: { next: 0.0 } }, nd: ND },                         // GAG: the rigid barber cape rattling past
  { i: 4, at: ['haircut', -0.05], id: 'clipper24', nd: ND },                                               // ...a buzz of clippers, cut off (comic)
  { i: 5, at: 'its', id: 'doorhum24', dur: { to: { next: 0.0 } }, nd: ND },                               // the push on the door: a low steel presence
  { i: 6, at: { start: 0.0 }, id: 'tinny24', kind: 'buds', dur: { to: { next: 0.0 } }, nd: ND },          // GAG: the tinny music leaking out of his earbuds
  { i: 6, at: { start: 0.0 }, id: 'wipe24', dur: { to: { next: 0.0 } }, hz: 0.8, nd: ND },                 // the rag in slow circles (wipe24 hz 0.8, phase on t)
  { i: 6, at: ['key', -0.05], id: 'keys24', nd: ND },                                                       // "the key": the big ring jingles
  { i: 7, at: { start: 0.0 }, id: 'flash24', nd: ND },                                                      // into the replay
  { i: 7, at: { start: 0.5 }, id: 'scoop24', kind: 'memory', nd: ND },                                    // the replay scoop (tau = t - (ST(7) - (HC - 0.5)))
  { i: 7, at: 'slams', id: 'boom24', kind: 'replay', nd: ND },                                              // "slams": the BOOM again (tau HIT on 'slams')
  { i: 8, at: { start: 0.1 }, id: 'dent24', nd: ND },                                                       // the dents close: the steel ticking
  // (8-9 night: the butts are placed by the loop below, BUTT8)
  { i: 10, at: ['truck', 0.1], id: 'truck24', kind: 'creak', nd: ND },                                     // the crushed truck: its bent panel creaking in the wind
  { i: 11, at: ['hates', -0.1], id: 'jingle24', nd: ND },                                                  // GAG: the crushed truck's chime, warped
  { i: 11, at: ['hates', -0.15], id: 'huff24', nd: ND },                                                   // Mia's stiff-armed huff
  // ---- ACT 2: the library, the gate, the Ram, the run down, the trip, the wheel, the gap, the shadow ----
  { i: 13, at: 'headphones', id: 'tinny24', kind: 'phones', dur: { to: { line: 14, word: 'now', dt: -0.1 } }, nd: ND }, // her headphones leaking (until phonesOff)
  { i: 14, at: ['now', -0.1], id: 'phones24', nd: ND },                                                    // she pulls them off (phonesOff24 0.4 s from 'now' - 0.1)
  // (14: the palms on the glass are placed by the loop below, BANG14)
  { i: 15, at: ['jumps', -0.15], id: 'jolt24', nd: ND },                                                   // THE GROUND JUMPS: a deep jolt, the shelves rattle
  { i: 15, at: ['jumps', -0.1], id: 'books24', nd: ND },                                                   // the books fall off the shelves (libBooks24 from 'jumps' - 0.1)
  { i: 15, at: ['jumps', 0.1], id: 'rumble24', kind: 'mtn', dur: { to: 'bursts' }, g: 1.2, nd: ND },     // the rumble swelling to the burst
  { i: 15, at: ['bursts', -0.02], id: 'gate24', nd: ND },                                                  // "bursts": THE GATE (planks, the bar, dust)
  { i: 15, at: ['bursts', GATE.bleat], id: 'bleat24', kind: 'roar', dur: GATE.bleatDur, nd: ND },         // the bleat-ROAR (bleatAt tGate + 0.25, 1.3 s)
  // (15: the bar clattering down is placed below: barHit())
  { i: 16, at: { start: 0.1 }, id: 'breath24', kind: 'close', dur: { to: 'hooves' }, nd: ND },           // close on the Ram through the dust: its breathing
  { i: 16, at: ['curled', 0.05], id: 'horn24', nd: ND },                                                    // "Curled horns.": the horns creak (keratin)
  { i: 17, at: ['grab', -0.1], id: 'swish', g: 0.8, nd: ND },                                               // he takes her hand (runHand24 from 'grab' - 0.1)
  { i: 17, at: 'run', id: 'heart24', dur: { to: { line: 26, start: 0.0 } }, per0: 0.8, per1: 0.42, nd: ND }, // THE HEARTBEAT: faster to the cut on 26 (stops dead)
  { i: 19, at: ['the', 0.0], id: 'rumble24', kind: 'near', dur: { to: { next: 0.0 } }, nd: ND },        // "The hooves get louder": the ground shaking under them
  { i: 20, at: ['trips', -0.1], id: 'trip24', nd: ND },                                                     // she trips (tTrip = 'trips' - 0.1)
  { i: 20, at: ['trips', 0.0], id: 'gasp1', g: 1.1, nd: ND },
  { i: 20, at: ['trips', -0.05], id: 'flap24', nd: ND },                                                    // the book flies out of her hand (fly24 from tTrip)
  { i: 20, at: ['trips', BOOK20.land - 0.1], id: 'booktap24', nd: ND },                                    // ...lands on the cobbles
  { i: 20, at: ['yank', -0.1], id: 'swish', g: 0.9, nd: ND },                                               // he yanks her up (tYank)
  // (20: the stomp is the FR plant that lands on the book: tagged below from the rig data)
  { i: 21, at: 'starts', id: 'wheel24', dur: { to: { next: 0.0 } }, nd: ND },                             // the big spoked wheel turning (0.9 rad/s from 'starts'): the ratchet
  { i: 21, at: 'starts', id: 'hinge24', kind: 'swing', dur: { to: { line: 22, word: 'jams', dt: 0.3 } }, nd: ND }, // the door swinging toward shut (until the arm stops it)
  { i: 21, at: { start: 0.0 }, id: 'tinny24', kind: 'buds', dur: { to: { next: 0.0 } }, nd: ND },         // his earbuds: he never hears the panic
  { i: 22, at: ['jams', 0.28], id: 'gap24', nd: ND },                                                       // the door stops ON Dad's arm (gap22: eased round 'jams' +-0.3)
  { i: 23, at: ['door', 0.0], id: 'hinge24', kind: 'strain', dur: { to: { next: 0.0 } }, g: 0.7, nd: ND }, // "The door keeps closing": the steel straining on his arm
  { i: 23, at: ["mia's", 0.05], id: 'squeak24', dur: { to: { end: 0.25 } }, nd: ND },                      // GAG: "breathing like a squeaky toy" (pantB)
  { i: 25, at: { start: 0.0 }, id: 'shadow24', dur: { to: 'it' }, nd: ND },                                // "Its shadow swallows us": a dark swell
  { i: 25, at: ['it', 0.1], id: 'breath24', kind: 'close', dur: { to: { next: -0.05 } }, nd: ND },       // "It smells like wet wool": its breath right behind them
  // ---- ACT 3: the reveal, the flashes, the decisive act, THWUMP, the skid, the sniff, the Second Look, the end ----
  { i: 26, at: ['see', -0.1], id: 'drone24', dur: { to: { line: 30, start: 0.0 } }, nd: ND },            // THE REVEAL DRONE (26-29), in on "see"
  { i: 26, at: ['the#1', -0.05], id: 'glint24', nd: ND },                                                   // the first glint in the steel (pov -> steel)
  { i: 27, at: ['ram', -0.05], id: 'glint24', kind: 'low', g: 0.7, nd: ND },                               // "the Ram in the door": the second Ram staring back
  // (28: the flash flicks + memory hits are placed below from FL28)
  { i: 29, at: { start: 0.0 }, id: 'flash24', nd: ND },                                                     // flash: the rag
  { i: 29, at: { start: 0.0 }, id: 'wipe24', kind: 'memory', dur: { to: "we're" }, hz: 0.8, nd: ND },
  { i: 29, at: { start: 0.0 }, id: 'tinny24', kind: 'buds', g: 0.6, dur: { to: "we're" }, nd: ND },
  { i: 29, at: ['shiny', 0.0], id: 'glint24', nd: ND },                                                     // "shiny": the glint (doorPt CLEAR, glint 0.5)
  { i: 29, at: ["we're", 0.0], id: 'flash24', g: 0.7, nd: ND },                                            // the cut into the top-down diagram
  { i: 29, at: ["we're", 0.05], id: 'line24', nd: ND },                                                     // the charge line fades in (chargeLine24 0.6 s from "we're")
  { i: 30, at: 'so', id: 'riser24', dur: { to: { line: 32, word: 'slams', dt: AWN.fall - AWN.drop - 0.02 } }, nd: ND }, // THE BIG RISE (30-31) into the THWUMP
  { i: 31, at: ['shove', -0.1], id: 'swish', g: 1.0, nd: ND },                                              // the shove (shove24 from 'shove' - 0.1)
  { i: 31, at: ['shove', TUMBLE.land - TUMBLE.lead], id: 'boxes24', nd: ND },                               // Mia onto the flat box pile (tumble24)
  { i: 31, at: ['jump', 0.15], id: 'swish', g: 0.8, nd: ND },                                               // the jump (act3 jumpYank24 from 'jump' + 0.15: hunt3, he runs in to the latch first)
  { i: 31, at: 'yank', id: 'latch24', nd: ND },                                                             // "yank": the rope latch lets go (a creak, the clack)
  { i: 32, at: ['slams', -AWN.drop], id: 'awning24', kind: 'fall', dur: AWN.fall, nd: ND },                // the panel swings down (0.4 s)
  { i: 32, at: ['slams', AWN.fall - AWN.drop], id: 'awning24', kind: 'thwump', nd: ND },                   // THWUMP: flat over the whole door
  { i: 32, at: ['the#1', 0.0], id: 'gallop24', kind: 'in', dur: { to: { line: 33, word: 'skids', dt: -SKID.lead } }, nd: ND }, // the Ram arriving (the wide: horns entering)
  { i: 33, at: ['skids', -SKID.lead], id: 'skid24', dur: SKID.dur, nd: ND },                                // THE SKID: four hooves sliding on the cobbles
  { i: 33, at: ['skids', -SKID.lead + 0.05], id: 'spark23', dur: 0.9, g: 1.0, nd: ND },                    // the hoof sparks (RAM.sparks from tS)
  { i: 33, at: ['nose', 0.1], id: 'canvas24', nd: ND },                                                     // the nose ON the canvas (noseTo sm to 'nose' + 0.1)
  { i: 33, at: 'sniff', id: 'sniff24', nd: ND },                                                            // "Sniff." (sniffAt 'sniff', 0.36 s)
  { i: 33, at: 'snort', id: 'snort24', nd: ND },                                                            // "Snort." (RAM.snort 'snort')
  { i: 33, at: ['it', -0.2], id: 'breath24', kind: 'calm', dur: { to: { next: -0.1 } }, nd: ND },        // it backs off and walks home: calm
  { i: 34, at: { start: 0.0 }, id: 'flash24', g: 1.1, nd: ND },                                             // THE SECOND LOOK
  { i: 34, at: ['door', -0.3], id: 'doorhum24', kind: 'grow', dur: { to: 'mrs' }, nd: ND },               // "the door grows huge": the steel's presence swelling
  { i: 34, at: ['mrs', 0.08], id: 'scoop24', kind: 'memory', nd: ND },                                     // "Mrs. Dove was just in the way": the scoop (tau HC at 'mrs' + 0.1)
  { i: 35, at: ['eating', 0.0], id: 'munch24', nd: ND },                                                    // (the bites are placed below from DOVE_BITE)
  { i: 36, at: { start: 0.0 }, id: 'roller24', dur: { to: { next: 0.0 } }, hz: 0.55, nd: ND },             // the paint roller on the steel (paint24 hz 0.55)
  { i: 36, at: { start: 0.0 }, id: 'tinny24', kind: 'buds', dur: { to: { next: 0.0 } }, g: 1.1, nd: ND },  // his earbuds, happy
  { i: 37, at: ['nobody', -0.05], id: 'sign24', nd: ND },                                                   // the town sign creaking in the evening wind
  { i: 37, at: ['door', -0.2], id: 'yawn24', dur: 1.5, nd: ND },                                            // far up at the gate: the Ram yawns (yawnAt 'door' - 0.2, 1.5 s)
  { i: 37, at: ['door', 1.2], id: 'lie24', nd: ND },                                                        // ...and lies down (lie from 'door' + 0.9 over 1.4 s; the film ends at + 1.9, so the whump sits early)
];
// the off-screen gallop (the Ram chasing, not in the shot): [from, to, g0, g1] (anchors), louder toward the bank
const GALLOP = [
  { i: 17, from: { start: 0.0 }, to: { next: 0.0 }, g0: 0.3, g1: 0.4, kind: 'far' },     // 17 (the Ram small at the gate: the rig plants are far)
  { i: 18, from: { start: 0.0 }, to: { next: 0.0 }, g0: 0.45, g1: 0.55, kind: 'far' },   // 18 the count (no Ram in the shots)
  { i: 21, from: { start: 0.0 }, to: { next: 0.0 }, g0: 0.45, g1: 0.55, kind: 'wall' },  // 21 inside the bank: through the stone
  { i: 22, from: { start: 0.0 }, to: { next: 0.0 }, g0: 0.6, g1: 0.7, kind: 'far' },     // 22 at the gap
  { i: 23, from: { start: 0.0 }, to: { next: 0.0 }, g0: 0.7, g1: 0.85, kind: 'far' },    // 23 the truck, the pant (the Ram right behind, off screen)
];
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
  const thwump = W(32, 'slams') + AWN.fall - AWN.drop;
  // the music (the user's track): [from, to, kind]; between them it is DROPPED. kind: 'open' (frame 0), 'hit' (back HARD on a word: no
  // fade-in), 'tense' (0.3 s fade-in), 'warm' (1.5 s), 'soft' (-6 dB), 'low' (-9 dB). Every drop is a 15 ms cut just before its hit; a
  // window that starts where the last one ends glides to its level (audio.py s24_finish).
  const mus = [
    [0, W(1, 'steps') - 0.03, 'open'],                          // the hook ... "ten". DROPPED on the BOOM: the gong rings alone
    [W(2, 'now') - 0.12, W(6, 'he') - 0.05, 'tense'],           // "Now the mountain's rumbling again" ... the run up, the cape gag, the door
    [W(6, 'he') - 0.05, ss(7) - 0.03, 'tense'],                 // the earbud gag (the music stays flat: the leak is pitched above it)
    [ss(7) - 0.03, W(8, 'it') - 0.06, 'hit'],                   // the rule, the replay BOOM, the dents. DROPPED for the night butts (8-9)
    [W(10, 'i') - 0.04, W(15, 'the') - 0.06, 'hit'],            // back HARD on "I pass" ... the truck, the count, the library, "MIA! OUT! NOW!". DROPPED: the ground jumps
    [W(15, 'bursts') - 0.02, ss(26) - 0.03, 'hit'],             // back HARD on "bursts" (the gate) ... the chase. CUT on 26: the reveal
    [ss(34) - 0.03, ss(36) - 0.03, 'warm'],                     // the Second Look + the ledge: back in over 1.5 s, flat (no dip: the task wants it flat)
    [ss(36) - 0.03, H.TOTAL + 1, 'warm'],                       // the brown door, the end
  ].filter(w => w[1] - w[0] > 0.1);
  // silences: 'pure' = everything but the voice off (fx, beds, cut thumps, music): THE TENSE SILENCE before the reveal (26: "Ten steps
  // from the door, I ..." voice only, until "see") and the hush after the THWUMP (32: "...over the door." until "The other Ram")
  const sw = [[ss(26) + 0.01, W(26, 'see') - 0.12, 'pure'], [thwump + 0.6, W(32, 'the#1') - 0.04, 'pure']].filter(w => w[1] - w[0] > 0.1);
  // the beds' hush windows (by time, read by ambience)
  const hush = [[ss(26), ss(30), 'reveal'], [ss(32), ss(34), 'after']];
  return { mus, sw, hush, thwump };
}
const inW = (ws, t, kinds) => ws.some(w => t >= w[0] && t < w[1] && (!kinds || kinds.includes(w[2])));

function setup(E, H) {
  S = { cues: [], report: [], missingWords: [], ms: 0 };
  const orig = H.push; S.actCues = [];
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats) { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    return orig(t, id, o);
  };
  S.K = schedule(E, H);
  for (const c of OBJ) { const g = anchor(E, H, c.i, c.at); S.cues.push({ c, nd: true, g, t: g - (c.lead || 0), src: '-' }); }
}
export function dry(E, H) {
  const T0 = performance.now();
  try { if (!S) setup(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
// the bed of the place: by the line + the sub-shot on screen (sl24 tags) + the look; the hush windows; the pure silences
function bedOf(E, H, lk) {
  const i = H.i, tag = (E.CUR && E.CUR.tag) || '';
  if (lk === 'fday') return 'c24_day';
  if (lk === 'fnight' || i === 9) return 'c24_night';
  if ((i === 13 && tag === 'glass') || i === 14 || (i === 15 && tag === 'books')) return 'c24_lib';
  if (i === 21) return 'c24_bank';
  if (i === 7 || i === 28 || (i === 29 && tag === 'rag') || i === 34) return 'c24_memory';
  if (i === 37) return 'c24_calm';
  if (i >= 2 && i <= 5) return 'c24_run';
  if (i >= 15 && i <= 25) return 'c24_chase';
  return 'c24_street';
}
export function ambience(E, H, st) {
  if (!S) setup(E, H);
  const lk = E.curLookName || '', t = H.t;
  let k = bedOf(E, H, lk);
  if (inW(S.K.hush, t, ['reveal']) && k !== 'c24_memory') k = 'c24_hush';
  if (inW(S.K.hush, t, ['after'])) k = 'c24_still';
  if (inW(S.K.sw, t)) k = 'c24_off';
  st.amb = k; st.lake = false; st.crowd = ''; st.fire = false;
}

export function beats(E, H) {
  if (!S) return;
  S.inBeats = true;
  const K = S.K, LOG = S.report, TM = H.TIMING.timing;
  const CUTL = (E.CUTS && E.CUTS.length) ? E.CUTS : null, SEGL = E.SEGS || [];
  const hardNear = (t, tol) => { let best = null; if (CUTL) for (const c of CUTL) if (!c.dis && Math.abs(c.t - t) < tol && (!best || Math.abs(c.t - t) < Math.abs(best.t - t))) best = c; return best; };
  const W = (i, w) => wordT(H, i, w), ss = j => H.shotStart(j);
  const lineOf = t => { let j = 0; while (j + 1 < TM.length && t >= TM[j + 1].start - 0.15) j++; return j; };
  const nearWord = t => { const j = lineOf(t); let best = null; for (const k of [j - 1, j, j + 1]) for (const o of (TM[k] && TM[k].words) || []) if (!best || Math.abs(o.s - t) < Math.abs(best.s - t)) best = { ...o, i: k }; return best; };
  const log = (t, id, o, why) => { const nw = nearWord(t); LOG.push({ t: +t.toFixed(3), id, kind: o.kind, line: o.line ?? lineOf(t), key: o.key || '', word: nw ? `${nw.i}:${norm(nw.w)}@${nw.s.toFixed(2)}` : '', status: why || 'pushed' }); };
  const pureAt = t => inW(K.sw, t, ['pure']);
  const put = (t, id, o = {}, key = '', why) => { const { line, ...p } = o;
    // a cue whose tail would run into a pure silence is cut at its start (the silence is total)
    for (const w of K.sw) if (t < w[0] && t + (p.dur || 2.5) > w[0]) p.cut = Math.min(p.cut ?? 9, +(w[0] - t).toFixed(3));
    H.push(t, id, p); log(t, id, { ...o, key }, why); };
  const mute = (t, w = 0.15) => H.push(t, 'cutmute17', { w });
  const r3 = x => +x.toFixed(3);
  const segAt = t => SEGL.find(g => t >= g.T0 && t < g.T1);

  // ---- the schedule (one event; audio.py s24_finish gates the user's track and the silences) ----
  put(0, 'look24', { mus: K.mus.map(w => [r3(w[0]), r3(w[1]), w[2]]), sw: K.sw.map(w => [r3(w[0]), r3(w[1]), w[2]]), line: 0 },
    'gate', `schedule: ${K.mus.length} music windows, ${K.sw.length} silences`);
  for (const w of K.mus) { log(w[0], `music on (${w[2]})`, { key: 'gate' }, 'schedule'); log(w[1], 'music off', { key: 'gate' }, 'schedule'); }
  for (const w of K.sw) { log(w[0], `silence(${w[2]}) ${(w[1] - w[0]).toFixed(2)} s`, { key: 'from' }, 'schedule'); log(w[1], 'silence end', { key: 'to' }, 'schedule'); }
  for (const w of K.hush) log(w[0], `bed hush (${w[2]}) ${(w[1] - w[0]).toFixed(2)} s`, { key: 'hush' }, 'schedule');

  // ---- non-diegetic: the crash-in whooshes, read off the cut list's crash beats ----
  const crash = [];
  for (const g of SEGL) for (const b of g.beats || []) if (b.dolly !== undefined && b.dolly < 0.8 && (b.dur ?? 0.5) <= 0.3 && b.T !== undefined) crash.push({ T: b.T, dur: b.dur ?? 0.25 });
  for (const b of crash.sort((x, y) => x.T - y.T)) { const pk = b.T + 0.5 * b.dur; if (pureAt(pk)) continue; put(pk - 0.14, 'zoom', { g: 0.55, line: lineOf(pk) }, 'crash-in', 'crash-in (cut list)'); }
  // the count whips (12, 18, 23): a whip swish into every hard cut to or from a sub-shot shorter than 0.8 s (read off the cut list)
  for (const c of CUTL || []) { if (c.dis || pureAt(c.t)) continue; const a = segAt(c.t - 0.01), b = segAt(c.t + 0.01);
    if ((a && a.T1 - a.T0 < 0.8) || (b && b.T1 - b.T0 < 0.8)) put(c.t - 0.09, 'whip24', { line: c.line }, 'whip', 'count whip (cut list)'); }
  // the flashes of 28: four 0.3 s flash cuts inside one segment (sl24 FL28: 'rams' - 0.05, + 0.25, + 0.55, + 0.85 (the crunch), "it's"),
  // a tape flick on each, the memory hit inside each (the BOOM after Mrs. Dove at tau HIT + 0.05, the night butt (its hit 0.05 s in),
  // the shiny truck: the CRUNCH from F[3])
  { const a = W(28, 'rams'), F = [a - 0.05, a + 0.25, a + 0.55, a + 0.85, W(28, "it's")];
    for (const t of [F[0], F[1], F[2], F[4]]) put(t - 0.05, 'flash24', { line: 28 }, 'FL28', 'flash cut (sl24 FL28)');
    put(F[0], 'boom24', { kind: 'memory', g: 0.55, line: 28 }, 'FL28[0]', 'flash 1: the BOOM after Mrs. Dove');
    put(F[1] + 0.05, 'boom24', { kind: 'nightmem', g: 0.5, line: 28 }, 'FL28[1]', 'flash 2: the night butt');
    put(F[2] + 0.05, 'glint24', { g: 0.8, line: 28 }, 'FL28[2]', 'flash 3: the shiny truck, a Ram in its chrome');
    put(F[3], 'truck24', { kind: 'crunch', g: 0.55, line: 28 }, 'FL28[3]', 'flash 3: CRUNCH'); }
  // the night butts (8 'it' .. the end of 9): BOOM every 1.5 s (sl24 L8 buttLoop); in 8 'night' on screen, in 9 far through the bank wall
  for (let k = 0; k < 6; k++) { const t = W(8, 'it') - BUTT8.lead + BUTT8.T * k; if (t < W(8, 'it') - 0.05) continue; if (t > ss(10) - 0.4) break;
    put(t, 'boom24', { kind: t < ss(9) ? 'night' : 'wall', line: lineOf(t) }, `BUTT8 k${k}`, 'night butt (sl24 buttLoop)'); }
  // the palms on the library glass (14): bang24 both arms, one lands every 1 / 5.2 s, the whole line
  { const t0 = ss(14) + 0.02, t1 = ss(15) - 0.05; let n = 0;
    for (const ph of [0, 0.5]) for (let k = Math.ceil((t0 * BANG14.hz + ph - BANG14.land)); ; k++) { const t = (k + BANG14.land - ph) / BANG14.hz; if (t >= t1) break; if (t < t0) continue;
      put(t, 'bang24', { g: 0.85 + 0.15 * ((k * 7 + ph * 10) % 3) / 2, line: 14 }, `BANG14 ph${ph}`, 'palm on the glass (cast24 bang24)'); n++; } }
  // the gate bar (15): (hunt2, act2) it no longer flies (it went through the Ram): it snaps in two and each half rides its leaf, so the
  // wood clatter is where the leaves slam into the walls, 0.32 s after the hit (world24 gateBurst24's leaf slam)
  put(W(15, 'bursts') + 0.32, 'bar24', { line: 15 }, 'leafSlam', 'the leaves + bar halves slam into the walls (world24 gateBurst24 0.32 s)');
  // Mrs. Dove's banana bites on the ledge (35): cast24 ledgeSit24 per 2.6 s, the teeth close at x 0.3
  { const per = DOVE_BITE.per, off = hsh('dove') * per; for (let k = -2; k < 4; k++) { const t = k * per + DOVE_BITE.at * per - off + Math.floor((W(35, 'eating') + off) / per) * per;
    if (t >= W(35, 'eating') - 0.05 && t < shotEnd(H, 35) - 0.1) put(t, 'munch24', { line: 35 }, 'DOVE_BITE', 'a banana bite (cast24 ledgeSit24)'); } }
  // the Ram turning and bounding home after the BOOM (1, and the replay 7): the rig's bound (TURN = W(1,'bank') - 0.1) is too short
  // inside the shot to plant a hoof, so its first bounds are laid here, receding (TURN + 0.3 .. the cut)
  { const turn = W(1, 'bank') - 0.1, a1 = turn + 0.3, b1 = ss(2) + 0.6;
    put(a1, 'gallop24', { kind: 'away', dur: r3(b1 - a1), g0: 0.9, g1: 0.35, line: 1 }, 'TURN + 0.3', 'bound home (sl24 TURN)');
    const off7 = W(7, 'slams') - W(1, 'steps'), a7 = turn + off7 + 0.3, b7 = ss(8) + 0.4;
    if (b7 - a7 > 0.2) put(a7, 'gallop24', { kind: 'away', dur: r3(b7 - a7), g0: 0.6, g1: 0.25, line: 7 }, 'TURN + off7b', 'bound home (replay)'); }
  // the off-screen gallop
  for (const G of GALLOP) { const a = anchor(E, H, G.i, G.from), b = anchor(E, H, G.i, G.to); if (b - a < 0.2) continue;
    put(a, 'gallop24', { dur: r3(b - a), g0: G.g0, g1: G.g1, kind: G.kind, line: G.i }, `${G.i} off screen`, 'off-screen gallop (GALLOP)'); }

  // ---- THE RAM'S HOOF DRUM HITS + the people's running steps: the rig data (build/hooves24.json) ----
  S.hooves = { file: !!HOOVES, test: HOOVES ? HOOVES.test : '', made: HOOVES ? HOOVES.made : '', plants: 0, pushed: 0, steps: 0, stomp: null, sigOk: null };
  if (HOOVES) {
    const cuts = (E.CUTS || []).map(c => +c.t.toFixed(3)), sig = cuts.length + ':' + cuts.slice(0, 6).join(',') + ':' + cuts.reduce((a, b) => a + b, 0).toFixed(2);
    S.hooves.sigOk = sig === HOOVES.cutSig; if (!S.hooves.sigOk) console.warn(`cues.js: build/hooves24.json was made on another cut (${HOOVES.cutSig} vs ${sig}): re-run src/snd24_hooves.js`);
    // the stomp (20): the FR plant that lands on the book (sl24 bk20: the book lands on a planted FR spot; the hoof lands on it after 'book')
    const st = HOOVES.plants.filter(p => p.line === 20 && p.leg === 'FR' && p.t > W(20, 'book') - 0.2 && p.t < shotEnd(H, 20)).sort((a, b) => a.t - b.t)[0];
    if (st) S.hooves.stomp = st.t;
    const memo = l => l === 7 || l === 28 || l === 34;
    let lastT = -9;
    for (const p of HOOVES.plants) { S.hooves.plants++;
      if (pureAt(p.t)) continue;
      const slow = p.line >= 26 && p.line <= 29, walk = p.v < 5.5 && !slow;
      let g = Math.min(1.2, Math.max(0.12, 7.5 / Math.max(3, p.dist))) * (p.inView ? 1 : 0.75) * Math.min(1.25, 0.55 + p.vd / 10);
      if (walk) g *= 0.55;
      if (Math.abs(p.t - lastT) < 0.03) continue;                     // legs landing together (the stop, the end of a replay): one drum, not a flam
      const skid0 = W(33, 'skids') - SKID.lead; if (p.t > skid0 - 0.05 && p.t < skid0 + SKID.dur + 0.1) continue;   // the skid's own stop thump
      if (Math.abs(p.t - W(7, 'slams')) < 0.12 || Math.abs(p.t - W(1, 'steps')) < 0.12) continue;                   // under the BOOM itself
      const kind = st && p === st ? 'stomp' : slow ? 'slow' : memo(p.line) ? 'memory' : walk ? 'walk' : p.dist > 26 ? 'far' : 'near';
      if (p.line === 16 && Math.abs(p.t - W(16, 'hooves')) < 0.45) g *= 1.35;   // "Hooves like boulders": the lens on the hoof
      put(p.t, 'hoof24', { kind, g: r3(g), line: p.line }, `${p.leg} v${p.v} d${p.dist}${p.inView ? ' in' : ''}`, 'rig (hoof plant)'); S.hooves.pushed++; lastT = p.t; }
    // the people's running steps on the cobbles (the engine's heel-strike rule, read after READY); the nearest are the loudest
    for (const s of HOOVES.steps || []) { if (pureAt(s.t) || (s.line >= 26 && s.line <= 29)) continue;
      const g = Math.min(1, Math.max(0.06, 3.2 / Math.max(0.5, s.dist))) * (s.inView ? 1 : 0.5) * (/^v\d/.test(s.id) ? 0.6 : 1) * 1.15;
      if (g < 0.08) continue;
      H.push(s.t, 'step', { s: 'stone', g: r3(g), run: s.stride > 0.25 ? 1 : 0, leg: s.leg }); S.hooves.steps++; }
    log(0, `rig data: ${S.hooves.pushed} hoof hits of ${S.hooves.plants} plants, ${S.hooves.steps} steps (TEST=${HOOVES.test || '-'}, cut ${S.hooves.sigOk ? 'same' : 'DIFFERENT'})`, { key: 'hooves24' }, 'schedule');
  } else { console.warn('cues.js: build/hooves24.json missing: no on-screen hoof hits (run src/snd24_hooves.js)'); log(0, 'rig data MISSING (no hoof hits): run src/snd24_hooves.js', { key: 'hooves24' }, 'schedule'); }

  // ---- the cut-thump mutes: the big hits own their cut; nothing in a pure silence ----
  const big = [[1, 'steps'], [7, 'slams'], [15, 'bursts'], [33, 'skids']];
  for (const [i, w] of big) { const t = W(i, w), c = hardNear(t, 0.35); if (c) mute(c.t, 0.06); }
  { const c = hardNear(K.thwump, 0.35); if (c) mute(c.t, 0.06); }
  for (const c of CUTL || []) if (pureAt(c.t + 0.01)) mute(c.t, 0.05);

  // ---- the word cues ----
  const PASS = ['kind', 'g', 'n', 'pre', 'cut', 'far', 'per0', 'per1', 'hz', 'g0', 'g1'];
  const opts = (c, q) => { const o = {}; for (const k of PASS) if (c[k] !== undefined) o[k] = c[k];
    if (c.dur !== undefined) o.dur = typeof c.dur === 'number' ? c.dur : +Math.max(0.1, anchor(E, H, c.i, c.dur.to ?? c.dur) - q.g).toFixed(3);
    if (c.hz !== undefined) o.ph = r3(q.t);                    // the rig's phase: circles / strokes run on absolute t
    if (c.lead) o.pre = c.lead;
    return o; };
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = { ...opts(c, q), line: c.i }, key = `${JSON.stringify(c.at)}`;
    if (pureAt(q.t)) { log(q.t, c.id, { ...base, key }, 'NOT PUSHED: in a pure silence'); skipped++; continue; }
    put(q.t, c.id, base, key, 'pushed (word)');
  }
  LOG.sort((a, b) => a.t - b.t);
  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND24 = LOG; window.SND_REPORT = LOG; window.SND_HOOVES = S.hooves; window.SND_MISSING_WORDS = [...new Set(S.missingWords)]; window.SND_MS = Math.round(S.ms || 0);
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + [...new Set(S.missingWords)].join(' '));
  if (skipped) console.log(`cues.js: ${skipped} cues not placed: ` + LOG.filter(r => r.status.startsWith('NOT')).map(r => `${r.line}:${r.id}`).join(' '));
}
