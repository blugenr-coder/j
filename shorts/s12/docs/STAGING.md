# #12 "The Fog Below": STAGING (design part)

For each line: the action, and every visible character's position and pose. Sets, anchors and assets are in `docs/ASSETS.md`.

**Poses:**
- Pose options are the engine's (`docs/ENGINE.md`, `web/scene.js` pose()).
- Real R6 clips come from `anims/r6.json`: idle, look, walk, jump, fall, sit, wave, point, cheer, laugh, dance*, climb, hold,
  slash, lunge, confused, relief, whoa, clap, biglaugh, hello, skip, takel, run, sneak, crouch, sadwalk, chair, sleep, eat,
  drink.
- Contacts use the kit helpers in `web/story/kit12.js` (`SET.reach`, `SET.aim`, `SET.prone`, `SET.piggy`, `SET.hang`).

**Rules for every line (zero tolerance):**
- Feet on a plank, branch or ground. The only exceptions are the intended falls (7, 20-21, 36) and the hang (13-20).
- Feet heights are exact: deck tops are 62 / 70 / 58 / 66 / 50, the walk branch is 58, the crack branch 57, the storm branch 40,
  the village 0. Bridges use `bridge.at(u)`; a ladder uses `ladder.at(u)` plus a 0.25 offset off its plane.
- No T-pose and no arms stuck straight out. Raised arms appear only as `armsUp` (reaching up) or the hang's single raised arm.
- Contacts are side by side, never through. Hands meet wrists, and a rider rides on a back.
- Daniel keeps his glasses: they are on every face.
- Mom wears `SET.bracelet('mom')` in every frame she is on screen.

## The rigs (verified ones are marked)

| rig | call | pose | checked |
|---|---|---|---|
| **piggyback** | `SET.piggy('dad', 'mia', p, ry, t, { ...dad pose }, { ...mia pose })` | Dad: idle or `walk()` with `carry: 1` (hands under her knees) when his hands are free. Mia: `ride: 1` (legs round his waist, arms round his neck). Offsets are closest's tuned ones. | `design_check` 00 (from behind). Recheck in front views. |
| **walking with Mia + pulling Daniel** | piggy, with Dad's `carry` off. `SET.reach('dad', 'ArmR', danHand)`, then Daniel's `ArmL` from `SET.reach('dan', 'ArmL', dadHand)`. Place Daniel 0.9-1.1 behind Dad and to his right. | Dad and Daniel use `walk(...)` with the same speed. Mia rides. | not yet (12) |
| **THE HANG** | `SET.hang(t, { u: 0.5, df, nf, mf, shake, dist })` | Dad prone along the storm branch, head toward the tip, his left arm flat along it ahead of him. Mia prone on his back, hands at his sides. Dad's right arm goes down over the side to Daniel's wrist. Daniel hangs below the branch side face, right arm up, legs swinging gently. It returns `clear` (Daniel's torso clearance). | **yes**: clear 0.23, Daniel's feet 38.0 (branch top 40), the wrist beside Dad's hand (`hang_contact.jpg`, views 05 / 07 / 18) |
| **prone** | `SET.prone(id, p, dir, y)` after `S()` | face down along dir, torso front on y | used by the hang |
| **reach (IK)** | `SET.reach(id, 'ArmR' \| 'ArmL', worldPoint)` | rotates the arm so its hand end lies on the line to the point; returns the hand position | used by the hang |
| **hand in hand** (walking, 28) | `SET.reach` each person's hand to a point between them, offset 0.22 apart along their facing, so the blocks sit side by side | | not yet |
| **climbing** | `S(id, ladder.at(u) + ladder normal × 0.28, ladderRy + π, { climb: 1 })` (the `climb` clip), u driven by time | | not yet (12, 33) |
| **falling** | `S(id, p(t), ry, { fall: 1, face: 'f_c_terror' })`. p(t) is free fall along the fall column, with arms and legs out from the `fall` clip | | view 12 (in the fog) |
| **arms up (reaching)** | `{ armsUp: 1 }` (both arms overhead, a little jitter) | villagers, Daniel at 40-42 | views 09-11 |
| **catch** (22, 37) | the caught person `lie: 1` (face up) at y = 2.3 over the catch spot, along a line. 6-8 villagers within 0.6 of that line, each `SET.reach` both arms to points 0.02 under his back, spread along his body. The rest of the ring stays `armsUp`. Pick villagers 2.3-2.6 tall (v3, v4, v6, v8, v11, v14) so the reach is short. | | **not yet**: needs clearance checks |
| **set down** (23) | after the catch, `lie` → standing over 0.5 s (spring), the catchers' arms come down to `hold: 0.6` | | not yet |
| **hug** (31, 37, 39) | the bigger one's arms `hold` forward round the smaller one's torso. The gap between their arm blocks (2 studs × scale) is wider than the smaller torso. The smaller one's arms go UP (`SET.aim(…, 'ArmL', 2.6, 0, -0.35)` / `ArmR` mirrored) over the bigger one's shoulders, never down at the sides, where they would cross. Mom kneels (`crouch` hold 0.7) to hug Mia; Mom stands to hug Daniel (heights 2.56 / 2.15). | | not yet |
| **sleep** | `{ lie: 1, face: 'closed' }` on the village grass or a picnic bench, or `act: [[0, 'sleep', { hold: 2 }]]` sitting | | not yet |
| **shout up** (34) | `face: 'f_c_scream'`, both arms `SET.aim(…, 2.2, 0, ±0.35)` (hands near the mouth, not touching the face), head up `headX: -0.4` | | not yet |
| **kneel** | `act: [[0, 'crouch', { hold: 0.7 }]]` | grounded | view 16 |

## Per line

Names: **D** Daniel, **M** Mia, **Mo** Mom, **Da** Dad, **x1-x4** tree-town extras, **v1-v16** villagers.

### Act 1: the town (0-10)

**0 · "In this town, we all live up in the trees. Nobody ever touches the ground."** (hook, Daniel in frame 1, `tnight`)
- D on the home porch at `MAP.HomePorch`, facing the lens, idle, then `look` (glancing down). Face `normal`.
- Da: on HomeDeck at (2.2, 62, 15.5), idle, leaning on the rail side.
- M: at (-2.6, 62, 15.8), idle (style) or `hello` emote, face `happy`.
- The pull-out reveals the trunks and the fog sea. No one is near an open deck edge.

**1 · "Because below us is the fog. And at night, the fog chants names."**
- D at the deck rail (HomeDeck S edge, z 19.4) looking down: `headX: 0.45`, then `lookAt` the fog. Face `worried`.
- Da and M are not shown (or tiny in the wide).

**2 · "Daniel... Daniel..."** (whisper)
- D at the rail: face `f_c_worried_open`, the `look` clip once, then still. `ACTING` blink only.

**3 · "The rule: never fall. If you fall, you never come back."**
- x2 (a kid) walks to an open bridge end on HomeDeck's E gap, `walk()`.
- x1 (an adult) steps in and `SET.reach`es x2's shoulder, then x2 steps back: `walk` backward 0.5 at speed 4.
- D watches from the porch, face `sad`.

**4 · "So we do everything by climbing. School. Groceries. Even birthday parties."** (`tday`, three cut-ins)
- "climbing": D climbs a rope ladder, using `kit.ladder` placed at a deck edge for the shot (`climb: 1`). Or D and M walk a
  bridge (`walk()` on `bridge.at(u)`, M 0.9 behind D).
- "School": x2 and x4 walk the schoolParty bridge onto SchoolDeck. x1 at the bell post, `wave`.
- "Groceries": x3 at the stall on ShopDeck with `hold: 0.8` (crate), D passing.
- "parties": 3-4 extras on PartyDeck: `cheer`, `clap`, `dance`. D and M: `cheer`.

**5 · "And the branches here break. A lot."**
- x4 (a kid) steps onto the crack branch at u 0.6 (`walk()` to it). On "break": `snap(0.15)`, x4 `whoa` clip and `scared: 0.6`.
- x4 does not fall: hop back with the `jump` clip to u 0.4.

**6 · "Last spring, a branch snapped under my mom."** (flashback, `tdusk`, or `tnight` with less exposure)
- Mo on the crack branch at u 0.62 (past the break), facing the trunk, bracelet on.
- On "snapped": `snap(0.3 → 1)` over 0.6 s. Mo goes into `fall: 0.6` with `whoa` arms, face `f_c_terror`, and moves with the
  broken outer part (rotate her with the pivot `SET.crackBranch.piv`).
- D at u 0.35 lunges (`lunge` clip, upper body), reaching out (`reach: 1`).

**7 · "Her hand slipped out of mine. The yellow bracelet my sister Mia made her... gone into the fog."**
- D prone on the stub (`SET.prone('dan', crackBranch.at(0.45), crackBranch.dir, 57)`), right arm down via `SET.reach`.
- Mo hangs below the break by her LEFT hand (bracelet hand). Her arm is up, like the hang rig, wrist beside his hand.
- "slipped": their hands part 0.3. Mo then falls, `fall: 1` (arms up toward him, bracelet bright), and sinks into the fog top
  over about 1.5 s (free fall from y 55 to 30).
- "bracelet": a medium shot of Mo just before she enters the fog, the bracelet big in frame. Never a hand close-up.

**8 · "Since then, it's just Dad, me, and Mia."**
- HomeDeck at night. Da idle with `sad`, M against Da's side (Da `hold: 0.5` round her), D 1.2 apart.
- An empty spot where Mo stood in line 0. Faces `sad`.

**9 · "I'm Daniel. And Dad is always saving me."**
- D on the walk branch at u 0.3, facing the lens, face `normal`. Da 2 behind him on the branch at u 0.15, `hold: 0.3`.

**10 · "When I slip, he grabs me. When a branch cracks, he's already there."**
- "slip": D walks toward u 0.6, slips (the `fall` clip at 0.4 weight), and drops 0.6. Da `SET.reach('dad', 'ArmR', D's wrist)`.
  D's `ArmR` goes up, like the hang. D's feet stay over the branch side and land back within 0.4 s.
- "cracks": the crack branch `snap(0.2)` under D at u 0.5. Da is already beside him, D's arm in his hand
  (`SET.reach('dad', 'ArmL', D's shoulder + 0.1)`).

### Act 2: the storm (11-21, `tstorm`, `SET.rain` on every shot above the fog)

**11 · "Then the big storm came, and our tree house cracked and fell."** (THE SHAKE candidate: on "fell")
- D, M and Da on the homeStorm bridge at u 0.2-0.3, looking back: `whoa`, face `f_c_terror`.
- `SET.homeFall(0 → 0.25)` on "cracked", `(0.25 → 1.6)` on "fell".

**12 · "Dad carried Mia on his back and pulled me by the arm, branch to branch."**
- Da (piggy with M, `walk()`) leads D by the hand along homeStorm at u 0.4 → 0.9 (walking hand-in-hand rig).
- Cut: Da climbs down `SET.ladderStorm` with M riding (`climb: 1`, M `ride: 1`).
- Cut: D climbs down after him.

**13 · "For three nights, he never slept. If he let go, we'd fall."**
- `SET.hang(t, { df: 'worried', nf: 'scared', mf: 'sad' })`. The three-nights pass as 2-3 cuts of the same rig with different
  rain amounts.

**14 · "On the third night, his arms were shaking. His eyes kept closing."**
- `SET.hang(t, { shake: 1, df: 'f_c_tears' })`. On "closing", Da's face goes to `closed` for 0.4 s, back to `f_c_tears`, then
  `closed` again (face timeline).
- Da's head turns to look at D: `lookAt` D's head after the hang.

**15 · "And the fog was louder than ever."**
- The hang. D looks down (`headX: 0.5`), face `f_c_worried_open`.

**16 · "Daniel. Daniel. Jump."**
- The hang. `SET.hands(0.3)` (only a few arms). D's face `shock`.

**17 · "I looked down. Hands were reaching up out of the fog. Hundreds of them."**
- From above past D's dangling feet: `SET.hands(1)` on "Hands", `SET.hands(1, 0.4)` (rising) on "Hundreds".

**18 · "Dad couldn't carry both of us anymore."**
- The hang with `shake: 1`. Da `f_c_tears`. M `sad`, her head turned to D.

**19 · "If I let go, he could hold Mia with both arms. He could finally rest."**
- The hang. D looks up at Da (`headX: -0.4`), face from `sad` to `f_c_brave` on "rest".

**20 · "So I told him, "Close your eyes, Dad." And I let go."** (THE SHAKE alternative: on "go")
- "Close your eyes": Da's face `closed`.
- "let go": D's arm stays up but he separates from Da's hand. From the word, D's root falls `-4.9 t²` with `fall: 1`.
- Da's right arm stays down (`SET.reach` to the last hand point) for 0.3 s, then springs back flat on the branch
  (`SET.aim('dad', 'ArmR', 2.95, 0, -0.06)`, so both arms hold the branch now). Optionally M's arms come to his neck.

**21 · "I fell through the fog. Cold. Loud. Blind."**
- D falls along the fall column: from (hang point, 38) to y 4 over the line, `fall: 1`, face `f_c_terror`. A slow spin is
  allowed (ry += 0.6 rad/s).
- The look switches from `tstorm` to `below` at the cut where the lens leaves the fog bottom (y < 14).

### Act 3: the village (22-42, `below`)

**22 · "Then hands caught me. Dozens of them."**
- Catch rig at `MAP.Catch`: D `lie: 1` (face up), y 2.3. 8 catchers reaching, the other 8 villagers `armsUp: 1` round them
  (r 3-5). The villagers' faces are `happy`; D's face is `f_c_terror` → `shock`.

**23 · "Soft. Warm. Real."**
- The catchers lower D to his feet (set down). Two villagers keep `hold: 0.5` near his shoulders, not touching.
- D's face is `f_c_gasp` → `shock`.

**24 · "Under the fog, there was a village. Lights. Houses. People."** (THE MONEY SHOT)
- D stands at the catch spot looking up and round (`look`), face `shock`.
- v1-v16 stand round the square, some at doors, idle (crowd stances). The lantern strings and windows are lit, and the fog
  ceiling is overhead.

**25 · "Everyone who ever fell. Alive."**
- The villagers turn to D, faces `happy`. Some `wave`, `hello`, `relief`.

**26 · "The fog wasn't below us. It was above them, and they couldn't climb back through it."**
- A villager at T1's root flare puts a hand on the trunk (`SET.reach` to the bark surface + 0.02), looking up. Others look up
  (`headX: -0.5`).

**27 · "So every night, they called our names and reached up, to tell us it was safe to jump."**
- v1-v16 `armsUp: 1` facing up, faces `f_c_talk_open` (calling). D watches, face `sad` → `happy`.

**28 · "Then one hand held mine longer than the rest."**
- Mo (seen from behind or in profile, her face not yet shown) holds D's right hand with her LEFT hand (hand-in-hand rig). The
  other villagers' hands drop away.

**29 · "It had a yellow bracelet."**
- A medium on Mo's left forearm raised to D, about 1.2 m from the lens, with the bracelet big and bright. `SET.aim('mom',
  'ArmL', 1.35, 0, 0.05)`, as in `design_check` 14. Never a hand close-up.

**30 · "Mom?"**
- D's face `f_c_gasp` → `f_c_tears`. Mo turns to face him, face `f_c_cry_smile`.

**31 · "She'd been calling my name every single night."**
- The hug (Mo standing, D's arms up over her shoulders), faces `f_c_cry_smile` / `f_c_tears`.

**32 · "Then I heard Dad above us, screaming my name."**
- Cut above the fog (`tstorm`): Da on his knees on the storm branch (`crouch` hold 0.7) with M riding, looking down, face
  `f_c_scream`.
- Below: D and Mo look up (`headX: -0.5`).

**33 · "He thought I was gone. He was climbing down after me, still holding Mia."**
- Da climbs down from the branch end. Add a kit ladder from the storm branch tip down 6 for this shot
  (`kit.ladder(SET.storm.at(1.0), 6)`). Use `climb: 1`, with M riding.

**34 · "So I yelled up through the fog, "DAD! JUMP!""**
- D at the catch spot: the shout-up rig, face `f_c_scream`. Mo and the villagers behind him look up.

**35 · "He couldn't see us. He only heard my voice."**
- Da on the lowest rungs of the line-33 ladder (feet on a rung, `climb` held still), looking down into the fog with
  `headX: 0.5`. M's face is buried in his shoulder (`headX: 0.3`).

**36 · "And he jumped."**
- Da lets go. He holds M in front of him: Da `hold: 1` round her, M's arms up round his neck (the hug rig in the air). He falls
  with `fall: 0.6` (legs only; `fall` clip `only: ['LegL', 'LegR']`) into the fog.

**37 · "We caught him. Mom caught Mia."**
- Catch rig for Da (y 2.6, the six tallest catchers). Mo takes M from his arms: the hug rig, Mo standing, M's feet 0.3 off
  the ground for 0.5 s, then set down.

**38 · "That night, Dad finally slept."**
- Da `lie: 1, face: 'closed'` on the grass by the picnic table, with a lantern near. M sits by him (`sit`), Mo `crouch` hold
  0.7 beside her.

**39 · "Now Mia and Dad live down here with Mom. Forever."**
- All four in front of a village house: Mo and Da `hold: 0.4`, M `hello` / `cheer: 0.5`, D idle. Faces `happy`.

**40 · "And me? Every night, I stand under the fog with my hands up."**
- D alone in the cobble square at night, `armsUp: 1`, face `brave` / `normal`, the ceiling glowing above.

**41 · "Because somewhere up there, a kid is holding on too tight."**
- Above the fog (`tnight`): x4 (a kid) clinging to a branch tip, using the hang rig's lower half: x4 hangs from a branch with
  both arms up, `SET.aim` both arms 3.05 and the hands just under the branch's bottom face (no Dad). Face `f_c_terror`.

**42 · "Jump. I'll catch you."**
- Back to D under the ceiling, `armsUp: 1`, looking into the lens (`lookAt: 'cam'`), face `happy` (a soft smile).
