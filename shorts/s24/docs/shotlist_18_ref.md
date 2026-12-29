# #18 "Don't Move When The Music Stops" shot list

- **Runnable:** `web/test/sl18.js` (`TEST=sl18`). It replaces `T.SUB[i]` and `T.SHOTS[i]` for all 38 lines. Every cut and every beat is
  keyed `W(line,'word')` (or `'word#n'`, the n-th occurrence, 0-based) against `build/timing.json` (Piper placeholder: 38 lines, 123.66 s).
  There are no absolute seconds anywhere, so the user's own recorded voice only needs a new `timing.json`. Re-render the stills with
  `OUT=<dir> FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s18frost/shotlist/shots18.js` (one chromium, 540x960; `SEGS=1,5,..`
  for a subset), or `STILLS=<dir> SHOTS=<lines> FRAC=0.5 TEST=sl18 node src/render.js stills 540 960`. Clips:
  `TEST=sl18 T0= T1= node src/render_range.js video 360 640 24`.
- **Format reference:** `docs/shotlist_17_ref.md`. The story is `stories/r12/s18` (the words are unchanged). Staging follows
  `docs/STAGING.md` (town layout, park spots P0-P5 / C1-C3 / G1, per-line staging, the music-cut beat); deviations are listed in section 4.
- **Acts:** act1 = L0-L12 (0.15-41.28), act2 = L13-L25 (41.84-82.06), act3 = L26-L37 (82.52-123.06).
- **Totals (final run, stills in `/tmp/claude-0/s/949951425115/scratchpad/s18frost/shotlist/final/`):**
  - 64 shots. Median 1.79 s, mean 1.94 s, shortest 0.67 s (S16, the curb insert on "everything"), longest 3.82 s (S59, the wagon
    reunion, one shot on purpose).
  - 17 crash-ins and 20 pushes (section 5). 8 music-cut settle beats (section 1.2).
  - Page errors 0. Day stills: luma min 90 (S57, golden hour); every fday/froom/fflash still is >= 100. S64 (the night cherry) is 22 on
    purpose (fdark).
  - Contact sheets: `final/sheet_1.jpg` .. `final/sheet_4.jpg` (16 shots each, label = shot, line, length, luma).

## 1. Global rules

### 1.1 Camera (#15 + #13 + #17 grammar)
- **fov 85; the camera is never still.** Every sub-shot has an eased drift (`D0` medium, `DF` far, `DD` close, `DS` street/far-look with
  almost no crane, `DT` tiny for the bathroom mirror). The install loop clamps the lens to ground + 0.35 m after `cam()` and logs every
  segment (`SL18 <line><tag> t P L`).
- **Cuts:** on sentence starts only (the cut lands 0.04 s before the word). The gap before a line's first word belongs to the previous
  segment and is staged + lensed by the line that owns that tag (copied from sl17). L14 'face' runs on into L15 (`cont`).
- **Crash-ins** on the peak words: SCOOP (x4 spoken + "scooped"), PLUG (x3), CRUNCH, glasses (x2), plus freeze / takes / unplugs / tipped
  / yanked / truck (section 5). The plug hero (L3) is a crane, not a crash, so the plug arrives whole in frame on "plugged".
- **Framing:** eyes in the top 30-45 % of frame; named faces 15-35 % (S25 bee-on-glasses, S30 Mia's lip and S48 the red lenses are the
  deliberate close exceptions); otherwise zoomed out, characters + the street readable.
- **Hook:** frame 0 is mid-action (L0 S01): the truck is already parked at P0, eyes lit, engine idling, the red circle on the north walk
  over a kid frozen on one foot, Daniel + Mia frozen behind him, the lens already pushing.

### 1.2 The music-cut beat (the park comes first, always)
- **Rule:** the music never stops while the truck drives, so every cut of the music is preceded by a SHOWN park (dip + bounce, `F.park`),
  and the music cuts on the park + ~0.25 s. On the cut the lens stops dead (constant move -> `settle()` -> 0.3 s hold), then pushes slowly
  in while the red light sweeps. Eyes flick on 0.3 s after the park.
- **Where:** L4 'park' (P0, on "parks"), L12 'stop' (P2, the cut on "The"), L14 'park' (P3, on "stop"), L16 'bal' (P4, on "stop"), L18
  'xwalk' (P5, on "parked"), L24 'park' (C1, on "stop"), L26 'park' (C3, on "stop"), L36 'knob' (the gag: Mia turns the knob off, the
  same dead stop + push on frozen Dad).
- **The one exception:** L30 (silence WHILE DRIVING) does not stop: the truck is moving, so the lens keeps tracking it. That is the payoff.

### 1.3 Continuity (hard rules)
- **No UI except the one-word lower-case caption.** No text pops, counters, title cards, labels or icons. In-world text is the set:
  MR. FROSTY / SOFT SERVE livery, the "220" socket plate, the BEST STATUE plates and banner (L7), the FREE sign on the new truck, the
  "MUSIC" plate under the knob (L35-36).
- **Daniel's glasses are always on** (the bee sits on them in L14, the scoop sniffs them in L25). Faces upright. Feet on the ground
  (`SET.gy` / `groundFeet`); freezes are plausible held poses (one leg, mid-sprint, mid-sneeze, mid-lick).
- **Truck positions:** park spots via `SET.T18.park(k)`: P0(-22,2) hook + L4, P1(-40,2) paperboy flashback, P2(6.5,2) L2-L3 hero + L8 curb
  + L11-L13 hopscotch, P3(26,2) bee, P4(44,2) balloon, P5(56.4,2) crosswalk, C1(97,-18) L24-L25, C3(97,-62) L26-L34, G1(6.5,2) the new
  truck. Town frame `tw(x,y,z)`: x east, z south; the truck drives east in the south lane; north walk z -6.6..-4.
- **The cone is one prop:** plopped on the road at `at(C3, 2.6, 0, -0.3)` in L32, cracked there in L33-L34 (`CONE3`).
- **Mia's props:** balloon (L16 lost -> L33 back in her hand), wagon (L23-L34, Dad lands in it in L34), the yanked plug in her fist from
  L29 to L32 (`kidsHeld`).

### 1.4 Crowds
- L0 / L27 mental image: v28 + v33 on one foot, the jogger, v12 on the south walk, Daniel + Mia, all frozen.
- L1: the paperboy + a neighbour (v9) waving from a porch.
- L30-L32: Grandma (sneeze freeze), the jogger, v28, v33 frozen along Maple Ave.
- L35-L36: five kids in the queue on the south walk (t1, v4, v9, t4, v20).

### 1.5 Sound (documented, not built)
- **Voice** over the jingle, which sits ~10 dB under the voice. Soft cut thump on every cut.
- **The jingle is the clock:** it plays whenever the truck drives and HARD-CUTS on every park (+0.25 s, section 1.2); it comes back on
  "music" (L13, L25), "jingle" (L22, L28, cruelly bright in L22). Engine idle + the cherry motor whirr in every silence.
- **SHHK-PLONK** on every spoken SCOOP (L15, L17, L19, L21) and the unspoken snaps (L1 paperboy, L2 pigeon); a puff + sprinkle patter
  after each. Pigeon flap (L2, L33), bee buzz (L14-L15, L33), balloon string slip (L16), orange bump-bump (L19), bag thud (L21).
- **The plug:** a fat electric pop + the jingle dying mid-note on "Yanked" (L29); then silence WHILE DRIVING (L30): only tyres + motor.
- **L31** a long servo creak on "turned"; **L32** CRUNCH + folding-chair clacks, a tiny plink on "cone"; **L33** an eggshell crack.
- **L37:** the soft jingle under "So if you ever hear...", hard cut to total silence on "stops", the whispered "don't move." over
  silence, 0.5 s of silence to black.

### 1.6 Looks (defined in `sl18.js` on top of `world18.js`)
- `fday` (the town day), `froom` (interiors), `fflash` (L1 paperboy flashback: fday, saturation 0.72, exposure 1.12), `fmem` (L27 memory
  + mental image: saturation 0.35), `fgold` (L33-L37 golden hour), `fdark` (L37 final cherry, night).

## 2. The shots
Each shot line: shot, cut word (time on the Piper track), length, still luma at 50 %, lens / content, beats. Lens notes give the town
coordinates `tw(x,y,z)` or the helper used (`frOn` = bbox framing of named characters, `faceL` = face lens from the nose direction,
`settle` = the music-cut beat).

### ACT 1 (L0-L12)

#### L0 · 0.15-4.68 (4.53) · "In this town, when the ice cream truck's music stops, you freeze. Because if you move... the truck takes you."
- **Understand:** the rule, the monster, the stakes, in one picture.
- **Set/look:** Main Street, north walk by P0, fday. The truck parked (eyes lit, idle), the red circle sweeping kid -> east -> west.
- **Shots:**
  - S01 @0 (0.00), 3.13 s, luma 155. THE HOOK: elevated over the north fence tw(-16.6,2.9,-9.4) -> tw(-20.5,1.1,1.0): the frozen one-leg
    kid in the red circle in the foreground, Daniel + Mia frozen behind him, the parked truck beyond. A 10 % push from frame 0; crash-in
    0.4 on "freeze".
  - S02 W(0,'because') (3.13), 2.14 s, luma 139. From the road tw(-13.5,2.2,-0.5): the scoop arm unfolds and hovers over the frozen kids
    (miss: nobody moves). Crash-in on "takes".
- **Sound:** idle + cherry whirr, no jingle (it has already stopped). A low servo whine as the arm unfolds.

#### L1 · 5.24-8.10 · "The paperboy waved once. All we found was his cap. And sprinkles."
- **Set/look:** fflash, P1, south kerb.
- **Shots:**
  - S03 @0, 1.13 s, luma 150. The paperboy by his bike waves back at a neighbour (v9) INSIDE the red circle, the scoop shadow on him; the
    SNAP at "once" + 0.22. Push on "waved".
  - S04 W(1,'all'), 2.38 s, luma 146. Low on his red cap in a puddle of sprinkles by the bike; tilt down onto the puddle on "sprinkles"
    (a few still falling).
- **Sound:** a wave "hey!", SHHK-PLONK just after "once", sprinkle patter.

#### L2 · 8.76-12.03 · "When the music stops, the cherry light spins. Anything moving in its light gets scooped."
- **Shots:** S05 @0, 3.63 s, luma 153. One shot, low at the front-left wheel at P2: tilt up the cone on "cherry", the cherry spins up on
  "spins" (the circle races round), the 3-joint arm unfolds; on "anything" the lens swings to a pigeon in the circle; it takes off on
  "moving"; crash on "scooped".
- **Light:** `F.spin` from "spins", then on the pigeon.

#### L3 · 12.39-14.46 · "Its music comes from one speaker. Plugged into the side."
- **Shots:** S06 @0, 2.53 s, luma 133. THE PLUG HERO (by 0:15): a crane down the truck's street side from the brass horn along the coiled
  cable to the big yellow plug in its "220" socket box; arrives on "plugged" (13.75), holds with a 4 % push.

#### L4 · 14.92-18.01 · "And the music never stops while it drives. It always parks first. Always."
- **Shots:**
  - S07 @0, 0.94 s, luma 133. Tracking alongside the truck driving east with the jingle (the lens rides with it).
  - S08 W(4,'it'), 2.81 s, luma 137. The truck brakes into P0 and PARKS on "parks": dip + bounce, the jingle cuts, the eyes flick on.
    MUSIC-CUT BEAT: `settle` at parks + 0.35 (dead stop, 0.3 s hold, push) through "Always".

#### L5 · 18.67-21.05 · "Joggers freeze on one leg. Grandma, mid-sneeze."
- **Shots:**
  - S09 @0, 1.10 s, luma 157. The jogger frozen on ONE leg just outside the circle edge, full body 3/4. Push on "leg".
  - S10 W(5,'grandma'), 1.52 s, luma 128. Grandma on her porch mid-sneeze, face going red, waist-up. Push on "midsneeze".

#### L6 · 21.29-23.17 · "Dad froze mid-shave. Half a beard for a week."
- **Set/look:** froom.
- **Shots:**
  - S11 @0, 1.00 s, luma 163. The bathroom from the mirror (`MAP.Bath18Cam`): Dad frozen, razor mid-cheek, half the beard + foam. Push.
  - S12 W(6,'half'), 1.12 s, luma 153. The breakfast table from its east end: Dad seated with half a beard, Mom + Mia + Daniel standing,
    staring.

#### L7 · 23.41-25.79 · "Our trophies say "Best Statue." Our dog wears a seatbelt."
- **Shots:**
  - S13 @0, 1.36 s, luma 126. The school trophy case (`MAP.School18Track`), a lateral dolly; the BEST STATUE banner + plates (in-world).
  - S14 W(7,'our#1'), 1.38 s, luma 119. Our lawn, low at dog height: the dog clicks his seatbelt on the doghouse post on "seatbelt" (push).

#### L8 · 26.15-28.28 · "I'm Daniel. And my little sister Mia unplugs everything."
- **Shots:**
  - S15 @0, 1.70 s, luma 164. The kitchen: Daniel (glasses, blue hoodie) waves at the lens; Mia at the toaster yanks its plug on
    "unplugs" (crash-in on her fist, the toast sinks dead).
  - S16 W(8,'everything'), 0.67 s, luma 152. Quick insert at the P2 curb over the kids' shoulders: Mia staring at the truck's yellow plug
    across the road, Daniel pulling her back by the collar.

#### L9 · 28.52-30.85 · "Dad's TV, mid-game. "MIA, THE PLUG!""
- **Shots:** S17 @0, 2.57 s, luma 133. The living room: Dad cheering on the couch, the TV goes black on "mid-game", Mia at the wall
  socket with the plug up, grinning; crash-in on "plug".

#### L10 · 31.09-33.60 · "The blender. Smoothie on the ceiling. "MIA, THE PLUG!""
- **Shots:**
  - S18 @0, 1.58 s, luma 169. Kitchen from the counter corner: Mom at the blender, Mia yanks the cord, the lid pops; the lens whips up to
    the ceiling splat on "on".
  - S19 W(10,'mia'), 1.49 s, luma 164. Mom dripping pink (screaming), Mia's grin, both turned to the lens; crash-in on "plug".

#### L11 · 34.16-36.83 · "Today, it parked by our hopscotch. Mia was on one foot."
- **Shots:** S20 @0, 3.03 s, luma 161. The north walk from the west tw(-3.4,1.3,-6.3): Mia hopping on square 7 on ONE foot, Daniel
  beside her; across the road the truck pulls in and parks at P2 on "parked" (+0.12; the jingle still plays, it cuts on L12's first
  word). Push on "mia".

#### L12 · 37.19-41.28 · "The music stopped. She wobbled. The light swung over. She tipped onto my shoulder... and stopped."
- **Shots:**
  - S21 @0, 2.43 s, luma 134. THE CUT on "The": the lens on the street tw(2.0,1.45,-1.4) drifting east stops dead (music-cut beat), the
    frozen 2-shot; Mia wobbles on "wobbled", the red circle swings across the north lane on "swung", the arm unfolds overhead.
  - S22 W(12,'she#1'), 2.22 s, luma 138. Closer 2-shot (`frOn` mia + dan + the circle point): she TIPS onto Daniel's shoulder (his feet
    planted), crash-in on "tipped"; the circle's edge stops ~0.3 m short of her foot on "stopped".

### ACT 2 (L13-L25)

#### L13 · 41.84-44.34 · "The light swept past. Then... music. We breathed."
- **Shots:** S23 @0, 3.15 s, luma 142. One shot from the south, the hopscotch in the foreground: the red circle slides OVER both (faces
  lit red, total stillness) and away on "swept"; on "music" the light goes out, the arm folds back and the camera starts moving again
  (pull back + orbit); both exhale on "breathed".

#### L14 · 45.00-47.67 · "Next stop, a bee sat on my glasses. The light hit my face."
- **Shots:**
  - S24 @0, 0.85 s, luma 152. From behind Daniel on the north walk tw(29.8,1.75,-7.0): the truck parks at P3 on "stop", music-cut beat.
  - S25 W(14,'sat'), 1.00 s, luma 120. `faceL` 3/4: the bee lands on his glasses and sits still; crash-in on "glasses".
  - S26 W(14,'the'), 1.75 s, luma 143. Close on his face (`faceL` 0.17), the red light hits it on "hit" (push); runs on into L15: "My eye
    watered" (the tear face), push on "eye".

#### L15 · 47.91-50.88 · "My eye watered. The bee flew off. SCOOP. An inch from my nose."
- **Shots:** S27 W(15,'the'), 2.84 s, luma 154. Profile 2-shot from the nose direction: the scoop head hovers; the bee lifts off on
  "flew"; crash-in on "scoop" as it snaps shut an inch from his nose and HOLDS there until "nose" + 0.45 (then folds); sprinkles patter
  on his shoes; push on "nose".

#### L16 · 51.44-53.84 · "Next stop, Mia's balloon slipped. It floated into the light."
- **Shots:** S28 @0, 2.65 s, luma 147. P4: Mia on the walk with a cone + her red balloon, the truck parks behind on "stop" (music-cut
  beat); the string slips on "slipped", the balloon floats up into the red light on "floated", the lens tilts up with it.

#### L17 · 54.08-56.58 · "SCOOP. Gone. Her lip shook. She couldn't even cry."
- **Shots:**
  - S29 @0, 1.02 s, luma 153. SCOOP just above her pigtails (crash-in, the array form `[17,'scoop']` because the word starts the line),
    the balloon gone, a puff of sprinkles over her.
  - S30 W(17,'her'), 2.14 s, luma 150. Mia close (tight on purpose): the trembling lip, eyes full; slow push to "cry".

#### L18 · 57.24-59.13 · "Then it parked while Dad was crossing the road with groceries."
- **Shots:** S31 @0, 2.13 s, luma 145. The north-walk corner by the crosswalk tw(68.3,2.3,-5.6), the kids in the foreground: Dad mid-road
  on the zebra with two grocery bags; the truck pulls up beside the crosswalk and parks at P5 on "parked", music-cut beat.

#### L19 · 59.37-62.45 · "An orange rolled out. SCOOP. The light settled on Dad. His arms shook."
- **Shots:**
  - S32 @0, 1.41 s, luma 144. Low on the zebra stripes: an orange rolls out of a bag toward the truck into the light; crash-in on "scoop".
  - S33 W(19,'the'), 2.13 s, luma 153. Over the kids toward Dad: the circle slides onto him and stays; his arms tremble under the bags on
    "shook" (push).

#### L20 · 62.91-65.56 · "I was frozen on the sidewalk. Dad looked at us... and smiled."
- **Shots:**
  - S34 @0, 1.20 s, luma 160. Over the kids' shoulders to Dad in the red (frozen, eyes only moving).
  - S35 W(20,'dad'), 2.11 s, luma 155. Dad's face, his eyes slide to them on "looked", the small soft smile on "smiled" (push).

#### L21 · 66.22-69.05 · "His arm dropped. SCOOP. Just a grocery bag. And sprinkles."
- **Shots:**
  - S36 @0, 1.27 s, luma 155. Dad, the huge scoop shadow on him, his arm drops on "dropped"; crash-in on "scoop".
  - S37 W(21,'just'), 2.42 s, luma 130. High wide of the empty crosswalk tw(65.8,5.2,-2.6): one grocery bag standing on the stripes, a
    puddle of sprinkles, the truck parked beside; push down on "sprinkles".

#### L22 · 69.91-72.17 · "The jingle came back. Happy. The truck drove off with Dad."
- **Shots:** S38 @0, 2.82 s, luma 152. Behind Daniel + Mia on the kerb tw(63.2,2.2,-8.6): the jingle back (eyes off, arm folded), the
  truck pulls away east on "drove", the bag + sprinkles on the stripes, the lens rising slowly.

#### L23 · 72.73-76.14 · "So we chased it. Over fences. Through sprinklers. Mia dragging her wagon."
- **Shots:**
  - S39 @0, 1.63 s, luma 168. Daniel vaults FENCE A on "over" (Mia behind with the red wagon, the leftover bag in it).
  - S40 W(23,'through'), 0.92 s, luma 126. The corner yard, through the sprinkler arcs.
  - S41 W(23,'mia'), 1.10 s, luma 126. A dolly with Mia dragging her wagon across the lawn.

#### L24 · 76.38-79.52 · "Every stop, we froze mid-sprint. Me on one foot. Mia's tongue out."
- **Shots:**
  - S42 @0, 1.57 s, luma 124. Behind the running kids on Maple Ave: the truck ahead parks at C1 on "stop" (music-cut beat); they freeze
    mid-sprint on "froze".
  - S43 W(24,'me'), 1.80 s, luma 142. Side-on: Daniel on ONE foot (the hopscotch callback), Mia mid-stride with her tongue out, the
    wagon rolling to a stop by itself just short of the red edge.

#### L25 · 79.76-82.06 · "The scoop sniffed my glasses. Music. We ran again."
- **Shots:** S44 @0, 2.77 s, luma 131. Same stop (C1): the scoop hovers and SNIFFS side to side inches from Daniel's glasses (crash-in on
  "glasses"); on "music" it retracts, eyes off, the truck drives off north; they run again on "ran".

### ACT 3 (L26-L37)

#### L26 · 82.52-85.52 · "Third stop, we froze beside it. By Mia's hand... the plug."
- **Shots:**
  - S45 @0, 1.73 s, luma 121. The kids run north beside the road; the truck overtakes and parks at C3 right beside them on "stop"
    (music-cut beat); they freeze against its LEFT (street) side on "froze".
  - S46 W(26,'by'), 1.72 s, luma 120. From Daniel's head the lens slides along the truck side to the big yellow PLUG next to Mia's frozen
    hand; crash-in on "plug".

#### L27 · 85.97-89.66 · "It always parks first. Because if the music stopped while driving... the only thing moving would be the truck."
- **Shots:**
  - S47 @0, 0.93 s, luma 131. fmem memory insert: the line-18 crosswalk park replayed (dip + bounce), desaturated.
  - S48 W(27,'because'), 1.59 s, luma 137. fday, close on Daniel's eyes, the red light in his lenses (`SET.lens(0.6)`); push on "driving".
  - S49 W(27,'the#1'), 1.83 s, luma 128. fmem mental image: the truck DRIVING down Main Street with no music, eyes lit, the light
    spinning, everyone frozen on the walk; the lens tracks it; push on "truck".

#### L28 · 90.31-92.94 · "The jingle came back. The wheels rolled. "Mia... the plug.""
- **Shots:**
  - S50 @0, 1.69 s, luma 106. Low at the front-left wheel: the jingle starts (eyes off), the wheels turn on "wheels", the truck starts to
    roll past them.
  - S51 W(28,'mia'), 1.39 s, luma 117. Tight 2-shot from the west (`frOn` dan + mia, az 62): Daniel whispers out of the corner of his
    mouth, the truck side sliding past behind.

#### L29 · 93.40-95.20 · "She grinned. Yanked it. And froze."
- **Shots:** S52 @0, 2.27 s, luma 117. Mia's GRIN on "grinned"; she YANKS the plug out of the moving truck on "yanked" (crash-in, the cable
  whips loose) and freezes in the same frame on "froze", the plug held up in her fist, statue-still.

#### L30 · 95.66-98.65 · "Silence. While driving. The light spun... and landed on the truck."
- **Shots:** S53 @0, 3.65 s, luma 130. THE PAYOFF, one shot, high wide tracking along Maple Ave with the rolling truck (no stop: it is
  driving); the cherry spinning wildly, the red circle sweeping the frozen street (the kids, Grandma, the jogger, a kid on one foot), then
  sliding onto the truck's own hood on "landed"; crash-in on "truck".

#### L31 · 99.31-100.90 · "The scoop turned. And looked at its own truck."
- **Shots:** S54 @0, 2.15 s, luma 146. Low front `FRONT31` at(C3,13,0.9,-2.2): the arm stops mid-air and slowly turns on "turned" to
  look at its own roof; the headlight eyes go wide on "own" (push).

#### L32 · 101.46-104.65 · "CRUNCH. It scooped itself. Folded like a lawn chair. Into one little cone."
- **Shots:**
  - S55 @0, 1.29 s, luma 134. Wide from the street side of the moving truck at(D, 1.5,1.9,-8.2): crash-in on "crunch" (array form, first
    word of the line), the arm comes down over its own roof.
  - S56 W(32,'folded'), 2.45 s, luma 126 (the still is the 85 % frame, see section 4). The fold (cone in, roof down, sides in, shrink); the
    lens closes in at(C3,4.6,0.9,-2.6) and settles on the spot where the ONE little cone plops onto the road on "cone".

#### L33 · 105.21-109.10 · "The cone cracked. Out tumbled the pigeon, the bee, the balloon, the paperboy in his cap..."
- **Set/look:** fgold at C3.
- **Shots:**
  - S57 @0, 2.33 s, luma 90. Low on the cone on its side, 2.7 m: it cracks on "cracked"; the pigeon flaps away (the lens tilts up with it on
    "pigeon"), the bee buzzes off, the orange rolls out.
  - S58 W(33,'the#3'), 2.03 s, luma 94. The paperboy (`frOn` pboy, az 25) sits up and puts his cap back on, on "cap" (push); the balloon
    floats back into Mia's hand.

#### L34 · 109.56-112.72 · "And Dad. Frost in his eyebrows. Mia hugged him. "...Is it safe to move?""
- **Shots:** S59 @0, 3.82 s, luma 125. One shot (`frOn` dad, az -40): Dad tumbles out last into Mia's wagon by the cone (bounce), frost in
  his eyebrows fading from "frost", Mia hugs him on "hugged"; he stays stiff, eyes darting on "is" (push).

#### L35 · 113.38-117.09 · "Now in this town, ice cream is free. Dad drives the new truck. Mia runs the music."
- **Set/look:** later, fgold, Main Street at G1 (our hopscotch). The NEW mint truck (no arm, no cherry, no speaker, the FREE sign).
- **Shots:**
  - S60 @0, 1.79 s, luma 100. High establishing from the north walk tw(4.0,7.5,-3.5) over the new truck to the queue of five kids on the
    south walk at the serving window; push on "free".
  - S61 W(35,'dad'), 2.39 s, luma 128. From the south walk tw(5.9,2.0,7.5): Dad in the white cap + pink apron at the serving window,
    licking a cone; Mia at the big red MUSIC knob beside the window.

#### L36 · 117.55-119.54 · "Sometimes she stops it... just to watch Dad freeze."
- **Shots:** S62 @0, 2.55 s, luma 124. The gag music-cut: Mia turns the knob off on "stops" (the pointer turns), Dad freezes mid-lick with
  ice cream on his nose; the lens stops dead + 0.3 s hold + push on frozen Dad; Mia giggles (turns to us on "just"), Daniel facepalms at
  the right edge, smiling.

#### L37 · 120.10-123.06 · "So if you ever hear an ice cream truck... and the music stops... don't move."
- **Shots:**
  - S63 @0, 1.73 s, luma 107. Daniel faces the lens on the north walk by the hopscotch (`faceL` 0.2), golden hour, the soft jingle; push on
    "truck".
  - S64 W(37,'stops'), 2.18 s, luma 22 (fdark, on purpose). HARD CUT to dead silence: the red cherry light glowing in the dark sky, ~1.75 m
    from its lens, held still 0.3 s, then an imperceptible push; the whispered "don't move." over silence; 0.5 s of silence, end.

## 3. Where the red light sweeps (per line)
- **L0:** along the north walk at P0: the kid on one foot -> east past v33 -> back west -> the kid -> east (miss: no scoop).
- **L1:** onto the paperboy at the south kerb (P1), the shadow over him, the snap.
- **L2:** `F.spin` round the truck from "spins", then the pigeon on the road.
- **L12-L13:** across the north lane toward the hopscotch, stops short of Mia's foot on "stopped", OVER both on "swept", past east, off on
  "music".
- **L14-L15:** onto Daniel's face on "hit" (P3). **L16:** up with the balloon. **L19-L21:** the orange, then settles on Dad.
- **L24-L25:** over the frozen kids at C1. **L26-L27:** beside the kids at C3, on Daniel.
- **L29-L30:** wild spin from "yanked", sweeping the frozen Maple Ave walks, then landing on the truck's own hood.
- **L37:** the cherry glows, its circle off frame (dark).

## 4. Deviations from STAGING.md and known issues
- **L25** is staged at the same C1 stop as L24: there is no unshown park before its "Music".
- **L35-L36:** the truck GLB has no cab interior, so Dad serves outside at the serving window (white cap + apron) instead of being shown
  driving; the queue stands on the SOUTH walk (the serving window is on the kerb side). The MUSIC knob is a new three.js prop in
  `sl18.js` (ridged lathe knob, pointer, white plate with the in-world "MUSIC" label, brass ring), at `at(G1,-1.0,1.35,1.38)`.
- **The FREE sign** texture reads mirrored from both sides in `assets/t18_truck.glb`; `sl18.js` flips its U at load. The model itself
  should be fixed (`src/models/t18_truck.py`, the FreeSign UVs).
- **S56 still:** at 50 % the fold has shrunk and the cone has not yet plopped (an empty road), so the still is the 85 % frame (the cone
  falling). The shot itself is unchanged.
- **L32 S55:** the arm reads more "rises over the roof" than "curls back": the self-scoop curl is `F.selfPose` in `truck18.js` and was not
  changed here.
- **S02 (L0 'because'):** readable but busy (the scoop sits left of centre over the cluster of frozen kids).
- **Median shot length 1.79 s,** a little under the 2-2.3 s target, because L14/L23 have three short sub-shots each.

## 5. Beats
- **Crash-ins (17):** L0 freeze, takes · L2 scooped · L8 unplugs · L9 plug · L10 plug · L12 tipped · L14 glasses · L15 scoop · L17 scoop ·
  L19 scoop · L21 scoop · L25 glasses · L26 plug · L29 yanked · L30 truck · L32 crunch.
- **Pushes (20):** L1 waved · L5 leg, midsneeze · L6 midshave · L7 seatbelt · L11 mia · L14 hit · L15 eye, nose · L17 cry · L19 shook ·
  L20 smiled · L21 sprinkles · L27 driving, truck · L31 own · L33 cap · L34 is · L35 free · L37 truck.
- **Settles (music-cut beat, 8):** L4, L12, L14, L16, L18, L24, L26, L36.
