# #15 "Never Stop Running" shot list

The shot list for #15, written to the #12 / #13 / #14-redo bar. It is **runnable**: every shot below is implemented as a sub-shot in
`web/test/sl15.js` (load it with `TEST=sl15`), and every S-number has a checked 540x960 still (section 4). The acts are still the
setup stubs: port each line's `stage` + `subs` from `sl15.js` into the act files (section 5).

- **Fixed:** the voice and its timing (`build/timing.json`, 42 lines L0-L41, 141.13 s). Every time below is from `timing.json`, and
  every cut and beat is keyed on a word (`at: 'word'` or `'word#n'`, n = 0-based occurrence), so a re-time moves with the voice.
- **References:** `docs/shotlist_14_ref.md` (this format), `docs/STAGING.md` (the motion model and per-line staging), `docs/SETUP_15.md`.
- **Line numbers:** L0-L41 are `timing.json` indices (= the engine line `i`). S01-S72 are the engine segment order of `sl15.js` (one sub-shot = one segment).
- **Act split (the task):** act1 = L0-L13, act2 = L14-L27, act3 = L28-L41. **Different:** the stub act files still say
  `lines: [0, 12]`, `[13, 29]`, `[30, 41]` in their header comment. Change them to the task split when the acts are written.
- **Totals:** 72 shots, median 1.85 s, mean 1.96 s, min 0.79 s (cuts on sentence starts). 7 crash-ins. 0 page errors. Every still has
  mean luma >= 67.

---

## 1. Global rules

### 1.1 Camera (the #12 / #13 grammar)
- fov 85, roll 0, `E.CAM.cutOffset = 0.03`. Hard cuts only (flashbacks go in and out on a hard cut plus a grade).
- **The camera is never still.** Every sub-shot has a drift preset: `D0` near L (v 0.25, wander), `DF` far L (v 0.2), `DD` faces and
  inserts (v 0.07). Moving lenses are written per frame (the lens functions read the subject's position at time t), and the beats and drift ride on top.
- **Crash-ins (7), on the peak words:** L0 "running" (k 0.52), L2 "monster" (0.72), L16 "mia" (0.6), L18 "turned" (0.75), L24 "grandpa" (0.62),
  L33 "stop" (0.62), L40 "smiled" (0.62). `B.crashIn(word, k, { lead: -0.06..-0.12, dur: 0.4-0.55 })`.
- **Pushes:** "wheels", "houses", "never#1", "red" (L5), "rule", "first", "one" (L10), "since", "back" (L22), "red" (L39). Tilt-ups are done
  inside the lens (`tiltUp`) on L2 "big ... sky" and L36 "blue", not with `B.crane`.
- **Framing:** eyes in the top 30-45 % of the frame. Named faces use `faceL(id, fr, az, el)`: `fr` is the head-height fraction
  (calibrated: `d = h / (fr * 1.833 * 1.7)`, L dropped by 0.22 d), 0.12-0.24, so faces fill 15-35 % of the frame height after the beat.
- **Lens clearance (the r1 bug class):** houses fill lanes A (x -3.9) and B (x 4.6), pushers stand behind every bar and the cart spans
  o -36 to -29.7. Free lens zones: the verges (|x| > 9.5), ahead of the town (s > +4.5), behind the tail (s < -37; the base dust reaches
  sCloud + 24). Every lens in `sl15.js` sits in one of these or is a `rel()` offset from a subject that keeps the subject within about 15 degrees
  of the view axis (the horizontal half-fov is about 27 degrees at 9:16). `declutter()` hides extras within 2.6 u of the lens or 0.8 u of the
  sight line, except the named cast, Dad and each line's `keep` list. `P.y` is clamped to ground + 0.3.
- **Pacing pass:** the first pass had 91 shots (median 1.49 s, too choppy). 19 sub-shots were dropped (`DROP` in `sl15.js`; the shot
  before holds over their words and takes their beats). They stay in the file as alternates: L1 sleep, L3 faster, L6 why, L9 behind,
  L10 two, L15 into, L17 wall, L20 thunder, L21 two, L23 stick, L25 bag, L26 me, L29 make, L31 strain, L34 wheel, L35 listen, L37 kept,
  L40 knees, L41 toward.
- **Captions:** one word, lower case, baseline at 66 % (on the chest, never on the glasses).

### 1.2 Continuity (hard rules)
- **Glasses always on Daniel.** Red lenses until L39 "glasses", clear after.
- **Grandpa's face is never visible in the cloud before L24.** Before L24 he is the dark shape (`makeShape`, black, no face, more than 18 u
  away in exteriors). The flashbacks L9-L10 show his face (he is known); the reveal is that he IS the shape.
- **The dust truth is not shown before L35-L38.** No shot before L35 frames running feet kicking up dust as a cause; foot puffs stay at
  0.3 (ambient) until L38, where they go to 1.
- Daniel's slot is the left verge (o -9.5, x -10.2). The Mia fall is on the left road edge (rock at sTrip + 0.45, x -9.4). Inside the cloud is a
  fixed spot sIn (lines 20-29). After the stop Dad and Daniel stand at the tail (sTail, L35-L40).

### 1.3 Crowds
- Every exterior has the convoy: runners on both verges (`CV.runners`), pushers on all 6 bars, the cart crew, the baker. The tail screams /
  looks back on L3, L19, L28 (town options). The stopped town (L34+) and the settled village (L41: `villageLife` pairs running then hugging).
- **No crowd inside the cloud (L20-L27, L29), by the story.** Those shots are faces and the murk.
- Flashbacks replay the same convoy at an earlier time (`tshift`: L7 'gg' -40, L9-L10 -30, L37-L38 -95) under their own grade.

### 1.4 Sound (documented, not built)
- A running-feet bed (many feet, crunchy) under every exterior until L34 "stopped", wheel creaks, wind.
- **The "thunder" (L2, L20, L27) is the feet bed low-passed, the same texture**, so L35 "it was our feet" pays off. The real storm at L37 is a brighter, different crack.
- A cut thump on every cut (soft), a whoosh + hit on every crash-in. The whistle (two short, one long) is the same three notes at L10, L21 and
  (lower, distant) L22.
- Music flat about 10 dB under the voice; it stops for 0.5 s after "turned" (L18) and rises on "smiled" (L40).

### 1.5 Looks (defined in `sl15.js`)
`d15day`, `d15hill` (d15day, exp 1.14: the bare hillside of L14 / L16), `d15night` (rnight exp 1.75, L12), `d15cloud` (inside), `d15blue`
(after the sky turns), `d15flash` (L9-L10, sat 0.5), `d15sepia` (L7 'gg'), `d15storm` (L37, exp 1.6). The setup placeholders rday / rnight /
rcloud / rblue are not used. The stub set is hidden.

---

## 2. The shots

Per line: **time / words** · **Understand** · **Set / look** · **On screen** · **Shots** (S##, the word and time it cuts on, length, the
luma of its checked still, lens and beats) · **Poses / props** · **Extras / crowd** · **Sound**.

### ACT 1 (act1.js, L0-L13)

#### L0 · 0.14-4.14 (4.0 s) · "In this town, we never stop running. Even our houses have wheels."
- **Understand:** A whole town runs, all the time: the houses roll on wheels and a red wall follows them. Daniel (red glasses) is one of the runners.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** Daniel running in his slot on the left verge (o -9.5, x -10.2); lane A houses and their pushers behind him; the red wall fills the top of the frame.
- **Shots:**
  - **S01 `hook`** (at the line start 0.00; 2.94 s; still luma 91): 3/4 front medium on Daniel from 3.6 u ahead of his head (rel), L 4 u behind him and 0.9 u down so the wall fills the top half; CRASH "running" (k 0.52, lead -0.1). Drift D0.
  - **S02 `wheel`** (at "even" 2.98; 1.52 s; still luma 71): low beside A1's front-left wheel (3.6 u out, 2 u ahead of the wheel hub), L on the hub: the turning wheel fills the left half, the house above. Push "wheels" 0.8.
- **Poses / props:** Daniel `SET.run` face normal, glasses on with red lenses. Pushers `pushBar` at every bar.
- **Extras / crowd:** Full convoy: runners on both verges, pushers on all 6 bars, the cart crew.
- **Sound:** Running-feet bed (many feet, crunchy) from frame 1, wheel creak loop, low wind. Thump on the S02 cut. Music starts flat about 10 dB under the voice.

#### L1 · 4.43-7.61 (3.2 s) · "We eat running. We sleep running. The grown -ups push the houses."
- **Understand:** Running is all they do: they eat running, sleep running, the grown-ups push the houses.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** The eater v3 (+ v7 asleep while running) on the right verge; the pushers at A2's bar.
- **Shots:**
  - **S03 `eat`** (at "we" 4.47; 1.89 s; still luma 96): faceL v3 (15 % of frame, az -28) aimed between v3 and the sleeping runner v7.
  - **S04 `push`** (at "the" 6.39; 1.46 s; still luma 81): from the left verge (x -9.9, 1.9 up) on A2's bar and its pushers. Push "houses" 0.85.
- **Poses / props:** v3 `eatRun` (happy), v7 `run` sleep 1, v12 `carrySleep` with v28 (kept as an alternate, sub dropped), pushers `pushBar` leaning.
- **Extras / crowd:** The convoy around them; the keep list protects v3 / v7 / v12 / v28 from the declutter.
- **Sound:** A crunch bite on "eat", a snore puff on "sleep" (soft), the push grunt + wheel creak on "push".

#### L2 · 7.78-11.85 (4.1 s) · "Because behind us is a red cloud as big as the sky. And a monster lives inside."
- **Understand:** WHY they run: a red cloud as big as the sky is behind them, and a monster lives in it.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** From in front of the town looking back over it at the wall; tilt up from "big" to "sky"; then the tail and the folds of the wall.
- **Shots:**
  - **S05 `cloud`** (at "because" 7.81; 2.72 s; still luma 106): from 14 u in front of the town on the left verge, L back over the roofs; tiltUp from "big" to "sky" to L (s-60, 120 up). Drift DF.
  - **S06 `monster`** (at "and" 10.57; 1.52 s; still luma 99): from the right verge 27 u behind the head of the town (behind the cart), low (1.7), L into the folds of the wall; CRASH "monster" (k 0.72). The baker in the low corner.
- **Poses / props:** The baker at the cart (tail) in the low foreground of S06.
- **Extras / crowd:** Convoy in the lower half of S05 (all lanes).
- **Sound:** Deep rumble swell under "big as the sky" (the "thunder" that is really feet: keep it the same rumble texture as the feet bed, low-passed). Crash-in whoosh + hit on "monster".

#### L3 · 12.02-16.03 (4.0 s) · "Sometimes, a dark shape creeps out at the edge of the cloud. Then we run faster."
- **Understand:** Sometimes a dark shape creeps out at the edge of the cloud; then everyone runs faster.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52); `makeShape` on (Grandpa in black, cloak, swirl, kept more than 18 u away: no face)
- **On screen:** The shape at the edge of the base dust, small and dark, the tail runners in the foreground; the S07 lens rides at the right verge behind the cart.
- **Shots:**
  - **S07 `shape`** (at "sometimes" 12.05; 4.39 s; still luma 98): from the right field (x 13, 40 u behind the head), L on the shape at the edge of the base dust, the tail runners between. Drift DF.
- **Poses / props:** Shape `SHP.set` (haze). Runners `scream` / look back.
- **Extras / crowd:** Tail runners and the cart crew.
- **Sound:** A low tonal sting under "dark shape" (no voice). The feet bed speeds up on "faster" (+15 % rate).

#### L4 · 16.41-20.52 (4.1 s) · "The rule. Never stop. Never turn back. If you stop, the cloud takes you."
- **Understand:** The rule: never stop, never turn back. If you stop, the cloud takes you (a hat left on the road vanishes in the dust).
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** S08 a high wide over the running convoy; S09 a top hat (ho_tophat) lying on the road behind the tail, swallowed by the base dust as the town leaves it.
- **Shots:**
  - **S08 `rule`** (at "the" 16.43; 2.41 s; still luma 94): high wide (16 up) from 20 u ahead on the left, L back down on the whole convoy. Push "never#1" 0.85.
  - **S09 `hat`** (at "if" 18.89; 2.28 s; still luma 98): low behind the hat (2.4 u, 0.75 up), L forward along the road: the hat in the lower third, the tail leaving into the haze. Drift DD.
- **Poses / props:** The hat at sT(W(4,"if")) - 41, x 0.3, lying on its side (static in the world, the convoy pulls away).
- **Extras / crowd:** Whole convoy in S08.
- **Sound:** Push whoosh on "never". Wind gust and a muffled dust roll on "takes you".

#### L5 · 21.09-23.04 (1.9 s) · "I'm Daniel. My glasses are always red."
- **Understand:** Meet Daniel: his glasses are always red (the dust on them; the payoff comes at L39).
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** Daniel close, 3/4 front, running; the wheel of the house and the convoy behind.
- **Shots:**
  - **S10 `dan`** (at "i'm" 21.11; 2.12 s; still luma 85): faceL Daniel (about 20 %), 3/4 front, wheel and houses behind. Push "red" 0.75.
- **Poses / props:** Daniel `run`, face normal; glasses red.
- **Extras / crowd:** Runners and A1 pushers behind him.
- **Sound:** Push on "red" (soft whoosh).

#### L6 · 23.21-25.91 (2.7 s) · "My little sister Mia always asks Dad, why do we run?"
- **Understand:** His little sister Mia asks Dad: why do we run?
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** Dad at the front bar of A1 with Mia running beside him, the town street behind.
- **Shots:**
  - **S11 `mia`** (at "my" 23.22; 2.88 s; still luma 116): medium on Dad and Mia from the left, the A1/A2 facades behind.
- **Poses / props:** Mia `run` beside Dad, face curious; Dad `pushBar` (worried). The `why` close on Mia is kept as an alternate (sub dropped).
- **Extras / crowd:** Pushers at A1 and B1, front runners.
- **Sound:** Feet bed; Mia's line sits on top, no extra cue.

#### L7 · 26.09-30.28 (4.2 s) · "Dad says, Grandma's grandma said run. So we run. That's the rule."
- **Understand:** Dad's answer is no answer: Grandma's grandma said run, so we run. That's the rule.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52); S13 is a sepia flashback (`d15sepia`, the convoy replayed 40 s earlier)
- **On screen:** Dad close (S12), a sepia shot of the same running convoy long ago (S13), Dad close again (S14).
- **Shots:**
  - **S12 `dad`** (at "dad" 26.09; 1.23 s; still luma 126): faceL Dad, 3/4 (az 34).
  - **S13 `gg`** (at "grandma's" 27.39; 1.52 s; still luma 84): sepia: medium on the old convoy (tshift -40), a wheel in the foreground.
  - **S14 `dad2`** (at "so" 28.91; 1.81 s; still luma 121): faceL Dad (24 %, az -38). Push "rule" 0.85.
- **Poses / props:** Dad `pushBar` worried; in the sepia shot an old woman leads (the convoy as it was).
- **Extras / crowd:** The sepia convoy is the normal convoy at tshift -40 with the sepia grade.
- **Sound:** A soft tape-warble on the sepia cut in and out (hard cuts, no dissolve).

#### L8 · 30.66-33.84 (3.2 s) · "Dad pushes the first house. He has never stopped. Not once."
- **Understand:** Dad pushes the first house. He has never stopped. Not once.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** S15 a long side wide of the whole convoy from the left field, Dad alone at the very front; S16 a low lens beside Dad's boots and the bar.
- **Shots:**
  - **S15 `side`** (at "dad" 30.78; 1.39 s; still luma 101): long side wide from the left field (24 u out, 6 up), L on the front of the convoy. Push "first" 0.85.
  - **S16 `boots`** (at "he" 32.11; 2.18 s; still luma 69): low (0.3) 1.3 u ahead and 2.3 u to the left of Dad's feet, L up at his knees and the bar.
- **Poses / props:** Dad `pushBar` (dadBar 2.4 in front of A1).
- **Extras / crowd:** Whole convoy in S15 (all 6 houses, the cart, runners).
- **Sound:** Push on "first". Heavy single bootfall + creak on S16.

#### L9 · 34.22-38.37 (4.2 s) · "Last year, Grandpa's knee gave out. He fell behind. The cloud swallowed him."
- **Understand:** FLASHBACK: last year Grandpa's knee gave out, he fell behind, and the cloud swallowed him.
- **Set / look:** `d15flash` (desaturated, warm) and the convoy at tshift -30
- **On screen:** Grandpa running at the tail with his stick (face seen: he is known), then limping as the town pulls away; S18 the base dust closes over him.
- **Shots:**
  - **S17 `knee`** (at "last" 34.28; 3.07 s; still luma 93): faceL Grandpa (17 %, az 38) running at the tail.
  - **S18 `swallow`** (at "the" 37.36; 1.25 s; still luma 79): 7 u ahead of him on the left (x -6), 2.6 up, L back on him: the base dust closes over him. Drift DF, push 0.1.
- **Poses / props:** Grandpa `run` -> `limp` on "gave" (face tired -> scared). His stick in hand.
- **Extras / crowd:** The tail of the flashback convoy (Daniel-era extras), the top-hat man near Grandpa in S17.
- **Sound:** Knee crack (small) on "gave out". Feet bed drops out and only wind remains on "swallowed".

#### L10 · 38.54-42.59 (4.0 s) · "Grandpa's secret whistle. Too short. One long. If you're lost, whistle this."
- **Understand:** Grandpa's secret whistle: two short, one long. If you're lost, whistle this.
- **Set / look:** `d15flash`, the flashback convoy, the left verge
- **On screen:** Grandpa and Daniel running side by side on the left verge, Grandpa whistling (fingers at the lips, cheeks puffed), then Daniel copying.
- **Shots:**
  - **S19 `teach`** (at "grandpa's" 38.59; 2.55 s; still luma 92): medium 2-shot from the verge side, Grandpa whistling, Daniel beside him.
  - **S20 `copy`** (at "if" 41.16; 1.67 s; still luma 94): faceL Daniel (18 %, az 35) copying the whistle.
- **Poses / props:** `whistleRun` (the run cycle + right hand at the lips, `f_puff`).
- **Extras / crowd:** The flashback convoy behind them.
- **Sound:** The whistle itself: two short, one long, played under the words "two short, one long" (it must be the same three notes at L21 and L22).

#### L11 · 42.76-44.07 (1.3 s) · "Dad hasn't smiled since."
- **Understand:** Dad hasn't smiled since.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** Dad close at the bar, eyes down.
- **Shots:**
  - **S21 `dad`** (at "dad" 42.77; 1.88 s; still luma 94): faceL Dad (24 %, az 34). Push "since" 0.85.
- **Poses / props:** Dad `pushBar` face sad.
- **Extras / crowd:** Pushers and front runners behind.
- **Sound:** Push on "since"; music dips 2 dB for the line.

#### L12 · 44.64-48.12 (3.5 s) · "Every night, the baker throws bread into the cloud to keep the monster full."
- **Understand:** Every night the baker throws bread into the cloud "to keep the monster full".
- **Set / look:** `d15night` (rnight, exp 1.75, moon, a hand lantern at the cart, `E.warm` at the cart)
- **On screen:** The baker behind the cart throwing a loaf back into the dark wall; a loaf flies.
- **Shots:**
  - **S22 `throw`** (at "every" 44.67; 2.05 s; still luma 106): from behind-left of the baker at the cart's back (rel), L on the throw arc into the wall. Drift DF.
  - **S23 `baker`** (at "to" 46.76; 1.81 s; still luma 116): faceL baker, the lantern and the night town behind.
- **Poses / props:** Baker `throwBread` (worried) + `flyingLoaf`; the lantern on the cart.
- **Extras / crowd:** Night runners around the cart (tired faces), the tail.
- **Sound:** Night crickets under the feet bed, a whoosh on the loaf.

#### L13 · 48.51-51.46 (3.0 s) · "Then came the steepest hill. Mia was riding piggyback."
- **Understand:** Then came the steepest hill. Mia was riding piggyback (on Daniel).
- **Set / look:** `d15day` on the hill (the road slope), the convoy straining
- **On screen:** S24 a high wide of the convoy on the steep slope; S25 Daniel carrying Mia piggyback on the left verge.
- **Shots:**
  - **S24 `hill`** (at "then" 48.51; 1.92 s; still luma 95): high wide from the right field on the convoy on the steep slope. Drift DF.
  - **S25 `piggy`** (at "mia" 50.49; 1.20 s; still luma 74): faceL between Daniel and Mia (15 %, az -55, el 0.15).
- **Poses / props:** Daniel `piggyRun` with Mia.
- **Extras / crowd:** Whole convoy on the hill; pushers bent forward.
- **Sound:** Feet bed slows and gets heavier; a long wheel creak.

### ACT 2 (act2.js, L14-L27)

#### L14 · 51.63-53.45 (1.8 s) · "My foot hit a rock. Mia flew off."
- **Understand:** Daniel's foot hits a rock; Mia flies off.
- **Set / look:** `d15hill` (d15day exp 1.14: the bare hillside reads too dark otherwise)
- **On screen:** The rock at sTrip + 0.45, x -9.4; Daniel trips; Mia flies off over his shoulder, the cart wheel behind.
- **Shots:**
  - **S26 `foot`** (at "my" 51.64; 1.06 s; still luma 70): low on the left verge (x -12, 0.4 up) square on the rock and Daniel's foot.
  - **S27 `fly`** (at "mia" 52.76; 0.93 s; still luma 81): from the left verge (x -12.6, 1.8 up) on Mia's arc, the cart wheel behind. Drift D0.
- **Poses / props:** Daniel `trip`; Mia `flyOff` (arc from the trip point to sMiaLand).
- **Extras / crowd:** Tail runners and the cart in the background.
- **Sound:** Toe hit + a small gasp, a whoosh with Mia's flight.

#### L15 · 53.62-55.73 (2.1 s) · "She rolled down the hill. Right into the cloud."
- **Understand:** She rolls down the hill right into the cloud.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** A high lens down the slope: Mia rolling into the base dust.
- **Shots:**
  - **S28 `roll`** (at "she" 53.67; 2.49 s; still luma 77): high (2.8) from 5.5 u up-slope on the left edge, L down on Mia rolling.
- **Poses / props:** Mia `rollDown`.
- **Extras / crowd:** Runners passing in the upper frame (they don't stop).
- **Sound:** Tumble thuds; the dust wind swells as she reaches it.

#### L16 · 56.11-56.67 (0.6 s) · "Mia!"
- **Understand:** MIA! (Daniel screams.)
- **Set / look:** `d15hill`
- **On screen:** Daniel on his knees facing down the hill, mouth open: CRASH into his face on "Mia".
- **Shots:**
  - **S29 `mia`** (at "mia" 56.22; 1.03 s; still luma 70): faceL Daniel (13 %, az 50, el 0.38); CRASH "mia" (k 0.6, lead -0.12).
- **Poses / props:** Daniel `kneel` face shout, glasses red.
- **Extras / crowd:** None in frame (the crash is a face).
- **Sound:** Crash-in whoosh + hit; the voice is the peak; the feet bed ducks 4 dB.

#### L17 · 57.14-60.10 (3.0 s) · "Nobody stopped. Nobody turned around. Because that's the rule."
- **Understand:** Nobody stops, nobody turns around. Because that's the rule.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** From the left road edge past Daniel: the runners' backs pass and leave.
- **Shots:**
  - **S30 `backs`** (at "nobody" 57.15; 3.34 s; still luma 82): from the left road edge just behind Daniel (x -10.6), L forward along the leaving tail.
- **Poses / props:** Daniel kneeling (small), runners `run` looking forward.
- **Extras / crowd:** The tail runners and the cart passing him.
- **Sound:** Feet bed passes left to right and fades.

#### L18 · 60.49-63.31 (2.8 s) · "So I did the one thing you never do. I turned around."
- **Understand:** So Daniel does the one thing you never do: he turns around.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** S31 Daniel's face (worried); S32 a lens down-slope of him: CRASH on "turned" as he turns to face the cloud, the town's backs behind him.
- **Shots:**
  - **S31 `think`** (at "so" 60.51; 1.81 s; still luma 72): faceL Daniel (worried).
  - **S32 `turn`** (at "i#1" 62.36; 1.59 s; still luma 73): 3.2 u down-slope of Daniel (rel -3.2), L up past him at the town; CRASH "turned" (k 0.75) as he turns to face the lens.
- **Poses / props:** Daniel stands, turns (face brave).
- **Extras / crowd:** The tail runners behind him in S32 (their backs).
- **Sound:** Crash-in whoosh + hit on "turned"; music stops dead for 0.5 s after the hit.

#### L19 · 63.89-65.58 (1.7 s) · "The town screamed as I ran in."
- **Understand:** The town screams as he runs in.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** S33 from the left verge: the tail runners look back and scream as they run on; S34 from in front of Daniel (down-slope) as he runs into the base dust, his face fading in the red.
- **Shots:**
  - **S33 `scream`** (at "the" 63.91; 0.81 s; still luma 82): from the left verge 35 u behind the head, L on the tail looking back and screaming.
  - **S34 `runin`** (at "as" 64.76; 1.06 s; still luma 78): 1.6 u down-slope ahead of Daniel, 0.25 up, L back up at him as he runs in; his face reads through the dust.
- **Poses / props:** Daniel `run` down the slope, face brave, lean 0.2. The tail screams (town option scream -20).
- **Extras / crowd:** The screaming tail and the cart in S33.
- **Sound:** A crowd scream (distant), then the dust swallows the sound.

#### L20 · 65.75-68.86 (3.1 s) · "Inside, it was dark. Thundering. I couldn't see a thing."
- **Understand:** Inside it is dark and thundering; he can't see a thing.
- **Set / look:** `d15cloud` (inside: murk motes, curtains, thunder flashes; no crowd, by the story)
- **On screen:** Daniel at the fixed inside spot sIn, alone in the murk.
- **Shots:**
  - **S35 `dark`** (at "inside" 65.79; 2.08 s; still luma 79): faceL Daniel (17 %, az 25) in the murk.
  - **S36 `see`** (at "i" 67.91; 1.50 s; still luma 74): faceL Daniel (22 %, az -28).
- **Poses / props:** Daniel `S` face scared, calm idle.
- **Extras / crowd:** None (inside the cloud).
- **Sound:** Thunder = the muffled feet rumble from above; murk wind. `MU` thunder flashes are timed to it.

#### L21 · 69.33-71.65 (2.3 s) · "So I whistled. Too short. One long."
- **Understand:** So he whistles: two short, one long.
- **Set / look:** `d15cloud`
- **On screen:** Daniel close, whistling.
- **Shots:**
  - **S37 `so`** (at "so" 69.34; 1.69 s; still luma 86): faceL Daniel whistling (18 %, az 50).
  - **S38 `one`** (at "one" 71.09; 0.79 s; still luma 80): faceL Daniel (20 %, az 55, el 0.08).
- **Poses / props:** `SET.whistle` blow.
- **Extras / crowd:** None.
- **Sound:** THE whistle (same three notes as L10).

#### L22 · 71.82-73.09 (1.3 s) · "And something whistled back."
- **Understand:** And something whistles back.
- **Set / look:** `d15cloud`
- **On screen:** Daniel close, listening; push on "back".
- **Shots:**
  - **S39 `back`** (at "and" 71.84; 1.94 s; still luma 74): faceL Daniel (20 %, az 30). Push "back" 0.8.
- **Poses / props:** Daniel `S` headY turn, face surprised.
- **Extras / crowd:** None.
- **Sound:** The answering whistle, distant and lower (same notes).

#### L23 · 73.76-77.87 (4.1 s) · "Out of the red came the dark shape. Limping on a stick. Holding Mia's hand."
- **Understand:** Out of the red comes the dark shape, limping on a stick, holding Mia's hand.
- **Set / look:** `d15cloud`; `makeShape` (black, no face: Grandpa is NOT revealed before L24)
- **On screen:** Over Daniel's shoulder: the shape approaching in the murk (S40); then the shape close in silhouette with Mia, her face lit (S41).
- **Shots:**
  - **S40 `emerge`** (at "out" 73.76; 3.07 s; still luma 87): over Daniel's left shoulder (1.9 u ahead, 1.25 u to the side), L on the approaching shape. Push 0.15.
  - **S41 `hands`** (at "holding" 76.91; 1.20 s; still luma 76): close on the shape's hand in Mia's, Mia's face lit, the shape a silhouette.
- **Poses / props:** The shape (gpa in dark shape mode) `limp` + `stickAt`; Mia `handInHand`.
- **Extras / crowd:** None.
- **Sound:** Stick taps in rhythm with the limp; the wind thins.

#### L24 · 78.04-78.67 (0.6 s) · "Grandpa!"
- **Understand:** GRANDPA!
- **Set / look:** `d15cloud`; the shape mode switches off on this word (a murk flash)
- **On screen:** Grandpa's face, smiling, beard and spiky white hair: CRASH on "Grandpa". First time his face is seen in the cloud.
- **Shots:**
  - **S42 `gpa`** (at "grandpa" 78.09; 1.20 s; still luma 97): faceL Grandpa (12 % before the crash, az 22); CRASH "grandpa" (k 0.62).
- **Poses / props:** Grandpa `S` face happy, Mia at his side.
- **Extras / crowd:** None.
- **Sound:** Crash whoosh + hit, a warm swell (music up 3 dB for 2 s).

#### L25 · 79.24-81.99 (2.8 s) · "He'd caught the baker's bread every night. That's how he survived."
- **Understand:** He caught the baker's bread every night; that is how he survived.
- **Set / look:** `d15cloud`
- **On screen:** Grandpa holding up a loaf, his bread bag at his side (the bag close is kept as an alternate).
- **Shots:**
  - **S43 `catch`** (at "he'd" 79.31; 2.92 s; still luma 93): medium on Grandpa holding the loaf, the bag at his side.
- **Poses / props:** Grandpa `catchBread`, `gpaBag` on.
- **Extras / crowd:** None.
- **Sound:** A soft bread thump.

#### L26 · 82.16-84.70 (2.5 s) · "No monster, Danny. He rasped. Just me."
- **Understand:** "No monster, Danny," he rasped. "Just me."
- **Set / look:** `d15cloud`
- **On screen:** Daniel and Grandpa face to face, the pair 2-shot (S44); Grandpa's rasp.
- **Shots:**
  - **S44 `two`** (at "no" 82.17; 2.92 s; still luma 95): 2-shot from the side of Daniel and Grandpa (3.6 u out, 0.3 up).
- **Poses / props:** Grandpa `rasp` (base happy); Daniel listening.
- **Extras / crowd:** None.
- **Sound:** Rasp texture on the line (VO only).

#### L27 · 85.09-88.40 (3.3 s) · "I lost my voice in there. And nobody hears a whistle over a running town."
- **Understand:** He lost his voice in there, and nobody hears a whistle over a running town.
- **Set / look:** `d15cloud`
- **On screen:** Grandpa close (S45), then a wide of the three small in the murk (S46).
- **Shots:**
  - **S45 `voice`** (at "i" 85.11; 1.32 s; still luma 87): faceL Grandpa (rasp).
  - **S46 `over`** (at "and" 86.48; 2.17 s; still luma 116): wide of the three in the murk. Drift D0.
- **Poses / props:** Grandpa `rasp`.
- **Extras / crowd:** None.
- **Sound:** The feet rumble overhead swells on "running town" and buries a faint whistle.

### ACT 3 (act3.js, L28-L41)

#### L28 · 88.57-91.22 (2.6 s) · "Every time I limped out, you screamed and ran faster."
- **Understand:** Every time he limped out, they screamed and ran faster.
- **Set / look:** `d15day` memory: the convoy seen from the edge of the base dust (shape mode on, from far)
- **On screen:** S47 the shape at the dust edge with the tail running away; S48 Grandpa's face (sad).
- **Shots:**
  - **S47 `edge`** (at "every" 88.59; 1.13 s; still luma 97): from the right field 40 u behind the memory town, L on the shape at the dust edge.
  - **S48 `face`** (at "you" 89.77; 1.90 s; still luma 90): faceL Grandpa (24 %, az -28), sad.
- **Poses / props:** Shape `limp` (far, no face); then Grandpa face sad.
- **Extras / crowd:** The fleeing tail in S47.
- **Sound:** Distant screams.

#### L29 · 91.60-95.39 (3.8 s) · "Go! He said. You're faster. Make them stop. We'll be right behind you."
- **Understand:** "Go! You're faster. Make them stop. We'll be right behind you."
- **Set / look:** `d15cloud`
- **On screen:** Grandpa points up the hill, Mia at his side (S49); Daniel leaves the frame running (S50).
- **Shots:**
  - **S49 `go`** (at "go" 91.63; 2.76 s; still luma 90): medium on Grandpa pointing up the hill, Mia at his side, Daniel in the foreground.
  - **S50 `bye`** (at "we'll" 94.43; 1.41 s; still luma 92): medium on Grandpa and Mia as Daniel runs out of frame.
- **Poses / props:** Grandpa `aim` ArmL up the hill; Daniel `run` out on "we'll".
- **Extras / crowd:** None.
- **Sound:** A short music lift on "go".

#### L30 · 95.77-97.32 (1.6 s) · "I ran out and up the hill."
- **Understand:** He runs out and up the hill.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52) (out of the cloud)
- **On screen:** Daniel bursting out of the base dust onto the slope.
- **Shots:**
  - **S51 `out`** (at "i" 95.77; 1.72 s; still luma 79): rel Daniel 3.4 u ahead, L back at him and the dust behind.
- **Poses / props:** Daniel `run` face brave.
- **Extras / crowd:** The convoy far up the hill.
- **Sound:** Wind drops, the feet bed returns, louder.

#### L31 · 97.50-99.87 (2.4 s) · "The town was still pushing the houses uphill. Slowly."
- **Understand:** The town is still pushing the houses uphill, slowly.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** From the right verge: the straining tail and the cart, Daniel closing in.
- **Shots:**
  - **S52 `slope`** (at "the" 97.59; 2.54 s; still luma 100): from the right field (x 14, 2.6 up) on the straining tail and the cart.
- **Poses / props:** Pushers bent, slow cycle.
- **Extras / crowd:** Tail runners, the cart crew.
- **Sound:** Heavy wheel creak, groans.

#### L32 · 100.04-103.09 (3.1 s) · "So I climbed onto the last house and ran across the roofs to the front."
- **Understand:** He climbs onto the last house and runs across the roofs to the front.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** S53 Daniel on A3's ladder and its roof; S54 Daniel leaping from roof to roof over the moving town.
- **Shots:**
  - **S53 `ladder`** (at "so" 100.05; 1.60 s; still luma 90): from the verge on A3's ladder and roof, Daniel climbing.
  - **S54 `roofs`** (at "ran" 101.70; 1.84 s; still luma 104): from the side, roof height, Daniel leaping A3 -> A2 over the lane.
- **Poses / props:** `climb` on A3's ladder, `leap` A3 -> A2 ridge, `run` on ridges.
- **Extras / crowd:** The convoy below (all lanes).
- **Sound:** Roof thumps on each landing.

#### L33 · 103.48-105.99 (2.5 s) · "I jumped down in front of Dad. Arms out. Stop!"
- **Understand:** He jumps down in front of Dad, arms out: STOP!
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** S55 Daniel landing in the slot in front of Dad's bar; S56 Daniel arms out, Dad behind him: CRASH on "stop".
- **Shots:**
  - **S55 `jump`** (at "i" 103.52; 1.27 s; still luma 90): low in the slot in front of Dad's bar: Daniel lands, Dad behind.
  - **S56 `stop`** (at "arms" 104.82; 1.81 s; still luma 91): over Daniel's shoulder on Dad, arms out in frame; CRASH "stop" (k 0.62).
- **Poses / props:** Daniel `armsOut` face shout; Dad `pushBar` -> stopping.
- **Extras / crowd:** Front runners, B1 pushers.
- **Sound:** Landing thud; crash whoosh + hit on "Stop"; the feet bed cuts.

#### L34 · 106.56-110.31 (3.7 s) · "For the first time in his life, Dad stopped. And so did the whole town."
- **Understand:** For the first time in his life Dad stops, and so does the whole town.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** S57 Dad's face (shocked) at the bar; S58 a wide of the stopped town.
- **Shots:**
  - **S57 `dad`** (at "for" 106.57; 2.47 s; still luma 103): faceL Dad (17 %, az -40) shocked.
  - **S58 `still`** (at "and" 109.11; 1.94 s; still luma 103): high wide from the right field on the stopped town.
- **Poses / props:** Dad stops, then stands; the convoy halts (`settled` from here).
- **Extras / crowd:** All extras halting.
- **Sound:** Wheels groan to a stop, then silence except wind.

#### L35 · 110.97-114.23 (3.3 s) · "And the thunder went quiet. It was never thunder. It was our feet."
- **Understand:** The thunder goes quiet. It was never thunder. It was their feet.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52)
- **On screen:** S59 a high wide of the stopped town against the wall; S60 Daniel and Dad's legs, standing still on the road (the feet).
- **Shots:**
  - **S59 `quiet`** (at "and" 110.98; 2.51 s; still luma 92): high wide from the left field (24 u out, 12 up) on the stopped town against the wall.
  - **S60 `feet`** (at "it#1" 113.55; 1.32 s; still luma 95): low (0.35) 3.2 u ahead of the pair on the road, L at knee height: their legs standing still.
- **Poses / props:** Daniel and Dad at the tail spot sTail (tailPair), standing.
- **Extras / crowd:** The stopped town in S59.
- **Sound:** The rumble fades to nothing on "quiet".

#### L36 · 114.80-119.26 (4.5 s) · "Slowly, the clouds sank. It fell like red snow. And the sky turned blue."
- **Understand:** Slowly the clouds sink, falling like red snow, and the sky turns blue.
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52) -> `skyTurn` to blue; `buildSnow` red flakes
- **On screen:** S61 the pair small under the sinking wall; S62 red snow on Daniel's glasses; S63 tilt up to the blue sky.
- **Shots:**
  - **S61 `sink`** (at "slowly" 114.87; 1.71 s; still luma 94): from the town looking back at the sinking wall, the pair small in the foreground.
  - **S62 `snow`** (at "it" 116.58; 1.50 s; still luma 84): faceL Daniel, red flakes on his glasses.
  - **S63 `blue`** (at "and" 118.09; 1.81 s; still luma 155): from the pair tilting up to the blue sky (tiltUp on "blue").
- **Poses / props:** Daniel `S` up (headX -0.5).
- **Extras / crowd:** The town in S61.
- **Sound:** A soft high shimmer for the snow; the first bird.

#### L37 · 119.83-124.63 (4.8 s) · "Long ago, a real storm chased this town. It ended. But nobody stopped running."
- **Understand:** Long ago a real storm chased this town. It ended. But nobody stopped running.
- **Set / look:** `d15storm` (grey-blue storm palette, exp 1.6) on the convoy replayed 95 s earlier
- **On screen:** S64 the storm over the running town long ago; S65 the convoy still running under a dark sky.
- **Shots:**
  - **S64 `storm`** (at "long" 119.83; 2.93 s; still luma 84): from the right field 16 u ahead, L back on the running convoy under the storm.
  - **S65 `ended`** (at "it" 122.83; 2.04 s; still luma 67): from the left field (x -12, 3 up), L along the convoy at the dark sky (L lowered to 9 up so the frame keeps luma).
- **Poses / props:** The convoy running (tshift -95).
- **Extras / crowd:** The full convoy.
- **Sound:** Real thunder (a different, brighter crack than the feet rumble).

#### L38 · 124.80-127.62 (2.8 s) · "Our running feet kicked up a new cloud. Our own dust."
- **Understand:** Their running feet kicked up a new cloud: their own dust. (The truth, first shown here.)
- **Set / look:** `d15day` (dust15 sky, warm red fog 60-520, sun from the front-left), the red wall behind the town (cloud on, front at sCloud = sTown - 52), `buildPuffs` at 1 (every foot puffs)
- **On screen:** S66 low behind a runner's feet, the puffs kicked back at the lens; S67 dust rising behind the tail into the wall.
- **Shots:**
  - **S66 `feet`** (at "our" 124.82; 1.95 s; still luma 96): low (0.25) 2.4 u behind a runner's feet and 1 u to the side, L on the feet: the puffs kick back at the lens.
  - **S67 `dust`** (at "our#1" 126.82; 1.04 s; still luma 100): from the right verge 30 u behind the head (0.9 up), L at the tail's dust rising into the wall.
- **Poses / props:** A runner `run` (footRunner, kept from the declutter).
- **Extras / crowd:** The convoy.
- **Sound:** Close foot crunches, puff whooshes.

#### L39 · 127.79-129.42 (1.6 s) · "That's why my glasses were always red."
- **Understand:** That is why his glasses were always red.
- **Set / look:** `d15blue` (clear sky, settled)
- **On screen:** Daniel close, glasses now CLEAR (on "glasses"), smiling.
- **Shots:**
  - **S68 `wipe`** (at "that's" 127.81; 2.20 s; still luma 114): faceL Daniel, glasses clear. Push "red" 0.88.
- **Poses / props:** Daniel face happy; glasses clear from here on. (The wipe pose is not built.)
- **Extras / crowd:** Settled villagers behind.
- **Sound:** Birds, breeze.

#### L40 · 129.99-135.01 (5.0 s) · "Then, up the hill, came Grandpa and Mia. Dad fell to his knees. And he smiled."
- **Understand:** Up the hill come Grandpa and Mia. Dad falls to his knees, and he smiles.
- **Set / look:** `d15blue`
- **On screen:** S69 Grandpa and Mia walking up the road; S70 Dad on his knees, a tear, then the smile: CRASH on "smiled".
- **Shots:**
  - **S69 `come`** (at "then" 130.02; 1.86 s; still luma 133): from the town down the road on Grandpa and Mia walking up.
  - **S70 `smile`** (at "and" 131.92; 3.73 s; still luma 117): faceL Dad (18 %, az 30); CRASH "smiled" (k 0.62).
- **Poses / props:** Grandpa `limp` with stick and Mia; Dad `kneel` (tear) -> face smile.
- **Extras / crowd:** Settled villagers watching.
- **Sound:** Crash whoosh + soft hit on "smiled"; the music rises.

#### L41 · 135.58-140.16 (4.6 s) · "Now our houses don't have wheels. In this town, we still run. But only toward each other."
- **Understand:** Now the houses have no wheels. They still run, but only toward each other.
- **Set / look:** `d15blue`, the settled village
- **On screen:** S71 a wide of the settled street (houses off their wheels); S72 people running into hugs (family hugs).
- **Shots:**
  - **S71 `village`** (at "now" 135.62; 3.49 s; still luma 133): high wide down the settled street, houses off their wheels.
  - **S72 `hugs`** (at "but" 139.14; 2.07 s; still luma 141): from the right side (8.5 u out, 2.2 up) on the hugging pairs and the family.
- **Poses / props:** `villageLife` PAIRS running then `hugAdults`/`hugKneel`; Dad, Grandpa, Daniel, Mia hug.
- **Extras / crowd:** The whole village.
- **Sound:** Laughs, kids, birds; music out on the last word.

---

## 3. The hook (L0-L1, 0.14-7.61)
S01 (2.94 s) + S02 (1.52 s) + S03-S04 make the first 7.5 s: S01 shows Daniel running with the wheeled houses beside him and the red wall
over his head (CRASH "running"); S02 is the wheel; S03-S04 the eating / pushing gags with the crowd. **Different from the task:** the task asks
for a 5-6 s hook shot; L0 is only 4.0 s long, so the hook is S01 + S02 (4.46 s) with the four required elements (the running town, the
wheeled houses, the red cloud, Daniel) all inside S01.

## 4. Stills (one 540x960 per shot, at 50 % of the shot)
- Final stills: `/tmp/claude-0/s/949951425115/scratchpad/s15run/shotlist/final2/S01_50.jpg` ... `S72_50.jpg`, timing in `final2/segs.json`,
  table (shot, line, tag, start, length, luma) in `final2/table.json`.
- Contact sheets: `/tmp/claude-0/s/949951425115/scratchpad/s15run/shotlist/r9_1-24.jpg`, `r9_25-48.jpg`, `r9_49-72.jpg` (S32, S40, S64, S65
  were re-shot after these sheets: `r10_sheet.jpg`, `r11/S65_50.jpg`).
- Tools: `shots15.js` (`OUT=<dir> SEGS=1,2,.. FRAC=0.5`, one chromium, 540x960), `sheet.py <dir> <out.jpg> a-b cols` (labels with PIL).
- Lowest lumas: S65 67, S16 69, S29 70, S26 70, S02 71. All >= 65. Page errors 0 in every run.
- Fixed between the passes (r1 -> r11): lenses inside houses, bars and the cart (r1: S05, S07, S11, S13, S21-S23, S36, S37 at luma 15, ...),
  subjects out of frame (`rel()`), faces 0.6x too small (the 1.7 calibration), the hat under a house, the L10 porch blocked (now a running
  whistle lesson on the verge), the L18 back-of-head crash (the lens is now down-slope so he turns INTO the lens), the over-the-shoulder shape
  blocked by Daniel's head (S40), the L37 storm and hillside lumas (59-64 -> 67-71), the runner's body filling the L38 feet insert.

## 5. Known gaps (not done here)
- **The acts are not written.** `web/test/sl15.js` is the reference implementation: port `LN[i].stage` and `LN[i].subs` (and the helpers
  above the line table) into act1 / act2 / act3 with the task split, then delete the `DROP` alternates or keep them commented.
- **Median shot length is 1.85 s,** under the 2-2.3 s target (mean 1.96 s). The voice is fast (42 lines in 141 s); dropping more shots would
  lose story beats. If the target is strict, the next drops are L20 'see', L8 'boots', L21 'one'.
- The L39 glasses wipe pose is not built (only the lens switch and the clear lenses).
- The storm palette (L37) is approximated by the night cloud with `d15storm`.
- The Grandpa / Dad hug overlap at L40-L41 belongs to the cast pass (check the hug poses for interpenetration).
- Sounds are documented only (section 1.4).
- Some stills are weak but pass: S06 (L2 "monster") is mostly cloud folds with the baker in a corner (intended: the crash is into the wall);
  S18 (L9 "swallowed") is the empty dust after Grandpa vanishes (intended); S16 (L8 boots) is a low insert of Dad's boot and the bar.
