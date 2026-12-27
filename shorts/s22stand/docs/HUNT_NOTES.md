# #22 glitch hunt notes

## hunt3: lines 25-36 (web/story/act3.js)

Scope: act3.js only. **No shared file was edited** (cast22.js, world22.js, sets.js, scene.js, qa22 untouched). The hunt tools are all in
the scratchpad (`/tmp/claude-0/s/949951425115/scratchpad/s22stand/hunt3/`: srv.js = one page kept open, fingerprobe.js = the
Long Man finger-capsule vs body probe, strip.py = frame strips). There is no dev hook in the project. A temporary `window.__H3`
parameter override was used in act3 while tuning the L33 tap. It is removed: `grep __H3 web/story/act3.js` finds nothing.

### Checks run
- `LINES=25-36 STEP=0.0333 node src/qa22.js` probes **every frame** (1588 probes) over 89.49-142.43 s.
  - Before the hunt: FLAGGED 0, with info `autofix dan.ArmL/ArmR` 112.3-113.7 s, d 0.036.
  - After the hunt: FLAGGED 0, no info lines, page errors 0.
- Stills at 0.2 / 0.5 / 0.8 of all 27 shots, plus a 360x640 24 fps clip of the whole range (and a second clip of L32-L33 after the
  tap fix). I read them frame by frame in strips: ±3 frames around every cut, and every frame of the release, the landing + BOING,
  the tap, the confession and the finger slide.
  - Flash check (qa22's algorithm on the clips): no flash frame, no overexposure.
  - Luma: night min 61.2. Dawn L31-33 min 93.8. Fire min 98. Bedroom min 101.
- New probe: the Long Man finger capsules vs every body part, every frame, L25-L30 and L32-L33.
  - Why it is needed: qa22 lets `qaHeldBy` excuse the held person's arms (Mia, the Mayor), so a finger through an arm is never
    flagged.
  - Result: L25-L30 always clear (closest is Mia's ArmL, 2.1 cm). L32-L33 clear after the fix below.

### Glitches found and fixed (line, film time, what, fix)
| # | line / time (s) | what | fix (act3.js) |
|---|---|---|---|
| 1 | L25 89.49-90.54 (flashback) | The replayed hold was a closed black mitten at the sill. The fingers never read, and the high lens cut the window top. | Replays act2's L20 'fingers' reach instead (`bedReach`, `LM.reachPose` on the crouch, u 0.45 -> 1, rim 1.2). New lens from the kids' feet: the window with the long fingers sliding in, and both faces upright. |
| 2 | L25 90.54-92.32 | Mia's head was cut by the left frame edge. | `danLens` 3.8 -> 3.4 m, aimed 30 % toward Mia: both bodies whole. |
| 3 | L26 92.32-96.73 | "The moon lit the stone" read as daylight (luma 144-179), and the DOWN glow did not stand out. | Exposure x0.7 ('below') and x0.38 ('down'). Luma is now 88 / 107-133, and DOWN glows white on the grey stone. |
| 4 | L27 96.73-97.63 (bread recap) | The lens was 1.4 m from the loaf. Dad's body filled the frame, the baker was off-frame, and the green bread was cut by the edge. | act1's L7 lens grammar at 3.5 -> 3.15 m: baker + fuzzy green bread + Dad. |
| 5 | L29 106.55-110.42 (sob) | sobArms22's hands-over-the-face target is out of reach for R6 arms (measured 0.35 m off). The arms stuck out sideways as white blocks beside her face, and the frame was too close (face 45 % of the width). | `sobCheeks`: both fists up by her cheeks (armTo22, 6-8 cm error, armClash clean) with a sob bob. New lens: Mia's face ~40 % high and Daniel's head whole, right of the caption band. |
| 6 | L30 112.27-113.71 (mid-air hug) | qa22 autofix: both of Daniel's arms were 3.6 cm inside his own torso every frame (cast12 HUG.lift blat 0.6). | Local `fallHugA` (fallHug22's tumble / roll) with `blat 0.9`. limbClash22 at tol 0 is clean, with no clash with Mia. The autofix info is gone. |
| 7 | L30 113.71-115.36 (landing) | The kids lay in one line along the facade, with Daniel's face against Mia's shoes. Their faces were small. | Side by side along the awning (it is 5.1 m long, 2.7 m deep), heads up-slope toward the wall, 1.6 m apart. Contact grid along each body. Lens from the feet end with both faces in. qa22 lie/air contact is clean. |
| 8 | L31 118.54-121.25 | The long caption "underneath" sat over Daniel's head. | Lens lowered to 1.55 m: his head is above the caption band and the whole carving reads. |
| 9 | L32 121.25-123.23 (yawn) | The wide two-shot made both faces about 3 % of the frame and cut Daniel at the left edge. The yawn was unreadable on a phone. | Single on the Mayor, 3.8 -> 3.4 m: the yawn and the wave are about 30 % of the frame. |
| 10 | L32 123.23-126.05 (tap) | The lens was fixed in world space, and the tapped shoulder sat behind his head. | Lens re-solved from his head, front-left, so the tapped (near) shoulder and the fingertip on it read beside his head. Crash-in kept. |
| 11 | L33 126.05-128.66 (confession) | **The fingertip went 10-12 cm INTO the Mayor's raised left arm** (confess22, hands up), every frame. qa22 did not see it because `qaHeldBy` excuses his arms. | `tapMayor(..., { back: 1 })`: the tip rests on the back face of his shoulder, the finger coming from behind-above-outside. Measured every frame 121.25-130.09: tip on the torso (-0.2 cm), 3.1 cm clear of the head, 2.6 cm clear of the raised arm. The slide-away is clean too. |
| 12 | L34 130.10-132.01 (bonfire) | Continuity: the stone showed DOWN painted again (worldReset repaints it) after L31 scraped it off. | `SET.stone22({ paint: 0.2 })` in the fire shot. |
| 13 | L34-L36 132.01-142.43 (beds) | The window sill (`room22_sill`, 0.30 m deep, y 1.45-1.51) ran THROUGH both headboards, 0.156 m into them. It showed as a white bar across the headboards in every bed shot. | Beds moved 0.18 m out from the wall (`dz + 0.18` in `beds()`, so the kids move with them): 2.4 cm clear. |
| 14 | L34 132.01-134.19 | Daniel's head was on the left frame edge. | Lens centred on the two heads (closer: both faces ~15 %). |
| 15 | L35 136.13-138.10 ("walked right past") | The legs showed only as a thin dark diagonal in a small window, and Daniel's head was at the left edge. | Low lens behind Daniel's bed foot: his face (glasses, dark hair) whole and below the caption band, the window big, and the black legs and body striding past (rim 1.6). Mia is fully out of frame. |
| 16 | L36 138.10-142.43 | Daniel's head was at the left edge, and the slow rise ended with the lens in the ceiling (top half of the frame grey). | Centred; the rise now ends at +2.05 m (under the ceiling). |

### Per-line keyword check (on screen, phone-readable)
- L25 floor / didn't look at me: OK (flashback).
- L26 stone / DOWN glowed: OK.
- L27 recap (bread, box, shaking, fine) / lying: OK.
- L28 TELL THE TRUTH (crash) / SCARED TOO: OK.
- L29 sobbed: OK.
- L30 opened / dropped / hugged / awning BOING: OK.
- L31 scratched / paint / AT NIGHT, IF YOU LIE: OK.
- L32 yawned / tap / finger on shoulder: OK.
- L33 confession / slid away: OK.
- L34 burned every board / real beds: OK.
- L35 whispers / walked right past: OK.
- L36 lie down: OK.

### Note for the act1 owner
At about 06:15-06:27 (Dec 27), act1.js had a syntax error (line 191, `Q.forEach(` was unfinished). Every page boot in that window
failed with "missing ) after argument list". It was fixed at 06:27.

## Glitch hunt: act1 (lines 0-11), web/story/act1.js

Files changed: `web/story/act1.js`, plus ONE line in the shared `web/story/m22/world22.js` (announced here). That line is the TRIPLE
STRAPS banner text: `fillText(..., w - 70)` maxWidth. Only line 9 uses that banner. No dev hook was added to the project: the tools are
in `/tmp/claude-0/s/949951425115/scratchpad/s22stand/hunt1/tools/` (dev.js harness, stills.js, lens.js, a head-cut scan hc.js,
strip.py). The originals are saved as `hunt1/act1_orig.js` and `hunt1/world22_orig.js`. Every change is keyed to words (W / ST / EN).
WARNING TO THE OTHER HUNTS: between about 06:20 and 06:27 UTC act1.js carried a syntax error: a `//` comment cut a one-line statement.
That was the transient "missing ) after argument list" page error that hunt2 saw. Since then every act1 edit is checked with
`node --check` and written atomically (tmp + rename).

How it was checked:
- qa22 on EVERY frame (STEP 1/30) over L0-11, before and after the fixes.
- A head-cut scan: every 0.1 s, every head box against the frame edges, plus face size and eye height.
- Stills at 0.2 / 0.5 / 0.8 of every sub-shot.
- Two 360x640 24 fps clips of 0-41.66 s, viewed as frame strips around every cut and every beat: the hook reach, the walk / fingers,
  the gold-board palm, the bread thrust, the bakery reach + crash-in, the carry, the banner unroll, the rattle, the strap snap + fall
  + landing.
- A keyword check on every line.

| line / time (placeholder voice) | glitch | fix |
|---|---|---|
| L0 0-2.16 (frame 0) | the sleeper's face was cut by the window's left jamb in the hook | lens r -0.85 -> -0.58 (-0.8 -> -0.52): the sleeper is whole in the lit window, eyes shut, and the black fingers slide in toward his chest |
| L1 'fingers' 4.94-7.40 | "His fingers slide through windows": the low lens put the hand in the foreground, and the fingers never reached the window | 3/4 lens at window height from the far side; `reachHouse(..., { depth: 1.2 })` takes the tips 0.9 m INSIDE the opening (depth 0.55 stopped them at the jamb) |
| L2 'nb' 7.40-9.37 | the pan ended with the snoring Dad and Mom both cut by the frame edges (the room is too narrow to hold both) | slow push on the kid + Dad, Mom left out of frame |
| L2 cut nb -> fam 9.37 | two near-identical corner views of look-alike rooms, so the cut read as people popping | the fam pan is reversed: it starts on the kids + window wall and ends on Mom + Dad |
| L3 'babies' 13.32-15.28 | the babies were 13 % of the frame, with unreadable faces | closer lens (end 2.95 m from the rail), all three packs whole |
| L5 'gold' 18.86-20.18 | "His own is gold": the hand target lay behind the Mayor, so reach2 pushed it forward and the arm block pointed at the lens; the gold board was hidden behind him | the Mayor stands beside the board, 0.25 m behind its face plane, and his right palm goes forward-right ONTO the face (reachW22, eased 0.4 s); frontal arc az -97 -> -88 |
| L6 'mia' 21.02-23.21 | "Mia's board is right next to mine" was not shown (a pan ended on Mia alone; heads crossed the edge) | Mia close, then a pull-back to both boards side by side with the window between them |
| L6 'dan' 20.18-21.02 | Daniel's intro face was 10 % of the frame height | closer, now about 14 % |
| L7 'baker' 23.21-26.05 | the flat sidewalk filled the lower 40 % of the frame | lens 5.8 -> 5.0 m |
| L7 'bread' 26.05-27.23 | both heads were cut by the frame edges during the crash-in, and the loaf was tiny | lens from the baker's side: Dad, the loaf and the beaming baker all whole. On 'fresh' the baker thrusts the loaf toward Dad / the lens (reachW22 straight forward from his RIGHT shoulder, eased 0.3 s; the loaf follows the hand). Crash 0.75 |
| L7 'bread' (introduced and fixed during the hunt) | the first thrust target (in front of the chest centre) put the arm through the torso: qa22 limb 5 cm, 8 snaps of 1.2 rad when the cast22 net flipped the arm | the target is now straight forward from the right shoulder; qa22 over L7 is clean |
| L8 'reach' 27.23-29.44 | after the crash-in the room's ceiling lamp sat in front of the baker's head (and a first lower lens put the black fingers over his face) | lens r -0.6 -> -0.9, 0.3 m lower: the face is clear of both the lamp and the fingers (raycast to 4 face points: 4/4 visible at 28.0 / 28.4 / 28.9 / 29.3) |
| L9 'queue' 33.81-35.75 | qa22 `sink mayor.feet` 5.8 cm (3 + 4 frames): his left foot swayed into the gold-board stand | the Mayor moved to tn(9.1, 0, 5.4), clear of the stand |
| L9 'queue' | `autofix v2.ArmL/R` 4 cm (the cast22 net pulled v2's arms out of its torso every frame) | v2 is left out of the queue |
| L9 'queue' | "triple straps": the banner read 'RIPLE STRAP'. The 150 px text was wider than its canvas (shared world22), and the Mayor + queue stood in front of it | world22 maxWidth (see above). New lens in front of the banner, the Mayor at its right end facing the queue, the first two of the queue in frame, then a gap, the rest out of frame (a head sat on the frame edge before) |
| L9 'mayor' 30.99-33.81 | the raised arm crossed his face from the arc lens | aim 2.6 / roll 0.15 -> 2.35 / 0.5: out to the side at head height (limbClash22 0) |
| L10 35.75-39.31 | "Mia's board rattled": rattle 1 = 3 mm / 0.004 rad, invisible | rattle 5 (1.5 cm / 0.02 rad, the body rides the board); qa22 L10 clean |
| (safety) | act2 / act3 write the shared Long Man rim uniform; act1 never reset it | act1 resets `uRimK` to 0.55 at the start of each of its frames |

Checked and judged not a bug:
- L11 40.43 s: `float dan.lie` 3.4 cm for 2 frames (below the threshold). This is strapFall22's damped landing flop (an intended
  bounce).
- L7: Dad's arm "sticking out" in the 3/4 view is his hanging R6 sleeve (measured: both arms at 0.0x rad, at his sides).
- Heads crossing the frame edge DURING pans (fam 10.3-11.4, the L6 pull-back reveal 22.3-22.5): normal pan entries / exits. Every
  sub-shot's resting frame has all its heads inside.
- L11: the cut to 'floor' comes 0.04 s before the landing (cut on the action); the floor shot opens on him flat, then the flop.

Final QA (clean boot, all three acts, no TEST, no dev hook): `LINES=0-11 STEP=0.0334 IMG=1 node src/qa22.js` probed every frame
(1250): FLAGGED 0, page errors 0. Luma min 60.9 (S17, the night carry wide) / mean 110.7. Day shots min 118 (S09-S11, S14-S15, S18-S19).
Max clip 0.002. Report: `hunt1/qa_final/qa.txt`. The head-cut scan finds no head cut on any resting frame.

## QA gate round 1 (independent review of the whole film)

Tools in `/tmp/claude-0/s/949951425115/scratchpad/s22stand/qa1/` (tools/srv.js = one page kept open, sweep / finger probes,
sheets.py, strip.py, clipsheet.py, flash.py). No dev hook is left in the project (`grep window.__ web/story/act*.js` finds nothing).
Originals: `qa1/act1_orig.js`, `act2_orig.js`, `act3_orig.js`.

### Checks run
- `src/qa22.js` over the WHOLE film (0-142.43 s): STEP 0.25 (535 probes) and STEP 1/30 (every frame, 4273 probes), before and after
  the fixes. Both: FLAGGED 0, page errors 0. Below threshold (not flagged, looked at): `float dan.lie` 2 fr at 40.43 (strapFall22's
  landing flop) and `near-clip shards22_bed` 1 fr at 73.63 (a sash piece flying past the lens on CRASH: reads as debris).
- A 360x640 24 fps clip of the whole film (`qa1/film.mp4`), 1 fps sheets (`qa1/sh/fps_*.jpg`) and per-cut strips (77 cuts, -3..+3
  frames: `qa1/sh/cuts_*.jpg`), all looked at, plus full-size frames of every doubtful beat. Flash check (qa22's algorithm in python)
  on the clip: no flash frame, max clip 0.006. Luma: night min 60.1, day / dusk / dawn min 91.7 (L33).
- A new probe the hunts had not run on L20: the finger capsules + the measured finger-ring centre vs Mia / Daniel, every frame.

### Bugs found and fixed
| # | line / time (s) | what | fix (file) |
|---|---|---|---|
| 1 | L20 75.2-76.9 'grabbed' | **The grab never touched Mia.** The crouch (GRABHEAD) was too far: the right arm stopped at full stretch and the finger ring stayed 2.9 m short, OUTSIDE the window (fingers 0.7 m from her every frame) while she rose alone in the room. qa22 cannot see it (`qaHeldBy` excuses her). | act2.js `bedHold`: crouch 2.6 m nearer, palm turned to the room (n = (-0.178, 0, 0.986)) so the wrist sits just inside the opening and the index wraps her waist (finger-to-torso 3.9 cm); she is eased up (0-0.3 s) while the open hand comes in from 0.45 m behind / above (her head clears the thumb), then the fingers close (0.3-0.55 s) and lift (0.55-1.15 s). Measured every frame 75.15-76.5: no finger inside Mia, Daniel >= 0.1 m clear. The forearm crosses the wall under the sill behind the hand (not visible in this lens). |
| 2 | L0 0-2.17 (hook, frame 0) and L8 27.2-29.5 (bakery reach) | The black hand read as a slate-blue metal pipe: seen along its length the whole cylinder is at a grazing angle, so the rim (pow 6, uRimK 0.55) lit all of it. | act1.js `RIM_CLOSE = 0.03` on the 'hook' and 'reach' subs (act1 still resets the rim to 0.55 at the start of every frame). Now matte black against the lit window. |
| 3 | L14 51.65-52.2 'box' and L27 97.62-98.2 (box recap) | A white slab (the porch-roof gutter right under the lens) filled the bottom 30 % of the frame. | act2.js L14 'box' lens and act3.js `boxLens`: 2.0 -> 1.7 m out (was 2.4 -> 1.9) and 0.1 m higher: the lens stays over the roof. |
| 5 | L4 15.28-17.62 (CLUE 1) | Leftover from docs/shotlist.md section 4: the servants' WHITE PAINT BUCKET was missing. | act1.js: the existing modelled assets `bt_paint_can` (open can of white paint, drips, bail handle) + `bt_paint_brush` (assets/, linked from the lake project), x1.7, resting on the cobbles beside the left servant (lowest point 1.5 cm above the ground, `qaRest`). Shown only when a frame calls `SET.stone22({ bucket: 1 })`: act1 wraps `SET.stone22` once at build and every act calls `SET.stone22({})` in its per-frame reset, so it is hidden on every other frame whichever act renders (pure function of t). qa22 L3-L5 every frame: clean (a first brush position touched the can: moved). |
| 4 | L35 136.12-138.08 'past' | The Long Man's legs only reached the window in the last 0.5 s of the shot (after "past"). | act3.js `walkPast` from bd(-4.6, ...) (was -6.5): a leg strides across the window on "past" (137.2) and again at 137.8. |

Re-checks after the fixes: qa22 every frame over the whole film FLAGGED 0, page errors 0 (and STEP 0.25 again after fix 5: FLAGGED 0); clips of the six changed ranges
(`qa1/re/a..f.mp4`, sheets `qa1/cs_*.jpg`): no flash, luma night min 65.8.

### Looked at and judged not a bug
- L16 'mayor' push: two crowd extras in the foreground slide out of the frame edge during the push-in (pan exit, no named face).
- L3 babies: faces small (three packs must stay whole in frame; a closer lens cut the outer babies' heads, reverted).
- L7 green bread: small but bright green in the baker's hand on 'green' and on the thrust on 'fresh'.
- L12 tap: the fingers read as a black hand behind Mia's glass; L18 the eyeless head fills the lower glass.
- L30 'dropped': the kids fall out of the frame 0.35 s before the cut (cut on the action).

### Still open (not a bug kind of BUG_AUDIT_19_21, not fixable in this pass)
- Shot length: 77 shots, median ~1.8 s (target 2-2.3 s): the cuts are on sentence starts of the PIPER placeholder; re-time the
  splits when the user's recording replaces build/timing.json.
- Restaged by design (docs/shotlist.md section 4): L27 Daniel's face instead of the stone reflected in his glasses; L35 two singles;
  L36 a high foot-end two-shot instead of a true overhead.

## Fix list: SETS + PROPS (world22.js, cast22.js Mayor hat, one act3 lens line)
Originals: `/tmp/claude-0/s/949951425115/scratchpad/s22fix/sets/{world22,cast22,act3}_orig.js`. Before / after stills: same folder, `ba_*.jpg`.
- Bedrooms dressed (`DR.kids` / `DR.dad` in world22.js, static, room-local): fam = SPACE poster + clock + nightstand with lamp and book
  (back-left), DREAM poster (right wall), kids' drawing under the shelf, toys on the shelf and the toy box, laundry basket (front-left),
  patterned rug + a round play rug with blocks (front, z > 1.1), bunting on the right wall top. Nothing on the back wall between x -1.1 and
  1.1 or in the under-window strip. fr (L15) = the friend's dad's EMPTY BOARD (his size) with a pillow and tan buckled loops on its hooks
  (`buildEmptyLoops(..., { onBoard })`), a chest of drawers with lamp / photo / tie, framed photo, clock, EMPLOYEE OF THE YEAR certificate, rug.
- The deskbox note: the GLB note quad is reshaped in JS (0.45 x 0.25 m, top 3 cm under the rim, clear of the front flap) with a canvas
  "CLEAR YOUR DESK" (Cap 900, fitted lines). The GLB is unchanged.
- Mayor L32-L33: `SET.nightcap22()` no longer shows the cap (top hat kept; `.force(on)` for tests). Finger vs top hat probe over
  121.22-130.06 every frame: closest 4 mm (box-conservative), never inside.
- L26 DOWN: paint emissive 1.9, a cool additive halo (the letters cut out so they stay crisp), the moon spot dims to 50 % with the glow;
  act3 L26 'down' lens 15.5 -> 12.2 m (aimed at the carving), the push landing ON 'white'.
- qa22: LINES=2-20 FLAGGED 0 (info: float dan.lie 2 fr at 40.43, the L11 fall, below threshold; not from the sets), LINES=26-36 FLAGGED 0,
  page errors 0. Luma (540 stills): night min 86, L26 89-124.

## QA gate round 1 after the fix list (independent)
Tools / evidence: `/tmp/claude-0/s/949951425115/scratchpad/s22fix/qa1r/` (originals of the 3 edited files in `orig/`).
- qa22 whole film every frame (4273 probes) before the fixes: FLAGGED 0, page errors 0; after: whole film STEP 0.25 FLAGGED 0,
  L14-L15 and L31-L34 every frame FLAGGED 0, page errors 0.
- 111 stills (all 37 lines at 0.1 / 0.5 / 0.9, 540x960) looked at: luma night min 66, day min 94. Clips 360x640 24 fps of L0-L1,
  L17-L25, L30-L33 looked at frame by frame (contact sheets), no flash frame (python port of the qa22 flash check).
- Fix-list items verified: Long Man reads as a thin creature (segmented fingers, egg head in L18); bedrooms dressed; CLEAR YOUR DESK
  spelled right; Mayor keeps his top hat; DOWN glows readable in L26.

| # | line / time (s) | what | fix (file) |
|---|---|---|---|
| 1 | L15 52.8-56.3 'room' | the new friend's-room chest (0.86 m at x -3.25) stood 0.55 m inside the empty board; the lower-left tan loop swung into it, and the loop's bottom sank into the board's foot plank | world22.js DR.dad: 0.38 m nightstand-chest at x -3.585 (1.6 cm clear of the board), lamp / photo re-spaced, tie dropped, wall photo + clock moved into the free strip; buildEmptyLoops onBoard: lower hook row h*0.28 -> h*0.37 |
| 2 | L32 123.3-126.0 'tap' | the finger came straight down: in the tap lens it stood out of the top hat like a pole and the touch hid by his jaw | act3.js tapMayor: the finger from behind-above on the lens' right (fixed world axes of the tap lens), the tip on the outer ARM block top (the R6 shoulder); finger vs Mayor every frame: never inside (head 3.5 cm, arm 2.4 cm) |
| 3 | L33 126.1-130.1 | the three tight hooked fingers read as a garden rake; "slid away" barely moved | longman22.js tapArm: options `others` / `spread` (defaults unchanged); act3 passes a half-curled fanned claw [0.8, 1.0, 0.9] / 0.25 in L32-L33 and away 2.4 m / 1.1 s after 'the' |
