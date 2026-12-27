# #21 "Never Stop Pushing" shot list

- **Runnable:** `web/test/sl21.js` (`TEST=sl21`). It replaces `T.SUB[i]` and `T.SHOTS[i]` for all 37 lines (L0-L36).
  - Every cut and every beat is keyed `W(line,'word')` (or `'word#n'`, the n-th occurrence, 0-based) against `build/timing.json` (37 lines, 147.14 s).
  - There are no absolute seconds, so a re-recorded voice only needs a new `timing.json`. The notch times, the pole splits and BONK come from `SET.K21.keys` / `SET.K21.sched` (kings21), which are themselves keyed to the words.
  - It builds street21 / kings21 / world21 if the project has not already done so (it hides the `stub_` objects).
  - Stills: `OUT=<dir> FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s21push/shotlist/shots21.js`. It runs one chromium at 540x960, about 110 s for all 85 shots. Use `SEGS=1,5,..` (1-based shot numbers) for a subset, and `FRAC=0.25,0.5,..` for several frames per shot.
  - Contact sheets: `python3 /tmp/claude-0/s/949951425115/scratchpad/s21push/shotlist/sheet.py <dir>`. It writes `sheet_N.jpg` (20 shots each) and `stats.txt` (shot, line, cut times, length, mean luma).
  - Clips: `TEST=sl21 T0= T1= node src/render_range.js video 360 640 24`. No clip was rendered in this pass (section 4).
- **Format reference:** `docs/shotlist_20_ref.md`.
  - Staging follows `docs/STAGING.md` (per line) and `docs/SETUP_21.md`.
  - The lens library comes from the review jobs (hook, drone, meet wide, the backyard, Gary, the chimney, the bakery, hail, night final, sun street, the barn scrape, king-a up).
  - Deviations are listed in section 4.
- **Acts:** act1 = L0-L11, act2 = L12-L24, act3 = L25-L36. The last shot holds on the laced hands to the end of the timeline (147.80 s).
- **Totals (stills in `/tmp/claude-0/s/949951425115/scratchpad/s21push/shotlist/final/`):**
  - 85 shots. Median 1.64 s, mean 1.74 s, shortest 0.55 s (S61 `26lean`), longest 3.50 s (S17 `7dad`).
    This is below the 2-2.3 s target (section 4). Nine shots are under 1 s.
  - 20 crash-ins (section 5).
  - Page errors 0, in every round (r1 86 shots; r2-r8 and final 85).
  - Luma:
    - Day, dusk and storm stills: min 97.5 (S76 `32pebble`). Every day still is >= 80. The storm shots are 99-106.
    - Night stills: min 87.2 (S84 `35night`). Every night still is >= 60.
  - Contact sheets: `final/sheet_1.jpg` .. `final/sheet_5.jpg`. The label gives the shot, line, length and luma.
  - The per-shot table is in `final/stats.txt`. The cut-time and lens log is in `/tmp/claude-0/s/949951425115/scratchpad/s21push/shotlist/final.log` (lines `SL21 <line><tag> t th P L feet`).

## 1. Global rules

### 1.1 Camera (#15 / #13 / #18 / #19 / #20 grammar)
- **fov 85; the camera is never still.**
  - Every sub-shot has an eased move (`mv` / `mvS` / `arc` / `hArc` / `pcMv` / `offMv`, all eased with `eio`) and/or a drift: `D0` medium, `DF` far, `DS` street, `DD` close, `DT` tiny (room).
  - Two exceptions: the long-lens crack shot (`fov 60`) and the chain shot (`fov 70`).
- **Cuts:** on sentence starts only, 0.04 s before the word. The first sub of each line starts at line start + `cutOffset` 0.03.
- **Crash-ins:** on the peak words (section 5). There is no crash-in inside the meter (it must stay identical; see BONK below).
- **Framing:**
  - Eyes sit in the top 30-45 % of frame, and named faces fill 15-35 % of frame height.
  - Zoomed out: no head crops.
  - The exceptions are the giant close-ups (L0 `face`, the BOOM shots), where the stone face or the robe is the point.
- **Lens safety:**
  - For exteriors, the install loop clamps `P.y >= ground + 0.35`.
  - It logs `SL21 <line><tag> t th P L feet ...` once per sub, so placements can be checked from the log. `th` is the king angle at that moment, and `feet 0.00` means planted.
- **Pole-crew lenses:**
  - `hArc(ids, az0, az1, ...)` is an arc around the crew's head midpoint.
  - Its azimuths were picked from a 360-degree sweep of each pole shot (8 frames each; `sw_0.jpg` / `sw_1.jpg` in the scratchpad), so the faces are clear of the shafts and the porches.
  - `pcMv` puts the lens ahead along the pole, on the crew's side of the shaft (used for Grandma). `offMv` uses a fixed street-axis offset from the heads.
- **THE METER:**
  - `meter(at)` uses `SET.meter21()` verbatim: P(0,28,105) to L(0,44,0), fov 85, a 0.004 wander drift.
  - It is the same framing every time, at L0, L3 (twice), L15, L18, L20, L25, L30 and L32: 9 shots, S02 / S08 / S10 / S35 / S43 / S48 / S58 / S72 / S77.
  - Seen side by side, the gap closes notch by notch: 25 -> 26.5 demo -> 30 -> 35 -> 40, then fall -> BONK. At L32 the haze thins to a clear sky in the same frame.

### 1.2 World (pure functions of time: `world21At(t, look)`)
- **The kings in every exterior, at the right angle:**
  - `SET.leaners21(T)` every frame: 25 deg; the 26.5 demo dip at L3 'boom'; then 30 / 35 / 40 on the three notch BOOMs (L13, L17, L20); the fall from L29 'go' to 50 at BONK.
  - Dust trickles and pebbles fall per notch (kings21 FX). `SET.fx21.notches` = the 4 BOOM keys, and `fx21.bonkT` = BONK.
- **Each notch keeps the same order:**
  1. The pole fails: the L3 slip, the L12 slip, the L16 bakery pole snap, and the L19 split of the extra poles.
  2. BOOM: a low wide under the king, with a crash-in.
  3. The body part crushes its target, with a crash-in on the verb: L13 fingertip -> swing set ('crushed'), L17 elbow -> bakery ('flattened'), L20 crown jewel -> Grandma's chimney ('knocked').
  4. The meter.
- **Pole splits:** the kings21 schedule.
  - BAKERY 64.6.
  - The three CRACKs at 92.14 / 92.67 / 93.28 (house_0_1, house_-14.5_-1, house_14.5_-1).
  - The chain from GRANDMA 94.06 to POLEBARN 95.88, then TOWNHALL 97.94 (in the Mayor's hands).
  - Two extra poles (MORE0 / MORE1, `extraPole21`) appear beside the town hall at L19 'more' and split at 76.42 / 76.6.
  - `town()` drops each crew whose pole has already split.
- **Props:**
  - The bakery is flat after the elbow hit, and the chimney is off after the jewel hit (`chimney21`).
  - The flagpole is jammed in from L18 'we' to 'now' (`flagpole21(k)`).
  - Haze: 1 until L32 'settled', then it fades to 0 over 1.2 s. After that come the sun (`sun21`) and the night (`night21`).
- **THE BOOK** (`kitchen21({book})`):
  - It is on the **table** in L5-L7 (the plant) and L14 (the mess survivor). It is also on the table in the L26 flashback insert, which forces `kitchen21({book:'table'})` + `topple21(4.0)`.
  - It is on the **windowsill** from L21 'now' to L34 'and': L21, the L26-L27 realisation, and the L31 match.
  - It is back on the table at L34, where Mom sets it face down herself.
  - Mia's yellow book appears beside it from L7 'mia'.
- **NO UI** except the one-word lower-case captions. There is no title card and no gap-outline pulse. In-world text only: the report card, the shop signs and the clock.

## 2. Per-line shot list

The columns are: **S##** `tag` @ cut word, then length, luma, drift, then the set, cast, pose and beats.

### ACT 1 (L0-L11)
- **L0** (hook, dusk, kings at 25)
  - **S01** `hook` @ 0, 2.41 s, luma 131, `DS`. **Frame 0 is the whole street mid-push.** Low on the cobbles at the street's west end, king a fills the frame at 25 deg with dust trickling off his chin and the poles straining up into his robe. The crews push on both sidewalks (BARBER, GRANDMA, SCHOOL, house_-14.5_-1, house_-40.5_1, house_0_1). The lens dollies back and rises.
  - **S02** `meter` @ 'because', 1.14 s, luma 128. THE METER, both crowns and the gap.
  - **S03** `face` @ 'the', 1.84 s, luma 142, `DF`. Up at king a's stone face from under the robe. **Crash 'fall'.**
- **L1**
  - **S04** `pancake` @ 0, 3.03 s, luma 118, `DS`. A low dolly along the walk past the pancake (flattened) lot to the blue mailbox. **Crash 'pancake'.**
  - **S05** `mailbox` @ 'he', 1.64 s, luma 116, `DD`. Mr. Gary's head and arm out of the mailbox slot, waving (`garyMailbox21`).
- **L2**
  - **S06** `drone` @ 0, 3.08 s, luma 118, `DF`. A drone pull-back: both kings tipping toward each other over the whole town.
  - **S07** `porches` @ 'every', 2.30 s, luma 130, `DS`. A pan along the north porches, with a pole in every yard up into king a.
- **L3** (the meter, teaching)
  - **S08** `meter` @ 0, 1.93 s, luma 128.
  - **S09** `slip` @ 'every', 1.83 s, luma 128, `DS`, `hArc` 214->234. The house_14.5_-1 crew slips (seen from behind at the porch rail, see section 4); BOOM is the 26.5 demo dip with pebble rain. **Crash 'boom'.**
  - **S10** `meter` @ 'it', 1.35 s, luma 128. The gap is a touch smaller.
- **L4**
  - **S11** `porch` @ 0, 2.52 s, luma 133, `DD`. Daniel with his back to the family pole on the porch, feet braced, reading the red book (`backRead21`). Glasses, dark hair.
- **L5** (**PLANT A: the book stands**)
  - **S12** `set` @ 0, 1.62 s, luma 157, `DT`. The kitchen. Daniel sits on the far side of the table, facing the lens (`KFAR`), and sets the red book down open, face down.
  - **S13** `roof` @ 'like', 1.15 s, luma 146, `DT`. Table-level close: the tiny roof stands.
- **L6**
  - **S14** `mom` @ 0, 1.96 s, luma 161, `DD`. Mom turns from the stove, spoon pointing at the book (`momPoint21`).
  - **S15** `shrug` @ 'it', 2.43 s, luma 156, `DT`. Daniel shrugs over the standing book (front, across the table).
- **L7**
  - **S16** `mia` @ 0, 1.15 s, luma 156, `DT`. Mia beside Daniel sets her yellow book face down: two tiny roofs.
  - **S17** `dad` @ 'dad', 3.50 s, luma 118, `DD`. Dad, shoulder in the family pole on the porch, Daniel beside him ("So we push."). The ancestor-portrait insert was dropped (section 4).
- **L8** (the town gags: school, party)
  - **S18** `class` @ 0, 1.57 s, luma 158, `DS`. The classroom: desks, a pole out through each window, kids pushing.
  - **S19** `card` @ 'i', 0.93 s, luma 150, `DD`. The teacher holds up the report card (in-world "C"). **Crash 'c'.**
  - **S20** `cake` @ 'birthday', 1.95 s, luma 131, `DT`. The party room: the kid nudges the cake on with his forehead, both hands on the pole (`cakePush21`).
- **L9** (night)
  - **S21** `sleep` @ 0, 1.42 s, luma 159, `DT`. Dad asleep standing against the living-room wall (`asleepWall21`), side-on.
  - **S22** `walker` @ 'grandma', 1.48 s, luma 110, `DD`, `pcMv`. Grandma pushing her pole with her walker (tennis balls), her face clear of the shaft.
- **L10** (the wedding)
  - **S23** `couple` @ 0, 1.64 s, luma 102, `DS`, `hArc` 75->90. The bride and groom on one pole (house_0_1), seen past the porch.
  - **S24** `kiss` @ 'cheek', 1.21 s, luma 151, `DD`, `hArc` 0->12. The bride's face and the sideways kiss, cheek to cheek, with the church behind.
- **L11** (night shift)
  - **S25** `porch` @ 0, 0.80 s, luma 107, `DS`. The moonlit porch row.
  - **S26** `couch` @ 'dad', 1.05 s, luma 170, `DT`. Dad asleep on the couch.
  - **S27** `hold` @ 'mia', 1.37 s, luma 104, `DD`, `offMv`. Daniel back on the family pole, facing the lens, with Mia beside him.

### ACT 2 (L12-L24)
- **L12**
  - **S28** `nod` @ 0, 1.78 s, luma 100, `DD`, `hArc` 75->90. Mia nods off standing up (`nodOff21`) beside Daniel.
  - **S29** `slip` @ 'the', 1.24 s, luma 107, `DD`, `hArc` 10->28. Her hands slide down the shaft: the pole fails.
- **L13** (**NOTCH ONE**: 25 -> 30)
  - **S30** `boom` @ 0, 1.80 s, luma 125, `DS`. Low wide under king a on the night street. The drop lands on BOOM, with pebble rain. **Crash 'boom', crash 'notch'.**
  - **S31** `tip` @ 'a', 2.30 s, luma 116, `DS`. The backyard: the stone fingertip falls and **crushes the swing set** ON 'crushed'. **Crash 'crushed'.**
- **L14** (**PLANT B: the kitchen mess survivor**)
  - **S32** `topple` @ 0, 1.79 s, luma 157, `DT`. Slow motion (0.6x): cups, plates, the jug and the fruit topple.
  - **S33** `book` @ 'only', 1.96 s, luma 154, `DT`. The red book still standing in the middle of the mess.
- **L15**
  - **S34** `shove` @ 0, 1.07 s, luma 117, `DD`, `hArc` 5->30. Daniel throws his shoulder into the family pole, with Mia.
  - **S35** `meter` @ 'but', 1.50 s, luma 128. At 30 deg.
- **L16** (**THE HAILSTORM**, storm look)
  - **S36** `hail` @ 0, 1.17 s, luma 106, `DS`. Hail bouncing on the roofs and cobbles; the crews under king b.
  - **S37** `slippery` @ 'slippery', 0.97 s, luma 99, `DD`, `hArc` 208->222. Hands sliding on a wet shaft.
  - **S38** `snap` @ 'the', 1.51 s, luma 100, `DS`. The bakery pole splits (BAKERY 64.6). **Crash 'snapped'.**
- **L17** (**NOTCH TWO**: 30 -> 35)
  - **S39** `boom` @ 0, 1.50 s, luma 122, `DS`. Low under king b in the hail. **Crash 'boom'.**
  - **S40** `elbow` @ 'a', 2.23 s, luma 115, `DS`. The bakery from across the street: the stone elbow drops in and **the bakery goes flat** ON 'flattened'. **Crash 'flattened'.**
- **L18**
  - **S41** `flag` @ 0, 1.58 s, luma 125, `DS`. The crowd jams the church flagpole into king a (k 0 -> 1 from 'we' to 'now').
  - **S42** `scrape` @ 'now', 1.20 s, luma 140, `DS`. **Roofs scraping the robes:** a house roof under the robe hem, shingles flying.
  - **S43** `meter` @ 'stone', 0.93 s, luma 128. At 35 deg.
- **L19**
  - **S44** `mayor` @ 0, 1.88 s, luma 116, `DD`. The Mayor on his crate with the megaphone up (`megaphonePose21`). **Crash 'harder'** (PUSH HARDER).
  - **S45** `poles` @ 'more', 2.49 s, luma 126, `DS`. The two extra poles beside the town hall, more people on each. They split. **Crash 'split'.**
- **L20** (**NOTCH THREE**: 35 -> 40)
  - **S46** `boom` @ 0, 1.16 s, luma 142, `DS`. Low wide under king a. **Crash 'boom'.**
  - **S47** `jewel` @ 'a', 1.96 s, luma 130, `DS`. Grandma's house: the crown jewel flies in and **knocks the chimney off** ON 'knocked'. **Crash 'knocked'.**
  - **S48** `meter` @ 'chimney', 0.91 s, luma 129. At 40 deg, a sliver.
- **L21**
  - **S49** `bent` @ 0, 1.64 s, luma 114, `DS`. **Walking bent in half** under king a's robe (`bentWalk21`): the family and Gary.
  - **S50** `kitchen` @ 'mom', 2.17 s, luma 165, `DT`. Mom bent double, pointing the spoon at the book now on the **windowsill**. Daniel ignores her.
- **L22**
  - **S51** `mia` @ 0, 2.37 s, luma 146, `DD`, `hArc` 208->222. Mia at the family pole, arms trembling ("I can't").
- **L23** (**back to back with Mia**)
  - **S52** `turn` @ 0, 1.55 s, luma 134, `DD`, `hArc` 205->222. Daniel turns and puts his back against hers. His face is to the lens.
  - **S53** `b2b` @ 'back#1', 2.67 s, luma 130, `DT`, `hArc` 212->235. Back to back, they push; the pole holds.
- **L24** (**CRACK CRACK CRACK**)
  - **S54** `crack` @ 0, 2.32 s, luma 107, `DS`, fov 60. A long lens down Main Street: the three middle poles split one after another. **Crash 'crack', 'crack#1', 'crack#2'.**
  - **S55** `chain` @ 'pole', 1.95 s, luma 111, `DF`, fov 70. The high street wide: the chain of splits runs out to both ends.

### ACT 3 (L25-L36)
- **L25**
  - **S56** `hands` @ 0, 1.41 s, luma 122, `DD`. Bare hands on king a's robe hem, in profile.
  - **S57** `mayor` @ 'the', 1.35 s, luma 121, `DD`. **The last pole in the Mayor's hands** splits (TOWNHALL 97.94); he stares at the stub. **Crash 'snapped'.**
  - **S58** `meter` @ 'both', 2.03 s, luma 129. The kings begin to fall.
- **L26** (**the realisation**)
  - **S59** `up` @ 0, 1.14 s, luma 122, `DD`. Daniel in the middle of the street, looking up in awe (`awe21`).
  - **S60** `sill` @ 'then', 1.75 s, luma 183, `DT`. The red book on the kitchen windowsill, two halves.
  - **S61** `lean` @ 'leaning', 0.55 s, luma 127, `DF`. Low wide: the two kings leaning.
  - **S62** `flash` @ 'standing', 0.93 s, luma 153, `DT`. **The flashback insert:** the book standing alone in the L14 kitchen mess, on the table. It is forced per frame and needs no transition.
- **L27**
  - **S63** `book` @ 0, 0.89 s, luma 177, `DT`. The book close on the sill, two halves leaning together.
  - **S64** `eyes` @ 'because', 2.09 s, luma 111, `DD`. Daniel's face, eyes wide (`realise`).
- **L28** (**Daniel runs under the crowns**)
  - **S65** `run` @ 0, 1.13 s, luma 107, `DD`. Daniel sprints along the street, arms up (`runWave21`). A tracking lens.
  - **S66** `stop` @ 'stop', 1.76 s, luma 125, `DD`. Under the gap, head back, arms spread (`shoutUp21`). **Crash 'stop'** (STOP PUSHING).
  - **S67** `crowd` @ 'onto', 1.26 s, luma 108, `DD`. The crowd and the Mayor stare at him.
- **L29** (**everyone lets go**)
  - **S68** `dad` @ 0, 1.28 s, luma 111, `DD`. Dad looks at Daniel ("Crazy? Maybe.").
  - **S69** `pull` @ 'dad', 2.24 s, luma 122, `DD`. Dad pulls Mom and Mia back onto the walk (`pullBack21`).
  - **S70** `letgo` @ 'everyone', 1.21 s, luma 134, `DS`. The townsfolk step back off the stone and turn away from it, cowering. Their faces are to the lens.
- **L30** (**the slow-motion fall, BONK, the silence**)
  - **S71** `fall` @ 0, 0.85 s, luma 122, `DF`. The meet wide from the south: the last stretch of the fall (`fall21`).
  - **S72** `meter` @ 'and', 3.39 s, luma 130. The crowns close and touch ON "Bonk!" (`bonk21`: the giant shake and the dust ring). Then it holds dead still for the 0.8 s silence.
- **L31**
  - **S73** `aframe` @ 0, 1.12 s, luma 127, `DF`. The stone A-frame over the whole town.
  - **S74** `under` @ 'a', 1.87 s, luma 143, `DF`. Under it, from a rooftop, looking up at the touching crowns.
  - **S75** `book` @ 'exactly', 1.80 s, luma 181, `DT`. **The match cut:** the red book face down on the sill, the same A silhouette, centred the same.
- **L32**
  - **S76** `pebble` @ 0, 1.46 s, luma 98, `DD`. **The pebble on the Mayor:** it bonks his top hat. He faces the lens.
  - **S77** `meter` @ 'the#1', 1.09 s, luma 128. **The dust settles:** the haze thins to a clear sky in the locked frame.
  - **S78** `sun` @ 'then', 2.82 s, luma 168, `DS`. **First sunshine:** golden light under the A-frame, the townsfolk in the street.
- **L33**
  - **S79** `lean` @ 0, 1.93 s, luma 135, `DS`. A sunlit street: pairs leaning on each other by king a's robe hem, smiling.
  - **S80** `gary` @ 'the', 2.51 s, luma 128, `DD`. Mr. Gary pops out of his mailbox into the sun, waving.
- **L34** (**the sting: Mom leaves the book open**)
  - **S81** `mom` @ 0, 1.19 s, luma 163, `DT`. The sunny kitchen: Mom sets Daniel's red book face down on the table herself. She is on the far side, facing the lens.
  - **S82** `smile` @ 'she', 1.62 s, luma 144, `DT`. Closer: Mom's smile, Daniel grinning beside her.
- **L35**
  - **S83** `b2b` @ 0, 2.53 s, luma 129, `DD`. Daniel and Mia back to back in the sunny street, 3/4 from the west.
  - **S84** `night` @ 'and', 3.49 s, luma 87, `DF`. Pull wide and up into NIGHT: the stone A-frame over the lit town, the hands drifting together.
- **L36** (**the hands lace; the final line**)
  - **S85** `hands` @ 0, 3.23 s, luma 103, `DT`. A slow push toward the stone hands over the lit town. The fingers lace ON 'Tag'; the frame holds to the end. The final line plays over the hands (section 4).

## 3. Checks done
- **Looked at every still of r1-r8 and final** (contact sheets, and single stills where needed).
  - I also looked at 8-frame azimuth sweeps of 11 pole shots (`sw_0.jpg`, `sw_1.jpg`), the hook at frames 0 and 0.5, and the notch crash at 0.3 / 0.5 / 0.7.
- **r1 -> final fixes:**
  - **Hook:** r1 showed no crowd. Frame 0 now has the whole street: king a and the crews pushing on both sidewalks.
  - **L0 face:** r1 was a robe-only close-up. It now aims up at the stone face.
  - **Kitchen** (L5-L7, L21, L34): r1 showed Daniel's and Mia's backs. The cast now stands on the far side of the table (`KFAR`), facing the open side of the room.
  - **Classroom card:** r1 had the camera inside a wall (all grey). The teacher was moved, and the lens now looks over the desks.
  - **Party cake:** reversed to the kid's front 3/4.
  - **Dad asleep:** a profile instead of the back.
  - **Pole crews** (Grandma, the wedding, the family pole L11/L12/L15/L22/L23, the L3 slip and the L16 slippery hands): these were blocked by the shafts or seen from behind. They now use `pcMv` / `hArc`, with the azimuths from the sweeps.
  - **BOOM shots (L13 / L17 / L20):** pulled back to read more of the king.
  - **L18:** re-timed (flag @0, scrape @'now', meter @'stone'). The flag lens was moved so that no pole sits in the foreground.
  - **L24 crack:** the camera was moved west of the cracking poles (the shaft filled the frame in r3).
  - **L26 flashback** and **L31 match:** the book was out of frame, because it is on the sill by then. The flash now forces the table + topple, and the match uses the sill lens.
  - **L26 up:** Daniel no longer holds a book (`awe21`).
  - **L28 run:** the lens moved so Daniel is in frame.
  - **L29 let go:** the townsfolk now turn away from the stone as they let go, so their faces read.
  - **L32 pebble:** the Mayor is now front-on.
  - **L35 night:** the lens started inside a hill tree; it is raised to y 12.
  - **L7:** the portrait insert was dropped.
- **Feet:** every planted actor logs `feet 0.00`, with these exceptions:
  - Gary 0.55: inside the mailbox, intended.
  - The Mayor 0.73 (L19): standing on his crate, intended.
  - The Mayor 0.12 (L25), Dad 0.10 (L29), Mom/Dad 0.10 (L33): these read as the raised sidewalk, and the stills show the feet on the walk.
- **Daniel:** glasses and dark hair in every shot he is in (checked on the sheets).
- **Dev hooks:**
  - The dry-run skip (`!window.READY`: no staging during the engine's 60 Hz sound dry run) is part of the test, not a project hook.
  - No project file other than `web/test/sl21.js` and this doc was touched. Nothing was committed.

## 4. Deviations / known issues (not done)
- **Median 1.64 s** is below the 2-2.3 s target. The voice is 147 s over 37 lines, and the brief's beat list (9 meter shots, 4 notch sequences, gags) gives 85 shots on sentence starts.
  - There are nine sub-1 s shots: S19 card, S25 porch, S37 slippery, S43 meter, S48 meter, S61 lean, S62 flash, S63 book, S71 fall.
  - They are where the clauses are short in the voice.
  - Merging L11 porch+couch, L26 lean, and L27 book into their neighbours would raise the median, but costs beats.
- **BONK has no camera crash-in.** The meter must keep identical framing, so BONK is carried by the world shake and the dust ring (`bonk21`) inside the locked meter frame, then the 0.8 s stillness. If a crash-in is wanted, it has to break the locked framing for ~0.3 s.
- **The flashback runs 0.93 s, not 0.5 s.** It is cut on 'standing' and runs to the end of line 26; a 0.5 s insert would need a mid-word cut back.
- **The final line "So who holds YOU up? Tag them."** plays over the laced hands, not as Daniel speaking to camera. No to-camera Daniel shot was authored.
- **Readability at 540x960:**
  - **S23 couple:** a porch post / pole stands in the foreground. The bride and groom read, but they are partly blocked.
  - **S29 / S51:** Mia is seen from behind on the family pole, because she faces the shaft and the porch, and no clear front angle exists in the sweep. Her hands and arms read; her face does not.
  - **S56 hands / S79 lean:** the robe fills half the frame, and the people are small.
  - **S83:** Mia is mostly hidden behind Daniel, and a fallen pole sits in the right foreground.
  - **S46 boom (L20):** mostly robe; the stone face is cropped at the top.
  - **S09 slip:** the pusher is seen from behind. The sweep angle did not hold at the mid-shot frame.
  - **S20 cake:** the party kid is seen from the side and back, with his face hidden by the hat. The cake reads.
  - **S04 pancake:** the flattened lot is small; the mailbox reads better than the pancake.
- **The extra poles MORE0 / MORE1:** kings21 warned "no free lane". They render beside the town hall pole and split on schedule, but their contact on the robe was not checked closely.
- **No 360x640 clip check was run (stills only).** Motion, the notch timing on BOOM, the slow-motion fall and the 0.8 s silence are unverified in motion.

## 5. Beats
- **Crash-ins (20):**
  - L0 'fall'
  - L1 'pancake'
  - L3 'boom' (demo)
  - L8 'c'
  - L13 'boom', 'notch', 'crushed'
  - L16 'snapped'
  - L17 'boom', 'flattened'
  - L19 'harder' (PUSH HARDER), 'split'
  - L20 'boom', 'knocked'
  - L24 'crack', 'crack#1', 'crack#2'
  - L25 'snapped'
  - L28 'stop' (STOP PUSHING)
- **Shakes / dust (kings21):**
  - The demo dip L3 'boom', and the notches L13 / L17 / L20 'boom' (`SET.fx21.notches`).
  - BONK (`fx21.bonkT`): the dust ring + the giant shake, then 0.8 s still.
- **The meter (locked):** S02, S08, S10, S35, S43, S48, S58, S72, S77.
- **The book:**
  - The plant (S12-S13, S15-S16).
  - The mess survivor (S33).
  - The sill (S50, S60, S63).
  - The flashback (S62).
  - The match (S75).
  - Mom leaves it open (S81).
- **End:** the hands lace on 'Tag', and the frame holds to 147.80 s.
