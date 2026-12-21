// "Mia's Guards" (s8) — sound cues (sound author), the s7 way. The engine's dry run (web/scene.js buildEvents) stages every
// frame at 60 Hz and already writes the footsteps of everyone walk()ing (surface from sets.js surface()) and one ambience bed
// per run of frames with the same `st.amb`. This file adds:
//   dry(E, H)           every dry-run frame: reads object sounds off what is on screen (H.inView, the camera frustum, + a ray
//                       from the lens for one-shots) and measures how much of the BLACK NIGHT FLOOR is in frame (its bed).
//   ambience(E, H, st)  per frame: maps the story looks to the house beds (house_night / house_eve / house_day / house_dawn),
//                       and turns the engine's outdoor lake lap off (this film has no lake: its water is the floor).
//   beats(E, H)         once, after the dry run: the non-diegetic beats (boom, 6 stings, crash-zoom rushes, drones, swells,
//                       the UI ticks and pings), the floor's bed, and every object cue whose source was seen in frame.
// Cue ids are the ones src/audio.py knows (ONE / GAIN). New for s8 there (all synthesized): blackwater (the floor's bed),
// plop (a thing lands on the black water and bobs: size, soft), glug (a thing goes under: dur, deep), spread (a floor turns
// black), bob, nightlight (flick s of buzz + the click-out), snore, squeaker (Mia's plush duck), plush (a stuffed animal set
// down / landing), gasp1 (Mia), windup (the tin robot), tv, fridge, ping (n: the twist's outline notes), whoosh_slow, and
// the amb kinds house_night / house_eve / house_day / house_dawn (no clock tick in any of them).
//
// ---------------------------------------------------------------------------------------------------------------------
// HOW THE SOUND IS AUTHORED (docs/shotlist.md "sound" lines; the lake / boat2 / s7 grammar):
//  * Every cue is tied to a WORD of the voice (build/timing.json: the Piper placeholder now, the user's ElevenLabs take later),
//    to a sub-shot cut, to a point between two words, or to a line start. NEVER to absolute seconds: it re-times with the voice.
//  * THE USER'S RULE: a sound that comes from an object is pushed only if that object is IN FRAME at the cue's time. Every
//    object cue names its SOURCE in SRC: GLB asset names (any copy placed by the sets author is found by its shared geometry),
//    E.SET handle paths, node names inside the GLBs, characters, or `water` (the black floor = every makeWater() Reflector,
//    measured by rays from the lens through a 5 x 9 grid of the frame). The dry run checks the source's points against the
//    frustum and, for one-shots, a ray from the lens (a wall or a prop in between = not seen). A source that is not in the
//    world yet may fall back to a 'proxy' (only then); with neither, the cue is dropped and listed in window.SND_REPORT + one console
//    warning (the render log shows it). 'while' cues (the TV, the clock, the robot's clockwork, the last sneaker's bubbles)
//    last exactly as long as their source stays in frame inside their window.
//  * THE BLACK FLOOR'S BED ('blackwater'): plays only while a black floor is in frame: a makeWater() body that is visible
//    (and not userData.dry; any makeWater() body or other Reflector named *floor* / *water*), under any look but a daytime one
//    (office / day / morning / sunrise / evening, unless the look is flagged night), and inside its spread front when the
//    floor has one (act1's uFront: 0b, 2, 16a, 41c). Its level follows how much of the frame is floor (0.55-1.0); the
//    pieces cross-fade across cuts, so a cut from floor to floor never restarts it.
//  * Non-diegetic (no source, anywhere): boom (the hook), sting (the 6 white flashes), zoom (0.12 s before EVERY crash zoom an
//    act authors: the sound never pushes a move the picture does not make), drone, swell, whoosh, tick1 (the 1-2-3 count
//    cards), ping (the twist's outlines), swish on the 10b camera swing.
//  * cues.js OWNS THE SOUND (one place, every object cue gated). Cues an act pushes in its events(H) are NOT mixed: they are
//    listed in window.SND_ACT_IGNORED and one console warning, so nothing ungated reaches the mix and nothing is doubled.
//    Set ACT_CUES = 'keep' below to let them through.
//  * Preview only: index.html?snd=all pushes every object cue ungated, plays the floor's bed on the shot list's planned
//    lines when the world has no black floor yet (WATER_PLAN), and adds the planned crash rushes (CRASH_PLAN) where an act
//    has none yet: to hear the whole design before the sets and acts are real. NEVER for the final.
// ---------------------------------------------------------------------------------------------------------------------

// sound SOURCES. a: GLB asset names (assets/<n>.glb, docs/ASSETS.md) · set: E.SET handle paths ('MAP.x' ok) · node: object
// names inside the placed GLBs · ch: character ids · water: the black floor (every makeWater body) · maxD: metres
const PLUSH = ['gd_plush_bunny', 'gd_plush_duck', 'gd_plush_frog', 'gd_plush_bear', 'gd_plush_elephant', 'gd_plush_penguin', 'gd_plush_lion',
  'gd_plush_unicorn', 'gd_plush_puppy', 'gd_plush_cat', 'gd_plush_turtle', 'gd_plush_owl'];
// the acts' own code-built stand-ins (when a gd_ GLB is not built yet) are matched by their group names (rx)
const PLUSH_A3 = /^a3_(duck|bunny|frog|bear|elephant|penguin|lion|unicorn|puppy|cat|turtle|owl)$/;
const AN = a => new RegExp(`^(A1Plush_${a}|A2_guard_${a}|a3_${a})$`);
const SRC = {
  floor: { water: true, maxD: 60 },
  couch: { a: ['gd_couch'], set: ['couch'], maxD: 20 },
  tv: { a: ['gd_tv_stand'], set: ['tv', 'tvStand', 'tvScreen'], node: ['TVScreen', 'TvScreen', 'Screen'], maxD: 25 },
  floaters: { a: ['gd_rubber_duck', 'shoe', 'gd_sneaker', 'gd_remote'], set: ['floaters', 'bathDuck', 'lrShoe'], rx: [/^A1(RubberDuck|Remote)$/], maxD: 15 },
  robot: { a: ['gd_toy_robot'], set: ['robot', 'toyRobot'], node: ['Robot', 'Key'], rx: [/^A1Robot$/], maxD: 12 },
  sneaker: { a: ['shoe', 'gd_sneaker'], set: ['lrShoe', 'sneaker', 'floatShoe'], maxD: 12 },        // the line-3/4 sneaker
  boxes: { a: ['gd_pizza_box'], set: ['pizzaBoxes', 'boxes'], rx: [/^A1Pizza/], maxD: 25 },
  fridge: { a: ['cw_fridge'], set: ['fridge'], node: ['FridgeDoor', 'Door'], rx: [/^A1FridgeDoor$/], maxD: 25 },
  guards: { a: PLUSH, set: ['guards', 'plush', 'pile'], rx: [/^(A1Plush_|A2_guard_)/, PLUSH_A3], maxD: 30 },
  duck: { a: ['gd_plush_duck'], set: ['duck', 'plushDuck', 'guards.duck'], node: ['Squeak'], rx: [AN('duck')], maxD: 25 },
  bunny: { a: ['gd_plush_bunny'], set: ['bunny', 'guards.bunny'], rx: [AN('bunny')], maxD: 25 },
  frog: { a: ['gd_plush_frog'], set: ['frog', 'guards.frog'], rx: [AN('frog')], maxD: 25 },
  bear: { a: ['gd_plush_bear'], set: ['bear', 'guards.bear'], rx: [AN('bear')], maxD: 30 },
  pillow: { a: ['gd_pillow'], set: ['pillow'], rx: [/^a3_pillow$/], maxD: 25 },
  pack: { a: ['gd_backpack_float'], set: ['backpack', 'pack'], rx: [/^a3_pack$/], maxD: 25 },
  shoes: { a: ['shoe', 'gd_sneaker'], set: ['shoes', 'shoe1', 'shoe2', 'danShoes'], rx: [/^a3_(shoe[12]|slippers)$/], maxD: 25 },   // Daniel's two red sneakers
  clock: { a: ['gd_alarm_clock'], set: ['clock', 'alarmClock'], node: ['GlowHands'], maxD: 10 },
  nightlight: { a: ['gd_nightlight'], set: ['nightlight'], maxD: 12 },
  danDoor: { set: ['danDoor', 'doorDan', 'doors.dan'], node: ['DanDoor', 'Door_Dan', 'DoorDan', 'A1DanDoor'], maxD: 15 },
  danBed: { set: ['danBed', 'beds.dan'], maxD: 20 },
  miaBed: { set: ['miaBed', 'beds.mia'], maxD: 25 },
};
const C = (...ids) => ({ ch: ids });

// OBJECT cues, per line (0-based, docs/shotlist.md "sound" lines). at: 'word' | 'word#n' | ['word', dt] | number (fraction of
// the voiced line) | { start: dt } (the line's shot start) | { end: dt } (the end of the voice) | { sub: k, w: 'cutword', dt }
// / { sub: k, u: f } (sub-shot k's cut; when the act has no such sub-shot yet, one frame before the shot list's cut word, or
// the fraction f of the shot) | { next: dt } (the next line's start) | { from: a, to: b, f, dt } (a point between two anchors:
// the staggered sinks). src: a SRC key or C('id'...). proxy: SRC keys / characters standing in for the source while the
// source is not in the world (not yet built / placed).
// while: [from, to] -> the cue lasts while the source is in frame (dur, cut at the edge). fit: true -> the sound is cut
// (0.12 s fade) at the next cut, so an object's sound never carries into a shot without the object.
// Extra fields pass to audio.py: g, dur, size, soft, deep, hard, heavy, n, flick. flickTo (nightlight): the click lands there.
const OBJ = [
  // ACT 1 — the rule, the neighbour, Daniel, Mia, the promise, the guards planted
  { i: 0, while: ['floor', ['water', 0.3]], id: 'spread', g: 0.9, src: 'floor' },                                 // 0b: the planks turn black (front from "floor" to "water")
  { i: 1, at: { start: 0.06 }, id: 'glug', dur: 0.9, deep: 1.15, g: 0.3, src: 'floor' },                         // 1a: something just went under (the ring)
  { i: 1, at: { start: 0.2 }, id: 'bubbles', dur: 1.0, g: 0.35, src: 'floor' },                                  //     a few bubbles rise and pop
  { i: 2, at: 'sunset', id: 'swish', g: 0.3, src: C('mom', 'dad'), proxy: ['couch'] },                           // 2a: feet yanked up onto the couch
  { i: 3, while: [{ start: 0 }, { sub: 1, w: 'small' }], id: 'tv', src: 'tv' },                                  // 3a: the TV murmur (in frame only)
  { i: 3, at: ['floats', 0.05], id: 'bob', g: 0.6, src: 'floaters' },                                            // 3b: the sneaker and the bath duck tip and bob
  { i: 4, while: [{ start: 0 }, 'sinks'], id: 'windup', g: 0.8, src: 'robot' },                                  // 4a-4b: the robot's clockwork, marching on
  { i: 4, at: 'stand', id: 'plop', size: 0.22, g: 0.6, src: 'robot', proxy: ['sneaker'] },                        // 4a: it hops onto the floating sneaker (it dips)
  { i: 4, at: 'sinks', id: 'glug', dur: 1.1, g: 0.8, src: 'sneaker', proxy: ['robot'] },                         // 4b: sneaker and robot go under
  { i: 4, at: ['sinks', 0.12], id: 'bubbles', dur: 0.9, g: 0.4, src: 'sneaker', proxy: ['robot'] },
  { i: 5, at: 'hopped', id: 'plop', size: 0.45, g: 0.55, src: 'boxes' },                                         // 5a: onto the first box (it dips)
  { i: 5, at: ['fridge', 0.1], id: 'plop', size: 0.42, g: 0.5, src: 'boxes' },                                   // 5b: box, box, box
  { i: 5, at: 'pizza', id: 'plop', size: 0.42, g: 0.5, src: 'boxes' },
  { i: 5, at: 'boxes', id: 'plop', size: 0.42, g: 0.5, src: 'boxes' },
  { i: 5, at: 'for', id: 'plop', size: 0.45, g: 0.5, src: 'boxes' },
  { i: 5, at: 'snack', id: 'fridge', g: 0.9, src: 'fridge' },                                                    //     the fridge door yanked open, its light
  ...[0, 1, 2, 3, 4, 5].map(k => ({ i: 6, at: { from: 'every', to: 'him', f: k / 5 }, id: 'glug', dur: 0.75, deep: 1.15 - 0.04 * k, g: 0.5 - 0.03 * k, src: 'boxes' })), // 6a: every box sinks behind him
  { i: 6, at: ['every', 0.1], id: 'bubbles', dur: 1.2, g: 0.3, src: 'boxes' },
  { i: 6, at: 'slept', id: 'snore', g: 0.8, src: C('nbr', 'a1nbr') },                                                     // 6b: asleep on the fridge (him in frame)
  { i: 6, at: 'morning', id: 'snore', g: 0.7, fit: true, src: C('nbr', 'a1nbr') },
  { i: 7, at: 'over', id: 'bodyfall', g: 0.7, src: C('dan') },                                                   // 7b: the trip
  { i: 8, at: 'dark', id: 'blanket', g: 0.3, src: C('mia'), proxy: ['miaBed'] },                                 // 8b: the duvet pulled up
  { i: 11, at: ['mia', 0.05], id: 'plush', heavy: 0.4, g: 0.5, src: 'guards' },                                  // 11a: she sets the elephant down
  { i: 11, at: ['animals', 0.1], id: 'plush', heavy: 0.3, g: 0.25, src: 'guards' },                              // 11b: the puppy at her door, far
  { i: 13, at: 'tripped', id: 'squeaker', hard: 0.6, g: 0.5, src: 'duck' },                                      // 13b: a stumble every two steps
  { i: 13, at: 'guard', id: 'plush', g: 0.4, src: 'guards' },
  { i: 13, at: 'two', id: 'plush', g: 0.4, src: 'guards' },
  { i: 13, at: 'steps', id: 'plush', heavy: 0.7, g: 0.4, src: 'guards' },
  { i: 14, at: 'duck', id: 'squeaker', hard: 1.0, g: 1.0, src: 'duck' },                                         // 14a: his sneaker on the duck
  { i: 14, at: 'flat', id: 'bodyfall', g: 0.9, src: C('dan') },                                                  // 14b: flat on his face
  { i: 14, at: ['flat', 0.12], id: 'plush', g: 0.35, src: 'guards' },                                            //     the frog and the bunny bounce
  { i: 14, at: 'threw', id: 'swish', g: 0.35, src: C('dan') },                                                   // 14c: armfuls through her door
  { i: 14, at: 'guard', id: 'swish', g: 0.3, src: C('dan') },
  { i: 14, at: ['every', 0.12], id: 'plush', g: 0.4, src: 'guards', proxy: ['miaBed'] },                         //     landing in a heap on her bed
  { i: 14, at: ['onto', 0.1], id: 'plush', g: 0.4, src: 'guards', proxy: ['miaBed'] },
  { i: 14, at: ['bed', 0.05], id: 'plush', heavy: 0.6, g: 0.5, src: 'guards', proxy: ['miaBed'] },
  { i: 14, at: ['bed', 0.05], id: 'blanket', g: 0.25, src: 'miaBed', proxy: ['guards'] },
  // ACT 2 — the night: the nightlight dies, Danny, the door, his own stuff, the jumps
  { i: 16, at: 'bed', id: 'blanket', g: 0.2, src: C('dan'), proxy: ['danBed'] },                                 // 16b: on his bed
  { i: 17, while: [{ start: 0 }, { sub: 1, w: 'nightlight' }], id: 'tick', g: 0.6, src: 'clock' },               // 17a: the twin-bell clock
  { i: 17, at: 'eleven', id: 'tick1', tock: true, g: 1.0, src: 'clock' },                                        //     the minute hand clicks onto 12
  { i: 17, at: 'nightlight', flickTo: 'died', id: 'nightlight', g: 1.0, src: 'nightlight' },                     // 17b: flickers from "nightlight", clicks out on "died"
  { i: 18, at: { sub: 1, w: "i'm" }, id: 'blanket', g: 0.3, src: C('mia'), proxy: ['miaBed'] },                  // 18b: the duvet thrown off, she crawls
  { i: 19, at: 'opened', id: 'door_open', g: 0.8, src: 'danDoor', proxy: ['dan'] },                              // 19b: the door swings out
  { i: 19, at: ['opened', 0.06], id: 'creak', g: 0.4, src: 'danDoor', proxy: ['dan'] },
  { i: 21, at: { start: 0.15 }, id: 'blanket', g: 0.25, src: 'miaBed', proxy: ['mia'] },                         // 21a: her hand patting for the bed edge
  { i: 21, at: 'where', id: 'blanket', g: 0.2, src: 'miaBed', proxy: ['mia'] },
  { i: 25, at: 'door', id: 'swish', g: 0.45, src: C('dan') },                                                    // 25a: the pillow hurled out past the lens
  { i: 25, at: 'pillow', id: 'plop', size: 0.6, soft: true, g: 0.6, src: 'pillow' },                             // 25b: each lands on its word
  { i: 25, at: 'backpack', id: 'plop', size: 0.55, g: 0.6, src: 'pack' },
  { i: 25, at: 'two', id: 'plop', size: 0.3, g: 0.5, src: 'shoes' },
  { i: 25, at: 'shoes', id: 'plop', size: 0.3, g: 0.5, src: 'shoes' },
  { i: 26, at: 'pillow', id: 'plop', size: 0.35, soft: true, g: 0.55, src: 'pillow', proxy: ['dan'] },           // 26a: his foot on each (dips, a ring)
  { i: 26, at: ['pillow', 0.06], id: 'bubbles', dur: 0.5, g: 0.2, src: 'pillow' },
  { i: 26, at: 'backpack', id: 'plop', size: 0.35, g: 0.55, src: 'pack', proxy: ['dan'] },
  { i: 26, at: ['backpack', 0.06], id: 'bubbles', dur: 0.5, g: 0.2, src: 'pack' },
  { i: 26, at: 'shoe', id: 'plop', size: 0.3, g: 0.5, src: 'shoes', proxy: ['dan'] },
  { i: 26, at: 'shoe#1', id: 'plop', size: 0.3, g: 0.5, src: 'shoes', proxy: ['dan'] },
  { i: 26, at: ['shoe#1', 0.06], id: 'bubbles', dur: 0.6, g: 0.2, src: 'shoes' },
  { i: 28, at: { from: 'behind', to: 'sank', f: 0 }, id: 'glug', dur: 0.9, g: 0.45, src: 'pillow' },             // 28a: behind him, everything sinks
  { i: 28, at: { from: 'behind', to: 'sank', f: 0.5 }, id: 'glug', dur: 0.9, g: 0.4, src: 'pack' },
  { i: 28, at: { from: 'behind', to: 'sank', f: 1 }, id: 'glug', dur: 0.9, g: 0.4, src: 'shoes' },
  { i: 28, at: ['sank', 0.1], id: 'bubbles', dur: 0.9, g: 0.25, src: 'shoes', proxy: ['pack', 'pillow'] },
  { i: 29, at: 'started', id: 'glug', dur: 1.4, g: 0.6, src: 'shoes' },                                          // 29a ECU: the last sneaker going down
  { i: 29, while: [['started', 0.2], { sub: 1, w: 'two' }], id: 'bubbles', g: 0.4, src: 'shoes' },
  { i: 31, at: 'threw', id: 'swish', g: 0.4, src: C('mia') },                                                    // 31a: she hurls the duck
  { i: 31, at: 'landed', id: 'plop', size: 0.3, g: 0.6, src: 'duck' },                                           // 31b: it lands one jump ahead
  { i: 31, at: 'jump', id: 'glug', dur: 0.8, g: 0.5, src: 'shoes' },                                             //     the shoe goes under as he leaps
  { i: 31, at: ['jump', 0.18], id: 'squeaker', hard: 0.8, g: 0.6, fit: true, src: 'duck' },                      //     he lands on the duck (the callback to 14)
  { i: 32, at: 'bunny', id: 'plop', size: 0.32, g: 0.6, src: 'bunny' },                                          // 32a: the bunny sails in
  { i: 32, at: 'jump', id: 'plush', g: 0.3, src: 'bunny', proxy: ['dan'] },                                      //     he hops onto it
  { i: 32, at: 'frog', id: 'plop', size: 0.32, g: 0.6, src: 'frog' },                                            // 32b: the frog plops down
  { i: 32, at: 'jump#1', id: 'plush', g: 0.3, src: 'frog', proxy: ['dan'] },                                     //     his socked foot on it
  { i: 32, at: ['each', 0.1], id: 'glug', dur: 1.0, g: 0.4, src: 'duck' },                                       // 32c: the duck and the bunny sinking behind him
  { i: 32, at: ['each', 0.15], id: 'bubbles', dur: 1.2, g: 0.3, src: 'duck', proxy: ['bunny'] },
  { i: 33, at: { sub: 1, w: 'too' }, id: 'swish', g: 0.6, src: C('mia') },                                       // 33b: the heavy throw out of her door
  { i: 33, at: 'landed', id: 'plop', size: 1.0, g: 0.9, src: 'bear' },                                           //     the bear flops down short (a heavy plop)
  { i: 33, at: 'short', id: 'gasp1', g: 0.5, src: C('mia') },                                                    //     Mia gasps
  { i: 34, at: { start: 0.35 }, id: 'plush', heavy: 0.8, g: 0.35, src: 'bear', proxy: ['dan'] },                 // 34a: the short hop onto the bear
  { i: 34, at: 'bear', id: 'glug', dur: 1.3, deep: 1.35, g: 0.6, src: 'bear' },                                  // 34b: the bear already sinking
  { i: 34, at: ['bear', 0.1], id: 'bubbles', dur: 1.0, g: 0.35, src: 'bear' },
  { i: 35, at: { start: 0.3 }, id: 'glug', dur: 1.2, deep: 1.4, g: 0.5, src: 'bear' },                           // 35a: pushed half under by his launch
  // ACT 3 — the crash, the twist, the end
  { i: 36, at: 'crashed', id: 'bodyfall', g: 0.9, src: C('dan'), proxy: ['miaBed'] },                            // 36a: onto her bed
  { i: 36, at: ['crashed', 0.03], id: 'blanket', g: 0.5, src: C('dan'), proxy: ['miaBed'] },
  { i: 36, at: ['crashed', 0.12], id: 'plush', heavy: 0.6, g: 0.45, src: 'guards' },                             //     the plushies bounce up
  { i: 36, at: 'bed', id: 'glug', dur: 1.0, deep: 1.3, g: 0.25, src: 'bear' },                                   //     through the door: the bear's ears go under
  { i: 39, at: 'morning', id: 'squeaker', hard: 0.5, g: 0.3, src: 'duck' },                                      // 39a (memory): only if the duck is in frame
  { i: 40, at: 'line', id: 'plush', g: 0.3, src: 'guards' },                                                     // 40a: both setting guards down
  { i: 40, at: 'guards', id: 'plush', g: 0.3, src: 'guards' },
  { i: 41, while: [{ sub: 2, u: 0.41 }, { next: 0 }], id: 'spread', g: 0.7, src: 'floor' },                      // 41c: the hall turns black round the line
  { i: 41, at: { sub: 2, u: 0.41, dt: 0.7 }, id: 'bob', g: 0.4, src: 'guards' },                                 //     the guards lift and float
];
const ACT_CUES = 'ignore';
// the 6 white flashes (docs/shotlist.md 0.3): sting on the word (snapped to the act's crash when one is within 0.35 s)
const STINGS = [[1, 'under'], [18, 'danny'], [22, 'stop'], [29, 'two'], [33, 'short'], [36, 'crashed']];
// the shot list's crash zooms: a rush 0.12 s before each, ONLY in the ?snd=all preview when the act has no crash in that line
const CRASH_PLAN = [[15, 'no'], [18, 'danny'], [22, 'stop'], [29, 'two'], [30, 'guards']];
// ?snd=all only, while the world has no black floor yet: where the shot list has the floor in frame ([line, from, to, g])
const WATER_PLAN = [[0, 'floor', { next: 0 }, 0.8], [1, { start: 0 }, 'nobody', 0.8], [2, { start: 0 }, { next: 0 }, 0.6], [3, { start: 0 }, { next: 0 }, 0.9],
  [4, { start: 0 }, { next: 0 }, 0.8], [5, { start: 0 }, { next: 0 }, 0.8], [6, { start: 0 }, { sub: 1, w: 'he' }, 0.8], [7, { sub: 2, w: "i'd" }, { next: 0 }, 0.6],
  [8, { sub: 1, w: 'scared' }, { next: 0 }, 0.55], [16, 'down', { next: 0 }, 0.8], [18, { start: 0 }, { next: 0 }, 0.55], [19, { start: 0 }, { next: 0 }, 0.6],
  [20, { start: 0 }, { next: 0 }, 1.0], [21, { start: 0 }, { next: 0 }, 0.6], [22, { start: 0 }, { next: 0 }, 0.7], [23, { start: 0 }, { next: 0 }, 0.7],
  [24, { start: 0 }, { sub: 1, w: 'her' }, 0.9], ...[25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35].map(i => [i, { start: 0 }, { next: 0 }, 0.8]),
  [36, { start: 0 }, { next: 0 }, 0.6], [37, { start: 0 }, { next: 0 }, 0.55], [38, { start: 0 }, { next: 0 }, 0.9], [41, { sub: 2, u: 0.41 }, { next: 0 }, 0.9]];
// the house beds by look (sets.js story looks + the engine's); outdoors (0a) keeps the lake's dusk
// (matched on the look's NAME, so the acts' own looks count too: a1moonLR, a1sunsetKIT, a3black... and sets.js's moonhall,
// evening, sunrise...; a look with `night: true` and no daytime word in its name is night)
const AMB = [[/sunrise|dawn/i, 'house_dawn'], [/sunset|evening|golden|dusk/i, 'house_eve'], [/moon|night|dark|black|indoor|memory|fog/i, 'house_night'],
  [/office|day|morning/i, 'house_day']];

// ---------------------------------------------------------------------------------------------------------------------
let S = null; // state built on the first dry() frame
const DT = 1 / 60;
function shotEnd(H, j) { return j + 1 < H.TIMING.timing.length ? H.shotStart(j + 1) : H.TOTAL; }
function anchor(H, i, a) {
  if (a === undefined || a === null) return H.L(i).start;
  if (typeof a === 'number') return H.at(i, a);
  if (typeof a === 'string') return wordT(H, i, a);
  if (Array.isArray(a)) return anchor(H, i, a[0]) + a[1];
  const j = a.line ?? i;
  if (a.from !== undefined) { const t0 = anchor(H, j, a.from), t1 = anchor(H, j, a.to); return t0 + (t1 - t0) * (a.f || 0) + (a.dt || 0); }
  if (a.sub !== undefined) {
    const L = H.E.SUBS[j]; let t;
    if (L && L[a.sub]) t = H.sub(j, a.sub);
    else if (a.w) t = wordT(H, j, a.w) - 0.04;
    else if (a.u !== undefined) t = H.shotStart(j) + a.u * (shotEnd(H, j) - H.shotStart(j));
    else t = H.L(j).start;
    return t + (a.dt || 0);
  }
  if (a.next !== undefined) return shotEnd(H, j) + a.next;
  if (a.start !== undefined) return H.shotStart(j) + a.start;
  if (a.end !== undefined) return H.L(j).end + a.end;
  return H.L(i).start;
}
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
function wordT(H, i, w) { // H.W, but a word the voice does not have is reported (it would silently fall to mid-line)
  const [wn, n] = w.split('#'), key = norm(wn), hits = (H.L(i).words || []).filter(o => norm(o.w) === key);
  if (!hits.length || (n !== undefined && !hits[+n])) S.missingWords.push(`${i}:${w}`);
  return H.W(i, w);
}
const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
function indexAssets(E) { // asset name -> every mesh in the world that is a copy of it (clones share their geometry)
  const geo = new Map(), out = {};
  for (const lib of [E.G, E.RBX]) for (const [name, g] of Object.entries(lib || {})) if (g && g.scene) g.scene.traverse(n => { if (n.isMesh && n.geometry && !geo.has(n.geometry)) geo.set(n.geometry, name); });
  E.scene.traverse(n => { if (n.isMesh && n.geometry) { const a = geo.get(n.geometry); if (a) (out[a] = out[a] || []).push(n); } });
  return out;
}
function indexNodes(E, names) { const out = {}; E.scene.traverse(n => { if (names.has(n.name)) (out[n.name] = out[n.name] || []).push(n); }); return out; }
function setHandle(E, path) { let v = E.SET; for (const k of path.split('.')) { v = v && v[k]; } return v; }
// sample points of a mesh (world space): its bounding-box centre and a 2 x 2 x 2 grid on the box (6 x 2 x 6 for big
// things), pulled 10 % in; the local grid is cached on the geometry
function meshPoints(E, m) {
  const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox();
  if (!g.userData._sndPts) {
    const bb = g.boundingBox, c = bb.getCenter(new E.THREE.Vector3()), sz = bb.getSize(new E.THREE.Vector3()), pts = [c.clone()];
    const n = Math.max(sz.x, sz.z) > 12 ? 6 : 2, ny = sz.y > 12 ? 4 : 2;
    for (let i = 0; i < n; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < n; k++)
      pts.push(new E.THREE.Vector3(bb.min.x + sz.x * i / (n - 1), bb.min.y + sz.y * j / (ny - 1), bb.min.z + sz.z * k / (n - 1)).lerp(c, 0.1));
    g.userData._sndPts = pts;
  }
  m.updateWorldMatrix(true, false);
  return g.userData._sndPts.map(p => p.clone().applyMatrix4(m.matrixWorld));
}
function occluded(E, H, p, own) { // is something solid between the lens and p (not the source itself, not glass, not hidden)
  const cp = H.camera.position, dir = p.clone().sub(cp), d = dir.length(); if (d < 0.3) return false;
  // the dry run never renders, so nothing has refreshed the world matrices (the ground plane would still stand upright at
  // z 0 and hide everything behind it): refresh them once per dry-run frame that casts a ray
  if (S.matN !== H.n) { E.scene.updateMatrixWorld(true); S.matN = H.n; }
  S.ray.set(cp, dir.normalize()); S.ray.far = d - 0.25; S.ray.camera = H.camera;
  if (!S.occ) { S.occ = []; E.world.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isReflector) S.occ.push(o); }); } // no skinned raycasts (slow; bodies never hide a source)
  for (const h of S.ray.intersectObjects(S.occ, false)) {
    const o = h.object, mt = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!o.isMesh || own.has(o) || !shown(o) || o.isReflector || o.userData.reflOnly || (mt && (mt.visible === false || mt.transparent))) continue;
    if (/Glass|Curtain|Water|Ripple|Bubble|Shaft|Moon/i.test(o.name)) continue; // window glass, the floor's own fx cards: seen through
    return true;
  }
  return false;
}
function ptsSeen(E, H, pts, maxD, occ, own) { // occ: at most 12 rays per call (a big source has many points in view)
  let rays = 0;
  for (const p of pts) {
    if (!H.inView(p) || p.distanceTo(H.camera.position) >= maxD) continue;
    if (!occ) return true;
    if (!occluded(E, H, p, own)) return true;
    if (++rays >= 12) return false;
  }
  return false;
}
const _sp = { c: null };
function meshNear(E, H, m, maxD) { // cheap reject: the mesh's bounding sphere is farther than maxD
  const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
  m.updateWorldMatrix(true, false); _sp.c = _sp.c || new E.THREE.Vector3();
  const c = _sp.c.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld), r = g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis();
  return c.distanceTo(H.camera.position) - r < maxD;
}
function chSeen(E, H, id, maxD = 30, occ = false) {
  const ch = E.CH[id]; if (!ch || !ch.g.userData.active || !ch.g.visible) return false;
  const p = ch.g.position, s = ch.g.scale.y || 1, own = new Set(); ch.g.traverse(n => { if (n.isMesh) own.add(n); });
  const pts = [0.5, 0.9, 1.6, 2.0, 2.15].map(y => p.clone().setY(p.y + y * s));
  // + the body's own box (centre and 8 corners pulled in): a character lying flat / sitting / climbing is not a column
  S.box = S.box || new E.THREE.Box3(); S.box.setFromObject(ch.g); if (!S.box.isEmpty()) { const b = S.box, c = b.getCenter(new E.THREE.Vector3()); pts.push(c);
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new E.THREE.Vector3(x, y, z).lerp(c, 0.25)); }
  return ptsSeen(E, H, pts, maxD, occ, own);
}
// ---- the black floor: how much of the frame is wet floor (rays from the lens through a 5 x 9 grid of the frame) ----
function floors(E) { // every black floor: the makeWater() bodies + any other floor Reflector an act builds (act1's own shader)
  if (!S.floors) { const set = new Set(E.WATERS || []); E.scene.traverse(o => { if (o.isReflector && /floor|water/i.test(o.name || '')) set.add(o); }); S.floors = [...set]; }
  return S.floors;
}
function floorWet(E, w) {
  // the black floor Reflectors are shown only while the floor is black water (sets.js: visible = floorO ?? night; the
  // sunset spread in 0b is a shown floor in a day look), so shown == wet; a look test would miss the day-look spreads
  return shown(w) && !w.userData.dry && !w.userData.reflOnly;
}
function frontOk(w, p) { // a floor with a spread front (act1's uFront: x, z origin, distance, mode; uFD direction): p is wet only inside it
  const u = w.material && w.material.uniforms; if (!u || !u.uFront || !u.uFront.value) return true;
  const f = u.uFront.value, fd = u.uFD && u.uFD.value;
  const fr = f.w > 0.5 && fd ? (p.x - f.x) * fd.x + (p.z - f.y) * fd.y : Math.hypot(p.x - f.x, p.z - f.y);
  return fr <= f.z;
}
function floorCov(E, H) { // fraction of the frame's grid rays that land on a wet black floor (memoised per dry-run frame)
  if (S.cov && S.cov.n === H.n) return S.cov.v;
  let v = 0;
  const ws = floors(E).filter(w => floorWet(E, w));
  if (ws.length) {
    const T = E.THREE, rc = S.ray2, hit = new T.Vector3(), loc = new T.Vector3(), pl = new T.Plane(), up = new T.Vector3(0, 1, 0), wp = new T.Vector3();
    let k = 0, tot = 0;
    for (let gx = 0; gx < 5; gx++) for (let gy = 0; gy < 9; gy++) {
      tot++; S.ndc.set(-0.9 + 1.8 * gx / 4, -0.95 + 1.9 * gy / 8); rc.setFromCamera(S.ndc, H.camera);
      for (const w of ws) {
        w.getWorldPosition(wp); pl.setFromNormalAndCoplanarPoint(up, wp);
        if (!rc.ray.intersectPlane(pl, hit) || hit.distanceTo(H.camera.position) > 60) continue;
        loc.copy(hit); w.worldToLocal(loc); const g = w.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox;
        if (loc.x >= bb.min.x && loc.x <= bb.max.x && loc.y >= bb.min.y && loc.y <= bb.max.y && frontOk(w, hit)) { k++; break; }
      }
    }
    v = k / tot;
  }
  S.cov = { n: H.n, v }; return v;
}
function resolve(E, spec) { // what of this source exists in the world: its meshes (asset copies, handles, nodes), points, characters
  const r = { meshes: new Set(), pts: [], ch: (spec.ch || []).filter(id => E.CH[id]), water: !!spec.water, maxD: spec.maxD || 30 };
  const addObj = o => { let k = 0; o.traverse(n => { if (n.isMesh) { r.meshes.add(n); k++; } }); if (!k) r.pts.push(o); };
  for (const a of spec.a || []) for (const m of S.assets[a] || []) r.meshes.add(m);
  for (const k of spec.set || []) {
    const v = setHandle(E, k);
    if (v && v.isObject3D) addObj(v); else if (v && v.isVector3) r.pts.push(v);
    else if (Array.isArray(v)) for (const o of v) { if (o && o.isObject3D) addObj(o); else if (o && o.isVector3) r.pts.push(o); }
  }
  for (const k of spec.node || []) for (const n of S.nodes[k] || []) addObj(n);
  if (spec.rx) E.scene.traverse(n => { if (n.name && spec.rx.some(re => re.test(n.name))) addObj(n); });
  r.exists = !!(r.meshes.size || r.pts.length || r.ch.length || (r.water && floors(E).length));
  return r;
}
function srcSeen(E, H, r, occ) { // memoised per dry-run frame (several cues share a source)
  const k = occ ? '_mo' : '_m';
  if (r[k] && r[k].n === H.n) return r[k].v;
  const v = srcSeen_(E, H, r, occ); r[k] = { n: H.n, v }; return v;
}
function srcSeen_(E, H, r, occ) {
  if (r.water && floorCov(E, H) > 0.02) return true;
  for (const m of r.meshes) if (shown(m) && meshNear(E, H, m, r.maxD) && ptsSeen(E, H, meshPoints(E, m), r.maxD, occ, r.meshes)) return true;
  for (const p of r.pts) { if (p.isObject3D && !shown(p)) continue; const v = p.isObject3D ? p.getWorldPosition(new E.THREE.Vector3()) : p; if (ptsSeen(E, H, [v], r.maxD, occ, r.meshes)) return true; }
  for (const id of r.ch) if (chSeen(E, H, id, Math.min(40, r.maxD), occ)) return true;
  return false;
}
function merge(rs) { // a source OR-ed with its proxies
  const all = rs.filter(r => r.exists); if (!all.length) return null;
  return { meshes: new Set(all.flatMap(r => [...r.meshes])), pts: all.flatMap(r => r.pts), ch: [...new Set(all.flatMap(r => r.ch))],
    water: all.some(r => r.water), maxD: Math.max(...all.map(r => r.maxD)), exists: true };
}
function setup(E, H) {
  const names = new Set(); for (const s of Object.values(SRC)) for (const n of s.node || []) names.add(n);
  S = { assets: indexAssets(E), nodes: indexNodes(E, names), all: E.Q && E.Q.get && E.Q.get('snd') === 'all', ray: new E.THREE.Raycaster(),
        ray2: new E.THREE.Raycaster(), ndc: new E.THREE.Vector2(), cues: [], report: [], pushed: [], missingWords: [], wet: [], ms: 0 };
  // every H.push before beats() starts comes from an act's events(H) (the engine's own beds do not use H.push): held back
  const orig = H.push; S.actCues = [];
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats && ACT_CUES !== 'keep') { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    S.pushed.push({ t, id }); return orig(t, id, o);
  };
  const R = {}; for (const [k, s] of Object.entries(SRC)) R[k] = resolve(E, s);
  for (const c of OBJ) {
    const src = typeof c.src === 'string' ? R[c.src] : resolve(E, c.src);
    // a proxy stands in ONLY while the source is not in the world yet (stricter than s7, which OR-ed them): once the sets
    // author has placed the duck / the door / the pillow, the cue needs THAT object in frame
    const ps = (c.proxy || []).map(p => R[p] || resolve(E, { ch: [p] }));
    const use = src.exists ? merge([src]) : merge(ps);
    const via = src.exists ? 'source' : (ps.some(r => r.exists) ? 'proxy' : 'source');
    const w = c.while ? [anchor(H, c.i, c.while[0]), anchor(H, c.i, c.while[1])] : null;
    const t = w ? w[0] : anchor(H, c.i, c.at);
    const extra = c.flickTo ? { flick: +Math.max(0, Math.min(0.6, anchor(H, c.i, c.flickTo) - t)).toFixed(3) } : {};
    S.cues.push({ c, use, via, t, w, extra, seen: false, runs: [], run: null, src: typeof c.src === 'string' ? c.src : (c.src.ch || []).join('|') });
  }
  S.R = R;
  // the preview's planned floor (only used when ?snd=all and the world has no black floor yet)
  S.plan = S.all && !floors(E).length ? WATER_PLAN.map(([i, a, b, g]) => [anchor(H, i, a), anchor(H, i, b), g]) : null;
}
export function dry(E, H) {
  const T0 = performance.now();
  try { dry_(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
function dry_(E, H) {
  if (!S) setup(E, H);
  const t = H.t;
  // the acts' per-render visibility (act3 hides walls / the ceiling for a shot in scene.onBeforeRender, which the dry run
  // never reaches): apply it now so the gate sees the frame as it will be rendered (the hook only toggles .visible)
  if (E.scene.onBeforeRender) try { E.scene.onBeforeRender(null, E.scene, H.camera); } catch (e) { /* a hook that needs the renderer */ }
  for (const q of S.cues) {
    if (q.w) { // while-cue: runs of frames with the source in frame inside [w0, w1)
      if (t < q.w[0] - 1e-6 || t >= q.w[1]) { if (q.run) { q.runs.push(q.run); q.run = null; } continue; }
      const ok = S.all || (q.use && srcSeen(E, H, q.use, false));
      if (ok) { if (q.run && Math.abs(q.run.e - t) < DT * 1.5) q.run.e = t + DT; else { if (q.run) q.runs.push(q.run); q.run = { s: t, e: t + DT }; } }
      continue;
    }
    if (q.seen || t < q.t - 0.05 || t > q.t + 0.2) continue; // one-shot: the source must be in frame (and not hidden) around the word
    if (S.all || (q.use && srcSeen(E, H, q.use, true))) q.seen = true;
  }
  // the black floor's bed: how much of this frame is wet floor
  let cov = floorCov(E, H);
  if (S.plan) { const p = S.plan.find(([a, b]) => t >= a && t < b); cov = p ? p[2] * 0.5 : 0; }
  if (cov > 0.02) {
    const g = Math.round(Math.min(1, 0.55 + 0.45 * Math.min(1, cov / 0.5)) * 10) / 10, r = S.wet[S.wet.length - 1];
    if (r && Math.abs(r.e - t) < DT * 1.5 && Math.abs(r.g - g) < 0.15) { r.e = t + DT; r.gs += g; r.n++; }
    else S.wet.push({ s: t, e: t + DT, g, gs: g, n: 1 });
  }
}
export function ambience(E, H, st) {
  const lk = E.curLookName || '', night = !!(E.curLook && E.curLook.night);
  if (H.i === 0) st.amb = 'dusk';                                            // the town at sunset (0a) and the window onto it (0b)
  else { const m = AMB.find(([re]) => re.test(lk)); st.amb = m ? m[1] : night ? 'house_night' : 'house_day'; } // every other shot is inside the house
  st.lake = false; // no lake in this film: the black floor has its own bed ('blackwater', from dry())
}
export function beats(E, H) {
  if (!S) return;
  S.inBeats = true;
  const has = (id, t, tol = 0.3) => S.pushed.some(e => e.id === id && Math.abs(e.t - t) < tol);
  const put = (t, id, o = {}, tol = 0.3) => { if (!has(id, t, tol)) H.push(t, id, o); };
  const crashes = []; for (const [k, L] of Object.entries(H.E.SUBS)) for (const o of L) if (o.s.crash) crashes.push(H.shotStart(+k) + o.tc);
  const crashNear = t => { let best = null; for (const tc of crashes) if (Math.abs(tc - t) < 0.35 && (best === null || Math.abs(tc - t) < Math.abs(best - t))) best = tc; return best; };
  const cuts = []; for (let i = 0; i < H.TIMING.timing.length; i++) { const L = H.E.SUBS[i]; if (L && L.length) for (const o of L) cuts.push(H.shotStart(i) + o.t0); else cuts.push(H.shotStart(i)); }
  cuts.push(H.TOTAL); cuts.sort((a, b) => a - b);
  const cutAfter = t => cuts.find(c => c > t + 1e-3) ?? H.TOTAL;
  const opts = c => { const o = {}; for (const k of ['g', 'dur', 'size', 'soft', 'deep', 'hard', 'heavy', 'n', 'tock']) if (c[k] !== undefined) o[k] = c[k]; return o; };
  const W = (i, w) => wordT(H, i, w);

  // ---- non-diegetic: the hook boom, the stings (white flashes) on their words, a rush before every crash zoom ----
  put(0.02, 'boom', { g: 0.45 });
  for (const [i, w] of STINGS) { const tw = W(i, w), tc = crashNear(tw); put(tc ?? tw, 'sting'); }
  for (const tc of crashes) put(tc - 0.12, 'zoom');
  if (S.all) for (const [i, w] of CRASH_PLAN) { const tw = W(i, w) - 0.04; if (!crashNear(tw)) put(tw - 0.12, 'zoom'); }
  const drone = (a, b) => put(a, 'drone', { dur: +(b - a).toFixed(3) });
  drone(W(0, 'every') - 0.04, H.L(1).end + 0.3);                     // the hook: the floor turns -> nobody comes back up
  drone(W(17, 'died'), H.L(22).end + 0.3);                           // the nightlight dies -> "MIA, STOP!"
  drone(H.shotStart(28), W(36, 'crashed'));                          // halfway, out of stuff -> the crash onto her bed
  put(W(9, 'scream') - 0.3, 'swell', { g: 0.5 });                    // (GAIN swell 0.4) "scream at night"
  put(W(36, 'crashed') - 1.6, 'swell', { g: 1.2 });                  // the slow-motion jump rises into the crash
  put(W(37, 'path') - 1.3, 'swell', { g: 1.0 });                     // "They're a path."
  put(W(38, 'exactly') - 1.5, 'swell', { g: 1.0 });                  // the diagram
  put(W(39, 'path') - 1.4, 'swell', { g: 0.6 });                     // the remembered mornings
  put(anchor(H, 41, { sub: 2, u: 0.41 }) - 1.3, 'swell', { g: 1.0 }); // the hall turns black round the finished line
  put(anchor(H, 7, { sub: 2, w: "i'd" }) - 0.18, 'whoosh', { g: 0.65 }); // into the imagined 7c
  put(H.shotStart(35) + 0.05, 'whoosh_slow', { g: 0.9 });           // the slow-motion launch
  put(anchor(H, 10, { sub: 1, w: 'fingers' }), 'swish', { g: 0.45 }); // the 10b camera swing behind him
  for (const w of ['three', 'seconds', 'then']) put(W(4, w), 'tick1', { g: 1.3 }, 0.05);   // the 1-2-3 count cards (UI)
  for (const w of ['one', 'two']) put(W(29, w), 'tick1', { g: 1.3 }, 0.05);                // "1..." "2..."
  { const a = W(38, 'guard'), b = W(38, 'steps') + 0.3;                                      // the 9 spot outlines light up, door to door
    for (let k = 0; k < 9; k++) put(a + (b - a) * k / 8, 'ping', { n: k, g: 1.0 }, 0.01); }

  // ---- the black floor's bed: one piece per run (level by how much of the frame is floor), cross-faded across cuts ----
  const runs = S.wet.filter(r => r.e - r.s >= 0.25);
  runs.forEach((r, k) => {
    const prev = runs[k - 1], next = runs[k + 1];
    const s = prev && r.s - prev.e < 0.05 ? r.s - 0.25 : r.s, e = next && next.s - r.e < 0.05 ? r.e + 0.3 : r.e;
    H.push(Math.max(0, s), 'blackwater', { dur: +(e - Math.max(0, s)).toFixed(3), g: +(r.gs / r.n).toFixed(2) });
  });

  // ---- object sounds, gated on their source being in frame ----
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = { ...opts(c), ...q.extra };
    if (q.w) {
      if (q.run) { q.runs.push(q.run); q.run = null; }
      const rr = q.runs.filter(r => r.e - r.s >= 0.2);
      for (const r of rr) { const dur = +(r.e - r.s + 0.1).toFixed(3); put(r.s, c.id, { ...base, dur, cut: dur }, 0.05); }
      S.report.push({ line: c.i, id: c.id, src: q.src, via: q.via, while: q.w.map(x => +x.toFixed(2)), runs: rr.map(r => [+r.s.toFixed(2), +r.e.toFixed(2)]), status: rr.length ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
      if (!rr.length) skipped++;
      continue;
    }
    if (q.seen) put(q.t, c.id, c.fit ? { ...base, cut: +(cutAfter(q.t) - q.t + 0.1).toFixed(3) } : base, 0.05); else skipped++;
    S.report.push({ line: c.i, id: c.id, src: q.src, via: q.via, t: +q.t.toFixed(2), status: q.seen ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
  }

  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound, gated on the screen): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND_REPORT = S.report; window.SND_MISSING_WORDS = S.missingWords; window.SND_MS = Math.round(S.ms || 0);
  window.SND_WET = runs.map(r => [+r.s.toFixed(2), +r.e.toFixed(2), +(r.gs / r.n).toFixed(2)]);
  if (S.all) console.warn('cues.js: ?snd=all PREVIEW: object cues ungated' + (S.plan ? ', the floor bed from WATER_PLAN' : '') + ' (never for the final)');
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + S.missingWords.join(' '));
  if (skipped) console.warn(`cues.js: ${skipped} of ${S.cues.length} object cues not placed (source not in frame or not in the world yet): ` +
    S.report.filter(r => !String(r.status).startsWith('pushed')).map(r => `${r.line}:${r.id}(${r.status === 'no source' ? 'no ' + r.src : 'off-screen'})`).join(' '));
}
