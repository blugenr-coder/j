# #19 "Never Sit Down" shot list

- **Runnable:** `web/test/sl19.js` (`TEST=sl19`). It replaces `T.SUB[i]` and `T.SHOTS[i]` for all 38 lines. Every cut and every beat is
  keyed `W(line,'word')` (or `'word#n'`, the n-th occurrence, 0-based) against `build/timing.json` (38 lines, 142.32 s). There are no
  absolute seconds, so a re-recorded voice only needs a new `timing.json`. Re-render the stills with
  `OUT=<dir> FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s19chair/shotlist/shots19.js` (one chromium, 540x960; `SEGS=1,5,..`
  for a subset). Make contact sheets with `python3 /tmp/claude-0/s/949951425115/scratchpad/s19chair/shotlist/sheet.py <dir> 20`. Clips:
  `TEST=sl19 T0= T1= node src/render_range.js video 360 640 24`.
- **Format reference:** `docs/shotlist_18_ref.md`. Staging follows `docs/STAGING.md` (per line) and the pose/lens setups proven in
  `web/test/rv19cast.js`. Deviations are listed in section 4.
- **Acts:** act1 = L0-L12, act2 = L13-L25, act3 = L26-L37 (then black).
- **Totals (stills in `/tmp/claude-0/s/949951425115/scratchpad/s19chair/shotlist/final/`):**
  - 79 shots. Median 1.76 s, mean 1.81 s, shortest 0.55 s (S67, the THOOM crash), longest 3.77 s (S79, the final whisper).
    This is below the 2-2.3 s target (see section 4).
  - 10 crash-ins, 1 shake (THOOM), 23 pushes (section 5).
  - Page errors 0. Day, room and gold stills: luma min 103 (S36); S37 (fnightin) is 100. Night stills: luma min 76 (S50, S57); every night still is >= 60.
  - Contact sheets: `final/sheet_1.jpg` .. `final/sheet_4.jpg` (20 shots each; the label gives shot, line, length and luma).

## 1. Global rules

### 1.1 Camera (#15 / #13 / #17 / #18 grammar)
- **fov 85; the camera is never still.** Every sub-shot has an eased move (`mv(P0,L0,P1,L1,ta,tb)`) and/or a drift (`D0` medium, `DF` far,
  `DS` street, `DD` close, `DT` tiny). The one deliberate exception is L29 "Mia... flip it.": drift 0, and the slow push stops at
  `WE(29,'it')`, giving 0.6 s of stillness before L30.
- **Cuts:** on sentence starts only (0.04 s before the word). The gap before a line's first word belongs to the previous segment, which is
  staged and lensed by the line that owns that tag (the install loop is copied from sl18).
- **Crash-ins:** GULP (L1, L9, L18), PUT IT BACK (L7, L10), SCRAPE (L8, L16, L24), the button eyes (L22 "two"), THOOM (L32, plus the
  only shake).
- **Framing:** eyes in the top 30-45 % of frame and named faces at 15-35 %. The deliberate close exceptions are L10 `narrow` (Daniel
  offended), L26 `eye` (the Big Chair's button eye reflected in Daniel's glasses) and L37 `lens` (the whisper).
- **Hook:** frame 0 is Daniel mid-sit on the red armchair (L0 `hook`). The lid teases open from 0.43 to 0.2, and he is swallowed at
  `W(1,'gulp') - 0.2`.

### 1.2 The chair rules
- **The GULP rule:** the lid opens, the sitter (or the shoe, bow or boot) touches the seat, then gone. Each gulp is a crash-in.
- **The flip:** each Mia flip turns the chair over (`C.flip`) and then shows it go limp (`C.limp`): L6, L7 (Mom flips it back at
  `W(7,'back') + 0.15`), L10 and L12 are the plants. In L30 the flips are staggered from 'stool' to 'limp', and four are done by hand
  (HERO, BENCH30, HIGH30, COUCH30).
- **The creeping chair:** most shots have a chair creeping in the background (`creep()`), see section 3.

### 1.3 Continuity and looks
- Daniel always wears his glasses and his hair stays dark. Mia has her bow until it is eaten in L9, then loose hair; she wears the badge
  from L36. Dad wears his hat from L16; it is eaten in L20.
- Looks: froom (home, class, bakery, school), fday (town, L2-L3), fgold (porch, L15-L19), fnightin (L20), fnight + `SET.night19(1)`
  (L21-L32), fsun (sunrise, L33-L35 and L37). There are two extra looks: `fmem` (desaturated froom for the L27 flashbacks) and `fflash`
  (exposure 1.55, the L4 class-photo flash).
- **No UI:** only the one-word captions. The set text (BAKERY, THE BIG CHAIR sign, HUNGRY to RESTING SINCE TODAY from L35) is in-world.
- **End:** a black card mesh covers the frame from `TM[37].end + 0.04`.

## 2. The shots

**L0** (froom)

- S01 `hook` at line start, 2.23 s, luma 130, drift DD
- S02 `sink` at W(0,'because'), 2.84 s, luma 125, drift default

**L1** (froom)

- S03 `gulp` at line start, 0.57 s, luma 118, drift DD; beats: crashIn([1, 'gulp'], 0.62, { lead: -0.03, dur: 0.22 })
- S04 `shoe` at W(1,'all'), 1.88 s, luma 126, drift DD

**L2** (fday)

- S05 `jog` at W(2,'every'), 1.11 s, luma 142, drift DS
- S06 `bags` at W(2,'they'), 1.90 s, luma 151, drift DS

**L3** (fday)

- S07 `climb` at W(3,'then'), 1.86 s, luma 133, drift DF
- S08 `burp` at W(3,'it'), 1.22 s, luma 124, drift DF; beats: push('burps', 0.85, 0.7)

**L4** (froom)

- S09 `bus` at line start, 0.87 s, luma 132, drift DT
- S10 `photo` at W(4,'our'), 1.01 s, luma 146, drift DT
- S11 `flash` at W(4,'everyone'), 1.18 s, luma 123, drift 0 (held); beats: push('leg', 0.9, 0.5)

**L5** (froom)

- S12 `dinner` at line start, 3.19 s, luma 160, drift default

**L6** (froom)

- S13 `wave` at line start, 3.30 s, luma 161, drift default

**L7** (froom)

- S14 `sad` at line start, 1.67 s, luma 163, drift DD
- S15 `shout` at W(7,'mia'), 1.66 s, luma 158, drift D0; beats: crashIn('put', 0.62, { lead: -0.03, dur: 0.22 }); push('back', 0.9, 0.5)

**L8** (froom)

- S16 `yawn` at W(8,'at'), 1.74 s, luma 170, drift D0
- S17 `scrape` at W(8,'scrape'), 2.25 s, luma 168, drift DD; beats: crashIn([8, 'scrape'], 0.65, { lead: -0.02, dur: 0.22 })

**L9** (froom)

- S18 `catch` at line start, 2.14 s, luma 166, drift DD; beats: crashIn('gulp', 0.62, { lead: -0.02, dur: 0.2 })
- S19 `ate` at W(9,'it'), 1.20 s, luma 165, drift DD

**L10** (froom)

- S20 `flip` at line start, 0.75 s, luma 170, drift D0
- S21 `narrow` at W(10,'offended'), 0.73 s, luma 154, drift DD
- S22 `back` at W(10,'mia#1'), 1.76 s, luma 163, drift D0; beats: crashIn('put', 0.62, { lead: -0.03, dur: 0.22 })

**L11** (froom)

- S23 `jelly` at line start, 3.32 s, luma 162, drift D0; beats: push('three', 0.85, 0.9)

**L12** (froom)

- S24 `every` at line start, 2.43 s, luma 162, drift DF
- S25 `point` at W(12,'the#1'), 1.60 s, luma 148, drift D0; beats: push('move', 0.88, 0.6)

**L13** (froom)

- S26 `tchr` at line start, 3.46 s, luma 154, drift D0; beats: push('chairs', 0.88, 0.9)

**L14** (froom)

- S27 `sink` at line start, 2.40 s, luma 171, drift DT
- S28 `nope` at W(14,'nope'), 0.98 s, luma 167, drift DT

**L15** (fgold)

- S29 `home` at line start, 1.95 s, luma 124, drift DS
- S30 `sway` at W(15,'swaying'), 2.17 s, luma 130, drift D0; beats: push('groceries', 0.88, 0.8)

**L16** (fgold)

- S31 `swing` at line start, 3.15 s, luma 124, drift DD; beats: crashIn([16, 'scrape'], 0.62, { lead: -0.02, dur: 0.22 })

**L17** (fgold)

- S32 `tug` at line start, 3.16 s, luma 127, drift D0; beats: push('his', 0.86, 0.9)

**L18** (fgold)

- S33 `slide` at line start, 1.81 s, luma 124, drift D0; beats: crashIn('gulp', 0.62, { lead: -0.02, dur: 0.2 })
- S34 `hat` at W(18,'just'), 2.62 s, luma 127, drift DD

**L19** (fgold)

- S35 `roll` at line start, 0.56 s, luma 132, drift DS
- S36 `burp` at W(19,'the#1'), 2.19 s, luma 103, drift DF; beats: push('burped', 0.86, 0.7)

**L20** (fnightin)

- S37 `hat` at line start, 3.31 s, luma 100, drift DT

**L21** (fnight)

- S38 `sneak` at line start, 1.74 s, luma 94, drift DF
- S39 `snore` at W(21,'the#1'), 1.27 s, luma 89, drift DF; beats: push('snored', 0.88, 0.8)

**L22** (fnight)

- S40 `step` at line start, 1.27 s, luma 107, drift D0
- S41 `eyes` at W(22,'two'), 1.65 s, luma 83, drift DD; beats: crashIn([22, 'two'], 0.55, { lead: 0.25, dur: 0.22 })

**L23** (fnight)

- S42 `every` at line start, 1.37 s, luma 106, drift DF
- S43 `couch` at W(23,'couches'), 0.82 s, luma 91, drift DS
- S44 `bench` at W(23,'benches'), 0.78 s, luma 110, drift DS
- S45 `dentist` at W(23,'the'), 0.95 s, luma 91, drift DS
- S46 `high` at W(23,'high'), 1.02 s, luma 90, drift DS

**L24** (fnight)

- S47 `ring` at line start, 3.19 s, luma 120, drift DF; beats: crashIn([24, 'scrape'], 0.7, { lead: 0.0, dur: 0.25 })
- S48 `b2b` at W(24,'until'), 1.64 s, luma 112, drift DD; beats: push('touched', 0.88, 0.6)

**L25** (fnight)

- S49 `buckle` at line start, 3.39 s, luma 111, drift D0; beats: push('shook', 0.9, 0.6)

**L26** (fnight)

- S50 `lean` at line start, 2.19 s, luma 76, drift DF; beats: push('open', 0.86, 0.8)
- S51 `inside` at W(26,'inside'), 1.92 s, luma 107, drift DD; beats: push('hand', 0.85, 0.6)
- S52 `eye` at W(26,'waving'), 1.31 s, luma 100, drift DD

**L27** (fnight)

- S53 `saw` at line start, 1.31 s, luma 106, drift default
- S54 `mem6` at W(27,'and'), 0.98 s, luma 128, drift DT; beats: push('remembered', 0.88, 0.8)
- S55 `mem12` at W(27,'every'), 2.22 s, luma 121, drift DT; beats: push('still', 0.86, 0.7)

**L28** (fnight)

- S56 `mouth` at line start, 1.34 s, luma 91, drift DD
- S57 `sky` at W(28,'upside'), 2.53 s, luma 77, drift DD; beats: push('sky', 0.88, 0.6)

**L29** (fnight)

- S58 `flipit` at line start, 1.72 s, luma 110, drift 0

**L30** (fnight)

- S59 `stool` at line start, 0.56 s, luma 138, drift D0
- S60 `bench` at W(30,'flip#1'), 0.66 s, luma 107, drift D0
- S61 `highc` at W(30,'flip#2'), 0.65 s, luma 89, drift D0
- S62 `wide` at W(30,'stool'), 2.27 s, luma 114, drift DF
- S63 `every` at W(30,'every'), 1.28 s, luma 125, drift D0; beats: push('limp', 0.88, 0.6)

**L31** (fnight)

- S64 `looms` at line start, 1.89 s, luma 89, drift DF; beats: push('big', 0.88, 0.8)
- S65 `town` at W(31,'the#1'), 1.02 s, luma 100, drift DF
- S66 `point` at W(31,'everyone'), 1.89 s, luma 92, drift D0

**L32** (fnight)

- S67 `thoom` at line start, 0.55 s, luma 109, drift DF; beats: crashIn([32, 'thoom'], 0.72, { lead: -0.02, dur: 0.25 }); shake([32, 'thoom'], 1.3)
- S68 `cough` at W(32,'upside'), 2.45 s, luma 101, drift DF

**L33** (fsun)

- S69 `band` at line start, 0.91 s, luma 115, drift D0
- S70 `mail` at W(33,'the'), 1.96 s, luma 119, drift D0; beats: push('1987', 0.86, 0.7)
- S71 `dad` at W(33,'and'), 2.27 s, luma 125, drift D0; beats: push('ribbon', 0.88, 0.6)

**L34** (fsun)

- S72 `pile` at line start, 2.06 s, luma 116, drift D0
- S73 `coins` at W(34,'like'), 1.86 s, luma 126, drift DD; beats: push('coins', 0.88, 0.6)

**L35** (fsun)

- S74 `sit` at line start, 2.26 s, luma 110, drift DF
- S75 `sign` at W(35,'first'), 1.40 s, luma 116, drift D0

**L36** (froom)

- S76 `badge` at line start, 1.50 s, luma 172, drift D0
- S77 `reach` at W(36,'she'), 2.38 s, luma 147, drift D0; beats: push('twitched', 0.86, 0.5)

**L37** (fsun)

- S78 `walk` at line start, 2.38 s, luma 112, drift D0
- S79 `lens` at W(37,'so'), 3.77 s, luma 112, drift DT

## 3. Chairs per line
- L0-L1: the red armchair (hook, gulp, shoe cough-up). L2: a bench creeps along the north walk behind the jogger. L3: the Big Chair
  climbs (`C.climb`, k = (burps - 0.3 - then) / 2.79) and burps.
- L4: the bus seats; class photo kids on one leg. L5-L7: the kitchen stools (Dad's dinner; Mia's flip; Mom flips it back).
- L8-L10: the bakery stools (yawn, scrape, the bow gulp, the offended flip, PUT IT BACK). L11-L12: three school chairs creep down the
  hall from `W(11,'three') - 0.6`; at L12 nine chairs are in the hall.
- L13: the classroom chairs behind the teacher. L14: the toilet (nope). L15-L18: the porch swing (sway, SCRAPE, the tug, the slide, the
  boot drops at 'and'). L19: the Big Chair rolls and burps.
- L20: the living room armchair eats Dad's hat. L21-L22: the Big Chair snores in the square, then its button eyes open.
- L23: the street chairs waddle in (couches, benches, the dentist chair, the high chair). L24-L25: the ring of 24 (`C.ringSlots`,
  rIn 1.75, gap 0.22). It closes 6.5 m to 3.4 at 'scrape', 2.0 at 'scrape#1', 0.9 at 'closer' and 0 at 'touched'.
- L26-L28: the Big Chair leans in and opens; Dad waves from deep in the mouth; the bakery stool in the ring; the sky bite.
- L29-L32: the flip montage (staggered flips, all limp), the Big Chair looms, the tip-over (`tipT` from `W(31,'grab')` to
  `W(32,'thoom')`), then the cough-up arcs. L33-L35: sunrise; the chairs are limp and the people sit on them; the sign reads RESTING.
  L36: the bakery stool twitches. L37: the walk home, then the whisper.

## 4. Deviations and known issues
- **Pace:** the median is 1.76 s over 79 shots, below the 2-2.3 s target. L23 (5 street inserts) and L30 (5 flips) drive it down. If
  they need to be longer, merge `couch` with `bench` in L23 and `bench` with `highc` in L30.
- **Flash:** the L4 class-photo flash is a look swap (`fflash`) on the `flash` sub-shot, not a timed flash.
- **The 1 s SCRAPE over black** after the end needs TOTAL extended (sound/engine), which is out of scope for this file.
- **S77 (L36 `reach`):** Mia is small and partly hidden by the bakery shelf. It is readable but weak; it needs a better lens.
- **Ring shots (S47-S51, S59-S63):** they are busy by design. In S50 (L26 `lean`) a ring couch fills the lower third, and in S59 and S61
  a near chair or Daniel's back fills part of the frame.
- **S67 (THOOM):** a pajama head sits at the bottom edge of the frame.
- **S07 (L3 `climb`):** the town sign is in the foreground. It is in-world text, but the frame is busy.

## 5. Beats
- **crashIn:** [1,'gulp'], L7 'put', [8,'scrape'], L9 'gulp', L10 'put', [16,'scrape'], L18 'gulp', [22,'two'] (lead 0.25),
  [24,'scrape'], [32,'thoom'].
- **shake:** [32,'thoom'] 1.3 (the only one).
- **push:** burps, leg, back, three, move, chairs, groceries, his, burped, snored, touched, shook, open, hand, remembered, still, sky,
  limp, big, 1987, ribbon, coins, twitched (see section 2 for each push's line and amount).
- **Stillness:** L29 `flipit`, drift 0, with the push ending at WE(29,'it').
