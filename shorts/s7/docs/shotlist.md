# "THE CLAW" (s7) - director's shot list, in the lake grammar, with the camera zoomed out

> **The law for this cut is the lake as boat2 rebuilt it** (`docs/FORMAT.md`, `docs/LAKE_STYLE.md`, `docs/ENGINE.md`; boat2's
> `docs/shotlist.md` is the model for how this list is written): low angles looking up, over-the-shoulder shots, golden low side
> keys with bloom, dramatic practicals, the Reflector water (here: the fountain), one-word captions, spring pose-to-pose acting,
> cuts on words, linear push-ins, crash zooms only on story words, Creator-Store-style dressed sets, Daniel's glasses on every face.
>
> **The one change the user asked for: every camera is more zoomed out** (option B on `../boat2/out/zoom_test.jpg`): about
> **50 % farther from its subject than boat2, with the SAME lens** (authored fov 30-48 here, median 40; never wider). boat2's median head
> was 21.6 % of the frame height; **this list targets a median of 13-15 %**, close-ups no bigger than ~20 %, **3 extreme close-up
> inserts** in the whole film (12b the bear, 33b the hood, 40a the bear again), wide shots where the place matters, and every face
> that matters at **>= 8 %**. Every distance below is AUTHORED in the sub-shot. **`PULL` stays at 1** (it was only for the test sheet).
>
> **Hard rule from the user: if a sound comes from an object, that object is on screen when it sounds.** Every object cue in the
> "sound" lines names the sub-shot where its source is in frame. If an author moves a cut, move the cue with it or drop it.
> Non-diegetic cues (`sting`, `zoom`, `drone`, `boom`, `swell`, the music) can go anywhere.
>
> **The voice is a placeholder** (Piper `en_US-ryan-high`, 4.2 words/s, `build/timing.json`). Every cut below is a WORD (`at:`),
> every cue a word or a cut (`H.W`, `H.sub`, `H.crashT`); the seconds in this file are only for reading. When the user's
> ElevenLabs recording drops in (it will be slower than Piper), the same words re-time the whole edit; shot lengths will grow.

**Numbers of this cut** (computed by `/tmp/claude-0/s/949951425115/scratchpad/s7/sl/gen.py` from `build/timing.json`, the same rule as
`buildSubs()`): **100 sub-shots** over 129.09 s · median **1.23 s**, mean 1.29, p10 0.80, p90 1.85, min 0.41,
max 2.87 (lake: median 1.25, p10 0.67, p90 2.17) · moves: push 78, crash 13, pan 6, pull-out 3 · roll on 10
subs · low angles on 64 subs, top-downs / POV-downs 4, OTS 7 · **ECU inserts 3**.
**Head-size targets** (authored, at mid-shot, from fov + r; for the 58 sub-shots with a face as subject, 76.4 s): median **13 %**
(time-weighted 13 %, p25-p75 11-14 %); Daniel when he is the subject (28 subs): median **14 %**; over 20 %: 1.0 s (the
hood ECU only); under 8 %: 6.1 s (deliberate wides: the waiting crowd, Kyle "like a hamster", the plunge at Mia, "the only
kid with no butter"). No face as subject: 52.7 s (prop inserts, places, the claw, the cloud: the lake had 43 %).
Daniel readable (his face): 32.0 s = 25 % of the running time, plus 9.0 s (7 %) partly in frame (OTS, back of head, far).

How to read an entry (as boat2's list):

- **cut @ word (t)**: the sub-shot starts one frame before that word (`word.s - 0.04`); a line's first sub-shot starts at
  `start - 0.05` (line 0 at 0). The last sub-shot runs to the next line's start; line 51 runs to `TOTAL = total + 1.6`
  (= 129.09) with the 1.2 s fade. In the act files write `at: 'word'` exactly as cited (case and punctuation ignored), with
  `'word#n'` (0-based) for a repeated word. Never type seconds.
- **size / head**: the shot class (ECU >= 38 % head, CU 22-38, MCU 13-22, MS 7-13, FS 3.5-7, WS < 3.5: LAKE_STYLE §3) and the
  **target head height %** at mid-shot for the face that is the subject (`dan`, `mia`, `mom`, `kyle`). Note: by the classes, most
  of this film is MCU/MS on the border (13-15 %), which is exactly the zoom-out. "insert" = a prop or place with no face.
- **cam**: `L` = look-at point, `dan.head` = the head centre (feet + 1.81 for Daniel, + ~1.62 for Mia, + ~2.1 for Mom, + ~1.95
  for Kyle). `P (x, y, z)` = camera position (world, or room-local with `fr KIT / ARC / CLOUD`). `arel` = yaw relative to the
  subject's facing (0 = in front of the face, + = toward their left); `e` = elevation (negative = below the eyes); `r` = distance
  from `L`; `fov` = vertical lens. The camera positions are placed by hand against the map in §0.1 so that nothing stands between
  the lens and the subject; each entry says why where it is not obvious.
- **move**: linear over the sub-shot: `push n %` (image scale), `PULL-OUT`, `pan`, `tilt`, `roll [d0, d1]`, `CRASH k` (zoom factor
  k over 0.22 s at the cut or at `crashAt`, then hold: 0.25 turns a 14 % head into ~18 %).
- **in frame / act / faces / props**: who is visible, the clip or pose, the face key (engine keys; `f_<file>` for faces/;
  Daniel always through his `dg_*` glasses versions), and the asset names exactly as `docs/ASSETS.md` (gap assets `cw_*`,
  derived avatars `av7_*`, lake / boat2 GLBs).
- **reads**: what the viewer must understand from this shot on ONE watch. If a shot does not deliver its "reads", it is wrong,
  however good it looks.

Line numbers are **0-based** (timing.json `i`); `docs/SCRIPT.md` and `docs/ASSETS.md` §3 number them 1-52 (their #1 = line 0 here).

---

## 0. Global direction (applies to every shot)

1. **Lens and distance (THE zoom-out).** Same lenses as boat2 / the lake: inserts and long-lens beats 30-38, faces 40, two-shots,
   moving shots and places 44-48. Never 52+ (and never 60+). The distance does the zooming out. `r` from the head centre for a
   head height h: `r = h_mesh / (2 h tan(fov/2))`, with h_mesh Daniel 0.46, Mia 0.41, Kyle ~0.50, Mom ~0.535:

   | fov | 20 % (largest CU) | 15 % | **14 % (default)** | 12 % | 10 % | 8 % (minimum for a face) |
   |---|---|---|---|---|---|---|
   | 36 | r 3.5 | r 4.7 | r 5.1 | r 5.9 | r 7.1 | r 8.8 |
   | 40 | r 3.2 | r 4.2 | r 4.5 | r 5.3 | r 6.3 | r 7.9 |
   | 44 | r 2.8 | r 3.8 | r 4.1 | r 4.7 | r 5.7 | r 7.1 |
   | 48 | r 2.6 | r 3.4 | r 3.7 | r 4.3 | r 5.2 | r 6.5 |

   (Daniel. Mia: x 0.89. Kyle: x 1.10. Mom: x 1.16.) boat2's faces sat at r 2.3-3.5; here they sit at **r 3.8-5.2**.
   Keep the head centre at 0.30-0.45 H from the top (eyes in the upper third), out of the caption band (0.60-0.72 H). With the
   head at 14 % the frame shows the person from about the belt up and 3-4 u of the place on each side: that is the point.
2. **Where the lens stands (nothing blocks it).** The test sheet showed that pulling back puts the lens behind walls and props,
   so every station is chosen for 4-7 u of clear space in front of the subject:
   - **Station B (the basin)**: inside the fountain basin, over the water, 0.45-1.0 u above it (y 1.0-1.5), at r 1.5-3.7 from
     the centre, on the side opposite the subject. The cast stands on the plaza at r ~6.3, so the lens is 4.2-5 u from them, BELOW
     their eyes, with the rim lip and the water in the bottom of frame and the crowd wall and landmarks behind them. Nothing but
     the rim (top y 0.75, below every ray) is between. The centre piece (plinth r 0.9, bowl r 1.5 at y 2.6) stays BEHIND the lens.
   - **Station N / NW lanes**: the Claw Day crowd keeps two aisles clear (north of Kyle's rim spot, and north-west behind Daniel
     and Mia) for the side and OTS shots.
   - **The south / south-east steps and plaza**: open (the crowd is thin there) for the low looking-up shots of the claw and wides.
   - **Sky (SK)**: in the air beside Daniel at his height or below, always on the south-east (key-light) side, the cable behind him.
   - **Top-downs**: south of the cable's axis (the cable hangs from the funnel at (0, 32, 0)), so it never crosses the lens.
   - **Kitchen**: inside the 16 x 13 room, local z <= +5.5 (the front wall `WallFront` hidden). **Arcade**: inside the 20 x 16
     room, local z <= +7 in the open front half; one shot (11b) stands BEHIND the free-standing claw machine (needs 2 u to the back
     wall and `GlassBack` hidden). **Porch**: on the lawn, or past the porch end above the rail; never behind a post.
   Check every shot with `measure.js` (occlusion ray to every head) and LOOK at stills at FRAC 0.2 / 0.5 / 0.8.
3. **Angles.** People from below the eyes (e -2 to -14, lens 0.3-1 u under the head) unless the entry says otherwise. High angles
   and top-downs are for places and for the claw's point of view (27a, 31a, 32a, 36a, 38a, 39a, 50a). OTS / near-far two-shots
   replace "two small people side by side".
4. **Moves.** Linear push-ins 4-15 % on most shots; CRASH 0.20-0.35 only on the story words marked; pans 6-60 deg with 1-2.5 deg
   roll; pull-outs for scale and emptiness (12b the empty hoodie, 32a the only kid with no butter, 50 the town). No shake.
5. **Light.** The lake / boat2 `LOOKS` unchanged, plus four story looks (sets.js `LOOKS`, all hemi <= 1.1, a warm practical near the
   faces): **`claw`** (the cloud as a violet-grey lid, the sky painted dark overhead with a bright warm band low in the south-east, the
   key low from the south-east `v3(40, 12, 30)`, gold on everything under the cloud's edge, bloom on the chrome); its variants are
   per shot, not new looks: **cold** (steel-blue fill, 3), **storm gold** (sun full, 19), **CLINK pulse** (a violet-white point light
   in the funnel, 21-29), **red** (the funnel ring red + the `red` light, 30-35), **high** (colder fill, wind, mist, 36-44);
   **`arcade`** (dark plum room, neon pink / teal, warm pizza counter, the machine's own LED key); **`cloud_in`** (51). See §0.2:
   the palette changes every few lines, not once per act.
6. **Acting.** Nobody stands still: every character in frame has a clip or pose and a look target; a face change on a story word
   in about a third of the lines (`wd()`). `talk` only on quoted words (Daniel 14 and 19, Mia 39 and 49).
7. **Daniel.** Readable whenever he is the subject: glasses on every face (`glasses: true`), blue hoodie until the slip at 42, then
   the white T-shirt body (`av7_daniel_tee`), still with glasses, soaked from 43. He is the subject in 28 sub-shots, median head 14 %.
8. **Faces budget (about 13, as the lake).** Engine: `normal happy worried scared shock sad blank closed`; dot-eye: `f_c_terror
   f_c_angry_open f_c_brave f_c_scream`; new (ASSETS §5.14): Daniel `squeeze` (+ crooked-glasses variants of `f_c_terror` /
   `squeeze`), Kyle `f_puff`, `f_soaked` (or `blank`), Mia `f_watch` (or `normal`). Per person: Daniel `normal happy worried scared
   shock sad f_c_terror f_c_angry_open f_c_brave squeeze`; Mia `normal happy closed f_c_scream`; Mom `happy worried sad
   f_c_scream`; Kyle `f_puff f_c_terror f_soaked happy`; crowd `normal scared shock happy`.
9. **Cards.** TRY 1 / TRY 2 / LAST TRY are `CUR.overlay` cards in the upper third (0.16-0.30 H), white with a pop spring, LAST TRY
   red-glowing. No title card and no rule card (FORMAT: no persistent title; the narration carries the rule).

## 0.1 World map (proposal for the sets author; three.js units, Y up, ground y = 0; Daniel 2.14 tall)

The placeholder `sets.js` has a fountain r 3.6 at the origin, a ring of houses at r 24-26 and the townhall at (0, -30). This cut
assumes the real square below (the sets author owns the final numbers; if they change, keep the RELATIONS: the cast stands on the
north-west half facing in, so the south-east key lights their faces and the landmarks stand behind them; the lens works from
the basin and the south-east).

| thing | where | notes |
|---|---|---|
| `cw_fountain` | centre (0, 0, 0) | outer r 4.6, rim top **y 0.75**, water **y 0.55** (`makeWater` inner r 4.0), steps r 5.3 (y 0.30) and r 5.9 (y 0.15); centre piece: plinth r 0.9 / y 0.9, column to 2.6, bowl r 1.5 at y 2.6, upper bowl r 0.6 at 3.5 |
| the cloud `cw_storm_cloud` | underside y 32, 140 u wide, centred over the fountain | funnel / `CableExit` at (0, 32, 0); `GlowSlot`, `GlowRing`, `Mist`, `Break_0..7`, `CloudSwirl` |
| `cw_clock_tower` | (2, 0, -30), faces +Z (north side) | 22 u tall; stands in for the townhall's place; townhall moves to (18, 0, -26) |
| `cl_square_clock` | (-6.5, 0, -8.5), face toward the fountain | the 12:00 insert (20a); a low-angle silhouette next to the cast |
| `cw_school` | (-22, 0, -22), front toward the fountain (north-west) | flat roof y 9 behind a parapet; `CowSpot` (-20, 9.3, -19.6); the next roof's ridge at (-15.5, 10.4, -15.5) is 4c's lens |
| `cw_pizza_petes` | (-26, 0, -1), front +X (west side) | the sign "PIZZA PETE'S / ARCADE" + neon claw at ~y 7, ~6 u wide: half the frame width behind Mia in 46a (22 u away) |
| ring houses | `house_a..d` recoloured at r 24-26 on the north-east, east, south and south-west | roofs at 9-10 u with chimneys, aerials, gutters (`cw_roof_bits`) for 36-42 |
| Claw Day dressing | `fs_banner_pole` x2 at (-9, 0, 4) and (9, 0, -5) ("CLAW DAY"), `fs_lantern_string`, `fs_stall` butter stall (10, 0, 8), `st_lamp_classic` x8 at r 10, `st_bench_park` x4 | none of it inside the basin or in the aisles |
| **DanSpot** | (-5.2, 0, -3.6), r 6.3, facing the fountain (south-east) | Daniel 20-34; the claw lifts him straight up and drifts him in over the water to (-2.0, 13, -2.8) by 39 |
| **MiaSpot** | (-3.9, 0, -4.9), r 6.3, 1.8 u from Daniel ("stay next to me") | Mia 20-33; MiaRim (-3.2, 0.75, -3.0) stands on the rim to yell (39); MiaEdge (-4.3, 0.75, -1.0) sits on the west rim facing east (46) |
| **KyleRim** | (0.4, 0.75, -4.3), standing on the north rim facing north | Kyle 23-24; **KyleSit** (0.2, 0.55, -2.8) in the water from 25 |
| **DanSplash** | (-0.8, 0.55, -2.4), 1 u from KyleSit ("next to Kyle") | Daniel 43-49 (sitting in the water); **MomWade** (-1.6, 0.55, -1.2) in 49 |
| Mom | (-6.0, 0, -5.6) in the second row behind Daniel and Mia | runs round to the fountain in 45, wades in at 49 |
| the Claw Day crowd | ~40: kids in yellow raincoats on the steps and plaza at r 6-9, adults behind at r 8-12, densest from west through north to east | **aisles kept clear**: north of KyleRim (x -1..2 out to r 11) and north-west behind Daniel/Mia (to (-9.5, 0, -6.5)), 2.5-3 u wide; the south-east quarter thin (lens side) |
| main street (PO) | runs south from the square along x 0, z 26 -> 80 | **Kyle's yard** on the east side: `house_b` (18, 0, 42) facing -X, `fs_picnic_table` (12.4, 0, 41.6) on the lawn, Kyle facing north-west (the `morning` sun); **Daniel's porch**: `house_d` (-11, 0, 51) facing +X, porch deck y 0.9 running north-south; Daniel kneels at (-6.2, 0.9, 51.2) facing north, Mia at (-6.2, 0.9, 50.0) facing south; the cloud over the square is visible up the street |
| `FRAMES.KIT` (300, 0, 0) | `cw_kitchen_room` 16 x 13 x 5.5 (x -8..8, z -6.5..6.5, open +Z) | `bt2_kitchen_table` (0.5, 0, -1.2), Daniel's seat on the far side facing +Z (0.6, 0, -2.0), Mia's at the +X end; `bt2_kitchen_counter` + window on the back wall (window x 0.5); `cw_fridge` (-6.4, 0, -5.4); calendar (-2.6, 2.7, -6.45); hall doorway in the left wall at z 0.8 (coat rack, front door beyond); clear floor run z 1.5-3.5, x -6..+5 |
| `FRAMES.ARC` (340, 0, 0) | `cw_arcade_room` 20 x 16 x 6.5 (x -10..10, z -8..8, open +Z) | `cw_claw_machine` FREE-STANDING at (-4.0, 0, -3.6) facing +Z (2 u+ of floor behind it), `cw_stool` (-4.0, 0, -2.1) (Mia faces the machine), Daniel stands at (-2.6, 0, -1.6); cabinets along the back and left walls, pizza counter right, front window onto the square |
| `FRAMES.CLOUD` (0, 60, 0) | `cw_cloud_inside` | the claw hangs at the frame origin with the hoodie (51) |

## 0.2 Light, line by line (varied across the film, not one palette per act)

| lines | look | what it looks like |
|---|---|---|
| 0-1 | `claw` | the hook: violet cloud lid, gold band of low sun on the rooftops, chrome bloom |
| 2 | `arcade` | neon pink / teal, marquee chase lights |
| 3 | `claw` cold -> `arcade` | steel-blue facts, then the machine's teal |
| 4 | `claw` + `CUR.memory` | last year: warm, soft, faded |
| 5 | `office` | bright kitchen, window key |
| 6 | `morning` | low gold sun from the north-west, dawn sky (Kyle's yard) |
| 7-8 | `office` | kitchen morning |
| 9 | `day` -> `arcade` | golden square outside Pizza Pete's, then neon |
| 10-14 | `arcade` | teal LED inside the glass (10, 12), pink marquee on Mia (11), pink neon behind Daniel (14) |
| 15-18 | `office` going violet | Claw Day morning: the window light drains from gold to the cloud's violet; warm ceiling lamp |
| 19 | `claw` storm gold | low sun full on them, the black cloud building up the street |
| 20 | `day` -> `claw` | noon sun, then the cloud swallows it on "dark" |
| 21-29 | `claw` + CLINK pulses | violet-white funnel flashes on the faces at each CLINK |
| 30-35 | `claw` red | LAST TRY: the funnel ring and the faces go red |
| 36-42 | `claw` high | cold blue-violet fill and wind; mist (38); a gold shaft on Daniel as he lets go (41) |
| 43-44 | `claw` retreating | more light as the funnel pulls back |
| 45 | `claw` -> `day` | the cloud breaks, sun shafts |
| 46-50 | `day` | golden, washed, gleaming wet stone, the Reflector fountain |
| 51 | `cloud_in` | dense violet fog inside the cloud |

## 0.3 White flashes (`sting`): 8, on scare and turn words

| # | line | word (placeholder t) | on screen |
|---|---|---|---|
| 1 | 1 | "never" (5.99) | the dropped sneaker (1b) |
| 2 | 21 | "CLINK" (60.22) | the coin-slot glow in the funnel (21a) |
| 3 | 27 | "Mia" (72.19) | crash on Mia under the claw (27b) |
| 4 | 30 | "Last" (78.26) | LAST TRY, the red funnel over the crowd (30a) |
| 5 | 31 | "me" (82.33) | crash on Daniel in the shadow (31c) |
| 6 | 33 | "hood" (85.67) | the prongs on his hood (33b) |
| 7 | 39 | "ARMS" (100.96) | crash on Mia, arms up (39b) |
| 8 | 43 | "SPLASH" (106.62) | the splash in the fountain (43a) |

The CLINKs of 26 have the cloud's own glow, no white flash (two flashes 2 s apart blur). End: 1.2 s fade to black.

## 0.4 Sound rules for this list

- Existing engine cue ids used: `amb boom bodyfall cheer chime clamp clunk creak drip drone gasp hit kids murmur rumble splash
  splash_s step sting swell swish tick whoosh zoom`.
- **New cue ids to add to `src/audio.py` `ONE` / `GAIN`** (keep the lake mix): `clink` (a coin dropping into a claw machine: ONE
  sample for the cloud's CLINK, g 1.0, AND the arcade coin slot, g 0.5: the ear links them), `rattle` (the claw's metal rattle /
  wobble; g 0.15-0.3 for the mini claw), `whine` (the cable winch), `squeak` (butter / prongs sliding off the coat), `jingle` (the
  claw machine's attract tune), `buzzer` (TRY AGAIN), `moo`, `burp`; optional `clap` (13), `scrape` (15), `scream` (35, a far "DANIEL!").
- Object cues are pushed only when `H.inView(objectPos)` is true (cues.js `dry`), at the words given here.
- Beds: `amb` per look (claw = `dusk` with wind, arcade = `room_day` + `murmur` g 0.3, kitchen `room_day`, final square `day`); the
  fountain trickle only when the fountain is in frame; `rumble` only when the cloud is in frame.
- **Not used** (no on-screen source): church or clock bells (the clock tower's belfry stays silent), car horns, birds except the
  `morning` amb bed.

---

## Act 1 - lines 0-16 (the rule, the arcade clue, the family, the butter)

### Line 0 - "In this town, once a year, a giant claw comes down from the clouds and tries to grab one kid." (0.00-4.40, voice 0.15-4.27)

- words: In<sub>0.15</sub> this<sub>0.27</sub> town,<sub>0.39</sub> once<sub>0.75</sub> a<sub>0.89</sub> year,<sub>1.07</sub> a<sub>1.41</sub> giant<sub>1.53</sub> claw<sub>1.77</sub> comes<sub>2.07</sub> down<sub>2.33</sub> from<sub>2.55</sub> the<sub>2.73</sub> clouds<sub>2.83</sub> and<sub>3.07</sub> tries<sub>3.23</sub> to<sub>3.45</sub> grab<sub>3.63</sub> one<sub>3.77</sub> kid.<sub>3.99</sub>
- look: `claw` (the hook: violet-grey cloud lid, low gold sun raking in under its south-east edge) · set: AE aerial -> SQ

**0a** · cut @ start (0.00) · **1.49 s** · WS establishing (aerial) · no face
- cam: P (75, 26, 95) -> L (0, 4, 0), fov 44 (below the cloud underside at y 32, so the cloud is a lid across the top third and nothing is between the lens and the town)
- move: push 8 %, pan 5 deg left, roll [0, 1.5]
- in frame: nobody readable (the Claw Day crowd is a speck ring round the fountain)
- act / faces: `CloudSwirl` turning slowly; lamps not lit; the gold band on the rooftops under the cloud edge
- props / dress: the whole town: 3 rings of recoloured `house_a..d`, `cw_clock_tower`, `cw_school` (flat roof), `cw_pizza_petes` (sign lit), `nt_oak` / `nt_pine_tall` between streets, the main street running south, painted hills; `cw_storm_cloud` 140 u wide sitting right over the square
- reads: a small town, and one huge dark cloud parked exactly over it.

**0b** · cut @ "giant" (1.49) · **2.10 s** · WS low, looking up (place + object) · no face
- cam: P (7, 1.1, 15) on the open south side of the square -> L (0, 21, 0), fov 44 (rooftops and the clock tower silhouette along the bottom edge; nothing within 6 u of the lens)
- move: push 6 % while the claw lowers (y 30 -> 22)
- in frame: no one
- act / faces: `cw_sky_claw` lowers out of the funnel on its braided cable, prongs half open (38 deg), slight sway; chrome catches the bloom against the dark cloud
- props / dress: `cw_sky_claw`, cable (code), the funnel of `cw_storm_cloud` (`GlowRing` dim), `cw_clock_tower` silhouette, roof ridges of the ring houses
- reads: a GIANT silver arcade claw comes down out of that cloud.

**0c** · cut @ "grab" (3.59) · **0.81 s** · MS of the claw (object), low, straight up · no face · **CRASH**
- cam: P (2, 0.6, 7) on the cobbles -> L the hub (0, 12, 0), fov 40 · **CRASH 0.30** crashAt "grab"
- move: CRASH 0.30 on "grab"
- in frame: a few yellow raincoat hoods at the bottom edge (kids ducking, faces not the subject)
- act / faces: the three prongs swing wide open over the lens (38 -> 55 deg) on "grab"
- props / dress: `cw_sky_claw` underside (tip pads, hinge bolts), `cw_raincoat_kid` hoods
- reads: it is coming down to grab a kid.

- sound: `boom` g 0.5 at 0.02 (the lake hook hit, non-diegetic); `amb` kind `dusk` + `rumble` g 0.4 under the cloud (cloud on screen 0a-0b); **`whine`** (new: cable) from the 0b cut while the claw lowers (claw on screen); `zoom` 0.12 s before "grab"; `drone` from 0b to the end of line 1.

### Line 1 - "If it pulls you up into the clouds, you never come back." (4.40-6.99, voice 4.45-6.64)

- words: If<sub>4.45</sub> it<sub>4.55</sub> pulls<sub>4.65</sub> you<sub>4.85</sub> up<sub>5.01</sub> into<sub>5.13</sub> the<sub>5.27</sub> clouds,<sub>5.43</sub> you<sub>5.87</sub> never<sub>5.99</sub> come<sub>6.13</sub> back.<sub>6.33</sub>
- look: `claw` (darker: under the funnel) · set: SQ, low on the stones (south-east of the fountain)

**1a** · cut @ start (4.40) · **1.55 s** · WS low, looking up (object) · no face
- cam: P (3, 0.25, 9.5) on the cobbles, fountain rim in the lower-left foreground -> L (0, 15, -1), fov 40
- move: push 5 %, tilt up 4 deg
- in frame: no one (nobody is ever shown taken)
- act / faces: the claw, prongs CLOSED tight, rises away up into the funnel; the cable reels in; the funnel swallows it
- props / dress: `cw_fountain` rim lip + water (Reflector, the claw mirrored in it), `cw_sky_claw`, `cw_storm_cloud` funnel
- reads: whatever it takes goes up into the cloud.

**1b** · cut @ "never" (5.95) · **1.04 s** · insert (prop), ground level · no face · **CRASH**
- cam: L the landing spot (2.2, 0.15, 6.6) · e -4 · r 2.4 · fov 38 (frame ~1.7 u tall: the sneaker 0.51 long reads big) · **CRASH 0.25** on the cut
- move: CRASH 0.25 on the cut, then hold
- in frame: no one
- act / faces: one small sneaker drops into frame from above, bounces twice on the cobbles and rolls to a stop against the fountain step
- props / dress: `shoe` (recolour `ShoeUpper` a plain red, scale 1.1), `cw_fountain` outer step, cobbles
- reads: "you never come back": all that came back is one shoe.

- sound: `whine` (claw on screen in 1a); `zoom` 0.12 s before "never", `sting` + white flash on "never" (**FLASH 1**); `hit` g 0.3 on the shoe bounce at "back" (shoe on screen).

### Line 2 - "It gets three tries. Just like the claw machine at Pizza Pete's." (6.99-10.07, voice 7.04-9.94)

- words: It<sub>7.04</sub> gets<sub>7.16</sub> three<sub>7.34</sub> tries.<sub>7.58</sub> Just<sub>8.02</sub> like<sub>8.22</sub> the<sub>8.40</sub> claw<sub>8.52</sub> machine<sub>8.68</sub> at<sub>9.00</sub> Pizza<sub>9.28</sub> Pete's.<sub>9.48</sub>
- look: `arcade` (new story indoor look: dark plum room, pink / teal neon practicals, warm pizza-counter `prac`) · set: AR Pizza Pete's arcade

**2a** · cut @ start (6.99) · **0.99 s** · insert (sign) on the machine glass · no face
- cam: fr ARC · L sticker on the glass (-4.0, 1.9, -2.95) · arel 0 · e -6 · r 2.6 · fov 38 (frame ~1.8 u: sticker, glass, the mini claw hanging behind it)
- move: push 10 %
- in frame: no one
- act / faces: the mini claw idles behind the glass; marquee chase lights scroll across the top edge
- props / dress: `cw_claw_machine` (sticker decal "3 TRIES - 25c" as a canvas, big hand-lettered "3"), the prize pile soft behind
- reads: "three tries": the claw machine rule, written on the glass.

**2b** · cut @ "just" (7.98) · **2.08 s** · MS of the machine (object), low · no face
- cam: fr ARC · P (-2.6, 1.0, 2.2) (open front half of the room) -> L (-4.0, 1.9, -3.6), fov 40 (machine 2.8 u tall fills ~70 % of the height; cabinets and neon behind)
- move: push 8 %, roll [0, 1.5]
- in frame: Pizza Pete (`av_pizza_guy`, optional) small behind the counter at frame right, back to us
- act / faces: the marquee "PIZZA PETE'S CLAW" chases; the screen shows an attract animation
- props / dress: `cw_claw_machine`, `cw_stool` (empty), `cw_arcade_cabinet` x2 (`GlowScreen`), neon strips `NeonPink` / `NeonTeal`, arcade carpet, pizza counter + menu board (canvas) at the right edge
- reads: the claw machine at Pizza Pete's, where the whole story is planted.

- sound: **`jingle`** (new: the machine's attract tune, machine on screen) from the 2a cut through 2b; `amb` kind `room_day` + `murmur` g 0.3 (arcade chatter).

### Line 3 - "Good news? Sky claws have a weak grip. They wobble, just like arcade claws." (10.07-13.79, voice 10.12-13.66)

- words: Good<sub>10.12</sub> news?<sub>10.34</sub> Sky<sub>10.80</sub> claws<sub>10.86</sub> have<sub>11.10</sub> a<sub>11.34</sub> weak<sub>11.44</sub> grip.<sub>11.60</sub> They<sub>11.96</sub> wobble,<sub>12.02</sub> just<sub>12.58</sub> like<sub>12.68</sub> arcade<sub>12.92</sub> claws.<sub>13.20</sub>
- look: `claw`, cold variant (steel-blue fill, the cloud lit from below: this is "the facts" voice, not the scare) · set: SQ sky -> AR (match cut)

**3a** · cut @ start (10.07) · **1.85 s** · WS low, looking up (object) · no face
- cam: P (5, 1.0, 10) -> L the claw (0, 17, 0), fov 40; rooftop ridges and the clock tower spire at the bottom edge for scale
- move: push 6 %, roll [0, -1.5]
- in frame: no one
- act / faces: the claw hangs and rattles as it rises; the prongs swing loose and floppy (`ProngA_Tip` second joint flopping, noise 2 Hz)
- props / dress: `cw_sky_claw`, cable, `cw_clock_tower` spire
- reads: "weak grip": the prongs flop about like a cheap toy.

**3b** · cut @ "they" (11.92) · **0.96 s** · MS of the claw (object), level · no face
- cam: P (6.5, 17, 5) in the air -> L hub (0, 16, 0), fov 40 (r 8.3: the whole claw, 5.2 u tall, fills ~85 % of the height)
- move: push 8 %
- in frame: no one
- act / faces: the whole claw wobbles side to side (hub roll +-6 deg), the cable twanging
- props / dress: `cw_sky_claw`, cloud underside behind
- reads: "they wobble."

**3c** · cut @ "arcade" (12.88) · **0.91 s** · insert (match cut): the mini claw, same composition as 3b · no face
- cam: fr ARC · L `MiniClaw` hub · arel 0 · e 0 · r 0.65 · fov 40 (the 1/13-scale claw framed exactly like 3b)
- move: push 8 %
- in frame: no one
- act / faces: the little claw wobbles the same way inside the glass
- props / dress: `cw_claw_machine` interior (`MiniClaw`, gantry rails, LED strip `NeonTeal`), bears soft below
- reads: the sky claw IS an arcade claw: same shape, same wobble.

- sound: **`rattle`** (new: claw metal rattle) in 3a and 3b (claw on screen), g 0.25 in 3c (the mini claw on screen) + `jingle` low under 3c.

### Line 4 - "Last year it missed every kid and dropped a cow on the school roof. The cow was fine." (13.79-17.20, voice 13.84-17.07)

- words: Last<sub>13.84</sub> year<sub>14.04</sub> it<sub>14.18</sub> missed<sub>14.26</sub> every<sub>14.42</sub> kid<sub>14.68</sub> and<sub>14.94</sub> dropped<sub>15.12</sub> a<sub>15.34</sub> cow<sub>15.48</sub> on<sub>15.62</sub> the<sub>15.74</sub> school<sub>15.82</sub> roof.<sub>16.00</sub> The<sub>16.32</sub> cow<sub>16.42</sub> was<sub>16.56</sub> fine.<sub>16.74</sub>
- look: `claw` + `CUR.memory` (the closest flashback grade: warm, soft, a little faded = "last year") · set: SQ by the school (last year)

**4a** · cut @ start (13.79) · **1.29 s** · FS group, low (kids ~6 % heads) · no face
- cam: P (6, 0.9, 12) -> L (-2, 2.5, -2), fov 44; the camera pans with the swing
- move: pan 10 deg left with the claw, roll [0, 2]
- in frame: 8 kids in (unbuttered) yellow raincoats (`av_crowd_*` kid bodies) ducking in a scatter on the cobbles
- act / faces: the claw swings low through frame like a wrecking ball, the kids duck (crouch clip, staggered springs) and it misses every one; faces `scared` -> `happy` as it passes
- props / dress: `cw_sky_claw`, `cw_raincoat_kid` (no butter gloss: last year), cobbles, a `st_lamp_classic`
- reads: it swung at the kids and missed all of them.

**4b** · cut @ "dropped" (15.08) · **1.20 s** · WS (place + object) · no face
- cam: P (-6, 2, -4) on the square -> L the school roof (-20, 9.5, -20), fov 40 (lens 21 u from the school, the plaza between is empty)
- move: push 6 %
- in frame: no one
- act / faces: the claw comes over the school holding a cow by her back (`ClawGrab`), wobbles, lets go; the cow flops onto the flat roof
- props / dress: `cw_school` (flat tar-and-gravel roof, parapet, vents, "SCHOOL" sign), `cw_cow`, `cw_sky_claw`
- reads: it dropped a COW on the school roof.

**4c** · cut @ "the" (#1) (16.28) · **0.92 s** · MS of the cow (animal face ~13 %), level · head cow **13 %**
- cam: P (-15.5, 10.8, -15.5) on the next roof's ridge (the lens is above the parapet, nothing between) -> L the cow's head (-20, 11.2, -19.6), fov 40, r 6
- move: push 8 %
- in frame: the cow
- act / faces: the cow stands up, shakes her head, chews (`Jaw` loop), blinks at the lens on "fine"
- props / dress: `cw_cow`, roof vents, AC box, skylight, parapet; the claw rising away at the frame top
- reads: the cow was fine. It is funny, not scary.

- sound: `kids` (shrieks, kids on screen) + **`whoosh`** as the claw swings (on screen) in 4a; `rattle` in 4b; `clunk` g 0.8 when the cow lands on "roof" (roof on screen in 4b); **`moo`** (new) on "fine" (cow on screen, 4c).

### Line 5 - "On Claw Day, moms smear butter on our raincoats, so we're too slippery to grab." (17.20-21.23, voice 17.25-21.11)

- words: On<sub>17.25</sub> Claw<sub>17.41</sub> Day,<sub>17.65</sub> moms<sub>18.17</sub> smear<sub>18.37</sub> butter<sub>18.63</sub> on<sub>18.81</sub> our<sub>19.01</sub> raincoats,<sub>19.13</sub> so<sub>19.81</sub> we're<sub>19.97</sub> too<sub>20.15</sub> slippery<sub>20.29</sub> to<sub>20.59</sub> grab.<sub>20.79</sub>
- look: `office` (bright kitchen day: warm window key, crisp) · set: KI kitchen (any Claw Day: how it works)

**5a** · cut @ start (17.20) · **0.93 s** · insert (sign): the calendar · no face
- cam: fr KIT · L calendar (-2.6, 2.7, -6.45) · arel 0 · e -6 · r 2.6 · fov 36 (frame 1.7 u; the 0.9 x 1.2 page fills it)
- move: push 10 %
- in frame: no one
- act / faces: -
- props / dress: CLAW DAY calendar (canvas `poster()`): a month page, one date ringed in red marker with "CLAW DAY!!" and a drawn claw; kids' drawings around; the window edge with morning light
- reads: Claw Day is a date everybody in town marks.

**5b** · cut @ "moms" (18.13) · **2.12 s** · MS (Mom), low across the table · head mom **14 %**
- cam: fr KIT · P (2.6, 1.5, 3.6) inside the room (front wall hidden) -> L mom.head (0.4, 2.35, -1.7), fov 40, r 5.2 (Mom's head is 16 % bigger than Daniel's)
- move: push 8 %
- in frame: Mom at the table
- act / faces: Mom (`av2_mom`) smears butter over a yellow raincoat laid flat with big strokes of the spatula, humming; face `happy`
- props / dress: `cw_raincoat_flat` (`Butter` layer on, glossy), `cw_butter_tub` (`Full`), `cw_spatula`, `bt2_kitchen_table`, `bt2_kitchen_counter` + window behind, `bt2_raincoat_hook`
- reads: moms butter the raincoats.

**5c** · cut @ "slippery" (20.25) · **0.98 s** · insert (hand + coat), low across the table top · no face
- cam: fr KIT · L coat chest (0.6, 1.5, -1.3) · arel 25 · e -8 · r 2.4 · fov 38 (frame ~1.6 u)
- move: push 10 %
- in frame: Mom's hand only
- act / faces: Mom pinches the coat to test it: her fingers squirt off the glossy fabric (spring pop) and she laughs
- props / dress: `cw_raincoat_flat` gloss streaks catching the bloom, butter blobs
- reads: a buttered coat is too slippery to grab.

- sound: **`squeak`** (new: buttery squeak) on the spatula strokes in 5b and on the slip in 5c at "grab" (coat on screen); `amb` kind `room_day`.

### Line 6 - "Kyle eats twelve hot dogs for breakfast, so he's too heavy to lift." (21.23-24.36, voice 21.29-24.23)

- words: Kyle<sub>21.29</sub> eats<sub>21.45</sub> twelve<sub>21.68</sub> hot<sub>21.93</sub> dogs<sub>22.18</sub> for<sub>22.45</sub> breakfast,<sub>22.62</sub> so<sub>23.14</sub> he's<sub>23.27</sub> too<sub>23.45</sub> heavy<sub>23.57</sub> to<sub>23.75</sub> lift.<sub>23.95</sub>
- look: `morning` (outdoor: closest's low gold sun from the north-west, dawn sky) · set: PO Kyle's front yard (across the main street)

**6a** · cut @ start (21.23) · **1.87 s** · MS (Kyle), low across the table · head kyle **14 %**
- cam: P (9.1, 1.3, 39.0) on the sidewalk -> L kyle.head (12.4, 2.0, 41.6), fov 44, r 4.5 (Kyle's head ~10 % bigger than Daniel's); the plate tower in the right foreground
- move: push 8 %
- in frame: Kyle at the picnic table, facing the sun (north-west)
- act / faces: Kyle (`av7_kyle`, backpack on) crams a hot dog in two bites, cheeks puffed (`f_puff`), reaches for the next
- props / dress: `fs_picnic_table`, `cw_hotdogs` (a hot dog in his hand, the leaning tower of 12 plates, ketchup and mustard bottles), `house_b` porch + `st_picket_fence` + `cl_bike` behind
- reads: Kyle eats a mountain of hot dogs.

**6b** · cut @ "so" (23.11) · **1.25 s** · FS low (Kyle full figure) · head kyle **9 %**
- cam: P (9.6, 0.5, 35.8) -> L (12.4, 1.2, 41.6), fov 44, r 6.4
- move: push 6 %
- in frame: Kyle
- act / faces: he heaves himself up off the bench; the bench end bows and creaks; he pats his belly and burps on "lift" (face `happy`)
- props / dress: `fs_picnic_table` (bench `Bend` or a small rotation), plate tower
- reads: he is too heavy to lift: that is his Claw Day trick.

- sound: `creak` g 0.6 on "heavy" (the bench, on screen); **`burp`** (new) on "lift" (Kyle on screen); `amb` kind `day` (morning birds).

### Line 7 - "Me? I'm the most careful kid in town. I wear a helmet to eat cereal." (24.36-27.39, voice 24.41-27.26)

- words: Me?<sub>24.41</sub> I'm<sub>24.54</sub> the<sub>24.66</sub> most<sub>24.75</sub> careful<sub>24.89</sub> kid<sub>25.12</sub> in<sub>25.34</sub> town.<sub>25.50</sub> I<sub>25.82</sub> wear<sub>25.91</sub> a<sub>26.07</sub> helmet<sub>26.18</sub> to<sub>26.34</sub> eat<sub>26.55</sub> cereal.<sub>26.70</sub>
- look: `office` (kitchen morning) · set: KI kitchen

**7a** · cut @ start (24.36) · **1.79 s** · MS (Daniel), low across the table · first time we meet him · head dan **14 %** · Daniel readable
- cam: fr KIT · P (0.9, 1.45, 2.6) (inside the room) -> L dan.head (0.6, 1.95, -2.0) (he sits on the far side facing +Z), fov 40, r 4.6; the cereal box and bowl in the lower foreground
- move: push 8 %
- in frame: Daniel at the table, window behind him
- act / faces: he sits up very straight in a bike helmet, glasses, blue hoodie, holding the spoon like a scalpel; face `normal` -> `happy` (proud) on "careful"
- props / dress: `cw_bike_helmet` (orange, strap clear of the glasses), `cw_cereal` (bowl, spoon, box), `bt2_kitchen_table` (check runner, milk jug), `cw_kitchen_chair`; the window and counter behind
- reads: this is Daniel, the narrator: glasses, blue hoodie, the careful kid.

**7b** · cut @ "helmet" (26.14) · **1.25 s** · MCU (Daniel), side 3/4, low · head dan **18 %** · Daniel readable
- cam: fr KIT · L dan.head · arel 55 (his left) · e -6 · r 3.8 · fov 36
- move: push 6 %, roll [0, 1]
- in frame: Daniel
- act / faces: the spoon rises with ONE cereal ring, very slowly, to his mouth; he checks the strap; face `normal`
- props / dress: helmet, spoon, bowl
- reads: he wears a helmet to eat cereal (a joke now; it pays off at 36-37).

- sound: `amb` kind `room_day`; a tiny `chime` g 0.2 (spoon on the bowl, on screen) on "cereal".

### Line 8 - "My little sister, Mia, is not careful." (27.39-29.39, voice 27.44-29.26)

- words: My<sub>27.44</sub> little<sub>27.58</sub> sister,<sub>27.72</sub> Mia,<sub>28.26</sub> is<sub>28.60</sub> not<sub>28.68</sub> careful.<sub>28.86</sub>
- look: `office` · set: KI kitchen (full room)

**8a** · cut @ start (27.39) · **1.25 s** · MS -> FS tracking (Mia), low · head mia **11 %**
- cam: fr KIT · trk mia · P (4.2, 1.3, 4.6) -> L mia.head, fov 44, r 4.6 at mid-shot (5.2 -> 4.0 as she runs at us across the clear floor run)
- move: pan 15 deg with her, push 6 %
- in frame: Mia; Daniel small at the table behind (helmet)
- act / faces: Mia (`av2_sophie`, own yellow striped tee) runs through with a pizza slice in her mouth, grinning (`happy`); Daniel's head turns to follow her
- props / dress: `cw_pizza_slice` in her mouth, `cw_kitchen_chair`, `cw_fridge` with drawings (one of a claw), rug
- reads: this is Mia, his little sister.

**8b** · cut @ "not" (28.64) · **0.75 s** · FS low (Mia in the air) · head mia **9 %**
- cam: fr KIT · P (-0.5, 0.6, 5.0) on the floor line -> L (-3.0, 1.6, 1.6), fov 44, r 6
- move: push 6 %
- in frame: Mia; Daniel behind (head ~5 %, flinching)
- act / faces: she jumps off a kitchen chair, arms out (`fall` clip, `armsUp` 0.6) and lands in a crouch; Daniel flinches (`shock`)
- props / dress: `cw_kitchen_chair` (tips back), the clear floor
- reads: she is NOT careful.

- sound: `step` s wood run (Mia on screen) in 8a; `bodyfall` g 0.4 on her landing (on screen) at the end of 8b; `creak` (chair) on "not".

### Line 9 - "All year, she spent my quarters on the claw machine at Pizza Pete's." (29.39-32.61, voice 29.44-32.48)

- words: All<sub>29.44</sub> year,<sub>29.56</sub> she<sub>29.96</sub> spent<sub>30.06</sub> my<sub>30.26</sub> quarters<sub>30.48</sub> on<sub>30.74</sub> the<sub>30.94</sub> claw<sub>31.04</sub> machine<sub>31.22</sub> at<sub>31.56</sub> Pizza<sub>31.82</sub> Pete's.<sub>32.04</sub>
- look: `day` (golden: Pizza Pete's from outside) -> `arcade` · set: SQ west side (Pizza Pete's facade) -> AR

**9a** · cut @ start (29.39) · **1.05 s** · WS (place), low · no face
- cam: P (-12, 1.2, 4) on the square -> L the sign (-26, 7, -1), fov 44 (lens 14 u from the facade, open cobbles between)
- move: push 8 %
- in frame: two townsfolk walking past (small)
- act / faces: the neon claw icon on the sign blinks; the arcade windows glow
- props / dress: `cw_pizza_petes` (sign "PIZZA PETE'S" + "ARCADE", the neon claw icon, striped awning, bistro tables, sandwich board), `st_lamp_classic`, `fs_banner_pole` (no banner yet)
- reads: Pizza Pete's is on the town square (we will see this sign again behind Mia at 46).

**9b** · cut @ "quarters" (30.44) · **2.17 s** · OTS (Daniel) -> MS Mia · two-shot near-far, then follow her hand to the slot · head mia **13 %** · OTS
- cam: fr ARC · P behind Daniel's right shoulder (-1.4, 2.1, -0.6) -> L mia.head (-4.0, 1.75, -2.1), fov 40, r 4.1 (his hood and shoulder soft in the right edge)
- move: push 10 %, pan 12 deg left with her hand (the coin slot enters frame left on "machine")
- in frame: Mia on the stool turned to Daniel, palm out; Daniel's shoulder, hood and one lens edge
- act / faces: Mia holds her palm out flat, calm (`normal`); Daniel sighs (shoulders drop, spring) and drops a quarter into it; she turns and feeds it into the coin slot (`GlowCoin` lights) on "machine" without looking at him
- props / dress: `cw_stool`, `cw_quarter`, `cw_claw_machine` (`CoinSlot` plate "25c", glowing marquee) behind her
- reads: all year, she took Daniel's quarters and fed them to the claw machine.

- sound: `amb` day + `murmur` low (square) in 9a; in the arcade **`clink`** (new; the same sample as the cloud's CLINK, g 0.5) on "machine" (the slot in frame at the end of 9b), `jingle` from the 9b cut.

### Line 10 - "The prizes were teddy bears in tiny hoodies." (32.61-34.76, voice 32.66-34.62)

- words: The<sub>32.66</sub> prizes<sub>32.80</sub> were<sub>33.04</sub> teddy<sub>33.28</sub> bears<sub>33.50</sub> in<sub>33.70</sub> tiny<sub>33.92</sub> hoodies.<sub>34.18</sub>
- look: `arcade` (the machine's own teal LED light inside the glass) · set: AR inside the claw machine

**10a** · cut @ start (32.61) · **2.14 s** · insert (prizes), medium, through the glass · no face
- cam: fr ARC · L prize pile (-4.0, 1.45, -3.6) · arel 0 · e 6 (a touch above, looking into the pile) · r 3.0 · fov 38 -> ends on the hero bear (red hoodie) centred (frame 2.1 -> 1.8 u: each 0.3 u bear is ~15 % of the height)
- move: push 15 % (held reveal, 2.1 s)
- in frame: no one
- act / faces: the pile is still; the mini claw's shadow drifts over it
- props / dress: `cw_bear` x25-30 instanced (`HoodiePaint` red, green, orange, purple, yellow; `Fur` tan / brown / cream); the hero bear in a red hoodie with the hood up on its back; glass edge highlight
- reads: the prizes are teddy bears wearing tiny HOODIES (hoods!).

- sound: `jingle` low (machine on screen).

### Line 11 - "She never won one. Not once. And she never cried." (34.76-37.13, voice 34.80-37.00)

- words: She<sub>34.80</sub> never<sub>34.97</sub> won<sub>35.15</sub> one.<sub>35.33</sub> Not<sub>35.69</sub> once.<sub>35.82</sub> And<sub>36.19</sub> she<sub>36.28</sub> never<sub>36.38</sub> cried.<sub>36.60</sub>
- look: `arcade` (pink marquee glow on Mia's face) · set: AR the claw machine

**11a** · cut @ start (34.76) · **1.39 s** · insert (screen + claw), medium · no face
- cam: fr ARC · L screen (-4.0, 2.55, -2.9) · arel -15 · e -10 · r 3.2 · fov 38 (frame ~2.2 u: the screen and the glass box under it)
- move: push 8 %
- in frame: no one
- act / faces: the screen flashes "TRY AGAIN" twice; the mini claw comes up empty
- props / dress: `cw_claw_machine` `Screen` canvas, `MiniClaw` closed on nothing
- reads: she never won one.

**11b** · cut @ "and" (36.15) · **0.98 s** · MCU (Mia) THROUGH the glass box, from behind the machine · head mia **15 %**
- cam: fr ARC · P (-4.0, 1.8, -6.0) behind the free-standing machine (2 u in front of the back wall; `GlassBack` hidden for this shot) -> L mia.head (-4.0, 1.75, -2.1), fov 40, r 3.9; bears blurred along the bottom, the mini claw hanging at the top
- move: push 6 %
- in frame: Mia, framed by the glass box
- act / faces: calm, eyes locked on the claw, following it (lookAt `MiniGrab`); no tears; face `normal` (or `f_watch` if made)
- props / dress: the prize pile in the foreground, `NeonTeal` strips round the glass
- reads: she never cried: she was WATCHING the claw (clue).

- sound: **`buzzer`** (new) on "one#0" (machine screen on screen, 11a); `jingle` under.

### Line 12 - "Sometimes the claw grabbed a bear by its hood, and the bear slid right out. Arms up." (37.13-40.89, voice 37.18-40.76)

- words: Sometimes<sub>37.18</sub> the<sub>37.50</sub> claw<sub>37.72</sub> grabbed<sub>37.92</sub> a<sub>38.20</sub> bear<sub>38.34</sub> by<sub>38.48</sub> its<sub>38.70</sub> hood,<sub>38.82</sub> and<sub>39.02</sub> the<sub>39.30</sub> bear<sub>39.38</sub> slid<sub>39.56</sub> right<sub>39.80</sub> out.<sub>40.00</sub> Arms<sub>40.42</sub> up.<sub>40.59</sub>
- look: `arcade` (teal LED key inside the glass) · set: AR inside the claw machine (KEY CLUE)

**12a** · cut @ start (37.13) · **2.39 s** · insert (the grab), medium, through the front glass · no face
- cam: fr ARC · L `MiniGrab` (-3.9, 1.7, -3.6) · arel 0 · e -4 · r 2.0 · fov 38 (frame ~1.4 u: the claw, the hero bear and the pile under it)
- move: push 10 %
- in frame: no one
- act / faces: the mini claw drops, one prong hooks the red bear BY ITS HOOD (`HoodGrab`), lifts it; the claw wobbles
- props / dress: `cw_bear` (hero, red hoodie), `MiniClaw`, pile
- reads: the claw grabs the bear by its hood.

**12b** · cut @ "slid" (39.52) · **1.37 s** · **ECU insert 1 of 3** (the slip) · no face · **ECU**
- cam: fr ARC · L the bear's chest · arel 10 · e 0 · r 1.0 -> 1.15 · fov 34 (frame ~0.6 -> 0.7 u)
- move: push 6 % to "out", then PULL-OUT 12 % on "Arms" (the empty hoodie enters the top of the frame)
- in frame: no one
- act / faces: the bear slides down out of its hoodie, both arms going straight up over its head (`ArmL` / `ArmR`), and drops free on "Arms", arms still up (pose held); the EMPTY tiny hoodie stays hanging in the claw at the frame top
- props / dress: `cw_bear` hero (fur, stitching and hoodie hem must hold up at full frame)
- reads: the bear slides right OUT of its hoodie, arms up; the claw keeps only the hoodie.

- sound: `rattle` g 0.25 (mini claw wobble, on screen) on "hood"; `swish` g 0.4 on "slid" (bear on screen); `hit` g 0.2 (the bear lands on the pile, on screen) on "up".

### Line 13 - "Mia clapped like it was her birthday." (40.89-42.45, voice 40.94-42.32)

- words: Mia<sub>40.94</sub> clapped<sub>41.12</sub> like<sub>41.36</sub> it<sub>41.52</sub> was<sub>41.62</sub> her<sub>41.74</sub> birthday.<sub>41.88</sub>
- look: `arcade` · set: AR beside the machine

**13a** · cut @ start (40.89) · **1.56 s** · two-shot near-far: Mia MS (near) + Daniel (far), low · head mia **14 %** · Daniel readable
- cam: fr ARC · P (-5.6, 1.4, -2.9) beside the machine, at its left front corner, looking out into the room -> L mia.head (-4.0, 1.75, -2.1) (she has turned on her stool to clap), fov 44, r 3.6; Daniel 2.4 u behind her: head ~9 %, readable
- move: push 8 %, roll [0, 1.5]
- in frame: Mia (near), Daniel (far, standing), cabinets and neon behind both
- act / faces: Mia claps and bounces on the stool, delighted (`happy`); Daniel facepalms (hand to brow, then slides down his face; face `sad`)
- props / dress: `cw_stool`, `cw_arcade_cabinet` x2 glowing, prize counter shelves
- reads: she CHEERS when the bear escapes (odd, and funny).

- sound: **`clap`** (new, optional; Mia on screen) on "clapped" and "birthday"; `jingle`.

### Line 14 - ""Mia, you're cheering for the BEAR? That was my lunch money!"" (42.45-44.81, voice 42.50-44.56)

- words: "Mia,<sub>42.50</sub> you're<sub>42.80</sub> cheering<sub>42.94</sub> for<sub>43.16</sub> the<sub>43.36</sub> BEAR?<sub>43.46</sub> That<sub>43.66</sub> was<sub>43.74</sub> my<sub>43.88</sub> lunch<sub>44.06</sub> money!"<sub>44.24</sub>
- look: `arcade` (pink neon behind Daniel) · set: AR

**14a** · cut @ start (42.45) · **1.17 s** · MS (Daniel), low · head dan **14 %** · Daniel readable · **CRASH**
- cam: fr ARC · P (-0.4, 1.4, 1.6) (open front half) -> L dan.head (-2.6, 2.05, -1.6), fov 40, r 4.5 · **CRASH 0.25** crashAt "BEAR"
- move: CRASH 0.25 on "BEAR" (head ~14 % -> ~18 %)
- in frame: Daniel; Mia's shoulder at the left edge
- act / faces: he turns on her, talking (`talk` on his quoted words), face `f_c_angry_open`; on "BEAR" he pulls both hoodie pockets inside out (pop)
- props / dress: `cw_pockets` (white linings out), cabinets behind
- reads: he is annoyed: she cheered for the BEAR, with his money.

**14b** · cut @ "that" (43.62) · **1.19 s** · OTS (Daniel) -> MS Mia · head mia **14 %** · OTS
- cam: fr ARC · P behind Daniel's left shoulder (-2.2, 2.15, -0.9) -> L mia.head, fov 44, r 3.6 (his empty pocket lining soft in the foreground)
- move: push 6 %
- in frame: Mia, Daniel's shoulder + pocket
- act / faces: Mia does not look at him: eyes still on the claw, she just holds her palm up for another quarter (`normal`)
- props / dress: `cw_claw_machine` glow on her face
- reads: she does not care about winning; she just wants to keep watching (clue).

- sound: `jingle` under; no object cue.

### Line 15 - "On Claw Day morning, Mom only had enough butter for one raincoat." (44.81-47.82, voice 44.86-47.69)

- words: On<sub>44.86</sub> Claw<sub>45.02</sub> Day<sub>45.20</sub> morning,<sub>45.38</sub> Mom<sub>46.02</sub> only<sub>46.14</sub> had<sub>46.30</sub> enough<sub>46.50</sub> butter<sub>46.68</sub> for<sub>46.90</sub> one<sub>47.10</sub> raincoat.<sub>47.26</sub>
- look: `office` -> dimming (the cloud is out there: the window light goes from gold to violet during the line) · set: KI kitchen, Claw Day morning

**15a** · cut @ start (44.81) · **1.17 s** · WS (place) through the kitchen window · no face
- cam: fr KIT · P (1.2, 1.8, 4.6) -> L the window (0.5, 2.6, -6.5), fov 44 (the whole back wall: window, calendar with today ringed, counter)
- move: push 8 %
- in frame: Mom from behind at the counter (left)
- act / faces: outside the window the dark cloud sits over the rooftops of the town (backdrop: `outsideBackdrop` + a cloud card); the sunlight on the counter dims
- props / dress: window, CLAW DAY calendar (today ringed), `bt2_kitchen_counter`, `cw_fridge`
- reads: it is Claw Day, and the cloud is already over the town.

**15b** · cut @ "mom" (45.98) · **1.08 s** · MS (Mom), low · head mom **14 %**
- cam: fr KIT · P (-1.4, 1.6, 0.6) -> L mom.head (-0.4, 2.35, -4.4) (at the counter, turned to us), fov 40, r 5.2
- move: push 8 %
- in frame: Mom
- act / faces: she scrapes the empty butter tub with the spatula, turns it to show it is empty; face `worried`
- props / dress: `cw_butter_tub` (`Empty`), `cw_spatula`, counter
- reads: there is almost no butter left.

**15c** · cut @ "one" (47.06) · **0.76 s** · insert (prop), high 45 deg · no face
- cam: fr KIT · L the coat on the table (0.4, 1.4, -1.2) · e 45 · r 3.0 · fov 40 (frame ~2.2 u)
- move: push 10 %
- in frame: no one
- act / faces: ONE small buttered raincoat laid on the table, shining; the empty tub tipped beside it
- props / dress: `cw_raincoat_flat` (kid size, `Butter`), `cw_butter_tub` `Empty`
- reads: enough for ONE raincoat.

- sound: **`scrape`** (new, optional: spatula in the tub; else `squeak` g 0.4) in 15b (tub on screen); `clunk` g 0.5 (tub set down) in 15c (on screen); `amb` room_day; `rumble` g 0.2 (far thunder) in 15a (the cloud on screen through the window).

### Line 16 - "Mom looked at me. I looked at Mia." (47.82-49.28, voice 47.87-49.15)

- words: Mom<sub>47.87</sub> looked<sub>48.01</sub> at<sub>48.17</sub> me.<sub>48.27</sub> I<sub>48.49</sub> looked<sub>48.57</sub> at<sub>48.73</sub> Mia.<sub>48.85</sub>
- look: `office`, violet window light · set: KI kitchen

**16a** · cut @ start (47.82) · **1.46 s** · OTS (Daniel, near) -> MS Mom (far), then Daniel turns into profile · head mom **13 %** · Daniel readable · OTS
- cam: fr KIT · P behind Daniel's right shoulder, a little wide of it (2.0, 2.1, 1.6) -> L mom.head (-0.6, 2.35, -3.4), fov 44, r 4.9; Mia at the table in the lower left (back to us, eating)
- move: push 8 %, pan 6 deg left onto Mia on "Mia"
- in frame: Mom (far, facing us), Daniel (near, shoulder and then his profile with glasses), Mia (lower left)
- act / faces: Mom looks at Daniel, a sad "you know what I mean" look (`sad`); on "I" Daniel turns his head down to Mia (profile: glasses and his face read), `worried` -> `normal` on "Mia"; Mia eats cereal happily
- props / dress: the buttered coat on the table between them, `cw_cereal`
- reads: Mom looks at Daniel (the coat should be his); he looks at Mia: he will give it to her.

- sound: `amb` room_day; spoon `chime` g 0.15 (Mia's spoon, on screen) on "Mia".

---

## Act 2 - lines 17-33 (the coat, the pact, Claw Day: try one, try two, the last try, grabbed by the hood)

### Line 17 - "I zipped her into it. She squirted out of my hands like soap." (49.28-51.68, voice 49.33-51.55)

- words: I<sub>49.33</sub> zipped<sub>49.41</sub> her<sub>49.63</sub> into<sub>49.71</sub> it.<sub>49.91</sub> She<sub>50.23</sub> squirted<sub>50.33</sub> out<sub>50.59</sub> of<sub>50.79</sub> my<sub>50.91</sub> hands<sub>51.01</sub> like<sub>51.19</sub> soap.<sub>51.33</sub>
- look: `office`, the cloud light (violet-grey window, warm ceiling lamp `prac` on) · set: KI kitchen (clear floor run)

**17a** · cut @ start (49.28) · **0.91 s** · MS two-shot (Daniel kneeling + Mia), low side · head dan **14 %** · Daniel readable
- cam: fr KIT · P (3.3, 1.3, 4.3) -> L between their heads (-0.4, 1.8, 2.4), fov 40, r 4.5 (Daniel kneeling: his head level with Mia's)
- move: push 8 %
- in frame: Daniel kneeling, Mia standing, both in profile 3/4
- act / faces: he zips the yellow raincoat up to her chin (`Zip` 0 -> 1), careful as always (`normal`); she wriggles, giggling (`happy`)
- props / dress: `cw_raincoat_kid` on Mia (`Butter` on: glossy), `Zip` pull
- reads: he puts the one buttered coat on Mia.

**17b** · cut @ "she" (50.19) · **1.49 s** · FS low on the floor, tracking (Mia) · head mia **11 %**
- cam: fr KIT · trk mia · P (-4.6, 0.55, 4.4) at floor level -> L mia.head as she skids from (-0.4, 0, 2.4) toward (-4.0, 0, 2.6), fov 44, r 4.5 at mid-shot (5.4 -> 3.6)
- move: pan 20 deg with her, push 6 %
- in frame: Mia skidding at us; Daniel's empty hands and knees behind
- act / faces: she squirts out of his grip like a bar of soap and skids across the floor on her bottom (`sit` + slide), giggling (`happy`); his hands close on nothing (`shock`)
- props / dress: plank floor + rug (the rug bunches), raincoat gloss streaks
- reads: the butter works: she is impossible to hold.

- sound: `swish` g 0.4 (zip, on screen) on "zipped"; **`squeak`** on "squirted" + a 0.8 s slide `swish` (Mia on screen); `amb` room_day.

### Line 18 - "I just wore my blue hoodie." (51.68-52.95, voice 51.73-52.82)

- words: I<sub>51.73</sub> just<sub>51.83</sub> wore<sub>51.95</sub> my<sub>52.15</sub> blue<sub>52.33</sub> hoodie.<sub>52.51</sub>
- look: `office` (hall: the warm ceiling lamp on Daniel, the front door's window violet) · set: KI doorway to the hall (coat rack, front door)

**18a** · cut @ start (51.68) · **1.27 s** · MS two-shot: Daniel MS + Mia (near, lower right), low · head dan **14 %** · Daniel readable · **CRASH**
- cam: fr KIT · P (-3.6, 1.5, 4.2) -> L dan.head (-6.6, 2.05, 0.8) (at the hall doorway), fov 40, r 4.6 · **CRASH 0.20** crashAt "blue" (head ~14 % -> ~17 %)
- move: push 4 %, CRASH 0.20 on "blue"
- in frame: Daniel; Mia gleaming in the lower right
- act / faces: he pulls the hood of his plain blue hoodie up (`HoodUp`, pop) and shrugs (both shoulders up, spring); face `normal`
- props / dress: `cw_hood_dan` `HoodUp`, `in_coat_rack` (Mom's coat, an umbrella), `door` with a glass pane, `in_shoe_rack`
- reads: no butter left for him: just his blue hoodie, with a HOOD.

- sound: `swish` g 0.4 (the hood going up, on screen) on "blue".

### Line 19 - "I held her slippery hand. "Stay next to me, and nothing grabs you."" (52.95-56.15, voice 53.00-55.70)

- words: I<sub>53.00</sub> held<sub>53.10</sub> her<sub>53.28</sub> slippery<sub>53.42</sub> hand.<sub>53.70</sub> "Stay<sub>54.16</sub> next<sub>54.26</sub> to<sub>54.42</sub> me,<sub>54.60</sub> and<sub>54.88</sub> nothing<sub>54.96</sub> grabs<sub>55.14</sub> you."<sub>55.40</sub>
- look: `claw`, gold variant ("storm gold": the low sun still on them, the dark cloud building over the town behind) · set: PO Daniel's porch (`house_d`, main street)

**19a** · cut @ start (52.95) · **1.17 s** · MS two-shot side-on, low · head dan **11 %** · Daniel readable
- cam: P (-1.6, 1.6, 52.4) on the front lawn / sidewalk -> L between their heads (-6.2, 2.3, 50.6), fov 44, r 5.0 (porch rail below the lens line: the lens is 0.7 above the deck height, outside the rail)
- move: push 8 %
- in frame: Daniel kneeling (facing north), Mia standing in her yellow coat (facing south); the street and the cloud over the square's roofs at the end of it
- act / faces: he holds her slippery hand with both of his, serious (`normal`); her hand slips a little, he re-grips
- props / dress: `house_d` porch (deck, rail, posts, door, welcome mat, `in_plant_pot`), `st_postbox`, `cl_bike` on the lawn, `st_picket_fence`
- reads: he makes his little sister a promise.

**19b** · cut @ "stay" (54.12) · **0.80 s** · OTS (Mia) -> MCU Daniel · head dan **17 %** · Daniel readable · OTS
- cam: P behind Mia's left shoulder, just past the porch end, above the rail (-5.8, 2.3, 47.4) -> L dan.head (-6.2, 2.2, 51.2), fov 40, r 3.8 (if the porch is shorter, the lens stands on the lawn past its end: never behind a post)
- move: push 6 %
- in frame: Daniel; Mia's glossy yellow hood soft in the left foreground
- act / faces: "Stay next to me": he says it (`talk`), serious; a `warm` bounce 2.5 on his face (he faces north, the key is behind him)
- props / dress: porch door behind him
- reads: the pact: "Stay next to me, and nothing grabs you."

**19c** · cut @ "nothing" (54.92) · **1.23 s** · OTS (Daniel) -> MS Mia · head mia **13 %** · OTS
- cam: P behind Daniel's right shoulder (-5.6, 2.5, 54.2) -> L mia.head (-6.2, 2.5, 50.0), fov 40, r 4.2
- move: push 6 %
- in frame: Mia; Daniel's blue hood in the right foreground; the main street and THE CLOUD over the rooftops behind her
- act / faces: Mia nods, calm (`normal`)
- props / dress: the street: lamps, fences, the houses across, `cw_storm_cloud` far away over the square
- reads: she trusts him; the cloud is waiting behind her.

- sound: `amb` kind `dusk` (wind) ; `rumble` g 0.3 on "grabs" (the cloud on screen in 19c).

### Line 20 - "At noon, we all waited by the fountain. The sky went dark." (56.15-58.93, voice 56.20-58.80)

- words: At<sub>56.20</sub> noon,<sub>56.32</sub> we<sub>56.76</sub> all<sub>56.92</sub> waited<sub>57.08</sub> by<sub>57.28</sub> the<sub>57.46</sub> fountain.<sub>57.58</sub> The<sub>58.00</sub> sky<sub>58.06</sub> went<sub>58.22</sub> dark.<sub>58.42</sub>
- look: `day` -> `claw` inside the line (the cloud swirls over the sun on "dark") · set: SQ town square, noon

**20a** · cut @ start (56.15) · **0.57 s** · insert (clock), low · no face
- cam: L the clock face of `cl_square_clock` (-6.5, 8.6, -8.5) · arel 0 (face-on from the fountain side) · e -14 · r 4.4 · fov 36 (the 2 u face fills ~70 % of the width)
- move: push 10 %
- in frame: no one
- act / faces: the minute hand clicks from 11:59 to 12:00 on "noon" (`MinuteHand` spring)
- props / dress: `cl_square_clock` (hands set in code), the cloud edge behind it, sunlit
- reads: it is noon.

**20b** · cut @ "we" (56.72) · **1.24 s** · WS (place + crowd), low from the fountain basin · head dan **6 %**
- cam: P (2.6, 1.3, 2.4) inside the basin over the water (station B, south-east side) -> L (-4.2, 2.0, -4.2), fov 48, r 9.6 (Daniel ~6 %, the whole crowd wall readable)
- move: push 6 %
- in frame: the crowd on the north-west steps and plaza: ~40, kids in shiny yellow raincoats in front, adults behind; Daniel (blue) and Mia (yellow) in the front row
- act / faces: everyone waits, looking up; kids fidget, a parent re-butters a sleeve
- props / dress: `cw_fountain` rim + water in the foreground, `cw_clock_tower`, `cw_school`, `cw_pizza_petes`, `fs_banner_pole` x2 ("CLAW DAY" canvas), `fs_lantern_string`, `fs_stall` (butter stall), `st_lamp_classic`, `st_bench_park`
- reads: the whole town waits by the fountain; Daniel is the only kid in blue.

**20c** · cut @ "the" (#1) (57.96) · **0.97 s** · WS low, looking up (sky) · no face
- cam: P (-2.0, 0.7, 3.0) on the south step -> L (-4, 26, -12) (past the clock tower spire), fov 44
- move: push 6 %, roll [0, 1.5]
- in frame: no one (crowd hands at the bottom edge)
- act / faces: the cloud's inner ring (`CloudSwirl`) turns across the sun; the light drops to the `claw` look over the shot (blend day -> claw in 0.6 s)
- props / dress: `cw_storm_cloud`, `cw_clock_tower`
- reads: the sky goes dark.

- sound: `tick` (the clock, on screen) on "noon"; `murmur` g 0.5 (crowd on screen) in 20b; `rumble` (cloud on screen) on "dark"; `amb` day -> dusk under the line.

### Line 21 - "Then, from the clouds: CLINK. Like a quarter going into a claw machine." (58.93-62.17, voice 58.98-62.04)

- words: Then,<sub>58.98</sub> from<sub>59.28</sub> the<sub>59.42</sub> clouds:<sub>59.54</sub> CLINK.<sub>60.22</sub> Like<sub>60.34</sub> a<sub>60.48</sub> quarter<sub>60.62</sub> going<sub>60.80</sub> into<sub>61.10</sub> a<sub>61.32</sub> claw<sub>61.44</sub> machine.<sub>61.58</sub>
- look: `claw` with the CLINK pulse (violet-white glow from the funnel on everything) · set: SQ

**21a** · cut @ start (58.93) · **1.65 s** · WS (sky) -> the funnel, low over the crowd · no face · **CRASH**
- cam: P (3.0, 1.6, 6.2) behind the south crowd -> L the funnel (0, 31, 0), fov 44 · **CRASH 0.35** crashAt "CLINK" (lands on `GlowSlot`)
- move: push 6 %, CRASH 0.35 on "CLINK"
- in frame: crowd heads (backs) at the bottom
- act / faces: the funnel turns in silence; on "CLINK" the slot-shaped glow (5 x 0.8 u) flashes white-violet like a coin slot, then the `GlowRing`; a point light lights the billows
- props / dress: `cw_storm_cloud` funnel, `GlowSlot`, `GlowRing`
- reads: everybody stares up; CLINK: a coin slot in the sky.

**21b** · cut @ "quarter" (60.58) · **0.82 s** · insert (match cut): the arcade coin slot · no face
- cam: fr ARC · L the coin slot (-3.7, 1.15, -2.9) · arel 20 · e -8 · r 2.6 · fov 38 (the same framing family as the end of 9b, tighter)
- move: push 10 %
- in frame: a hand
- act / faces: a quarter drops into the slot, `GlowCoin` flashes the same violet-white
- props / dress: `cw_claw_machine` coin slot, `cw_quarter`
- reads: exactly like a quarter going into a claw machine.

**21c** · cut @ "claw" (61.40) · **0.77 s** · MS wall of faces (Daniel in it), low from the basin · head dan **14 %** · Daniel readable
- cam: P (-1.75, 1.4, -0.75) inside the basin (station B) -> L dan.head (-5.2, 1.81, -3.6), fov 40, r 4.5; Mia beside him, kids' faces around, all lit by the violet pulse
- move: push 8 %
- in frame: Daniel, Mia, kids in raincoats, adults behind
- act / faces: faces tilt up (`scared`, `worried`); Daniel grabs Mia's sleeve
- props / dress: the fountain rim lip + water at the bottom edge
- reads: the game is starting, and they all know it.

- sound: **`clink`** (new) on "CLINK" (funnel on screen, 21a) + `zoom` 0.12 s before, `sting` **FLASH 2**; `clink` g 0.5 again in 21b (the coin slot on screen); `gasp` (crowd on screen) on "machine" in 21c; `rumble` under.

### Line 22 - "Try one." (62.17-62.79, voice 62.22-62.66)

- words: Try<sub>62.22</sub> one.<sub>62.40</sub>
- look: `claw` · set: SQ sky
- note: The TRY card is a `CUR.overlay` in the upper third (y 0.16-0.30 H), never in the caption band.

**22a** · cut @ start (62.17) · **0.62 s** · MS of the claw dropping (object), low · no face
- cam: P (1.5, 0.8, 5.0) -> L (0, 18, -1) (the claw comes straight down at the lens), fov 44
- move: push 15 % (with the drop)
- in frame: no one
- act / faces: the claw drops fast out of the funnel, prongs open; card "TRY 1" punches in (white, pop spring 0.85 -> 1)
- props / dress: `cw_sky_claw`, cable; overlay card TRY 1
- reads: try one: it is coming down.

- sound: `whine` fast + `whoosh` (claw on screen).

### Line 23 - "It grabbed Kyle by his backpack." (62.79-64.52, voice 62.84-64.39)

- words: It<sub>62.84</sub> grabbed<sub>62.92</sub> Kyle<sub>63.18</sub> by<sub>63.50</sub> his<sub>63.74</sub> backpack.<sub>63.88</sub>
- look: `claw` · set: SQ fountain rim (north)

**23a** · cut @ start (62.79) · **1.72 s** · MS (Kyle) side-on, low · CRASH · head kyle **13 %**
- cam: P (-4.0, 1.5, -6.4) in lane N-W (the crowd leaves an aisle here) -> L kyle.head (0.4, 2.85, -4.3) (standing on the rim, facing north), fov 44, r 5.0 · **CRASH 0.25** crashAt "backpack"
- move: push 6 %, CRASH 0.25 on "backpack"
- in frame: Kyle on the rim; the prongs come down from the frame top
- act / faces: Kyle (hot dog in hand) looks up, mouth full (`f_puff` -> `f_c_terror` on "Kyle"); a prong hooks his backpack's top loop (`GrabLoop`) and yanks him off the rim, feet kicking (`kick`)
- props / dress: `cw_backpack` (big top loop), `cw_hotdogs`, the fountain centre piece behind him
- reads: it grabbed Kyle BY HIS BACKPACK.

- sound: **`clamp`** on "backpack" (prongs on screen); `whine` lift (claw on screen) to the end of the line.

### Line 24 - "Twelve hot dogs, and it lifted him like a hamster." (64.52-66.85, voice 64.57-66.72)

- words: Twelve<sub>64.57</sub> hot<sub>64.79</sub> dogs,<sub>64.99</sub> and<sub>65.57</sub> it<sub>65.65</sub> lifted<sub>65.75</sub> him<sub>65.93</sub> like<sub>66.13</sub> a<sub>66.27</sub> hamster.<sub>66.39</sub>
- look: `claw` · set: SQ above the fountain

**24a** · cut @ start (64.52) · **1.19 s** · MS (Kyle dangling), low looking up · head kyle **11 %**
- cam: P (2.2, 1.2, -1.4) inside the basin -> L kyle.head (0.4, 4.6, -4.0) (dangling 2 u up), fov 44, r 5.5; houses and the cloud behind him
- move: push 8 %
- in frame: Kyle
- act / faces: he dangles from the backpack, legs kicking (`kick`), cheeks puffed (`f_puff`), still holding the hot dog
- props / dress: `cw_backpack`, `cw_hotdogs`, the claw above at the frame top
- reads: twelve hot dogs, and it lifted him anyway.

**24b** · cut @ "lifted" (65.71) · **1.14 s** · FS (Kyle small under the giant claw) · head kyle **7 %**
- cam: P (5.6, 1.6, 4.2) on the south-east steps -> L (0.4, 5.6, -4.0), fov 44, r 9
- move: push 6 %, roll [0, -1.5]
- in frame: Kyle swinging under the claw, crowd heads below
- act / faces: he swings gently like a hamster in a toy claw
- props / dress: `cw_sky_claw` hub (2 u) above him for scale
- reads: like a hamster: tiny next to the claw.

- sound: `whine` + `rattle` g 0.3 (claw on screen).

### Line 25 - "Then it wobbled and dropped him. Too heavy! SPLASH, right in the fountain." (66.85-70.12, voice 66.90-69.99)

- words: Then<sub>66.90</sub> it<sub>67.00</sub> wobbled<sub>67.12</sub> and<sub>67.40</sub> dropped<sub>67.58</sub> him.<sub>67.82</sub> Too<sub>68.04</sub> heavy!<sub>68.22</sub> SPLASH,<sub>68.56</sub> right<sub>68.96</sub> in<sub>69.40</sub> the<sub>69.56</sub> fountain.<sub>69.66</sub>
- look: `claw` · set: SQ fountain

**25a** · cut @ start (66.85) · **1.67 s** · FS low from the steps: the wobble and the drop · head kyle **8 %**
- cam: P (5.2, 1.0, 3.6) on the south-east step -> L (0.2, 3.4, -2.8), fov 44, r 8.4 (Kyle ~8 %, the claw, the water below him)
- move: push 6 %, roll [0, 2]
- in frame: Kyle under the shaking claw, the crowd ducking back
- act / faces: the claw shakes hard (hub roll noise 6 Hz, prongs flopping), the loop slips off on "dropped" and he falls (`fall`, `f_c_terror`) toward the water
- props / dress: `cw_sky_claw`, `cw_backpack` loop, the fountain
- reads: it wobbled and dropped him: too heavy.

**25b** · cut @ "splash" (68.52) · **1.60 s** · MS (Kyle) in the water, low at water level · head kyle **13 %**
- cam: P (2.8, 1.0, 1.2) inside the basin, 0.45 above the water -> L kyle.head (0.2, 1.75, -2.8) (KyleSit), fov 44, r 4.8
- move: push 6 %
- in frame: Kyle sitting in the fountain, the crowd behind him cheering
- act / faces: SPLASH (sprite splash, foam ring, ripple rings, droplets), then Kyle sits up soaked, blinking (`blank` / `f_soaked`), hot dog floating; the crowd cheers (`happy`, arms up)
- props / dress: `cw_fountain` water (Reflector ripples), splash sprites (boat2 `splash()`), wet material on Kyle
- reads: SPLASH: he is fine, just wet. The claw lost him.

- sound: `rattle` (claw on screen) on "wobbled"; `whoosh` on "dropped" (Kyle falling, on screen); **`splash`** on "SPLASH" (fountain on screen); `cheer` (crowd on screen) on "fountain".

### Line 26 - "CLINK. Try two." (70.12-71.16, voice 70.17-71.03)

- words: CLINK.<sub>70.17</sub> Try<sub>70.57</sub> two.<sub>70.71</sub>
- look: `claw` (CLINK pulse) · set: SQ sky

**26a** · cut @ start (70.12) · **1.04 s** · MS of the funnel + claw dropping, low · no face · **CRASH**
- cam: P (-2.0, 1.4, -0.2) inside the basin -> L the funnel (0, 30, 0), fov 40 (tighter than 21a) · **CRASH 0.25** crashAt "two"
- move: push 10 %, CRASH 0.25 on "two"
- in frame: no one
- act / faces: `GlowSlot` flashes on "CLINK"; card "TRY 2" on "Try"; the claw drops out faster than before
- props / dress: `cw_storm_cloud` funnel, `cw_sky_claw`, overlay card TRY 2
- reads: try two, faster.

- sound: **`clink`** on "CLINK" (funnel on screen; no white flash: the glow does it); `whine` fast + `whoosh` on "two".

### Line 27 - "It came straight down at Mia." (71.16-72.60, voice 71.21-72.47)

- words: It<sub>71.21</sub> came<sub>71.31</sub> straight<sub>71.51</sub> down<sub>71.81</sub> at<sub>72.05</sub> Mia.<sub>72.19</sub>
- look: `claw` · set: SQ top-down -> Mia

**27a** · cut @ start (71.16) · **0.99 s** · TOP-DOWN (place + object), pitch -85 · head mia **4 %** · TOP-DOWN
- cam: P (-3.0, 24, -3.6) above and just south of the claw (the cable leaves frame top-left, clear of the lens) -> L mia feet (-3.9, 0, -4.9), fov 40
- move: push 12 % (following the plunge)
- in frame: the open claw (hub top in the foreground) plunging toward tiny Mia, a yellow dot in a ring of yellow; crowd scattering outward
- act / faces: the claw plunges; the crowd ring opens like a flower
- props / dress: `cw_sky_claw` hub top (red cap, `GlowCap` ring), cobble rings, `cw_fountain` from above
- reads: it is coming straight down at Mia.

**27b** · cut @ "mia" (72.15) · **0.45 s** · MCU (Mia), low · CRASH · head mia **18 %**
- cam: P (-2.2, 1.3, -1.6) inside the basin -> L mia.head (-3.9, 1.62, -4.9), fov 40, r 3.9 · **CRASH 0.25** on the cut (head ~14 % -> ~18 %, held)
- move: CRASH 0.25 on the cut
- in frame: Mia; the prongs closing in from the top
- act / faces: she looks straight up, not moving, calm (`normal`)
- props / dress: her glossy coat
- reads: Mia does not run.

- sound: `whine` (claw on screen) in 27a; `zoom` 0.12 s before "Mia", `sting` **FLASH 3** on "Mia".

### Line 28 - "It squeezed her raincoat and slid right off. The butter worked." (72.60-75.34, voice 72.65-75.21)

- words: It<sub>72.65</sub> squeezed<sub>72.75</sub> her<sub>73.05</sub> raincoat<sub>73.23</sub> and<sub>73.63</sub> slid<sub>73.87</sub> right<sub>74.09</sub> off.<sub>74.29</sub> The<sub>74.63</sub> butter<sub>74.70</sub> worked.<sub>74.85</sub>
- look: `claw` · set: SQ Mia's spot

**28a** · cut @ start (72.60) · **1.23 s** · MS (Mia inside the closing prongs), low · head mia **11 %**
- cam: P (-1.6, 1.4, -1.2) inside the basin -> L mia.head (-3.9, 1.75, -4.9), fov 44, r 4.6
- move: push 8 %
- in frame: Mia, the three prongs closing round her
- act / faces: the prongs squeeze her raincoat (coat shell squashes 10 %); she screws her eyes shut (`closed`)
- props / dress: `cw_raincoat_kid` gloss, `cw_sky_claw` tips
- reads: it squeezed her...

**28b** · cut @ "slid" (73.83) · **1.51 s** · MS (Mia, chest-up), low · head mia **13 %**
- cam: P (-2.0, 1.3, -1.6) inside the basin -> L mia.head (-3.9, 1.62, -4.9), fov 40, r 4.2 (chest-up: the prong tips on her coat in the lower half)
- move: push 8 %
- in frame: Mia; the claw closing on nothing above her head
- act / faces: the tips slide down and off the shiny coat (butter streaks on the chrome) and clack shut on air above her; Mia opens her eyes, fine, glistening (`closed` -> `normal` on "butter")
- props / dress: butter smear decal on the tips, bloom on the gloss
- reads: it slid right off: the butter worked.

- sound: **`clamp`** on "squeezed"; **`squeak`** on "slid" (coat + tips on screen); `clunk` g 0.6 on "butter" (the prongs shut on nothing, on screen).

### Line 29 - "Mia didn't scream. She just watched that claw go up." (75.34-77.87, voice 75.39-77.62)

- words: Mia<sub>75.39</sub> didn't<sub>75.57</sub> scream.<sub>76.11</sub> She<sub>76.41</sub> just<sub>76.49</sub> watched<sub>76.65</sub> that<sub>76.87</sub> claw<sub>77.07</sub> go<sub>77.27</sub> up.<sub>77.43</sub>
- look: `claw` · set: SQ

**29a** · cut @ start (75.34) · **1.27 s** · MCU (Mia) + Daniel behind, low · head mia **15 %**
- cam: P (-2.2, 1.35, -1.8) inside the basin -> L mia.head (-3.9, 1.62, -4.9), fov 40, r 3.7; Daniel 1.8 u behind her (head ~9 %, soft)
- move: push 6 %
- in frame: Mia (near), Daniel (behind her, panicking)
- act / faces: Mia calm, eyes following the claw up (lookAt the hub), no scream (`normal`); behind her Daniel flaps his hands, `scared`
- props / dress: -
- reads: Mia did not scream: she WATCHED (clue).

**29b** · cut @ "watched" (76.61) · **1.27 s** · OTS (Mia) -> the claw going up · no face · OTS
- cam: P behind Mia's right shoulder, low (-4.3, 1.5, -5.6) -> L the claw (-2.0, 16, -2.6), fov 44 (her glossy yellow hood soft in the lower-left foreground)
- move: push 6 %, tilt up 5 deg
- in frame: Mia's hood; the empty claw rising
- act / faces: the empty claw rises into the funnel, wobbling
- props / dress: `cw_sky_claw`, funnel
- reads: she studies the claw, like the one in the arcade.

- sound: `whine` (claw on screen in 29b); `murmur` (crowd relief, crowd on screen in 29a).

### Line 30 - "CLINK. Last try." (77.87-78.83, voice 77.92-78.70)

- words: CLINK.<sub>77.92</sub> Last<sub>78.26</sub> try.<sub>78.38</sub>
- look: `claw`, RED variant (the funnel ring glows red; `red` light on the faces) · set: SQ
- note: Card "LAST TRY" glows red (overlay, upper third).

**30a** · cut @ start (77.87) · **0.96 s** · WS low: wall of faces under the red funnel · head crowd **7 %**
- cam: P (-1.2, 1.2, -0.4) inside the basin -> L (-5, 9, -7), fov 44 (faces at the bottom third, the red funnel at the top)
- move: push 10 %
- in frame: the crowd (kids and parents), Daniel and Mia small in it
- act / faces: `GlowRing` flashes RED on "CLINK"; card LAST TRY; every face gasps (`shock`)
- props / dress: `cw_storm_cloud` (`GlowRing` red), `red` PointLight on the crowd
- reads: last try: this one counts.

- sound: **`clink`** on "CLINK" (funnel on screen); `gasp` (crowd on screen) on "Last"; `sting` **FLASH 4** on "Last".

### Line 31 - "Its shadow slid across the square, past Kyle, past Mia, and stopped. On me." (78.83-82.84, voice 78.88-82.49)

- words: Its<sub>78.88</sub> shadow<sub>79.02</sub> slid<sub>79.26</sub> across<sub>79.50</sub> the<sub>79.74</sub> square,<sub>79.96</sub> past<sub>80.48</sub> Kyle,<sub>80.62</sub> past<sub>81.16</sub> Mia,<sub>81.34</sub> and<sub>81.78</sub> stopped.<sub>81.88</sub> On<sub>82.24</sub> me.<sub>82.33</sub>
- look: `claw`, red · set: SQ top-down -> faces

**31a** · cut @ start (78.83) · **1.61 s** · TOP-DOWN WS (place), pitch -85 · no face · TOP-DOWN
- cam: P (-1.0, 26, 1.0) (south of the funnel axis: the cable is out of frame) -> L (-2.0, 0, -2.4), fov 44 (frame ~19 u: the fountain, the steps, the crowd ring)
- move: push 4 %, pan following the shadow
- in frame: the whole square from above, the crowd as heads
- act / faces: a huge claw-shaped shadow (decal, crisp) glides in from the south-east across the cobbles and over the fountain
- props / dress: claw shadow decal, `cw_fountain` from above, cobble rings, lamp tops
- reads: its shadow slides across the square.

**31b** · cut @ "past" (#0) (80.44) · **1.40 s** · MS pan: Kyle (in the water) -> Mia, low from the basin · head mia **12 %**
- cam: P (-3.7, 1.2, -0.3) inside the basin by the west rim (equidistant, 4.6 u, from Kyle and from Mia; over water the whole way to both) -> L kyle.head (0.2, 1.75, -2.8) panning to L1 mia.head (-3.9, 1.62, -4.9), fov 44, r 4.6 (Kyle ~13 %, Mia ~11 %)
- move: pan 60 deg left with the shadow, roll [0, 1.5]
- in frame: Kyle sitting soaked in the fountain, then Mia on the plaza
- act / faces: the shadow edge sweeps over Kyle (lit -> dark -> lit; he looks up, `f_c_terror` -> `blank`) and on over Mia (her eyes follow it, `normal`)
- props / dress: shadow decal crossing the water and the cobbles
- reads: past Kyle, past Mia...

**31c** · cut @ "stopped" (81.84) · **1.00 s** · MCU (Daniel), low · CRASH · head dan **15 %** · Daniel readable
- cam: P (-1.6, 1.35, -0.8) inside the basin -> L dan.head (-5.2, 1.81, -3.6), fov 40, r 4.6 · **CRASH 0.30** crashAt "me" (head ~14 % -> ~19 %)
- move: CRASH 0.30 on "me"
- in frame: Daniel
- act / faces: the shadow slides onto him and STOPS: he is in the dark, only the red funnel light on his glasses; face `worried` -> `scared` on "me"
- props / dress: shadow, red rim
- reads: ...and stopped on Daniel.

- sound: `drone` swell + `rumble` (cloud above, non-object) from 31a; `zoom` 0.12 s before "me", `sting` **FLASH 5** on "me".

### Line 32 - "The only kid in the square with no butter." (82.84-84.64, voice 82.89-84.51)

- words: The<sub>82.89</sub> only<sub>83.01</sub> kid<sub>83.17</sub> in<sub>83.41</sub> the<sub>83.55</sub> square<sub>83.65</sub> with<sub>83.87</sub> no<sub>84.05</sub> butter.<sub>84.25</sub>
- look: `claw`, red · set: SQ crowd from above

**32a** · cut @ start (82.84) · **1.80 s** · WS high, 50 deg down (the crowd) · head dan **4 %**
- cam: P (2.0, 12.5, 3.6) above the south rim (the cable hangs out of frame right) -> L (-4.6, 0.6, -3.8), fov 44 · starts at fov 36 tight on Daniel (head ~6 %, his face up to the claw) and PULLS OUT
- move: PULL-OUT 25 % (fov 36 -> 44 and P back 2 u)
- in frame: Daniel looking up in his dull blue hoodie, then a sea of shiny yellow raincoats around him and the fountain; the open claw at the frame top
- act / faces: every kid's coat gleams (bloom); Daniel stands still in a clear ring of shadow
- props / dress: `cw_raincoat_kid` x30-40 (glossy, `CoatPaint` variations, never blue), crowd adults at the edge
- reads: he is the only kid with no butter.

- sound: `murmur` (crowd on screen); `rattle` g 0.3 (the open claw at the top of 32a, on screen).

### Line 33 - "The claw grabbed me by my hood." (84.64-86.32, voice 84.69-85.97)

- words: The<sub>84.69</sub> claw<sub>84.79</sub> grabbed<sub>84.95</sub> me<sub>85.17</sub> by<sub>85.35</sub> my<sub>85.53</sub> hood.<sub>85.67</sub>
- look: `claw`, red · set: SQ Daniel's spot (KEY SHOT)

**33a** · cut @ start (84.64) · **0.67 s** · MS (Daniel), low, the claw dropping on him · head dan **14 %** · Daniel readable
- cam: P (-1.8, 1.3, -0.7) inside the basin -> L dan.head (-5.2, 1.81, -3.6), fov 40, r 4.5 -> the prongs enter the frame top
- move: push 10 %
- in frame: Daniel, the open claw coming down
- act / faces: he looks up, `f_c_terror`, raises his arms halfway
- props / dress: `cw_sky_claw` open
- reads: the claw comes down on Daniel.

**33b** · cut @ "by" (85.31) · **1.01 s** · **ECU insert 2 of 3** (the hood) · head dan **30 %** · **ECU** · **CRASH**
- cam: P behind and above his back (-7.1, 3.4, -5.0) -> L the hood (-5.2, 2.0, -3.6), fov 36, r 2.6 · **CRASH 0.30** crashAt "hood" (the back of his head ~27 % -> ~34 % with the crash: this is the allowed insert)
- move: CRASH 0.30 on "hood"
- in frame: the back of his head, his blue hood, the prong tips
- act / faces: the tips close on the HOOD of his hoodie (`GrabHood`) and jerk up: the hood stretches (`Stretch` 0.4)
- props / dress: `cw_hood_dan` `HoodDown` (drawstrings swinging), `cw_sky_claw` tips
- reads: it grabbed him BY HIS HOOD, like the bear.

- sound: **`clamp`** on "hood" (prongs on screen); `zoom` 0.12 s before "hood", `sting` **FLASH 6** on "hood".

---

## Act 3 - lines 34-51 (up, holding on, ARMS UP, the slip, SPLASH, the payoff, the hoodie)

### Line 34 - "My feet left the ground." (86.32-87.41, voice 86.37-87.28)

- words: My<sub>86.37</sub> feet<sub>86.49</sub> left<sub>86.65</sub> the<sub>86.85</sub> ground.<sub>86.99</sub>
- look: `claw`, red · set: SQ Daniel's spot by the fountain step

**34a** · cut @ start (86.32) · **1.09 s** · low insert (feet): no face; frame ~1.9 u, not an ECU · no face
- cam: L his sneakers (-5.2, 0.4, -3.6) · arel 60 · e -2 (lens 0.35 above the cobbles) · r 2.8 · fov 40
- move: push 8 % + tilt up 6 deg as the feet rise
- in frame: Daniel's sneakers and jeans to the knee; Mia's glossy coat hem and boots beside them; the fountain step and rim behind
- act / faces: his sneakers lift off the stones, toes scraping, kicking, up out of frame
- props / dress: `cw_fountain` outer step + rim (wet band), cobbles
- reads: his feet leave the ground.

- sound: `step` s stone g 0.4 (the toe scrape, on screen) on "feet"; `drone` swell.

### Line 35 - "Straight up, over the fountain. Mom was screaming my name." (87.41-90.03, voice 87.46-89.90)

- words: Straight<sub>87.46</sub> up,<sub>87.72</sub> over<sub>88.10</sub> the<sub>88.30</sub> fountain.<sub>88.46</sub> Mom<sub>88.92</sub> was<sub>88.96</sub> screaming<sub>89.05</sub> my<sub>89.32</sub> name.<sub>89.56</sub>
- look: `claw`, red · set: SQ above the fountain

**35a** · cut @ start (87.41) · **1.47 s** · FS (Daniel rising), low, tilting up · head dan **8 %** · Daniel readable
- cam: P (1.8, 1.4, 1.6) inside the basin -> L dan.head as he rises and drifts inward (-5.2, 2.1, -3.6) -> (-2.6, 6.0, -3.0), fov 44, r 7
- move: tilt up 18 deg with him, push 4 %
- in frame: Daniel on the claw, rising out of the crowd and over the water; hands reaching up from the crowd
- act / faces: he hangs by the hood (`float` + `kick`), glasses on, `f_c_terror`
- props / dress: `cw_sky_claw`, cable, `cw_fountain` water below him
- reads: straight up, over the fountain.

**35b** · cut @ "mom" (88.88) · **1.15 s** · MS (Mom), low · head mom **14 %**
- cam: P (-2.0, 1.4, -0.8) inside the basin -> L mom.head (-6.0, 2.35, -5.6) (front of the crowd now, pushing through), fov 44, r 4.8
- move: push 8 %
- in frame: Mom with her arms out, kids around her
- act / faces: Mom screams his name (`f_c_scream`), arms up and out after him
- props / dress: -
- reads: Mom is screaming his name.

- sound: `whine` (claw on screen in 35a); **`scream`** (new, optional; a far "DANIEL!" g 0.3 under the narration) on "screaming" (Mom on screen in 35b); `gasp` (crowd on screen).

### Line 36 - "Careful kids don't jump from up high. So I hugged that claw tight." (90.03-92.86, voice 90.08-92.73)

- words: Careful<sub>90.08</sub> kids<sub>90.40</sub> don't<sub>90.58</sub> jump<sub>90.80</sub> from<sub>90.94</sub> up<sub>91.12</sub> high.<sub>91.26</sub> So<sub>91.52</sub> I<sub>91.66</sub> hugged<sub>91.84</sub> that<sub>92.02</sub> claw<sub>92.18</sub> tight.<sub>92.44</sub>
- look: `claw`, high (cold blue-violet fill, wind, the gold under-light gone) · set: SK the air above the fountain (Daniel ~8 u up)

**36a** · cut @ start (90.03) · **1.45 s** · MS (Daniel) from above and in front, the drop below him · head dan **14 %** · Daniel readable
- cam: P (0.2, 12.4, 0.4) in the air, above and in front of him on the key side -> L dan.head (-2.4, 9.8, -2.8), fov 40, r 4.5 (looking down across his face to the square 8 u below)
- move: push 8 %
- in frame: Daniel hanging, his face up-front; the fountain and the tiny crowd far below behind him
- act / faces: he looks DOWN (headX 0.4), terrified (`f_c_terror`, crooked-glasses variant), legs drawn up
- props / dress: claw prongs round his hood; far below the fountain, the crowd, the cobble rings
- reads: he is high up, scared to fall.

**36b** · cut @ "so" (91.48) · **1.39 s** · MS (Daniel hugging the prong), low · head dan **14 %** · Daniel readable
- cam: P (1.2, 9.0, -0.6) in the air -> L dan.head (-2.3, 10.2, -2.8), fov 40, r 4.4
- move: push 8 %, roll [0, 1.5]
- in frame: Daniel wrapped round a prong
- act / faces: he wraps both arms and a leg round a prong (`HugSpot`), eyes squeezed shut, glasses crooked (`squeeze` crooked)
- props / dress: `cw_sky_claw` prong (0.28 u thick, huggable)
- reads: so he hugged the claw tight (the careful kid does not let go).

- sound: `rattle` g 0.4 (claw on screen) on "hugged"; `whoosh` g 0.3 wind bed (non-object); `drone`.

### Line 37 - "It wobbled, trying to drop me. But I held on, so up I went." (92.86-95.91, voice 92.91-95.78)

- words: It<sub>92.91</sub> wobbled,<sub>93.03</sub> trying<sub>93.53</sub> to<sub>93.73</sub> drop<sub>93.87</sub> me.<sub>94.07</sub> But<sub>94.35</sub> I<sub>94.46</sub> held<sub>94.49</sub> on,<sub>94.63</sub> so<sub>95.09</sub> up<sub>95.29</sub> I<sub>95.39</sub> went.<sub>95.51</sub>
- look: `claw`, high · set: SK

**37a** · cut @ start (92.86) · **1.45 s** · MS (Daniel clinging), low · the claw rattling · head dan **14 %** · Daniel readable
- cam: P (1.4, 9.8, 0.4) in the air -> L dan.head (-2.2, 11.0, -2.8), fov 40, r 4.5
- move: push 6 %, roll [0, 2.5]
- in frame: Daniel, the hub above
- act / faces: the claw shakes hard (hub roll 8 deg, prongs flopping), the hood slipping (`Stretch` 0.7); he clings (`squeeze`)
- props / dress: `cw_hood_dan` `Stretch`, `cw_sky_claw`
- reads: it wobbles, trying to drop him.

**37b** · cut @ "but" (94.31) · **1.60 s** · MCU (Daniel), slightly above, rising · head dan **18 %** · Daniel readable
- cam: L dan.head · arel 30 · e 8 · r 3.6 · fov 38; the camera rises with him, so the rooftops slide DOWN out of the frame behind him
- move: push 8 % + rise with him
- in frame: Daniel's face and arms round the chrome
- act / faces: his arms clamp tighter (pop), knuckles white (`squeeze`); the claw keeps rising
- props / dress: prong chrome with scratches
- reads: he held on, so up he went.

- sound: `rattle` (claw on screen) on "wobbled"; `whine` (claw on screen) on "so".

### Line 38 - "Past the rooftops. The dark cloud was getting closer." (95.91-98.35, voice 95.96-98.22)

- words: Past<sub>95.96</sub> the<sub>96.14</sub> rooftops.<sub>96.32</sub> The<sub>96.94</sub> dark<sub>97.05</sub> cloud<sub>97.18</sub> was<sub>97.44</sub> getting<sub>97.60</sub> closer.<sub>97.74</sub>
- look: `claw`, high + mist (`Mist` cards, the funnel's violet glow from above) · set: SK rooftop height

**38a** · cut @ start (95.91) · **0.99 s** · high 3/4 from above (place + Daniel) · head dan **9 %**
- cam: P (2.2, 16.6, 1.6) above and outboard -> L dan.head (-1.6, 13.4, -2.6), fov 44, r 6.6 (looking down past him: the square and the ring of roofs below)
- move: push 6 %
- in frame: Daniel hanging (top 3/4), the fountain small and straight below him, the roofs of the ring all lower than him
- act / faces: he is level with and then above the chimney tops
- props / dress: roofs of `house_a..d` with chimneys, aerials, gutters (`cw_roof_bits`), `cw_clock_tower` spire
- reads: past the rooftops.

**38b** · cut @ "the" (#1) (96.90) · **1.45 s** · low from under him, looking up (place) · head dan **8 %**
- cam: P (-1.0, 10.2, -2.0) below him -> L the funnel (0, 31, 0), fov 44; his sneakers and legs at the bottom, him hanging, the cloud filling the top
- move: push 10 %
- in frame: Daniel (from below), the black cloud close overhead
- act / faces: mist streams down past him; the funnel glows
- props / dress: `cw_storm_cloud` (`Mist`, `GlowRing` violet)
- reads: the dark cloud is getting closer: he will be gone.

- sound: `whine` (claw on screen); `rumble` g 0.6 (cloud on screen) on "dark"; `drone`.

### Line 39 - "Then I heard Mia, louder than anyone. "Daniel! Let go! ARMS UP!"" (98.35-101.64, voice 98.40-101.39)

- words: Then<sub>98.40</sub> I<sub>98.56</sub> heard<sub>98.68</sub> Mia,<sub>98.88</sub> louder<sub>99.10</sub> than<sub>99.42</sub> anyone.<sub>99.62</sub> "Daniel!<sub>100.12</sub> Let<sub>100.54</sub> go!<sub>100.64</sub> ARMS<sub>100.96</sub> UP!"<sub>101.10</sub>
- look: `claw` (below: the crowd under the red-violet funnel light) · set: SK -> SQ (his POV down on Mia)

**39a** · cut @ start (98.35) · **1.23 s** · POV high angle WS down on the square · no face · TOP-DOWN
- cam: P (-1.6, 12.6, -2.6) (his eyes) -> L (-3.0, 0, -4.4), fov 40
- move: push 8 %
- in frame: the crowd ring from above; one yellow raincoat pushing to the front: Mia
- act / faces: Mia runs to the fountain's edge and steps up on the rim (MiaRim (-3.2, 0.75, -3.0))
- props / dress: crowd tops, fountain
- reads: he hears Mia below.

**39b** · cut @ "anyone" (99.58) · **2.06 s** · MS (Mia), high angle (she looks up at us) · CRASH · head mia **13 %**
- cam: P (-2.0, 6.2, -1.4) above the water -> L mia.head (-3.2, 2.37, -3.0), fov 40, r 4.4 · **CRASH 0.30** crashAt "ARMS" (head ~13 % -> ~17 %)
- move: push 6 %, CRASH 0.30 on "ARMS"
- in frame: Mia on the rim, face up to us; crowd faces below her
- act / faces: hands cupped round her mouth, yelling (`f_c_scream`), lit by the funnel glow; on "ARMS" she throws BOTH ARMS STRAIGHT UP (`armsUp`, pop), showing him
- props / dress: -
- reads: Mia yells: "Daniel! Let go! ARMS UP!" and shows him the move.

- sound: `murmur` (crowd on screen in 39a); `zoom` 0.12 s before "ARMS", `sting` **FLASH 7** on "ARMS".

### Line 40 - "Arms up. Like the bears." (101.64-103.03, voice 101.69-102.78)

- words: Arms<sub>101.69</sub> up.<sub>101.87</sub> Like<sub>102.09</sub> the<sub>102.27</sub> bears.<sub>102.43</sub>
- look: `arcade` + `CUR.memory` (40a) -> `claw` high (40b) · set: AR insert (callback) -> SK

**40a** · cut @ start (101.64) · **0.41 s** · **ECU insert 3 of 3** (callback: the 12b setup) · no face · **ECU**
- cam: fr ARC · exactly 12b: L the bear's chest · r 1.0 · fov 34
- move: push 8 %
- in frame: no one
- act / faces: the bear slides out of its hoodie, arms straight up (the same animation as 12b, replayed)
- props / dress: `cw_bear` hero, empty hoodie in the mini claw
- reads: Arms up: like the bears in the arcade.

**40b** · cut @ "like" (102.05) · **0.98 s** · MCU (Daniel), low · head dan **17 %** · Daniel readable
- cam: P (0.8, 11.8, -0.2) in the air -> L dan.head (-2.0, 13.4, -2.8), fov 40, r 3.8
- move: push 10 %
- in frame: Daniel hugging the prong
- act / faces: his eyes snap open and go wide (`squeeze` -> `shock`): he gets it
- props / dress: glasses (crooked -> straight), the hood in the prongs above
- reads: he understands: he is the bear.

- sound: `swish` g 0.3 (the bear slipping, on screen) at the 40a cut; `rattle` g 0.2 (claw on screen) in 40b.

### Line 41 - "So I let go, and threw my arms straight up." (103.03-105.26, voice 103.08-105.13)

- words: So<sub>103.08</sub> I<sub>103.28</sub> let<sub>103.46</sub> go,<sub>103.60</sub> and<sub>103.82</sub> threw<sub>104.12</sub> my<sub>104.30</sub> arms<sub>104.46</sub> straight<sub>104.68</sub> up.<sub>104.92</sub>
- look: `claw` high (a shaft of gold breaks under the cloud edge onto him: "the brave light") · set: SK (KEY SHOT)

**41a** · cut @ start (103.03) · **1.05 s** · MS (Daniel lets go), low · head dan **14 %** · Daniel readable
- cam: P (1.0, 11.6, 0.0) in the air -> L dan.head (-2.0, 13.4, -2.8), fov 40, r 4.5
- move: push 8 %
- in frame: Daniel, the prong
- act / faces: he lets go of the prong (arms open wide, pop), hangs only by the hood; face `f_c_brave`
- props / dress: prong, hood taut
- reads: he lets go.

**41b** · cut @ "threw" (104.08) · **1.18 s** · MS low, from below and in front (KEY) · head dan **11 %** · Daniel readable
- cam: P (-0.4, 9.8, 1.0) below and in front -> L dan.head, fov 44, r 5.2; the claw and the cloud behind him, the gold shaft on his face
- move: push 6 %
- in frame: Daniel, arms going up
- act / faces: he throws BOTH arms STRAIGHT UP (`armsUp` 1, pop with anticipation dip); the hood slides up his head
- props / dress: `cw_hood_dan` `Stretch` 1
- reads: arms straight up, like the bears.

- sound: `rattle` g 0.3 (claw on screen) on "go".

### Line 42 - "I slid right out of my hoodie." (105.26-106.57, voice 105.31-106.44)

- words: I<sub>105.31</sub> slid<sub>105.41</sub> right<sub>105.61</sub> out<sub>105.79</sub> of<sub>105.93</sub> my<sub>106.03</sub> hoodie.<sub>106.15</sub>
- look: `claw` high · set: SK

**42a** · cut @ start (105.26) · **1.31 s** · MS (Daniel slipping out), low · head dan **11 %** · Daniel readable
- cam: P (0.6, 11.0, 0.6) -> L dan.head (-2.0, 13.0, -2.8), fov 44, r 5.2; the frame holds on the claw while he drops out of the bottom of it
- move: push 6 %
- in frame: Daniel; the hoodie flipping up over his head; then the empty hoodie alone in the claw
- act / faces: the hoodie turns up over his head and arms (`cw_hoodie_empty` `Flip`) and he slides down out of it: the body swaps to `av7_daniel_tee` (white T-shirt) at the slip frame; glasses stay on; face `f_c_brave` -> `shock`; on "out" he drops out of the bottom of the frame, arms up, and the empty hoodie swings in the prongs
- props / dress: `cw_hoodie_empty` (Flip), `av7_daniel_tee`
- reads: he slides right out of his hoodie; the claw keeps only the hoodie.

- sound: `swish` (the hoodie flip, on screen) on "slid"; `whoosh` (him dropping out of frame, on screen) on "out".

### Line 43 - "SPLASH. Right back in the fountain, next to Kyle." (106.57-108.94, voice 106.62-108.59)

- words: SPLASH.<sub>106.62</sub> Right<sub>106.98</sub> back<sub>107.14</sub> in<sub>107.32</sub> the<sub>107.46</sub> fountain,<sub>107.56</sub> next<sub>107.86</sub> to<sub>108.20</sub> Kyle.<sub>108.36</sub>
- look: `claw` (the funnel starting to pull back; a little more light) · set: SQ fountain

**43a** · cut @ start (106.57) · **0.71 s** · WS low from the steps (the splash) · no face
- cam: P (5.4, 0.9, 3.2) on the south-east step -> L (-1.2, 1.6, -2.6), fov 44 (the whole fountain, the crowd behind)
- move: push 6 %
- in frame: the fountain, the crowd (sprayed)
- act / faces: SPLASH: Daniel hits the water (a big column splash, foam ring, ripple rings, droplets on the crowd)
- props / dress: `cw_fountain` (DanSplash), splash sprites
- reads: SPLASH: he lands in the fountain.

**43b** · cut @ "in" (107.28) · **1.66 s** · MS two-shot in the water, low at water level · head dan **13 %** · Daniel readable
- cam: P (1.5, 1.0, 1.2) inside the basin, 0.45 above the water -> L between them (-0.6, 1.6, -2.7), fov 44, r 4.4; Daniel (DanSplash) and Kyle (KyleSit) side by side
- move: push 6 %
- in frame: Daniel (T-shirt, glasses, soaked) and soaked Kyle next to him
- act / faces: Daniel sits up, sputtering (`shock`); Kyle turns and blinks at him (`f_soaked` / `blank`), a hot dog bobbing between them
- props / dress: water, drips (sprites), wet materials
- reads: right back in the fountain, next to Kyle. Safe.

- sound: **`splash`** on "SPLASH" (fountain on screen) + `sting` **FLASH 8**; `drip` (on screen) in 43b.

### Line 44 - "The claw went up into the clouds holding one empty blue hoodie." (108.94-111.98, voice 108.99-111.43)

- words: The<sub>108.99</sub> claw<sub>109.11</sub> went<sub>109.29</sub> up<sub>109.47</sub> into<sub>109.61</sub> the<sub>109.77</sub> clouds<sub>109.89</sub> holding<sub>110.09</sub> one<sub>110.37</sub> empty<sub>110.65</sub> blue<sub>110.87</sub> hoodie.<sub>111.11</sub>
- look: `claw`, retreating (the funnel light fading) · set: SQ -> sky (looking up from the water)

**44a** · cut @ start (108.94) · **1.67 s** · low looking up (object) · no face
- cam: P (-0.6, 1.1, -2.2) in the water by Daniel (his POV) -> L the claw (-1.0, 18, -2.0), fov 40
- move: push 8 %
- in frame: no one
- act / faces: the claw rises with the empty blue hoodie dangling from its prongs, sleeves swinging
- props / dress: `cw_sky_claw`, `cw_hoodie_empty` (Hang)
- reads: the claw goes up holding his hoodie...

**44b** · cut @ "empty" (110.61) · **1.37 s** · MS of the claw + hoodie (object), long lens · no face · **CRASH**
- cam: same P -> L the hoodie (-1.0, 24, -2.0), fov 36 · **CRASH 0.20** crashAt "hoodie"
- move: push 6 %, CRASH 0.20 on "hoodie"
- in frame: no one
- act / faces: the claw and the empty hoodie disappear into the funnel's mist
- props / dress: `cw_storm_cloud` `Mist`, funnel
- reads: ...one EMPTY blue hoodie. No kid.

- sound: `whine` (claw on screen); `rumble` g 0.4 (cloud on screen).

### Line 45 - "Three tries. No kid. The sky turned blue again." (111.98-114.48, voice 112.03-114.35)

- words: Three<sub>112.03</sub> tries.<sub>112.21</sub> No<sub>112.71</sub> kid.<sub>112.83</sub> The<sub>113.19</sub> sky<sub>113.27</sub> turned<sub>113.49</sub> blue<sub>113.75</sub> again.<sub>113.97</sub>
- look: `claw` -> `day` (the cloud breaks up; sun shafts) · set: SQ

**45a** · cut @ start (111.98) · **1.17 s** · WS wall of faces, low from the basin (cheering) · head mia **9 %**
- cam: P (-1.2, 1.2, -0.2) inside the basin -> L (-4.6, 3.0, -5.6), fov 48
- move: push 6 %
- in frame: the crowd cheering, Mia on the rim in front, Mom pushing through
- act / faces: the kids throw their arms up (`cheer` clip), parents hug; first sunlight across them
- props / dress: crowd, raincoats, banners
- reads: three tries, no kid: they won.

**45b** · cut @ "the" (#0) (113.15) · **1.33 s** · WS low (sky + square) · no face
- cam: P (3.6, 0.8, 4.6) on the south step -> L (-4, 18, -16) (the clock tower), fov 48
- move: push 6 %, pan 6 deg
- in frame: Mom running across the frame toward the fountain (small)
- act / faces: the cloud breaks into chunks (`Break_0..7` drift and fade), blue sky opens, sun shafts sweep the square (look blend claw -> day over 0.8 s)
- props / dress: `cw_storm_cloud` breaking, `cw_clock_tower`, sun-shaft cards
- reads: the sky turns blue again.

- sound: `cheer` (crowd on screen) on "No"; `swell` (non-diegetic) on "blue"; `amb` dusk -> day.

### Line 46 - "Mia never wanted to win a bear. She wanted to see how they got away." (114.48-117.31, voice 114.53-117.18)

- words: Mia<sub>114.53</sub> never<sub>114.69</sub> wanted<sub>114.85</sub> to<sub>115.17</sub> win<sub>115.33</sub> a<sub>115.45</sub> bear.<sub>115.55</sub> She<sub>115.85</sub> wanted<sub>115.91</sub> to<sub>116.09</sub> see<sub>116.25</sub> how<sub>116.37</sub> they<sub>116.55</sub> got<sub>116.69</sub> away.<sub>116.85</sub>
- look: `day` (golden, the square washed and gleaming) · set: SQ fountain, west rim (Pizza Pete's across the square behind Mia)

**46a** · cut @ start (114.48) · **1.85 s** · MS (Mia) on the rim, low from the water · head mia **14 %**
- cam: P (-0.6, 1.3, -2.0) in the basin by Daniel (his place) -> L mia.head (-4.3, 2.15, -1.0) (MiaEdge, sitting on the west rim facing east), fov 40, r 3.9; the PIZZA PETE'S sign 22 u behind her, ~half the frame width
- move: push 6 %
- in frame: Mia; across the square the Pizza Pete's facade and sign
- act / faces: she grins (`happy`), swinging her boots
- props / dress: `cw_pizza_petes` sign (lit), bistro tables, the crowd drifting
- reads: Mia never wanted to win a bear...

**46b** · cut @ "how" (116.33) · **0.98 s** · insert (sign), long lens · no face
- cam: same P -> L the neon claw icon on the sign (-25.8, 7.4, -1.0), fov 30 (frame ~11 u at 22 u: the whole sign)
- move: push 8 %
- in frame: no one
- act / faces: the neon claw icon blinks: open, closed, open
- props / dress: `cw_pizza_petes` `NeonSign`
- reads: ...she was studying how they get away, at Pizza Pete's.

- sound: `amb` kind `day`; `murmur` far (crowd); fountain `drip`.

### Line 47 - "All year. With my lunch money." (117.31-118.92, voice 117.36-118.57)

- words: All<sub>117.36</sub> year.<sub>117.48</sub> With<sub>117.74</sub> my<sub>117.92</sub> lunch<sub>118.10</sub> money.<sub>118.30</sub>
- look: `day` · set: SQ in the fountain

**47a** · cut @ start (117.31) · **1.61 s** · MS (Daniel in the water), low at water level · head dan **15 %** · Daniel readable
- cam: P (-3.0, 1.0, -0.6) in the basin on Mia's side -> L dan.head (-0.8, 1.9, -2.4) (sitting in the water), fov 40, r 4.2
- move: push 8 %
- in frame: Daniel (T-shirt, soaked, glasses dripping)
- act / faces: he stares at her (`shock`), realizing ... then laughs on "money" (`happy`); drops drip off his glasses
- props / dress: drip sprites on the lenses, wet hair
- reads: all year, with HIS lunch money: she was training. He laughs.

- sound: `drip` (on screen); no object cue.

### Line 48 - "She climbed into the fountain and took my hand." (118.92-120.78, voice 118.97-120.65)

- words: She<sub>118.97</sub> climbed<sub>119.11</sub> into<sub>119.33</sub> the<sub>119.51</sub> fountain<sub>119.63</sub> and<sub>119.87</sub> took<sub>120.05</sub> my<sub>120.17</sub> hand.<sub>120.37</sub>
- look: `day` · set: SQ in the fountain

**48a** · cut @ start (118.92) · **1.87 s** · MS two-shot, low side (mirror of 19a): Mia climbs in and takes his hand · head dan **12 %** · Daniel readable
- cam: P (1.2, 1.1, -4.6) in the basin -> L between their heads (-1.6, 1.8, -2.2), fov 44, r 4.6 (both in profile, the same side-on composition as 19a, mirrored)
- move: push 8 %
- in frame: Daniel in the water; Mia climbing over the rim, then beside him
- act / faces: she swings her legs over the rim and splashes in (`climb` -> `walk`, small splash) and takes his hand with both of hers on "took", like he did on the porch; he looks at her (`normal`)
- props / dress: water, sunlight
- reads: she climbs into the fountain and takes his hand: the porch, the other way round.

- sound: **`splash_s`** on "fountain" (Mia climbing in, on screen).

### Line 49 - ""Stay next to me," she said. "Nothing grabs you."" (120.78-123.17, voice 120.83-122.72)

- words: "Stay<sub>120.83</sub> next<sub>121.01</sub> to<sub>121.17</sub> me,"<sub>121.35</sub> she<sub>121.63</sub> said.<sub>121.69</sub> "Nothing<sub>121.99</sub> grabs<sub>122.15</sub> you."<sub>122.43</sub>
- look: `day` · set: SQ in the fountain

**49a** · cut @ start (120.78) · **1.17 s** · OTS (Daniel) -> MCU Mia (mirror of 19b) · head mia **16 %** · OTS
- cam: P behind Daniel's left shoulder (0.4, 2.0, -3.4) -> L mia.head (-2.2, 1.9, -1.4), fov 40, r 3.4 (his wet white T-shirt shoulder in the foreground)
- move: push 6 %
- in frame: Mia; Daniel's wet shoulder and hair
- act / faces: Mia says it back to him, serious (`talk` on her quoted words, `normal`)
- props / dress: -
- reads: the pact, flipped: "Stay next to me. Nothing grabs you."

**49b** · cut @ "nothing" (121.95) · **1.22 s** · MS three (hug), low at water level · head dan **11 %** · Daniel readable
- cam: P (1.4, 1.0, -0.2) in the basin -> L (-1.4, 1.9, -2.0), fov 44, r 5.4; the sunny square and the crowd behind
- move: push 6 %
- in frame: Daniel, Mia, Mom
- act / faces: Daniel hugs her (`happy`); Mom wades in (`MomWade`) and wraps them both (`happy`, eyes closed)
- props / dress: water, crowd smiling
- reads: the family together, nobody taken.

- sound: **`splash_s`** g 0.6 (Mom wading, on screen) on "grabs"; `cheer` g 0.3 (crowd on screen).

### Line 50 - "In this town, the claw comes for one kid every year." (123.17-125.50, voice 123.22-125.37)

- words: In<sub>123.22</sub> this<sub>123.32</sub> town,<sub>123.46</sub> the<sub>123.88</sub> claw<sub>123.95</sub> comes<sub>124.06</sub> for<sub>124.30</sub> one<sub>124.50</sub> kid<sub>124.66</sub> every<sub>124.84</sub> year.<sub>125.08</sub>
- look: `day` (golden; the last wisps of cloud thinning high up) · set: SQ -> AE aerial

**50a** · cut @ start (123.17) · **0.85 s** · WS high, rising pull-back from the fountain · no face · TOP-DOWN
- cam: P (1.0, 7, 4.0) -> P1 (4, 22, 14) above the south rim -> L the fountain (-1.0, 0.5, -2.0), fov 44
- move: PULL-OUT (crane up and back)
- in frame: the family in the water, small; the crowd around
- act / faces: the crowd waves up at the sky; puddles shine
- props / dress: `cw_fountain`, crowd, banners
- reads: the town, safe again...

**50b** · cut @ "comes" (124.02) · **1.49 s** · WS aerial (mirror of 0a) · no face
- cam: P (75, 26, 95) -> L (0, 4, 0), fov 44 (the 0a frame, now sunny)
- move: PULL-OUT 6 %, pan 5 deg right, roll [1.5, 0]
- in frame: nobody readable
- act / faces: the sky is blue; one thin cloud wisp drifts off high
- props / dress: the whole town as 0a
- reads: ...but the claw comes every year.

- sound: `amb` kind `day`; `swell` (music lift); no bell.

### Line 51 - "This year, it got a hoodie." (125.50-129.09, voice 125.55-126.71)

- words: This<sub>125.55</sub> year,<sub>125.69</sub> it<sub>126.19</sub> got<sub>126.27</sub> a<sub>126.37</sub> hoodie.<sub>126.47</sub>
- look: `cloud_in` (new story look: inside the cloud: dense violet fog, a dim inner glow from below, faint flicker) · set: CL inside the cloud (FRAMES.CLOUD)

**51a** · cut @ start (125.50) · **0.72 s** · MS of the claw (object), level · no face
- cam: fr CLOUD · P (6, 0, 6) -> L the claw (0, 0, 0), fov 44, r 8.5
- move: push 10 %
- in frame: no one
- act / faces: the claw swings slowly out of the fog toward us
- props / dress: `cw_cloud_inside` billows, `cw_sky_claw`
- reads: inside the cloud...

**51b** · cut @ "got" (126.23) · **2.87 s** · MS of the claw + hoodie (object) · CRASH · no face
- cam: fr CLOUD · L the hoodie (0, -2.2, 0) · arel 20 · e -8 · r 5.5 · fov 40 · **CRASH 0.25** crashAt "hoodie", then hold into the 1.2 s fade
- move: CRASH 0.25 on "hoodie", hold
- in frame: no one
- act / faces: the claw holds the empty blue hoodie (`HoodieHang`), swinging gently; a sleeve sways; fade to black
- props / dress: `cw_hoodie_empty` (Hang), `cw_sky_claw`
- reads: this year, it got a hoodie.

- sound: `whine` g 0.2 + `rattle` g 0.15 (claw on screen, a slow creak); `zoom` 0.12 s before "hoodie"; music out with the 1.2 s fade.

---
## Clue -> payoff: where each planted clue is ON SCREEN (SCRIPT.md's table)

| clue (line) | planted in (sub-shot: what the viewer sees) | paid off in |
|---|---|---|
| She spent my quarters on the claw machine all year (9, 14) | 9a Pizza Pete's sign on the square; 9b Mia's palm, the quarter, the coin slot glowing; 14b her palm up again, eyes on the claw | 46a the same PIZZA PETE'S sign behind Mia; 46b the neon claw icon; 47a "with my lunch money", Daniel laughs |
| Teddy bears in tiny hoodies (10) | 10a the pile, push to the hero bear in a red hoodie, hood on its back | 33b ECU: the prongs close on Daniel's hood, bunched on his back like the bear's; 40a the bear again |
| She never won one, never cried (11) | 11a TRY AGAIN, empty claw; 11b Mia through the glass, calm, eyes on the claw | 46a "never wanted to win a bear" |
| The bear slid out of its hood, arms up; Mia clapped (12-13) | 12a grabbed by the hood; 12b ECU the slip, arms straight up, empty hoodie left in the claw; 13a Mia claps | 39b Mia throws her arms up ("ARMS UP!"); 40a the same ECU replayed; 41b Daniel's arms up; 42a he slides out, the empty hoodie stays |
| "You're cheering for the BEAR?" (14) | 14a crash on "BEAR", pockets out | 46a-b "she wanted to see how they got away" |
| Mia didn't scream, she watched the claw go up (29) | 29a Mia calm, Daniel panicking behind; 29b OTS over her hood up at the claw | 39 she is the one who knows what to yell |
| "I wear a helmet to eat cereal" (7) | 7a/7b the helmet, the one-ring spoon | 36a "careful kids don't jump"; 36b he hugs the prong instead of letting go; 37b holding on is why he goes up |
| One buttered raincoat; he gives it to Mia, wears his blue hoodie (15-18) | 15c ONE coat; 16a Mom looks at him, he looks at Mia; 17a he zips her in; 17b she squirts out; 18a hood up, CRASH on "blue" | 28b the prongs slide off her coat; 32a the only blue hoodie among the yellow; 33b the hood |
| Weak grip, it wobbles; the cow and Kyle get dropped (3-4, 25) | 3a floppy prongs; 3b the wobble; 3c the same wobble in the arcade; 4b the cow dropped; 25a Kyle dropped into the fountain | 37a it wobbles trying to drop Daniel; 42a he lets it; 43a SPLASH in the same fountain; 43b next to Kyle |
| Pact: "Stay next to me, and nothing grabs you." (19) | 19a hands (side-on two-shot), 19b OTS Mia -> Daniel says it, 19c OTS Daniel -> Mia nods | 48a the same side-on two-shot mirrored (she takes his hand); 49a OTS Daniel -> Mia says it back; 49b the hug |
| The sky claw IS an arcade claw | 3b/3c match cut (same framing, same wobble); 21a/21b the CLINK funnel / the coin slot match cut | the whole climax plays like the arcade (39-42) |

## Continuity

### Time and weather, in story order
"Every year" (0-3: the claw descending, the rule) -> **last year's Claw Day** (4, `CUR.memory`) -> "how Claw Day works" in a
kitchen (5) and an ordinary breakfast (6-8; Kyle's yard has the `morning` sun from the north-west, a different morning) -> **the
year at the arcade** (9-14) -> **Claw Day morning** (15-18, the window light draining from gold to violet) -> the porch with the
cloud building up the street (19) -> **noon** on the square (20), the cloud swallows the sun on "dark" -> the three tries
(21-33) -> the lift (34-42) -> the splash (43) -> the claw leaves (44) -> **the cloud breaks** (45) -> golden afternoon on the
square (46-50) -> inside the cloud (51) -> fade. In `claw` and `day` the key comes from the south-east, low, so the light keeps
its direction when the sky breaks; the cloud's violet only fades.

### Where people stand
- **Act 1.** Daniel: kitchen seat facing +Z (7), at the table behind Mia (8), beside Mia's stool in the arcade (9, 13-14), at the
  table (16). Mia: running through the kitchen (8), on the arcade stool facing the machine (9-14), at the table eating cereal
  (16). Mom: at the table buttering (5), at the counter (15), across the table (16). Kyle: his picnic table (6).
- **Act 2.** Kitchen: Daniel kneels by Mia on the clear floor (17); the hall doorway (18). Porch: Daniel kneels facing north, Mia
  faces south (19). Square from 20: Daniel at DanSpot, Mia at MiaSpot 1.8 u from him, Mom behind them in the second row, Kyle on
  KyleRim (23) -> in the air (24-25) -> **sitting in the fountain at KyleSit from 25 to the end** (visible whenever that part of
  the basin is in frame: 31b, 43b, 46-49 backgrounds). The claw takes Mia at MiaSpot (27-29) and lets her go there. Daniel is
  grabbed at DanSpot (33).
- **Act 3.** Daniel rises from DanSpot and drifts in over the water (35), ~8 u up (36), ~11 (37), above the roofs ~13 (38-42),
  falls straight down to DanSplash (43), sits in the water to the end. Mia: MiaSpot -> MiaRim on the rim to yell (39) -> MiaEdge
  on the west rim (46-47) -> into the water beside Daniel (48-49). Mom: in the crowd screaming (35) -> runs round the fountain
  (45) -> wades in (49). Screen direction: Daniel's POV shots look down and north-west; the lens on him in the air is always on the
  south-east side, so the square and the landmarks are below / behind him.

### Costumes and props, per line
| who / what | state |
|---|---|
| Daniel's glasses | **on in every line, 7-49** (`glasses: true`; the crooked variant only in 36-40). A Daniel frame without glasses is an error |
| Daniel's hoodie | blue, hood down 7-17; **hood UP in 18-19**; hood down again from 20 (bunched on his back, so the prongs hook it the way the bear's hood was hooked); `Stretch` 33-41; **off at 42a** (the slip) |
| Daniel's body | `av2_daniel` to 42a; `av7_daniel_tee` (white T-shirt) from the slip frame of 42a to the end; soaked from 43 |
| Daniel's helmet | on in 7 only (`cw_bike_helmet`) |
| Mia | own yellow striped tee 8-16; **buttered raincoat** from 17 (zipped) to the end, glossy; wet from 48 |
| Mom | lilac hoodie and glasses; spatula + full tub (5), empty tub (15); wet from 49 |
| Kyle | backpack always; a hot dog in his hand 6, 23-25 (floating by him 25-43); soaked from 25 |
| crowd kids | yellow raincoats; glossy (buttered) 20-45; NOT glossy in 4 (last year, the comic miss) |
| the claw | open coming down (0); closed rising (1); floppy (3); the cow (4); Kyle by the backpack (23-25); Mia (27-28); empty (29); shadow (31); Daniel by the hood (33-42); **the empty hoodie from 42a** (42, 44, 51). Never seen with a kid inside the cloud |
| the cloud | over the town in 0-4; through the kitchen window (15); up the street (19); over the square 20-45 (CLINK glow 21, 26; red 30-35); breaks 45; gone 46-50 (one wisp in 50b); inside 51 |
| the cards | TRY 1 (22), TRY 2 (26), LAST TRY red (30). Three CLINKs: 21, 26, 30 |
| the clock | 11:59 -> 12:00 at 20a; if seen later, past 12 |
| the shoe (1b) | red kid's sneaker on the cobbles by the south-east step; not seen again |
| Pizza Pete's sign | 9a and 46a-b, the same facade, same lit sign |

## Asset index (names as in `docs/ASSETS.md`)
- **Act 1**: `cw_storm_cloud`, `cw_sky_claw` + cable (code), `cw_fountain`, `cw_clock_tower`, `cw_school`, `cw_cow`,
  `cw_pizza_petes`, `house_a..d`, `townhall`, `st_lamp_classic`, `shoe`; arcade `cw_arcade_room`, `cw_claw_machine` (free-standing,
  `GlassBack`, sticker "3 TRIES - 25c", `Screen` "TRY AGAIN", `CoinSlot`, `MiniClaw`), `cw_bear` (hero + 25-30 instanced),
  `cw_stool`, `cw_arcade_cabinet`, `cw_quarter`, `cw_pockets`, `av_pizza_guy` (optional); kitchen `cw_kitchen_room`,
  `bt2_kitchen_table`, `bt2_kitchen_counter`, `bt2_raincoat_hook`, `cw_fridge`, `cw_kitchen_chair`, CLAW DAY calendar (canvas),
  `cw_raincoat_flat`, `cw_butter_tub`, `cw_spatula`, `cw_cereal`, `cw_bike_helmet`, `cw_pizza_slice`; Kyle's yard
  `fs_picnic_table`, `cw_hotdogs`, `house_b`, `st_picket_fence`, `cl_bike`; avatars `av2_daniel`, `av2_sophie`, `av2_mom`,
  `av7_kyle` (+ `cw_backpack`), `av_crowd_*`.
- **Act 2**: + `cw_raincoat_kid` (Mia + 30-40 kids), `cw_hood_dan` (`HoodUp` / `HoodDown`, `Stretch`), `in_coat_rack`, `door`,
  `in_shoe_rack`, `house_d` porch dressing (`in_plant_pot`, `st_postbox`, `cl_bike`), `cl_square_clock` (hands), `fs_banner_pole`
  ("CLAW DAY"), `fs_lantern_string`, `fs_stall` (butter stall), `st_bench_park`; code: TRY cards (`CUR.overlay`), the claw shadow
  decal, CLINK point light, `red` light, splash sprites (boat2 `splash()`).
- **Act 3**: + `cw_hoodie_empty` (`Flip`, `Hang`), `av7_daniel_tee`, `cw_roof_bits` (aerials, vents), `cw_cloud_inside`; code:
  mist cards, sun-shaft cards, the cloud break (`Break_0..7`), drips on the glasses, wet materials.
- **Faces** (ASSETS §5.14): `squeeze` (+ crooked glasses), `f_puff`, `f_soaked`, `f_watch` (optional).
- **New sound ids**: `clink rattle whine squeak jingle buzzer moo burp` (+ optional `clap scrape scream`).
- **Not needed by this cut**: `chair` (office chair), `ho_shop` (no second shop is featured; fine as background), `gt_*`, `bt_*`,
  `kv3_*`, raw `assets/rbx/m_*`, `bakePhoto` (no photos in this story).

## Deviations from `docs/ASSETS.md` §3 / `docs/SCRIPT.md` (decided here for clarity and for the zoom-out)
1. **No rule card in line 0** (SCRIPT: "Caption card: the rule"). FORMAT says no persistent title, and the one-word captions
   already spell the rule; a card would fight them. The TRY cards stay (they are the counter).
2. **The ECU budget**: 12b (the bear slipping out), 33b (the prongs on the hood) and 40a (12b replayed). ASSETS proposed 11, 35 and
   13/41: line 10's bears are a MEDIUM insert (the pile through the glass, each bear ~15 % of the height), and line 34's sneakers
   are a low insert with a 1.9 u frame and no head in it.
3. **The cast stands on the plaza at r ~6.3 on the north-west half, not on the rim**, so the fountain basin can hold the lens
   4.2-5 u from their faces (the zoomed-out distance) with nothing in between, and the south-east key lights them. Kyle alone
   stands on the rim (he is the show-off). "My feet left the ground" (34) is at the fountain's outer step.
4. **Line 9 adds the Pizza Pete's facade** (9a) to plant the sign that is behind Mia in 46.
5. **Two match cuts**: 3b -> 3c (sky claw / arcade claw) and 21a -> 21b (the CLINK funnel / the arcade coin slot).
6. **11b looks at Mia THROUGH the claw machine** from behind it: the machine is free-standing with a hideable `GlassBack`.
7. **Line 4 is `claw` + `CUR.memory`** (ASSETS: `day`): last year's Claw Day was under the cloud too; the memory grade says "last
   year".
8. **Hood up only in 18-19**; from 20 it is down on his back (like the bear's hood in 10a) for the grab in 33.
9. **Mia yells and also throws her own arms up on "ARMS"** (39b): it makes the instruction readable without words and rhymes with
   the bear and with 41b.

## What was checked, and what was not
- **Checked:** every cut word exists in `build/timing.json`, and every time and duration above was computed from it by
  `/tmp/claude-0/s/949951425115/scratchpad/s7/sl/gen.py` with `buildSubs()`'s rule (first sub at `start - 0.05`, cuts at
  `word.s - 0.04`, `'word#n'` 0-based, the last line to `total + 1.6`); the header numbers come from the same script. Every
  stated head % with an explicit `fov` and `r` was recomputed from `r = h_mesh / (2 h tan(fov/2))` and matches within ~1.5 points
  (Daniel 0.46 and Mia 0.41 from ENGINE/ASSETS; Kyle ~0.50 and Mom ~0.535 are my estimates, scaled by their heights). I LOOKED at
  `../boat2/out/zoom_test.jpg`: option B's faces are about 10-14 % of the height with the shoulders, chest and the place showing,
  which is what the 13-15 % targets here aim at. The fovs authored here run 30-48, median 40.
- **Not checked:** nothing in this list has been rendered or measured. The world map (§0.1) is a proposal: `sets.js` is still the
  placeholder (fountain r 3.6, no clock tower, school, Pizza Pete's, cloud or claw), and almost every `cw_*` asset is unbuilt. The
  camera positions are hand-placed against that proposed map and the clearances (basin lens, aisles, porch end, arcade back) are
  reasoned, not raycast: the act authors must run `docs/lake_style/tools/measure.js` + `src/head_size.py` on the real sets and
  LOOK at stills at FRAC 0.2 / 0.5 / 0.8. Head % for shots aimed with `P -> L` assume `r` is the lens-to-head distance (I computed
  those distances by hand). The sound cues are a plan (8 of them need new samples in `audio.py`). All timings are the Piper
  placeholder's; the user's recording will lengthen most shots (Piper runs at 4.2 words/s).
