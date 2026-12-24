# #16 "Hug Before Midnight" shot list

The shot list for #16 (vertical 1080x1920 Roblox-style Short). It is written against the fixed narration and its
timing (`build/timing.json`, 36 lines L0-L35, 133.636 s, a Piper placeholder voice) and the story (`docs/SCRIPT.md`,
design `docs/STAGING.md` r1). The words never change.

- **Runnable version:** `web/test/sl16.js` (`TEST=sl16`) is this list as code: `SUB[0..35]` (73 sub-shots) and the staging of every
  line. Every cut and beat is keyed to a WORD (`W(line, 'word', n)`, or `at: 'word'` / `'word#n'` in a sub-shot), never to
  absolute seconds, so the real voice can be dropped in and everything moves with it. `W` throws on a missing word.
- **Stills:** one 540x960 still per shot at the middle of the shot (FRAC 0.5) in
  `/tmp/claude-0/s/949951425115/scratchpad/s16hug/shotlist/final/S01_50.jpg` ... `S73_50.jpg`, with contact sheets
  `/tmp/claude-0/s/949951425115/scratchpad/s16hug/shotlist/final/sheet_1.jpg` ... `sheet_5.jpg` (label `S## L# luma`).
  The lens probes used to choose the chain lenses are in `web/test/sl16p.js` (`TEST=sl16p`).
- **Line numbers:** L0-L35 are `timing.json` indices (= the engine line `i`). Shots S01-S73 are the engine segments in order (one
  sub-shot = one segment). Times in the headings are the voice times for this placeholder take, for reading only.
- **Acts (this task):** act 1 = L0-L12, act 2 = L13-L23, act 3 = L24-L35. **Different:** `docs/SETUP_16.md` and the act stub
  files still split 0-13 / 14-26 / 27-35. When the acts are written, use the split here, or move the stubs to it.

---

## 1. Global rules

### 1.1 Camera (the #12 / #13 grammar)
- fov 85, roll 0, `E.CAM.cutOffset = 0.03`. Hard cuts only, on sentence starts. The camera is never still: every sub-shot has a
  drift (`D0` near, `DF` far, `DD` slow inserts and faces) and an eased push, crane, track or pull-out.
- **Shot length:** 73 shots, median 1.85 s, mean 1.84 s (min 0.72, max 3.10). This is a little faster than the 2-2.3 s target;
  the short ones are word-locked punches (S07 "mid-sneeze", S16 "Everyone ran", S34 "Leo found me", S46 "One", S60 "BONG").
- **Crash-ins** (`B.crashIn(word, k)`; k is the distance multiplier, so 0.7 = 30 % closer): "twelve" (L0), "ice" (L1), "statues" (L2),
  "glasses" (L5), "pink" (L11), "pushing" (L17), "pink" + "mitten" (L18), "bong" (L20), "hugged" (L23), "slammed" + "glasses" (L27),
  "bong" (L28), "crack" (L30), "midnight" (L31), "glasses" (L34). Each lands with the whole head (or the whole fist) inside the frame.
  A tight lens uses k 0.6-0.75; only the wide ones go to 0.3-0.5.
- **THE ONE SHAKE:** L27 `shakeAt: 'slammed'`. The BONGs (L20, L28) get a crash-in and the bell hit; the L7 burst gets a white flash.
- **Framing:** eyes in the top 30-45 % of the frame (the captions sit on the chest at 66 %). Named faces 15-35 % of the frame height.
  No head cut on a story beat. One-word lower-case captions (the engine default).
- **Lens clearance:** no lens inside a body, a coat, a statue or the smoke. In the chain (L23-L31) Daniel side-hugs Leo from Leo's
  LEFT and every face turns to Leo's FRONT (`chainHug look +1`), so the lenses sit in FRONT of Leo, side -0.9 .. +0.5,
  forward 2.2-3.5 u (`rel(LEO, LRY, side, fwd, y)`). From Leo's left side you only see Daniel's back (round 1 and 2 stills).
- **Light:** mean luma >= 65 on every frame. Final stills: 104-176 (no dark frame).

### 1.2 Looks and clock
- `hnight` this year (L0-L5, L14, L19-L35); `hflash` last year (L6-L12, warm and soft); `hday` the days after (L12 S27, L13);
  **`hmia`** Mia's memory (L15 S33-S34, L16-L18 inserts) = `hflash` + `SET.flashTint('mia')` (there is no separate look).
- Clock: `clockThis` (11:58-11:59, moving) this year until L19; 12:00 from the BONG (L20) to L30; 12:00.5 (L31-L32); 12:01-12:03 (L33-L35).
  Last year: `clockLast` (L6-L10), 12:01 (L11), 12:02 (L12); the day 10:25 / 10:40.

### 1.3 Chimes and bells (word-keyed)
- `SET.chimes(T, CHN)` puts the big number on screen on the chime word; `SET.bellAt(T, BELLS)` swings the bell 0.08 s before it:
  **1** `W(20,'one')` 84.24, **2** `W(21,'two')` 88.05, **3** `W(21,'three')` 88.81, **4** `W(22,'four')` 90.38, **5** `W(22,'five')` 91.17, **6** `W(22,'six')` 91.96, **7** `W(23,'seven')` 94.89, **8** `W(24,'eight')` 97.00, **9** `W(25,'nine')` 100.27, **10** `W(25,'ten')` 100.97, **11** `W(26,'eleven')` 103.32, **12** `W(28,'twelve')` 110.25.
- BONG 1 on `W(20,'bong')` 83.50, BONG 12 on `W(28,'bong')` 109.53. Last year's bells (`BELL_LY`): "chiming" (L8), "then" + "into" (L9), "but" (L10).

### 1.4 Continuity
- **Glasses:** Daniel wears them in every shot, except when they fly off: L5 (on "glasses"), L27 (on "glasses"), L34 (on "off"),
  and L35 where Leo catches them (`glassesCatch`, on "catches"). From L27 to L33 he has no glasses (`glassesFly` keeps them off).
- **Mittens (pink):** shown in every Mia shot. **Decision (differs from STAGING.md, which loses the mitten on L7 "slipped"):** last year
  Mia wears the PAIR until Leo's shove (L16 `push16` k > 0.55); from then on she has only the LEFT one, and Leo's left fist holds
  the right one (L18 S42 shows it coming off at "off"). This year (L5, L13-L14, L19-L35) she wears the left one only. Her bare right
  hand is hidden (S31 `hands 0`, lens on her left) until **L19 S43**, where she holds it up to the lens.
- **The fist:** before L17 Leo's pose reads as POINTING at the fireworks (S23 along the arm to the bursts), and the pink in his fist
  is a small ambiguous blob (`mitten 'blob'`, S24 and S40). The full mitten (thumb, cuff, pom-pom, `mitten 'full'`) shows first in S41 on "mitten".
- **Leo's pose:** one pose for the push follow-through and the statue (right arm out 25 deg above horizontal, arm x 2.02, z 0.1;
  left fist down-forward), so the L17 match cut works.

### 1.5 Crowds (`crowd16`, extras v0-v35 and t1-t6)
- Every exterior has a crowd, placed after `cam()` from the lens position and direction. Modes: **pair** (L0, L20: people closing
  into hugs), **hug** (the default this year: every couple locked), **scatter** (last year in the smoke: L7-L9, L15-L18 memories),
  **look** (L10-L11: a ring of faces turned to the new statue). Days (L12 S27, L13): 3-4 extras walking or chatting (v3, v12, v29, v7).
- `clear: [[x, z, r]]` keeps the named people free (2.6 u round the family, 4 u round Leo in the chain: the empty ring is the story).

### 1.6 Sound (cue list, not built yet)
- Beds: a tick-tock under the rule (L0-L4) and before midnight (L14-L19); the flashback beds muffled (L6-L12, L15-L18).
- Hits: the ice LOCK (L1 "ice"), the burst (L7), BONG 1 (L20), the chime per number (L20-L28), BONG 12 (L28), the CRACK (L30).
- Comic: the flush / door (L3), the glasses ping (L5, L27, L34), the catch snap (L35). Per-line cues are in section 2.

---

## 2. The shots

### ACT 1 (L0-L12): the rule, the statues, Daniel and Mia, last year

#### L0 · 0.15-3.74 (3.6 s) · "In this town, on New Year's Eve, you have to be in a hug when the clock strikes twelve."
- **Understand:** the rule of the town: at twelve you must be in a hug. The hook shows the tower, the crowd pairing up, and a man with nobody.
- **Set / look:** `hnight` (the square, fireworks `fwShow`, the restroom door lit 0.55). Clock 11:59 (`clockThis`).
- **Shots:**
  - **S01 `hook`** (cut at the line start; 0.00-1.98, 2.0 s; luma 121): HOOK: the clock tower at 11:59 over the full square, the crowd PAIRING into hugs, s_lone alone in the front right
    Lens P `[3.6, 2.1, 17.5]`, L `[0, 10, -24]`; beats `B.push('new', 0.8, 1.0)`.
  - **S02 `pair`** (at "you"; 1.98-4.25, 2.3 s; luma 129): "you have to be in a hug when the clock strikes twelve" couples closing; CRASH 1 on s_lone's face "twelve"
    Lens P `A(orb(SL, SLR, -0.35, 4.3, 1.75))`, L `A(at(rel(SL, SLR, 0.5, 0), 1.3))`; beats `B.crashIn('twelve', 0.5, { lead: -0.08 })`.
- **Cast / poses:** s_lone (green puffer, scarf) at SL, worried -> scared on "clock", head scanning, ARMS DOWN (`armsDown`, no rest pose).
- **Extras:** `crowd16` mode **pair** (couples walking into each other and closing), the far ring hugging.
- **Sound:** crowd murmur, a far firework thump on S01; a whoosh on the S02 cut.

#### L1 · 4.22-8.55 (4.3 s) · "If you're not, frost climbs up you with every chime. On the twelfth, you're ice. Forever."
- **Understand:** the cost: frost climbs one step per chime; the twelfth makes you ice forever. We SEE a person freeze (hook, 4-8 s).
- **Set / look:** `hnight`, s_lone close, the tower behind his left shoulder.
- **Shots:**
  - **S03 `frost`** (cut at the line start; 4.25-6.56, 2.3 s; luma 121): "If you're not, frost climbs up you with every chime." s_lone 3/4, the frost climbing with each chime, tilt up him
    Lens P `A(orb(SL, SLR, 0.5, 3.5, 1.35))`, L `A(at(SL, 0.8))`.
  - **S04 `ice`** (at "on"; 6.56-9.26, 2.7 s; luma 125): "On the twelfth, you're ice. Forever." his face; he locks into ice on "ice" (a cold flash). CRASH 2 "ice"
    Lens P `A(orb(SL, SLR, -0.3, 3.8, 1.95))`, L `A(at(SL, 1.75))`; beats `B.crashIn('ice', 0.7, { lead: -0.08 })`.
- **Cast / poses:** s_lone: arms down, frost rising (`SET.frost` stepped on the chime words), on "twelfth" both arms come up 0.9 (the reach), locks in ice on "ice" (`SET.ice`), cold flash.
- **Extras:** **hug** mode crowd behind him (all paired: he is the only one alone).
- **Sound:** frost crackle per step, an ice LOCK hit on "ice" (sub-bass + glass).
- **Hook check (0-8.6 s):** S01 the tower + the crowd pairing, S02 the couples and s_lone alone, S03-S04 s_lone freezing to ice.

#### L2 · 9.23-12.91 (3.7 s) · "Our square is full of statues. A man on his phone. A lady mid-sneeze."
- **Understand:** the square is full of statues from past years: the phone man, the sneeze lady.
- **Set / look:** `hnight`, the west half of the square. Statues by `statues(T)`: phone (PH), sneeze (SN), old s_c, Fenn.
- **Shots:**
  - **S05 `statues`** (cut at the line start; 9.26-10.85, 1.6 s; luma 134): "Our square is full of statues." over the west half: phone, sneeze, s_c, Mr. Fenn among the hugging crowd. CRASH 3 "statues"
    Lens P `[-4.0, 3.0, 4.6]`, L `[-10.5, 1.0, -8.0]`; beats `B.crashIn('statues', 0.4, { lead: -0.08 })`.
  - **S06 `phone`** (at "a"; 10.85-11.97, 1.1 s; luma 126): "A man on his phone." the phone statue, a lateral track
    Lens P `A(orb(PH, 0.5, -0.85, 3.4, 1.75))`, L `A(at(PH, 1.6))`.
  - **S07 `sneeze`** (at "a#1"; 11.97-13.30, 1.3 s; luma 114): "A lady mid-sneeze." the sneeze statue, a push
    Lens P `A(orb(SN, 0.3, -1.0, 3.1, 1.35))`, L `A(at(SN, 1.75))`; beats `B.push('midsneeze', 0.8, 0.6)`.
- **Cast / poses:** statue16 'phone' (arm up to the ear) and 'sneeze' (hands to the face, head back), snow on the shoulders.
- **Extras:** **hug** crowd between the statues (living couples next to the ice).
- **Sound:** a tick-tock bed; one glassy "tink" per statue cut.

#### L3 · 13.27-17.92 (4.6 s) · "Mr. Fenn ran out of the bathroom on chime eleven. Now he's ice. Still holding the toilet paper."
- **Understand:** the joke: Mr. Fenn ran out of the bathroom on chime eleven and is still holding the toilet paper.
- **Set / look:** S08 is a MEMORY (cool tint, `lk('fenn')`): the restroom door flying open. S09 back in the present at the Fenn statue by the restroom.
- **Shots:**
  - **S08 `run`** (cut at the line start; 13.30-15.79, 2.5 s; luma 142): "Mr. Fenn ran out of the bathroom on chime eleven." MEMORY insert (a past year, the cool tint): Mr. Fenn bursting out of the kiosk door, roll raised, frost already at his chest
    Lens P `A(DOOR.clone().addScaledVector(DF_, 5.2).add(v3(1.4, 1.8, 0.6)))`, L `A(at(DOOR.clone().addScaledVector(DF_, 1.4), 1.7))`.
  - **S09 `ice`** (at "now"; 15.79-18.53, 2.7 s; luma 142): "Now he's ice. Still holding the toilet paper." the Fenn statue 3/4; whip up to the roll on "still", push "toilet"
    Lens P `A(orb(FE, FENNRY, -0.45, 3.9, 1.6))`, L `A(at(FE, 2.0))`; beats `B.push('toilet', 0.8, 0.7)`.
- **Cast / poses:** Fenn bursting out mid-run (`fennRoll('raised')`), then the statue 'fenn' with the roll held up.
- **Extras:** **hug** crowd at the frame edges; the restroom door (`SET.restroomDoor`).
- **Sound:** a toilet flush + door bang on S08, a comic sting on "toilet".

#### L4 · 18.50-21.86 (3.4 s) · "And you can't hug a statue free. Ice can't hug you back, so you just freeze too."
- **Understand:** a rule we must learn before the climax: you can't hug a statue free; ice can't hug back, so you freeze too.
- **Set / look:** `hnight`, SA (the waving statue s_a) on the west side.
- **Shots:**
  - **S10 `hug`** (cut at the line start; 18.53-19.91, 1.4 s; luma 132): "And you can't hug a statue free." a woman (s_hugger) hugging the waving statue s_a, the frost starting at her feet
    Lens P `A(SA.clone().add(v3(-2.1, 1.75, 4.2)))`, L `A(SA.clone().add(v3(-0.3, 1.3, 0)))`.
  - **S11 `freeze`** (at "ice"; 19.91-22.67, 2.8 s; luma 130): "Ice can't hug you back, so you just freeze too." closer on her cheek on the ice; her frost climbs to 0.8; push
    Lens P `A(SA.clone().add(v3(-2.6, 1.9, 3.4)))`, L `A(SA.clone().add(v3(-0.25, 1.7, 0.35)))`; beats `B.push('freeze', 0.8, 0.8)`.
- **Cast / poses:** s_hugger hugs s_a (`hugStatue`), cheek on the ice; her frost 0.08 -> 0.8 from "and" to "too".
- **Extras:** **hug** crowd behind; nobody near her (the gap is the point).
- **Sound:** the frost crackle grows; no hit (it is quiet and sad).

#### L5 · 22.64-27.44 (4.8 s) · "I'm Daniel. My midnight hug is my little sister, Mia. She squeezes so hard my glasses fall off."
- **Understand:** meet Daniel (glasses) and his midnight hug, his little sister Mia; she squeezes so hard his glasses fall off (the setup for 27 / 34 / 35).
- **Set / look:** `hnight`, the family spot F.
- **Shots:**
  - **S12 `dan`** (cut at the line start; 22.67-25.77, 3.1 s; luma 117): "I'm Daniel. My midnight hug is my little sister, Mia." Daniel close (glasses), Mia (pink coat, left mitten to the lens) at his side; pull out a little on "little" so she reads
    Lens P `A(orb(F, FRY, 0.3, 1.9, 1.75))`, L `A(at(rel(F, FRY, 0.25, 0), 1.55))`; beats `B.pullOut('little', 1.35, 0, { dur: 0.7 })`.
  - **S13 `squeeze`** (at "she"; 25.77-28.05, 2.3 s; luma 119): "She squeezes so hard my glasses fall off." the lift hug; his glasses pop off on "glasses". CRASH 4 "glasses"
    Lens P `A(orb(F, FRY, 0.45, 2.4, 1.85))`, L `A(at(rel(F, FRY, 0.3, 0), 1.6))`; beats `B.crashIn('glasses', 0.7, { lead: -0.06 })`.
- **Cast / poses:** S12: Daniel + Mia side by side, happy. S13: `hug16('dan','mia', lift)`, the squeeze pulse on "squeezes", his glasses fly off on "glasses" (`glassesFly`). Mia: left mitten on (the right one is missing since last year).
- **Extras:** **hug** crowd round the family, cleared 2.6 u round F.
- **Sound:** a squeak on the squeeze, a glasses "ping" on "glasses".

#### L6 · 28.02-29.61 (1.6 s) · "My best friend Leo always hugged with us."
- **Understand:** flashback: LAST YEAR Leo, Daniel's best friend, hugged with the family.
- **Set / look:** `hflash` (warm, soft) last year, clock `clockLast`.
- **Shots:**
  - **S14 `family`** (cut at the line start; 28.05-30.12, 2.1 s; luma 110): "My best friend Leo always hugged with us." LAST YEAR (hflash): the family hug, Leo (alive) side-hugging Dad
    Lens P `A(rel(F, PI - 0.55, 0.9, 4.9, 1.75))`, L `A(rel(F, PI - 0.55, 0.7, 0, 1.3))`; push 0.12.
- **Cast / poses:** familyHug with Leo side-hugging Dad. Mia wears BOTH mittens (`mittens 'pair'`).
- **Extras:** **hug** crowd (flash grade).
- **Sound:** a soft reverse-whoosh into the flashback.

#### L7 · 30.09-34.56 (4.5 s) · "Last year, a firework fell into the crowd. Everyone ran. Mia's hand slipped out of mine."
- **Understand:** the accident: a firework fell into the crowd, everyone ran, Mia's hand slipped out of Daniel's.
- **Set / look:** `hflash`, the shell `skid` from FW_T to the burst TB, then `smoke` (SMK). A white flash on the burst (`SET.flash`, replaces the shake).
- **Shots:**
  - **S15 `skid`** (cut at the line start; 30.12-32.27, 2.2 s; luma 123): "Last year, a firework fell into the crowd." the shell falls, skids across the cobbles, BURSTS (whip-follow)
    Lens P `[0.2, 1.4, 5.2]`, L `[5.5, 0.6, -3.2]`.
  - **S16 `scatter`** (at "everyone"; 32.27-33.31, 1.0 s; luma 130): "Everyone ran." the crowd scattering out of the burst, smoke billowing; Daniel pulling Mia (foreground)
    Lens P `[-6.4, 1.7, 12.6]`, L `[1.0, 1.7, 1.5]`; push 0.15.
  - **S17 `hands`** (at "mia's"; 33.31-34.95, 1.6 s; luma 146): "Mia's hand slipped out of mine." the hands insert: her pink mitten slides out of his hand (she keeps both mittens)
    Lens P `A(D7.clone().lerp(M7, 0.5).add(v3(0.6, 1.3, 2.6)))`, L `A(D7.clone().lerp(M7, 0.5).add(v3(0, 0.95, 0)))`; beats `B.push('slipped', 0.8, 0.6)`.
- **Cast / poses:** S15 the shell skids. S16 the scatter: Daniel pulling Mia. S17 the hands insert: her mittened hand slides out of his (both mittens still on).
- **Extras:** the crowd scatters (crowd16 run-away from SMK inside the shot).
- **Sound:** fizz + skid, BOOM on the burst, screams, running feet.

#### L8 · 34.92-37.07 (2.1 s) · "I screamed her name. The clock was already chiming."
- **Understand:** Daniel screams Mia's name; the clock is already chiming (the danger is now).
- **Set / look:** `hflash`, smoke, the tower in the back; last year's bells `BELL_LY`.
- **Shots:**
  - **S18 `scream`** (cut at the line start; 34.95-37.46, 2.5 s; luma 114): "I screamed her name. The clock was already chiming." Daniel screaming into the smoke, low 3/4 up at him, the clock tower behind; crane up to the face on "clock"; the bell swings on "chiming"
    Lens P `A(D8.clone().add(v3(0.9, 0.95, 2.7)))`, L `A(D8.clone().add(v3(0.2, 2.3, -3.0)))`; beats `B.crane('clock', 7, { dur: 0.8 })`.
- **Cast / poses:** Daniel screaming (`SET.scream`), low 3/4, the tower and the smoke behind.
- **Extras:** **scatter** crowd (running past him).
- **Sound:** his scream (VO), the first bell BONG under "chiming".

#### L9 · 37.43-41.60 (4.2 s) · "Then Mia came flying out of the smoke, into Dad's arms. I grabbed Mom. We made it."
- **Understand:** Mia flies out of the smoke into Dad's arms; Daniel grabs Mom. They made it (and that is why Leo was alone).
- **Set / look:** `hflash`, smoke; DADC = where Dad catches her.
- **Shots:**
  - **S19 `fly`** (cut at the line start; 37.46-40.18, 2.7 s; luma 119): "Then Mia came flying out of the smoke, into Dad's arms." side-on at the catch point: Mia shoots out of the smoke (a mitten first), into Dad's arms on "into" (her right hand already bare: the right mitten stayed in Leo's fist)
    Lens P `A(rel(DADC, DRY9, 1.7, 3.3, 1.5))`, L `A(rel(DADC, DRY9, 0, 1.0, 1.45))`.
  - **S20 `mom`** (at "i"; 40.18-42.21, 2.0 s; luma 125): "I grabbed Mom. We made it." Daniel grabbing Mom in the smoke, his face over her shoulder
    Lens P `A(orb(M9, MRY9, 0.5, 3.4, 1.9))`, L `A(rel(M9, MRY9, 0, 0.4, 1.5))`; beats `B.push('grabbed', 0.8, 0.6)`.
- **Cast / poses:** S19 side-on at the catch: Mia airborne into Dad's reach (`reach 0.9`). S20 Daniel + Mom hug, her face over his shoulder.
- **Extras:** **scatter** crowd.
- **Sound:** a whoosh on the flight, a soft thud on the catch, a bell under "then" and "into".

#### L10 · 42.18-44.16 (2.0 s) · "But when the smoke cleared, there was a new statue."
- **Understand:** the smoke clears off a new statue: Leo, alone.
- **Set / look:** `hflash`, the smoke clearing (`Tclear` = "but" - 0.8).
- **Shots:**
  - **S21 `clear`** (cut at the line start; 42.21-44.55, 2.3 s; luma 131): "But when the smoke cleared, there was a new statue." the smoke drifts off a SHAPE: Leo, iced, arm out toward the tower and the fireworks (no fist close, no pink readable); a slow push
    Lens P `A(orb(LEO, LRY, -0.95, 5.0, 1.7))`, L `A(at(LEO, 1.7))`; push 0.25.
- **Cast / poses:** statue16 'leo' (THE pose: right arm out 25 deg up, left fist down-forward) with the pink BLOB in the fist (`mitten 'blob'`).
- **Extras:** **look** crowd: everyone turned to the statue, a ring of faces.
- **Sound:** wind, the last bell "but", a sad pad.

#### L11 · 44.52-51.65 (7.1 s) · "Leo. Alone. One arm out, pointing at the fireworks. His other hand, squeezing something pink. Leo always had candy."
- **Understand:** what Daniel THOUGHT: Leo let go to point at the fireworks, and he had candy in his fist. (Plant: the pose reads as pointing; the pink is a small blob.)
- **Set / look:** `hflash` then the clock at 12:01. Fireworks over the arm.
- **Shots:**
  - **S22 `face`** (cut at the line start; 44.55-45.98, 1.4 s; luma 121): "Leo. Alone." his iced face, 3/4 front (the ice engraving reads as Leo)
    Lens P `A(orb(LEO, LRY, 0.4, 2.3, 1.85))`, L `A(at(LEO, 1.62))`; push 0.15.
  - **S23 `arm`** (at "one"; 45.98-48.10, 2.1 s; luma 104): "One arm out, pointing at the fireworks." low behind his right shoulder ALONG the arm: the arm + the bursts over the tower in ONE frame (bursts keyed on "pointing" / "fireworks")
    Lens P `A(rel(LEO, LRY, 0.55, -1.5, 1.35))`, L `A(rel(LEO, LRY, 0.6, 6.0, 4.5))`.
  - **S24 `fist`** (at "his"; 48.10-50.61, 2.5 s; luma 137): "His other hand, squeezing something pink." the fist close: the small pink blob (could be candy). CRASH 5 "pink"
    Lens P `A(FIST.clone().add(rel(v3(), LRY, -1.3, 0.9, 0.15)))`, L `A(FIST.clone())`; beats `B.crashIn('pink', 0.45, { lead: -0.06 })`.
  - **S25 `shrug`** (at "leo#1"; 50.61-52.56, 1.9 s; luma 128): "Leo always had candy." Daniel (last year) shrugging at the statue, palms up
    Lens P `A(orb(D11, RY11, 0.25, 2.4, 1.75))`, L `A(at(D11, 1.45).lerp(at(LEO, 1.5), 0.25))`.
- **Cast / poses:** S22 Leo's iced face. S23 low behind his RIGHT shoulder along the pointing arm to the bursts. S24 the fist close: a small pink blob, ambiguous (could be candy). S25 last-year Daniel shrugging (`SET.shrug`, palms up).
- **Extras:** **look** crowd (S22-S24) and the shrug in a thinner crowd.
- **Sound:** a firework crackle on "fireworks", a small candy-wrapper rustle on "candy".

#### L12 · 52.53-56.19 (3.7 s) · "I thought he let go of us to watch the fireworks. I was so mad, I never visited him."
- **Understand:** Daniel turned his back; he was so mad he never visited.
- **Set / look:** S26 `hflash` night (12:02) over the statue's shoulder; S27 `hday` DAYS LATER (10:25), the same square in daylight.
- **Shots:**
  - **S26 `turn`** (cut at the line start; 52.56-54.43, 1.9 s; luma 140): "I thought he let go of us to watch the fireworks." over the statue's shoulder: Daniel turning his back, walking off
    Lens P `A(rel(LEO, LRY, -0.75, -1.25, 2.2))`, L `A(at(A12.clone().lerp(B12, 0.35), 1.3))`.
  - **S27 `never`** (at "i#1"; 54.43-56.58, 2.2 s; luma 165): "I was so mad, I never visited him." DAYS PASS (hday): Daniel crossing the square past the statue, head turned away
    Lens P `A(rel(LEO, LRY, -0.5, 11.5, 1.7))`, L `A(at(rel(LEO, LRY, -1.5, 6.5), 1.4))`.
- **Cast / poses:** S26 `walkAway` (stiff fast walk, fists). S27 `E.walk` A12b->B12b, his head turned away from the statue (Head yaw +0.9).
- **Extras:** S26 **hug** crowd; S27 the DAY crowd: v3, v12 walking through, v29 + v7 chatting (sparse by design, daytime).
- **Sound:** footsteps, a time-cut whoosh into day, birds.

### ACT 2 (L13-L23): the days, Mia's confession, THE REVEAL, the run

#### L13 · 56.55-59.69 (3.1 s) · "But Mia hugs his leg every day. "So he's not lonely," she says."
- **Understand:** but Mia hugs his leg every day, so he's not lonely.
- **Set / look:** `hday`, the clock at 10:40, snow 0.5 on the statue.
- **Shots:**
  - **S28 `far`** (cut at the line start; 56.58-58.08, 1.5 s; luma 166): "But Mia hugs his leg every day." DAY: from behind Daniel far across the square, Mia kneeling at the statue's leg
    Lens P `A(rel(D13, RY13, 0.9, -1.6, 1.75))`, L `A(at(D13, 1.4).lerp(at(LEO, 1.0), 0.7))`; push 0.1.
  - **S29 `leg`** (at "so"; 58.08-60.30, 2.2 s; luma 159): '"So he's not lonely," she says.' Mia close at the leg (left mitten to the lens)
    Lens P `A(rel(LEO, LRY, 1.3, 2.2, 1.0))`, L `A(rel(LEO, LRY, 0.35, 0.4, 0.75))`; push 0.12.
- **Cast / poses:** Mia `legHug` (kneeling, both arms round the shin, cheek on it), left mitten only. S28 Daniel far, watching.
- **Extras:** day extras v3 (walking), v29, v7.
- **Sound:** birds, a soft music-box motif (Mia's theme).

#### L14 · 60.27-63.19 (2.9 s) · "This year, right before midnight, Mia started crying."
- **Understand:** this year, right before midnight: Mia starts crying.
- **Set / look:** `hnight`, the clock at 11:58 (`clockThis`), the bell.
- **Shots:**
  - **S30 `clock`** (cut at the line start; 60.30-62.22, 1.9 s; luma 117): "This year, right before midnight," the clock face at 11:58 (the hands start moving), the bell, a slow push
    Lens P `[1.6, 13.6, -12.6]`, L `[0, 18.4, -24]`; push 0.18.
  - **S31 `cry`** (at "mia"; 62.22-63.58, 1.4 s; luma 138): "Mia started crying." Mia close, her chin wobbling, breath fog (left mitten in frame)
    Lens P `A(rel(F, PI - 0.3, -0.35, 1.45, 1.15))`, L `A(rel(F, PI - 0.3, 0, 0, 0.98))`.
- **Cast / poses:** S31 Mia `cry` (`hands 0`: her bare right hand is NOT shown yet), breath fog, left mitten in frame. Daniel off to the side.
- **Extras:** **hug** crowd round F.
- **Sound:** the tick-tock bed comes back, a held tone.

#### L15 · 63.55-67.57 (4.0 s) · ""It's my fault Leo is ice. Last year, I got lost. Leo found me.""
- **Understand:** Mia's confession, part 1: it's her fault; last year she got lost; Leo found her.
- **Set / look:** S32 `hnight` (this year). S33-S34 `hmia` = `hflash` + `SET.flashTint('mia')` (Mia's memory, pink-violet), 11:59.8, smoke.
- **Shots:**
  - **S32 `fault`** (cut at the line start; 63.58-65.05, 1.5 s; luma 128): '"It's my fault Leo is ice.' this year: Mia to Daniel, over his shoulder, tears
    Lens P `A(rel(D15, RYD15, 2.2, -0.2, 1.5))`, L `A(at(F, 1.0))`; push 0.12.
  - **S33 `lost`** (at "last"; 65.05-66.98, 1.9 s; luma 153): 'Last year, I got lost.' MIA'S MEMORY (hmia): Mia alone in the smoke at her eye height, crying (both mittens)
    Lens P `A(orb(M15, RYM15, 0.25, 2.2, 1.1))`, L `A(at(M15, 0.95))`; push 0.15.
  - **S34 `found`** (at "leo#1"; 66.98-67.96, 1.0 s; luma 145): 'Leo found me."' Leo coming through the smoke to her, reaching for her hand
    Lens P `A(rel(M15, RYM15, -0.9, -1.3, 1.3))`, L `A(at(orb(M15, RYM15, 0.1, 2.3, 0), 1.45))`.
- **Cast / poses:** S32 Mia to Daniel, tears, over his right shoulder. S33 Mia alone in the smoke at her eye height, BOTH mittens. S34 Leo coming through the smoke, reaching.
- **Extras:** S32 **hug**; S33-S34 **scatter** runners in the smoke.
- **Sound:** muffled crowd under the memory, a heartbeat.

#### L16 · 67.93-71.74 (3.8 s) · ""He dragged me to Dad and pushed me. Then the crowd swallowed him. I was too scared to tell.""
- **Understand:** Leo dragged her to Dad and PUSHED her; then the crowd swallowed him; she was too scared to tell.
- **Set / look:** `hmia` 11:59.9, a light smoke bank set back on Leo's left (k 0.4, it no longer hides the action). S37 back to `hnight`.
- **Shots:**
  - **S35 `drag`** (cut at the line start; 67.96-69.38, 1.4 s; luma 151): '"He dragged me to Dad and pushed me.' side-on: Leo running her to Dad by the hand, then THE SHOVE on "pushed" (his right arm thrusts out to THE angle; his left hand still closing on her mitten); Dad catching at the catch point
    Lens P `A(rel(LEO, LRY, 3.4, 0.8, 1.35))`, L `A(rel(LEO, LRY, 0, 0.6, 1.1))`; beats `B.push('pushed', 0.85, 0.5, { lead: -0.05 })`.
  - **S36 `swallow`** (at "then"; 69.38-70.70, 1.3 s; luma 151): 'Then the crowd swallowed him.' her view from Dad's arms: the running crowd closing over Leo, frozen in the push
    Lens P `A(rel(LEO, LRY, -2.8, 6.5, 1.9))`, L `A(at(LEO, 1.3))`; push 0.12.
  - **S37 `scared`** (at "i"; 70.70-72.55, 1.8 s; luma 148): 'I was too scared to tell."' this year: Mia crying hard (hands to her eyes)
    Lens P `A(rel(F, PI - 0.3, -0.4, 1.45, 1.2))`, L `A(rel(F, PI - 0.3, 0, 0, 1.0))`.
- **Cast / poses:** S35 `dragBy('leo','mia')` then `push16` on "pushed": wind-up, thrust, Mia flies to Dad (DADC). From k 0.55 Mia wears only the LEFT mitten: the right one stays in Leo's left fist (`fistMitten 'blob'`). S36 the crowd closing over Leo (frost 0.25). S37 Mia crying (hands to her eyes).
- **Extras:** **scatter** crowd (from SMK) clearing round Leo / Dad only in S35.
- **Sound:** a whoosh on "pushed", the crowd roar swells on "swallowed".

#### L17 · 72.52-74.20 (1.7 s) · "Leo wasn't pointing. He was pushing."
- **Understand:** THE REVEAL: Leo wasn't pointing, he was PUSHING. Match cut: the push pose = the statue pose.
- **Set / look:** S38 `hmia` (last year, not iced), S39 present `hnight` statue. SAME lens LREV_P / LREV_L in both (the match cut on "He").
- **Shots:**
  - **S38 `push`** (cut at the line start; 72.55-73.64, 1.1 s; luma 139): "Leo wasn't pointing." Mia's memory: Leo in the follow-through of the shove (THE pose, not iced), Mia flying off toward Dad; the lens L_REV
    Lens P `A(LREV_P)`, L `A(LREV_L)`.
  - **S39 `statue`** (at "he"; 73.64-74.91, 1.3 s; luma 124): "He was pushing." MATCH CUT on "He": the statue in the SAME pose, SAME lens. CRASH 6 "pushing"
    Lens P `A(LREV_P)`, L `A(LREV_L)`; beats `B.crashIn('pushing', 0.7, { lead: -0.05 })`.
- **Cast / poses:** S38 Leo in the push follow-through (arm x 2.02 = THE statue angle), Mia flying off. S39 the statue in the identical pose.
- **Extras:** S38 scatter runners in a thin haze; S39 the hug crowd.
- **Sound:** a reverse-cymbal into "He", a hard hit on "pushing".
- **Reveal timing:** S38 runs "Leo wasn't pointing" in the memory; the match cut lands on "He" (W(17,'he') 73.68) with the same lens; crash-in on "pushing" (73.87).

#### L18 · 74.88-79.02 (4.1 s) · "And the pink thing in his fist? Not candy. Mia's mitten. It came off in his hand."
- **Understand:** the pink thing in his fist is not candy: it's Mia's mitten; it came off in his hand.
- **Set / look:** S40-S41 the statue (`hnight`, fist), S42 memory insert (`hmia`).
- **Shots:**
  - **S40 `fist`** (cut at the line start; 74.91-77.14, 2.2 s; luma 141): "And the pink thing in his fist? Not candy." the fist close (blob still): CRASH 7 "pink"
    Lens P `A(FIST.clone().add(rel(v3(), LRY, -1.9, 1.2, 0.1)))`, L `A(FIST.clone().add(v3(0, -0.05, 0)))`; beats `B.crashIn('pink', 0.65, { lead: -0.06 })`.
  - **S41 `mitten`** (at "mia's"; 77.14-78.04, 0.9 s; luma 142): "Mia's mitten." a closer, lower angle: the WHOLE mitten (thumb, cuff, pom-pom) for the first time. CRASH 8 "mitten"
    Lens P `A(FIST.clone().add(rel(v3(), LRY, -0.95, 0.95, 0.05)))`, L `A(FIST.clone().add(v3(0, 0.0, 0)))`; beats `B.crashIn('mitten', 0.35, { lead: -0.05 })`.
  - **S42 `came`** (at "it"; 78.04-79.83, 1.8 s; luma 161): "It came off in his hand." Mia's memory insert: his left hand closing on her mitten as she flies away
    Lens P `A(rel(LEO, LRY, -1.6, 2.3, 1.0))`, L `A(rel(LEO, LRY, -0.5, 1.0, 0.95))`.
- **Cast / poses:** S40 the fist close, still the blob (`mitten 'blob'`). S41 lower and closer: the WHOLE mitten for the first time (`mitten 'full'`). S42 Leo's left hand closing on her mitten as she flies away (it comes off at "off").
- **Extras:** hug crowd soft behind the fist; S42 scatter.
- **Sound:** a glass tick on "pink", a soft swell on "mitten".
- **Reveal timing:** the blob stays a blob through "pink" (75.07); the full mitten on "mitten" (77.46); the memory insert on "it" (78.08).

#### L19 · 79.80-81.66 (1.9 s) · "He didn't save himself. He saved my sister."
- **Understand:** he didn't save himself; he saved my sister. Daniel decides.
- **Set / look:** `hnight`, the family spot F.
- **Shots:**
  - **S43 `bare`** (cut at the line start; 79.83-80.91, 1.1 s; luma 123): "He didn't save himself." this year: Mia facing the lens holds up her BARE right hand (the first time it shows), Daniel looking down at it
    Lens P `A(BARE_P)`, L `A(at(M19.clone().lerp(D19, 0.35), 1.05))`; push 0.12.
  - **S44 `saved`** (at "he#1"; 80.91-82.47, 1.6 s; luma 115): "He saved my sister." Daniel close, looking across the square at the statue, determined
    Lens P `A(orb(D19, RYD19, -0.75, 1.75, 1.8))`, L `A(at(D19, 1.55))`; push 0.15.
- **Cast / poses:** S43 Mia faces the lens holding up her BARE right hand (first time shown), Daniel looking down at it. S44 Daniel close, determined, looking at the statue.
- **Extras:** **hug** crowd round F.
- **Sound:** the music turns (a rising pulse).

#### L20 · 82.44-84.56 (2.1 s) · "Then the clock chimed. BONG. One."
- **Understand:** midnight starts: BONG. One.
- **Set / look:** `hnight`, the clock at 12:00, the bell (`bellAt BELLS`). Chime numbers (`SET.chimes CHN`) from here to 28.
- **Shots:**
  - **S45 `bong`** (cut at the line start; 82.47-84.20, 1.7 s; luma 118): "Then the clock chimed. BONG." the clock at 12:00 + the bell swinging; crash-in on BONG (no shake: THE ONE SHAKE is L27)
    Lens P `[2.0, 16.0, -14.0]`, L `[0, 20.4, -25]`; beats `B.crashIn('bong', 0.3, { lead: -0.05 })`.
  - **S46 `one`** (at "one"; 84.20-84.95, 0.8 s; luma 118): "One." the square: everyone grabbing partners; BIG "1"
    Lens P `[-2.6, 2.6, 15.5]`, L `[2.5, 3.0, -12]`; push 0.15.
- **Cast / poses:** S45 clock + bell, crash-in on "bong". S46 the square: everyone grabbing partners; BIG "1".
- **Extras:** **pair** crowd (the rush into pairs).
- **Sound:** BONG 1 (the big bell, sub-boom) on "bong"; chime 1 "one".

#### L21 · 84.92-89.12 (4.2 s) · "I pushed Mia to Dad, just like Leo did. And I ran. Two. Three."
- **Understand:** Daniel pushes Mia to Dad JUST like Leo did (same arm angle), and runs.
- **Set / look:** `hnight`, F -> the run path PATH.
- **Shots:**
  - **S47 `push`** (cut at the line start; 84.95-87.17, 2.2 s; luma 115): "I pushed Mia to Dad, just like Leo did." the mirror of S35: Daniel shoves Mia to Dad, the SAME arm angle
    Lens P `A(rel(F, LRY, -3.4, 2.4, 1.5))`, L `A(rel(F, LRY, 0, 2.0, 1.2))`; beats `B.push('dad', 0.85, 0.5, { lead: -0.05 })`.
  - **S48 `run`** (at "and"; 87.17-89.52, 2.3 s; luma 142): "And I ran. Two. Three." Daniel sprinting off toward the statue, tracked from in front-left; "2" "3"
    Lens P `A(runP(W(21, 'and'), [1.6, 1.6, 3.4]))`, L `A(runP(W(21, 'and'), [0, 1.3, 0]))`.
- **Cast / poses:** S47 `push16('dan','mia')` mirror of S35. S48 the run (`weave` along PATH), "2" "3".
- **Extras:** **hug** crowd (the families locked in hugs he runs past).
- **Sound:** chimes 2 + 3 (bell each), running feet, breath.

#### L22 · 89.48-92.39 (2.9 s) · "Through the crowd. Four. Five. Six."
- **Understand:** through the crowd: four, five, six.
- **Set / look:** `hnight`, the run; chimes 4 / 5 / 6.
- **Shots:**
  - **S49 `weave`** (cut at the line start; 89.52-91.13, 1.6 s; luma 117): "Through the crowd. Four. Five." low and IN FRONT of him running at the lens, the hugging crowd whipping past
    Lens P `A(runP(W(22, 'through'), [0.4, 0.95, 3.3]))`, L `A(runP(W(22, 'through'), [0, 1.45, 0]))`.
  - **S50 `ahead`** (at "five"; 91.13-92.78, 1.7 s; luma 130): "Six." over his shoulder: the statue ahead getting bigger
    Lens P `A(runP(W(22, 'five'), [0.9, 1.85, -2.6]))`, L `A(at(LEO, 1.5))`.
- **Cast / poses:** S49 low in front of him running at the lens, dodging. S50 over his shoulder, the statue ahead getting bigger.
- **Extras:** **hug** crowd whipping past (walls of faces).
- **Sound:** chimes 4, 5, 6; whooshes on the dodges.

#### L23 · 92.75-95.20 (2.4 s) · "I hugged Leo. Cold as a freezer. Seven."
- **Understand:** he hugs Leo; cold as a freezer; seven.
- **Set / look:** `hnight`, LEO. `chainHug` (Daniel side-hugs Leo from Leo's LEFT, his face turned to Leo's FRONT, so every lens is in front of Leo).
- **Shots:**
  - **S51 `hug`** (cut at the line start; 92.78-93.72, 0.9 s; luma 138): "I hugged Leo." Daniel throwing his arms round ice Leo, 3/4 front of both faces. CRASH 9 "hugged"
    Lens P `A(rel(LEO, LRY, -0.4, 3.2, 2.1))`, L `A(rel(LEO, LRY, -0.7, 0, 1.55))`; beats `B.crashIn('hugged', 0.75, { lead: -0.05 })`.
  - **S52 `cold`** (at "cold"; 93.72-95.71, 2.0 s; luma 128): "Cold as a freezer. Seven." Daniel close, cheek on the ice, breath fog; "7"
    Lens P `A(rel(LEO, LRY, -0.5, 2.4, 2.0))`, L `A(rel(LEO, LRY, -0.8, 0, 1.65))`; push 0.12.
- **Cast / poses:** S51 the hug lands (crash-in "hugged"). S52 his cheek on the ice, breath fog; frost starts on "seven".
- **Extras:** **hug** crowd, cleared 4 u round Leo (nobody near them).
- **Sound:** chime 7; an ice-contact crackle on "hugged".

### ACT 3 (L24-L35): the freeze, the chain, the crack, next year

#### L24 · 95.68-97.23 (1.5 s) · "Frost crawled up my legs. Eight."
- **Understand:** frost crawls up his legs: eight.
- **Set / look:** `hnight`, LEO.
- **Shots:**
  - **S53 `legs`** (cut at the line start; 95.71-97.74, 2.0 s; luma 131): "Frost crawled up my legs. Eight." tilt from his shoes up (frost 0.08 -> 0.35); "8"
    Lens P `A(rel(LEO, LRY, -0.7, 2.2, 0.5))`, L `A(rel(LEO, LRY, -0.85, 0, 0.45))`.
- **Cast / poses:** tilt from his shoes up, frost 0.08 -> 0.35 on "frost" .. "eight".
- **Extras:** hug crowd behind.
- **Sound:** chime 8; the frost crackle (now on HIM).

#### L25 · 97.71-101.24 (3.5 s) · "Ice can't hug you back. And nobody was hugging me. Nine. Ten."
- **Understand:** ice can't hug back (the rule from line 4 comes true); nobody is hugging him: nine, ten.
- **Set / look:** `hnight`, LEO.
- **Shots:**
  - **S54 `back`** (cut at the line start; 97.74-98.88, 1.1 s; luma 146): "Ice can't hug you back." side-on medium: Daniel hugging the statue, frost at his knees, the statue's arm away
    Lens P `A(rel(LEO, LRY, -0.6, 2.6, 1.8))`, L `A(rel(LEO, LRY, -0.8, 0, 1.3))`.
  - **S55 `alone`** (at "and"; 98.88-101.75, 2.9 s; luma 162): "And nobody was hugging me. Nine. Ten." PULL OUT wide: a clear ring round them, everyone else in hugs; "9" "10"
    Lens P `A(rel(LEO, LRY, -3.0, 4.5, 2.3))`, L `A(rel(LEO, LRY, -0.8, 0, 1.2))`; beats `B.pullOut('nobody', 2.4, 10, { dur: 1.1 })`.
- **Cast / poses:** S54 front medium: Daniel hugging, the statue's arm away. S55 the PULL OUT wide: a clear ring round them, everyone else hugging. Frost 0.35 -> 0.6.
- **Extras:** hug crowd, the clear ring (4 u).
- **Sound:** chimes 9, 10; the music drops out to a thin tone.

#### L26 · 101.72-103.66 (1.9 s) · "I was going to be the next statue. Eleven."
- **Understand:** he is going to be the next statue: eleven.
- **Set / look:** `hnight`, LEO.
- **Shots:**
  - **S56 `pale`** (cut at the line start; 101.75-104.17, 2.4 s; luma 130): "I was going to be the next statue. Eleven." Daniel close (face ~30 %), pale blue, frost at his chest; "11"
    Lens P `A(rel(LEO, LRY, -0.5, 1.9, 1.85))`, L `A(rel(LEO, LRY, -0.8, 0.05, 1.65))`; push 0.15.
- **Cast / poses:** Daniel close, pale blue, frost to the chest (0.6 -> 0.85), face 'scared'.
- **Extras:** hug crowd soft behind.
- **Sound:** chime 11; silence after it.

#### L27 · 104.14-107.39 (3.2 s) · "Then Mia slammed into my back. So hard, my glasses flew off."
- **Understand:** Mia slams into his back so hard his glasses fly off (the line-5 joke pays off).
- **Set / look:** `hnight`, the chain.
- **Shots:**
  - **S57 `slam`** (cut at the line start; 104.17-105.53, 1.4 s; luma 148): "Then Mia slammed into my back." Mia running in from behind, SLAMS into his back. CRASH 10 "slammed" + the shake
    Lens P `A(rel(LEO, LRY, -0.2, 3.4, 1.9))`, L `A(rel(LEO, LRY, -1.2, 0, 1.3))`; beats `B.crashIn('slammed', 0.7, { lead: -0.05 })`; **shakeAt "slammed"**.
  - **S58 `glasses`** (at "so"; 105.53-107.90, 2.4 s; luma 133): "So hard, my glasses flew off." closer on his face: the glasses pop off on "glasses" and arc out
    Lens P `A(rel(LEO, LRY, -0.4, 2.2, 1.95))`, L `A(rel(LEO, LRY, -0.9, 0.1, 1.7))`; beats `B.crashIn('glasses', 0.6, { lead: -0.05 })`.
- **Cast / poses:** S57 `chainHug { mia }`: Mia runs in and SLAMS (jolt) on "slammed" (crash-in + THE ONE SHAKE). S58 the glasses pop off on "glasses" (`glassesFly`).
- **Extras:** hug crowd.
- **Sound:** a body thump on "slammed", the glasses ping.

#### L28 · 107.87-110.60 (2.7 s) · "Mom and Dad wrapped around us. BONG. Twelve."
- **Understand:** Mom and Dad wrap around them. BONG. Twelve.
- **Set / look:** `hnight`, the chain (`parents 0 -> 1` from "mom" to "around"). The bell at 12:00.
- **Shots:**
  - **S59 `wrap`** (cut at the line start; 107.90-109.48, 1.6 s; luma 145): "Mom and Dad wrapped around us." Mom + Dad coming round and wrapping the kids (front lens, every face)
    Lens P `A(rel(LEO, LRY, 0.2, 3.4, 2.5))`, L `A(rel(LEO, LRY, -1.1, 0, 1.45))`.
  - **S60 `bong`** (at "bong"; 109.48-110.21, 0.7 s; luma 176): "BONG." the bell close at 12:00, swinging (crash-in, no shake)
    Lens P `[1.8, 21.4, -21.0]`, L `[0, 23.4, -27]`; beats `B.crashIn('bong', 0.25, { lead: -0.03 })`.
  - **S61 `twelve`** (at "twelve"; 110.21-111.21, 1.0 s; luma 169): "Twelve." HIGH over the whole chain from the front, the first big bursts; BIG "12"
    Lens P `A(rel(LEO, LRY, 0.2, 4.6, 2.6))`, L `A(rel(LEO, LRY, -1.1, 0, 1.3))`; beats `B.crane('twelve', 6, { dur: 0.8 })`.
- **Cast / poses:** S59 the parents wrap the kids (front lens, every face). S60 the bell close (crash-in on "bong"). S61 high front over the chain, the big bursts; BIG "12".
- **Extras:** hug crowd.
- **Sound:** BONG 12 (the biggest hit), the first big fireworks.

#### L29 · 111.18-114.83 (3.7 s) · "Mia hugged me. I hugged Leo. Her warmth flowed right through me, into him."
- **Understand:** the chain: Mia hugs Daniel, Daniel hugs Leo; her warmth flows through him into Leo.
- **Set / look:** `hnight`, 12:00; the gold `warmth` glow travelling Mia -> Daniel -> Leo.
- **Shots:**
  - **S62 `warm`** (cut at the line start; 111.21-113.05, 1.8 s; luma 139): "Mia hugged me. I hugged Leo." a slow lateral track along the chain Mia -> Daniel: the gold warmth lights her, then him (SET.warmth keyed on W(29,'mia'), W(29,'i'), W(29,'into'), W(29,'him'))
    Lens P `A(rel(LEO, LRY, 0.0, 3.5, 2.4))`, L `A(rel(LEO, LRY, -1.3, 0, 1.4))`.
  - **S63 `flow`** (at "her"; 113.05-115.34, 2.3 s; luma 146): "Her warmth flowed right through me, into him." closer on Daniel -> Leo: the gold flows into the ice
    Lens P `A(rel(LEO, LRY, 0.5, 2.6, 2.1))`, L `A(rel(LEO, LRY, -0.6, 0, 1.5))`; push 0.15.
- **Cast / poses:** the chain held; the gold glow on each body in turn.
- **Extras:** hug crowd, fireworks.
- **Sound:** a warm swell (strings), a soft shimmer.

#### L30 · 115.31-117.70 (2.4 s) · "My frost fell off like snow. And then... CRACK!"
- **Understand:** his frost falls off like snow; and then... CRACK: Leo breaks out.
- **Set / look:** `hnight`; `frostFall` on Daniel, `crack` (glowing gold lines) then `shatter` on "crack".
- **Shots:**
  - **S64 `fall`** (cut at the line start; 115.34-116.70, 1.4 s; luma 143): "My frost fell off like snow." Daniel close: the frost falls off him like snow, the glow on him
    Lens P `A(rel(LEO, LRY, -1.0, 2.6, 1.85))`, L `A(rel(LEO, LRY, -1.1, 0, 1.35))`; push 0.1.
  - **S65 `crack`** (at "and"; 116.70-118.31, 1.6 s; luma 148): "And then... CRACK!" crash-in on Leo's iced face: cracks spread (glowing gold), the shell BREAKS on "CRACK". CRASH 11
    Lens P `A(orb(LEO, LRY, 0.25, 2.5, 1.9))`, L `A(at(LEO, 1.72))`; beats `B.crashIn('crack', 0.4, { lead: -0.08 })`.
- **Cast / poses:** S64 the frost snowing off Daniel. S65 crash-in on Leo's face, the shell BREAKS on "crack".
- **Extras:** hug crowd.
- **Sound:** a snow-fall shimmer, the CRACK (glass + boom).

#### L31 · 118.28-120.60 (2.3 s) · "Leo burst out like a chick from an egg. "Did I miss midnight?""
- **Understand:** Leo bursts out like a chick from an egg: "Did I miss midnight?"
- **Set / look:** `hnight`, 12:00.5, shards landing.
- **Shots:**
  - **S66 `burst`** (cut at the line start; 118.31-119.90, 1.6 s; luma 130): "Leo burst out like a chick from an egg." wide: the shards still flying / landing round the chain, Leo blinking
    Lens P `A(orb(LEO, LRY, -0.35, 4.6, 1.9))`, L `A(rel(LEO, LRY, -0.7, 0, 1.3))`.
  - **S67 `miss`** (at "did"; 119.90-121.41, 1.5 s; luma 127): '"Did I miss midnight?"' Leo close, confused, the mitten still in his hand. CRASH 12 "midnight"
    Lens P `A(orb(LEO, LRY, 0.3, 3.2, 1.95))`, L `A(at(LEO, 1.8))`; beats `B.crashIn('midnight', 0.75, { lead: -0.06 })`.
- **Cast / poses:** S66 wide on the shards, Leo blinking. S67 Leo close, confused, the mitten still in his hand (crash-in "midnight").
- **Extras:** hug crowd turning to look.
- **Sound:** shards tinkling down, a laugh from the crowd.

#### L32 · 121.38-125.84 (4.5 s) · "Nobody had ever tried a chain. Now, every midnight, families chain-hug the statues free."
- **Understand:** NEXT YEAR: nobody had tried a chain; now every midnight families chain-hug the statues free.
- **Set / look:** `hnight` (next year), 12:00.5, fireworks every 0.4 s.
- **Shots:**
  - **S68 `chain`** (cut at the line start; 121.41-122.86, 1.5 s; luma 127): "Nobody had ever tried a chain." NEXT YEAR: a family chain round the phone statue (a man hugging it, a kid on his back, Mom on hers); the statue starts melting
    Lens P `A(orb(PH, 0.5, -1.9, 4.0, 2.0))`, L `A(at(PH, 1.4))`; push 0.12.
  - **S69 `wide`** (at "now"; 122.86-124.53, 1.7 s; luma 172): "Now, every midnight," HIGH wide crane over the square: chains round every statue, fireworks
    Lens P `[-1.5, 9.5, 14.5]`, L `[-6.0, 0.5, -5.0]`; beats `B.crane('every', 5, { dur: 1.0 })`.
  - **S70 `free`** (at "families"; 124.53-126.45, 1.9 s; luma 122): "families chain-hug the statues free." the sneeze lady melting free in her chain, stepping out laughing
    Lens P `A(orb(SN, 0.3, 1.75, 4.5, 2.0))`, L `A(at(SN, 1.4))`; push 0.12.
- **Cast / poses:** S68 Dad hugs s_phone, Daniel back-hugs Dad, Mia back-hugs Daniel; Leo + Mom beside. S69 the high crane over chains round every statue. S70 the sneeze lady melting free (s_hugger hugs s_sneeze, s_lone back-hugs her). Only phone + sneeze melt.
- **Extras:** **hug** crowd (and the chains).
- **Sound:** cheering, melting drips, the theme in full.

#### L33 · 126.42-128.51 (2.1 s) · "Mr. Fenn finally put down the toilet paper."
- **Understand:** the joke pays off: Mr. Fenn finally puts down the toilet paper.
- **Set / look:** `hnight`, the restroom, 12:01 -> 12:03.
- **Shots:**
  - **S71 `fenn`** (cut at the line start; 126.45-128.90, 2.4 s; luma 164): "Mr. Fenn finally put down the toilet paper." Mr. Fenn (thawed, embarrassed) looks at the roll, puts it down on the bench by the kiosk on "put"; push on the hand
    Lens P `A(orb(FE, FENNRY, 0.55, 3.0, 1.7))`, L `A(at(rel(FE, FENNRY, 0.3, 0.6), 1.15))`; beats `B.push('put', 0.8, 0.8)`.
- **Cast / poses:** Fenn thawed, embarrassed, looks at the roll and puts it down on "put" (`fennRoll('put')`).
- **Extras:** **hug** crowd at the edges.
- **Sound:** a comic sting, a laugh.

#### L34 · 128.87-130.65 (1.8 s) · "Mia still hugs so hard my glasses fall off."
- **Understand:** the ending mirrors line 5: Mia still hugs so hard his glasses fall off.
- **Set / look:** `hnight`, 12:03, H35 (the family spot this year).
- **Shots:**
  - **S72 `hug`** (cut at the line start; 128.90-131.36, 2.5 s; luma 115): "Mia still hugs so hard my glasses fall off." Mia's lift hug, his glasses pop off on "off"; Leo beside them
    Lens P `A(orb(H35, PI - 0.35, -1.3, 2.8, 1.8))`, L `A(at(H35, 1.6))`; beats `B.crashIn('glasses', 0.75, { lead: -0.06 })`.
- **Cast / poses:** `hug16` lift hug, his glasses fly off at "off" (GOFF); Leo beside them.
- **Extras:** **hug** crowd, cleared 3.2 u round C35.
- **Sound:** the squeeze squeak, the glasses ping (as in line 5).

#### L35 · 131.33-133.04 (1.7 s) · "But now, Leo catches them."
- **Understand:** but now Leo catches them.
- **Set / look:** `hnight`, 12:03.
- **Shots:**
  - **S73 `catch`** (cut at the line start; 131.36-134.07, 2.7 s; luma 128): "But now, Leo catches them." the glasses drop into Leo's hand on "catches"; end on the three faces
    Lens P `A(orb(H35, PI - 0.35, -0.5, 4.4, 1.8))`, L `A(at(H35.clone().lerp(L35, 0.45), 1.6))`; push 0.1.
- **Cast / poses:** `catchPose('leo')` + `glassesCatch`: the glasses arc into Leo's right hand on "catches"; end on the three faces.
- **Extras:** **hug** crowd.
- **Sound:** a catch "snap", the final chord.

---

## 3. Status of the stills (round 5) and what is still weak
- 73 stills, page errors 0, every frame luma >= 65. Rounds: r1 (all), r2 + r3 (all, after the lens fixes), r4 + r5 (the 19 shots still
  blocked). Fixed on the way: lenses inside a body or a coat (S04, S11, S40, S51, S67, S70, S72), the crash-in k read the wrong way
  (k is a distance multiplier), every chain lens moved to Leo's front, the L16-L17 smoke moved back and thinned, the S39 match-cut target.
- **Weak but readable (to improve in the acts):** S20 (Mom's face mostly behind Daniel), S28 (an over-the-shoulder with Daniel's back at the
  left edge, by design), S29 (Mia's face turned away at the leg), S36 (Leo small in the crowd), S68 / S70 (the next-year chains read
  from the side, faces small), S71 (the roll is low in the frame), S73 (Mia's back, Daniel's face hidden; Leo and the tower read).
- **Known cast clashes (cast16, not this list):** crowd hug16 adult pairs 0.01-0.06, familyHug / sideHug, chainHug mom.ArmR-dad.ArmR 0.144,
  hugStatue dad + s_phone (the phone arm), s_hugger + s_sneeze 0.24. They are logged as warnings on every run.
