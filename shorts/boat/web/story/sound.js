// Video #5 "Dad's New Boat": the story-level sound layer (REFERENCE_V2 §7), read by src/audio.py through build/events.json.
// SCAFFOLD: only the music arc is placed here (src/audio.py STATES: bed bass drop still run home out). The acts' own
// events(E, C) will place the one-shots of their shots (bell, splash, tarp flap, rope, snap, sail...), and this module will add
// what spans shots (ambience beds per place, the drone under the shape) once the real shots exist. The arc, from
// docs/bt_shotlist.md "Sound arc":
//   'bed'   the light bed under the set-up (line 0)
//   'bass'  the low layer enters with the shape under the boats ("sea monster", line 1) ... back to 'bed' at home (line 3)
//   'drop'  the bed drops out on "it said" (line 28) through the 0.7 s pause; 'bass' returns on DANIEL
//   'still' thins at "I'm sorry" (line 22) -> 'bed' at the fishermen (line 23)
//   'run'   the heavy layer from "something huge" (line 35) through the snap and the escape
//   'home'  the swell as they sail out past the rocks (line 52)
//   'out'   near silence from "Now it's just me and Mia" (line 55) to the loop seam
export function events(E) {
  const T = E.TIMING.timing;
  const at = (i, w, n = 0) => { const W = (T[i].words || []).filter(o => o.w.toLowerCase().replace(/[^a-z']/g, '') === w); return W[n] ? W[n].s : T[i].start; };
  const mus = (t, st) => ({ t: Math.max(0, t), id: 'mus', st });
  return [
    mus(0, 'bed'), mus(at(1, 'monster') - 0.1, 'bass'), mus(T[3].start - 0.05, 'bed'),
    mus(at(22, "i'm") - 0.05, 'still'), mus(T[23].start - 0.05, 'bed'),
    mus(at(28, 'said') - 0.05, 'drop'), mus(at(28, 'daniel') - 0.05, 'bass'),
    mus(T[35].start - 0.05, 'run'), mus(T[52].start - 0.05, 'home'), mus(T[55].start - 0.05, 'out'),
  ];
}
