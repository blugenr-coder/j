# SOUND_12: the sound of #12 "You Go, I Go" (Lake Night)

Owner files: `web/story/cues.js` (what plays, when, gated on the screen) and the s12 block of `src/audio.py` (the last block before
`fx = np.zeros`: the synths + GAIN / ONE / BED entries). Forked from s11 with its fixed cut counting; s11's cry-cloud rain, thunder,
fair and corn are not used. No new files in `sfx/` (the lake's CC0 library); every s12 sound is synthesized from the earlier blocks.

## The grammar (r8, the #10/#11 sound the user kept)
- Music: `music/user_bg.wav`, flat, 9.8 dB under the speech RMS (measured -9.8 dB, 1 s window std 0.98 dB), no ducking, no fade.
- A `cut_hit` sub thump (-18.5 dB re speech) + a `cut_air` lead-in on every hard cut; 4 in 10 dissolves get a -3 dB thump (engine).
- Non-diegetic weights only: the hook's `subrumble` (0.4-2.4 s), a `riser` into the EYE reveal cut (line 24 start) and into the
  "Nobody" cut (line 41 start), and a `subboom` ON "wider" (the one shake, S43). No stings, swells, drones or whooshes on cuts.
- Beds (ducked bus): `night` (square / dock), `lake_open` (lens over the lake beyond z -20, chosen once per sub-shot), `room_night`,
  `day`; the engine's lake `lap` near water and the town `murmur` (silenced by cues.js `HUSH` on the rule, the backs turned, the lake
  act, and "held its breath" -> "Nobody").

## Story cues (cues.js OBJ): word-keyed, pushed ONLY if the source is in frame
| line | word | cue | source (SRC) |
|---|---|---|---|
| 0 | pulls | slip_pull (names shift, a slip out, the glass) | bowl |
| 1 | midnight | bell (one toll, cut at 2.6 s) | clock |
| 6 / 7 | wrote / writing | scribble (pencil / crayon on paper) | slip (+ Mia in frame for 7) |
| 9 | dumped | slip_pour (the pile into the bowl) | slip (proxy bowl) |
| 10 | pulled | slip_pull | bowl |
| 11 | daniel (+1.4 s window) | gasp (the crowd) | crowd c0-c27 |
| 18 | the rowing shot | oar (one stroke per 1.8 s, absolute phase) | oar + boat |
| 19 | rolled / hit | crayon_roll / crayon_tick | crayon |
| 23 / 24 | started / eye | boil (bubbling bed, then the churn at the eye) | boat / eye |
| 24 | rose | eye_rise (a heave, water sheeting off) | eye |
| 25 | jaws / slid | jaws_up / jaws_open | jaws |
| 29 / 30 | stood | hull_creak | boat |
| 32 | slid / wider | slide_wash / jaws_open 'big' (+ hull slaps; + subboom on the hits bus) | eye / jaws |
| 34 / 35 | turned / dad's / town's | lantern_up / lantern_up / town_lanterns | lanterns |
| 36 | sank | sink (a slow gulp, the water closing) | eye |
| 37 | off | glasses_drop (on the planks) | glasses |
| 40 | unfolded / breath | unfold / gasp | slip / crowd |

An act that adds a source the SRC list does not know can name it as `E.SET.snd.<key>` (an Object3D or an array). Cues pushed from an
act's `events(H)` are ignored (cues.js owns the sound). `win: s` on a cue = fire at the first frame the source shows within s seconds.

## Levels (50 ms peak re the speech RMS, after its bus)
Small object sounds -14..-18 dB (paper, scribble, crayon, oar, creaks, lanterns, glasses), crowd gasp -13, bell -10.5, the eye /
jaws / sink -6..-8, the jaws on "wider" -6.3 with the subboom -11.5. Mix: -14.4 LUFS integrated, -1.1 dBTP (target -14.5, <= -1).

## Check it
`node <scratch>/snd_events.js <dir>` dumps `window.EVENTS` + `window.SND_REPORT` (each cue: time, source, pushed / not in frame),
`SND_RISERS`, `SND_ENGINE_RISERS` (risers a sub-shot asked for, beyond the two above), `SND_CLIMAX`; then
`python3 src/audio.py <dir>/events.json <dir>/mix.wav` (STEMS=<dir> writes the buses). In the normal pipeline `./build.sh` does both.
