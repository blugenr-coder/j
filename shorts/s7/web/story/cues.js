// "The Claw" (s7) — sound cues (sound author). The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz
// and already writes: footsteps of everyone walk()ing (surface from sets.js surface()), and the ambience beds (amb per look,
// lap near water, murmur with 5+ townsfolk c0.. on screen). This file adds:
//   dry(E, H)           every dry-run frame: reads object sounds off what is on screen (H.inView, the camera frustum) and keeps
//                       the beds that belong to an object (the arcade machine's tune, the fountain, the cloud's rumble).
//   ambience(E, H, st)  per frame: maps the looks to this story's beds (claw / arcade / kitchen / cloud) and hushes the crowd.
//   beats(E, H)         once, after the dry run: the non-diegetic beats (boom, stings + crash zooms, drones, swells) and every
//                       object cue whose source was seen in frame at its word.
// Cue ids are the ones src/audio.py knows (ONE / GAIN). New for s7 there: clink (big: the cloud) rattle whine squeak slide zip
// jingle (the claw machine's attract tune, NOT boat2's key ring, which is now 'keyring') buzzer moo burp clap scrape tink scream
// trickle, and the amb kinds claw / arcade / kitchen / cloud.
//
// ---------------------------------------------------------------------------------------------------------------------
// HOW THE CLAW'S SOUND IS AUTHORED (docs/shotlist.md "sound" lines, the lake / boat2 grammar):
//  * Every cue is tied to a WORD of the voice (build/timing.json: Piper placeholder now, the user's ElevenLabs take later),
//    to a sub-shot cut, or to a line start. Never to absolute seconds, so it re-times with the voice.
//  * THE USER'S RULE: a sound that comes from an object is pushed only if that object is IN FRAME at the cue's time. Every
//    object cue names its SOURCE in SRC: GLB asset names (any copy placed by the sets author is found by its shared
//    geometry), E.SET handle paths, node names inside the GLBs (GlowSlot, MiniClaw...), characters, or "N townsfolk". The
//    dry run checks the source's bounding-box points against the camera frustum, and for one-shots also a ray from the lens
//    (a wall or a prop in between = not seen). A source not in the world yet may fall back to a 'proxy' (Mia for her coat);
//    with neither, the cue is dropped and listed in window.SND_REPORT plus one console warning (the render log shows it).
//  * 'while' cues (the cable whine, the rumble under the cloud, the claw rattling, the kids shrieking) last exactly as long
//    as their source stays in frame inside their window.
//  * Beds kept by an object: 'jingle' (the attract tune, only while the claw machine is in frame; it carries on in time
//    across cuts, so the melody never restarts), 'trickle' (the fountain, in frame and near), 'wind' (high in the sky).
//  * Non-diegetic (no source, anywhere): boom (the hook), sting (the 8 white flashes), zoom (0.12 s before EVERY crash zoom an
//    act authors: the sound never pushes a move the picture does not make), drone, swell.
//  * cues.js OWNS THE SOUND (one place, every object cue gated). Cues an act pushes in its events(H) are NOT mixed: they are
//    listed in window.SND_ACT_IGNORED and one console warning, so nothing ungated (a moo with no cow on screen) and nothing
//    doubled (two drones, two swells) reaches the mix. Set ACT_CUES = 'keep' below to let them through (deduped by id/0.3 s).
//  * Preview only: index.html?snd=all pushes every object cue ungated (to hear the whole design before the sets are real).
// ---------------------------------------------------------------------------------------------------------------------

// sound SOURCES. a: GLB asset names (assets/<n>.glb, docs/ASSETS.md) · set: E.SET handle paths ('MAP.fountain' ok) ·
// node: object names inside the placed GLBs · ch: character ids · crowd: that many townsfolk c0.. in frame · maxD: metres
const SRC = {
  cloud: { a: ['cw_storm_cloud'], set: ['cloud', 'stormCloud', 'cloudCard', 'cloudBack'], node: ['CloudFallback', 'CloudSwirl', 'GlowRing', 'Mist', 'Funnel'], maxD: 400 },
  funnel: { set: ['cloudFunnel', 'funnel', 'glowSlot', 'glowRing', 'cableExit'], node: ['GlowSlot', 'GlowRing', 'CableExit', 'Funnel'], maxD: 400 },
  sky: { a: ['cw_storm_cloud'], set: ['cloud', 'stormCloud', 'cloudFunnel', 'funnel', 'glowSlot', 'glowRing'], node: ['CloudFallback', 'GlowSlot', 'GlowRing', 'Funnel', 'CloudSwirl'], maxD: 400 }, // the CLINK: the funnel or the cloud round it
  claw: { a: ['cw_sky_claw'], set: ['claw', 'skyClaw', 'clawRig'], node: ['SkyClaw', 'ClawHub', 'Prong_0', 'Prong_1', 'Prong_2'], maxD: 120 },
  winch: { a: ['cw_sky_claw'], set: ['claw', 'skyClaw', 'clawRig', 'cable'], node: ['SkyClaw', 'ClawHub', 'ClawCable'], maxD: 140 },  // the claw or its cable
  machine: { a: ['cw_claw_machine'], set: ['clawMachine', 'machine'], node: ['ClawMachine', 'MachineFB'], maxD: 30 },
  slot: { set: ['coinSlot', 'slot'], node: ['CoinSlot', 'Slot', 'GlowCoin', 'CoinPanelFB'], maxD: 12 },
  screen: { set: ['machineScreen', 'marquee'], node: ['Screen', 'Marquee', 'TryAgain'], maxD: 20 },
  miniClaw: { set: ['miniClaw'], node: ['MiniClaw'], maxD: 15 },
  bear: { a: ['cw_bear'], set: ['bear', 'heroBear', 'bears'], node: ['Bear', 'HeroBear'], maxD: 15 },
  shoe: { a: ['shoe'], set: ['shoe', 'sneaker'], maxD: 15 },
  school: { a: ['cw_school'], set: ['school', 'schoolRoof'], node: ['CowSpot'], maxD: 120 },
  cow: { a: ['cw_cow'], set: ['cow'], node: ['Cow', 'CowFB'], maxD: 120 },
  coat: { a: ['cw_raincoat_flat', 'cw_raincoat_kid'], set: ['raincoat', 'coat', 'raincoatFlat', 'miaCoat'], node: ['Raincoat', 'RaincoatFlat', 'Coat'], maxD: 20 },
  tub: { a: ['cw_butter_tub'], set: ['butterTub', 'tub'], node: ['ButterTub', 'Tub'], maxD: 15 },
  spatula: { a: ['cw_spatula'], set: ['spatula'], node: ['Spatula'], maxD: 15 },
  bench: { a: ['fs_picnic_table'], set: ['kyleTable', 'picnic', 'picnicTable', 'bench'], maxD: 25 },
  cereal: { a: ['cw_cereal'], set: ['cereal', 'cerealBowl', 'bowl'], node: ['Cereal', 'CerealBowl', 'Spoon'], maxD: 12 },
  chair: { a: ['cw_kitchen_chair', 'chair'], set: ['kitchenChair', 'chair'], maxD: 15 },
  clock: { a: ['cl_square_clock', 'cw_clock_tower'], set: ['clock', 'squareClock', 'clockTower'], node: ['SquareClockFB'], maxD: 80 },
  backpack: { a: ['cw_backpack'], set: ['backpack'], node: ['Backpack', 'GrabLoop'], maxD: 25 },
  hoodie: { a: ['cw_hoodie_empty', 'cw_hood_dan'], set: ['hoodie', 'hoodieEmpty', 'hood'], node: ['HoodUp', 'HoodDown'], maxD: 40 },
  fountain: { a: ['cw_fountain'], set: ['fountain', 'fountainWater', 'fountainStreams', 'MAP.fountain'], maxD: 40 },
  kids: { a: ['cw_raincoat_kid'], crowd: 3, maxD: 40 },
  crowd: { crowd: 3, maxD: 45 },
};
const C = (...ids) => ({ ch: ids });

// OBJECT cues, per line (docs/shotlist.md "sound" lines). at: 'word' | 'word#n' | ['word', dt] | number (fraction of the line)
// | { start: dt } (the line's shot start) | { end: dt } (the end of the voice) | { sub: k, w: 'cutword', dt } (sub-shot k's
// cut; when the act has no such sub-shot yet, one frame before the shot list's cut word) | { next: dt } (the next line's
// start). src: a SRC key or C('id'...). proxy: SRC keys / characters standing in when the source is not in the world.
// while: [from, to] -> the cue lasts while the source is in frame (dur), or repeats every `every` s.
// Extra fields pass to audio.py: g, dur, mode, big, small, size, n. fit: true -> the sound is cut (with a 0.12 s fade) at the
// next cut, so an object's sound never carries into a shot without the object.
const OBJ = [
  // ACT 1 — the rule, the arcade clue, the family, the butter
  { i: 0, while: [{ start: 0 }, { sub: 2, w: 'grab' }], id: 'rumble', g: 0.4, src: 'cloud' },                              // 0a-0b: the cloud lid
  { i: 0, while: [{ sub: 1, w: 'giant' }, { next: 0 }], id: 'whine', mode: 'down', g: 0.8, src: 'winch' },                   // 0b: the claw lowers
  { i: 0, at: 'grab', id: 'rattle', dur: 0.5, g: 0.35, src: 'claw' },                                                        // 0c: the prongs swing wide
  { i: 1, while: [{ start: 0 }, { sub: 1, w: 'never' }], id: 'whine', mode: 'up', g: 0.8, src: 'winch' },                    // 1a: it rises into the funnel
  { i: 1, at: 'back', id: 'hit', g: 0.3, src: 'shoe' },                                                                       // 1b: the sneaker bounces
  { i: 2, while: [{ start: 0 }, { next: 0 }], id: 'jingle', tune: 2, src: 'machine' },                                       // 2a-2b: the attract tune
  { i: 3, while: [{ start: 0 }, { sub: 2, w: 'arcade' }], id: 'rattle', g: 0.5, src: 'claw' },                              // 3a-3b: the sky claw wobbles
  { i: 3, while: [{ sub: 2, w: 'arcade' }, { next: 0 }], id: 'rattle', small: true, g: 0.25, src: 'miniClaw', proxy: ['machine'] }, // 3c: the mini claw
  { i: 3, while: [{ sub: 2, w: 'arcade' }, { next: 0 }], id: 'jingle', tune: 2, g: 0.6, src: 'machine' },                   //     the tune, low
  { i: 4, while: [{ start: 0 }, { sub: 1, w: 'dropped' }], id: 'kids', src: 'kids' },                                        // 4a: kids shrieking
  { i: 4, at: 'missed', id: 'whoosh', g: 0.7, src: 'claw' },                                                                 //     the claw swings past them
  { i: 4, at: 'dropped', id: 'rattle', dur: 0.6, g: 0.4, src: 'claw' },                                                      // 4b: it lets go
  { i: 4, at: 'roof', id: 'clunk', g: 0.8, src: 'cow', proxy: ['school'] },                                                  //     the cow lands on the roof
  { i: 4, at: ['cow#1', 0.05], id: 'moo', dur: 0.85, g: 0.9, fit: true, src: 'cow' },                                                 // 4c: "the cow was fine" (ends before the cut)
  { i: 5, at: ['smear', 0.05], id: 'squeak', g: 0.8, src: 'coat', proxy: ['spatula', 'mom'] },                              // 5b: spatula strokes
  { i: 5, at: ['raincoats', 0.05], id: 'squeak', g: 0.9, src: 'coat', proxy: ['spatula', 'mom'] },
  { i: 5, at: 'grab', id: 'squeak', g: 1.0, src: 'coat', proxy: ['mom'] },                                                 //     (Mom's fingers on it)                                                                   // 5c: her fingers slip off
  { i: 6, at: 'heavy', id: 'creak', g: 0.6, src: 'bench', proxy: ['kyle'] },                                                 // 6b: the bench bows
  { i: 6, at: 'lift', id: 'burp', g: 1.0, src: C('kyle') },                                                                  //     and Kyle burps
  { i: 7, at: 'cereal', id: 'tink', g: 0.5, src: 'cereal', proxy: ['dan'] },                                                 // 7b: the spoon on the bowl
  { i: 8, at: 'not', id: 'creak', g: 0.5, src: 'chair', proxy: ['mia'] },                                                    // 8b: the chair tips
  { i: 8, at: { sub: 1, w: 'not', dt: 0.52 }, id: 'bodyfall', g: 0.4, fit: true, src: C('mia') },                         //     she lands (act1's landing)
  { i: 9, at: 'machine', id: 'clink', g: 0.5, src: 'slot', proxy: ['machine'] },                                             // 9b: her quarter in the slot
  { i: 9, while: [{ sub: 1, w: 'quarters' }, { line: 14, next: 0 }], id: 'jingle', tune: 9, src: 'machine' },              // 9b-14: the tune (in frame only)
  { i: 11, at: 'one', id: 'buzzer', g: 1.0, src: 'screen', proxy: ['machine'] },                                             // 11a: TRY AGAIN
  { i: 12, at: 'hood', id: 'rattle', dur: 0.6, small: true, g: 0.25, src: 'miniClaw', proxy: ['machine', 'bear'] },         // 12a: the mini claw wobbles
  { i: 12, at: 'slid', id: 'swish', g: 0.4, src: 'bear' },                                                                   // 12b: the bear slides out
  { i: 12, at: 'up', id: 'hit', g: 0.2, fit: true, src: 'bear' },                                                                       //     it lands on the pile
  { i: 13, at: 'clapped', id: 'clap', n: 3, g: 1.0, src: C('mia') },                                                         // 13a: Mia claps
  { i: 13, at: 'birthday', id: 'clap', n: 4, g: 0.9, src: C('mia') },
  { i: 15, while: [{ start: 0 }, { sub: 1, w: 'mom' }], id: 'rumble', g: 0.2, src: 'cloud' },                               // 15a: far thunder, the cloud in the window
  { i: 15, at: ['mom', 0.12], id: 'scrape', g: 1.0, src: 'tub', proxy: ['spatula'] },                                        // 15b: the empty tub
  { i: 15, at: ['mom', 0.2], id: 'squeak', g: 0.3, src: 'tub', proxy: ['spatula'] },                                         //     the last smear of butter
  { i: 15, at: ['one', 0.15], id: 'clunk', g: 0.5, src: 'tub' },                                                             // 15c: tub set down
  { i: 16, at: 'mia', id: 'tink', g: 0.35, src: 'cereal', proxy: ['mia'] },                                                  // 16a: Mia's spoon
  // ACT 2 — Claw Day
  { i: 17, at: 'zipped', id: 'zip', g: 1.0, src: 'coat', proxy: ['mia'] },                                                   // 17a: the zip
  { i: 17, at: 'squirted', id: 'squeak', g: 1.0, src: 'coat', proxy: ['mia'] },                                              // 17b: out of his hands
  { i: 17, at: ['squirted', 0.12], id: 'slide', dur: 0.8, g: 1.0, src: C('mia') },                                           //     the skid across the floor
  { i: 18, at: 'blue', id: 'swish', g: 0.4, src: C('dan') },                                                                 // 18a: the hood goes up
  { i: 19, while: ['grabs', { next: 0 }], id: 'rumble', g: 0.3, src: 'cloud' },                                              // 19c: the cloud building
  { i: 20, while: [{ start: 0 }, { sub: 1, w: 'we' }], id: 'tick', g: 0.5, src: 'clock' },                                   // 20a: the square clock
  { i: 20, at: 'noon', id: 'clunk', g: 0.45, src: 'clock' },                                                                 //     the hand jumps to 12
  { i: 20, while: ['dark', { next: 0 }], id: 'rumble', g: 0.55, src: 'cloud' },                                              // 20c: the sky goes dark
  { i: 21, at: 'clink', id: 'clink', big: true, g: 1.0, src: 'sky' },                                   // 21a: CLINK (FLASH 2)
  { i: 21, while: [{ start: 0 }, { next: 0 }], id: 'rumble', g: 0.35, src: 'cloud' },
  { i: 21, at: ['quarter', 0.1], id: 'clink', g: 0.5, src: 'slot', proxy: ['machine'] },                                     // 21b: the coin slot
  { i: 21, at: 'machine', id: 'gasp', g: 0.8, fit: true, src: 'crowd' },                                                                // 21c: the crowd
  { i: 22, while: [{ start: 0 }, { next: 0 }], id: 'whine', mode: 'fast', g: 0.9, src: 'winch' },                             // 22a: it lunges down
  { i: 22, at: { start: 0.05 }, id: 'whoosh', g: 0.7, src: 'claw' },
  { i: 23, at: 'backpack', id: 'clamp', g: 1.0, src: 'claw', proxy: ['backpack'] },                                          // 23a: prongs on the backpack
  { i: 23, while: [['backpack', 0.15], { next: 0 }], id: 'whine', mode: 'up', g: 0.8, src: 'winch' },                         //     the lift
  { i: 24, while: [{ start: 0 }, { next: 0 }], id: 'whine', mode: 'up', g: 0.7, src: 'winch' },                               // 24: up like a hamster
  { i: 24, while: [{ start: 0 }, { next: 0 }], id: 'rattle', g: 0.3, src: 'claw' },
  { i: 25, at: 'wobbled', id: 'rattle', dur: 0.8, g: 0.8, src: 'claw' },                                                     // 25a: it wobbles
  { i: 25, at: 'dropped', id: 'whoosh', g: 0.7, src: C('kyle') },                                                            //     Kyle falls
  { i: 25, at: 'splash', id: 'splash', size: 1.0, g: 1.0, src: 'fountain' },                                                 // 25b: SPLASH
  { i: 25, while: ['fountain', { next: 0 }], id: 'cheer', g: 0.7, src: 'crowd' },                                                              //     the crowd cheers
  { i: 26, at: 'clink', id: 'clink', big: true, g: 0.9, src: 'sky' },                                   // 26a: CLINK (no flash)
  { i: 26, while: ['two', { next: 0 }], id: 'whine', mode: 'fast', g: 0.9, src: 'winch' },                                    //     try two
  { i: 26, at: 'two', id: 'whoosh', g: 0.6, src: 'claw' },
  { i: 27, while: [{ start: 0 }, { sub: 1, w: 'mia' }], id: 'whine', mode: 'down', g: 0.8, src: 'winch' },                   // 27a: straight down at Mia
  { i: 28, at: 'squeezed', id: 'clamp', g: 0.9, src: 'claw', proxy: ['coat'] },                                              // 28a: the squeeze
  { i: 28, at: 'slid', id: 'squeak', g: 1.0, src: 'coat', proxy: ['claw', 'mia'] },                                          // 28b: the tips slide off
  { i: 28, at: 'butter', id: 'clunk', g: 0.6, src: 'claw' },                                                                 //     prongs shut on nothing
  { i: 29, while: [{ sub: 1, w: 'watched' }, { next: 0 }], id: 'whine', mode: 'up', g: 0.7, src: 'winch' },                  // 29b: the claw goes up
  { i: 30, at: 'clink', id: 'clink', big: true, g: 1.0, src: 'sky' },                                   // 30a: CLINK. LAST TRY
  { i: 30, at: 'last', id: 'gasp', g: 0.8, fit: true, src: 'crowd' },
  { i: 31, while: [{ start: 0 }, { next: 0 }], id: 'rumble', g: 0.5, src: 'cloud' },                                         // 31: the shadow across the square
  { i: 32, at: { start: 0.1 }, id: 'rattle', dur: 0.7, g: 0.3, src: 'claw' },                                                // 32a: the open claw above
  { i: 33, at: 'hood', id: 'clamp', g: 1.0, src: 'claw', proxy: ['hoodie'] },                                                // 33b: prongs on his hood (FLASH 6)
  // ACT 3 — up, the bears, the splash, the end
  { i: 34, at: 'feet', id: 'step', s: 'stone', g: 0.4, src: C('dan') },                                                      // 34a: the toe scrape
  { i: 35, while: [{ start: 0 }, { sub: 1, w: 'mom' }], id: 'whine', mode: 'up', g: 0.8, src: 'winch' },                     // 35a: straight up
  { i: 35, at: 'screaming', id: 'scream', g: 0.3, fit: true, src: C('mom') },                                                           // 35b: Mom, far
  { i: 35, at: 'mom', id: 'gasp', g: 0.6, src: 'crowd' },
  { i: 36, at: 'hugged', id: 'rattle', dur: 0.7, g: 0.4, src: 'claw' },                                                      // 36b: he hugs the claw
  { i: 37, at: 'wobbled', id: 'rattle', dur: 1.0, g: 0.8, src: 'claw' },                                                     // 37a: it tries to shake him off
  { i: 37, while: ['so', { next: 0 }], id: 'whine', mode: 'up', g: 0.7, src: 'winch' },                                       // 37b: up he goes
  { i: 38, while: [{ start: 0 }, { next: 0 }], id: 'whine', mode: 'up', g: 0.6, src: 'winch' },                              // 38: past the rooftops
  { i: 38, while: ['dark', { next: 0 }], id: 'rumble', g: 0.6, src: 'cloud' },                                               //     the cloud getting closer
  { i: 40, at: { start: 0.03 }, id: 'swish', g: 0.3, src: 'bear' },                                                          // 40a: the bear slips out (callback)
  { i: 40, at: ['like', 0.2], id: 'rattle', dur: 0.5, g: 0.2, src: 'claw' },                                                 // 40b
  { i: 41, at: 'go', id: 'rattle', dur: 0.6, g: 0.3, src: 'claw' },                                                          // 41a: he lets go
  { i: 41, at: 'threw', id: 'whoosh', g: 0.25, src: C('dan') },                                                              // 41b: arms up
  { i: 42, at: 'slid', id: 'swish', g: 0.7, src: 'hoodie', proxy: ['dan'] },                                                 // 42a: the hoodie flips up
  { i: 42, at: 'out', id: 'whoosh', g: 0.6, src: C('dan', 'a3tee') },                                                                //     he drops out of frame
  { i: 43, at: 'splash', id: 'splash', size: 1.0, g: 1.0, src: 'fountain' },                                                 // 43a: SPLASH (FLASH 8)
  { i: 43, while: [['splash', 0.45], { next: 0 }], id: 'cheer', g: 0.5, src: 'crowd' },                            //     the crowd, as he comes up
  { i: 43, while: [['in', 0.1], { next: 0 }], id: 'drip', g: 0.7, src: 'fountain', proxy: ['dan', 'a3tee'] },                                           // 43b: dripping, next to Kyle
  { i: 44, while: [{ start: 0 }, { next: 0 }], id: 'whine', mode: 'up', g: 0.6, src: 'winch' },                               // 44: up into the clouds
  { i: 44, while: [{ start: 0 }, { next: 0 }], id: 'rumble', g: 0.4, src: 'cloud' },
  { i: 45, while: ['no', { next: 0 }], id: 'cheer', g: 0.9, src: 'crowd' },                                                                    // 45a: no kid -> the cheer
  { i: 46, while: [{ start: 0.1 }, { next: 0 }], id: 'drip', g: 0.5, src: 'fountain' },                                                       // 46: the washed square
  { i: 47, while: [{ start: 0.1 }, { next: 0 }], id: 'drip', g: 0.5, src: 'fountain' },
  { i: 48, at: ['fountain', 0.3], id: 'splash_s', g: 1.0, src: C('mia') },                                                          // 48a: Mia climbs in
  { i: 49, at: 'grabs', id: 'splash_s', g: 0.6, src: C('mom') },                                                             // 49b: Mom wades in
  { i: 49, while: ['nothing', { next: 0 }], id: 'cheer', g: 0.3, src: 'crowd' },
  { i: 51, while: [{ start: 0 }, { end: 0.6 }], id: 'whine', mode: 'up', g: 0.25, src: 'winch' },                             // 51: inside the cloud, a slow creak
  { i: 51, at: 'year', id: 'rattle', dur: 0.9, g: 0.15, src: 'claw' },
];
const ACT_CUES = 'ignore';
// the 8 white flashes (docs/shotlist.md 0.3): sting on the word (snapped to the act's crash when one is within 0.35 s)
const STINGS = [[1, 'never'], [21, 'clink'], [27, 'mia'], [30, 'last'], [31, 'me'], [33, 'hood'], [39, 'arms'], [43, 'splash']];
// the attract tune's clock: the machine plays all the time; we hear it only while it is in frame, at the point it has reached
const TUNE0 = { 2: H => H.shotStart(2), 9: H => H.shotStart(9) };
// lines where the crowd holds its breath (no murmur bed): CLINK -> the claw comes down, and the last try
const HUSH = H => [[H.W(21, 'clink') - 0.1, H.W(21, 'machine')], [H.shotStart(26), H.shotStart(28)], [H.shotStart(30), H.shotStart(32)], [H.shotStart(33), H.shotStart(35)]];

// ---------------------------------------------------------------------------------------------------------------------
let S = null; // state built on the first dry() frame
const DT = 1 / 60;
function anchor(H, i, a) {
  if (a === undefined || a === null) return H.L(i).start;
  if (typeof a === 'number') return H.at(i, a);
  if (typeof a === 'string') return wordT(H, i, a);
  if (Array.isArray(a)) return anchor(H, i, a[0]) + a[1];
  const j = a.line ?? i;
  if (a.sub !== undefined) {
    const L = H.E.SUBS[j]; let t;
    if (L && L[a.sub]) t = H.sub(j, a.sub); else t = a.w ? wordT(H, j, a.w) - 0.04 : H.L(j).start;
    return t + (a.dt || 0);
  }
  if (a.next !== undefined) return (j + 1 < H.TIMING.timing.length ? H.shotStart(j + 1) : H.TOTAL) + a.next;
  if (a.start !== undefined) return H.shotStart(j) + a.start;
  if (a.end !== undefined) return H.L(j).end + a.end;
  return H.L(i).start;
}
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
function wordT(H, i, w) { // H.W, but a word the voice does not have is reported (it would silently fall to mid-line)
  const key = norm(w.split('#')[0]);
  if (!(H.L(i).words || []).some(o => norm(o.w) === key)) { S.missingWords.push(`${i}:${w}`); }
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
// sample points of a mesh (world space): its bounding-box centre and a grid on the box (2 x 2 x 2 for props, 6 x 2 x 6 for big
// things like the cloud lid, so a cloud that only shows its edge still counts), pulled 10 % in; the local grid is cached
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
  S.ray.set(cp, dir.normalize()); S.ray.far = d - 0.25; S.ray.camera = H.camera;
  if (!S.occ) { S.occ = []; E.world.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isReflector) S.occ.push(o); }); } // no skinned raycasts (slow; bodies never hide a source)
  for (const h of S.ray.intersectObjects(S.occ, false)) {
    const o = h.object, mt = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!o.isMesh || own.has(o) || !shown(o) || o.isReflector || o.userData.reflOnly || (mt && (mt.visible === false || mt.transparent))) continue;
    if (/Glass|Stream|Curtain|Mist|Water|Spray/i.test(o.name)) continue; // machine glass, the fountain's falling water, mist: seen through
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
  return ptsSeen(E, H, [0.9, 1.6, 2.0, 2.15].map(y => p.clone().setY(p.y + y * s)), maxD, occ, own);
}
const CROWD_ID = /^c\d+$/;
function crowdSeen(E, H, n, maxD) { let k = 0; for (const ch of E.allChars) if (CROWD_ID.test(ch.id) && chSeen(E, H, ch.id, maxD) && ++k >= n) return true; return false; }
function resolve(E, spec) { // what of this source exists in the world: its meshes (asset copies, handles, nodes), points, characters
  const r = { meshes: new Set(), pts: [], ch: (spec.ch || []).filter(id => E.CH[id]), crowd: spec.crowd || 0, maxD: spec.maxD || 45 };
  const addObj = o => { let k = 0; o.traverse(n => { if (n.isMesh) { r.meshes.add(n); k++; } }); if (!k) r.pts.push(o); };
  for (const a of spec.a || []) for (const m of S.assets[a] || []) r.meshes.add(m);
  for (const k of spec.set || []) { const v = setHandle(E, k); if (v && v.isObject3D) addObj(v); else if (v && v.isVector3) r.pts.push(v); }
  for (const k of spec.node || []) for (const n of S.nodes[k] || []) addObj(n);
  r.exists = !!(r.meshes.size || r.pts.length || r.ch.length || (r.crowd && E.allChars.some(c => CROWD_ID.test(c.id))));
  return r;
}
function srcSeen(E, H, r, occ) { // memoised per dry-run frame (several cues share a source)
  const k = occ ? '_mo' : '_m';
  if (r[k] && r[k].n === H.n) return r[k].v;
  const v = srcSeen_(E, H, r, occ); r[k] = { n: H.n, v }; return v;
}
function srcSeen_(E, H, r, occ) {
  for (const m of r.meshes) if (shown(m) && meshNear(E, H, m, r.maxD) && ptsSeen(E, H, meshPoints(E, m), r.maxD, occ, r.meshes)) return true;
  for (const p of r.pts) { if (p.isObject3D && !shown(p)) continue; const v = p.isObject3D ? p.getWorldPosition(new E.THREE.Vector3()) : p; if (ptsSeen(E, H, [v], r.maxD, occ, r.meshes)) return true; }
  for (const id of r.ch) if (chSeen(E, H, id, Math.min(40, r.maxD), occ)) return true;
  if (r.crowd && crowdSeen(E, H, r.crowd, r.maxD)) return true;
  return false;
}
function setup(E, H) {
  const names = new Set(); for (const s of Object.values(SRC)) for (const n of s.node || []) names.add(n);
  S = { assets: indexAssets(E), nodes: indexNodes(E, names), all: E.Q && E.Q.get && E.Q.get('snd') === 'all', ray: new E.THREE.Raycaster(),
        cues: [], report: [], pushed: [], missingWords: [], beds: { jingle: [], trickle: [], wind: [] }, hush: [] };
  // every H.push before beats() starts comes from an act's events(H) (the engine's own beds do not use H.push): held back
  const orig = H.push; S.actCues = [];
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats && ACT_CUES !== 'keep') { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    S.pushed.push({ t, id }); return orig(t, id, o);
  };
  const R = {}; for (const [k, s] of Object.entries(SRC)) R[k] = resolve(E, s);
  for (const c of OBJ) {
    // the source, OR-ed with its proxies (the coat's squeak counts with Mia in frame, the coin's clink with the machine)
    const src = typeof c.src === 'string' ? R[c.src] : resolve(E, c.src);
    const ps = (c.proxy || []).map(p => R[p] || resolve(E, { ch: [p] })).filter(r => r.exists), all = [src, ...ps].filter(r => r.exists);
    const use = all.length ? { meshes: new Set(all.flatMap(r => [...r.meshes])), pts: all.flatMap(r => r.pts), ch: [...new Set(all.flatMap(r => r.ch))],
      crowd: Math.max(0, ...all.map(r => r.crowd || 0)), maxD: Math.max(...all.map(r => r.maxD)), exists: true } : src;
    const via = src.exists ? (ps.length ? 'source|proxy' : 'source') : (ps.length ? 'proxy' : 'source');
    const w = c.while ? [anchor(H, c.i, c.while[0]), anchor(H, c.i, c.while[1])] : null;
    const t = w ? w[0] : anchor(H, c.i, c.at);
    S.cues.push({ c, use: use.exists ? use : null, via, t, w, seen: false, runs: [], run: null, src: typeof c.src === 'string' ? c.src : (c.src.ch || []).join('|') });
  }
  S.R = R; S.hush = HUSH(H); S.tune0 = Object.fromEntries(Object.entries(TUNE0).map(([k, f]) => [k, f(H)]));
}
function runAdd(list, v, t) { const r = list[list.length - 1]; if (r && r.v === v && Math.abs(r.e - t) < DT * 1.5) r.e = t + DT; else list.push({ v, s: t, e: t + DT }); }
export function dry(E, H) {
  const T0 = performance.now();
  try { dry_(E, H); } finally { if (S) S.ms = (S.ms || 0) + performance.now() - T0; }
}
function dry_(E, H) {
  if (!S) setup(E, H);
  const t = H.t;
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
  // object beds, checked every frame: the fountain (in frame, near, outdoors), the wind high over the town (35-44)
  const cp = H.camera.position, out = !H.indoor && E.curLookName !== 'cloud_in';
  const fp = E.SET && E.SET.MAP && E.SET.MAP.fountain;
  if (out && fp && cp.distanceTo(fp) < 26 && (S.all ? H.i >= 19 : srcSeen(E, H, S.R.fountain, false))) runAdd(S.beds.trickle, 'f', t);
  if (out && H.i >= 35 && H.i <= 44 && cp.y > 6) runAdd(S.beds.wind, 'w', t);
}
export function ambience(E, H, st) {
  const lk = E.curLookName, cp = H.camera.position, F = E.FRAMES || {};
  const near = (k, r) => F[k] && cp.distanceTo(F[k]) < r;
  if (lk === 'cloud_in') st.amb = 'cloud';
  else if (lk === 'arcade' || near('ARC', 25)) st.amb = 'arcade';
  else if (H.indoor || near('KIT', 25)) st.amb = 'kitchen';                 // no clock tick in the kitchen bed (boat2 rule)
  else if (lk === 'claw' || lk === 'dusk' || lk === 'fog') st.amb = 'claw'; // under the cloud: wind, the town gone quiet
  else if (lk === 'morning') st.amb = 'day';
  st.lake = false;                                                          // a fountain, not a lake: its own 'trickle' bed
  if (S && S.hush.some(([a, b]) => H.t >= a && H.t < b)) st.crowd = '';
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
  const opts = c => { const o = {}; for (const k of ['g', 'dur', 'size', 'mode', 'big', 'small', 'n', 's']) if (c[k] !== undefined) o[k] = c[k]; return o; };

  // ---- non-diegetic: the hook boom, the stings (white flashes) on their words, a zoom rush before every crash zoom ----
  put(0.02, 'boom', { g: 0.5 });
  for (const [i, w] of STINGS) { const tw = wordT(H, i, w), tc = crashNear(tw); put(tc ?? tw, 'sting'); }
  for (const tc of crashes) put(tc - 0.12, 'zoom');
  const drone = (a, b) => put(a, 'drone', { dur: +(b - a).toFixed(3) });
  drone(H.W(0, 'giant') - 0.04, H.L(1).end + 0.3);                        // the hook: the claw comes down -> never come back
  drone(H.shotStart(31), H.L(38).end + 0.4);                              // the shadow stops on me -> up past the rooftops
  put(H.W(45, 'blue') - 0.5, 'swell', { g: 0.8 });                        // the sky turned blue again
  put(H.W(50, 'comes') - 0.6, 'swell', { g: 0.6 });                       // the music lifts into the last line

  // ---- object sounds, gated on their source being in frame ----
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = opts(c);
    if (q.w) {
      if (q.run) { q.runs.push(q.run); q.run = null; }
      const runs = q.runs.filter(r => r.e - r.s >= 0.2);
      for (const r of runs) {
        const dur = +(r.e - r.s + 0.1).toFixed(3);
        if (c.id === 'jingle') put(r.s, 'jingle', { ...base, dur, off: +(r.s - S.tune0[c.tune]).toFixed(3) }, 0.05);
        else if (c.every) for (let s = r.s + 0.08; s < r.e - 0.3; s += c.every) put(s, c.id, base);
        else put(r.s, c.id, { ...base, dur, cut: dur });  // cut: the sound stops (0.12 s fade) when its source leaves the frame
      }
      S.report.push({ line: c.i, id: c.id, src: q.src, via: q.via, while: q.w.map(x => +x.toFixed(2)), runs: runs.map(r => [+r.s.toFixed(2), +r.e.toFixed(2)]), status: runs.length ? 'pushed' : q.use ? 'not in frame' : 'no source' });
      if (!runs.length) skipped++;
      continue;
    }
    if (q.seen) put(q.t, c.id, c.fit ? { ...base, cut: +(cutAfter(q.t) - q.t + 0.1).toFixed(3) } : base); else skipped++;
    S.report.push({ line: c.i, id: c.id, src: q.src, via: q.via, t: +q.t.toFixed(2), status: q.seen ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
  }

  // ---- object beds ----
  for (const r of S.beds.trickle) if (r.e - r.s > 0.2) H.push(r.s, 'trickle', { dur: +(r.e - r.s).toFixed(3) });
  for (const r of S.beds.wind) if (r.e - r.s > 0.2) H.push(r.s, 'wind', { dur: +(r.e - r.s).toFixed(3) });

  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound, gated on the screen): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND_REPORT = S.report; window.SND_MISSING_WORDS = S.missingWords; window.SND_MS = Math.round(S.ms || 0); // dry-run time spent here
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + S.missingWords.join(' '));
  if (skipped) console.warn(`cues.js: ${skipped} of ${S.cues.length} object cues not placed (source not in frame or not in the world yet): ` +
    S.report.filter(r => !String(r.status).startsWith('pushed')).map(r => `${r.line}:${r.id}(${r.status === 'no source' ? 'no ' + r.src : 'off-screen'})`).join(' '));
}
