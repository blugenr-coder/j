# #14 "Never Climb the Mountain": STAGING (design r1)

What happens in each line: the action, the R6 poses (`anims/r6.json` clips and engine `pose()` options), the dragon actions
(`d.pose()` options, `web/story/dragons14.js`: `SET.dragons` since review14_2) and the camera idea. Read it with `docs/ASSETS.md` (what is on screen and where
it comes from), `docs/shotlist_12_ref.md` (the #12 camera grammar the user loved), `docs/ENGINE_R8.md` / `LENS_R8.md`. The words
never change. Line times are from `build/timing.json` (the user's voice, total 134.50 s).

The proof stills for this design are in `/tmp/claude-0/s/949951425115/scratchpad/s14/design/r7/`: `proof_a_dragons.jpg`,
`proof_b_mountain.jpg`, `proof_c_lava.jpg`, plus `shot00-14.jpg`. The lenses are in `web/test/design14.js`:
`TEST=design14 STILLS=<dir> SHOTS=0,...,14 FRAC=0.5 node src/render.js stills 540 960`.

---

## 0. World layout (one continuous world: `web/story/m14/world14.js`, built by sets.js `build()`)

Units are scene units: R6 adults are ~2.1-2.7 tall and Mia is 1.72. North is -Z, toward the mountain. The engine ground is
`setGround((x, z) => SET.mtnY(x, z))`. It returns 0 in town and the slope height on the mountain, so `walk()` and `S()` feet land
on the slope.

```
                    N (-Z)
        MAP.Mtn (0, 0, -240): crater rim r 20 at y 138, LAVA POOL r 15 at y 131 (MAP.DragonPool (0, 131, -238))
                 MAP.Rim = SET.onRim(0.55, 21.2)  (the path tops out here, SE lip)
                 MAP.Edge = SET.onRim(-0.5, 20.2) (Mia's ledge, SW lip; it cracks)
        old SW gully (50 years ago, black streak) <-- slope (base r 175) --> south gully (the eruption's river)
                 path switchbacks up the SE face: SET.path.at(u), u 0 at (6, 0, -60) .. u 1 at (12.6, ~, -222.4)
   ------------- mountain foot z ~ -65 --------- MAP.TurnBack (8.6, 0, -60.5) ----------------------------------
   BURNED HALF (x < -5)        | street x -4..4 |   LIVING HALF (x > 5)
   charred houses x -13         | cobbles z -58   |   houses x 13 (lit windows), lanterns x 5.2
   MAP.Swing (-13, 0, -13.5)    | .. z 26         |   MAP.Bakery (8.5, 0, 16) front: t12_shop at (14, 0, 16) + OVEN BROKEN
   scorched ground              | MAP.Square (0, 0, -6), MAP.Street (0, 0, 0), MAP.Stub (0, 0, 6)
                                 MAP.LavaStop (0, 0, 27.4) .. MAP.HomeDoor (0, 0, 28.2) .. MAP.Porch (0, 0, 28.6)
                                 MAP.Home (0, 0, 32): t12_home x1.2 facing NORTH (its door looks up the street at the mountain)
                    S (+Z)
   Interiors (sets part, crib s13 home13): MAP.Bedroom (300, 0, 0), Daniel's + Mia's beds; kitchen (330, 0, 0).
```

- **The lava route** is `SET.lavaRoute`, a CatmullRom curve: the rim notch (0, ~136, -219) -> the south gully -> the foot
  (0, 0, -66) -> down the middle of the street -> MAP.LavaStop. `SET.lavaRiver.set(front)` shows the river up to `front` (0..1 of
  the curve; 1.0 = one step from the door). reset() hides it every frame. The eruption part drives `front` from rig time.
- **The dragons:** `SET.dragons.dad` and `SET.dragons.dan`. They are built once and hidden by reset(). A shot shows one with
  `d.g.visible = true`, sets `d.g.position` (its feet) and `d.g.rotation.y` (0 = facing +Z, toward the town), and calls
  `d.pose({...})`. **Never rescale them**: one size across the film (Dad's head top 12.6, Daniel's 5.3).
- **Dad gulping in the crater:** his feet are at `MAP.DragonPool + (0, -1.5, 0)`, so he stands waist-deep in the lava. Never show
  his feet there.
- **The R6 cast's facing:** `S(id, p, ry)` with ry PI faces +Z (toward the town). `E.face2(from, to)` gives the heading.

## 1. Global camera rules (#12 / #13 grammar, unchanged)

- Lens fov 85. The camera is never still (the r8 drift). Eased snaps take ~2 s. Shots run a median of ~2-2.3 s and cut on
  sentence starts. Short dissolves (0.1-0.2) are allowed only during moves.
- **Crash-ins (8) on the peak words:** `roars` (0), `dragon` (1), `peanut` (20), `Dad` (21), `blew` (23), `fire` (27),
  `dragon` (29) and `burnt` (42). `swallow` (30) gets a push instead of a crash, so they are not back to back.
- **THE ONE SHAKE:** `blew` (23), `shakeAt`. Nothing else shakes. The roar at 0 / 6 is shown with the plume pulse, the glow flaring
  (`SET.craterLight.intensity` up) and sound, never with a shake.
- **Hook (0-5.1 s):** the roaring mountain AND Daniel within the first 2 s. Open on the street lens of proof b/5 (Daniel's back,
  the mountain glowing up the street), crash in on `roars` to the crater halo, and cut back to Daniel's face on "nobody is allowed".
- Captions are one lower-case word each. There is a thump on each cut. The music stays flat, ~10 dB under the voice.
- **Mean luma >= 65 on every frame.** Night shots are lit by the moon, the lanterns, the crater glow and the lava. In the burned
  half the charred houses are dark: frame them with the sky or a lantern from the living side, or add a warm practical. Proof b/14
  measures 57 as built.
- **No hand close-ups.** The dragons' claws are big, so frame the catch (19) mid-wide: claw + Mia + the dragon's chest / head.
- The camera must never be inside geometry. Watch the boulders on the rim (proof c/8 has one in the foreground) and the houses on
  both sides of the street (x ±13; in r1 the profile and path lenses first landed inside houses).

## 2. Per line

Format: **# (time, duration) words** / action / R6 / dragons / camera.

### ACT 1: the town and the clues (0-12)

**0 (0.1-5.1, 5.0) "In this town, every night at midnight, the mountain roars. And nobody is allowed to climb it."**
- Action: midnight. The mountain glows and roars: the plume pulses and the glow flares on `roars`. Daniel stands in the street,
  looking up. Then the TURN BACK sign.
- R6: Daniel `calm`, `lookAt` the peak, then a small flinch (`scared` 0.3) on `roars`.
- Camera: [a] behind Daniel's shoulder, the street + the mountain (proof b/5), slow push. [b] CRASH on `roars` to the crater halo
  and plume (long lens up the slope from the town; P ~(4, 6, -40), L (0, 140, -240)). [c] "nobody is allowed": TURN BACK in the
  foreground with the path snaking up behind it.

**1 (5.4-6.7, 1.3) "Because a dragon lives on top."**
- Action: a dragon silhouette in the glow on the rim (Dad dragon, `roar` 0.6, wings 0.8, as a black silhouette). It is backlit
  and seen far off from the town, so nobody can tell who it is.
- Dragons: dad at `SET.onRim(0, 20)`, ry 0, `roar: 0.7, wing: 0.9`, silhouette (dark material or `SET.silhouette` approach).
- Camera: CRASH on `dragon`: low from the street, long up the mountain, the silhouette against the halo.

**2 (6.9-10.5, 3.6) "Fifty years ago, a kid climbed it. And lava poured down on half the town."**
- Action: flashback (grade: desaturated, warm). A kid (crowd extra) climbs the path at night. Then lava pours down the OLD SW
  gully into the west half (a second river ribbon on the SW route).
- R6: kid `climb` / walk up `SET.path.at(0.3..0.4)`.
- Camera: [a] the kid small on the slope from behind. [b] on "lava poured": wide from the east, the river spilling into the west
  houses.

**3 (10.7-14.2, 3.5) "That half is still black. Burned houses. A melted swing set."**
- Action: today. Daniel walks along the line between the halves. The charred houses, then the melted swing set.
- R6: Daniel `walk` slow, `sad` 0.3, looking west.
- Camera: [a] a lateral track along the street edge, charred houses on the left. [b] "melted swing set": the swing set at medium
  distance (proof b/14 lens, moved so the sky or a lantern lifts the luma). Push.

**4 (14.8-17.3, 2.5) "I'm Daniel. My dad's a baker. He works the night shift."**
- Action: Daniel to camera at the home's porch. Dad comes out the door in his apron with flour on his hands, tying the apron.
- R6: Daniel `face: 'happy'`, small wave. Dad `calm`, `hold` (a bread basket or an apron string).
- Camera: [a] Daniel medium (head 9 %), the porch behind. [b] "my dad's a baker": Dad in the doorway, the mountain glowing up the
  street behind.

**5 (17.6-22.2, 4.6) "Every night at 11:59, he kisses my little sister Mia. "Night, peanut." And he leaves."**
- Action: the bedroom. A clock shows 11:59. Dad bends over Mia's bed, kisses her forehead ("Night, peanut") and leaves. Daniel
  watches from his bed.
- R6: Mia `lie`, face 'happy'. Dad `crouch` hold 0.5 bending over her bed, then `walk` out. Daniel `lie` with his head up
  (`headX` -0.2).
- Camera: [a] the clock, 11:59 (insert, ~1 s). [b] two-shot of Dad and Mia from beside the bed. [c] "and he leaves": from
  Daniel's pillow, Dad's back in the door light.

**6 (22.4-26.0, 3.6) "One minute later, the roar. At sunrise, he brings home hot bread."**
- Action: through the bedroom window, the mountain flares (the roar). Then sunrise in the kitchen: Dad comes in with a basket of
  steaming bread.
- R6: Daniel at the window (`look`). Dad `hold` with the basket, smiling.
- Camera: [a] from behind Daniel at the window, the mountain glowing in the window frame (a push in on "roar", no shake).
  [b] "at sunrise": the kitchen door, Dad entering with the bread, warm low sun.

**7 (26.2-29.4, 3.2) "His eyebrows are always burned off. Mia thinks it's hilarious."**
- Action: Dad's face with NO eyebrows, and a bit of soot. Mia pointing and laughing.
- R6: Dad `face` = his face without brows (cast part). Mia `laugh` / `biglaugh`, `point`.
- Camera: [a] Dad close (head 18 %), a slow push to the bare brows. [b] Mia laughing, medium.

**8 (29.6-32.2, 2.6) "His hands are hot like a heater. Mia warms her feet on them."**
- Action: Dad sits in a chair. Mia, in a blanket, rests her bare feet on his open hands. There is a faint heat shimmer.
- R6: Dad `sit` with his forearms forward (`SET.aim` both arms 1.2 rad), Mia `sit` facing him with her legs out (`SET.aim` legs).
  Check the contact: no feet through the hands.
- Camera: a two-shot from the side, medium (NO hand close-up), a gentle orbit.

**9 (32.4-34.5, 2.1) "But Dad's never tucked me in. Not once."**
- Action: Daniel alone in bed, the blanket pulled up himself, the door ajar with an empty hallway.
- R6: Daniel `lie`, face 'sad'.
- Camera: a high angle over the bed, slow pull-out (the room feels big). On "not once", cut to the empty doorway.

**10 (35.0-37.2, 2.2) "And the sign on his bakery says: OVEN BROKEN."**
- Action: day. The bakery front, the OVEN BROKEN sign. Daniel stands in front of it.
- R6: Daniel `look`, head tilt.
- Camera: [a] the street, Daniel walking to the bakery (mday). [b] push to the sign (it fills ~40 % of the frame), Daniel's
  shoulder in the foreground.

**11 (37.4-38.8, 1.4) "So where does the hot bread come from?"**
- Action: Daniel looks from the sign to the mountain (a slow head turn). The mountain is visible over the roofs by day.
- R6: Daniel `confused`, then `lookAt` the peak.
- Camera: a reverse from the bakery door, Daniel in the foreground, the mountain behind. Rack the focus (dof) from Daniel to the
  mountain.

**12 (39.3-42.3, 3.0) "Also... lately, when I sneeze, a little smoke comes out."**
- Action: Daniel sneezes, and a small grey smoke puff comes out of his nose. He stares, cross-eyed.
- R6: Daniel `act` sneeze: the head goes back, then snaps forward (a pose sequence), face 'shock'.
- Camera: a medium on Daniel at the bedroom window (night). On the sneeze, a quick push to head 15 %, with the smoke drifting up
  past the lens.

### ACT 2: the climb, the crater, the eruption (13-26)

**13 (42.9-45.4, 2.5) "One night, right after Dad left, Mia's bed was empty."**
- Action: Daniel wakes and looks over: Mia's bed is empty, the blanket thrown back, the window open, the curtain moving.
- R6: Daniel sits up (`sit` in bed), face 'scared'.
- Camera: [a] Daniel sitting up. [b] the empty bed with the open window and the mountain glowing outside.

**14 (45.6-49.2, 3.6) "Her tiny footprints went past the TURN BACK sign. She wanted to see where Dad bakes."**
- Action: tiny footprints in the dust lead past the TURN BACK sign and up the path. Far up, Mia is a small figure with her
  teddy.
- R6: Mia far up the path (`walk`), at `SET.path.at(0.12)`.
- Camera: [a] low, along the footprints toward the sign (proof b/7 area). [b] "she wanted to see": a long lens up the path to
  tiny Mia, the glowing rim above.

**15 (49.4-51.2, 1.8) "So I grabbed a flashlight. And I climbed."**
- Action: Daniel switches on a flashlight and starts up the path. The beam sweeps the rocks.
- R6: Daniel `hold` (the flashlight in his right hand, parented to `SET.hand('dan', 'ArmR')`), then `walk` / `climb` up
  `SET.path.at(0..0.1)`.
- Camera: [a] the beam turns on (medium, the beam toward the lens). [b] behind Daniel climbing, the beam on the path.

**16 (51.6-53.5, 1.9) "The rocks got hotter. The sky turned red."**
- Action: higher up, the cracks beside the path glow. The sky goes from navy to red (the redSky ramp over this line).
- R6: Daniel `climb`, wiping his forehead (a `relief` clip at 0.5).
- Camera: [a] low, a glowing crack in the foreground, Daniel climbing past. [b] "the sky turned red": a high wide of Daniel tiny
  on the switchbacks under the red sky, a crane up.

**17 (54.0-59.0, 5.0) "At the top was a giant hole full of glowing lava. And a huge red dragon, gulping it down."**
- Action: Daniel reaches the rim. Below him, the lava pool (bubbles, flow). Then the HUGE RED DRAGON, waist-deep, dips its head
  and gulps (the glowing bulge travels down its neck).
- R6: Daniel at MAP.Rim, crouched (`crouch` hold 0.6), face 'shock'.
- Dragons: dad at MAP.DragonPool + (0, -1.5, 0), ry toward the pool's centre-left. `dip` cycles 0.2 -> 0.6, `gulps` {rate 0.8},
  `wing` 0.25, `smoke` 0.3.
- Camera: [a] over Daniel's shoulder, the reveal of the pool (proof c/8). [b] "huge red dragon": a low angle from the rim, the
  dragon's head lifting with the bulge going down (push). The dragon fills 60 % of the frame.

**18 (59.2-61.9, 2.7) "Mia was standing on the edge. The rock cracked. She slipped."**
- Action: Mia stands on the SW lip (MAP.Edge), peering in. The rock lip cracks (2-3 chunks, a pure function), tilts, and she
  slips toward the lava.
- R6: Mia `look` down, then `fall` (or `whoa`) as the chunk tips.
- Camera: [a] Mia on the edge from the inner wall (lava glow under her). [b] "it cracked": a close insert of the crack spreading
  (not a hand). [c] "slipped": a high angle as she drops, the lava below.

**19 (62.1-64.2, 2.1) "The dragon spun around and caught her in one claw."**
- Action: the dragon whips round (a fast `look` yaw plus a body turn), its claw reaches, and it catches Mia sitting in the cupped
  palm.
- Dragons: `clawR: { reach: 0 -> 0.6, up: 0 -> 1, close: 0.2 -> 0.7 }` over ~0.4 s. Mia's root goes on `d.palm('R').p`
  (sitting). The rig: ry turns ~120° over 0.4 s (eased snap).
- R6: Mia `sit`, face 'scared'. No clipping: the fingers close around her and the palm is under her (proof a/2).
- Camera: a mid-wide whip pan following the claw (an eased 0.3 s), landing on a 3/4 of the claw, Mia and the dragon's chest.

**20 (64.4-65.1, 0.7) ""Got you, peanut.""**
- Action: the dragon brings Mia up to its face and speaks gently. Mia looks up.
- Dragons: `look: [0, 0.3]` (head tipping down to her), the jaw moving (`jaw` 0.15 on the words), the claw at chest height.
- Camera: CRASH on `peanut`: the dragon's face and Mia, a two-shot (head 15 %), from slightly below Mia.

**21 (65.8-69.3, 3.5) "The dragon had no eyebrows. And flour on its chest. It was Dad."**
- Action: Daniel's POV inserts: the bare brow ridges (soot), then the flour puffs on the chest. Then Daniel's face.
- Dragons: still. Breathing, a blink.
- Camera: [a] the brows (a head insert, proof a/12 framing). [b] the flour (chest insert). [c] CRASH on `Dad`: Daniel's face on
  the rim, face 'shock' -> 'f_c_cry_smile'.

**22 (69.9-73.5, 3.6) "But behind him, the lava bubbled up. For one second, he'd stopped gulping."**
- Action: behind the dragon, the pool boils: the bubbles grow (lavaBubbles k 1 -> 2) and the level rises.
- Camera: [a] a low angle at the lava surface, the dragon and Mia small in the background, a bubble swelling in the foreground.
  [b] the dragon's head turning back (`look` yaw), eyes wide.

**23 (73.7-75.7, 2.0) "The mountain was a volcano. And it blew."**
- Action: the eruption from the town: the crater blasts a lava column, rocks fly, a flash, the plume grows.
- Camera: a wide from the town (the proof b/5 or b/11 lens), the mountain filling the upper frame. CRASH plus **THE ONE SHAKE** on
  `blew`, `SET.flash(1)` on the blast frame.

**24 (76.0-78.8, 2.8) "Just like fifty years ago, when that kid made the dragon look away."**
- Action: a flashback cut (the line 2 grade): the kid on the rim, and the dragon turning to look at him while the lava spills down
  the SW gully.
- Dragons: dad, `look` yaw toward the kid. The old river on the SW route.
- Camera: one move, a slow lateral from the kid to the dragon's turned head.

**25 (78.9-81.8, 2.9) "Lava rolled down, straight at our house, where Mom was sleeping."**
- Action: the river runs down the south gully into the street (front 0.55 -> 0.85). The home at the street's end, Mom asleep
  behind the front window.
- R6: Mom `lie` inside (bedroom by the window, seen through the glass) or `sleep` in a chair.
- Camera: [a] high, the river front racing down the slope toward the town. [b] "straight at our house": down the street from the
  front's height to the house. [c] "Mom was sleeping": through the window, Mom asleep, the lava's glow growing on the glass.

**26 (82.0-85.2, 3.2) "Dad gulped and gulped. But it was too much lava for one dragon."**
- Action: Dad lands in the street ahead of the front and dips into it, gulping fast. The river keeps coming around him.
- Dragons: dad `dip` 0.8, `gulps` {rate 1.4}, `wing` 0.6, `glow` 0.5 rising.
- Camera: [a] a low side angle of the gulps (the bulges going down). [b] "too much lava": a high wide, the river flowing past him on
  both sides toward the house.

### ACT 3: the dragon son, home, the burnt bread (27-42)

**27 (85.6-89.6, 4.0) "I was so scared, I sneezed. And this time, it wasn't smoke. It was fire."**
- Action: Daniel (who came down the slope behind) sneezes, and a burst of FIRE comes out of his nose and mouth.
- R6: the sneeze pose sequence, then 'shock'.
- Camera: [a] Daniel medium, scared, the lava glow on him. CRASH on `fire`: the fire cone toward the lens, his face behind it.

**28 (89.8-91.8, 2.0) "My hands glowed. And I grew wings."**
- Action: the transformation, k 0.15 -> 0.7. His hands glow orange (NOT a hand close-up: medium, both arms raised) and small blue
  wings sprout from his back.
- R6: Daniel `armsUp` 0.6, face 'shock'.
- Camera: a low orbit round him (dissolve 0.15 mid-move into the wings sprouting from behind).

**29 (92.0-95.8, 3.8) "I was a dragon. Small, blue, with rings around my eyes like glasses."**
- Action: the flash (k 0.8, `SET.flash(1)`). The BLUE DRAGON stands where Daniel stood, looks at his claws, then blinks: the glasses
  rings.
- Dragons: dan, `wing` 0.7, `brows` 1, `look` down at his claws, then at the lens.
- Camera: CRASH on `dragon` (the reveal, medium full). Then "rings around my eyes": a push to the head (proof a/13 framing, without
  spicy).

**30 (96.3-98.1, 1.8) "Dad roared, "Swallow with me, son!""**
- Action: Dad turns to him, roaring.
- Dragons: dad `roar` 1, `wing` 0.8.
- Camera: a low angle on Dad's roar, both dragons in frame (scale contrast). A push, not a crash.

**31 (98.3-101.4, 3.1) "So I dove at the lava and swallowed. Gulp. Gulp. Gulp."**
- Action: Daniel takes off (`fly` 1, `flap`), dives (`dive` 1) at the front, lands at it and gulps three times (on the three "Gulp"
  words).
- Dragons: dan `fly`/`dive` -> `dip` 0.7, `gulp` phase driven by the words (gulp = 0..1 between each "Gulp" word time).
- Camera: [a] the dive past the lens (from above, a long dissolve-free whip). [b] the three gulps from the side, a small push
  on each word.

**32 (101.6-104.0, 2.4) "It tasted like the spiciest soup in the world."**
- Action: Daniel's spicy face: eyes squeezed, cheeks red, tongue out, a puff of smoke.
- Dragons: dan `spicy` 0.9, `smoke` 0.6, `glow` 0.6.
- Camera: the head close (proof a/13). A comic beat with a tiny wobble (drift, NOT a shake).

**33 (104.2-106.6, 2.4) "The lava stopped. One step from our front door."**
- Action: the front slows to a stop at MAP.LavaStop, crusts over (heat drops) and steams. The door stays untouched.
- Camera: [a] a low angle down the street at the front (it fills the bottom of the frame) with the door beyond. [b] "one step":
  the porch step and the front side by side (proof c/10 framing), a steam wisp.

**34 (107.2-110.7, 3.5) "The roar we all fear is Dad, gulping the lava so it never spills."**
- Action: the town calms. The two dragons stand in the steaming street. Dad's chest glows softly.
- Camera: a slow crane up from the dragons to the town wide with the mountain (night, the lava dark-crusted).

**35 (111.1-114.8, 3.7) "Dad never tucked me in. Because every night, he was tucking in the whole town."**
- Action: Dad dragon on the rim at night with his wings spread over the town like a blanket (a composition, not literal).
- Camera: a wide from the town looking up, the lit windows in the foreground, the dragon silhouetted on the glowing rim.

**36 (115.5-118.7, 3.2) "At sunrise, two dragons flew home. Mia rode on my back."**
- Action: sunrise (mdawn). The two dragons fly over the town, Mia riding Daniel and waving.
- Dragons: both `fly` 1, `flap` (t * 4 / t * 5). Mia at `dan.back()` with `ride: 1`.
- R6: Mia `ride`, `waveR`.
- Camera: [a] a side tracking shot (proof a/4 lens, side). [b] "Mia rode on my back": a closer 3/4 of Mia on his back, the town
  below.

**37 (119.1-123.2, 4.1) "Mom was on the porch. She just laughed. "There go your eyebrows." She always knew."**
- Action: they land (now human) in front of the porch. Mom in her robe laughs at Daniel's missing eyebrows. A knowing smile.
- R6: Mom `laugh`, then `face: 'smile'`. Daniel (face without brows) `face: 'grin'`, rubbing his forehead. Dad behind him.
- Camera: [a] Mom on the porch, medium. [b] Daniel's bare brows (a head push). [c] "she always knew": Mom's smile to Dad (a
  two-shot).

**38 (123.8-126.9, 3.1) "At six a.m., Dad tucked me in. For the first time ever."**
- Action: the bedroom in the morning (curtains glowing). The clock shows 6:00. Dad pulls the blanket up to Daniel's chin and
  ruffles his hair.
- R6: Daniel `lie`, face 'smile'. Dad `crouch` hold 0.5 + `reach`.
- Camera: [a] the clock 6:00 (insert). [b] the two-shot by the bed, a slow push.

**39 (127.5-128.6, 1.1) "Now I work the night shift too."**
- Action: night. Two dragon silhouettes on the glowing rim, side by side.
- Camera: a wide up the mountain from the town (the line 0 lens reversed). A quick push.

**40 (129.0-130.4, 1.4) "We bake the bread on the hot rocks."**
- Action: on the upper path, loaves bake on glowing flat rocks. The dragons' claws place them (medium, no hand close-up).
- Camera: low, along the hot rocks with the dragons behind (dof on the bread).

**41 (130.5-132.4, 1.9) "And every morning, Mia gets warm bread."**
- Action: the kitchen in the morning. Mia takes a steaming loaf from Daniel (human) and smiles.
- R6: Mia `hold` the bread, face 'happy'. Daniel `hold`.
- Camera: a medium two-shot.

**42 (132.7-133.5, 0.8 + tail 1.1) "Mine's a little burnt."**
- Action: Daniel's loaf is burnt black at the ends. He bites it anyway and grins. A tiny smoke puff from his nose.
- R6: Daniel `eat`, face 'grin'.
- Camera: CRASH on `burnt`: Daniel's face with the burnt loaf. Hold for the tail.

## 3. Shot count / pacing check

There are about 62 sub-shots over 134.5 s, a median of ~2.2 s. The longest holds are 0 (the hook, three cuts), 17 (5.0 s, two)
and 37 (4.1 s, three). The crash-ins are on lines 0, 1, 20, 21, 23, 27, 29 and 42 (eight). The one shake is on 23.

## 4. Open questions / what design r1 did NOT settle

- **The burned half's luma:** proof b/14 measures 57. Charred houses under the moon are dark. Fix it with framing (more sky), a
  lantern from the living side, or a lifted charcoal colour; check the reading of "black" against luma in stills.
- **Mia's footprints, the flashlight, the fire, the transformation, the eruption blast, the cracking lip, the bread, the clock and
  the faces without eyebrows:** not built (see ASSETS.md section 2).
- **The dragons are r1 blockouts:** chunky and readable next to the R6 cast (proof a). Under the strong crater light, Dad's red goes
  pinkish (proof c/8): the models part should check the crater lighting against the dragon materials. The wing membrane is
  single-layer and double-sided, with flat triangles.
- **The interiors (bedroom / kitchen):** to crib from s13 home13 (gd_upstairs, cw_kitchen_room). Not built.
