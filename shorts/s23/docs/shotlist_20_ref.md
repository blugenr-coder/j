# #20 "I Was Too Big For The Door" shot list

- **Runnable:** `web/test/sl20.js` (`TEST=sl20`). It replaces `T.SUB[i]` and `T.SHOTS[i]` for all 38 lines.
  - Every cut and every beat is keyed `W(line,'word')` (or `'word#n'`, the n-th occurrence, 0-based) against `build/timing.json` (38 lines, 138.38 s).
  - There are no absolute seconds, so a re-recorded voice only needs a new `timing.json`.
  - Stills: `OUT=<dir> FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s20door/shotlist/shots20.js`. It runs one chromium at 540x960. Use `SEGS=1,5,..` for a subset.
  - Contact sheets: `python3 /tmp/claude-0/s/949951425115/scratchpad/s20door/shotlist/sheet.py <dir> 20`.
  - Clips: `TEST=sl20 T0= T1= node src/render_range.js video 360 640 24`.
  - The project route also works: `STILLS=<dir> SHOTS=<lines> FRAC=0.5 node src/render.js stills 540 960` with `TEST=sl20`.
- **Format reference:** `docs/shotlist_19_ref.md`.
  - Staging follows `docs/STAGING.md` (per line). The lenses come from `web/test/threat20.js`, `review20c.js` and `rev20_0.js`.
  - Deviations are listed in section 4.
- **Acts:** act1 = L0-L12, act2 = L13-L25, act3 = L26-L37. Then black from `TM[37].end + 1.0`, after a 1 s hold on the PING.
- **Totals (stills in `/tmp/claude-0/s/949951425115/scratchpad/s20door/shotlist/final/`):**
  - 77 shots. Median 1.72 s, mean 1.81 s, shortest 0.88 s (S40 `21crack`), longest 3.44 s (S01, the hook).
    This is below the 2-2.3 s target (section 4).
  - 19 crash-ins (section 5). Authored shakes come only from `stompImpact20` footfalls.
  - Page errors 0, in every round (r1 97 subs, r2 77 subs, r3/r4 re-renders).
  - Luma:
    - Day and dusk stills: min 114 (S26). Every day still is >= 80.
    - Night stills: min 81.2 (S51 `26lift`). Every night still is >= 60, and the night-1 hook rise (S02) is 82.4.
  - Contact sheets: `final/sheet_1.jpg` .. `final/sheet_4.jpg` (20 shots each). The label gives the shot, line, length and luma.
  - The per-shot table is in `final/stats.txt`, and the tag and cut-time list is in `final/tags.txt`.

## 1. Global rules

### 1.1 Camera (#15 / #13 / #18 / #19 grammar)
- **fov 85; the camera is never still.**
  - Every sub-shot has an eased move (`mv(P0,L0,P1,L1,ta,tb)`, `eio`) and/or a drift: `D0` medium, `DF` far, `DS` street, `DD` close, `DT` tiny (room).
  - The one deliberate near-still is L8 `feet` (drift `D0`, fixed lens), the carving hold.
- **Cuts:** on sentence starts only, 0.04 s before the word. The first sub of each line starts at line start + `cutOffset` 0.03.
- **Crash-ins:** on the peak words (section 5).
- **Framing:**
  - Eyes sit in the top 30-45 % of frame, and named faces fill 15-35 % of frame height.
  - Zoomed out: no head crops and no heads cut by the frame edge.
  - The exceptions are the giant close-ups L32 `crop` and L35 `grin`, where the giant's face is the point.
- **Lens safety:** the install loop clamps `P.y >= max(gy, gy20) + 0.35` everywhere except the bedroom.
  - It logs `SL20 <line><tag> t P L feet ...` once per sub, so placements can be checked from the log (feet 0.00 = planted).

### 1.2 World
- **Stompers on the ridge in every outdoor shot, closer each night:**
  - hook: `MARKS20.hook`, dormant on the crest at frame 0
  - day 1: `day1`
  - night 1: `night1`
  - day 2: `day2`
  - night 2: `night2`
  - night 3: `night3`, in town
  - morning: `morning`, the 4 running away
- **Moon phase per night:**
  - hook: full
  - night 1 (L7, L16-L18): half (`NIGHT(0.5)`)
  - night 2 (L21-L23): three-quarter (`NIGHT(0.75)`)
  - night 3 (L24-L35): full (`NIGHT(1)`)
  - the morning (L36-37): a pale day moon (`moon20(k,{day:true})`)
  - Days have no moon.
- **The Door's states in the background:**
  - L0-L12: the plain Door.
  - L18: creak + PING. One nail pops (k 7) and lands at the Mayor's feet.
  - L19-L20: bulge, with light leaking at the seams.
  - L22: three nails spat (2 / 11 / 16; nail 11 sticks in the lamp post) + the heartbeat pulse (`beat22`).
  - L24-L30: three nails gone + the pulse, building.
  - L28: white-hot + rays.
  - L31: explodes.
  - L35: traced.
  - L36-37: the new, extra-wide Door; Mia + creak + PING.
- **NO UI** except the one-word lower-case captions. In-world text: the carving, the WELCOME mat, the banners and the forehead door.

## 2. Per-line shot list

The columns are: **S##** `tag` @ cut word, then length, luma, drift, then the set, cast, pose and beats.

### ACT 1 (L0-L12)
- **L0** (hook, day then night)
  - **S01** `hook` @ 0, 3.44 s, luma 127, `DD`. Frame 0 is mid-action: kid v30 mid-step through the Old Door (walk k 0.5) with the **red flash** already up. He comes out a brick kid, arms up. The dormant Stompers are already on the crest behind.
  - **S02** `rise` @ 'so', 2.40 s, luma 82, `DF`. **Hard cut** to the night crest, full moon. Three Stompers rise (crouch 1 -> 0, cracks glowing). `hookLens(50,8,16)`.
  - **S03** `step` @ 'the#1', 1.93 s, luma 84. Closer. The middle Stomper's first step down lands on 'come' (dust + shake). **Crash 'stompers'.**
- **L1**
  - **S04** `stomp` @ 0, 2.23 s, luma 144, `DS`. A day-1 Stomper foot over the square edge. **Crash 'stepped'.**
  - **S05** `mat` @ 'only', 1.92 s, luma 120. The footprint crater and the WELCOME mat.
- **L2**
  - **S06** `door` @ 0, 1.85 s, luma 129. The Door with four kids walking through; a flash on each of 'one' / 'of' / 'four' / 'bodies'.
- **L3-L6: the four roles, one clear power each, one shot per line.**
  - **S07** L3 `bounce`, 2.17 s, luma 138. **Brick**: a boulder bounces off his chest, kid at G(9,-4) clear of the fountain. **Crash 'bounce'.**
  - **S08** L4 `over`, 2.15 s, luma 160. **Stilt** (legs 12 m) swings one leg over the blue house roof.
  - **S09** L5 `catch`, 2.48 s, luma 141. **Stretch**: the arms shoot across the square; the lens whips along them on 'rubber'.
  - **S10** L6 `float`, 2.91 s, luma 148. **Puff** floats up with kids hanging on, then onto the roof.
- **L7** (night 1, half moon)
  - **S11** `snore` @ 0, 2.82 s, luma 98, `DS`. A sandbag wall gap, a brick kid on watch, the pigeon. Stompers on the ridge (`night1`).
- **L8** (day; **plant: the carving**)
  - **S12** `tilt` @ 0, 1.80 s, luma 132. A tilt up the Door to the carving.
  - **S13** `feet` @ 'and', 1.43 s, luma 144, `D0`. **The hold on the fifth panel's giant feet.**
  - **S14** `shrug` @ 'the#1', 1.78 s, luma 124. Grandma shrugs at the Door.
- **L9** (bedroom; **plant: the hoodie**)
  - **S15** `mom` @ 0, 2.82 s, luma 125, `DT`. Mom holds the baggy hoodie on Daniel, mirror in frame.
  - **S16** `grow` @ "you'll", 1.65 s, luma 124. Daniel in the hoodie, sleeves past his hands.
- **L10**
  - **S17** `line` @ 0, 1.74 s, luma 149. The line of kids at the Door, Kyle in the foreground.
  - **S18** `brick` @ 'he', 1.50 s, luma 128. Kyle the brick kid cracks his knuckles (`t0` on 'cracking' / 'knuckles'). **Crash 'brick'.**
- **L11** (**plant: the BONK**)
  - **S19** `short` @ 0, 1.72 s, luma 134. The line, Daniel the shortest.
  - **S20** `bonk` @ 'i', 1.54 s, luma 126. The front 3/4 on Daniel **bonking a Door with plenty of room** above his head. **Crash 'bonked'.**
- **L12**
  - **S21** `out` @ 0, 1.86 s, luma 121. Daniel steps back out, unchanged.
  - **S22** `sleeves` @ 'flapping', 1.62 s, luma 126. The sleeves flap.

### ACT 2 (L13-L25)
- **L13**
  - **S23** `door` @ 0, 1.67 s, luma 117, `D0`. Kyle at the Door. **Crash 'door'.**
  - **S24** `mime` @ 'his', 1.91 s, luma 130. Kyle mimes the bonk (`pointLaugh20 mime`).
- **L14** (**the laugh**)
  - **S25** `laugh` @ 0, 1.23 s, luma 137. The crowd laughs.
  - **S26** `mop` @ 'even', 2.13 s, luma 114. The Mayor laughs, then hands Daniel the mop.
- **L15**
  - **S27** `draw` @ 0, 1.62 s, luma 132. A kid draws a door on Daniel's forehead (side lens).
  - **S28** `lip` @ 'forehead', 1.28 s, luma 127. Daniel front-on with the forehead door; the kid steps back.
- **L16** (night 1, half moon)
  - **S29** `reach` @ 0, 2.33 s, luma 90, `DS`. A Stomper reaches over the wall toward the square.
  - **S30** `run` @ 'i', 0.92 s, luma 91. Daniel sprints north, mop in hand.
- **L17**
  - **S31** `float` @ 0, 2.57 s, luma 114. The Puff scoops a toddler and floats.
  - **S32** `splash` @ 'into', 1.12 s, luma 132. Into the fountain (splash).
- **L18** (**Door: creak + PING**)
  - **S33** `creak` @ 0, 0.97 s, luma 92. The Door creaks; Daniel in the foreground.
  - **S34** `ping` @ 'a', 1.50 s, luma 97. **Crash 'ping'.** A nail pops and lands at the Mayor's feet.
  - **S35** `wood` @ 'the#1', 2.05 s, luma 91. The Mayor: "old wood".
- **L19** (day 2; **Door: bulge**)
  - **S36** `mop` @ 0, 2.82 s, luma 137, `DS`. Daniel mops by the bulging Door with light leaking at the seams.
- **L20**
  - **S37** `palm` @ 0, 1.31 s, luma 126. Palm on the Door: humming.
  - **S38** `stilt` @ 'a', 1.78 s, luma 142. The Stilt steps over it.
- **L21** (night 2, three-quarter moon)
  - **S39** `pound` @ 0, 1.67 s, luma 90. Two Stompers pound the wall.
  - **S40** `crack` @ 'bricks', 0.88 s, luma 108. A brick kid cracking.
  - **S41** `buried` @ 'one', 2.15 s, luma 113. Sandbags animate onto the kneeling Daniel (rings of 6/5/4 bags), then the impact. **Crash 'buried'.**
- **L22** (**Door: three nails + pulse**)
  - **S42** `spat` @ 0, 1.19 s, luma 98. The nails fly (11 sticks in the lamp post).
  - **S43** `pulse` @ 'its', 3.04 s, luma 108. The pulse / heartbeat push.
- **L23** (**the sleeves tell**)
  - **S44** `sleeves` @ 0, 2.11 s, luma 101. Daniel digs out and looks at his sleeves: **now short** (hoodie 'short').
- **L24** (night 3, full moon)
  - **S45** `five` @ 0, 2.17 s, luma 89, `DF`. A crane over the wall: five Stompers walk the meadow. **Crash 'five'.**
- **L25** (**the four sub-1 s cuts**, one per clause verb)
  - **S46** `wall` 1.12 s, luma 99. The wall shatters. **Crash 'shattered'.**
  - **S47** `pins` @ 'stilts', 1.47 s, luma 90. The Stilts get bowled. **Crash 'bowling'.**
  - **S48** `knot` @ 'stretches', 0.99 s, luma 94. A Stretch is knotted. **Crash 'knotted'.**
  - **S49** `pop` @ 'puffs', 1.06 s, luma 93. A Puff pops. **Crash 'popped'.**

### ACT 3 (L26-L37)
- **L26**
  - **S50** `grab` @ 0, 1.35 s, luma 88. Stomper GS (21.5, 6), facing west, grabs Kyle. **Crash 'grabbed'.**
  - **S51** `lift` @ 'lifted', 1.61 s, luma 81. Lifted toward the glowing cavity.
- **L27**
  - **S52** `scream` @ 0, 2.03 s, luma 102. The crowd and the Mayor scream at the fountain. **Crash 'run'.**
  - **S53** `run` @ 'so', 1.57 s, luma 104. Daniel runs at it, then drops the mop on 'at'.
- **L28** (**Door: white-hot**)
  - **S54** `blaze` @ 0, 1.56 s, luma 103. The Door blazes behind the running Daniel.
  - **S55** `shadow` @ 'my', 2.73 s, luma 103, `DF`. **The shadow shot**: `giantShadow20` on, ambient 0.3. **Crash 'huge'.** Section 4: the shadow does not yet read.
- **L29** (**the POV match-cut**)
  - **S56** `carve` @ 0, 1.80 s, luma 91. Kyle's POV from the held Kyle's head down to the Door carving.
  - **S57** `feet` @ 'two', 1.24 s, luma 100. Closer: the fifth panel's feet.
  - **S58** `match` @ 'then', 1.79 s, luma 117, `dis 0.3`. Dissolve to Daniel's feet below: **feet onto feet**.
- **L30**
  - **S59** `yell` @ 0, 1.00 s, luma 104. Kyle yells. **Crash 'fifth'.**
  - **S60** `throw` @ 'he', 2.82 s, luma 100. Kyle snaps off a knuckle chunk and throws it; it arcs to the Door.
- **L31**
  - **S61** `boom` @ 0, 1.16 s, luma 100. The Door explodes (debris + dust). **Crash 'exploded'.**
  - **S62** `beam` @ 'white', 1.47 s, luma 120. The light column runs into Daniel's chest.
- **L32** (**the grow**, a size beat before the crop-top joke)
  - Daniel grows at PG (1,-4).
  - **S63** `grew` @ 0, 1.67 s, luma 96. A crane up: he grows past the fountain and the roofs.
  - **S64** `stompers` @ 'past#1', 1.01 s, luma 117. Past the Stompers.
  - **S65** `crop` @ 'my', 1.63 s, luma 111. The hoodie goes 'fit', then 'crop' exactly on 'crop'. **Crash 'crop'.**
- **L33** (**the throw**)
  - **S66** `pluck` @ 0, 1.53 s, luma 107. He reaches into the cavity; Kyle hangs from his fingers.
  - **S67** `throw` @ 'threw', 1.69 s, luma 103. The Stomper is thrown to the ridge (`stompThrown20`).
- **L34** (**the run**)
  - **S68** `look` @ 0, 2.11 s, luma 85, `DF`. The four Stompers look at each other (`at#1`).
  - **S69** `run` @ 'and', 1.04 s, luma 87. They run (`stompLookRun20`).
- **L35**
  - **S70** `giant` @ 0, 0.89 s, luma 85. Giant Daniel in the square at (0,-31).
  - **S71** `trace` @ 'my', 1.87 s, luma 106. He traces the Door outline with his finger (a white outline).
  - **S72** `grin` @ 'mom', 2.40 s, luma 103. He grins.
- **L36** (**the morning**, dusk-gold sun, a pale day moon)
  - **S73** `wall` @ 0, 1.07 s, luma 132. The giant carries Door/wall pieces over the fountain.
  - **S74** `ride` @ 'kyle', 1.51 s, luma 129. Kyle rides on the giant's shoulder (wide).
- **L37**
  - **S75** `new` @ 0, 2.15 s, luma 129. The new, wide Door; push up the arch.
  - **S76** `mia` @ 'last', 2.76 s, luma 116. Mia skips through (`skip20`).
  - **S77** `ping` @ 'and', 2.73 s, luma 112. The creak + **PING** (a nail pops, k 7 at 'creaking' + 0.25). A 1 s hold, then **black**.

## 3. Checks done
- Looked at every still of rounds 1, 2, 3 and 4.
- Round-1 fixes:
  - Blocked lenses: L1, L3, L13, L14, L15, L18, L27, L30, L33 and L36.
  - The camera was inside the fountain (L3, L14) and inside a hay cart (L4).
  - A crowd kid stood in front of the lens (v12, Mia).
  - L16 Daniel ran the wrong way; fixed.
  - L21 sandbags floated; now packed rings on Daniel.
  - L24 had no Stompers in the first sub.
  - L29 the POV was inside the Stomper's hand.
  - L32 the crop top appeared before 'crop'.
  - L36 the head was cut.
  - Merged the L3-L7, L9, L11, L13, L14, L16, L17, L19, L21, L22, L24, L30, L32, L34 and L37 subs that were under 0.9 s or redundant (97 -> 77 shots).
- Round-2/3/4 fixes:
  - L28 shadow: the lens was looking at the back of the Door's planks; moved.
  - L31 beam: a lamp post blocked the lens.
  - L36 ride: too close.
- Glasses are on Daniel in every shot he is in, and his hair reads dark in the night stills.
- No floating (feet 0.00 in the log for every planted actor), no T-poses seen.

## 4. Deviations / known issues (not done)
- **S55 shadow shot: the giant shadow does not read yet.** The lens is fixed (no longer inside geometry), but the frame shows the fountain and the south row without the huge shadow climbing the fronts. The `giantShadow20` aim (16,5,30) against Daniel's run line needs a pass. Suggested next step: the `threat20` views 16/22/26 lens, with Daniel staged exactly on the light-to-aim line.
- **Hook cut at 'so' (3.44 s)**, not at 'every' (4.68 s, as in STAGING). This gets the danger in under 3.5 s; the dormant Stompers are on the crest from frame 0.
- **L25 sub-1 s cuts:** the clauses are ~1.45 s apart in the voice, so cutting on sentence starts gives 1.12 / 1.47 / 0.99 / 1.06 s. Only one is under 1 s; the others would need mid-clause cuts.
- **Median 1.72 s** is below the 2-2.3 s target. The voice is fast (138 s, 38 lines), and two-shot lines on sentence starts give short shots.
- **Readability:**
  - **S74 ride:** Kyle is too small on the giant's shoulder to read.
  - **S60 throw:** the chunk is small at 540.
  - **S23 door:** Kyle is turned away.
  - **S25 laugh:** a crowd kid in the foreground covers part of the frame.
- **S71 trace:** the traced outline is a white wire rectangle, which reads like a debug box. It is an in-world line, but it needs a nicer glow or chalk look.
- **S04/S05:** the day-1 Stomper foot reads, but its scale versus the houses should be checked in a clip.
- No 360x640 clip check was run (stills only). Motion, the footfalls on words and the dissolve in L29 are unverified in motion.

## 5. Beats
- **Crash-ins (19):**
  - L0 'stompers'
  - L1 'stepped'
  - L3 'bounce'
  - L10 'brick'
  - L11 'bonked'
  - L13 'door'
  - L18 'ping'
  - L21 'buried'
  - L24 'five'
  - L25 'shattered', 'bowling', 'knotted', 'popped'
  - L26 'grabbed'
  - L27 'run'
  - L28 'huge'
  - L30 'fifth'
  - L31 'exploded'
  - L32 'crop'
- **Shakes / dust:** `stompImpact20` on the footfalls: L0 'come', L1, L21 buried, L24 steps.
- **Dissolve:** L29 `match`, 0.3 s.
- **End:** an L37 hold of 1 s after 'creaking', then black.
