> **HARD REQUIREMENT FROM THE USER: the bell must be VISIBLE whenever it rings.** Every frame where a bell sound plays (events 'bell', 'bells', 'handbell') must show the ringing bell clearly in frame, unobstructed, lit and swinging: the town-hall bell in line 2 (2b/2c) and line 23 (midnight), and the handbell in Daniel's hand in lines 12-14 (it must swing in his hand with the clapper moving). If a sound cue falls on a shot without the bell, move the cue or the cut.

> **NARRATION UPDATE (coordinator, after this list was written):** build/timing.json now holds the FINAL narration: the user's own voice for all 33 lines (total ~2:27). Some phrases were cut, so some cut-in words cited below no longer exist: line 5 no longer has "He always told me the same thing", line 9 no longer has "He didn't look surprised", line 14 no longer has "Then a voice came from the other side", line 24 no longer has "The mayor was leading them", line 26 no longer has "He leaned closer and whispered". Lines 24-32 are now the user's wording (see timing.json 'lines'). When a cited word is missing, use the nearest remaining word or the same fraction of the line. Resolve words from build/timing.json, never hard-code times.

# "In this town, never look at the lake after dark" — director's shot list

Hand-authored for the user's narration (`build/timing.json`, total 149.8 s). It replaces the automatic `cam()` sub-shot variation
(hash-picked framing every ~1.3 s) with chosen shots. Each line has 1-4 sub-shots. Every cut lands on a word, and each composition is
picked for what that word says.

How to read an entry:

- **cut @ word (t)**: the sub-shot starts at that word's `s` time from timing.json (absolute seconds). The first sub-shot of a line starts at the
  line's shot start (`start - 0.05`). Lines 24-32 are the **placeholder voice**. Their cuts are given as **u fractions of the line**. Do not key
  them to word times, because they will change when the user sends the rest of the recording.
- **comp**: composition type, camera `pos -> target` in scene coordinates, fov, lens feel.
- **move**: what the camera does, measured on the reference: push % = image-scale change over the sub-shot, linear in time.
  Crash = a 30-75 % push in 0.15-0.3 s at the start, then hold.
- **act**: who is in frame, the R6 clip (`anims/r6.json`) or pose option, and the face.
- **dress / light / sfx**: props added for this shot, the practical light motivating it, and sound cues (existing event ids: bell, curtain, lock,
  birds, sting, boom, whisper, knock, handbell, knock_in, whoosh, splash, bells, cheer, rumble, drip, drone; plus files in `sfx/`).
- **ref**: the reference frame(s) the composition is taken from (`qa/ref/r###.jpg`).

Coordinates (from scene.js): LAKE centre (0,0,-22), radius 16, so the town shore line is at z ≈ -6. Road z = 4 (sidewalks z 1.3 / 6.7).
House row z = 13, fronts facing -Z, x = -44, -31, -5 (Sophie), 8 (Daniel), 21, 34, 47. Back row z = 30. Fence line z 7.62. Town hall
(-17,0,15) at scale 1.6: front steps around z 9.9, door z ≈ 11.6, clock face ≈ (-17, 7.8, 13.2), bell centre ≈ (-17, 10.1, 15), BellPivot at local
y 6.9 (×1.6). Bridge (-6,0,-13): deck top 1.13, flat deck z -19..-7. Dock x = 13, z -4..-11, deck top 0.45. Inspector office at (14.5,0,-1.2).
Interiors: BED (300,0,0), HALL (340,0,0), OFF (380,0,0); in every room the back wall is at z -4.6, the side walls at x ±5.6 and the ceiling at 6. Below,
`BL()/HL()/OF()` mean room-local coordinates.

---

## 0. Global direction (applies to every shot)

1. **Cutting**: the reference median is 1.3 s, but shots vary from 0.4 to 3.7 s. Here, 107 sub-shots over 150 s give a mean of 1.40 s. Line 2 has 5 sub-shots, the one exception to the 1-4 rule: the mayor, the bell, the curtains and the lock are each named in the line. Long holds
   (2-3 s) go only on reveals: the photo, the note, Sophie on the porch. Inserts (clock, bell, shoes, door, lock) run 0.6-1.0 s.
2. **Camera**: about 75 % of sub-shots are constant-speed push-ins (5-20 %). About 18 % are lateral pans of 6-15° with a 1-3° roll drifting the
   same way. About 8 % are slow pull-outs, used for emptiness and "nobody's there". A crash zoom goes only on a story beat word, marked
   **CRASH**. There is no handheld shake, except one-frame door/knock jolts (≤ 0.03) and the bells at midnight.
3. **Angles**: Roblox-video grammar. Low angles at knee or waist height, looking up at characters with sky and roofline behind (r004, r012,
   r019, r058). Chest-up centred portraits for dialogue (seq @131 s: protagonist portrait with clock and frame behind). Over-the-shoulder shots
   with a soft, out-of-focus head in the foreground corner (r049, r087, r120). Top-down shots (r010, r060, r105). Long streets with a vanishing
   point (r103, r104). Walls of crowd faces (r002, r009, r023).
4. **Look**: warm golden hour like the reference: low sun 15-20° above the horizon, orange key, long shadows, teal sky with lit cumulus, strong
   vignette. Night is **not** a flat navy wash: blue-teal moonlight fill with **warm practicals** (windows, porch bulbs, lanterns, torches) as key on
   faces, plus a moon glint path on the water. Fog look only for the two "morning after" shots (6, 11).
5. **Acting**: nobody stands still in a T-pose idle. Each character in frame gets a clip, a look target and a face change timed to a word.
   Faces from cast v2 (`c_*` faces + old set): neutral, talk, worried, shock, sad, cry, smug, sus, grin, happy, angry, evil (smile), terror,
   blank, sleep, black (eyes).
6. **Story mechanic (never break)**: reflection-only figures (`reflOnly`) in sub-shots 1b, 4b-4d, 20b-20c, 22b-22d, 27a-27d, 28b-28d, 32a-32b.
   Any shot with a real person standing over the water gets `noRefl` on that person when the reflection twin must differ. The note in 22d must fill
   ≥ 40 % of frame width and read "DON'T LET THEM / RING THE BELL" in the reflection.

---

## 1. Shot list

### Line 0 — "In this town, nobody is allowed to look at the lake after sunset," (0.00-3.24)

**0a** · cut @ start (0.00) · 1.17 s
- comp: high wide establishing shot of Lake Rd at golden hour. pos (22, 14, 22) -> target (-2, 1, -8), fov 48. The roofline of Daniel's house is in the bottom
  right foreground, with the street running diagonally to the town-hall tower and the lake glowing at the top of frame.
- move: push 10 %, pan 6° left, roll +1.5°.
- act: 6-8 crowd avatars (av_crowd_04 mailman, 06 old lady, 09 kid, 22 woman) walking home along the sidewalk (`walk`); one mom (crowd_16) pulls
  a kid (crowd_17) by the hand away from the shore path.
- dress: st_lamp_classic row (LampGlass on), lantern strings already up, a bicycle against Daniel's fence.
- light: sun low from -X (behind the lake, so it back-lights everything). Windows start to glow at 30 %.
- sfx: amb_suburb.wav fading under, bird_1 once. · ref r103, r081.

**0b** · cut @ "nobody" (1.17) · 1.06 s
- comp: low angle at knee height (y 0.6) behind two townsfolk who **turn their backs** on the lake. pos (-1.5, 0.6, -2.4) -> (-1.0, 1.8, 2.5), fov 42. Their
  heads are big in frame against the warm sky, and the houses are behind them.
- move: push 8 %.
- act: crowd_15 (old man) and crowd_22 turn from the lake (`look` clip, then 180° yaw spring at 1.4 s), face sus / worried.
- sfx: step_grass_0, step_grass_2. · ref r004 (low angle against the sky), r012.

**0c** · cut @ "lake" (2.23) · 1.01 s
- comp: hero insert of **fs_warning_sign** "NEVER LOOK AT THE LAKE AFTER DARK" on the shore path, with the lake and sunset behind. pos (-2.5, 1.3, 0.4) ->
  (-2.5, 1.4, -4.0), fov 40.
- move: **CRASH** 35 % on "lake" (0.2 s), then a 3 % creep.
- dress: reeds (nt_reeds) left of the posts, a fs_torch unlit, a nt_grass_tuft in the foreground.
- sfx: whoosh_1 on the cut, a low drone starts. · ref r095, r096.

### Line 1 — "because sometimes when you look at the water, you see someone standing behind you, and when you turn around, there's nobody there." (3.19-8.41)

**1a** · cut @ start "because" (3.19) · 1.30 s
- comp: OTS from behind Daniel, who crouches at the end of the dock looking into the water. pos (12.6, 1.4, -6.8) -> (13.2, 0.0, -12.5), fov 45.
  The back of his hair fills the left foreground third, and the water fills the rest.
- move: push 8 %.
- act: Daniel (av2_daniel) `crouch` clip, held; head tilt down (headX 0.4); face neutral.
- light: golden dusk, low sun behind the camera.
- sfx: water lapping on the dock piles (amb). · ref r049, r087.

**1b** · cut @ "water," (4.49) · 1.96 s **[reflOnly]**
- comp: **TOP-DOWN** straight down onto the water at the dock's end. pos (13.0, 4.5, -11.6) -> (13.0, 0, -11.7), fov 40. Daniel's mirrored face
  and sky fill the frame. On "someone" (5.23) a pale figure fades in **behind** his reflection (ghost, reflOnly, 0.4 s fade) and stays.
- move: push 15 %, roll +2° over the shot.
- act: Daniel `idle` with calm 0.4 and noRefl off (his reflection shows); ghost `idle`, face hollow, lookAt 'camR'.
- dress: two nt_lilypads at the edge of frame, a coil of rope on the dock edge entering top left.
- sfx: whisper at 5.23, sting at 5.99 ("behind you"). · ref r060 (top-down into the well), r105.

**1c** · cut @ "turn" (6.77) · 0.70 s
- comp: low angle from water level on the lake side, looking up at Daniel as he whips round. pos (12.6, 0.15, -12.8) -> (13.0, 1.6, -11.0), fov 50.
- move: **CRASH** 30 % on the turn.
- act: Daniel `whoa` clip (first 0.4 s), body yaw 180° spring (snap 5 Hz), face shock.
- sfx: cloth_0, a quick wood creak (step_wood_1). · ref r082 (extreme low), r058.

**1d** · cut @ "there's" (7.47) · 0.99 s
- comp: his POV: the empty dock and shore path behind him, a lifebuoy post, the town lamps far off. pos (13.0, 1.5, -10.2) -> (12.4, 1.2, -1.0),
  fov 46.
- move: **pull-out** 8 %, pan 4° right, roll -2°.
- act: nobody. One lantern on the bell post swings slightly (no wind anywhere else).
- dress: fs_lifebuoy_post, fs_bell_post at the dock root, rope coil.
- sfx: silence, then the drone swells. · ref r097 (empty fence landscape).

### Line 2 — "Every evening at exactly 8 PM the mayor sounds the town bell. Everyone closes their curtains, locks their doors," (8.41-13.60)

**2a** · cut @ start "Every" (8.41) · 1.76 s
- comp: low angle up the town-hall tower to the **clock face** (hands at 8:00, as modelled) against a burnt-orange sky. pos (-15.2, 1.2, 4.0) ->
  (-17, 7.8, 13.2), fov 38.
- move: slow push 6 % until "8" (9.51), then **CRASH** 40 % into the clock face.
- act: two pigeons (optional) take off from the cornice.
- light: sun just touching the horizon; tower windows glow.
- sfx: clock tick ×3, then a clunk at 9.51. · ref r058 (low against the sky), seq @105 (wall-clock insert).

**2b** · cut @ "the" (10.17) · 0.94 s
- comp: inside the belfry: low angle on the **mayor** pulling the BellRope, bell above him in frame. pos (-17.6, 9.5, 13.0) -> (-17, 10.8, 15),
  fov 52.
- move: push 10 %.
- act: mayor (av2_mayor) `hold` clip on both arms raised, with a 0.4 s downward pull (ArmR/ArmL x from 2.6 -> 1.6) at 10.41 ("sounds"). Face
  neutral, stern.
- sfx: rope creak. · ref r014 (bell with frame edge).

**2c** · cut @ "bell." (11.11) · 0.71 s
- comp: **the reference's signature shot**: extreme low angle looking up into the swinging bell, with the stone piers framing it and the warm town
  and lit windows beyond. pos (-16.4, 9.3, 13.4) -> (-17, 10.4, 15.2), fov 55.
- move: none (the bell swing is the motion); 2° roll.
- act: BellPivot rotation.z = 0.45·sin(t·5); ClapperPivot lags by 0.08 s.
- sfx: **bell** on 11.11 (big, with long tail). · ref r000, r007, r035, r064.

**2d** · cut @ "closes" (11.82) · 1.02 s
- comp: exterior, frontal and slightly low, on house 21's upstairs window: a neighbour (crowd_13) yanks the curtains shut and the window goes dark
  behind them. pos (19.6, 2.4, 5.2) -> (21, 4.0, 9.8), fov 34 (long lens).
- move: push 6 %.
- act: crowd_13 reach clip -> curtains close (curtain.glb ×2 behind the window, x-slide 0.6 m in 0.3 s), face worried.
- sfx: **curtain** at 11.95. · ref r027 (facade with a person centred).

**2e** · cut @ "locks" (12.84) · 0.81 s
- comp: insert inside Daniel's hallway: CU of the front-door deadbolt and the brass knob as a hand turns it. pos HL(-0.4, 1.3, -3.6) -> HL(-0.4, 1.0,
  -4.3), fov 40.
- move: **CRASH** 25 % on "locks".
- act: Mom's hand (av2_mom ArmR in frame), `point`-shaped reach.
- dress: door.glb (KnobBack side), a key hook with 3 keys, a coat on in_coat_rack, out of focus on the left.
- sfx: **lock** at 12.90, door rattle. · ref r026, r101 (door-edge insert).

### Line 3 — "The lake is beautiful during the day. It's perfectly still," (13.60-16.13)

**3a** · cut @ start "The" (13.60) · 1.55 s
- comp: wide golden-hour postcard of the lake from the town shore, high. pos (-12, 7, -1) -> (2, 0, -26), fov 52. The bridge runs diagonally in the left
  third. Kids are on the dock, a rowboat sits by the dock and lily pads are on the far side.
- move: pan 10° right, roll +1.5°.
- act: kid crowd_09 `skip` on the shore path; Daniel and friend on the dock dangling feet (`sit`); crowd_31 `wave` at the rowboat.
- dress: fs_rowboat at (15.0, 0, -9.2), birches on the far shore, picnic table with a gingham cloth.
- light: warm afternoon sun from +X; turquoise water.
- sfx: **birds** (bird_0..2), a kid laughing. · ref r106, r095.

**3b** · cut @ "It's" (15.15) · 1.03 s
- comp: water-level slider shot: lens 0.25 above the water, mirror-flat surface; the bridge and pines perfectly mirrored, the horizon on the centre line.
  pos (-11, 0.25, -9) -> (-6, 0.6, -15), fov 44.
- move: push 6 % (slow, glassy).
- act: a single leaf (or dragonfly) on the water, no ripple.
- sfx: birds continue, a soft water tone. · ref r097.

### Line 4 — "But at night, something changes. The reflections stop matching. If you wave, your reflection doesn't wave back." (16.13-21.65)

**4a** · cut @ start "But" (16.13) · 2.34 s
- comp: **match cut** of 3b at night: same lens position and target, moon glint path, warm porch lights on the far bank. On "something"
  (17.47) concentric ripples spread from the centre with no source.
- move: push 6 % continuing from 3b (the cut is the only change).
- sfx: a whoosh_0 reversed into the cut, the birds stop dead, crickets, a single deep **boom** at 17.47 under the ripple. · ref r097 (same frame, new
  light).

**4b** · cut @ "The" (18.47) · 1.42 s **[reflOnly]**
- comp: low angle from the water's edge looking back at Daniel on the shore: him in the top half, his reflection in the bottom half. pos (2.2,
  0.35, -9.2) -> (2.0, 0.6, -5.4), fov 46.
- move: push 10 %.
- act: Daniel `idle`, headX 0.3 (looking down at the water), face worried; danT matches him for now.
- light: Daniel's house porch light (warm) behind him, moon rim from -Z.
- sfx: low drone. · ref r012, r021.

**4c** · cut @ "If" (19.89) · 0.82 s
- comp: same axis, tighter waist-up: Daniel lifts his hand and waves. pos (2.1, 0.5, -7.6) -> (2.0, 0.9, -5.4), fov 44.
- move: push 12 %.
- act: Daniel `wave` clip (noRefl true), danT `idle` calm and **not waving**. Face: neutral -> worried at 20.39.
- sfx: none (silence sells it). · ref r006.

**4d** · cut @ "doesn't" (20.71) · 0.99 s **[reflOnly]**
- comp: tilted down onto the reflection only; Daniel's real legs show at the top edge. pos (2.0, 1.4, -7.4) -> (2.0, -1.2, -5.6), fov 40.
- move: **CRASH** 40 % on "doesn't", then hold. Roll -2°.
- act: danT stands still; at "back." (21.17) its face goes blank -> smug, and its head tilts 10°.
- sfx: **sting** at 21.17. · ref r060.

### Line 5 — "My dad used to be the town's lake inspector. He always told me the same thing. Never look at the lake after dark, no matter what you hear." (21.65-27.18)

**5a** · cut @ start "My" (21.65) · 1.94 s
- comp: golden-hour flashback (sepia 0.15, +warm): low angle on Dad at the dock root in inspector gear, checking a depth gauge post with his
  clipboard; Daniel (younger, scale 0.85) beside him. pos (10.2, 0.8, -1.8) -> (13, 1.9, -5.2), fov 44. The dock runs away into the lake behind them.
- move: push 8 %, pan 4° right.
- act: dad (av2_dad) `hold` with clipboard.glb in his left hand, writing gesture; at "inspector" (22.93) he looks up and gives a little `hello` at
  camera; Daniel `skip` in place → `idle`. Faces: happy / grin.
- dress: fs_lifebuoy_post, fs_bell_post, rope coils, tackle box (st_crates small), dock.glb.
- light: warm sun behind the camera, faces fully lit.
- sfx: birds, step_wood_0. · ref r021 (character centred with a building behind), r114 (holding a prop).

**5b** · cut @ "He" (23.59) · 1.21 s
- comp: OTS over young Daniel's shoulder (soft head in the bottom-left corner) up to Dad crouching to his level. pos (13.9, 1.1, -3.4) -> (12.8, 1.3,
  -5.6), fov 42.
- move: push 6 %.
- act: dad `crouch` clip, talk; face neutral -> serious (sus) at "same thing".
- sfx: none. · ref r049, r120 (OTS with a foreground head).

**5c** · cut @ "Never" (24.80) · 1.38 s
- comp: chest-up portrait of Dad, centred, eye-level-low, the lake behind him blurred and getting darker (grade drifts from gold to blue across the shot).
  pos (13.6, 1.25, -3.6) -> (12.8, 1.5, -5.6), fov 36.
- move: push 15 %.
- act: dad `point` raised finger (ArmR) on "Never", head shake on "dark"; face worried.
- sfx: a faint water swell. · ref seq @131 (portrait).

**5d** · cut @ "no" (26.18) · 1.05 s
- comp: dusk lake surface from the dock edge, nothing in it; a faint ripple drifts toward camera. pos (13, 0.9, -11.4) -> (12, 0, -20), fov 48.
- move: **pull-out** 6 %.
- act: none.
- sfx: **whisper** (barely audible "Daniel…") at 26.64 under "what you hear". · ref r097.

### Line 6 — "He'd been gone for three years." (27.18-28.76)

**6a** · cut @ start "He'd" (27.18) · 1.58 s
- comp: **TOP-DOWN** onto the end of the dock in morning fog: the clipboard lying on the planks, its paper soaked, one rubber boot on its side,
  the ladder going down into grey water. pos (13.0, 5.5, -10.0) -> (13.0, 0.45, -10.2), fov 38.
- move: push 10 %, roll +2°.
- dress: clipboard.glb at (13.3, 0.45, -9.6) rotated 0.4, a boot (shoe.glb scaled ×1.6, dark green), rope coil, a dropped pencil.
- light: flat fog look, no shadows.
- sfx: **boom** at 27.23, a lone gull. · ref r105, r111 (floor detail).

### Line 7 — "I was sitting in my bedroom when I heard him outside. Daniel? Daniel, come here. It's Dad." (28.76-32.85)

**7a** · cut @ start "I" (28.76) · 1.38 s
- comp: bedroom wide from the doorway corner, slightly high: Daniel sitting on the edge of his bed under the table lamp, the window with its curtains
  half open on the right, toy box and posters. pos BL(4.6, 3.2, 4.2) -> BL(-2.2, 1.2, -2.6), fov 52.
- move: push 8 %.
- act: Daniel `sit` (on the bed edge y 0.85), reading a comic (hold 0.5), face neutral.
- dress: see Bedroom set below; in_lamp_table on the nightstand ON.
- light: warm lamp key from the left, cool moon through the window.
- sfx: clock tick in the room, page turn (cloth_2). · ref r040, r113 (interior wide with the character by a door).

**7b** · cut @ "heard" (30.14) · 0.84 s
- comp: low CU of Daniel's face as his head snaps toward the window. pos BL(-1.0, 1.3, -0.6) -> BL(-2.4, 1.9, -1.8), fov 40.
- move: **CRASH** 25 % on "heard".
- act: `look` clip head snap (headY 0.9 spring), face neutral -> shock.
- sfx: cloth_0. · ref r087.

**7c** · cut @ "Daniel?" (30.98) · 1.33 s
- comp: exterior night through the gap in the curtains: Dad standing in the dark garden, lit cold from below, perfectly still; the window frame
  makes a frame within the frame. pos BL(1.5, 2.4, -3.8) -> BL(1.5, 1.7, -7.6), fov 30 (long lens).
- move: push 12 %.
- act: dad `idle` calm 0.3, face blank, a slow `hello` wave on "come here" (31.81); keep him solid (the horror comes from stillness).
- dress: outside: picket fence, nt_bush_round, garden gnome (nt_mushrooms), a wet footprint trail from the lake.
- light: a cold porch spot on him only.
- sfx: **whisper** layer on the voice. · ref r100 (dark interior with a figure).

**7d** · cut @ "It's" (32.31) · 0.54 s
- comp: OTS from behind Daniel: Dad's **shadow** is cast on the closed curtains, raising a hand. pos BL(-0.6, 1.9, 0.4) -> BL(1.5, 2.3, -4.3), fov 44.
- move: push 10 %.
- act: Daniel back of head, frozen; shadow = dad silhouette (a black plane with alpha, or porch light behind dad shadow-casting onto curtain.glb).
- sfx: low sting. · ref r087.

### Line 8 — "I almost opened the curtains. Then I remembered the rule." (32.85-35.13)

**8a** · cut @ start "I" (32.85) · 1.24 s
- comp: CU of Daniel's hand reaching for the curtain edge, his face soft behind it. pos BL(0.2, 2.3, -3.2) -> BL(0.9, 2.3, -4.3), fov 36.
- move: push 18 % (slow tension).
- act: Daniel ArmR `reach` 0 -> 0.8; the curtain edge moves 4 cm, then stops; face worried.
- sfx: cloth_2 (curtain fabric), heartbeat. · ref r087.

**8b** · cut @ "Then" (34.09) · 1.09 s
- comp: side medium: Daniel lets go, steps back and slides down against the wall next to the window into a crouch, eyes shut. pos BL(3.6, 1.4, -1.5)
  -> BL(0.2, 1.2, -4.0), fov 46.
- move: **pull-out** 6 %.
- act: Daniel `crouch` clip blend-in at 34.29, face shock -> sleep (eyes squeezed) at "rule".
- light: lamp off (warm intensity -> 0.3) as he backs off.
- sfx: bodyfall_0 (soft, the slide down). · ref r111.

### Line 9 — "The next morning, I ran to the mayor He didn't look surprised. He just said, if you hear someone you love calling from the lake, they're not calling you. They're trying to remember you." (35.13-42.67)

**9a** · cut @ start "The" (35.13) · 1.36 s
- comp: low ground-level tracking shot: Daniel runs across the cobbled town-hall square toward camera in morning gold, with the hall's portico behind.
  pos (-15, 0.5, 3.2) -> (-16.5, 1.3, 8.8) (camera retreats 2 m during the shot), fov 46.
- move: dolly-back matched to his speed (he grows 10 % in frame).
- act: Daniel `run` clip, face worried; a crowd_04 mailman at the postbox turns to watch (`look`); pigeons scatter.
- dress: see Town hall square below.
- sfx: step on cobble ×4, a dog barking far off. · ref r008, r015, r098 (running on cobble).

**9b** · cut @ "He" (36.49) · 1.14 s
- comp: office wide from the door, desk centred, mayor writing and not looking up, clock and the two frames on the back wall. pos OF(2.4, 2.6, 4.2) ->
  OF(0, 1.6, -2.8), fov 50.
- move: push 8 %.
- act: mayor `sit` at chair.glb behind desk.glb, writing (ArmR small loop); on "surprised" (36.85) he lifts his head slowly (headX 0.3 -> 0)
  without moving his body. Face neutral.
- light: warm desk lamp (banker's lamp on desk.glb) and a window shaft from the left.
- sfx: pen scratching, clock tick. · ref r049, r120 (desk wide), seq @131.

**9c** · cut @ "said," (37.63) · 2.52 s
- comp: chest-up portrait of the mayor, centred, eye level a bit below his eyes; the clock top left and the photo frame top right behind him.
  pos OF(0, 2.15, -0.4) -> OF(0, 2.3, -3.3), fov 36.
- move: push 7 %.
- act: talk; hands folded on the desk (`hold` 0.4), small head tilt on "love"; face neutral -> smug at "lake".
- sfx: none. · ref seq @131 (portrait with clock behind), r114.

**9d** · cut @ "they're" (40.15) · 2.57 s
- comp: reverse OTS: the mayor's shoulder and the back of his head in the foreground left, Daniel standing before the desk, small and worried.
  pos OF(-0.6, 2.4, -3.8) -> OF(0.6, 1.6, 0.6), fov 42.
- move: push 10 %; on "remember" (41.82) the push accelerates to +20 % (a slow crash).
- act: Daniel `idle` calm, lookAt the mayor's head, face worried -> shock at "remember you".
- sfx: sting (soft) at 42.12. · ref r049, r116 (two-shot).

### Line 10 — "A little girl named Sophie disappeared. she heard her brother calling her from the lake. But Sophie didn't have a brother." (42.67-47.02)

**10a** · cut @ start "A" (42.67) · 0.84 s
- comp: dusk: Sophie playing hopscotch on the sidewalk in front of her gate (house x -5), medium, character centred with her house behind
  (the reference's dancing-girl frame). pos (-3.6, 0.9, 1.6) -> (-4.5, 1.2, 6.4), fov 44.
- move: push 8 %.
- act: Sophie (av2_sophie) `skip` clip in place, face happy.
- dress: chalk hopscotch decal on the sidewalk (canvas texture plane at (-4.5, 0.17, 6.4)), jump rope on the grass, st_gate open 0.5 rad, flowerbed.
- light: low sun from the lake (-Z) rims her, and the house windows are warm.
- sfx: kids' ambience far off. · ref r008, r015, r036 (girl centred, house behind).

**10b** · cut @ "disappeared." (43.51) · 0.81 s
- comp: insert: a **MISSING** poster of Sophie stapled to a lamppost, the edges fluttering. pos (-9.0, 1.7, -0.4) -> (-9.5, 1.6, 1.0), fov 36.
- move: **CRASH** 30 %.
- dress: poster plane (canvas texture: "MISSING / SOPHIE / age 8", her face) on st_lamp_classic at (-9.5, 0, 1.0); a 2nd older poster under it, torn.
- sfx: paper flap, boom (small). · ref r102 (sign close-up with the town behind).

**10c** · cut @ "she" (44.32) · 1.16 s
- comp: low CU profile: Sophie freezes mid-hop and turns her head toward the lake; behind her the street runs down to the water. pos (-6.4, 0.8, 5.6)
  -> (-4.5, 1.5, 6.4), fov 40.
- move: push 12 %.
- act: `look` clip head turn to -Z (headY -0.9 spring), body still; face happy -> blank at "brother".
- sfx: **whisper** "Sophie…" (a boy's voice, reversed tail). · ref r087.

**10d** · cut @ "lake." (45.48) · 1.59 s
- comp: long street from behind her at child height: Sophie walks away down the middle of Lake Rd toward the glowing lake, the lamps converging
  (vanishing point centred). pos (-4.0, 1.0, 9.0) -> (-3.0, 0.8, -6.0), fov 40.
- move: **pull-out** 8 % (she gets smaller).
- act: Sophie `walk` calm (amp 0.6), arms limp, head fixed on the lake.
- sfx: step_grass_1, crickets, sting at 46.63 ("brother."). · ref r103, r104 (long street, vanishing point).

### Line 11 — "They found her shoes on the shore. Nothing else." (47.02-49.71)

**11a** · cut @ start "They" (47.02) · 1.08 s
- comp: fog morning, wide: a line of searchers with flashlights along the shore, Sophie's mom on her knees in the middle. pos (8.5, 2.2, -1.5) -> (2.0,
  0.8, -6.0), fov 50.
- move: pan 8° left, roll -1.5°.
- act: 8 crowd avatars `sneak`/`walk` slow along the shore holding flashlights (hold 0.6); crowd_16 (mom) kneeling (`crouch`), face cry.
- sfx: distant calls "Sophie!", gull. · ref r098.

**11b** · cut @ "shoes" (48.10) · 1.66 s
- comp: low CU at sand level of the two pink shoes (shoe.glb ×2), one tipped on its side, water lapping at the toe; the searchers' legs blurred behind.
  pos (4.3, 0.25, -4.8) -> (2.85, 0.1, -6.35), fov 36.
- move: push 15 %.
- dress: shoes at (2.6, 0, -6.4) ry 0.3 and (3.1, 0.05, -6.3) ry -1.9, tipped 80°; a wet footprint trail into the water; a hair clip.
- sfx: **boom** at 48.10, waves, a quiet sting on "else" (49.21). · ref r111.

### Line 12 — "every house received a special bell. If you heard three knocks on your front door, you were supposed to ring it. Never open the door. Never answer. Just ring the bell." (49.71-56.63)

**12a** · cut @ start "every" (49.71) · 1.23 s
- comp: low angle up the town-hall steps: the mayor hands out handbells from a crate to a queue of townsfolk. Crowd heads fill the bottom of frame and the
  portico is above against the sky. pos (-17.4, 0.7, 4.8) -> (-17, 2.4, 10.2), fov 48.
- move: push 8 %.
- act: mayor `hold` + handing gesture (ArmR reach 0.6 cycling every 0.6 s); 10 crowd members queue (`idle`, varied stances), 2 walk away holding
  bells.
- dress: st_crates with handbells (handbell.glb ×6 in a crate), a notice board on the hall wall ("CURFEW 8 PM").
- sfx: crowd murmur, a handbell tested once (tiny ring). · ref r004, r011, r020 (low angle with crowd heads in the foreground).

**12b** · cut @ "bell." (50.94) · 1.08 s
- comp: hero insert of the handbell on the hallway side table, the lamp beside it, the front door soft behind. pos HL(-3.0, 1.5, -2.1) -> HL(-4.2,
  1.3, -3.6), fov 34.
- move: push 15 %, roll +1°.
- dress: in_lamp_table ON, a doily, a framed family photo face down, a key bowl.
- light: lamp-warm key, the brass glints.
- sfx: a soft metallic shimmer. · ref r114 (hero prop).

**12c** · cut @ "knocks" (52.02) · 2.11 s
- comp: flat, symmetric frontal shot of the front door from inside the dark hall, the door centred, two coats hanging on the left. pos HL(-1.0, 1.6, 1.4) ->
  HL(-1.0, 1.4, -4.4), fov 44.
- move: push 12 %.
- act: none. The door is shown as the threat, with the light under it flickering once at "front door".
- dress: door.glb, in_shoe_rack, in_coat_rack, in_rug, in_plant_pot.
- sfx: three light knocks (wood_knock_0..2) at 52.02, 52.20, 52.44 as illustration (quiet). · ref r026.

**12d** · cut @ "Never" (54.13) · 2.55 s
- comp: Daniel at the foot of the stairs, MCU, slightly low: he lifts the bell into frame between him and the camera, the door behind him out
  of focus. pos HL(-1.6, 1.3, -2.8) -> HL(-2.6, 1.6, -1.0), fov 40.
- move: push 10 %.
- act: Daniel `hold` ArmR with bellInHand, nods on "Never answer", mouths along (talk 0.3); face worried -> sus.
- sfx: none until **handbell** tap at "ring" (55.95). · ref r114, r115.

### Line 13 — "Until last night. At exactly 8 PM I heard three knocks. Knock, knock, knock." (56.63-60.41)

**13a** · cut @ start "Until" (56.63) · 0.90 s
- comp: exterior night: Daniel's house frontal from the street, every window warm, the street empty and lamps on. pos (8, 1.4, 1.2) -> (8, 3.0, 12),
  fov 46.
- move: push 8 %.
- dress: Daniel's yard (see below), the bike against the fence, the porch light on.
- sfx: crickets, a far dog. · ref r027, r006 (house facade).

**13b** · cut @ "At" (57.53) · 1.00 s
- comp: insert of the hallway wall clock (m_clock) at 8:00. pos HL(3.0, 4.0, -2.2) -> HL(3.5, 4.2, -4.4), fov 34.
- move: **CRASH** 30 % on "8" (57.89).
- sfx: clock **chime ×1** on 58.09. · ref seq @105 (clock insert).

**13c** · cut @ "I" (58.53) · 1.23 s
- comp: high angle from the top of the stairs down on Daniel, who has frozen on the bottom step facing the door. pos HL(-4.2, 4.4, 3.0) -> HL(-2.0,
  0.8, -1.8), fov 48.
- move: push 6 %.
- act: Daniel `idle` -> frozen (calm 0.2), face worried; flinch on "knocks".
- sfx: heartbeat. · ref r010, r024 (high angle).

**13d** · cut @ "Knock," (59.76) · 0.65 s
- comp: CU of the door, the knocker and knob plate, very tight. pos HL(-0.6, 1.5, -3.2) -> HL(-1.0, 1.4, -4.4), fov 38.
- move: a 0.03 jolt per knock (knockShake); no push.
- sfx: **knock** ×3 (wood_knock_1..3) at 59.76, 59.90, 60.10. · ref r026.

### Line 14 — "I grabbed the bell and rang it as hard as I could. Then a voice came from the other side. Daniel? It's Sophie. Sophie." (60.41-65.17)

**14a** · cut @ start "I" (60.41) · 0.86 s
- comp: CU of the side table: Daniel's hand snatches the bell, which leaves frame upward. pos HL(-3.4, 1.6, -2.6) -> HL(-4.2, 1.1, -3.6), fov 36.
- move: whip pan 12° following the bell up.
- sfx: whoosh_2. · ref r111.

**14b** · cut @ "rang" (61.27) · 1.13 s
- comp: low angle on Daniel ringing with all his strength, the stair rail and the ceiling lamp behind. pos HL(-1.8, 0.7, 0.2) -> HL(-2.6, 1.8, -1.8),
  fov 48.
- move: push 10 %, shake 0.02 (the only handheld moment).
- act: `ring` pose, the arm flailing at 22 rad/s, eyes squeezed (face terror), the body bobbing.
- sfx: **handbell** loop 61.27-62.30. · ref r004, r032 (low against the ceiling).

**14c** · cut @ "Then" (62.40) · 1.48 s
- comp: profile: Daniel lowers the bell and turns to the door; the door edge is soft in the left foreground. Silence. pos HL(0.6, 1.5, -2.4) ->
  HL(-2.6, 1.6, -1.8), fov 40.
- move: push 6 %.
- act: Daniel `hold` bell at his chest, breathing (Torso x sine bigger), face shock.
- sfx: room tone only, then a girl's voice "Daniel?" (from the narration). · ref r087, r094.

**14d** · cut @ "Daniel?" (63.88) · 1.34 s
- comp: Daniel's POV through the gap in the hallway curtains: Sophie's silhouette on the porch behind the glass, porch-lit. pos HL(2.2, 2.0,
  -3.2) -> HL(2.2, 1.5, -6.6), fov 32.
- move: push 12 %.
- act: Sophie `idle` calm, head tilted, face neutral; hallway curtains 0.25 open.
- sfx: sting (low) on "Sophie" (64.70). · ref r100.

### Line 15 — "It was her. She was standing on my doorstep, completely dry, smiling. Her feet weren't touching the ground." (65.17-69.86)

**15a** · cut @ start "It" (65.17) · 0.77 s
- comp: OTS from behind Daniel's head as his fingers part the curtain a little more. pos HL(1.6, 2.0, -2.6) -> HL(2.2, 1.7, -5.0), fov 40.
- move: push 8 %.
- sfx: cloth_2. · ref r087.

**15b** · cut @ "She" (65.94) · 1.96 s
- comp: exterior, frontal, full figure: Sophie centred on the porch boards under a cold porch bulb, the house's door frame around her, in a perfectly dry
  dress, every hair in place; the yard is black around her. pos HL(2.2, 1.2, -2.8) -> HL(2.2, 1.4, -6.6), fov 40.
- move: push 10 %.
- act: Sophie `idle` calm 0.2, head tilt 10°; face neutral -> grin at "smiling".
- dress: porch: welcome mat, a potted fern, a wet trail **leading up** to her that stops 1 m short (nothing on her).
- light: cold porch bulb overhead, a hard shadow below her.
- sfx: drip (from nowhere). · ref r015, r036 (girl centred).

**15c** · cut @ "smiling." (67.90) · 0.60 s
- comp: **CRASH** 45 % into her face: a too-wide evil smile, head tilting further. pos HL(2.2, 1.6, -4.8) -> HL(2.2, 1.6, -6.6), fov 30.
- act: face evil, head roll 0.25.
- sfx: **sting** at 67.90. · ref r114 (face close).

**15d** · cut @ "Her" (68.50) · 1.41 s
- comp: low CU tilting down to her feet, hovering 0.6 above the boards, the toes pointing down; her shadow on the porch is detached and still.
  pos HL(2.6, 0.35, -5.0) -> HL(2.2, 0.6, -6.6), fov 36.
- move: tilt down (target y 1.4 -> 0.5) plus push 8 %.
- act: `float` 0.6 (dangling feet), face out of frame.
- sfx: low drone rising. · ref r082, r083 (legs, extreme low).

### Line 16 — "she started knocking again. But this time, she wasn't outside. She was knocking from inside my house." (69.86-74.38)

**16a** · cut @ start "she" (69.86) · 1.19 s
- comp: door CU again (13d axis) but darker; knocks.
- move: a jolt per knock.
- sfx: **knock** ×3 at 70.10, 70.30, 70.50. · ref r026.

**16b** · cut @ "But" (71.05) · 1.78 s
- comp: back to the window gap: the porch is **empty**, the porch bulb swinging gently. pos HL(2.2, 2.0, -3.2) -> HL(2.2, 1.5, -6.6), fov 32.
- move: **pull-out** 8 %.
- act: nobody.
- sfx: silence; a tiny creak. · ref r097 (empty frame).

**16c** · cut @ "She" (72.83) · 0.62 s
- comp: high wide from the top of the stairs: Daniel small in the hall turning slowly away from the window toward the camera (the house's
  interior). pos HL(-4.0, 4.8, 3.4) -> HL(1.0, 0.9, 0.5), fov 52.
- move: push 8 %.
- act: Daniel body yaw 0 -> PI spring, `scared` 0.5, face terror.
- sfx: **knock_in** ×1 (muffled, wood, from behind camera). · ref r010.

**16d** · cut @ "inside" (73.45) · 0.98 s
- comp: the small cupboard door under the stairs, lit red from the crack, rattling with each knock. pos HL(-1.6, 1.1, 2.0) -> HL(-3.4, 0.9, 2.5),
  fov 38.
- move: **CRASH** 35 % on "inside".
- dress: cupboard door (door.glb scaled 0.6) set in the stair side at HL(-3.4, 0.85, 2.5), facing +X.
- light: red point light inside the cupboard, spilling from the gaps.
- sfx: **knock_in** ×3 at 73.45, 73.71, 73.87 + **boom**. · ref r026.

### Line 17 — "There was an old photograph hanging behind his desk. It showed the entire town standing beside the lake. Every single person in the photograph was looking away from the camera. Except one. A little girl standing in the water. It was Sophie." (74.38-83.94)

**17a** · cut @ start "There" (74.38) · 1.94 s
- comp: office, low angle from in front of the desk: the mayor seated, and the old photograph hanging behind him, slightly crooked. pos OF(-1.2, 1.2,
  2.0) -> OF(-1.4, 2.6, -4.2), fov 46.
- move: push 8 %.
- act: mayor `sit`, swivels toward the frame and gestures at it (`point`) on "behind his desk"; face smug.
- light: window shaft across the frame.
- sfx: whoosh (soft) on the cut. · ref r049.

**17b** · cut @ "It" (76.32) · 2.08 s
- comp: flat insert of photo1 filling 90 % of the frame, its gilt frame edges visible. pos OF(-2.2, 3.0, -2.0) -> OF(-2.2, 3.0, -4.38), fov 38.
- move: push 10 %.
- sfx: none. · ref r101 (flat insert).

**17c** · cut @ "Every" (78.40) · 2.53 s
- comp: inside the photo: a lateral pan across the townsfolk's turned heads. pos OF(-3.0, 3.0, -3.0) -> OF(-1.6, 3.0, -4.38) (lens 1.4 from the photo),
  fov 30.
- move: pan 12° right (camera translates 1.4), roll +2°.
- sfx: faint crowd murmur filtered like an old record. · ref r002 (wall of faces).

**17d** · cut @ "Except" (80.93) · 3.06 s
- comp: **CRASH** 60 % on "Except" into the small figure in the water, the only face looking at the lens; then a slow 8 % creep while the grade loses
  saturation; flash at "Sophie." (83.43).
- move: crash then push.
- sfx: **sting** at 83.43. · ref r060 (crash into the frame centre).

### Line 18 — "I asked the mayor how long she'd been there. He said, since the beginning." (83.94-87.29)

**18a** · cut @ start "I" (83.94) · 1.80 s
- comp: OTS behind Daniel to the mayor at his desk, the photograph above the mayor's head. pos OF(0.9, 1.9, 1.2) -> OF(0, 2.0, -3.3), fov 42.
- move: push 6 %.
- act: Daniel `idle`, pointing back at the photo (`point` 0.5) on "she'd been there"; mayor still, face smug.
- sfx: clock tick. · ref r049, r120.

**18b** · cut @ "He" (85.74) · 1.60 s
- comp: mayor ECU, the eyes in the upper third, no blink, the desk lamp in his eyes. pos OF(0, 2.35, -1.2) -> OF(0, 2.4, -3.3), fov 32.
- move: push 20 % (to "beginning").
- act: talk, face smug -> blank on "beginning"; the head stays perfectly still.
- sfx: the clock tick **stops** on "since" (86.40). · ref seq @131.

### Line 19 — "A photograph of my father. Behind him in the water was another version of himself. But it was smiling." (87.29-91.73)

**19a** · cut @ start "A" (87.29) · 1.44 s
- comp: **TOP-DOWN** onto the desk: the mayor's hand slides a second photo across the blotter toward Daniel's side. pos OF(0, 4.6, -2.0) -> OF(0, 1.1,
  -2.1), fov 44.
- move: push 8 %, roll 2°.
- act: mayor ArmR reach 0.6 -> 0.2.
- dress: desk.glb clutter (banker's lamp, pen cup, papers, mug), a magnifying glass, a dusty LAKE RPTS folder.
- sfx: paper slide. · ref r105 (top-down).

**19b** · cut @ "Behind" (88.73) · 2.11 s
- comp: insert of photo2 (dad on the dock with the reflection behind him), push toward the water half. pos OF(2.2, 3.0, -2.2) -> OF(2.2, 2.85, -4.38), fov 34.
- move: push 15 %, target drifting down toward the reflection.
- sfx: whoosh. · ref r101.

**19c** · cut @ "But" (90.84) · 0.94 s
- comp: **CRASH** 50 % onto the reflection's smiling face in the photo.
- sfx: **sting** at 91.18. · ref r060.

### Line 20 — "He hadn't fallen into the lake. He'd seen his reflection. And something had seen him back." (91.73-95.46)

**20a** · cut @ start "He" (91.73) · 1.44 s
- comp: dusk flashback (desaturated, warm): Dad alone at the end of the dock, side wide, looking down over the edge, clipboard hanging from his hand.
  pos (19, 1.6, -9.8) -> (13, 1.2, -10.4), fov 44.
- move: push 6 %.
- act: dad `idle` -> headX 0.5 (looking down), face neutral -> worried.
- sfx: water lapping, a single bird. · ref r021.

**20b** · cut @ "He'd" (93.17) · 1.05 s **[reflOnly]**
- comp: OTS looking down past Dad's shoulder into the water: the reflection looks back up and slowly smiles. pos (13.4, 2.8, -9.6) -> (13.0, -1.0,
  -11.6), fov 42.
- move: push 12 %.
- act: dad noRefl; dadT `idle` calm, face neutral -> evil at 93.59 ("reflection").
- sfx: drone. · ref r087, r060.

**20c** · cut @ "And" (94.22) · 1.29 s **[reflOnly]**
- comp: water-level, low and side-on: the reflection's arms come **up** through the surface to grab his ankles; on "back." (95.00) Dad drops (fall) and
  the splash covers the frame.
- move: **CRASH** 30 % at 95.00.
- act: dadT `reach` 1, dad `fall` clip + falling y; face terror.
- sfx: **splash** at 95.00, **boom**. · ref r082.

### Line 21 — "Tomorrow was the town's annual lake festival. That night I went to the lake. I broke the biggest rule in town." (95.46-100.37)

**21a** · cut @ start "Tomorrow" (95.46) · 2.37 s
- comp: daylight, golden: townsfolk setting up the festival on the shore path; a ladder against a lamppost, someone hanging the fs_lantern_string, the
  fs_banner_pole "LAKE FESTIVAL" in the right foreground. pos (6.5, 1.2, 1.5) -> (-4, 2.0, -4), fov 50.
- move: pan 10° left, roll -1.5°.
- act: crowd_10 worker carrying st_crates (`hold`), crowd_02 and crowd_30 at the stall (`point`, `laugh`), kid crowd_31 `skip` with a balloon.
- dress: festival kit going up (see Festival set): half-built stall, crates, rolled banners.
- sfx: hammering, chatter, birds. · ref r106 (busy yard), r021.

**21b** · cut @ "That" (97.83) · 1.11 s
- comp: night, street: Daniel sneaks out of his front gate (house x 8), looking left and right, wide from across the road under a lamppost.
  pos (12.6, 1.4, 1.0) -> (8.2, 1.0, 7.6), fov 46.
- move: push 8 %.
- act: Daniel `sneak` clip, `look` 0.6, face worried; st_gate GateHinge rotates open 0.9.
- light: one street lamp key, the porch light behind.
- sfx: gate creak, step_grass. · ref r109 (follow from behind).

**21c** · cut @ "I" (98.94) · 1.48 s
- comp: low angle at the warning sign: Daniel walks past it in the foreground, a silhouette against the moonlit lake; the sign's red letters read
  over his shoulder. pos (-1.0, 0.5, -1.6) -> (-2.5, 1.5, -4.6), fov 40.
- move: push 20 % (to "rule").
- act: Daniel `walk` slow (speed 6), passing right to left.
- sfx: drone; footsteps go silent as he steps onto the bridge (step_wood_0 on 99.90). · ref r004, r095.

### Line 22 — "I stood on the bridge and looked down. Then I saw him. My father. Standing directly beneath me. he was holding a piece of paper. Don't let them ring the bell." (100.37-107.07)

**22a** · cut @ start "I" (100.37) · 1.48 s
- comp: wide night shot of the bridge from the shore, low and long: Daniel tiny at the middle of the deck, the bridge lanterns glowing, and the moon and its glint
  path behind. pos (2.0, 0.6, -6.2) -> (-6, 1.6, -13), fov 46.
- move: push 6 %, pan 3°.
- act: Daniel `idle` at (-6, 1.13, -16.5) facing the rail (ry -PI/2), headX 0.5 looking down.
- light: bridge lanterns (Glow), moon.
- sfx: water, frogs. · ref r104 (long), r097.

**22b** · cut @ "Then" (101.85) · 1.47 s **[reflOnly]**
- comp: **TOP-DOWN** over the bridge rail: Daniel's head at the bottom of frame, his reflection below, and beneath it a pale shape surfacing
  (dadU fades in over 0.6 s from "him." 102.27). pos (-6.6, 4.4, -16.8) -> (-6.2, 0, -18.8), fov 44.
- move: push 12 %.
- act: Daniel noRefl false (his reflection shows), dadU face sad.
- sfx: **whisper** on "father". · ref r060, r105.

**22c** · cut @ "Standing" (103.32) · 2.54 s **[reflOnly]**
- comp: low from the water's surface (the current shot 22 axis): Dad's reflection stands upside-down under Daniel, looking up, holding the paper
  against his chest; from "holding" (104.75) he lifts it toward camera. pos (-6.4, 3.4, -18.2) -> (-6, -1.2, -23.2), fov 55.
- move: push 12 %.
- act: dadU `hold` 0.55 -> 0.9 at 104.75; note active from 104.75.
- sfx: low drone, heartbeat. · ref r060.

**22d** · cut @ "Don't" (105.86) · 1.26 s **[reflOnly — NOTE MUST BE LEGIBLE]**
- comp: the note fills ≥ 40 % of the frame width, centred, read **through the water**; slight ripple distortion (uDistort ≤ 0.03 for this sub-shot).
  pos (-6.2, 2.4, -20.6) -> (-6, -1.6, -23.4), fov 40.
- move: **CRASH** 30 % on "Don't", then hold.
- sfx: **sting** at 105.86. · ref r101 (flat insert).

### Line 23 — "Suddenly, every church bell in town started ringing. It wasn't 8 PM It was midnight." (107.07-110.83)

**23a** · cut @ start "Suddenly," (107.07) · 0.70 s
- comp: Daniel on the bridge, MCU low angle, his head snaps up toward the town. pos (-5.0, 1.4, -17.6) -> (-6, 2.6, -16.5), fov 42.
- move: **CRASH** 25 %.
- act: `whoa` clip, face shock.
- sfx: the first **bells** strike at 107.15. · ref r087.

**23b** · cut @ "church" (107.77) · 0.84 s
- comp: the 2c bell shot at night: an extreme low angle into the swinging bell, with the lit town below. The swing is bigger (0.55 rad) and there is a 0.03 shake.
- sfx: **bells** (layered: town hall + distant). · ref r000, r071.

**23c** · cut @ "ringing." (108.61) · 1.41 s
- comp: wide high over the street: every window comes on house by house (setWindowsStaggered), toward the camera, and doors open and silhouettes
  step out. pos (24, 6.5, -2.0) -> (-4, 2.5, 11), fov 56.
- move: pan 10° left, roll +2°.
- act: 6-8 townsfolk step out of their doors (`walk` slow, face blank), all turning toward the lake.
- sfx: bells continue, doors (door_open_0 ×3, staggered). · ref r081 (aerial), r098.

**23d** · cut @ "It" (110.02) · 0.86 s
- comp: clock tower insert again (2a axis), now showing **12:00**. **CRASH** 35 % on "midnight." (110.30).
- note: the townhall clock hands are merged at 8:00. Add two separate hand meshes (or a canvas-texture disc over ClockFace) so they can show 12:00.
- sfx: the last **bell** strike lands on 110.30. · ref r058.

### Line 24 [placeholder voice] — "Everyone walked to the lake / The mayor raised his arms / The festival has begun" (u 0-1)

**24a** · u 0.00-0.32 · "Everyone walked…"
- comp: crowd POV from behind heads: we walk **with** the crowd down Lake Rd toward the lake; a sea of heads and shoulders fills the bottom half,
  lantern strings overhead, the lake glowing at the end. pos (0, 1.9, 9) -> (0, 1.4, -6), fov 54.
- move: dolly forward 2 m (push 10 %).
- act: 40 crowd avatars (av_crowd_00..45 mixed, no identical neighbours) `walk` at individual speeds (0.85-1.15), heads tilted down, faces blank.
- sfx: many footsteps, a low choral hum. · ref seq @131 (behind-heads crowd), r103.

**24b** · u 0.32-0.68 · "The mayor raised his arms"
- comp: low angle on the mayor standing on the festival stage at the dock root, arms going up, banner poles and lantern strings behind against the
  moon. pos (12.4, 0.6, -0.8) -> (13, 2.6, -4.6), fov 44.
- move: push 15 %.
- act: mayor `armsUp` spring (snap) at u 0.45, talk; face grin.
- light: torches (fs_torch ×4 lit) under him, a warm up-light.
- sfx: crowd quietens. · ref r004, r019, r091 (low angle on the suited man).

**24c** · u 0.68-1.00 · "The festival has begun"
- comp: a wall of crowd faces cheering, tight (the reference's crowd close-up), lantern light flickering on them. pos (2.0, 1.6, -1.0) -> (2.0, 1.7, 2.5), fov 40.
- move: push 8 %.
- act: 14 crowd avatars `cheer` / `clap` on offset cycles, faces happy/grin; two at the edge **not** cheering (sus).
- sfx: **cheer**, fireworks pop. · ref r002, r009, r023.

### Line 25 [placeholder] — "And the reflections started climbing out" (u 0-1)

**25a** · u 0.00-0.45
- comp: water-level CU: pale hands break the surface near the shore, then a head with black eyes rises. pos (1.5, 0.3, -5.4) -> (0, 0.4, -8.5), fov 42.
- move: push 12 %.
- act: p0..p3 `climb` clip rising from y -2.8.
- sfx: **rumble** at u 0.05, **splash** ×3 staggered. · ref r082 (extreme low).

**25b** · u 0.45-1.00
- comp: wide from behind the crowd on the shore path: dozens of pale reflections haul themselves out along the whole shoreline; the crowd turns and
  freezes. pos (0, 3.6, 4) -> (0, 0.8, -8), fov 56.
- move: pull-out 6 %.
- act: p0..p13 climb then stand; crowd c0..c11 turn (spring) and `scared`, faces shock.
- sfx: water pouring off bodies, crowd gasp. · ref r081.

### Line 26 [placeholder] — "The mayor's eyes were completely black / We've been waiting a very long time for you" (u 0-1)

**26a** · u 0.00-0.36
- comp: mayor CU, slightly low; he turns his head to camera and **the eyes switch to black** at u 0.25. pos (12.8, 2.1, -2.4) -> (13, 2.4, -4.6),
  fov 34.
- move: **CRASH** 40 % at u 0.25.
- act: face grin -> black.
- sfx: **boom** + **sting** at u 0.25. · ref r114.

**26b** · u 0.36-0.70
- comp: low angle on the mayor talking, with the pale reflections standing behind him in a row out of focus. pos (12.2, 0.8, -1.6) -> (13, 2.4, -4.6),
  fov 46.
- move: push 10 %.
- act: talk, arms slowly lowering (armsUp 1 -> 0.4); face black.
- sfx: drone. · ref r019, r092.

**26c** · u 0.70-1.00 · "…for you"
- comp: from behind the crowd's heads: **every head turns at once** toward Daniel, who stands alone at the near end of the bridge. pos (-2, 1.7, -1.2)
  -> (-6, 1.6, -9), fov 44.
- move: push 18 %.
- act: crowd heads yaw spring at u 0.78 (all within 0.1 s), Daniel face terror.
- sfx: a single cloth rustle of 40 heads turning, a sting. · ref seq @131.

### Line 27 [placeholder] — "My reflection stood in the water smiling waving / And it spoke with my dad's voice / Daniel don't let them take your place" (u 0-1)

**27a** · u 0.00-0.25 **[reflOnly]**
- comp: water-level from the lake side: Daniel's reflection stands in the water under the bridge, smiling and waving. pos (-6.8, 1.3, -28) -> (-6, 0.3,
  -18.4), fov 50.
- move: push 10 %.
- act: danT `wave` clip, face evil; Daniel noRefl.
- sfx: drip. · ref r006.

**27b** · u 0.25-0.45
- comp: Daniel on the bridge, MCU low angle, terrified, the bridge lantern behind him. pos (-5.2, 1.6, -17.8) -> (-6, 2.5, -18.4), fov 40.
- move: push 8 %.
- act: `scared` 0.6, face terror.
- sfx: none. · ref r087.

**27c** · u 0.45-0.72 **[reflOnly]**
- comp: the reflection's mouth moves with **Dad's voice**; behind it, dadU fades in, matching the words. pos (-6.4, 0.6, -21) -> (-6, -0.5, -18.6), fov 40.
- move: push 15 %.
- act: danT talk, face smile; dadU calm, face sad, fade 0 -> 0.6.
- sfx: the voice is processed with reverb (mixer). · ref r060.

**27d** · u 0.72-1.00 · "…take your place"
- comp: **CRASH** 35 % to the reflection's face, which stops smiling (neutral) and looks straight at the lens.
- sfx: **sting**. · ref r114.

### Line 28 [placeholder] — "I ran home / My mirror was dripping wet / Knock Knock Knock / Daniel Can you let me out / It was my own voice" (u 0-1)

**28a** · u 0.00-0.12
- comp: low tracking: Daniel runs up Lake Rd toward camera between the lit houses, with the crowd's silhouettes far behind at the lake. pos (8, 0.6, -1.0) ->
  (8, 1.3, 6.0) (camera backs up), fov 46.
- act: `run`, face terror.
- sfx: running steps, breath. · ref r098, r008.

**28b** · u 0.12-0.30 **[reflOnly]**
- comp: bedroom, push onto the mirror: water streaks down the glass (mirrorWet) and the reflection room looks **wetter**. pos BL(1.0, 2.4, 2.4) ->
  BL(5.4, 2.4, 1.2), fov 44.
- move: push 20 %.
- act: Daniel enters the frame edge, panting.
- sfx: **drip** at u 0.13. · ref r112.

**28c** · u 0.30-0.60 · "Knock Knock Knock" **[reflOnly]**
- comp: Daniel and his reflection face to face, profile two-shot: the reflection **knocks on the glass from inside** three times. pos BL(3.6, 2.0, 3.6) ->
  BL(4.4, 2.0, 1.2), fov 42.
- move: a jolt per knock.
- act: danT `knock` on each "Knock" word time (use the knock word times of line 28: knockTimes are derived from captions, so they follow the new
  recording automatically); Daniel flinches (knockFlinch).
- sfx: **knock** ×3 (glass-y, wood_knock pitched up). · ref r116.

**28d** · u 0.60-1.00 · "Daniel can you let me out / my own voice"
- comp: OTS behind Daniel's head onto the mirror: the reflection presses both palms flat against the glass and mouths "let me out". On "own voice"
  (u ≈ 0.85) a slow push onto his own face. pos BL(2.2, 2.2, 1.6) -> BL(5.4, 2.3, 1.2), fov 40.
- move: push 18 %.
- act: danT `reach` 1, talk, face cry; Daniel face shock.
- sfx: muffled voice, drip. · ref r087, r049.

### Line 29 [placeholder] — "Now my mom forgets my birthday / My best friend doesn't know his own dog / And tomorrow the whole town looks at the water together" (u 0-1)

**29a** · u 0.00-0.30
- comp: day, golden: a picnic table in the front yard set for a birthday, a lone cake with candles, a "HAPPY BIRTHDAY" banner sagging; Mom walks past without
  looking. Daniel sits alone with a party hat. pos (4.2, 1.1, 5.2) -> (6.8, 1.0, 9.4), fov 44.
- move: push 8 %.
- act: Daniel `sit` face sad; mom `walk` calm, face blank.
- dress: fs_picnic_table in Daniel's yard at (6.8, 0, 9.6), a cake (cylinder + candle LampGlass), a deflated balloon on the grass.
- sfx: amb_suburb, a candle flicker. · ref r106, r021.

**29b** · u 0.30-0.62
- comp: sidewalk medium: the friend walks his dog; the dog barks happily at him, and the friend stares at it like a stranger and steps back. pos (0.2, 0.9, 2.2)
  -> (1.6, 1.1, 5.6), fov 42.
- move: pan 6° right, roll 1°.
- act: friend (av2_friend) `confused` clip, face sus; dog.glb tail wag (Tail mesh rot sine), bouncing.
- sfx: dog bark ×2. · ref r102.

**29c** · u 0.62-1.00 · "…the whole town looks at the water together"
- comp: high aerial over the lake at dusk: the entire town (40 avatars) lined up along the whole shore, all facing the water, perfectly still.
  pos (0, 22, 8) -> (0, 0, -14), fov 50.
- move: slow push 10 % downward.
- act: crowd `idle` calm 0, lookAt the water (headX 0.4).
- sfx: drone, no other sound. · ref r081, r060.

### Line 30 [placeholder] — "Nobody believes me / Because apparently I disappeared three years ago" (u 0-1)

**30a** · u 0.00-0.40
- comp: fog, street level: Daniel stands centred on the sidewalk; townsfolk walk past and **through** him without looking. pos (5, 1.6, -2.4) -> (5,
  1.6, 4), fov 44.
- move: pull-out 6 %.
- act: Daniel `idle`, face sad; 6 crowd `walk` paths crossing him.
- sfx: passing steps. · ref r109.

**30b** · u 0.40-1.00
- comp: insert of a weathered **MISSING** poster on the corkboard by the town-hall door: Daniel's photo, "MISSING SINCE 3 YEARS", yellowed;
  then a cut-free tilt down to Daniel standing below it, turning transparent (opacity 1 -> 0.25). pos (-13.4, 2.0, 7.4) -> (-14, 1.6, 10.4), fov 38.
- move: push 12 %.
- dress: in_corkboard on a post beside the hall steps, the poster as a canvas texture.
- sfx: ui_glitch_0 (very soft) as he fades. · ref r095 (sign).

### Line 31 [placeholder] — "And the person living in my house isn't me" (u 0-1)

**31a** · u 0.00-0.50
- comp: night, exterior Daniel's house, a low angle from the street: the upstairs window is lit and **Daniel's impostor** waves from it. pos (8, 0.8, 3.0)
  -> (8, 4.2, 12.4), fov 40.
- move: push 10 %.
- act: danI `wave`, face happy.
- sfx: crickets. · ref r006, r027.

**31b** · u 0.50-1.00 · "isn't me"
- comp: **CRASH** 50 % to the impostor's face behind the glass: smile -> black eyes at u 0.55.
- sfx: **boom** at u 0.55. · ref r114.

### Line 32 [placeholder] — "So if you ever visit our town never look at the lake after dark" (u 0-1)

**32a** · u 0.00-0.50 **[reflOnly]**
- comp: **TOP-DOWN** over the middle of the lake: the black water shows every reflection (r0..r17, dadU, sophieT) standing upside-down and **looking
  up at the viewer**. pos (0, 14, -14) -> (0, 0, -15), fov 50.
- move: push 12 %, roll +3° (slow spin).
- act: lookAt 'camR' springs at staggered times.
- sfx: **drone**. · ref r060 (top-down into the well).

**32b** · u 0.50-1.00 · "…never look at the lake after dark"
- comp: push to the surface until the frame is all water; on "dark" one pale hand **reaches up out of the frame centre** toward the lens; cut to black
  on the last word.
- move: push 30 % (accelerating).
- act: a p-avatar `reach` from below.
- sfx: **sting** on the last word, then silence. · ref r060.

---

## 2. Set dressing per location

Rules for every set: **no grid repetition**. Nothing is placed by a loop with a fixed step; every prop gets its own hand-typed position, rotation and
scale. Neighbouring houses never share a yard kit. Rotations are off-axis by 3-15°. Props tell who lives there. Every prop that sits on the ground
sits *on* it (y from the contract) and is not floating. Sizes and pivots come from the reports in `reports.json`.

### 2.1 Street (Lake Rd, z = 0-10) and house fronts (row z = 13)

Replace the `HX.forEach` fence/bush/mailbox loop and the `for x += 10` lamp loop with these hand lists.

- **Street lamps** `st_lamp_classic` (LampGlass glows at night). x positions are irregular: (-38.5, 0, 1.0), (-27.0, 0, 1.0), (-16.4, 0, 1.1)
  [square corner], (-9.5, 0, 1.0) [MISSING poster 10b], (1.2, 0, 1.0), (12.8, 0, 1.0), (25.0, 0, 1.0), (37.6, 0, 1.0). The opposite side has (-22, 0, 6.9),
  (3.6, 0, 6.9), (29, 0, 6.9). One lamp (25.0) is tilted 4° (an old pole).
- **Signs**: `st_sign` "LAKE RD / ELM ST" at the corner (-11.2, 0, 1.5) ry 0.12; `st_stopsign` (-10.8, 0, 6.9) ry PI-0.08; `st_hydrant` at the kerb
  (19.4, 0, 1.9) ry 0.6 and (-29.5, 0, 6.6) ry 2.1.
- **Trees between the houses** (breaking the facade rhythm): `nt_oak` (1.6, 0, 11.2) s 1.0 ry 0.4; `nt_oak2` (14.4, 0, 18.5) s 0.92; `nt_birch`
  (27.4, 0, 9.6) ry 1.3; `nt_oak` (-17.8, 0, 22) s 1.15 behind the town hall; `nt_pine_tall` (40.5, 0, 20) and (-38, 0, 21.5) s 1.1; `nt_oak2`
  (-24.6, 0, 10.4) s 0.85 ry 2.2.
- **Per-house yards** (front fence line z 7.62; gate gap at the house x):
  - **x -44** "the old widower": no fence segment on the right (broken off, one `st_picket_fence` lying flat at (-41.3, 0.05, 8.3) ry 0.2);
    `nt_log` (-47.5, 0, 9.6) ry 0.4 with `nt_mushrooms` at (-46.6, 0, 9.3); overgrown `nt_grass_tuft` ×6 clustered; a rusty `st_trashcan` lid off at
    (-40.6, 0, 10.8).
  - **x -31** "tidy family": `st_hedge` ×2 at (-34.4, 0, 8.1) and (-27.7, 0, 8.1); `st_gate` closed at (-31, 0, 7.62); `st_flowerbed` (-33.6, 0, 10.6);
    `st_planter` either side of the door at (-32.2, 0.45, 9.6) and (-29.8, 0.45, 9.6).
  - **x -5 Sophie's house**: `st_picket_fence` with `st_gate` **open 0.5 rad** (she left through it); hopscotch chalk decal on the sidewalk at (-4.5,
    0.17, 6.4); jump rope (thin curved tube, pink) on the lawn (-6.6, 0.02, 9.2); `st_flowerbed` (-8.2, 0, 10.4) ry -0.1; a small bike with
    stabilisers (`st_bicycle` scale 0.75) on its side at (-2.4, 0.05, 9.8) ry 1.2 rz 1.4; `nt_bush_flower` (-9.4, 0, 8.6). After line 10 (shots 11+), a
    candle and flowers by the gate (memorial) at (-4.2, 0, 7.2).
  - **x 8 Daniel's house**: `st_picket_fence` both sides of the gate gap; `st_gate` at (8, 0, 7.62) (opens in 21b); `st_bicycle` leaning on the fence
    at (9.9, 0, 7.95) ry 0.05 rz 0.25; mailbox (keep m_mailbox) at (6.6, 0, 7.15); `st_trashcan` (11.6, 0, 10.2) ry 0.3; `st_planter` on the porch
    (6.6, 0.45, 9.4); `st_flowerbed` (4.8, 0, 10.4); a garden hose coil at (11.0, 0, 9.0); a small football (white/black sphere) at (5.6, 0.12, 8.8). Porch light (PointLight warm 0xffb060, 2.2, at (8, 2.9, 9.0)).
  - **x 21 neighbour** (curtains in 2d): `st_hedge` (17.7, 0, 8.1) ry 0.02, `nt_bush_round` (24.4, 0, 8.4), `st_hydrant` at the kerb, a `fs_picnic_table`
    without its cloth on the side lawn (24.8, 0, 11.4) ry 0.5; upstairs curtains (curtain.glb ×2) behind the window.
  - **x 34** "the handyman": `st_crates` ×2 stacked at (36.8, 0, 10.6) ry 0.2, a ladder against the wall, `st_planter` (31.6, 0.45, 9.6),
    `nt_bush_round` (30.2, 0, 8.3).
  - **x 47**: `st_hedge` (44, 0, 8.1), `nt_bush_flower` (49.6, 0, 9.0), `st_trashcan` (50.2, 0, 10.4).
- **Sidewalk clutter** (sparse): `st_bench_park` (-6.8, 0, 6.6) ry PI facing the road; `st_trashcan` (-8.0, 0, 6.6); a lost glove; fallen leaves decals
  under the oaks.

### 2.2 Daniel's house front (x 8, z 13)

The front is described above; the hero details are these:

- The porch: deck y 0.45; welcome mat (dark red plane 1.2×0.7) at (8, 0.46, 8.9); `st_planter` left; a pair of kid's boots (shoe.glb tinted blue, scale 1.2)
  at (9.0, 0.45, 9.2) ry 0.4 and (9.3, 0.45, 9.1) ry -0.2.
- The bedroom window upstairs (31a): a lit window with curtain.glb pulled to one side.
- Lights at night: the porch bulb (warm) and two lit windows, the left one flickering slightly (a TV).

### 2.3 Lake shore, dock, bridge (z -4 … -24)

- **Dock**: replace the box dock with `dock.glb` at (13, 0, -7.5) (length along three.js Z; the ladder end at z -11.1, lake side). Props:
  `fs_bell_post` at the dock root (11.8, 0, -3.8) ry PI/2 ("RING ONCE AT DUSK"); `fs_lifebuoy_post` (14.6, 0, -4.4) ry -0.2; rope coils from the GLB;
  a tackle box (st_crates scaled 0.4) at (13.5, 0.45, -5.2); the clipboard in shot 6 and 20 at (13.3, 0.45, -9.6) ry 0.4; `fs_rowboat` tied at (15.0, 0,
  -9.2) ry PI/2+0.15 with a rope (thin tube) to Cleat_R.
- **Bridge** (-6, 0, -13): keep; lanterns on the end posts lit at night. Add `nt_reeds` at both abutments (-7.8, 0, -5.6) ry 0.4, (-4.2, 0, -5.9) ry 2.0,
  (-3.6, 0, -20.6) and (-8.3, 0, -20.2).
- **Shore path** (z ≈ -4.2, between the promenade and the sand): `fs_warning_sign` at (-2.5, 0, -4.0) ry 0.06 (faces +Z: readable from town);
  `st_bench_park` (-11.6, 0, -3.6) ry PI-0.1 facing the lake, with a dropped newspaper; `st_trashcan` (-9.6, 0, -3.4) ry 0.4; `nt_log` (-15.4, 0, -5.4)
  ry 0.3; `nt_rocks_shore` (8.6, 0, -6.2) ry 1.1 half in the water and (-20.5, 0, -7.4) ry 0.4; `nt_grass_tuft` scattered in uneven clumps; `nt_birch`
  (-24.5, 0, -6.0) and (20.2, 0, -8.5).
- **Shoes** (line 11): `shoe.glb` ×2 replacing the boxes, at (2.6, 0, -6.4) ry 0.3 and (3.1, 0.05, -6.3) ry -1.9, tipped (rz 1.4).
- **Far shore**: keep the pine ring, but break its uniformity with 3 `nt_birch` and 2 `nt_oak2` among the pines, and a `nt_lilypads` patch only at
  (-9, 0.03, -34) and (9.5, 0.03, -32) (never under the bridge or the dock, where the reflections play).
- Practical lights at night: the bridge end lanterns, the bell-post lantern (a PointLight warm 0.9 at (11.8, 2.0, -3.8)), and the festival torches (line 24+).

### 2.4 Town hall square (around (-17, 0, 9))

- Cobble square: a `st_cobble_path` texture plane (cobble_col.jpg, one repeat per 2.5 u) from x -25 to -9, z 4.6 to 10, with an irregular edge into the grass on
  the west.
- `st_postbox` (-13.6, 0, 7.4) ry -0.2; `st_bench_park` ×2: (-21.8, 0, 7.8) ry 0.3 and (-12.2, 0, 8.6) ry -0.5 (not facing each other);
  `st_flowerbed` (-20.6, 0, 10.4) and (-13.4, 0, 10.6) ry 0.08; `st_planter` either side of the steps at (-19.2, 0, 10.0) and (-14.8, 0, 10.1).
- A notice board (`in_corkboard` on two posts, back z=0 on a box) at (-13.2, 0, 9.2) ry -0.3 with "CURFEW 8 PM" and the MISSING posters (30b).
- Bell distribution (12a): `st_crates` ×2 on the steps at (-15.6, 0.3, 9.9) ry 0.1 and (-18.4, 0.3, 10.0) ry -0.15, handbells in one crate.
- `st_lamp_classic` at (-16.4, 0, 1.1) and (-23.0, 0, 6.2). Pigeons: 5 small grey boxes with beaks on the steps (9a/2a).
- Light: tower windows and lanterns (LampGlass) on at dusk/night; the clock face lit from below.

### 2.5 Bedroom (BED = (300,0,0); room-local coordinates)

- `bed.glb` at BL(-3.4, 0, -2.4) ry 0 (headboard to the back wall), duvet recoloured 0x2f6fde, Daniel's comic book on the duvet.
- `nightstand.glb` BL(-1.5, 0, -4.05) ry 0; `in_lamp_table` on it at y 1.0; a glass of water and an alarm clock.
- `in_toy_box` BL(-4.6, 0, 1.4) ry PI/2+0.1 (lid open, teddy); 2 letter blocks on the floor at BL(-3.5, 0, 2.2).
- `in_poster` (space) on the left wall at BL(-5.44, 3.1, -0.6) ry PI/2; a 2nd poster slightly crooked (rz 0.04) at BL(-5.44, 3.4, 1.4).
- `in_wardrobe` BL(4.7, 0, -3.4) ry -PI/2, Door_R ajar 0.25 rad (dark inside).
- Mirror stays at BL(5.36, 2.4, 1.2) (Reflector; story-critical); a sock hanging off its frame corner.
- `in_rug` BL(0.6, 0, 0.4) ry 0.12; `in_bookshelf_full` BL(-5.15, 0, 3.4) ry PI/2; `in_lamp_floor` BL(4.6, 0, 3.8) (off by default).
- `curtain.glb` ×2 at the window (x 0.8 and 2.2, y 2.5, z -4.3), recoloured 0x3f5fa0, moved by curtains().
- Lived-in clutter: a backpack (box with straps) by the bed foot at BL(-2.0, 0, 0.2) ry 0.7; a sneaker (shoe.glb tinted blue) at BL(0.4, 0, 1.6) ry 2.3;
  t-shirt plane on the rug.
- Lights: the table lamp (warm, PointLight 0xffb060 1.8 at BL(-1.5, 1.5, -4.0)), moonlight through the window (a cold SpotLight from outside at BL(1.5,
  6, -9)), and in 28 the cold mirror bounce.

### 2.6 Hallway (HALL = (340,0,0))

- The front door on the back wall at HL(-1, 1.4, -4.4): replace the box with `door.glb` (KnobBack side facing the room), with knockShake as now.
- Side table with the handbell at HL(-4.2, 0, -3.6) (keep: handbell placement depends on it) plus `in_lamp_table` at HL(-4.5, 1.0, -3.8), a key bowl and a
  framed family photo lying face down.
- `in_shoe_rack` HL(-2.6, 0, -4.05) ry 0 with the kid sneakers in front; `in_coat_rack` HL(0.4, 0, -3.9) ry 0.3 (trench coat = Dad's, still there).
- `in_rug` (runner) HL(-0.8, 0, -1.2) ry PI/2+0.05; `in_plant_pot` HL(4.6, 0, -3.8).
- Window with red curtains at x 2.2 (keep hallCurtains).
- Stairs along x -4.4 rising toward +z (keep); the **cupboard under the stairs**: door.glb at scale 0.6 at HL(-3.35, 0.85, 2.5) ry PI/2 (16d), with a red light
  inside.
- Wall clock `m_clock` at HL(3.5, 4.2, -4.42) (13b); family photos ×3 in frames up the stair wall, one crooked.
- Lights: `in_ceiling_lamp` at HL(0, 6, -1) (warm, can flicker in 16), the lamp by the bell, and the cold porch light seen through the window.

### 2.7 Mayor's office (OFF = (380,0,0))

- `desk.glb` at OF(0, 0, -2.2) ry 0 (front +Z, toward the visitor); its built-in banker's lamp, pen cup, name plate, papers, book stack and mug stay.
  `chair.glb` OF(0, 0, -3.3) ry PI.
- Photo frames (story-critical): keep `frame` at OF(-2.2, 3.0, -4.38) (photo1, slightly crooked rz 0.03) and OF(2.2, 3.0, -4.38) (photo2).
- Clock `m_clock` OF(0, 4.6, -4.4); calendar OF(4.2, 2.8, -4.42) (keep, "LAKE FESTIVAL" circled).
- `in_file_cabinet` OF(5.05, 0, -2.6) ry -PI/2 (drawer "MISSING" pulled out); `in_corkboard` on the right wall OF(5.44, 3.0, 0.8) ry -PI/2 (lake map,
  red string); `in_bookshelf_full` OF(-4.85, 0, -3.95) ry 0 (replaces m_bookshelf); `in_lamp_floor` OF(-4.6, 0, -0.8); `in_plant_pot` OF(4.9, 0, -4.0);
  `in_rug` OF(0, 0, 0.6) ry 0.02; `in_coat_rack` OF(-4.9, 0, 3.6) with the mayor's hat.
- A window on the left wall (an opening with in_window_frame) for a golden morning light shaft across the frames.
- Lights: the warm desk lamp (key), the window shaft (sun 0xffd6a8), and a dim fill.

### 2.8 Festival (shore promenade, z -1 … -6, x -14 … 16)

- Entrance: `fs_banner_pole` ×2 at (-3.6, 0, 0.3) ry 0.05 and (3.4, 0, 0.5) ry -0.08 (the banners point inward).
- `fs_lantern_string` between the lamps: (-4.2, 4.1, 0.4)-(5.8, 4.1, 0.4) (scale x 1.0); (-15, 4.0, -1.0)-(-5, 3.8, -1.4) (sx 1.0, ry 0.04); (6, 3.9,
  -2.0)-(13, 3.7, -3.0) (sx 0.7, ry -0.14). They sag differently (scale y 0.8-1.2).
- `fs_stall` ×3 facing the lake path (front +Z means rotate PI to face the lake, or 0 to face the town; mix): (-12.0, 0, -1.8) ry 0.06 "TREATS";
  (-7.4, 0, -1.6) ry -0.1; (6.2, 0, -1.9) ry 0.12. Crates and a trashcan beside each (different counts).
- `fs_picnic_table` (-1.2, 0, -1.8) ry 0.25 and (18.4, 0, -3.0) ry -0.6, with the jar candles lit.
- `fs_torch` along the shore path, not evenly spaced: (-13.5, 0, -4.6), (-9.1, 0, -4.9), (-3.8, 0, -5.0), (3.9, 0, -4.8), (9.6, 0, -4.7), (11.8, 0, -3.2)
  at the stage, leaning 3-6°.
- Stage at the dock root (24b, 26): a low plank platform 3×2 at (13, 0.25, -3.4), with bunting and two torches.
- The warning sign stays (it is ignored by the crowd: someone hangs a lantern on it).
- Light: lantern and torch practicals (warm, flickering 6-10 Hz intensity noise), moon as cold rim. Exposure is a little higher than the other night shots.

---

## 3. Implementation notes for the scene author

- Encode each line's sub-shots as data: `SUB[i] = [{at:'word'|u, ...}]`. Resolve `at` to absolute times once from timing.json words (first
  occurrence of that word at or after the previous cut; for lines 24-32 use `start + u·(end-start)`). Inside a sub-shot, `cam(p0, p1, l0, l1,
  su)` with `su` = local progress, and the hash-based framing variation in `cam()` switched **off** (NOVAR for all) so every frame is the authored one.
- Crash zooms: `fov(su) = fov0 / (1 + k·ease(min(su·d/0.22, 1)))` with k 0.3-0.75, rather than moving the camera.
- Word cuts with no visible change are a mistake: each cut changes the angle by ≥ 30° or the image scale by ≥ 40 %, unless it is a deliberate match cut
  (3b -> 4a).
- Sound: add new event ids where marked (clock tick/chime, gate creak, paper slide, cheer crowd, dog bark), keyed to the same resolved cut times.
- Frame cost: the 40-avatar crowd shots (24a, 24c, 29c) and the festival practicals are the heaviest. Keep shadow casting off for crowd members farther
  than 15 m and pool PointLights: at most 4 active per shot. `frame ms` must stay below 1.3 s at 360×640.
