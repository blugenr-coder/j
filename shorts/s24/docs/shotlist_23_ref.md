# #23 "#23 "Never Look Back". Alternates from TITLE.md: "Don't Turn Around", then "The Parrot Takes You" (use the third only if the first two underperform)." shot list

- **Runnable:** `web/test/sl23.js` (`TEST=sl23`). It builds the real #23 world (`m23/world23.js`), the GLB parrot + worm (`m23/creature23.js`), the contact solvers (`m23/contact23.js`) and the cast23 pose helpers, then stages and lenses every line per frame.
  - Every time in it is a word key `W(line,'word',n)` or a line start/end from `build/timing.json` (the Piper PLACEHOLDER voice). There are no absolute seconds, so the user's recording only needs a re-timed `timing.json`.
  - The acts part copies `LN[i]` (stage + subs) into act1.js / act2.js / act3.js.
- **Stills (one per shot, 540x960, at the middle of the shot):** `OUT=<dir> FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s23/shotlist/shots23.js` (uses `src/page.js`). Contact sheets + per-shot luma: `python3 .../shotlist/sheet.py <dir>`.
- **Clips:** `TEST=sl23 T0= T1= node src/render_range.js video 360 640 24`. **QA probe:** `TEST=sl23 LINES=a-b STEP=0.0333 node src/qa22.js` (NOT run yet, see section 6).
- **Format reference:** `docs/shotlist_22_ref.md`.
- **Acts (by thirds of the 37 lines):** act1 = lines 0-11 · act2 = lines 12-24 · act3 = lines 25-36.
- **Totals (final render `r5`):**
  - 70 camera segments (71 sub-shots; S44 runs on from line 24 into line 25 as a `cont`);
  - shot length median 1.76 s, mean 1.78 s;
  - 17 crash-ins;
  - page errors 0;
  - luma min 81.5 (S64, dusk) and max 146.6 (S16). Dusk / sunset shots are all >= 81, the day shots (S65-S66) are 132-137.
  - Contact sheets: `/tmp/claude-0/s/949951425115/scratchpad/s23/shotlist/r5/sheet_1.jpg` .. `sheet_4.jpg`; the stills are `r5/S01_50.jpg` .. `r5/S70_50.jpg`.

## 1. Global rules

### 1.1 Camera
- Every sub-shot has a lens function `(A, t) -> {P, L}` that is solved every frame and written into the segment before `cam()`. Base moves are eased (`eio`) between word keys, and the engine's deterministic drift rides on top:
  - D0: general;
  - DF: slow wides;
  - DS: tracking;
  - DD: close.
- fov is the engine's default ~85 unless a shot sets one:
  - 62 for the window shot and the sneaker / claw closes;
  - 16 for the steeple snap;
  - 50-70 for the beak and overhead shots.
- Cuts land on sentence or word starts (0.04 s lead, `cutOffset` 0.03). Crash-ins use `B.crashIn([line,'word'], k, {lead:-0.02, dur:0.2})` on peak words.
- **L clamp (new, sl23):** the engine's drift push and crash dollies move the camera by a fraction of |L-P|. A far look point (the steeple, 70 m away) pushed the camera metres forward: out of the bedroom window, or past the kids in S70. So the install keeps the look direction but puts L at most `lmax` from P:
  - 7 m by default;
  - 3 m for the window shot;
  - 12 m for S02 and S48.
- Exterior P is clamped to >= ground + 0.3 m (`gyW`, the town's plateau / ramp / street profile).
- Framing:
  - zoomed out;
  - eyes in the upper 30-45 %;
  - named faces 15-35 % of the frame height where a face is the subject;
  - heads never cut by the frame edge (checked on every still; the exceptions are listed in section 6).
- No UI except the engine's one-word captions. In-world text is fine:
  - the banner NEVER LOOK BACK;
  - DON'T TURN signs;
  - BAKERY;
  - the town sign WHEN THE PARROT CALLS YOUR NAME, TURN AROUND AND WAVE.
- No speech bubbles: an open beak (`PAR.call`) shows who speaks.

### 1.2 World state per frame
Every frame of the install first runs:
- `satRestore()`;
- `SET.worldReset23()`, which closes every cover;
- all characters hidden;
- `PAR.reset()` and `WORM.reset()`;
- `qaHeldBy = null`.

**Net state:**

| Lines | Net |
|---|---|
| < 18 | hidden, anchors off |
| until 16 | on the square's wall hooks (`wallnet23`) |
| 18-23 | strung over Bakery Street (default) |
| 24 | dropped by the stage |
| from 33 | gone |

**Covers:**
- Pike's cover 45.8 is AJAR only in the hook and its replays (lines 0, 30, 34).
- Mia's and Zoe's covers are ajar only until their CLANG.
- Daniel's cover 105.8 is closed until 'slides'.
- `bars23(1)` is used only in line 35.

### 1.3 Looks
- **fdusk:** act 1, act 2 until line 17, the nest, the replays, line 36.
- **fsunset:** lines 18-32.
- **fday:** line 35.
- **froom:** the bedroom, lines 8 and 9 'beak'.
- **Flashbacks** (S49, S53-S55, and S63-S64 at half strength): `stage()` returns `{flash: k}`, and the install lowers `LOOKS[look].sat` to lerp(sat, 0.25, k) for that frame only. It is restored at the top of every frame, and no new look name is created, so the sets.js env fill keyed by look name still applies.

### 1.4 Contact and hand-over beats (helper, eased timing)

| Beat | Helper | Timing |
|---|---|---|
| Talons close on Pike (L0 'takes'), Zoe ('flew'+0.1), Mia ('talons'+0.1), Pike again (L2 'gone', L34 'next') | `grabSeq` = `SET.talonGrab23` + person pose `SET.mix22` (stand → grab) + parrot `PAR.mix` (dive or strike → grab pose) + `close` ramp | All three blends 0.3 s from tG. The lift starts at tG+0.2 (eased over 1.2-1.9 s), the drift up-street at tG+0.4. The dive ends at the grab pose's root (solved first), so there is no jump. |
| Dive / strike approach → strike pose (Zoe L10, Mia L13) | `PAR.dive` → `SET.talonStrike23(at, SOUTH, t, u, {avoid, face})` via `PAR.mix` | Mix 0.3 s (Zoe from 'wings'-0.2) or 0.25 s (Mia from 'clang'-0.55). Strike u is eased to 'hit' / 'clang'. Measured clearances: Zoe 0.109 m, Mia 0.015 m (>= 0). |
| Cover CLANKS shut | `SET.cover23(z, 0.1 → 0)` | 0.25 s from the lift / 'hit' / 'clang'. Dust and sparks are FX on the same key. |
| Briefcase let go (L2) | `SET.drop23('briefcase', …, {spin:3, tumble:2, gy})` | From tG. Until then it is carried (`carry23`, after the final pose: props are pooled per frame). |
| Backpack let go (L11) | `SET.pack23(false)` + `drop23('pack', …)` | From tG+0.25. **Approximate:** P0 is offset from the grab C, not read from the worn pack's matrix (section 6). |
| Daniel grabs Mia's hand (L13) | `SET.grabHand23('dan','ArmL','mia','ArmL')` through `SET.mix22` | 0.3 s from 'grabbed'-0.1. |
| Daniel hangs from Mia's LEFT SHOE (L14; the workaround for the known hand-hang penetration) | `SET.hangFrom23('dan', solePt('mia'), …)` + `qaAllow22(dan↔mia: limbs, 0.1)` | Until 'too'+0.25. |
| Shoe hand-over: Mia's foot → Daniel's right hand | `SET.miaShoe23(1)` + `carry23('dan','ArmR','shoe')` on ONE frame | At 'too'+0.25. The shoe is already at his hands. Then a 0.42 s free fall (½ g t²) and `land23` from tLand. |
| Wall net leaves the hooks with Grandpa's fists (L16) | `SET.ripNet23` k + `SET.wallnet23({c: rail → fist midpoint, fold 0 → 0.6})` | k eased 0.6 s from 'grabbed'. The net c follows the fists with the same k: no jump. |
| Turn spot stop (L21) | `walkTo` → `st` | Eased stop over 'daniel'-0.8 → +0.25. |
| The turn (L22) | `SET.turn23(SOUTH → NORTH, face squeeze → brave)` | From 'i'+0.05, over the helper's eased duration (~0.8 s). |
| Net drop (L24) | `SET.net23` c lerp (strung → (0, 0.05, 96.2)), sag 1.2 → 0, dome 0 → 4.6 | Gravity ease (k²) over 0.45 s from 'falls'-0.05. Anchors off once landed. Dive → `netThrash` mix 0.35 s from 'falls'-0.1. |
| Claw through the net, Daniel stumbles back (L25) | `PAR.netThrash({t0:'clawing', fast:0.3, target: chest+1 m})` + `SET.stumbleBack23(0.9 m)` | Both from 'clawing'. |
| Cover slides open behind his heels (L26) | `SET.cover23(105.8, 0 → 1, +x)` | 0.9 s from 'slides'-0.1. |
| Worm rise / mouth (L27) | `WORM.riseOut(t, 'giant'-0.2, {dur:1.6, mouthAt:'mouth'-0.3})` | |
| Save reach (L29, L31) | `PAR.reachOpen` + `calm()` (body pitched back 0.92, neck and head held) | Measured parrot ↔ Daniel ≥ 0.17 m every 0.25-0.4 s (the plain thrash put the beak 0.55 m INTO his head at 100.98 s). |
| Run → net lift (L31) | `walkTo` → `SET.liftNet23` via `SET.mix22` | Mix 0.3 s from 'yank'-0.3. net23 lift 0 → 0.6 eased 0.4 s from 'yank'-0.05. Claw target eased 0.35 s from 'grab'-0.45 (it was a one-frame switch before: fixed). |
| Daniel → the parrot's foot (L32) | `SET.hangClaw23('dan', burst.pose)`; burst re-solved so his soles are ~1.1 m up | From 'whoosh'-0.1 (the cut at line 32). See section 6: the grab itself does not close in L31. |
| Worm snaps on air (L32) | `WORM.snap(t, 'bites'+0.15)`, then a sink over 1.4 s | Measured gap soles → mouth 0.5 m. |
| Kids turn → wave (L36) | `SET.turn23` → `SET.wave23` via `SET.mix22` | 0.6 s from 'you'-0.1. |

## 2. Shots per line

Format: **S## tag @ word** (length). Set / look; who and pose; camera P → L, eased; beats.

### ACT 1 (lines 0-11)

**L0 "Everyone in our town knows the rule… it's called the Parrot takes you."**
- **S01 hook @0 (2.37 s):** FRAME 0 IS MID-ACTION. Bakery Street, dusk.
  - Low lens south-west of Pike: tn(-2.2, 1.05, 50) → tn(-1.9, 1.1, 49.2), L up the street to tn(0.3, 3.6, 40), DS.
  - Mr. Pike (flat cap, briefcase) is stopped mid-stride, half-turned to the church (`pikeTurn23` k 1). His raised front foot is over the AJAR cover 45.8 in the foreground (the unremarked clue).
  - The parrot is already diving at him, head and beak readable, wings spread. The banner NEVER LOOK BACK and the steeple are beyond.
  - The dive u goes 0.8 → 1 eased to 'takes'.
- **S02 takes @'the' (1.48 s):** reverse over Pike from the north-west, tn(-5.6, 5.4, 35.2) → tn(1.6, 3.4, 46.5).
  - The talons close round his torso at 'takes' (the grab blend), he is lifted, and the cover clanks shut 0.35 s later with dust.
  - Crash 0.55 on 'takes'.
  - The wife is staged in the bakery window (`bakerWin`) but is NOT readable in this lens (section 6).

**L1 "It's bigger than a bus. It lives on the church steeple."**
- **S03 land @0 (3.0 s):** low in the square looking up at the tower. `PAR.land` eases onto Perch23 by 'lives'. Four townsfolk at the tower foot look up ('awe') for scale. Slow tilt up.

**L2 "Mr. Pike heard his wife behind him. "Peter!" He turned. Gone."**
- **S04 side @0 (1.99 s):** tracking diagonal on Pike walking down to his spot (`pikeTurn23` with dist). He stops and half-turns on 'peter' (k ramp 0.4 s). The parrot is not in shot, keeping the mystery for L9.
- **S05 he @'he' (1.95 s):** low south-west.
  - The parrot sweeps in low behind him (dive from tn(0, 14, 20)); the grab is at 'gone'-0.12.
  - The briefcase spins on the cobbles (drop23) and the cover clanks.
  - Crash 0.65 on 'gone'.

**L3 "So nobody turns around. We walk home like robots."**
- **S06 robots @0 (2.64 s):** seven kids incl. Daniel and Mia, stiff-necked (`robotWalk23`). Front lens walking backwards with them. Crash 0.75 on 'robots'.

**L4 GAGS "Every corner has a DON'T TURN sign. Grandpa wears a neck brace."**
- **S07 sign @0 (1.99 s):** push onto the red DON'T TURN sign at (7.2, 82.2), readable about 2 s. A stiff extra walks past.
- **S08 tank @'grandpa' (1.47 s):** Grandpa in the neck brace turns his whole body like a tank (`turn23` stiff, 1.3 s from 'grandpa'+0.2). Arc 25° → -10°.

**L5 "I'm Daniel. My sister Mia is seven. Say her name, and her head twitches."**
- **S09 dan @0 (1.87 s):** two-shot. Daniel (glasses, dark hair, blue hoodie) and Mia (bunny) at x 2.6, off the cover line.
- **S10 twitch @'say' (1.94 s):** two kids behind; Mia's head twitches on 'name' and 'twitches' (`twitch23`). Daniel steadies it with two fingers (`steady23`). Crash 0.7 on 'twitches'.

**L6 "Grandpa says parrots copy voices. This one hears the whole town."**
- **S11 finger @0 (1.59 s):** Grandpa's raised wagging finger (`fingerUp23`).
- **S12 waves @'this' (1.52 s):** high wide over the town. Sound-wave rings (`fx23.waves`) flow up to the steeple, and the parrot tilts its head down.

**L7 "It sits on the steeple all day, staring down. Choosing."**
- **S13 perch @0 (1.62 s):** the tower crown and nest, the parrot perched.
- **S14 choose @'staring' (1.77 s):** head close (fov 60), angled DOWN at the street (`tiltDown`, at the cobbles: the drains clue). The eye narrows. Crash 0.8 on 'choosing'.

**L8 "From my window, I watched my classmate Zoe walk home."**
- **S15 window @0 (2.63 s, froom):** over Daniel's shoulder in his bedroom window (sash hidden), straight up Bakery Street to the steeple.
- Zoe (purple hoodie, pink pack) walks z 78 → 86. The lens zooms fov 62 → 34 over the shot (a zoom, not a dolly: a dolly crash went out of the window).

**L9 "Its beak opened, and her dad's voice came out. "Zoe! Dinner!""**
- **S16 beak @0 (2.29 s):** snap to the steeple (fov 16) from the window. The beak opens WIDE on 'opened' (`PAR.call`). The banner is in-world at the bottom of frame.
- **S17 zoe @'zoe' (1.38 s):** street level; Zoe walking and slowing, the beak calling up the street.

**L10 "She turned. Wings. Talons. Its claws hit the ground so hard, sparks flew."**
- **S18 turn @0 (1.75 s):** Zoe turns round to the church on 'she' (`turn23`). The dive mixes into the strike from 'wings'-0.2: the talons land ONE STEP BEHIND her on cover 87.8 (`talonStrike23` avoid zoe, 0.109 m). Crash 0.62 on 'wings'.
- **S19 sparks @'its' (2.47 s):** low close on the iron disc (fov 62). The talons slam on 'hit' with sparks burst 0 and the cover clanks; a second burst comes at 'sparks'-0.15. Crash 0.7 on 'sparks'.

**L11 "Her backpack hit the street. Nobody ever comes back."**
- **S20 pack @0 (1.27 s):** Zoe is lifted out of the top of frame (grab at 'flew'+0.1). The pink backpack drops and tumbles beside the cover.
- **S21 empty @'nobody' (1.51 s):** pull back to the empty street. The backpack lies flat; the parrot flies home small, up-street.

### ACT 2 (lines 12-24)

**L12 "Then, walking home, Mia heard Mom behind us. "Mia! Cookies!""**
- **S22 walk @0 (2.38 s):** front lens walking back with Daniel and Mia (z 50.6 → 56.4).
- **S23 mom @'mia#1' (1.33 s):** from behind the kids looking DOWN the street. Mom stands AHEAD at the bakery door (8.9, 67.6) with the bread bag while the voice comes from behind. **Mom reads small** (section 6).

**L13 "She spun around. I grabbed her hand. CLANG! Talons."**
- **S24 spin @0 (1.79 s):** Mia spins round (`turn23` 0.5 s); Daniel grabs her left hand (0.3 s mix). The parrot comes in overhead.
- **S25 clang @'clang' (1.26 s):** from the east. The talons slam cover 57.8 beyond the kids (`talonStrike23` avoid both, 0.015 m), with sparks and the clank. Crash 0.65 on 'clang'.

**L14 "It almost took me too. I kept her shoe. Just her shoe."**
- **S26 lift @0 (1.05 s):** Mia in the talons (arms up), Daniel hanging from her LEFT SHOE. The shoe slips at 'too'+0.25 (hand-over, section 1.4) and he falls 0.42 s and lands.
- **S27 shoe @'i' (1.92 s):** in front of Daniel, the small yellow shoe in his right hand, his face to the lens.

**L15 "The parrot carried my little sister up into its nest."**
- **S28 pov @0 (2.57 s):** Daniel's eye height at z 58. Tilt up following the parrot carrying Mia along the flight path to the nest (fov 70).

**L16 "Grandpa grabbed a fishing net. "At sunset, we catch it. We need bait.""**
- **S29 rip @0 (1.24 s):** the square's house wall. Grandpa rips the net off the hook rail (`ripNet23` + `wallnet23` following his fists).
- **S30 crew @'at' (2.09 s):** the group with brooms round Grandpa, and Daniel. Push on 'bait' via the base move.

**L17 "I said, "Me. If it takes me, I'm going where Mia is.""**
- **S31 me @0 (3.21 s):** 3/4 FRONT-left lens. Daniel steps forward (0.6 s) and points at himself (`pointSelf23`), the shoe in his hoodie pocket. Crash 0.7 on 'me'.

**L18 "Sunset. I walk down Bakery Street alone. The town hides on the rooftops with the net."**
- **S32 sunset @0 (2.05 s):** high behind Daniel walking alone down the middle of the street, the net strung above further down.
- **S33 roofs @'the' (2.25 s):** high lens over the east roofs. The crew lies flat (`lieProne23` on `roofY23`) beside the strung net.

**L19 "Bakery. Mailbox. DON'T TURN sign. Keep walking."**
Each shot is cut on its word and has its own stretch of the walk (time-compressed count).
- **S34 bakery @0 (1.31 s):** Daniel passing the BAKERY sign.
- **S35 sign @"don't" (0.95 s):** the mailbox and the DON'T TURN sign behind him.
- **S36 keep @'keep' (0.83 s):** low behind his sneakers, the covers passing under his feet.

**L20 "My legs shake so hard the street feels like it's shaking."**
- **S37 legs @0 (2.46 s):** ground level (fov 62). Knocking knees (`kneeKnock23`); the cobbles tremble (`fx23.pebbles`, rising from 'street'), with three dust puffs from 'the'.
- Cover 105.8, CLOSED, is in the foreground one step ahead (PLANT).

**L21 "Then, right behind me: "Daniel! Help!" Mia's voice."**
- **S38 front @0 (1.16 s):** front 3/4. Daniel walks the last steps and stops on the turn spot (0, 104) on 'daniel'.
- **S39 beak @'daniel' (2.07 s):** the steeple; the beak open wide with Mia's voice (fov 50).

**L22 "Everything in me screams don't turn. I turn."**
- **S40 squeeze @0 (1.53 s):** face close, eyes squeezed shut, glasses on.
- **S41 turn @'i' (0.77 s):** orbit 30° → 150° with the turn (`turn23` SOUTH → NORTH, brave).

**L23 "The parrot drops off the steeple, straight at me."**
- **S42 dive @0 (1.96 s):** over Daniel's shoulder up the street, under the strung net. The parrot dives toward the flare point tn(0, 1.6, 95). Crash 0.62 on 'straight'.

**L24 "The net falls. CRASH! "GOT IT!""**
- **S43 net @0 (1.48 s):** high from the north-west. The net drops as one piece onto the parrot pinned at (0, 96.2), with dust. Crash 0.62 on 'crash'.
- **S44 got @'got' (1.65 s, `cont` into L25 "Everyone cheers"):** the east roof; the crew jumps up cheering (`cheer23`).

### ACT 3 (lines 25-36)

**L25 "Everyone cheers. But it's still clawing through the net, reaching for me."**
- (S44 runs on.)
- **S45 claw @'but' (2.43 s):** from the east. One claw shoves through the net at Daniel's chest, FAST (0.3 s from 'clawing'); the beak screeches. Daniel stumbles back 0.9 m. Crash 0.7 on 'reaching'.

**L26 "Then, right behind my heels, a drain cover slides open."**
- **S46 heels @0 (2.86 s):** cobble level behind his heels; cover 105.8 slides aside as ONE block from 'slides'.

**L27 "A giant white worm rises out. All mouth. Bigger than the parrot."** (THE REVEAL)
- **S47 rise @0 (1.75 s):** low wide; the worm rises out of the hole over Daniel and the netted parrot, tilting up with it.
- **S48 bigger @'all' (2.06 s):** wide from the south with the parrot in frame for the size comparison. The mouth opens. Crash 0.45 on 'mouth'.

**L28 "The street WAS shaking. If it hadn't called me, I'd have stepped in."**
- **S49 flash @0 (0.43 s):** desaturated flashback of the shaking sneakers (the S37 lens).
- **S50 hole @'was' (2.77 s):** high 3/4 on the open hole, the worm body, and Daniel one step away.

**L29 "The parrot isn't reaching to grab me. It's reaching to save me."**
- **S51 claw @0 (1.39 s):** behind Daniel's shoulder. The parrot's OPEN claw reaches through the net, not grabbing (`reachOpen` + calm).
- **S52 eyes @"it's" (1.42 s):** Daniel's face from the north, eyes wide behind his glasses ('realise'), the worm behind. Crash 0.75 on 'save'.

**L30 "It only calls people one step from that worm. Your name stops you. Then it lifts you out."** (desaturated flashbacks)
- **S53 pike @0 (1.99 s):** the hook re-staged: Pike's front foot over the AJAR cover, the dive overhead. Slow push.
- **S54 sparks @'your' (1.14 s):** the sparks off Zoe's disc. FX time is slowed 0.3x.
- **S55 clang @'then' (1.31 s):** the talons on the cover at Mia's feet, Daniel holding her hand.

**L31 "The worm lunges. I don't run. I yank up the net and grab that claw."**
- **S56 lunge @0 (0.93 s):** wide from the south-east; the worm curls down at Daniel (`WORM.lunge` 0.6 s). Crash 0.62 on 'worm'.
- **S57 grab @'i' (2.49 s):** Daniel runs TOWARD the parrot and lifts the net's south edge with both fists. The open claw comes down to his fists. Crash 0.7 on 'grab'. **The grab does not close** (section 6).

**L32 "WHOOSH. We fly up. The worm bites the air under my sneakers."**
- **S58 whoosh @0 (1.38 s):** the parrot bursts up from under the net (the net slides off) with Daniel hanging from the claw (`hangClaw23`).
- **S59 bites @'the' (2.3 s):** close under his sneakers; the worm's mouth SNAPS shut on air (gap 0.5 m), then it sinks. Crash 0.7 on 'bites'.

**L33 "Up in the nest: Mia! Zoe! Mr. Pike! All alive. It's a bird. It couldn't get us down."**
- **S60 nest @0 (1.66 s):** high over the rim. Mia jumps up (`jumpUp23` from 'mia'); Zoe beside her; everyone faces Daniel arriving, faces to the lens.
- **S61 pike @'mr' (1.47 s):** Mr. Pike (cap) and two townsfolk among the loaves and blanket blocks.
- **S62 bird @"it's" (2.22 s):** the wide with the parrot at the back of the nest.

**L34 "Then I saw it again. The first night: Mr. Pike's next step, over an open drain."** (THE SECOND LOOK, the clue paid)
- **S63 over @0 (2.26 s):** OVERHEAD replay of S01, flash 0.5. Pike walks; the cover slides open ONE STEP AHEAD (0.8 s); the worm's mouth rises in the hole; the parrot calls and Pike stops.
- **S64 next @'next' (2.06 s):** overhead push-in. The talons lift Pike, the worm snaps on air, the cover clanks down (0.25 s).

**L35 "Now the drains are bolted, and the baker saves the Parrot the best bread."** (fday)
- **S65 bars @0 (1.05 s):** low on a cover with the iron bars bolted over it (`bars23`).
- **S66 bread @'and' (2.22 s):** the parrot on the cobbles in front of the bakery, leaning down (`PAR.bread` depth 0.9). The baker stands side-on holding up the loaf (`holdUp23`), 2.6 m beyond the beak tip, with Mr. Pike. The beak does NOT take the loaf (`parClear23('baker')` = 3.06 m).

**L36 "Now, in this town, when the Parrot calls your name, you turn around and wave."**
- **S67 walk @0 (1.14 s):** behind Daniel and Mia walking home.
- **S68 sign @'when' (1.16 s):** the painted town sign, frontal and readable: WHEN THE PARROT CALLS YOUR NAME, TURN AROUND AND WAVE.
- **S69 turn @'you' (0.89 s):** the kids turn (0.6 s) and wave up, faces to the lens.
- **S70 wave @'wave' (1.99 s, held 1.7 s past the last word):** low behind the two waving, up the street to the steeple, the parrot calling (beak open).

## 3. Clues → on screen (visible, never pointed at)

| Clue | On screen | Paid off |
|---|---|---|
| The ajar cover under Pike's next step (L0) | S01 foreground, under his raised front foot. No push, no caption. | S53 (the same lens, desaturated), S63-S64 (overhead: it slides open one step ahead, the mouth rises in it) |
| "Staring down. Choosing." (L7) | S14: the head angled at the cobbles / drains, not at people | S50, S63 |
| Sparks (L10) and CLANG (L13): the talons slam the COVERS | S19 and S25: the strikes land on the iron discs one step behind the victims | S54-S55 flashbacks |
| "The street feels like it's shaking" (L20) | S37: the cobbles tremble with dust puffs, and the closed cover is in frame | S49 flash + S50 |
| The voice comes from BEHIND while the real person is AHEAD | L2: the wife staged in the bakery window (only in the stage, see section 6). L12: Mom ahead at the bakery door in S23. | L21 the beak (S39) |

## 4. Deviations from SCRIPT.md / STAGING.md

- **Pike's wife (L0):** she cannot be in the hook's north-looking lens, so she is staged in the window but is not readable in S02.
- **L14:** Daniel hangs from Mia's SHOE, not her hand. This works around the known penetration and makes "I kept her shoe" literal.
- **L15:** a POV tilt instead of a side carry.
- **L19:** a time-compressed count (each word has its own stretch of street).
- **L35:** the baker offers the loaf side-on without the take (the beak stays 3 m off), avoiding the known beak-in-baker problem.
- **L36:** the town sign is cut on 'when' (1.16 s) instead of 'calls' (0.58 s, too short to read).

## 5. Crash-ins (17)

- 0 'takes'
- 2 'gone'
- 3 'robots'
- 5 'twitches'
- 7 'choosing'
- 10 'wings'
- 10 'sparks'
- 13 'clang'
- 17 'me'
- 23 'straight'
- 24 'crash'
- 25 'reaching'
- 27 'mouth'
- 29 'save'
- 31 'worm'
- 31 'grab'
- 32 'bites'

Plus the S15 lens zoom (fov 62 → 34) toward Zoe.

## 6. OPEN known problems (not fixed; nothing here may ship as is)

1. **L31 the grab does not close:**
   - Daniel's fists stay ~0.47 m from the open foot (`PAR.obbClear` ArmL 0.47-0.52 m): the leg reach stops short, and moving him closer brings the parrot's head within 0.17 m.
   - L32 then attaches him with `hangClaw23` at the cut, and the parrot also jumps from (0, 96.2) to the burst point (0.6, 104.4) on that cut: a continuity break.
   - Needed: an arm reach (SET.aim) to the foot at 'grab', and a burst that starts from the pinned position.
2. **The backpack drop (L11)** starts at an offset from the grab point, not at the worn pack's world matrix: a possible one-frame pop at tG+0.25.
3. **The wife is not readable in L0 / L2** (S02, S04). **Mom is small in S23.** Both carry the "voice from behind, real person ahead" clue.
4. **S36 keep:** Daniel's back fills most of the frame (the covers read only at the bottom). **S41 (0.77 s), S49 (0.43 s, flash) and S69 (0.89 s)** are short.
5. **Shot length median 1.76 s** (target 2-2.3 s), driven by the Piper line lengths. Re-time on the user's recording.
6. **Not measured yet:**
   - `qa22` (all lines) has not been run, so these were checked only on the stills: limb-through-body, one-frame snaps, feet on ground, the parrot vs the roofs / net, and the worm vs Daniel outside lines 26-32.
   - For lines 26-32 the stills runner logged worm ↔ Daniel ≥ 0.05 m and parrot ↔ Daniel ≥ 0.17 m, except the expected hang contacts in L32 (-0.02 m at the hands).
7. **The roof crew in S33 reads small**, and the cheering crew in S44 stands on a pitched roof. Check their foot contact with qa22.
8. Only one still per shot has been made; motion has not been checked. No 360x640 clips have been rendered yet.
