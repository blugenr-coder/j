// Video #5 "Dad's New Boat": the story-level sound layer (REFERENCE_V2 §7), read by src/audio.py through build/events.json.
// Two exports, both called by buildEvents() in web/scene.js and by src/bt_events.js (the same list, without a browser):
//   refine(ev, E)  rewrites the acts' own one-shots into this story's sounds. The acts placed them with the ids the old library
//                  had (a 'creak' that is really the tarp ripping, a 'scratch' that is the knife on the rope, a 'boom' that is the
//                  jaws...). The id is chosen by the line the cue falls in, so the acts' timing is kept and only the sound changes.
//                  The acts' coarse 'amb' beds are dropped: the beds below follow every cut.
//   events(E)      what spans shots: the music arc, the bed of the place in frame (cut to the shot), the crowd on the dock, the
//                  monster's rumble, the wind and the tarp, the rope (no oar is in any shot, so no oar strokes), the
//                  boat's creaks and wash, and the one-shots the acts did not place.
// Every one-shot has its source in frame in that sub-shot (checked on a 4 fps contact render of the cut, scratch snd/sheet_*.jpg).
// Cut times are the engine's: a word cut is at word.s - 0.04, a line cut at line.start - 0.05 (window.SUBS + shotStart).
//
// Music arc ({ id: 'mus', st }, src/audio.py STATES; the bed sits 8 dB under the voice):
//   bed -> bass (the shape under the boats) -> bed -> tense (the mayor lifts the bowl) -> tense2 ("Daniel") -> still ("I'm
//   sorry") -> rise (the fishermen swing him: up 4 dB over the swing to "three") -> under (the splash: muffled) -> surface ->
//   tense (the wind, the tarp) -> drop (out on "it said", through the 0.7 s pause) -> dark (DANIEL, one low boom, the deal)
//   -> run (something huge, the escape; muffled for the underwater shot) -> home (out past the rocks) -> out (to the seam).
const W = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');

export function refine(ev, E) {
  const T = E.TIMING.timing;
  const line = t => { let i = 0; for (let k = 0; k < T.length; k++) if (t >= T[k].start - 0.3) i = k; return i; };
  // `${id}@${line}` -> a new id (string) or a patch ({ id, ... }); null drops the cue
  const MAP = {
    'splash@0': { id: 'splash', size: 0.8, tmin: 3.04 },      // the ring opens in shot 4 (cut 3.02)
    'creak@1': { id: 'boat_creak', dur: 0.9 },                // the rowboat rocks as the shape passes
    'clunk@5': { id: 'clunk', g: 0.6 },                       // the bow on the rocks (+ the hull crack, events())
    'splash@5': { id: 'splash', size: 0.9 },
    'curtain_swish@7': 'blanket',                             // Mia under the blanket
    'clunk@11': 'plate',                                      // the stack slid onto the table
    'step@14': { s: 'stone' },                                // the quay is cobbles
    'scratch@14': 'brush',                                    // Dad's brush on the hull
    'curtain_swish@14': { id: 'tarp_flap', dur: 0.8, g: 0.35 }, // the lifted flap stirs
    'curtain_swish@15': 'tarp_whump',                         // he yanks it down
    'lift@23': 'grab',                                        // hands on arms and legs
    'whoosh@23': 'swish', 'whoosh@24': 'swish', 'whoosh@25': { id: 'swish', big: true },
    'splash@25': { id: 'splash', size: 1.5 },                 // he hits the water
    'splash@26': { id: 'splash', size: 0.6 },                 // he comes up
    'curtain_swish@27': n => n === 0 ? { id: 'gust_hit' } : { id: 'tarp_flap', dur: 0.7 },
    'creak@27': 'tarp_rip',                                   // the wind rips the tarp off
    'cheer@29': null,                                         // the polite applause is events()' (it spans 72.5-76.8)
    'clunk@31': 'bowl_set', 'hit@32': 'pat',                  // the bowl on the crate / Dad pats the hull
    'clunk@34': 'bowl_slide',                                 // the mayor pushes the bowl, it tips, papers spill
    'rumble@35': null,                                        // the monster's rumble is one shaped bed in events()
    'murmur@36': 'gasp',                                      // the dock crowd sees the shadow
    'swell@37': { id: 'bubbles', dur: 1.3 },                  // the water boils round Daniel
    'whoosh@38': 'rope_whip', 'splash@38': 'rope_slap',
    'bodyfall@39': { id: 'deck_thud', g: 0.3 },
    'whoosh@40': 'rope_whip', 'shove@40': 'rope_grab',
    'creak@42': { id: 'rope_creak', dur: 1.5 },               // the rope takes his weight on the rail
    'swell@43': 'surge', 'splash@43': 'jaws_rise',            // the water bulges, the mouth bursts up
    'boom@44': 'jaws_snap', 'bodyfall@44': 'deck_thud',
    'scratch@45': { id: 'knife_saw', dur: 0.95 },             // the knife on the mooring line
    'clunk@45': 'rope_snap',                                  // the line parts
    'creak@46': 'sail_whump',                                 // the sail fills
    'clunk@57': 'key_drop',                                   // the key on the planks
    'whoosh@58': 'whip',                                      // the loop whip
  };
  const seen = {}, out = [];
  for (const e of ev) {
    if (e.id === 'amb') continue;
    const li = line(e.t), k = `${e.id}@${li}`, n = seen[k] = (seen[k] === undefined ? 0 : seen[k] + 1);
    let m = MAP[k];
    if (typeof m === 'function') m = m(n);
    if (m === null) continue;
    if (m === undefined) { out.push(e); continue; }
    const p = typeof m === 'string' ? { id: m } : m, r = { ...e, ...p };
    if (p.tmin !== undefined) { r.t = Math.max(e.t, p.tmin); delete r.tmin; }
    out.push(r);
  }
  return out;
}

export function events(E) {
  const T = E.TIMING.timing, END = E.TIMING.total + 1.6;
  const at = (i, w, n = 0) => { const L = (T[i].words || []).filter(o => W(o.w) === W(w)); if (!L[n]) throw new Error(`sound.js: "${w}" not in line ${i}`); return L[n].s; };
  const L = i => (i === 0 ? 0 : T[i].start - 0.05);              // a line cut
  const C = (i, w, n = 0) => at(i, w, n) - 0.04;                  // a word cut
  const ev = [];
  const mus = (t, st, x = {}) => ev.push({ t: Math.max(0, t), id: 'mus', st, ...x });
  const bed = (kind, a, b, g = 1) => ev.push({ t: a, id: 'amb', kind, dur: b - a, g, story: true });
  const one = (t, id, x = {}) => ev.push({ t, id, ...x });
  const span = (a, b, id, x = {}) => ev.push({ t: a, id, dur: b - a, ...x });

  // ---- music arc
  mus(0, 'bed');
  mus(L(1) - 0.02, 'bass');                        // shot 5: the shape bigger than the boats
  mus(C(2, 'it'), 'bed');                          // shot 9: the dolly onto his face, the low layer goes
  mus(C(17, 'mayor') + 0.05, 'tense');             // the mayor on the crate lifts the bowl
  mus(C(19, 'daniel'), 'tense2');                  // "Daniel": the crowd turns
  mus(L(22), 'still');                             // "I'm sorry"
  mus(L(23), 'rise', { ramp: at(24, 'three') - L(23) }); // the fishermen grab him ... up over the swing to "three"
  mus(C(25, 'hit'), 'under');                      // the splash: the music goes under with him
  mus(L(26), 'surface');                           // he comes up, coughing
  mus(L(27), 'tense');                             // the wind, the tarp
  mus(C(28, 'it'), 'drop');                        // "it said..." the music drops out through the 0.7 s pause
  mus(C(28, 'daniel'), 'dark');                    // DANIEL: one low boom, then the dark bed under the deal
  mus(L(35), 'run');                               // "Then something huge moved under my feet."
  mus(C(35, 'moved'), 'run_under');                // the underwater shot: muffled
  mus(L(36), 'run');
  mus(L(52), 'home');                              // out past the rocks
  mus(L(55), 'out');                               // "Now it's just me and Mia." -> silence at the seam

  // ---- the bed of the place in frame, cut with the picture
  const B = [
    ['harbor', 0, L(3)], ['room_night', L(3), L(4)], ['harbor', L(4), L(5)],
    ['storm', L(5), L(6)], ['room_night', L(6), L(7)], ['night', L(7), C(7, 'my')], ['room_night', C(7, 'my'), L(11)],
    ['room_day', L(11), L(14)], ['harbor', L(14), C(14, 'painting')], ['shed', C(14, 'painting'), L(16)],
    ['harbor', L(16), C(25, 'hit')], ['water', C(25, 'hit'), L(27)], ['harbor', L(27), C(27, 'new')], ['water', C(27, 'new'), L(28)],
    ['harbor', L(28), C(28, 'it')], ['water', C(28, 'it'), C(28, 'daniel'), 0.45], ['harbor', C(28, 'daniel'), L(30)],
    ['water', L(30), C(30, 'and')], ['harbor', C(30, 'and'), L(35)],
    ['water_eve', L(35), C(35, 'moved')], ['under', C(35, 'moved'), L(36)], ['evening', L(36), L(52)],
    ['sea', L(52), L(57)], ['evening', L(57), C(57, 'dad')], ['room_empty', C(57, 'dad'), L(58)], ['sea', L(58), END],
  ];
  for (const [k, a, b, g] of B) bed(k, a, b, g);

  // ---- the town on the dock (crowd in frame): walking up, hushed under the bowl, the gasp, the swing, the applause
  span(L(2), L(3), 'crowd', { g: 0.5 });                                   // the crowd steps back from him (act murmur on top)
  span(L(16), C(17, 'bowl'), 'crowd', { g: 0.9 }); span(L(16), L(17), 'shuffle', { g: 0.9 }); // the whole town comes down the dock
  span(C(17, 'bowl'), C(19, 'daniel') + 0.2, 'crowd', { g: 0.35 });          // hushed under the bowl
  one(C(19, 'daniel') + 0.12, 'gasp', { g: 1.0 });                          // "Daniel": they turn to him
  span(C(19, 'daniel') + 0.5, L(21), 'crowd', { g: 0.8 });
  span(L(21), L(23), 'crowd', { g: 0.45 });
  span(L(23), C(25, 'my') + 0.1, 'crowd', { g: 0.6, rise: 1.8 });            // louder over the swing
  span(L(27), C(27, 'new'), 'crowd', { g: 0.55 }); one(C(27, 'tarp') + 0.12, 'gasp', { g: 0.45 }); // the tarp goes, an "oh"
  span(L(28), C(28, 'it'), 'crowd', { g: 0.3 });
  span(at(29, 'deal') - 0.1, at(31, 'the') - 0.1, 'applause', { g: 0.8 });   // polite applause for the deal (crowd in frame)
  span(C(30, 'and'), L(35), 'crowd', { g: 0.3 });
  span(L(36), L(37), 'crowd', { g: 0.55 });
  span(L(39), C(39, 'mia'), 'crowd', { g: 0.6 });                            // everyone watching him
  span(L(46), L(47), 'crowd', { g: 0.6 });
  span(L(47), L(49), 'crowd', { g: 0.5 }); span(L(50), C(50, 'boat'), 'crowd', { g: 0.45 }); span(L(51), L(52), 'crowd', { g: 0.4 });

  // ---- the monster: a drone under the shape (shots 5-6), the whoomp of its back, the shadow under him (line 30),
  //      then one shaped rumble from "something huge" to the snap (k: [abs t, level])
  span(L(1) - 0.02, C(1, 'boats') + 0.1, 'monster', { k: [[L(1), 0.35], [C(1, 'monster'), 0.75], [C(1, 'boats'), 0.3]] });
  one(C(1, 'monster') + 0.04, 'whoomp', { g: 0.8 });
  span(L(30), C(30, 'and') + 0.15, 'monster', { k: [[L(30), 0.25], [C(30, 'and') - 0.3, 0.45], [C(30, 'and') + 0.15, 0.2]] });
  const m0 = L(35), m1 = L(45);
  span(m0, m1, 'monster', { k: [[m0, 0.25], [C(35, 'moved'), 0.75], [L(36), 0.85], [C(36, 'dock'), 0.8], [L(37), 0.95], [L(38), 0.55],
    [L(38) + 1.5, 0.35], [L(43) - 0.2, 0.4], [C(43, 'came'), 1.0], [C(44, 'snapped') + 0.3, 1.0], [C(44, 'right'), 0.45], [m1, 0.15]],
    under: [C(35, 'moved'), L(36)] });

  // ---- the water: Daniel treading water, coughing, then paddling while the shadow comes up; the climb churn
  for (const d of [0.1, 0.55, 0.95]) one(L(26) + d, 'splash', { size: 0.3, g: 0.5 });
  for (const d of [0.25, 0.75]) one(L(35) + d, 'splash', { size: 0.25, g: 0.45 });
  for (const d of [0.2, 0.6, 1.0]) one(L(37) + d, 'splash', { size: 0.3, g: 0.5 });
  span(C(42, 'as'), L(43), 'churn', { g: 0.6 });

  // ---- the air: thrown over the edge (the rush), the glasses flying off
  span(L(25), C(25, 'hit'), 'rush', { g: 0.7 });
  one(at(25, 'off') - 0.05, 'glint', { g: 0.6 });

  // ---- the old boat on the rocks (line 5): the hull cracks
  one(at(5, 'hit') + 0.01, 'crack', { g: 0.9 });

  // ---- the kitchen in the morning: the pan at the stove
  span(C(11, 'mom'), C(11, 'pancakes'), 'sizzle', { g: 0.5 });

  // ---- the bowl of names: lifted (glass and paper)
  one(at(17, 'held') + 0.1, 'bowl', { g: 0.7 });

  // ---- the wind rips the tarp (line 27): the gust in the bunting and the cloth, the flapping tail
  span(L(27), C(27, 'new'), 'gust', { g: 0.9 });

  // ---- the deal: the key into Dad's hand
  one(at(30, 'gives') + 0.05, 'jingle', { g: 0.7 });

  // ---- the boats: creaks and lapping where a hull is in frame
  for (const t of [C(4, 'my') + 0.2, L(28) + 0.15, L(45) + 0.3, C(45, 'fishing') + 0.1, L(52) + 0.3, L(53) + 0.4, L(55) + 0.2, L(58) + 0.6, L(58) + 2.4])
    one(t, 'boat_creak', { dur: 1.1, g: 0.5 });
  span(C(46, 'and'), L(47), 'wash', { g: 0.9 });                               // the boat pulls away
  span(L(49), L(50), 'wash', { g: 0.6 }); span(C(50, 'boat'), L(51), 'wash', { g: 0.7 });

  // ---- Dad running down the dock (line 48): his boots on the planks
  for (let t = C(48, 'ran') - 0.2, k = 0; t < C(48, 'yelling'); t += 0.19, k++) one(t, 'boots', { g: k % 2 ? 0.45 : 0.55 });
  return ev;
}
