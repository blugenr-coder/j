# s12 "The Fog Below": sound (cues.js + the s12 block of src/audio.py)

Owner: the sound part. Files: `web/story/cues.js` (where every sound goes, gated on the screen) and the block
`# ---------------- s12: "The Fog Below"` just before the mixer in `src/audio.py` (what every sound is). Rules as #8 / #11
(STYLE_REF8 2.5): a cut_hit thump on every hard cut (the engine's), FEW story SFX whose object is in frame, beds on the -6 dB
bus, risers into the reveal and the last line, the climax as riser -> hard cut -> sub boom with the one shake, the user's
music `music/user_bg.wav` FLAT 9.8 dB under the voice, no ducking of the music. Every cue is tied to a WORD or to what an act
does on screen, never to seconds: it re-times with the voice.

## What plays (all synthesized from the shared CC0 sfx/ library + the voice itself; no new files)
| where | cue | anchor | gated on |
|---|---|---|---|
| hook | subrumble (hits bus) | 0.4 s | - |
| 1-2 | **chant** whisper (bed) | "chants" -0.15 -> line 3's cut | the fog layer in frame |
| 5 | bridgefall | the homeShop bridge rig's zero (snap, tear, planks into the fog) | the bridge / its DX debris |
| 5 | branchsnap | crackBranch2's rig zero ("A lot.") | that branch |
| 6 | branchsnap (3 jolts + SNAP + tear free) | crackBranch's rig zero (snap on "snapped") | the branch |
| 7 | mfall | "slipped" +0.3, cut at the next cut | Mom |
| 10 | branchsnap, jolts only (never driven past the snap) | its rig zero ("cracks") | the branch |
| 11 | thunder big | "storm" (cut at the next cut) / "fell" -0.05 | the storm look (the lightning) |
| 11 | housefall (groans, braces, tip, BREAK, roof, walls, debris) | the house rig's zero (break = "fell" +0.12 in act1) | the house / DX_house; cut 0.2 s after it leaves frame |
| 11 | CLIMAX: riser into the "and" cut (the engine's, S19 `riser: 0.45`), subboom on "fell" (the shake) | | - |
| 11-20, 32-36 | **srain** (bed) | while sets.js's storm_rain streaks are drawn and in frame | the rain itself |
| 13 / 14 | limbcreak | "slept" / "shaking" | the storm branch |
| 15-17 | **chant** loud (bed, swelling) | "fog" -> "Hundreds" | the fog layer in frame |
| 20 | grip | "go" | Daniel / Dad |
| 21 | dfall: wind roar -> muffled white on "Cold. Loud." -> silence on "Blind." | the fall shot | Daniel |
| 22 | catch + gasp | "caught" | Daniel / the villagers |
| 24 | riser into the reveal cut (the engine's, `riser: 0.45`) | | - |
| 27 | **chant** warm (voiced, many pitches) | "called" -> next cut | the villagers in frame |
| 34 | echo of the voice's own "DAD! JUMP!" up into the fog | "dad" -> end of line | - |
| 36 / 37 | leap / catch (Dad) / catch small (Mia) | "jumped" / "caught" / "caught#1" | Dad / Mia |
| 42 | riser into the last line's cut | | - |

Beds by look (ambience()): tree_night (crown wind, leaves, far crickets, a rare far wind chime), tree_day (wind, birds),
tree_dusk, tree_storm (howl + gusts; the rain is srain), village (murmur, crickets, lantern crackle, no wind), fall (silence
from the fall shot's start to "Blind." +0.35).

The chant is THE USER'S OWN two "Daniel..." of line 2, cut from build/voice.wav by build/timing.json, whispered (STFT
magnitudes with random phases), pitched +-18 % and layered out of step with a large soft space: the fog literally says his name.
"warm" uses the voiced cuts at six pitches (the villagers).

## The destruction rigs are read off the acts
cues.js wraps `SET.fx.bridge / branch / house` during the dry run and records every call: where the rig time runs with the
clock, rig zero = clock - rig time. One cue per run of a rig, carrying `SET.fx.events` (jolts, snap, braces, break...) to
audio.py, so the cracks land on the frames where the wood moves wherever an act anchors a rig. A branch never driven past its
snap plays its jolts only. `window.SND_RIGS` lists them.

## Check it
- `node <scratch>/bin/dump.js out.json` (events without rendering; scratch copy in s12t/sound/bin), then
  `python3 src/audio.py out_events.json mix.wav` (STEMS=dir writes the buses).
- page globals after a render: SND_REPORT, SND_RIGS, SND_BEDS (rain / chant runs), SND_RISERS, SND_CLIMAX, SND_MISSING_WORDS,
  SND_ACT_IGNORED. `?snd=all` = ungated preview, never for the final.
- Draft (2026-12-22, the user's voice, acts 1-3 as on disk at 17:00): 12/12 object cues + 5/5 rig cues placed (SND_REPORT 17/17), page errors 0;
  -14.5 LUFS (ebur128), true peak -1.1 dBTP, music -9.8 dB under the speech (0.8 dB std), 57 cut_hit = 53 hard cuts (all) + 4
  of 7 dissolves.
