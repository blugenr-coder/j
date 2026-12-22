# s11 "Rainy Mia": sound (cues.js + the s11 block of src/audio.py)

Owner: the sound part. Files: `web/story/cues.js` (where every sound goes, gated on the screen) and the block
`# ---------------- s11: "Rainy Mia"` at the end of the one-shots in `src/audio.py` (what every sound is). Design rules: STYLE_REF8
2.5 / §1 #7 as #8 did it (s8/web/story/cues.js): a cut_hit sub thump on every hard cut (the engine's, scene.js buildEvents part 3),
FEW big story SFX whose object is on screen, no stings, beds -6 dB, risers into a few reveal cuts, the climax as
riser -> hard cut -> sub boom -> the one shake, the user's music `music/user_bg.wav` FLAT 9.8 dB under the voice, no ducking.
Every cue is tied to a WORD (build/timing.json), never to seconds, so it re-times with the user's recording.

## 1. The motif: the cry-cloud rain (a bed read off the screen)
`cues.js dry()` looks at every frame: the strongest RAINING cry cloud in frame sets the `rain` bed (how hard it rains, how close
it is, and what the drops land on). A personal cloud is small, so the rain is separate drops you can count over a soft hiss, not
a storm. `rain(d, inten, kind)` in audio.py: inten 0.5 drizzle / 1 small cloud / 1.8 downpour; kind `ground` (on a kid, a sidewalk,
a couch: wet ticks + plinks into the puddle), `umb` (on an umbrella: hollow plastic "tak" modes at 1.15 / 2.65 kHz), `corn`
(on leaves, used when a far cloud rains over the field). Runs cross-fade across cuts; the rain stops when the cloud leaves frame.
The wisp of line 12 and "Not one drop." (13) are silent on purpose (no rain = no sound).

**Contract for the VFX / sets / act authors** (act1 already follows it; act2 / act3 / sets.js should too):
- a cry cloud is any Object3D with `userData.cryCloud = { who, rain }` (or listed in `E.SET.clouds`, or named like
  `/(cry|rain|thunder|personal|tear)_?cloud/i`). `rain` = how hard it rains NOW (0 = not raining: a wisp, a forming or fading
  cloud; ~1 a small cloud; 1.6-2 a downpour); `who` = 'mia' | 'dan' | 'thunder' | a character id | 'far'.
- the acts' rain-streak InstancedMeshes (makeCloud's 0.022 x 0.34 boxes) are also found by shape, so a cloud without the tag
  still rains in the mix (who = the nearest character within 2.5 m, 600+ streaks = the thundercloud, nobody near = 'far').
- umbrellas: a node named /umbrella/i or `Canopy`, or `E.SET.umbrella(s)` / `E.SET.duckUmbrella`.
- any other source can be named simply with `E.SET.snd.<key>` (key = a SRC name in cues.js: chop, juice, radio, tv, bike, corn,
  pole, umbrella).

## 2. The story SFX (all synthesized; each gated: pushed only if its source is in frame at its word)
| line (0-based) | cue | word | source (SRC) | what |
|---|---|---|---|---|
| 1 | chop x3 | onion / wears / raincoat +0.3 | bt2_knife, the onion stand, a1farm | the onion farmer's knife on the board |
| 2 | thunder big | thundered | the thundercloud (who 'thunder') | crack + 3.5 s roll; cut at the next cut (fit). THE big diegetic hit |
| 7 | juice | Spilled +0.05 | gt_juice_box / juice nodes | the box tips, the juice splashes, drips |
| 7 | radio (while) | Sad -> dog | the radio | a slow minor tune on a small speaker, only while the radio is in frame |
| 7 | whimper | commercials +0.05 | the TV | the sad puppy in the ad, through the TV speaker |
| 11 | bike | fell | cl_bike / cl_bike_down (proxy Mia) | closest's bike clatter + bell |
| 17 | corn | gone +0.05 | the corn (`/^(corn|maze|stalk)/` nodes) | the stalks still swaying where she slipped in |
| 29 | rung x3 | climbed / scarecrow / highest | the scarecrow pole (proxy Daniel) | a shoe on a wooden rung + the pole creaking |
| 32 | thunder pop | popped | Mia's cloud (who 'mia' or 'far') | THE CLIMAX: her tiny cloud puffs into being (+ subboom) |
| 33 | cornrun (while) | the whole line | dan / dad / mom / kyle AND the corn in frame | the four crashing through the rows |
| 36 | thunder soft | opened | Daniel's cloud (who 'dan' or 'far') | a gentle far roll: his first cloud since he was five |

No hug / cloth / footstep-in-corn / ferris-wheel / crowd-cheer sounds: few, big, on-screen sounds only (r8). Footsteps are the
engine's (sets.js surface()).

## 3. Non-diegetic (the hits bus, set against the speech RMS, never ducked)
- `subrumble` 0.4-2.4 s under the hook (-14 dB).
- risers (-20 dB, 0.4 s) into the hard cut nearest: 15 "Then came the fall fair", 17 "She was gone", 21 "Nothing.", 26 "Then I
  remembered her knee" (a riser is skipped when no hard cut is within 0.3 s).
- **the climax (CLIMAX in cues.js)**: riser (0.45 s) into the hard cut nearest "popped" (line 32) and the `subboom` (-10 dB) ON
  that cut; with no hard cut within 0.35 s of "popped" the riser goes into the line's "Then," cut and the boom lands on "popped".
  **Request to the act-3 / camera author:** cut hard on "popped" on the same framing (the reference's BOOM) and put the film's one
  shake there (`shakeAt: 'popped'`), so riser -> cut -> boom -> shake are one beat. (Today act3 is still the setup stub: the riser
  goes into the 87.52 "Then," cut and the boom lands on "popped" at 89.93.)
- the engine's cut_hit (-18.5 dB, 45-75 Hz) on every hard cut, 4 in 10 dissolves at -3 dB; cut_air lead-ins.

## 4. The beds (ambience(): the look's own `amb` if it is one of these, else the look NAME, else the line)
street (town, wedding, onion stand, school walk, the last line) · stadium (2) · mall (3) · house_day (living room 6, 7, 9, 10) ·
fair (15-17, golden) · fair_dusk (18 on, "The sun was going down") · maze_dusk (27, 33-37 in the corn). All quiet (-29..-35 dB RMS re
the speech on their own; the reference has no audible ambience bed) and on the bed bus (-6 dB, softened under the words). No lake lap.

## 5. Verified (draft mix, 2026-12-22, Piper placeholder voice, acts 1-2 real, act 3 still the stub)
- `node <scratch>/bin/dump.js` (events without rendering) -> page errors 0. `python3 src/audio.py <events> <mix.wav>`:
  **-14.6 LUFS integrated, true peak -1.1 dBTP** (ffmpeg ebur128: I -14.6, LRA 2.9 LU), both for the gated mix and the
  `?snd=all` preview mix. Music 9.8 dB under the speech, 1.0 dB std over 1 s windows (flat, no ducking). cut_hit median -18.5 dB.
- levels (50 ms peak re the speech RMS, as mixed): thunder big -6.0, subboom -10.4, bike -10.1, juice -12.0, radio -13.1, whimper
  -13.4, chop -13.5..-14.0, corn -16.2; in the ?snd=all preview: thunder pop ~-10.4 (+ the subboom -10.7 under it), rung -12..-16,
  thunder soft -17.5, cornrun -25 RMS; risers -20..-21; the rain bed -22..-25 dB RMS.
- where every cue lands vs its word (gated run; t = cue start, the word's start in brackets):

| line | cue | anchor | source | t | nearest word (cue - word) | status |
|---|---|---|---|---|---|---|
| 1 | chop | onion +0.02 | chop | 6.62 | 1:onion 6.60 (+0.02) | pushed |
| 1 | chop | wears +0.05 | chop | 7.11 | 1:wears 7.06 (+0.05) | pushed |
| 1 | chop | raincoat +0.3 | chop | 7.78 | 1:raincoat 7.48 (+0.30) | pushed |
| 2 | thunder big | thundered | thunder | 9.53 | 2:thundered 9.53 (+0.00) | pushed |
| 7 | juice | spilled +0.05 | juice | 23.88 | 7:Spilled 23.83 (+0.05) | pushed |
| 7 | radio | while sad..dog | radio | 24.78-25.67 | 7:Sad 24.77 (+0.01) | pushed |
| 7 | whimper | commercials +0.05 | tv | 26.14 | 7:commercials 26.09 (+0.05) | pushed |
| 11 | bike | fell | bike | 34.69 | 11:fell 34.69 (+0.00) | pushed |
| 17 | corn | gone +0.05 | corn | 50.07 | 17:gone 50.02 (+0.05) | pushed |
| 29 | rung | climbed | pole | 78.03 | 29:climbed 78.03 (+0.00) | not in frame (act 3 stub) |
| 29 | rung | scarecrow | pole | 78.45 | 29:scarecrow 78.45 (+0.00) | not in frame (act 3 stub) |
| 29 | rung | highest | pole | 79.43 | 29:highest 79.43 (+0.00) | not in frame (act 3 stub) |
| 32 | thunder pop | popped | miaCloud | 89.93 | 32:popped 89.93 (+0.00) | not in frame (act 3 stub) |
| 33 | cornrun | while line 33 | dan/dad/mom/kyle + corn | 91.11 | 33:We 91.20 (-0.09) | not in frame (act 3 stub) |
| 36 | thunder soft | opened | danCloud | 100.84 | 36:opened 100.84 (+0.00) | not in frame (act 3 stub) |
| - | subrumble | 0.4 s | - | 0.40 | 0:this 0.60 | pushed |
| 15 | riser | line start | - | ends 43.99 | 15:Then 44.08 (-0.09) | pushed |
| 17 | riser | She | - | ends 49.76 | 17:She 49.80 (-0.04) | pushed |
| 21 | riser | line start | - | ends 58.25 | 21:Nothing 58.32 (-0.07) | pushed |
| 26 | riser | line start | - | ends 70.65 | 26:Then 70.72 (-0.07) | pushed |
| 32 | riser (climax) | popped / Then | - | ends 87.52 | 32:Then 87.65 (-0.13) | pushed (no cut on "popped" yet) |
| 32 | subboom | popped | - | 89.93 | 32:popped 89.93 (+0.00) | pushed |

The rain bed in the gated run follows act 1's clouds (0-18.3 s the hook kid / wedding umbrellas / onion farmer / thundercloud /
mall kid / the street; 20.7-27 Mia on the couch, the juice, the dog-food downpour; 26.6-33.1 the duck umbrella, fading on "Brave
kids don't rain"). Frames checked at every placed cue's time (source in frame): scratch `frames_hook.jpg`, `frames_mid.jpg`.

## 5b. Act 3 placed (draft mix 2026-12-22, the USER'S voice, act3.js written; nothing in voice.wav / timing.json touched)
cues.js fixes: (1) InstancedMesh sources (the corn: act2's `corn_detail`, act3's `corn_a3`) are seen by ~240 sampled INSTANCES,
nearest first (before, only the geometry's own bbox at the mesh origin was tested: 17 corn and 33 cornrun never placed);
(2) an umbrella counts as a roof for the rain only while its OPEN `Canopy` is shown (a furled one in her arms / on the ground
does not; this also fixes act 1 line 10, where she closes it: 'ground' from 31.05); (3) a cloud with surface 'corn' rains on
'ground' while the kid under it is visible; (4) Kyle is kyle | a2kyle | a3kyle. audio.py: the "cut sounds" print was a 0/1
flag; it now counts (43 cut_hit = 42 hard cuts + 1 of 8 dissolves, 42 cut_air, 5 risers). Every hard cut of the film has its thump.
**15 of 15 object cues placed.** -14.5 LUFS integrated (ebur128), true peak -1.1 dBTP, music -9.8 dB under the speech, 1.0 dB std.

| line | cue | t | word (cue - word) | level (50 ms peak re speech) |
|---|---|---|---|---|
| 17 | corn | 50.07 | gone 50.02 (+0.05) | -16.2 |
| 26 | riser | 70.25-70.65 | Then 70.72 (cut 70.65) | -21.1 |
| 29 | rung | 78.03 / 78.45 / 79.43 | climbed / scarecrow / highest (+0.00) | -12.2 / -14.1 / -14.1 |
| 32 | riser (climax) | 89.44-89.89 | into the hard cut on popped (89.89) | -20.0 |
| 32 | subboom + cut_hit x1.4 | 89.89 | popped 89.93 (-0.04, the cut) | -7.4 (bus) |
| 32 | thunder pop | 89.93 | popped 89.93 (+0.00), cut at the 91.11 cut | -9.4 |
| 33 | cornrun | 91.12-92.32 | the whole line (We 91.20) | -25.3 RMS |
| 36 | thunder soft | 100.84 | opened 100.84 (+0.00) | -14.2 |
| rain | corn->ground 1.8 | 90.22-91.12 | the cloud pops, Mia under it | -28 RMS |
| rain | ground 1.8 | 92.32-106.38 | 34-37 (her downpour, then the two clouds) | -22 RMS |
| rain | umb 1 | 106.18-110.75 | 38 her open duck umbrella | -24 RMS |

## 6. How to check it again
- `?snd=all` (index.html query) pushes every object cue ungated (and, only while the world has NO cry clouds at all, plays the
  rain from RAIN_PLAN): to hear the whole design before act 3 exists. Never for the final.
- after a render, the page globals: `SND_REPORT` (every object cue, its time, pushed / not in frame / no source), `SND_RAIN` (the
  rain runs), `SND_CLOUDS`, `SND_RISERS`, `SND_CLIMAX`, `SND_MISSING_WORDS` (cue words the voice does not have), `SND_ACT_IGNORED`
  (cues an act pushed itself: not mixed, cues.js owns the sound).
- After the user's recording replaces the Piper voice nothing in cues.js changes (all word anchors); re-run the build and read the
  render log's `cues.js:` warnings.
