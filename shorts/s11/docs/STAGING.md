# s11 "RAINY MIA": staging (per line: action, poses, positions, contacts)

Companion to `docs/ASSETS.md` (sets, sizes, the fair map in ASSETS 5.7, town spots in 5.8). `#` = SCRIPT.md line,
`i` = engine index (# - 1). Coordinates are **frame-local** (TW = town at the origin, LR = FRAMES.LIV, FAIR = FRAMES.FAIR
with -Z = north into the corn, MALL = FRAMES.MALL, WED / BL = pockets). A character facing +Z has `rotY = 0`; facing the
corn (north, -Z) has `rotY = PI`. Times are line-relative unless marked. The camera acts (drift, snaps, crash-ins);
**characters hold clear poses while the camera moves**, and every action below is short and readable. Words never change.

## 0. Rules for every shot

### 0.1 Grounded, always
* Feet on a surface: ground y 0, sidewalk 0, a bale top (0.8 / 1.6 / 2.4), the pole's step (7.0), a peg (climb), a seat
  (`SitL` / `SitR`, chair `Sit`, bleacher `Seat_*`). Use `y = surface(x, z)` or the empty's y, never a guessed constant;
  never pass `p.float` to a grounded character. Every still: crop the feet; a contact shadow must touch the soles.
* Sitting on the ground (Mia 12-15, 24, 28, 35): the `sit` clip with the hips at y ~0.05 (her seat on the ground), legs
  forward on the ground (the clip's thighs are level: rotate the legs so heels touch y 0), hands resting on her knees or
  hugging the closed umbrella. Check the side view: no leg under the ground, no hips floating.
* A jump reads as a jump (crouch 0.2 s, arc with a shrinking shadow, crouch on landing). Nobody jumps in this story except
  the cheering winners (3, `cheer` clip, BG).

### 0.2 No T-poses, no arms-straight-out rests
Rest = the R6 `idle` clip (arms down, slight sway). Frozen poses are mid-gesture with bent intent. Arms never rest
horizontally sideways. R6 has no fingers: "finger raised" (11) = forearm raised forward-up; "pointing" = the `point` clip
or `p.point`. Arms crossed (SCRIPT 6) is impossible on R6: Daniel's smug pose is hands-on-hips (0.3).

### 0.3 Named poses (engine param sketches; tune with a 4-angle still and a 3x crop before use)
* **smug / hands on hips** (Daniel 6, 10): both arms down-out 0.35 roll, forward -0.15 (elbows back), arm ends touching the
  hip sides (gap 0.01-0.03), torso lean back 0.05, chin up (`headX` -0.1), face `dg_smug`.
* **shade the eyes** (searchers 20-22): right arm up-forward ~2.7 with roll inward so the arm end sits 0.05-0.08 in front of
  the forehead and above the eyes (never inside the head; check the side view), left arm down, torso turned toward the
  search direction, head slowly panning (`look: 0.4`).
* **crouch to her level** (Daniel 11, 36): the `crouch` clip (torso ~0.6 lower), knees forward, head at Mia's head height
  (~1.3).
* **coach arm** (Daniel 11): crouched, right arm forward-up 1.9, slight bend; left hand on his knee (arm down-forward 0.5).
* **hug** (36): Daniel `crouch`, Mia standing in front of him facing him, 0.32 apart (torso faces 0.02-0.04 apart, no
  overlap); Daniel's arms forward 1.35 with roll inward so the arm blocks lie on her **shoulders and upper back**, arm undersides
  0.01 above her shoulder tops; her arms forward 1.2 around his torso sides (gap >= 0.01 to his torso sides at x +-0.55 of his
  scale). Her head beside his (to his right shoulder side), her hair's back strands (s8 `miaHair` fix) clear of his arms by
  >= 0.02. Check front, back, both sides and top at 3x crop before the shot is used.
* **shrug** (Dad 23, Daniel 39): both arms forward 0.35, roll outward 0.4 (elbows out, hands open-low), shoulders up (torso
  scale y 1.0, use a torso pitch 0.05), head tilt 0.12.
* **holding an umbrella** (Mia, guests, Daniel 39): `hold` on the right arm at 1.1-1.3 (forearm forward-up), umbrella parented
  at the arm end `Grip`, with a counter-rotation so the shaft stays **vertical** whatever the arm angle; the canopy centre is
  over her head (offset <= 0.15 forward), canopy underside >= 0.05 above her hair. Closed umbrella: held hanging at her side
  (arm down, shaft angled 15 deg forward) or hugged to her chest (both arms forward 1.0, rolled in, the furled umbrella between
  her arms and chest with 0.01-0.02 gaps).
* **phone** (Daniel 15): `hold` right arm 1.2, `rm_phone` at the arm end, face `dg_phone`, `headX` 0.35 (looking down at it).
* **corn dog** (Daniel 17-20): `hold` right arm 0.9, `rm_corn_dog` at `Grip`, stick in the hand, sausage up-forward; he keeps
  it in 18-19 and puts it down on the tier-2 bale at 20; it lies there for the rest of the act (continuity).

### 0.4 Scales and heights
Daniel 2.14 (head top 2.14, cloud base 3.24); Mia x0.82 = 1.56 (cloud base 2.66; in the corn >= 2.7); Kyle x1.08;
Mom / Dad ~2.5 (base ~3.6). Mia on `gd_couch`: her `SitL` offset scaled by 0.82 (her hips on the seat 0.85; feet do not
reach the floor: legs hang over the seat front, that is right for a 6-year-old).

### 0.5 Contacts and clearances (QA every still)
Nothing through anything: limbs vs bodies and furniture, umbrellas vs hair and arms, the corn dog vs the hand, hats vs hair
(hair hidden under the straw hat and the guard cap), **rain vs heads and canopies** (ASSETS 6.1), corn vs bodies and the
lens (ASSETS 6.3), clouds above heads, never in them (cloud bottom >= 0.9 above the head top in every frame, also while it
lags). No camera inside geometry (corn clumps within 0.6 of the lens are hidden).

---------------------------------------------------------------------------------------------------------------------

## 1. Per line

### ACT 1: the rule (i 0-12)

**#1 (i0) "In this town, when you cry, a little cloud rains on you. Only on you."** TW `day`. THE HOOK: one unbroken
5-6 s shot from frame 1 (covers this line and the head of #2 if the timing needs it). Daniel at (4.0, 0, 40) on the east
sidewalk, facing the camera 3/4 (`rotY` -0.4), idle, `dg_c_neutral` -> `dg_c_sus` (side-eye). A crying kid (crowd kid,
0.92) at (4.0, 0, 41.3), 1.3 u to his right, standing, head down, `c_cry`, both arms down-forward 0.3 (shoulders hunched),
an S cloud raining on the kid only; the puddle grows at the kid's feet. Frame 1 = Daniel and the kid at medium-wide, the
cloud just in frame; the camera drifts up and slightly right so the rain column and its hard edge (0.3 from Daniel's
shoulder) read; on "Only on you" Daniel takes **half a step left** (walk 0.35 u, 0.5 s) and looks up at the cloud, still dry.
No cut until the end of the line.

**#2 (i1) "Weddings need umbrellas. The onion farmer wears a raincoat."** (a) WED `day`: the couple under the arch at the
aisle head (groom left, bride right, 0.45 apart, both facing the guests' side 3/4), one white umbrella held by the groom
(right arm `hold` 1.25) covering both, two S clouds above it raining on it, both `c_cry_smile`. Guests seated on the chairs
(`sit`, hips on `Sit`, feet on the lawn), each holding an open umbrella (colours varied), ~half with S clouds over them,
faces `c_cry_smile` / `c_tears`. One guest dabs eyes (left arm forward-up 2.0, arm end 0.06 in front of the face). Cut on
"The onion". (b) ON `fairDay` (farm corner): the farmer at the farm table, facing camera 3/4, yellow raincoat hood up,
`bt2_knife` in the right hand (`hold` 0.9), chopping (arm dips 0.12 u at 2.5 Hz, knife stops 0.01 above the board), onions on
the board, his S cloud raining on his hood, face deadpan `c_tears` (streaming but calm). Wide-medium; no hand close-up.

**#3 (i2) "When Kyle's team lost, it thundered over the bleachers."** BL `day`. Red block (section 1, rows 2-4): Kyle in the
middle of row 3 seated, slumped (torso pitch 0.25, head down), `c_wail`; 6 teammates seated around him sobbing (`c_cry`,
`c_wail`), two with hands on heads (both arms up-forward 2.6, rolled in, arm ends on the head top +0.02). One `Cloud_T` over
the block (base 1.4 over the highest head), heavy rain; on "thundered" the `Bolt` flashes (THE ONE SHAKE could go here if
the edit wants it on the thunder; else on #33, the pop: pick one). Blue block (section 2): fans in blue standing, `cheer`
clip, faces `c_happy`, in sun. The camera favours Kyle.

**#4 (i3) "Lost kids are easy to find. Just look for the cloud."** MALL `day`. The lost kid crouched (`crouch` clip) between
two racks (racks 1.6 apart, the kid in the gap, 0.25 from each rack's shirts), `c_cry`, an S cloud poking up over the racks
(cloud base ~2.3, rack top 1.5). The guard walks along the concourse (walk), stops on "look", sees the cloud, points at it
(`point`, head looking up at the cloud), face `c_gasp` -> `c_happy`. The kid is not seen in the first half (hidden by racks),
then the camera cranes over the racks to find him under his cloud on "the cloud".

**#5 (i4) "In this town, you always know who's sad. Just look up."** TW `day`, the street wide from (0, 6, 30) toward z 80,
then the camera tilts up. 6-8 people walk (walk clip, different speeds and directions on both sidewalks); three have S clouds:
a kid (`c_cry`; an optional dropped ice cream cone at his feet), an old
man walking slowly (`sadwalk`), a teen. On "look up" the camera tilts to the three clouds against the blue.

**#6 (i5) "I'm Daniel. I haven't cried since I was five. Driest kid in town."** TW `day`, square south half (6, 0, 14).
Daniel hands-on-hips (0.3), chin up, `dg_c_smug`; the camera low (e -10) so the clear blue sky above him is big. Behind him
(10 u) a passer-by walks through under a cloud (contrast). On "Driest kid in town" he gives a tiny smug nod (head 0.08).

**#7 (i6) "My sister Mia is six, and she cries at everything."** LR `day`. Mia seated on the couch `SitR`, facing the TV,
`c_wail`, both arms down-forward 0.4 (hands in her lap), her S cloud raining on her; the puddle on the cushion beside her
hips grows (`rm_puddle` on the seat top). Her duck umbrella (closed) leans against the couch arm (its tip on the floor, its
shaft touching the arm top, no penetration). Daniel on `SitL` at the dry end, leaning away (torso roll -0.08), `dg_c_sus`.

**#8 (i7) "Spilled juice. Sad songs. Dog food commercials."** LR `day`, three quick set-ups, cuts on each phrase (or one
move across the room if the timing is too short: shotlist decides). (a) Mia standing at the coffee table, the juice box lying
on its side on the table top, `rm_juice_spill` there, Mia `c_cry`, S cloud just forming. (b) Mia standing by the side table
with `rm_radio` (its speaker pulsing), arms down, head tilted, `c_tears`, S cloud. (c) Mia on the couch facing the TV
(the ad on screen), `c_wail`, **B cloud downpour**, the cushion puddle big. Daniel's laugh is in the voice only; he is not
needed on screen (if used, on `SitL` dry, shaking his head).

**#9 (i8) "She's always soaked, so she carries a duck umbrella."** TW `day`, west sidewalk, Mia walks from z 70 toward the
square (walk clip, x0.82 stride), duck umbrella open (0.3 hold), her S cloud raining on the canopy, drips off the rim around
her; `c_neutral` (used to it). Two dry kids pass her the other way. The school is in the far BG.

**#10 (i9) "I call her Rainy Mia."** TW `day`, a house path at (-6, 0, 51). Daniel (left, facing her 3/4) pointing at her
(`point`), `dg_c_grin`; Mia (right, 1.6 from him) under her open umbrella and cloud, glaring at him (`c_angry`), left arm
down. The cloud keeps raining on her umbrella.

**#11 (i10) "I always tell her, 'Be brave. Brave kids don't rain.'"** Same spot. Daniel crouches to her level (0.3 s),
coach arm up (0.3), `dg_c_talk`; Mia faces him, umbrella closed now (held at her side), and nods twice (head 0.15) on
"Brave kids don't rain", `c_brave`; her cloud shrinks to W and fades by the line end (she is taking it in).

**#12 (i11) "One day, she fell off her bike and skinned her knee."** TW `day`, east sidewalk z 58 -> 63. Mia rides `cl_bike`
(`pedal`, no helmet), wobbles (bike roll +-6 deg at 1.5 Hz), at 60 % of the line the front wheel hits the
kerb edge and the bike tips right: swap to `cl_bike_down` lying on the sidewalk, Mia lands sitting on the sidewalk beside it
(a 0.35 s fall: `fall` clip blended into `sit`; her hips at y 0.05, legs forward), the knee scrape decal appears. No impact
shake (the shake is saved for the climax). Wide-medium.

### ACT 2: the knee, the fair, the missing cloud (i 12-25)

**#13 (i12) "Her lip shook. She bit it and whispered, 'Brave kids don't rain.'"** TW `day`, medium on Mia sitting on the
sidewalk (camera at her height, 2.6 u, slightly from the side so her face and the space above her show; NOT a face close-up).
"Her lip shook": `c_lipshake` (flip with `c_worried` at 6 Hz for 0.6 s), a **W cloud forms** 1.1 over her head (0 -> 0.6
scale). "She bit it": `c_squeeze`, shoulders up (torso pitch 0.08), arms forward-down 0.8 rolled in, arm ends at the knee fronts
(gap 0.01): hugging her knees. "whispered": head down 0.1; **the wisp fades** (0.6 s). Bike lying behind her.

**#14 (i13) "Not one drop."** TW `day`, the camera high and wide (crane up to ~8 u, looking down the street); Mia small on the
sidewalk, clear sky and dry ground around her. She holds still (c_squeeze -> c_brave).

**#15 (i14) "She looked up for a 'good job.' I didn't notice."** TW `day`. Mia sitting, looks up (`headX` -0.35) toward
Daniel, `c_hopeful`; Daniel walks past along the sidewalk 1.2 u from her (walk), phone pose (0.3), `dg_phone`, does not turn
his head. After he passes (60 % of the line) her face drops to `c_sad`, head lowers. The pause after this line (0.5 s) holds
on her.

**#16 (i15) "Then came the fall fair, and the giant corn maze."** FAIR `fairDay`. Crane establishing from high over the
midway (~25 u up, behind z 60) moving north: the ferris wheel turning, stalls, lanterns, crowds milling (walk / idle,
8-12), the gate sign, and the corn sea filling the top two thirds of the frame to the hills (shows "giant"). The family
(Daniel holding Mia's hand, Mom, Dad, Kyle) small, walking toward the gate.

**#17 (i16) "I let go of her hand to grab a corn dog."** FAIR `fairDay`, wide-medium at the corn dog stall. Daniel
(-10.5, 0, 8.5) and Mia on his left (-11.4, 0, 8.6) hand in hand: Daniel's left arm down-out 0.25, Mia's right arm
forward-up 0.6, their arm ends meeting (0.02 gap, no overlap; wide-medium only). On "let go" his arm swings back down and he
steps to `Counter` (walk 1.2 u), the vendor hands him a corn dog (vendor's arm forward 1.2; the corn dog moves from the
vendor's `Grip` to Daniel's at the 0.1 s overlap). Mia stays, holding her closed duck umbrella with her left arm, looking
at the corn (head turned north).

**#18 (i17) "I turned around. She was gone, into the corn."** FAIR `fairDay`. Daniel turns (rotate 160 deg over 0.4 s,
corn dog in hand), `dg_c_shock`; the spot where Mia stood is empty; behind it at (-8, 0, 0) a group of corn clumps sways
and settles (ASSETS 6.2). Camera over his shoulder to the swaying gap.

**#19 (i18) "The sun was going down."** FAIR `fairGold`, wide over the corn toward the low sun (north-west), the hay stack
small at frame right, a few heads turning. Nothing moves but the corn and the wheel.

**#20 (i19) "Everybody climbed the hay bales, looking for her cloud."** FAIR `fairGold`, wide on the stack. Positions
(stack empties): tier 3: Daniel `Stand_T3_2` (centre), Dad `Stand_T3_1`, Mom `Stand_T3_3`; tier 2: Kyle `Stand_T2_2`, two
fair people `Stand_T2_1`, `Stand_T2_4`; tier 1: two more `Stand_T1_*`. First 1.2 s: Kyle and one fair person **step up** from
tier 1 to tier 2 (a step: `walk` lift 0.8 over 0.45 s with the foot landing on the bale top, not a float). Then everyone
shades their eyes (0.3) facing north, heads panning slowly at different phases. Daniel's corn dog lies on tier 2 by his
feet (continuity). All feet on bale tops; crop to check.

**#21 (i20) "She cries at dog food commercials. She'd be pouring."** MZ `memory` (imagined): a high wide over the corn,
Mia standing in a row (cloud base forced 2.7), `c_wail`, a **B cloud downpour** easy to spot from far. 1.5 s, then (shotlist)
back to Daniel on the stack saying it confidently (`dg_c_talk`, pointing out over the field).

**#22 (i21) "Nothing. Not one cloud over the field."** FAIR `fairGold`, POV from the stack top (eye 4.2), slow pan across the
corn sea under a clear gold-orange sky: no cloud anywhere. Then a reverse on the row of searchers lowering their hands
(`c_worried`).

**#23 (i22) "Dad said, 'Maybe she's not scared.'"** FAIR `fairGold`, on tier 3: Dad facing Daniel 3/4, shrug (0.3),
`c_talk` -> `c_worried_open` (half-relieved); Daniel beside him (1.0 apart), listening, `dg_c_worried`.

**#24 (i23) "But she's six, and alone in the corn."** FAIR `fairOrange`: Daniel's medium, worried (`dg_worried`), looking
out. Then MZ `fairOrange`: Mia sitting on the ground in a row (0.1 sitting on the ground), hugging her closed duck umbrella
(0.3), `c_worried`, corn walls towering 1 u from her on both sides, no cloud. Camera low in the row (keep 0.6 clear).

**#25 (i24) "The sky went orange. Then pink."** FAIR, very wide from behind the stack (searchers in silhouette-but-lit
against the sky, small), the look blending `fairOrange` -> `fairPink` across the line (on "Then pink"); the ferris wheel
lights come on. Nobody moves except head pans.

### ACT 3: the twist, the yell, the cloud (i 25-38)

**#26 (i25) "'Once it's dark,' the maze man said, 'nobody sees a cloud till morning.'"** FAIR `fairPink`, at the gate. The
maze man at (1.8, 0, 1.2) facing Daniel (who stands at (3.0, 0, 3.0), facing him), serious (`c_neutral` -> `c_talk`), one arm
gesturing at the sky (right arm up-forward 2.2) on "dark", then down. Pink sky behind the sign. Bright.

**#27 (i26) "Then I remembered her knee. She wasn't not scared."** TW `memory` flashback: the #13 sidewalk set-up (Mia
sitting, `c_squeeze`, clear sky, no cloud), 1.2 s, warm grade, the same camera as #13 (a callback). Then FAIR `fairPink`:
Daniel on the stack, eyes widen (`dg_c_shock`), head lifts 0.1.

**#28 (i27) "She was being brave. Because I told her to."** MZ `fairPink`: Mia in the corn (sitting, hugging the closed
umbrella), `c_squeeze`, lips moving (whispering: `c_talk` flips at 4 Hz, small), shoulders shaking 0.02; the camera looks
down at her from 3 u up so the pink sky shows in the corn opening above her: **clear, no cloud**.

**#29 (i28) "There was no cloud because of me."** FAIR `fairPink`: Daniel sits down on tier 3's front edge (hips on the bale top 2.4,
legs hanging over tier 2's step; add a `Sit_T3_2` empty), head down, `dg_c_sad`, arms on his knees (0.3
arms forward-down 0.7). The others still searching around him. Pause 0.6 s holds here.

**#30 (i29) "I climbed the scarecrow pole, the highest thing in the field."** FAIR `fairPink`, WIDE (no hand close-up).
Daniel walks from the stack to the pole (2 s), then **climbs**: `climb` clip, his root rising peg by peg (one peg = 0.45 u per
half-cycle, feet on the pegs, the stride locked to the peg pitch), from the ground to the step (7.0) in ~3 s, then steps onto
the board (a step-up, not a float). Sunset behind. Family small on the stack, turned to watch.

**#31 (i30) "I yelled as loud as I could, 'MIA! YOU'RE ALLOWED TO CRY! IT'S OKAY TO RAIN!'"** FAIR `fairPink`. Daniel on the
step at the board centre, facing north over the corn, left arm up to the scarecrow's `ShoulderL` (arm end on its shoulder,
0.01 gap), right arm forward-up 1.6 (cupped, no hand close-up), torso pitched forward 0.12, head forward, `dg_scream` for the
whole yell (it is said in three bursts: on each burst the torso pumps 0.05). The camera low-angle from the stack side, then
from behind him looking over the corn. Feet on the board (crop to check).

**#32 (i31) "For a second, nothing."** FAIR `fairPink`, very wide: Daniel tiny on the pole, everyone frozen on the stack
(idle with `calm: 1`, no glances), the corn sway paused. Hold (0.6 s pause after).

**#33 (i32) "Then, way off left, a tiny gray cloud popped up over the corn."** FAIR `fairPink`, from behind and above
Daniel's right shoulder looking north (he is in the right third of the frame), the corn sea, the pink sky: far left a **grey
cloud pops** (0.25 s scale pop with overshoot) over the clearing (-34, -40), rain starts. Crash-in toward it; **the one
shake** on the pop if not used at #3. Then the stack: everyone points left (`point`, faces `c_gasp`), Daniel on the pole points
too.

**#34 (i33) "We ran straight to it."** MZ `fairPink`, inside the run row: Daniel in front, then Kyle, Dad, Mom (1.6 apart), all
`run`, toward camera then past it (the camera tracks backward / then whip-pans after them); corn clumps near the path lean
away as they pass (ASSETS 6.3). The cloud visible over the corn ahead (at the row's end). Daniel climbed down off-screen
(no shot of the descent needed).

**#35 (i34) "She was under it, soaked and sobbing. 'I was being brave, Danny.'"** MZ clearing `fairPink`. Mia sitting at
the clearing centre (-34, 0, -40) facing the arrival side (east), soaked tint, `c_wail` -> `c_tears` on her line, the B
cloud (base 2.7) pouring on her, the puddle around her (r 0.8), the duck umbrella **closed, lying on the ground** beside her
(its whole length on the ground, 0.3 from her hip). Daniel bursts in from the row mouth (run -> stop 1.2 from her),
`dg_c_shock` -> `dg_c_sad`. Medium-wide, the corn walls and the sky framing them.

**#36 (i35) "I hugged her. 'You don't have to be brave for me.'"** MZ clearing. Mia stands up (0.5 s: sit -> stand). Daniel
crouches and hugs her (0.3 hug; everything checked). Her rain falls on both (on him: his head and shoulders inside her column
get rain and the damp tint). Medium-wide, side 3/4 so both faces read (Mia `c_cry`, Daniel `dg_c_sad` -> `dg_c_tears`).
The family arrives at the row mouth in the BG at the end (small, out of focus is not a thing: just far).

**#37 (i36) "And for the first time since I was five, a cloud opened over me."** MZ clearing. Daniel stays crouched with
his arms still around her for 0.4 s, then lifts his head; `dg_crumple`; **his S cloud forms** over him (base 2.7: he is
crouched in the corn) and starts raining. Mia leans back from the hug (0.2) and looks up at it, `c_gasp`, then smiles through
tears (`c_cry_smile`). The camera tilts up from them to the two clouds. Hold 0.5 s.

**#38 (i37) "Dad says it rained there for an hour. Two little clouds, side by side."** FAIR `fairPink`, high wide from the
stack side or a crane over the corn: **two clouds side by side** over the clearing raining; Dad, Mom and Kyle stand at the
clearing's edge (tiny), Dad with his arm around Mom (wide only). Gentle drift. Hold 0.6 s.

**#39 (i38) "People still call her Rainy Mia. Now they call me Rainy Danny too."** TW `day`, next day, west sidewalk z ~76.
Mia walking with her **open** duck umbrella under a small happy drizzle (S cloud, `c_happy`); Daniel walking beside her (1.2
apart) with his matching duck umbrella (x1.15) **closed** in his right hand; on "Rainy Danny" a passing kid points at him
(`point`, `c_grin`) and Daniel stops, **shrugs** (0.3) and smiles (`dg_happy`). End on the two of them, bright day.

---------------------------------------------------------------------------------------------------------------------

## 2. Risks to check first (in this order)
1. **Rain through heads / canopies** (every cloud line): the rain floor code (ASSETS 6.1) before any shot.
2. **The hug (36)** and the hand-in-hand (17): clearance stills before the shots are built.
3. **The climb (30)**: the `climb` clip against the pegs; feet on pegs at 3 sample times.
4. **Mia sitting on the ground** (12-15, 24, 28, 35): hips and heels on y 0, her hair (s8 fix) not through her back or legs.
5. **Bright sunset:** every `fairPink` still has mean luma >= 65 and reads pink-gold, never dusk-blue.
6. **The pop reads from the pole (33):** grey vs pink, left of frame, at 66 u.
7. **Corn vs lens / bodies** (24, 28, 34-38).
