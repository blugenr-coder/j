# #14 "Never Climb the Mountain": shot list v2 (the redo)

The redo cut for #14, written to close every row of `docs/audit14/AUDIT_14.md` and to reach the staging, camera, crowd and
readability level of #12 / #13. The old cut (64 shots, the one the user did not like) is kept as `docs/shotlist_v1.md`.

- **Fixed:** the voice and its timing (`build/timing.json`, 43 lines L0-L42, 134.50 s) and the story (`docs/story14/SCRIPT.md`).
  Every time below is from `timing.json`. Every cut and beat is keyed on a word, so a re-time moves with the voice.
- **Reference:** `../s13/docs/shotlist.md` and `../s13/web/story/act*.js` (#13, the loved one): a face or a crowd in every
  frame, eased beats on words about every 1-2 s, medium -> wide -> close rhythm, crowds as walls of faces, one shake.
- **Line numbers:** L0-L42 are `timing.json` indices (= the engine line `i`). Shot numbers S01-S84 are the planned engine
  segment order (one sub-shot = one segment).
- **Act split (confirmed in the code):** `act1.js` returns `lines: [0, 14]`, `act2.js` `[15, 28]`, `act3.js` `[29, 42]`. This
  matches the task. **Different:** `docs/STAGING.md` still heads its acts as 0-12 / 13-26 / 27-42 (an older split). Its
  per-line text is still usable, but the act files are the authority.
- **Act API (all three acts):** `export default (E) => ({ lines: [a, b], shots: { i: (u, lt) => ... }, sub: { i: [sub-shots] } })`.
  Words: `W(line, 'word', n = 0)` returns the start of the n-th occurrence of a normalised word (lower case, only `a-z0-9'`):
  for example `W(31, 'gulp', 2)` = 101.14 and `W(5, '1159')` = 18.16. act1 / act2 throw on a missing word; act3 only warns and returns the
  line start. **Make act3 throw too**, so a typo cannot quietly move a beat to the line start. In sub-shots, `at: 'word'`,
  `'word#n'` or `[line, 'word', offset]`. Every pose is a pure function of story time `T0` / shot time `lt`.

---

## 1. Global rules

### 1.1 Camera (the #12 / #13 grammar)
- fov 85, roll 0, `E.CAM.cutOffset = 0.03` (cuts land 1 frame after the first word). Drift presets as in v1:
  `D0` near L, `DF` far L (up to ~60 u), `DD` slow inserts and faces, `DL` L on the mountain (100+ u: **no** push / crane /
  orbit / dolly beat on a far L, only `tilt` / `pan` / `lookTo`, which turn in place).
- **Hard cuts only.** No dissolves (closes C27 and the L24 double exposure). Flashbacks go in and out on a hard cut and a grade.
- **THE ONE SHAKE:** L23 `shakeAt: 'blew'`. Dragon landings get a dust puff, not a shake.
- **Crash-ins (7):** L1 "dragon", L20 "peanut", L21 "dad", L23 "blew", L27 "fire", L29 "dragon", L42 "burnt". `B.crashIn(word, k 0.55-0.8, { lead: -0.06..-0.1 })`.
  Each one lands on a frame where the whole head (or the whole loaf) is still inside the frame.
- **Framing (fixes "tight framing" and the crops):**
  - The eyes sit in the top 30-45 % of the frame. The caption baseline is at 66 %, so the captions fall on the chest, never on the glasses (C2).
  - Headroom: the whole head of the subject of the line stays inside the frame for the whole shot, including after every beat.
    No head cut by the frame edge on a story beat (C12, C22, C28, C30, C31).
  - Faces that the line names fill **15-35 %** of the frame height: L5, L7, L12, L20, L21, L27, L29, L32, L37, L38, L42.
  - A wide always has a figure or a crowd at 4 % head height or more. No tiny figure alone on an empty slope (S4).
- **Lens clearance (fixes C1, the L21 belly lens and the L29 lamp post).** Automated in `web/test/clear14.js` (new): for each
  sub-shot it samples 12 frames and asserts:
  1. The lens is outside every character head box (R6 heads + 0.25 u) and outside every dragon box (`DR.boxesOf(d)` + 0.4 u).
  2. No `MAP.StreetLamps` post (x, z; y 0-4.6) and no kerb lantern projects into the frame between the lens and L, for any lens closer than 12 u to L.
  3. Mia's lowest point is at least 1.5 u above `LAVA_Y` (131) whenever she is not in the fist (L18-L19).
- **Dragon heads:** Dad is about 12 u tall and Daniel-dragon about 3.6 u (read `d.H` at load and frame from `d.headPt()`, `d.chestPt()`,
  `d.palm()`, `d.mouth()`). **Every v1 dragon lens is off with these sizes, so re-derive each one from these handles.** Do not reuse
  the v1 numbers.
- **Dad's face** is always 3/4 or profile, never straight front (the straight-front face reads odd). Rule: the angle
  between the lens and his head forward axis (`d.headFwd()`) is 25-70 degrees.
- **Daniel's glasses (human):** no lens within 30 degrees of pure profile while his head is pitched down by more than 0.25 rad (the glasses
  slide in that view): L12, L13, L27 sneeze, L41-L42. **Daniel-dragon's rings:** 3/4 front only when his head is dipped (L31, L39, L40).
- **Continuity:** Daniel's legs are black in every shot (C35). His glasses are on in every human shot. Mia's hair stays brown under
  the lava light: a cool moon key plus fill on her, as `coolDan` does for Daniel (C8). Mia carries her teddy from L14 to L19, and Dad's
  other palm holds it from L19 to L22.

### 1.2 Dragon options (dragons14.js / dragonsB.js)
- **flour:** Dad defaults to 0 before L17 and 1 from L17 on (`d.opts`). L1 must be `flour: 0` (the default already does this, but keep it explicit).
  At L17-L20 the chest stays out of the key light or out of frame. **The first readable flour is the L21 close-up** (M1, the reveal).
- **singe** (Dad's bald, singed brow shelf): 0.85 from L17 on. **Daniel-dragon:** `brows: 1` (his tufts) at L29-L31, and `brows: 0` (singed) from L32 on.
- **Gulps: one visible bolus per gulp word, and none anywhere else in L17-L33.**
  - L17: one gulp on "gulping" (58.09).
  - L26: two, on `W(26,'gulped',0)` = 82.37 and `W(26,'gulped',1)` = 82.92.
  - L31: three, on `W(31,'gulp',0..2)` = 100.36 / 100.74 / 101.14.
  - L34: one, on "gulping" (109.08).
  - Drive each gulp with `gulp: clamp((T0 - Wg + 0.12) / 0.38)`. Do NOT use `gulps: { rate }` on these lines.
  - When Dad drinks in the background with no gulp word, use `dip` + `mouthGlow 0.5` + `glow 0.4`, with no bolus.
  - L39 is the "job" image: a slow rhythm (Dad on "night", Daniel on "too") is allowed there.
- **gulp lens:** the jaw, the lava stream into it and the throat must all be in frame. Shoot it in side 3/4 at jaw height with the lava
  surface in the lower third. This fixes "gulping it down never shows the mouth taking lava".
- **spicy / tongue / tears / blush:** L32 only, with `spicy: 1`. Then `blush: 0.4` decays over L33.
- **holdMia** (the fist grip) from the catch at L19 to L22. From L26 to L35 Mia sits on the bakery roof (see L26). She rides
  (`DR.rideMia`) at L36.

### 1.3 Crowds (V11: `web/story/m14/town14v.js`, 36 villagers + the TOWN extras)
- The mode is chosen per frame by `SET.townLife.modeFor(i, look)`. An act overrides it with `E.CUR.townMode = 'evening' | 'day' | 'panic' | 'watch' | 'sleep' | 'dawn' | 'none'`
  and keeps spots clear with `E.CUR.townClear = [[x, z, r], ...]` (both are cleared every frame).
- Overrides this list needs, because the defaults are wrong for these lines:
  - L2 'old' sub-shot: `panic` (the town fleeing, under the sepia grade).
  - L3 and L4: `evening` (the default is `sleep` from i = 2).
  - L34 'fear': `watch`.
  - L35 'windows': `sleep`.
- **New spots (town14v SPOTS, small edit, announce it in REDO_LOG):**
  - `evening`: a parent pulling a kid back from the TURN BACK sign (about (6.8, -56.5) and (7.4, -57.2), facing the sign). Used at L0 S03.
  - `watch`: two neighbours on the bakery roof ladder near Mia's roof spot (L33-L34).
  - `sleep`: 3 villagers asleep in beds behind lit windows (new `SET.sleepWindow(k)`, see L35).
- **The TOWN extras (t1-t6, cast14) were never visible.** Put them in the hero crowds:
  - t1-t4 in the L0 evening crowd near DST.
  - t5 and t6 at the bread stall (L4, L10).
  - t6 also plays the kid 50 years ago (L2, L24).
- **The mountain lines (L14 S28, L16-L22, L24, L39, L40) have no extras, by the story:** nobody is allowed to climb. Each of those shots
  frames the lit town below (or the crater rim crowd of rocks and steam), so it is never an empty slope.

---

## 2. The shots

Per line: **time / words** · **Understand** (what the viewer must get) · **Set / look** · **On screen** · **Shots** (lens and moves) ·
**Poses / props** · **Dragon** · **Extras** · **Closes** (AUDIT_14 row ids from section 3).

### ACT 1 (act1.js, L0-L14)

#### L0 · 0.14-5.12 (5.0 s) · "In this town, every night at midnight, the mountain roars. And nobody is allowed to climb it,"
- **Understand:** a living, cosy town under a huge volcano. At midnight it ROARS and the people flinch. Climbing is forbidden.
- **Set / look:** `mnight` main street. The V1 volcano (mountain14 terraces, green lower slopes, ledges) fills the street's end. Lantern strings, chimney smoke.
- **On screen:** Daniel (glasses, blue hoodie, black legs) at DST (1, 0, 16.5). The evening crowd.
- **Shots:**
  - **S01 `hook`** (cut 0.17 to "roars"): a 3/4 front medium on Daniel, lens DST + (0.9, 1.55, 3.2), L = DST + (0, 2.4, -6). His eyes sit at
    about 38 % from the top, and the volcano rises over his head. Ease-out push 0.9. `B.crane('mountain', 6)` lifts the frame to the summit glow.
    **The lens stays 1.8 u or more from his face** (C1).
  - **S02 `roar`** (at "roars", lead -0.05): a low wide from the kerb, P (-3.4, 0.7, 11), L near on the crowd group (3, 1.6, -7). Drift `D0`.
    On "roars" + 0.25: `B.lookTo` the summit (0, 140, -236), 0.6 s. The summit glow flares (`roarFlare`), the plume pulses and the
    lantern strings swing. The villagers flinch and turn to the mountain (the evening mode does this at T_ROAR).
  - **S03 `sign`** (at "and"): the new TURN BACK sign (t14_mtn_sign) by the path foot. A parent pulls a kid back from it.
    `B.crane('climb', 9)` lifts the frame up the switchbacks.
- **Poses:** Daniel 'worried' to 'scared' on "roars", looking at the lens, then over his shoulder at the mountain. Arms down (no 45-degree rest pose).
- **Extras:** evening mode plus t1-t4 around DST (2-6 u behind him, lanterns), v28/v29 kids, the dog-walker v31. At the sign, the new parent + kid pair.
- **Closes:** C1, C2, M3, S1, R2, R3.

#### L1 · 5.41-6.71 (1.3 s) · "because a dragon lives on top."
- **Understand:** something huge lives in the summit glow. We do NOT see who it is (no flour, no face detail).
- **Set / look:** `mnight`, the summit rim (the new crater14 crags, not dice).
- **Shots:** **S04 `sil`**: from the slope below the rim (SIL + (4, 7.5, 40) measured for the 12 u dragon), L = his head. CRASH 2 on
  "dragon" (k 0.55). Dad as a silhouette (`sil: 0.8`), two lit eyes, one wing unfolding against the red glow on "lives" (`wing 0.2 -> 0.9`).
- **Dragon:** `flour: 0`, `sil: 0.8`, `roar: 0` (a low breath only). The painted cloud bands of sky14 are behind him, not sprite blobs.
- **Extras:** none (the summit). The town lights are in the lower frame.
- **Closes:** M1, M2, S10.

#### L2 · 6.89-10.54 (3.7 s) · "Fifty years ago, a kid climbed it, and lava poured down on half the town."
- **Understand:** a flashback. A kid broke the rule, and lava destroyed half the town. The houses were fine BEFORE the lava.
- **Set / look:** the `mflash` sepia grade (warm, low saturation, grain). The path is the new Path14. In the second shot the west half has **unburned** houses.
- **Shots:**
  - **S05 `kid`**: t6 (the kid) climbing the path, a 3/4 front lens from up the path, low, the summit glow behind him.
    `B.pullOut('climbed', 1.8, 8)`. The kid's face reads: nervous, not waving.
  - **S06 `old`** (at "and", a hard cut, no dissolve): low over the east roofs, looking up the old river (`SET.oldRiver.set`, banks on).
    The lobed front comes down the slope and pours into the west-half street. **New:** `SET.burnK(x)` turns each west house from the
    t12 look to the burned14 model as the front passes it (fallback: frame it so the lava covers each house before it is seen
    burned). `B.push('half', 0.85)` on a near L (-14, 3, -16).
- **Extras:** a forced `townMode 'panic'` in S06: runners in the street foreground (sepia).
- **Closes:** S1, R3, the audit's "corrected" note (the houses burned before the lava).

#### L3 · 10.71-14.24 (3.5 s) · "That half is still black. Burned houses. A melted swing set."
- **Understand:** today the west half is a black scar. The burned houses and the melted swing are real, sad objects.
- **Set / look:** `mnight`. burned14: houses a/b/c at x -14.2, charred fences, dead trees, the ScorchedGround fray, t14_prop_swing, the 1976 plaque (MAP.Plaque).
- **Shots:**
  - **S07 `walk`**: a lateral track on Daniel walking past the burned row (sad), the lens on the living side, a lantern practical beside him.
  - **S08 `houses`** (at "burned"): low dolly past a charred porch in the close foreground (broken rafters, ember-orange window frames), the row beyond. `move` 0.9 u.
  - **S09 `swing`** (at "a"#1 = 13.28): a medium close on the melted swing (sagging bar, fused chains, drips). Push on "swing".
    On "set": `B.whipTo` the cracked 1976 plaque at its foot.
- **Extras:** forced `evening`. v11 (a lantern, gazing at the ruins), v12 (sad, at (-5.7, 2.6)), v14 far.
- **Closes:** M15, R1, R2, R3.

#### L4 · 14.81-17.33 (2.5 s) · "I'm Daniel. My dad's a baker. He works the night shift."
- **Understand:** meet the narrator. Dad is a baker at a REAL bakery. He leaves for work at night.
- **Set / look:** `mnight` evening, the bakery front (t12_shop, the t14_town breadbay, breadstall, chalkboard), MAP.BreadStall (6.2, 0, 21.3), MAP.BakeryDoor (10.6, 0, 14.62).
- **Shots:**
  - **S10 `me`**: Daniel by the bread stall, a 3/4 front medium. A cheerful look to the lens, his thumb to his chest on "Daniel" (`SET.aim`, NOT the stock wave).
  - **S11 `dad`** (at "my"): a cut to Dad (av2_dad: yellow shirt, trimmed moustache, the fitted apron with the floury handprint) in the
    lit bakery doorway with a tray of loaves, 3/4. On "night": he hangs his apron hook, takes a basket and turns his head to the
    mountain (3/4 profile). `B.push('night', 0.85)`.
- **Extras:** forced `evening`. t5/t6 and v8/v9 queue at the stall, v17 walks past, v20 has a lantern.
- **Closes:** C33 (bakery, not the house door; no stock wave), M14 (apron), C35.

#### L5 · 17.62-22.18 (4.6 s) · "Every night at 11:59, he kisses my little sister Mia. Night, Peanut. And he leaves."
- **Understand:** the nightly ritual: the clock says 11:59, a tender kiss, "Night, Peanut", and Dad goes. **Both faces read.**
- **Set / look:** `mhome` bedroom (home14 dressing: MIA bunting, fairy lights). BedMia, BedDan, MAP.Clock.
- **Shots:**
  - **S12 `clock`**: the bedroom clock insert at 11:59. Check that the minute hand is at -6 degrees, not 12:00 (`SET.bedClock.set('11:59')`). The lens is 0.25 higher than v1, so the lamp top is not in the frame. Slow push, `DD`.
  - **S13 `kiss`** (at "he"): a 3/4 side angle at pillow height from the window side of Mia's bed. Mia's face up and readable on the
    pillow. Dad leans in from the far side, his face 3/4 to the lens, the flour on his apron in frame. `kissGoodnight` on the far
    side (no arm or apron through the bed). Push on "peanut" to a close two-shot (both heads about 18 %).
  - **S14 `leaves`** (at "and"): from Daniel's pillow (POV, his glasses' edge soft in the foreground): Dad walks to the door. The hall
    light spills in, and the door swings shut on "leaves".
- **Poses:** Mia 'happy', eyes closing after "peanut". Daniel 'normal', watching.
- **Closes:** C3, S11.

#### L6 · 22.35-26.00 (3.6 s) · "One minute later, the roar. At sunrise, he brings home hot bread."
- **Understand:** right after he leaves, the roar. In the morning: hot bread.
- **Shots:**
  - **S15 `window`**: Daniel at the bedroom window, a 3/4 front from the side of the window (his face lit by the summit flash, the peak in the panes). `B.push('roar', 0.72)`, `bedroomGlow` pulse.
  - **S16 `bread`** (at "at"): a hard cut to the `mmorning` kitchen. Sunrise shafts through the window (`SET.kitchenSunK(1.5)`).
    Dad comes in at the back door with the steaming basket, 3/4. `B.orbit('bread', -14)`. The lens is at chest height, tilted so the
    ceiling is no more than 12 % of the frame.
- **Extras:** (interior). Through the window in S15: the `sleep` town, with lit windows dimming.
- **Closes:** S6.

#### L7 · 26.17-29.42 (3.2 s) · "His eyebrows are always burned off. Mia thinks it's hilarious."
- **Understand:** Dad has no eyebrows (singed, bald), a clue. Mia laughs at it.
- **Shots:**
  - **S17 `brows`**: a 3/4 close-up of Dad (head about 28 %): the bald singed brow patches (dad14_brows overlay), the moustache. Slow push to
    the brows, `DD`, `dof`. Mia laughing out of focus in the foreground.
  - **S18 `laugh`** (at "mia"): a medium two-shot, Mia laughing and pointing up at his brows (the arm below her face line), Dad grinning. Push on "hilarious".
- **Closes:** M14.

#### L8 · 29.59-32.24 (2.6 s) · "His hands are hot like a heater. Mia warms her feet on them."
- **Understand:** Dad's hands are HOT (a clue). Mia's bare feet rest on his palms. The viewer must see the hands AND the feet.
- **Shots:**
  - **S19 `hands`**: a medium close on Dad's two upturned palms at chest height (his face at the top of the frame). Orange glow under
    the skin (`glowHands 0.55`, bloom capped so no blob), steam curls.
  - **S20 `feet`** (at "mia"): a side medium. Mia on the chair, legs out, her socks off, her soles on his palms (the v1 A1FIX rig: the hand ends touch the soles).
    Both faces read. A gentle `B.orbit('feet', 10)`.
- **Closes:** C4.

#### L9 · 32.41-34.46 (2.0 s) · "But Dad's never tucked me in. Not once."
- **Understand:** Daniel is hurt. Dad tucks Mia in, never him.
- **Shots:** **S21 `alone`**: over Daniel's pillow, his sad face 3/4 (head about 20 %, glasses on, not head-down). His door ajar with a hall light.
  On "not": Dad's shadow crosses the light strip in the door gap and does not stop (a shadow card, or Dad walking past in the hall). Push 0.35.
- **Closes:** S6 (no ceiling in the frame).

#### L10 · 35.03-37.18 (2.2 s) · "And the sign on his bakery says, oven broken."
- **Understand:** the bakery's oven is BROKEN, yet there is bread. This is a mystery.
- **Set / look:** `mday`. The bakery, the OVEN BROKEN board on the door (t14 sign), MAP.OvenSign (11.06, 1.95, 14.62).
- **Shots:** **S22 `sign`**: Daniel 3/4 at the left of the frame, pointing at the sign. `B.push('oven', 0.7)` on a NEAR L (the sign) until the board fills about a third of the frame.
- **Extras:** `day` mode. The irony: t5/t6 + v5/v6/v32 walk off from the stall with steaming loaves, right under the sign. Passers-by in the street.
- **Closes:** C33.

#### L11 · 37.35-38.79 (1.4 s) · "So where does the hot bread come from?"
- **Understand:** Daniel asks the question and LOOKS at the mountain. The answer is up there.
- **Shots:** **S23 `where`**: a 3/4 front medium. Daniel turns from the stall with a puzzled face, palms up (the 'confused' act). On "bread": he
  turns to look up the street, and `B.orbit` 40 degrees round behind his shoulder (OTS), the volcano over the roofs. Push on "from".
- **Extras:** `day` mode. A villager holding a loaf walks through the frame.
- **Closes:** C34, C35.

#### L12 · 39.27-42.31 (3.0 s) · "Also, lately, when I sneeze, a little smoke comes out."
- **Understand:** Daniel's own clue: smoke comes from his NOSE.
- **Shots:** **S24 `sneeze`**: a 3/4 front close-up (head about 25 %) in the bedroom at night. Not in profile, so the glasses stay seated. A head snap on
  "sneeze" (`SET.sneeze`), then `DR.sneeze` with the puff emitted **at the nose socket** (check that the emitter is not at the forehead, and that
  there is no red dot). The puff rolls up into the frame. On "smoke": he looks at his hand, puzzled. `B.crane('smoke', 6)`.
- **Closes:** C18.

#### L13 · 42.89-45.44 (2.6 s) · "One night, right after Dad left, Mia's bed was empty."
- **Understand:** Mia is GONE. Her bed is empty, the duvet thrown back, the window open.
- **Shots:**
  - **S25 `situp`**: Daniel sits up in bed, 3/4 front, **legs under the duvet** (new `SET.sitUpIn(id, bed, k)`: the lieIn14 pose with the torso raised; the duvet stays over the legs).
  - **S26 `empty`** (at "mia's"): a reverse at mattress height + 0.6 (not floor level). Mia's bed (pink duvet thrown back, MIA bunting, no teddy), the curtain moving at the open window. Push on "empty".
- **Closes:** C5, C6, S6.

#### L14 · 45.61-49.23 (3.6 s) · "Her tiny footprints went past the turn back sign. She wanted to see where Dad bakes."
- **Understand:** Mia went UP the forbidden path, to find Dad.
- **Set / look:** `mnight`, MAP.TurnBack (8.6, 0, -60.5), the props14 shoe-print decals (Footprints2 copy), Path14.
- **Shots:**
  - **S27 `prints`**: low along a line of small shoe prints. The nearest print is 1.2 u or more from the lens (no huge foreground oval). A
    dropped hair clip, the TURN BACK sign in the top third. `B.crane('turn', 9)`.
  - **S28 `mia`** (at "she"): up the path, a medium from her downhill side. Mia climbs with her teddy under her arm (`SET.holdProp`), her
    head facing the way she walks, lit by the summit glow, the lit town far below in the frame. Push on "bakes".
- **Extras:** none (night; the town is asleep). The town lights below.
- **Closes:** S2, C7, S1, R3.

### ACT 2 (act2.js, L15-L28)

#### L15 · 49.40-51.18 (1.8 s) · "So I grabbed a flashlight, and I climbed."
- **Understand:** Daniel goes after her with a REAL flashlight.
- **Shots:**
  - **S29 `grab`**: at our front door (MAP.HomeDoor), under the porch lantern. Daniel takes the t14_prop_flashlight off a hook by the door (3/4 front medium), and it clicks on at "flashlight" (beam cone + SpotLight, aimed down 0.3).
  - **S30 `climb`** (at "and"): past the TURN BACK sign. The lens ahead on the path, looking down at him, the beam sweeping the ledges. `B.orbit('climbed', -50)`.
- **Extras:** `sleep` mode behind S29 (lit windows, the two lantern watchmen v16 and v2 far up the street).
- **Closes:** M13.

#### L16 · 51.56-53.51 (2.0 s) · "The rocks got hotter. The sky turned red."
- **Understand:** danger rising: glowing cracks, steam, and the sky turns red and STAYS red.
- **Shots:**
  - **S31 `hot`**: low beside his sneakers. The hot path cracks (the zoneP shader), the steam vents, the hot_a/b rocks. Daniel wipes his brow (face 3/4, head about 12 %).
  - **S32 `sky`** (at "the"#1 = 52.62): `B.pullOut('sky', 3.0, 16)`. Daniel on the switchback, RED2 fading up from "sky" to "red", then the
    `volcano` sky (red underside) for every shot up to L22. The town lights below.
- **Extras:** none (the mountain).
- **Closes:** S4, S3, M3.

#### L17 · 53.99-59.00 (5.0 s) · "At the top was a giant hole full of glowing lava. And a huge red dragon gulping it down."
- **Understand:** the crater is huge and real. Out of it rises a HUGE red dragon, and we SEE him drink lava: the mouth open, lava going in, the throat glowing.
- **Set / look:** `mcrater` with the red sky. The crater14 terraced bowl with glowing seams, the rim crags, the pool (LAVA_Y 131), round moon.
- **Shots:**
  - **S33 `rim`**: over Daniel's shoulder (he crouches on the crest RIM, the cool moon rim light on his hair). The bowl and the pool,
    `riser 0.5`, `B.push('lava', 0.92)`. On the far side of the pool, steam and a dark shape (Dad with his head down in the lava, `sil 0.6`).
  - **S34 `rise`** (at "and"): low over the lava, 3/4 from in front of him. Dad lifts out of the steam into the lava light (`sil 0.6 -> 0` over "huge" .. "red"),
    the cool `uRim` separating the crimson from the orange. Daniel tiny on the crest in the top corner, for scale.
  - **S35 `gulp`** (at "gulping", 58.09): a side 3/4 at jaw height. Dad's head dips to the surface, the jaw opens (`mouth 0.6`), and the lava stream
    goes INTO the mouth. ONE gulp: the bolus runs down the throat and the belly glows. The pool surface in the lower third. Push 0.9 on "down".
- **Dragon:** `flour: 1` (the chest stays shadowed by the dip), `singe 0.85`. S35: `gulp: clamp((T0 - W(17,'gulping') + 0.12) / 0.38)`, `dip` 0.35 -> 0.9, `mouthGlow 0.6`.
- **Extras:** none.
- **Closes:** M4, M5, M2, S3, S5.

#### L18 · 59.17-61.86 (2.7 s) · "Mia was standing on the edge. The rock cracked. She slipped."
- **Understand:** Mia (her FACE) on the very edge, the rock really splits, and she falls.
- **Shots:**
  - **S36 `edge`**: lens over the lava IN FRONT of her, at chest height, within 30 degrees of her face axis (her face, not her side or
    back). `SET.edgePeek` (bend 0.3, hands on her knees, the teddy hugged, head tipped up `o.look`). A cool key keeps her hair brown. Push on "edge".
  - **S37 `crack`** (at "the"#1 = 60.49): a low insert on the t14_mtn_ledge pieces: the crack runs (`SET.edgeCrack`), debris drops, and
    `ledge_b` tilts on "cracked". Her sneakers in the top of the frame.
  - **S38 `slip`** (at "she"): low from the lava side, looking up. The teeter (`SET.slipOff` 0 -> 0.3), arms windmilling, then
    `SET.slipping`: she falls backward toward the lens, the teddy flying, the lava below in the frame. Her face reads.
- **Guard:** from here to the fist, her lowest point is 1.5 u or more above the lava (clear14 test).
- **Closes:** C8, C9.

#### L19 · 62.14-64.22 (2.1 s) · "The dragon spun around and caught her in one claw."
- **Understand:** a real SPIN, and a clean, close catch in the fist. She NEVER touches the lava.
- **Shots:**
  - **S39 `spin`**: a wide from the crater wall. Dad's whole body yaws 0 -> pi between "spun" and "around" + 0.3, the tail sweeping and the wings flaring
    (`DR.catchOpts(k)` plus a root yaw). Mia is in the air in the top third, falling.
  - **S40 `catch`** (at "and"): a medium on the claw, 3/4 from the palm side, Mia big (head 5 % or more). The fist closes round her at k 0.9, one frame
    before contact (`holdMia`'s contact check, verified on a 0.1 s strip). `B.push('caught', 0.65)`. The teddy lands in his other palm.
- **Closes:** C10, C11.

#### L20 · 64.39-65.09 (0.7 s) · "Got you, Peanut."
- **Understand:** the dragon calls her "Peanut", Dad's word. Tender, face to face.
- **Shots:** **S41 `peanut`**: a close two-shot. Dad's eye and snout 3/4 on the left (the whole head in frame), Mia in the fist on the right, looking at
  each other. CRASH 3 on "peanut" (k 0.75, so the head stays in frame). Soft jaw (0.15) on "peanut".
- **Closes:** C12.

#### L21 · 65.76-69.32 (3.6 s) · "The dragon had no eyebrows and flour on its chest. It was Dad."
- **Understand:** the reveal: NO eyebrows, FLOUR on the chest. It is Dad (yellow shirt, moustache, the floury apron), not a Daniel clone.
- **Shots:**
  - **S42 `brows`**: Daniel's POV from the crest. A 3/4 close-up of Dad's head (about 30 %): the bald singed brow shelf (`singe 0.85`). Push on "eyebrows".
  - **S43 `flour`** (at "and"): a close-up of the flour patch on his chest (`d.chestPt()`), lit by a warm key so the white reads against the dark crimson.
    **The lens is outside his body:** P = chestPt + chest normal x (chest half-depth + 2.5 u), checked against `DR.boxesOf(RD)`. v1's 5.2 u
    was inside the new, bigger belly. From "chest": a slow tilt up toward the face.
  - **S44 `memory`** (at "it"): a flash insert, the bedroom at 11:59 in a warm grade. Human Dad's floury apron in the L5 kiss pose (the same framing as the flour patch),
    tilting up to his face. CRASH 4 on "dad".
  - **S45 `dan`** (at [21, 'dad', 0.24]): Daniel on the crest, his face 3/4 under the cool moon key, shock -> cry_smile.
- **Closes:** M6, M7, C13.

#### L22 · 69.89-73.50 (3.6 s) · "But behind him, the lava bubbled up. For one second, he'd stopped gulping."
- **Understand:** because Dad stopped drinking to save Mia, the pool rises. His face shows he knows.
- **Shots:**
  - **S46 `bubble`**: 3/4 front, a little high. Dad looks down tenderly at Mia in his fist (not at the lens). Behind him the pool rises
    (`SET.eruptPool`), crust plates split and the glow climbs his back. `B.crane('bubbled', 8)`.
  - **S47 `turn`** (at "for"): a 3/4 close-up. His eyes go wide (lids 1), and the head turns back to the pool on "stopped". Push 0.75.
- **Dragon:** no gulps on this line.
- **Closes:** C14.

#### L23 · 73.67-75.66 (2.0 s) · "The mountain was a volcano, and it blew."
- **Understand:** seen from the town, the mountain EXPLODES.
- **Shots:** **S48 `blew`**: a hard cut down to the town street, lens (1.5, 6, -8) toward the summit, panic villagers in the
  foreground looking up and pointing. The glow and smoke build on "volcano" (`B.tilt` up 6 degrees, which is safe on a far L). On "blew":
  the V9 eruption (erupt14: modelled billows lit from below, the lava fountain, a shockwave ring through the cloud bands, ash fall),
  CRASH 5 (k 0.8) and **THE ONE SHAKE**. `thump 1.4`, `riser 0.45`.
- **Extras:** `panic` (the default from i = 23). The pointers v6/v8/v10 are kept in frame.
- **Closes:** M16, M17, M3, R2.

#### L24 · 76.04-78.77 (2.7 s) · "Just like 50 years ago, when that kid made the dragon look away."
- **Understand:** the same thing happened before: the kid distracted the dragon from drinking.
- **Shots:** `mflash24` sepia. The cut in is hard (no double exposure), and so is the cut out.
  - **S49 `kid`**: the kid (t6) on the rim, 3/4 front, holding up a lantern and calling out. Scared, NOT waving.
  - **S50 `look`** (at "dragon"): over the kid's shoulder. The dragon (`sil 0.35`) turns his head from the pool to the kid on "look away", and the pool rises behind him.
- **Continuity:** t6's hair is one colour in both shots (one grade, and the warm key colour fixed).
- **Closes:** C15, S10.

#### L25 · 78.94-81.83 (2.9 s) · "Lava rolled down, straight at our house, where Mom was sleeping."
- **Understand:** a real, lobed lava flow comes down and into OUR street. Mom is asleep under her duvet and doesn't know.
- **Shots:**
  - **S51 `flow`**: high over the lower slope. The V3 front (lobes, toes, crust plates, banks on) meanders down the gully, not a ruled strip. Push on "rolled".
  - **S52 `street`** (at "straight"): low in our street at z 24, looking north. The front enters the street's end, steam off the paving,
    villagers running past the lens. Our porch rail in the right foreground. Push on "house".
  - **S53 `mom`** (at "where"): Mom asleep **under** her duvet (fix `momLift`: the duvet over her, her face on the pillow). 3/4 from the pillow side, not top-down.
    The window behind her goes orange (`momGlow` capped at 0.7, a cool fill, so the room is not salmon).
- **Extras:** `panic`.
- **Closes:** M10, S7, R2.

#### L26 · 82.00-85.22 (3.2 s) · "Dad gulped and gulped. But it was too much lava for one dragon."
- **Understand:** Dad lands in the street and drinks the front (two clear gulps), but the lava pours round both sides of him.
- **Shots:**
  - **S54 `gulps`**: a low side 3/4 of Dad at DADST (0, 0, 4), facing the front. At the line start he sets Mia on the bakery roof
    (new MAP.MiaRoof, about (8.5, 5.6, 12)). She is visible at the frame edge, hugging the teddy. He dips, and there are exactly two gulps, on
    `W(26,'gulped',0)` and `W(26,'gulped',1)`, each with the stream into the jaw. `B.push('gulped#1', 0.85)`.
  - **S55 `toomuch`** (at "but"): high and wide from behind our house. The front splits round both sides of him and runs on toward the house.
    Villagers flee. `B.crane('dragon', 8)`.
- **Extras:** `panic`. `townClear` around DADST, r 7.
- **Closes:** C16, R2.

#### L27 · 85.60-89.64 (4.0 s) · "I was so scared, I sneezed. And this time, it wasn't smoke. It was fire."
- **Understand:** Daniel is TERRIFIED (we see it on his face). His sneeze is FIRE, out of his nose and mouth.
- **Shots:**
  - **S56 `scared`**: a 3/4 front close-up (head about 22 %): frightened eyes, the lava light rising on his face, arms pulled in.
    Villagers running behind him, soft (`dof`). On "sneezed": the head snap, and the smoke puff at the nose socket (not the top of his head).
  - **S57 `fire`** (at "and"): a 3/4 medium from the +X side, clear of Dad. On "fire": a cone of fire from his nose and mouth
    (`DR.sneeze` fire, scale 2.3, about 3 u) lights his face and the paving. A lantern post catches fire (new flame fx on `SET.lantern`). CRASH 6.
- **Extras:** `panic`. `townClear` [DANST, 2.5].
- **Closes:** C17, C19.

#### L28 · 89.81-91.80 (2.0 s) · "My hands glowed, and I grew wings."
- **Understand:** the transformation starts: glowing hands become claws, and real wings push out of his back.
- **Shots:**
  - **S58 `hands`**: a chest-up medium. His raised hands in the middle of the frame, his face at the top. The orange veins and the flames turn the fingers into blue claws (`DR.transform` k 0.16 -> 0.42).
  - **S59 `wings`** (at "and"): a hard cut (no dissolve), 3/4 from behind. The wing bones tear out of the hoodie back (k 0.42 -> 0.72), fire at the roots. No flat planes.
- **Extras:** `panic`, kept clear of him.
- **Closes:** C20.

### ACT 3 (act3.js, L29-L42)

#### L29 · 91.97-95.79 (3.8 s) · "I was a dragon, small, blue, with rings around my eyes like glasses."
- **Understand:** Daniel IS a dragon: small next to Dad, blue, with his glasses as rings round his eyes. The face must be big and sharp.
- **Shots:**
  - **S60 `reveal`**: a medium. The fire column rises round him, the swap happens inside it, and the fire sinks off him head first (k 0.55 -> 1 by
    "dragon" + 0.25). CRASH 7 on "dragon". Lens from the north, with our house and the `watch` neighbours behind him.
  - **S61 `small`** (at "small"): full body, 3/4 front. Daniel-dragon (about 3.6 u, on four legs) beside Dad's huge foreleg and claw for scale.
    Dad's head is out of the top of the frame on purpose. On "blue": a small orbit.
  - **S62 `rings`** (at "with"): a 3/4 front close-up, his head about 40 % of the frame, the eye rings sharp (`dof`). He blinks on "eyes" and
    looks down at his claws on "glasses" (head pitch stays above -0.15). **No lamp post in the view:** v1's lens (DANST + (2.1, 4.1, -9.3)) looks
    through the post at (4.75, 7.2), and the lamp at about 7.6 s of the old shot popped across the glasses. Put the lens on the west side of the
    street, about (1.2, 3.1, 10.6) toward his head, and check it with the clear14 lamp test.
- **Dragon:** Daniel `brows: 1`, `singe 0`. Dad wings folded to 0.2 (clear of the lens).
- **Extras:** `watch` (neighbours on their porches at z 22-27, gasping).
- **Closes:** M8, S8, C21.

#### L30 · 96.27-98.09 (1.8 s) · "Dad roared, swallow with me, son."
- **Understand:** Dad, as a dragon, calls him "son". They will do it together.
- **Shots:** **S63 `roar`**: a low two-shot from the side, both heads fully in frame. Dad 3/4 profile, his roar with breath vapour (wisps at
  `d.mouth()`) and the head thrown toward the lava. Daniel-dragon looks up at him, wide-eyed, not cut by the frame edge. A dust puff where Dad's forefoot
  lands (no shake). `B.push('swallow', 0.75)`.
- **Extras:** `watch`.
- **Closes:** C22.

#### L31 · 98.26-101.42 (3.2 s) · "So I dove at the lava and swallowed. Gulp, gulp, gulp."
- **Understand:** a real dive, then three clear gulps, each one shrinking the front.
- **Shots:**
  - **S64 `dive`**: `DR.flyAlong` on a curve from the roof height DIVE0 (9.5, 10.5, 12.5) down into the front at DG31. A side tracking lens, wings tucked.
    `B.whipTo('lava')` follows him in.
  - **S65 `gulps`** (at "gulp", 100.36): 3/4 front and low on Daniel-dragon in the front, his snout dipped. Exactly three gulps, on `W(31,'gulp',0..2)`:
    jaw open, a gob of lava into the jaw, the bolus, the belly glow 0.3 -> 0.6 -> 0.9. The front lobe shrinks per gulp (new
    `SET.frontShrink(k)` on erupt's front: 1 -> 0.85 -> 0.7 -> 0.55). Dad is out of frame, or his gulps fall on the SAME three words.
- **Dragon:** "swallowed" (99.50) is the landing and the first dip, with no bolus.
- **Extras:** `watch`.
- **Closes:** C23.

#### L32 · 101.59-104.05 (2.5 s) · "It tasted like the spiciest soup in the world."
- **Understand:** a comic beat: he is burning hot inside.
- **Shots:** **S66 `spicy`**: a 3/4 front close-up (head 30-35 %): eyes squeezed, blush, tongue out, tears, steam from the ears (`spicy 1`), a claw fanning
  his mouth. `B.push('spiciest', 0.85)`, ending on the readable face. The lens stays 1.2 head lengths or more from it (no "wall of blue").
- **Dragon:** `brows: 0` from here on (singed).
- **Closes:** C24.

#### L33 · 104.22-106.61 (2.4 s) · "The lava stopped, one step from our front door."
- **Understand:** it STOPPED, and only one step from our door.
- **Shots:**
  - **S67 `stop`**: medium-high. The front stops (front_stop: crust plates, levee, drips), steam rises, the two dragons pant behind it, Mia on the roof.
  - **S68 `step`** (at "one"): ground level from the porch step. The doormat in the foreground, and the stopped nose one step away, cooling orange -> black
    (`SET.lavaCool`) with steam and the FrontDoorGlow on the step. On "door": a tilt up to the dragons beyond (3/4).
- **Extras:** `watch`. After T_STOP the neighbours cheer. Two neighbours help Mia down the roof ladder.
- **Closes:** M9, R2.

#### L34 · 107.18-110.71 (3.5 s) · "The roar we all fear is Dad, gulping the lava so it never spills."
- **Understand:** the meaning of the roar: every night Dad drinks the lava so it NEVER SPILLS. **No flowing lava is on screen on this line.**
- **Shots:**
  - **S69 `fear`**: low behind the villagers' shoulders (the `watch` crowd, a wall of faces 3/4 to the lens). They look up at Dad, who roars softly at
    the sky (3/4). The street flow is cooled black (`lavaCool 1`; the erupt river and front glow are OFF).
  - **S70 `rim`** (at "gulping"): a backlit wide. Dad on the volcano rim, every night, lit from the crater, the town asleep below with lit windows in the
    foreground. One gulp on "gulping" (109.08), the glow pulsing down his throat. The lava stays in the crater. `DL`, a slow `tilt` only.
- **Extras:** forced `watch` in S69. `sleep` in S70.
- **Closes:** C25, M3.

#### L35 · 111.09-114.81 (3.7 s) · "Dad never tucked me in, because every night, he was tucking in the whole town."
- **Understand:** the heart of the story: Dad's night shift protects (tucks in) everyone.
- **Shots:**
  - **S71 `windows`**: a slow lateral dolly past lit windows. Behind them, villagers asleep in beds (new `SET.sleepWindow(k)`: 3 extras in
    `sleepIn` poses behind the window planes of the street houses). The far roar on the soundtrack.
  - **S72 `blanket`** (at "because"): a high forced-perspective wide from the south over our roof. Dad at TK (0, 0, 6), 3/4, his wings spread over the lit roofs
    and his tail curled round the houses, the head bowed. `B.pullOut('tucking', 1.6, 5)` shows the whole street under his wings.
- **Extras:** forced `sleep` (the windows half dimmed). Mia asleep on the bakery roof, against his wing.
- **Closes:** C26, R2.

#### L36 · 115.48-118.69 (3.2 s) · "At sunrise, two dragons flew home. Mia rode on my back."
- **Understand:** dawn, the two dragons flying home, and Mia clearly riding Daniel.
- **Shots:**
  - **S73 `fly`**: a HARD cut to `mdawn` (no crossfade). An air-to-air wide of both dragons over the town, the volcano steaming quietly
    behind, the villagers below waving up. The lens tracks at their speed (`move` 7.5 u).
  - **S74 `ride`** (at "mia"): an air-to-air medium, the lens above and a little ahead of Mia on the side away from his raised head. Daniel-dragon 3/4,
    his head turned a little off the line between the lens and Mia. Mia astride his shoulders (`DR.rideMia`, the seat checked for clipping, nothing buried), her hands
    on his neck, laughing, her face to the lens. The rings read. Dad's wing tip in the corner, his head NOT cut.
- **Extras:** `dawn` (the default for mdawn).
- **Closes:** S9, C27, C28.

#### L37 · 119.08-123.19 (4.1 s) · "Mom was on the porch. She just laughed. There go your eyebrows! She always knew."
- **Understand:** Mom was waiting, laughs (no surprise) and teases Daniel about his eyebrows. She knew all along. Mom, Mia, Dad and Daniel are all visible.
- **Shots:**
  - **S75 `porch`**: Mom on the porch (MP) in the dawn light, a 3/4 front medium. Mia (human, by her side) runs into her arms.
  - **S76 `laugh`** (at "she"): Mom's laugh, an upper-body pose only (head back, hand to mouth, feet planted: a new `SET.laughing(.., { legs: false })`). No crouch, no arm through her face. Push on "laughed".
  - **S77 `brows`** (at "there"): a close-up of Daniel (human), his singed, bald brows, a sheepish grin, Dad's floury hand on his shoulder. Push on "eyebrows".
  - **S78 `knew`** (at "she"#1): a three-shot from the street side. Mom (a knowing smile, 3/4), Dad (3/4, smile -> proud, face fully visible), Mia between them.
    Neighbours on their porches waving. `B.orbit('knew', 10)`.
- **Extras:** `dawn` (v3/v6 waving, v28/v29 cheering).
- **Closes:** C29, C30.

#### L38 · 123.76-126.91 (3.2 s) · "At 6 a.m., Dad tucked me in. For the first time ever."
- **Understand:** the payoff: Dad finally tucks Daniel in, properly under the duvet. Both faces.
- **Shots:**
  - **S79 `clock6`**: the clock at 6:00 in the foreground of the very first frame, Daniel's bed beyond (no empty corner). Rack the focus onto the bed.
  - **S80 `tuck`** (at "dad"): Daniel UNDER the duvet (fix `tuckIn14`, so no leg blocks stick up). Dad on the far side of the bed, facing the lens 3/4, pulls the duvet up
    to Daniel's chin and kisses his forehead on "first". The apron flour is in frame. Lens from the window side. Push on "first".
- **Closes:** S12, C31.

#### L39 · 127.49-128.63 (1.1 s) · "Now I work the night shift, too."
- **Understand:** Daniel now drinks the lava with Dad, every night.
- **Shots:** **S81 `shift`**: both dragons on the crater rim at night, side by side, lit from below. They dip and drink. Dad's gulp is on "night" and Daniel's smaller one on "too"
  (3/4 front, so the rings catch the light). The town lights far below. `B.push('night', 0.8)`.
- **Extras:** none (the summit).
- **Closes:** C32, M2.

#### L40 · 129.01-130.37 (1.4 s) · "We bake the bread on the hot rocks."
- **Understand:** THE ANSWER to "where does the bread come from": they bake it on the volcano's hot rocks.
- **Shots:** **S82 `rocks`**: low over MAP.HotRocks. Scored loaves (`warmCrust`: golden, not orange eggs) on dark stones over glowing coals, steam. Daniel-dragon's
  claw turns a loaf with the wooden peel (`claw { at }` + the peel parented to the palm socket). Dad's head is in frame behind him (3/4, not headless legs), and dawn rises behind. `B.crane('rocks', 4)`.
- **Extras:** none (the mountain). The town is below.
- **Closes:** M11.

#### L41 · 130.54-132.36 (1.8 s) · "And every morning, Mia gets warm bread."
- **Shots:** **S83 `warm`**: the sunrise kitchen with window shafts. Mia bites a golden, steaming loaf, delighted (a medium close, the ceiling under 12 % of the frame). Push on "warm".
- **Closes:** S6.

#### L42 · 132.74-133.52 (+1.1 s tail) · "Mine's a little burnt."
- **Understand:** the gag: Daniel's loaf is BLACK and smoking. He shrugs and grins.
- **Shots:** **S84 `burnt`**: Daniel (human, singed brows, glasses) holds the charcoal loaf up beside his face (`SET.holdBread` burnt, IN the fist). The bright kitchen window
  is BEHIND the loaf, so the dark smoke reads (raise the burnt wisp for this shot: opacity x1.8, scale x1.5). CRASH 8 on "burnt" with L between his face and the loaf, so both
  stay in frame to the last frame of the tail. A shrug on "burnt".
- **Closes:** M12.

---

## 3. Coverage: every AUDIT_14 row -> line -> planned fix

IDs: R = root cause, M = MODEL table, S = SET / LIGHTING, C = STAGING / CAMERA / CLIPPING / ANIMATION, each in the order of the audit's table.
There are 67 rows (R1-R3, M1-M17, S1-S12, C1-C35). The audit's "65" counts the three root-cause bullets as one finding.

| id | audit row (short) | line(s) | planned fix |
|---|---|---|---|
| R1 | no new modelled assets | L3, L14-L17, L23, L25, L33, L40, L42 (all) | the m14 GLBs (mtn kit, crater, ledge, lava front, swing, burned, props, town) + the detailed B dragons are used in every hero shot; no primitive hero objects |
| R2 | empty town, no extras visible | L0, L2-L4, L10-L11, L15, L23, L25-L37 | town14v modes per line (sec. 1.3), the overrides, the new spots, TOWN t1-t6 in hero crowds |
| R3 | flat ground planes, dice rocks, sphere clouds | L0, L2, L3, L14, L16 | Path14 with frayed edges, terraces, the photo grass slope, the ScorchedGround fray, seated boulders, sky14 painted cloud banks |
| M1 | flour visible at L1 / dragon just stands | L1 | silhouette `sil 0.8`, `flour 0`, wing unfolds on "lives"; first flour close-up at L21 |
| M2 | crater rim dice boulders | L1, L17, L39 | crater14 rim crags + terraced bowl in every rim frame |
| M3 | volcano is one smooth cone | L0, L14, L16, L23, L34 | mountain14 terraces, strata, green lower third, path posts |
| M4 | "gulping": mouth shut, neck-brace ring, nostril balls, salmon | L17 | S35: side 3/4 jaw-height gulp lens, jaw open, lava stream into the mouth, ONE bolus; B dragon dark crimson |
| M5 | capsule-built Dad-dragon | L17-L40 | the detailed B dragon (dragonsB); verify first appearance at L17 S34 |
| M6 | brow pads vs "no eyebrows" | L21 | S42: 3/4 CU of the bald brow shelf, `singe 0.85` |
| M7 | "It was Dad" shows a Daniel clone | L21 | S44: human av2_dad (moustache, yellow shirt, floury apron) flash insert |
| M8 | Daniel-dragon glasses: floating torus | L29 (and L31-L40) | B model eye rings; S62 3/4 CU, rings 40 % of frame, no lamp post |
| M9 | "one step from the door": dome decal, no crust / steam / glow | L33 | front_stop GLB, `frontDress` steam + FrontDoorGlow, S68 doormat ground lens |
| M10 | "lava rolled down": ruled strip | L25 | S51 lobed V3 front with banks, meandering gully route |
| M11 | bread = orange eggs; Dad headless legs | L40 | `warmCrust` scored loaves, peel in Daniel's claw, Dad's head 3/4 in frame |
| M12 | burnt loaf: same brown, through hand, no smoke, out of frame | L42 | charcoal `breadMats[1]`, holdBread in the fist, boosted smoke against the window, crash keeps the loaf |
| M13 | no flashlight model | L15 | t14_prop_flashlight off a hook, click-on beam on "flashlight" |
| M14 | burn = blush; floating apron | L4, L7 | dad14_brows overlay (bald singed patches), the fitted apron; S17 3/4 CU |
| M15 | melted swing = tubes; one cabin | L3 | t14_prop_swing CU + burned houses a/b/c dolly + plaque |
| M16 | "it blew": pink cone + pillar, no blast | L23 | erupt14 billows, fountain, shockwave, crash 5, THE ONE SHAKE |
| M17 | "was a volcano": no plume | L23 | plume builds on "volcano" with the tilt-up |
| S1 | path = mauve ribbon / slab edge, sage plane | L0, L2, L14, L15 | Path14 vertex-colour fray, tapered top, lens never across a slab edge |
| S2 | footprints: black decal ovals, one huge | L14 | the shoe-print decal (Footprints2), nearest print at 1.2 u or more, hair clip |
| S3 | stretched moon; sky goes back to blue | L16, L17 | round sky14 moon; the `volcano` sky on L16-L22 (RED2 then the red underside) |
| S4 | "rocks hotter": no glow; Daniel tiny | L16 | S31 low CU on the zoneP glowing cracks + vents, Daniel at 12 % head |
| S5 | red dragon on orange lava: silhouette dissolves | L17-L22 | dark crimson B body + cool `uRim`, moon key; S34 rise against the steam |
| S6 | interiors: blank ceiling 25-35 %, no sunrise light | L5-L9, L12-L13, L41 | ceiling at most 12 % of frame (lens height / tilt), home14 beams and boards, `kitchenSunK` shafts |
| S7 | Mom: top-down doll on the bed, salmon room | L25 | S53 under the duvet, 3/4 pillow side, `momGlow` capped + cool fill |
| S8 | "rings like glasses" on a static wide | L29 | S62 3/4 CU, head 40 %, dof |
| S9 | sunrise flight: tiny dragons, no Mia | L36 | S73 tracking wide + S74 ride medium with Mia's face |
| S10 | sphere-sprite clouds | L1, L2, L24, L35 | sky14 painted banks in every sky frame (check stills 5.9 / 8.5 / 77.5 / 112.5) |
| S11 | clock insert: lamp poking in, 12:00 vs 11:59 | L5 | S12 lens +0.25 high, hands checked at 11:59 |
| S12 | L38: 1 s empty bedroom corner | L38 | S79 clock in the foreground with the bed in the same frame |
| C1 | L0 push-in through Daniel's head | L0 | S01 stops at 1.8 u from the face; clear14 head-box test |
| C2 | L0 framed low, captions on the glasses | L0 | eyes at 38 % from the top in S01 (global framing rule) |
| C3 | L5 kiss: back of Dad's hair, clipping | L5 | S13 3/4 side at pillow height, Dad on the far side, both faces |
| C4 | L8 arm covers legs; bloom hides the gag | L8 | S19 palms insert (bloom capped) + S20 side medium feet on palms |
| C5 | L13 legs a slab on the blanket | L13 | S25 `SET.sitUpIn`, legs under the duvet |
| C6 | L13 empty bed from the floor | L13 | S26 lens at mattress + 0.6, pink duvet thrown back, curtain |
| C7 | L14 Mia's head 90 deg off, teddy in legs | L14 | S28 head on the walk direction, `SET.holdProp` teddy under the arm |
| C8 | L18 T-pose, ginger hair | L18 | `SET.edgePeek` / `slipOff` / `slipping`; cool key on Mia |
| C9 | L18 crack = yellow strip; T-pose slide | L18 | S37 ledge_a/b split + tilt insert, S38 slipping fall toward the lens |
| C10 | L19 Mia lies on the lava | L19 | the 1.5 u lava guard (clear14), continuous fall into the fist |
| C11 | L19 catch tiny, claws through her | L19 | S40 palm-side medium, fist closes at k 0.9, contact check on a 0.1 s strip |
| C12 | L20 Mia a few pixels; grin at camera; head cropped | L20 | S41 close two-shot, eye to eye, whole head in frame, crash k 0.75 |
| C13 | L21 camera under the chin, flour unreadable | L21 | S43 flour CU from outside the belly (boxesOf check), warm key; tilt up |
| C14 | L22 faint domes; never seen gulping; grins | L22 | S46 the pool rising behind, tender look at Mia; S47 eyes wide; gulping seen at L17 S35 |
| C15 | L24 kid waves; double exposure; hair colour | L24 | hard cuts, the kid calls with a lantern (no wave), one grade |
| C16 | L26 crouch by a lava log; Mia vanished | L26 | S54 two gulps on the "gulped" words + Mia on the bakery roof; S55 front pours round him |
| C17 | L27 calm Daniel; puff from the top of his head | L27 | S56 frightened CU, puff at the nose socket |
| C18 | L12 smoke billboard beside the head; red dot | L12 | S24 nose-socket puff, no dot, 3/4 front CU |
| C19 | L27 fire = an orange blur, not from the mouth | L27 | S57 fire cone from the nose and mouth, lantern post catches |
| C20 | L28 flat wing planes, bones through sleeves | L28 | `DR.transform` 0.42-0.72 wings tear out of the hoodie, S59 from behind |
| C21 | L29 white flash ring, no morph | L29 | S60 fire column swap (no white ring), revealed head first |
| C22 | L30 no breath; Daniel cropped by the edge | L30 | S63 breath vapour + head throw, both heads in frame |
| C23 | L31 rigid hover; nothing swallowed | L31 | S64 flyAlong dive arc; S65 three gulps on the words, front shrinks per gulp |
| C24 | L32 static tongue; push ends on a blue wall | L32 | S66 spicy 1 (tears, blush, steam, fanning claw), lens at 1.2 head lengths or more |
| C25 | L34 lava river down Main Street under "never spills" | L34 | S69 cooled black flow, river off; S70 Dad on the rim, lava in the crater |
| C26 | L35 4 s idle in an empty street | L35 | S71 sleeping villagers in windows + S72 wings over the town |
| C27 | L36 ghosted crossfade | L36 | hard cut into mdawn (no dissolves anywhere) |
| C28 | L36 Mia buried in the neck; glasses flipped; Dad's head cropped | L36 | `DR.rideMia` seat (clip-checked), B rings, Dad's head kept or out entirely |
| C29 | L37 laugh = knee-raise crouch, clipping | L37 | S76 upper-body laugh, legs planted |
| C30 | L37 porch wide: Mom stiff, Dad turned away, Mia missing | L37 | S78 three-shot with Mia, Dad 3/4 face |
| C31 | L38 Daniel on top of the blanket; Dad's face cut | L38 | S80 `tuckIn14` under the duvet, Dad on the far side 3/4 |
| C32 | L39 A-poses on the dice rim | L39 | S81 dip and drink on the words, lit 3/4, crater14 rim |
| C33 | L4/L10: Dad at the house door; stock wave; no sign push-in | L4, L10 | S11 Dad at the bakery; S10 thumb-to-chest; S22 push to the OVEN BROKEN board |
| C34 | L11 stiff walk, no question gesture | L11 | S23 'confused' palms-up, turn + OTS to the mountain |
| C35 | pants colour continuity | all Daniel lines (checked at L4, L11, L27, L42) | black legs material forced in cast14; checked on every still |

### Known leftovers from the redo (from the task) -> where they close
| leftover | line / shot | fix |
|---|---|---|
| Mia seen from side / back | L18 S36, S38 | lens within 30 deg of her face axis, in front over the lava |
| smoke at L42 is faint | L42 S84 | window behind the loaf, wisp x1.8 opacity, x1.5 scale |
| tight framing | all | sec. 1.1 headroom + face-size rules; clear14 |
| L21 camera inside Dad's belly | L21 S43 | chestPt + normal x (half-depth + 2.5), boxesOf assert |
| L29 lamp post pops over the glasses | L29 S62 | west-side lens, clear14 lamp projection test |
| L17 gulp does not show the mouth taking lava | L17 S35 | side 3/4 jaw-height lens with the pool in frame |
| one visible gulp per "gulp" word | L17, L26, L31 (+L34) | per-word gulp drive, no `gulps.rate` there |
| Dad straight-front face looks odd | L20, L21, L22, L30, L35, L37, L38 | 25-70 deg from his head forward axis |
| Dad's flour low contrast in wides | L21 S43 | warm key close-up |
| human Daniel glasses slide in head-down profile | L12, L13, L27, L42 | no profile lens with head pitch below -0.25 |
| new dragon sizes break old framing | L17-L40 | every dragon lens re-derived from d.headPt / chestPt / palm / mouth |
| "never spills" over a spilling river | L34 | river off, lavaCool 1, the rim gulp |
| Mia never lies on lava | L18-L19 | 1.5 u guard |
| Mom visible at L37 | L37 S75-S78 | in all four shots |
| faces readable at L5, L21, L27 | S13, S42/S45, S56 | 15-35 % head size |
| crowds in exterior shots | every exterior line | sec. 1.3 + "Extras" per line |

---

## 4. The 10 hardest lines (do them first, with 0.1 s strips)
1. **L19** the spin and the catch. One continuous fall into a contact-clean fist, plus the lava guard.
2. **L17** the gulp lens: the mouth taking lava, one bolus on "gulping", the dark crimson body reading on the orange.
3. **L21** the reveal: the flour CU from outside the bigger belly, then the human-Dad match insert in about 0.4 s.
4. **L31** the dive arc + three gulps on 100.36 / 100.74 / 101.14 (0.38 s apart) + the front shrinking.
5. **L29** the fire-column swap, the 40 % ring close-up with no lamp post.
6. **L36** the flight: Mia's face visible on Daniel-dragon's back from a tracking air-to-air lens.
7. **L23** the eruption from the town: the plume, fountain, shockwave, crash and the one shake, with a panicking crowd.
8. **L26** the two gulps on the "gulped" words, plus the "too much" flow wide, plus Mia set on the roof.
9. **L34** the meaning shot with no spilling lava: the crowd and the backlit rim gulp.
10. **L18** Mia's face on the ledge, the real ledge split, the slip toward the lens.

Runners-up: L35 (the "tucking in the town" image + sleeping villagers in windows), L27-L28 (the fire sneeze from the mouth, the wings tearing out), L38 (under the duvet).

## 5. New helpers / edits this list needs (announce them in REDO_LOG before editing shared files)
- `web/test/clear14.js`: the lens clearance tests (heads, dragon boxes, lamp posts, the Mia lava guard).
- `SET.sitUpIn(id, bed, k)` (L13); the `tuckIn14` under-duvet fix (L38); the `momLift` duvet fix (L25).
- `SET.burnK(x)` for the L2 houses blackening as the old river passes (optional, with a framing fallback).
- `SET.frontShrink(k)` on erupt14's front (L31). A flame fx on `SET.lantern` (L27).
- MAP.MiaRoof (L26-L35). The town14v new spots (TURN BACK parent + kid, roof ladder neighbours, `SET.sleepWindow(k)` sleepers).
- The `SET.laughing(.., { legs: false })` upper-body laugh (L37). The peel in the dragon claw (`claw { at }` + palm socket child, L40).
- act3's `W()` throws on a missing word (as act1 / act2 do).
