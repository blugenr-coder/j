// Video #4 "The Golden Ticket": the story-level sound layer (REFERENCE_V2 §7), read by src/audio.py through build/events.json.
// The acts' own events(E, C) place the one-shots of their shots; this module adds what spans shots:
//   - the music arc: { id: 'mus', t, st } states, each held until the next one (src/audio.py ramps between them):
//       'bed'   the user's track at bed level (setup)
//       'bass'  + the heavy bass layer (enters at the pick, "This one is perfect")
//       'drop'  bass out, the track darker and lower (the sign / the twist)
//       'still' near silence ("They can't.")
//       'run'   the track back up with the bass (the escape)
//       'home'  the track warm, no bass (alive, home, the letters)
//       'out'   the last line: down toward silence at the loop seam
//   - ambience beds per place ('amb', kind, dur), the alarm siren, the truck engine bed, the heartbeat, the stethoscope,
//     running feet, the garbage squish, the glass smash and the extra pen strokes.
// Every cue has its source on screen in that sub-shot (see the act files' shot comments for what is in frame).
export function events(E) {
  const T = E.TIMING.timing;
  const at = (i, w, n = 0) => { const W = T[i].words.filter(o => o.w.toLowerCase().replace(/[^a-z']/g, '') === w); return W[n] ? W[n].s : T[i].start; };
  const st = i => T[i].start, en = i => (T[i + 1] ? T[i + 1].start : T[i].end + 1.5);
  const ev = [];
  const amb = (kind, a, b, g = 1) => ev.push({ t: a, id: 'amb', kind, dur: b - a, g });
  const run = (a, b, s = 'stone', g = 0.8, gap = 0.16) => { for (let t = a, k = 0; t < b; t += gap * (0.92 + 0.16 * ((k * 7) % 5) / 4), k++) ev.push({ t, id: 'step', s, run: true, g: g * (k % 2 ? 0.85 : 1) }); };

  // ---- music arc
  ev.push({ t: 0, id: 'mus', st: 'bed' });
  ev.push({ t: st(12) - 0.05, id: 'mus', st: 'bass' });           // the pick: "This one is perfect"
  ev.push({ t: st(38) - 0.05, id: 'mus', st: 'drop' });           // the sign: NEW HEART: TOMORROW / FROM: MIA
  ev.push({ t: st(43) - 0.08, id: 'mus', st: 'still' });          // "They can't."
  ev.push({ t: at(44, 'smashed') + 0.12, id: 'mus', st: 'run' }); // the window breaks: the escape
  ev.push({ t: st(52) - 0.05, id: 'mus', st: 'home' });           // "And alive."
  ev.push({ t: st(57) - 0.05, id: 'mus', st: 'out' });            // the callback, then the loop

  // ---- ambience beds (the place in frame)
  amb('day', 0, st(7)); amb('room_day', st(7), st(8)); amb('day', st(8), st(19));
  amb('room_night', st(19), st(23));
  amb('day', st(23), st(29)); amb('rich', st(29), st(32));
  amb('hosp', st(32), st(42)); amb('night', st(42), st(43)); amb('hosp', st(43), st(44) + 0.2);
  amb('night', st(48), st(51)); amb('dawn', st(51), st(54)); amb('room_day', st(54), st(55)); amb('day', st(55), en(58));

  // ---- the line of kids at the gate talking (line 8: every kid lined up)
  ev.push({ t: st(8) - 0.05, id: 'murmur', kind: 'kids', dur: en(8) - st(8) + 0.3, g: 0.8 });

  // ---- the stethoscope: on the boy (9), on Mia (11, with her heart through it), the callback (41); her heart as light (40)
  ev.push({ t: at(9, 'listened') + 0.25, id: 'steth', g: 0.8 });
  ev.push({ t: st(11) + 0.55, id: 'steth', g: 0.9 });
  ev.push({ t: st(11) + 0.75, id: 'heartbeat', dur: at(11, 'really') + 0.5 - st(11) - 0.75, g: 0.7 });
  ev.push({ t: st(40) + 0.05, id: 'heartbeat', dur: en(40) - st(40) - 0.1, g: 0.8 });
  ev.push({ t: at(41, 'listened') + 0.05, id: 'steth', g: 0.8 });

  // ---- running feet: Daniel's sprint to the car (26), the run out of the back door and alongside the truck (48), into the hopper (49)
  run(at(26, 'slid') - 0.74, at(26, 'slid') - 0.12, 'stone', 0.7, 0.155);
  run(st(48) + 0.12, en(48) - 0.05, 'stone', 0.8, 0.17);
  run(st(48) + 0.2, en(48) - 0.05, 'stone', 0.55, 0.18);          // Mia, out of step
  run(st(49) + 0.02, at(49, 'jumped') + 0.05, 'stone', 0.7, 0.16);

  // ---- the window: the glass smash on the hit, the alarm siren from the beacon (45-47), heard from outside as they run (48)
  ev.push({ t: at(44, 'smashed') + 0.14, id: 'glass', g: 1.0 });
  ev.push({ t: at(45, 'alarms') - 0.05, id: 'siren', dur: en(47) - at(45, 'alarms') + 0.05, g: 1.0 });
  ev.push({ t: en(47), id: 'siren', muffled: true, dur: at(48, 'the') - en(47) + 0.4, g: 1.0 });

  // ---- the trash truck engine while it is in frame (48-50); the act cues add the revs and the dump
  ev.push({ t: at(48, 'trash') - 0.3, id: 'truck', dur: en(50) - at(48, 'trash') + 0.3, g: 1.0 });

  // ---- garbage: inside the hopper (49), the peels on the dump pile (51), the hug on the pile (52)
  ev.push({ t: at(49, 'garbage') + 0.05, id: 'squish', g: 0.8 });
  ev.push({ t: at(49, 'held') + 0.05, id: 'squish', g: 0.6 });
  ev.push({ t: at(51, 'covered') + 0.05, id: 'squish', g: 0.9 });
  ev.push({ t: at(51, 'peels') + 0.05, id: 'squish', g: 0.6 });
  ev.push({ t: st(52) + 0.2, id: 'squish', g: 0.5 });

  // ---- Mia writing fast at the kitchen table (54)
  ev.push({ t: at(54, 'writes') + 0.45, id: 'scratch', g: 0.7 }, { t: at(54, 'every') + 0.05, id: 'scratch', g: 0.6 });
  return ev;
}
