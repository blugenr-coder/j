# "In This Town, Never Sell Your Last Year" — director's shot list (video #3)

Hand-authored for `build/timing.json` = **the user's own recorded voice** (re-timed by `voice_user.py`; 57 lines, 142.9 s total; the earlier
provisional TTS timing is kept in `build/timing_provisional.json`, ~160 s). Same engine, grammar and entry format as the
"Closest" list (`/home/user/j/shorts/closest/docs/shotlist.md`); read `docs/FORMAT.md` and `docs/SCRIPT.md` first.
Goal of this list: **more animated than video #2**. Every sub-shot has at least one character doing a readable action or one
moving object (pendulum, sign, tarp, page, pen, watch digit), the face changes on a named word, and the camera never sits still.

> **TIMING RULE (the user records LAST).** Every cut, tap, digit change, bell ring, face change and hair-greying step below is
> keyed to a **WORD of its line** (`at: 'word'` in `SUB`, `lineWordTime(i, word, after)` / the `W(i, w)` helper for actions), never
> to absolute seconds. Times in brackets (`≈ 12.45`) are read off the user's voice in `build/timing.json`, for reading only; if the voice is
> re-cut or re-recorded nothing here changes, because every event follows its word. A repeated word uses the `'word#n'`
> form (0-based occurrence) that `buildSubs()` already supports: `'Year#1'` (line 28), `'There#1'` (32), `'Twelve#1'` (36), `'said#1'` (45).
> If a word disappears in the user's read, use the nearest word or the same fraction of the line (the `res()` fallback).

> **SOUND RULE (the user).** Anything that makes a sound is ON SCREEN when it sounds: the shop-door bell (lines 25b, 48a/b; Daniel
> *stops* it with his hand in 46a so it does not ring), the wall of clocks (the ticking bed `tick_wall` is gated by a frustum check on
> the wall group: full when the wall is in frame, through-glass filtered when the shop window is in frame outside, **silent otherwise**),
> single clocks (`tick_one` only on the clock in frame), every watch digit change (`watch_flip`) and Daniel's blink (`watch_beep`), the
> master clock's minute jump (`clunk`) and the midnight chorus (`chime12`), Hollow's pen tap (`stamp`), ledger pages (`page`), doors,
> the tarp, the diving board, the party camera's flash, party horns. Where a cue would land on a shot without its source, the cue moves
> to the nearest word inside a shot that shows it (noted per shot).

> **CAST (fixed).** Narrator and hero **Daniel** = `av2_daniel` (glasses, blue hoodie; blue-strap watch on the LEFT wrist) in every video.
> **Mom** = `av2_mom` (pink bathrobe + fluffy pink slippers at night). **Benji** = `av2_friend` (pajamas with a rocket print + untied
> sneakers in 49-56). **Mr. Hollow** = `av_crowd_37` scaled 1.15 (author: confirm it is the thinnest dark-haired adult; else the palest
> adult in `AVN`), suit recoloured 0x16141a, shirt 0xe8e4dc, skin 0xe6e0d6, new prop **`ho_tophat`**, long-fingered look by scaling his
> ArmL/ArmR 1.08 in Y. He **never wears a watch**. **Mr. Kaplan** = `av_crowd_15` (grey hair, white beard, tallest old man) + cane from 18c.
> **Mrs. Ruiz** = `av_crowd_06` (old lady) + new **`ho_sunhat`** (yellow). **Baker** = `av_crowd_10` + baker hat (from "Closest").
> **Mailman** = `av_crowd_04` + cap and mail bag (new **`ho_mailbag`**, brown box + strap). Line-up neighbours #5-#11 (ledger names in §3):
> **Mrs. Odell** `av_crowd_22`, **Mr. Voss** `av_crowd_19`, **Mrs. Marsh** `av_crowd_16`, **Mr. Lin** `av_crowd_27`, **Mr. Cole** `av_crowd_13`,
> **Mrs. Bird** `av_crowd_25`, **Mr. Khan** `av_crowd_02`. **The old man who becomes a clock (line 4)** = `av_crowd_44` (tweed). Kids:
> `KIDS` (9, 31, 17, 24, 1, 7, 33). Party crowd = the rest of `AVN`. `av2_dad`, `av2_mayor`, `av2_sophie` are NOT used.

---

## 0. How to read an entry

- **NNx · at 'word' (≈ t) · d s**: sub-shot NNx starts one frame before that word (first sub-shot of a line = the line start).
  `d` = provisional duration.
- **comp**: location, then the camera, `P -> L` (position -> look target) or the orbit form `L (x,y,z) a/e/r`
  (**a 0 = camera on the +Z side looking -Z (from the houses toward the road); a 180 = camera on the -Z side looking +Z at the house
  fronts / shop front; a 90 = on the +X side looking west toward the square and the shop; a -90 = on the -X side looking east**),
  e = elevation, r = distance, fov in degrees. `fr S:` / `fr B:` = shop-local `SL()` / bedroom-local `BL()` coordinates (§1.3, §1.6).
- **move**: push % (linear), pan ° with roll °, pull %, **CRASH** (30-75 % in 0.15-0.3 s on the cut word, then creep). No handheld shake.
- **act**: R6 clip from `anims/r6.json` (idle look walk jump fall sit wave point cheer laugh dance climb hold dance2 dance3 slash lunge
  confused relief whoa clap biglaugh hello skip takel run sneak crouch sadwalk chair sleep eat drink) or a pose rig from §5 (`wrist`,
  `peek`, `hug`, `tap`), the face (neutral talk worried shock sad cry smug sus grin happy angry evil terror blank sleep; `c_*` variants
  where the cast meta maps them) and **the word where it changes**.
- **props / light**, **sfx** (word-keyed; new ids in §7), **why**.

---

## 1. World layout (real coordinates from `web/scene.js` + the new sets)

Unchanged from "Closest": ground, road z 2..6 along X, sidewalks z 1.3 / 6.7 (cut between x -29 and -5 by the cobbled square),
fence line z 7.62, house fronts z 9.35, front row z 13, back row z 30, the town hall `townhall` at (-17, 0, 15) with its rose window,
the cobbled square x -29..-5 / z -4..9.6 with the four corner lamps, benches, planters, postbox, pigeons, notice board.
Looks: `night` (moon fill + warm windows and lamps), `day` (golden hour), and the morning variant (low sun) for 20.

### 1.1 What comes OUT of the Closest world
- The lake stays out (`water.visible = false`, grass ground, tree screen on the south side; keep cameras at a 90..270 or high).
- **Remove**: the clock pole `cl_square_clock` + its dial halo (there are no public clocks in this town: the only clocks are on Hollow's
  wall, the alarm clock and the watches), the side porch, porch post, Biscuit, the dirt ring, the leash, the town-limit set and the country
  road east of x 60 (not seen), the $1 boards and FOR SALE signs, the CLOSEST notices (replace with §6 notices).
- Notice board posters (new): "SHOP HOURS 11 - 12", "ONE A NIGHT", "LOST CAT — 2 YEARS REWARD" (comic custom, readable in 5a/6a backgrounds).

### 1.2 The street: who lives where (front row z 13, back row z 30)
| x | row | house | who |
|---|---|---|---|
| -44 | front | house_c | Mrs. Odell |
| **-31** | front | **`ho_shop` (replaces house_b)** | **Mr. Hollow's shop** (§1.3) |
| -5 | front | house_d (no boards) | **Mrs. Ruiz** — backyard with the dirt pool (§1.5) |
| **8** | front | house_a | **Daniel and Mom** (door (8, 0.45, 9.1), gate (8, 0, 7.62)) |
| **21** | front | **house_c restored** (it was removed in "Closest") | **Mr. Kaplan** — the empty driveway (§1.4) |
| 34 | front | house_b | the baker |
| 47 | front | house_d | the mailman |
| -24 / -10 / 4 / 18 / 32 | back | (as now) | Voss / Marsh / Lin / Cole / Bird |
| 46 | back | **new** house_b clone | Mr. Khan |

Daniel's bedroom window: the upper/right front window of house_a facing the street, **DW ≈ (9.9, 3.9, 9.3)** (author: read the real
window position off `house_a`; if house_a is one storey use its right front window at y ≈ 1.9 and keep the same framings, lower).

### 1.3 Mr. Hollow's shop (NEW model `ho_shop`, `src/models/kit_street.py` style) — exterior at x -31, interior set SH = (460, 0, 0)
**Exterior** (facing the street, -Z): narrow, tall, crooked 2-storey timber front, 7.0 wide (x -34.5..-27.5), 7.4 to the gable tip,
dark green paint 0x22362e with gilt trim, front plane z 9.0, set back on the cobbles of the square's west edge.
- **Bay window W** centre (-33.0, 1.7, 8.9), 2.0 wide, sill y 1.0, top 2.4: small panes (material `Window`, warm at night), the wall of
  clocks visible through it (interior card: a 1024 x 512 canvas of clock faces with 6 pendulums as separate swinging quads, so ticking
  has a moving source from outside too). **Daniel's hiding spot DH = (-33.0, 0, 8.45)** right under the sill.
- **Door D** (-28.4, 0.3, 9.0), 1.1 x 2.4, two stone steps, glass upper panel with a pull-blind, a hanging **OPEN / CLOSED** card on a
  string (flips on its string: a 2-sided quad, rotation.y spring) and a brass knob.
- **Hanging sign** on an iron bracket at (-29.4, 3.6, 8.4): clock-face-shaped board "HOLLOW · YEARS BOUGHT", swings ±6° (sin 0.6 Hz) always.
- A warm lantern at (-30.9, 2.9, 8.7) — `st_lamp`-style wall bracket (`LAMP_FX` halo + pool), ON only 11-12 (line 1 shows it switch).
- **The queue Q_k = (-27.4 + 0.9 k, 0, 7.9), k = 0..10**, along the shop front and onto the cobbles, everyone facing -X (toward the door).

**Interior set SH = v3(460, 0, 0)**, `SL(x, y, z) = SH + (x, y, z)`; room x -5..5, z -4.5..4.5, ceiling 4.6, dark wood floor, oxblood walls.
- Front wall z +4.5 (street side): window at x -2.0 (matches W), door at x +2.6 (matches D; local x = world x + 31). **The bell B**
  hangs on a curled brass spring over the door inside, **SL(2.6, 2.62, 4.3)** (bell pivot `ShopBellPivot`, clapper `ShopClapper`).
  Behind the front wall an outside strip: sill, sidewalk, a night-street backdrop card (lamps, the square) so through-the-window shots
  (Daniel's face outside, Benji in the doorway) don't need the town. **Daniel's peek spot outside: SL(-2.0, 0, 5.05).**
- **Counter** x -2.6..2.6 at z -0.6 (0.7 deep, top y 1.05), dark wood, brass rail. **Ledger** on the counter at SL(0, 1.07, -0.55).
  Green banker's lamp SL(-1.6, 1.05, -0.75) (warm key on the counter, `prac` light), a fountain pen in a brass stand, a brass bell-jar.
  **Customer spot CS = SL(0.2, 0, 0.35)**, **Hollow's spot HS = SL(0.2, 0.15, -1.6)** (on a 0.15 riser so he looms over everyone).
- **THE WALL OF CLOCKS** on the back wall z -4.42, x -4.8..4.8, y 0.5..4.4: ~56 clocks of 9 designs (round, octagonal schoolhouse, cuckoo,
  sunburst, carriage, banjo, plate, lantern, ship's), 0.28-0.7 wide, irregular grid, each with a small brass **name plate** (canvas text).
  Instanced faces + 14 pendulums swinging (±0.35 rad, period 1.0 s, phases in sync = creepy unison) + 6 cuckoo doors (open only at midnight).
  Two grandfather clocks on the floor at SL(-4.4, 0, -4.1) and SL(4.4, 0, -4.1), big pendulums.
  - **Master clock MC = SL(0, 3.75, -4.38)**, r 0.62, the only one with a SECONDS hand; it shows the real time (§4). All wall clocks'
    minute hands jump together with it (one shared `wallTime`).
  - **Ruiz's clock RC = SL(1.7, 2.35, -4.36)**: small yellow clock with a sunhat-brim top (her hat in wood), plate **"ROSA RUIZ"**, directly
    behind Hollow's right shoulder when seen from the customer spot (so "behind the counter" is literal).
  - **Benji's grandpa GC = SL(-2.9, 3.1, -4.36)**: dark walnut banjo clock, plate **"WALTER HART"**.
  - **Empty hook EH = SL(-1.1, 1.6, -4.4)**: a brass hook with nothing on it until line 4 (the tweed man's clock, plate **"E. MOSS"**).
- Paid neighbours wait along the window wall x -4.2..-2.6, z 0.5..3.5 (they collect there during the count, so the crowd GROWS on screen).
- Light: banker's lamp warm key; faint glow on the clock faces (emissive 0.15); cold moon spill from the window; the door glass blue.

### 1.4 Kaplan's empty driveway (house x 21)
- Concrete driveway x 14.0..16.8, z 7.62..16 (box 2.8 x 0.03 x 8.4, `concrete_col.jpg`), a gap in the fence at x 14..16.8, a basketball hoop
  on the garage-less wall. A slightly cleaner rectangle in the middle (where a car "is").
- **`ho_carcover`**: a grey tarp shaped like a low sports car (rounded box 1.9 x 1.1 x 4.2 with sag, cloth material) at (15.4, 0, 12.0),
  long axis Z; rig: root + 3 bones (front/middle/back) so it can **balloon, lift and flop flat** (line 9), and lie **flat on nothing** (line 32).
- Kaplan's porch: rocking chair (`chair` clip, rock ±0.12 rad) at (19.0, 0.45, 9.0), a car key with a red fob on a nail by the door.

### 1.5 Mrs. Ruiz's backyard (house x -5)
- Yard x -10..0, z 17.6..25.5, hedges on three sides (`st_hedge`). **The pool**: a pool-shaped pit (rounded rect 5.2 x 2.8, 0.6 deep) of
  dry dirt at (-5, 0, 21.4), tiled blue coping round the edge, a chrome ladder going down into dirt, a diving board at the -X end
  (pivot at (-8.1, 0.45, 21.4), springs ±0.25 rad), an inflatable pink flamingo (`ho_flamingo`) lying in the dirt, a "POOL" mosaic sign,
  a lounger + side table with a lemonade glass. Clothesline with a swimsuit flapping (moving object in every yard shot).

### 1.6 Daniel's bedroom (BED = (300, 0, 0), reuse)
- As "Closest" (bed BL(-3.4, 0, -2.4), nightstand + **alarm clock** BL(-1.2, 1.1, -3.9) with its 11:29/11:30 materials, window between the
  curtains x 0.2..2.8 at z -4.3) minus the leash props. **New**: a wall calendar at BL(-0.4, 2.3, -4.33) ("DECEMBER", tomorrow circled
  in red: "DANIEL 12!" + a heart), a "12" foil balloon tied to the bed post BL(-2.6, 1.0, -1.6) (bobs), three framed photos above the bed on
  the left wall BL(-5.4, 2.6, -3.0 / -2.3 / -1.6): Daniel at 3, 6 and 9, his wrist with the watch showing **1** in each.
- The window looks out on the street card; the far end of the card shows the shop's warm window (a tiny lit rectangle).

### 1.7 The street party (day, lines 16-19)
- Road closed x 0..26 in front of Daniel's (x 8) and Kaplan's (x 21) houses: two sawhorses at x 0 and x 26; banner **"HAPPY BIRTHDAY
  DANIEL"** across the road between the lamps (1.2, 1.0) and (-0.7, 6.9) with a swappable number card ("9" / "10" / "11"); balloons tied to
  the fences (bobbing); `fs_picnic_table` at (6, 0, 3.4), (11, 0, 4.6), (16.5, 0, 3.6); `fs_lantern_string` across; cake with candles on
  the middle table (candle count 9/10/11, flames flicker); a **tripod camera** (new `ho_camera`) at (11, 0, 0.2) facing +Z (its flash is the
  on-screen source of the `flash` cue in 18); group-photo spot: everyone on the sidewalk z 6.0..7.4, x 5..17, Daniel in front of the cake.

### 1.8 The watch (new prop `ho_watch`, on every adult and kid)
- On the LEFT forearm (ArmL, near the hand): strap 0.05 wide, face 0.11 x 0.09, black glass, ONE big number (CanvasTexture 128 x 96,
  font Cap 900, warm white 0xfff2d0, emissive 0.6 so it reads at night). Strap colours: Daniel blue, Mom pink, Benji orange, Kaplan brown
  leather, Ruiz gold, others varied. Digit change = `watch_flip`: the old number slides up and fades in 0.12 s, the new one drops in (canvas
  pair + offset), a tiny white flash on the glass. Daniel's blink (44-53): 1 / 0 alternating at 2 Hz, the 0 in red 0xff3a28.
- Inserts are shot on the **real wrist** (camera 0.25-0.4 away, fov 26-34, near plane 0.01): no separate insert set needed.

---

## 2. Global direction (what "more animated than Closest" means here)

1. **Cutting**: 121 sub-shots over 142.9 s (mean 1.18 s, median 1.10 s). Longest holds (1.6-2.3 s) only on reveals and on dialogue shots with a continuous action (14a, 28b, 36b, 50a): the
   wall of clocks (4c), the empty driveway (9a), the dirt pool (11a), the hug (19b), "There was only me" (33a), Benji in the doorway (49a),
   the final walk (55a). The count (37-40) cuts on every number word (the user reads "Five … Eleven" fast: 0.36-0.8 s per cut, 11-24 frames — keep each
   composition dead simple: one wrist, one face).
2. **Camera**: ~75 % linear push-ins (6-20 %), ~17 % pans 8-30° with 1-3° roll the same way, ~8 % pull-outs (reveals of emptiness or a
   crowd: 4c, 11a, 20b, 35b, 40g, 53c). **CRASH only on story words**: anything (0c), midnight (1c), last (3b), sports (8b),
   swimming (10b), not (14b), twelfth (21b), slippers (23b), name (27b), One (37b), pay (46b), smiled (47a), rang (48b), Twelve (52a),
   midnight (53a), thirteen (56b), plus the 11:59 (44a) and the plate (43b).
3. **Angles**: counter-level lows that make Hollow loom; OTS past a soft head; top-downs on the counter (wrists in a row, the ledger) and
   on the queue; long street lines with the shop's warm window as the vanishing point (0a, 5a, 23b, 24c); walls of faces (25a, 40g, 55a).
4. **Acting rules**: nobody idles in a T-pose; every character in frame has a clip, a `lookAt` target and a **face change on a word**.
   Background business is always running: pendulums, the swinging shop sign, balloons, clotheslines, the flamingo, the tarp, page edges
   lifting, the banker's lamp chain, neighbours fiddling with their watches. Hollow moves slowly and precisely (0.7 speed clips) and is
   the only one who never blinks (face swap never to `sleep`).
5. **Ageing (the clue that must read)**: every adult who pays has an `age` value 0..1 that drives (a) hair tint lerp toward 0xe4e2de,
   (b) head slump headX += 0.12·age, (c) walk speed × (1 - 0.25·age). Each payment raises it by 0.06 **on the tap word** (visible during the
   count). Party montage values in §3.
6. **Look**: day = warm golden hour; party = golden hour + bunting shadows; morning (20) = low sun + light fog; night street = moon blue
   + warm windows + the shop lantern; shop interior = one warm green-shaded key, the clock faces faint, the window blue.
7. **Captions** one word (FORMAT.md). Watch numbers, ledger text and name plates sit in the upper half or the lower 25 % of the frame,
   never in the caption band (62-70 % height).

---

## 3. Numbers (the watches), ages and the ledger

### 3.1 Watch-number plan (what every watch shows; a change happens on the named word, on screen)
| Who | Lines 6-15 (present day) | Party bday 9 / 10 / 11 (16-19) | Line 8 flashback | Tonight before → after the tap (word) | 53-56 |
|---|---|---|---|---|---|
| **Daniel** | **1** | 1 / 1 / 1 | — | **1**; blinks **1/0 (0 red)** from "11:59" (44) to "midnight" (53); **1** steady on "one" (53) | 1 |
| **Mom** | 9 | 11 / 10 / 9 | — | 9 → **8** on "One" (37) | 8 |
| **Kaplan** | 4 | 6 / 5 / 4 | **17 → 16 → 15 → 14** on "three", "years", "for" | 4 → **3** on "Two" (38) | 3 |
| **Mrs. Ruiz** | 2 (10-11, last summer) | 3 / 2 / **1** (19: the hug) | — | (gone: her clock) | — |
| Baker | 12 (6b) | 14 / 13 / 12 | — | 12 → **11** on "Three" (39) | 11 |
| Mailman | 20 (6a) | 22 / 21 / 20 | — | 20 → **19** on "Four" (39) | 19 |
| Mrs. Odell | 7 | 9 / 8 / 7 | — | 7 → **6** on "Five" (40) | 6 |
| Mr. Voss | 15 (7b, smug) | 17 / 16 / 15 | — | 15 → **14** on "Six" | 14 |
| Mrs. Marsh | 2 (6b) | 4 / 3 / 2 | — | 2 → **1** on "Seven" (she hesitates) | 1 |
| Mr. Lin | 30 (7b) | 32 / 31 / 30 | — | 30 → **29** on "Eight" | 29 |
| Mr. Cole | 11 | 13 / 12 / 11 | — | 11 → **10** on "Nine" | 10 |
| Mrs. Bird | 5 | 6 / 6 / 5 (joined year 11) | — | 5 → **4** on "Ten" | 4 |
| Mr. Khan | 18 | 18 / 18 / 18 (joins tonight, year 12) | — | 18 → **17** on "Eleven" | 17 |
| **Benji** | **61** | 61 / 61 / 61 | — | **61 → 60** on "Twelve" (52) | **60** |
| Kid crowd_09 | 64 (6b) | 64 | — | — | — |
| Lin (0b) / Voss, Odell, Bird (2b) — last year's night | — | — | Lin 31 → 30 on "year"; Voss 16 → 15, Odell 8 → 7, Bird 6 → 5 | — | — |
| Old man E. Moss (3-4) | **1** (3a) → **0** on "do" (4a) → a clock | — | — | — | — |

Rule check: payer #k (ledger joining order, §3.3) joined in year k and paid years k..11, so his number is one higher at each earlier birthday from year k on, Kaplan's flashback is 10 birthdays
before today (14 - 10 = 4), Marsh ends on 1 (like Daniel: a quiet echo), Benji is the only one never paying until 52.

### 3.2 Ages (hair) for the montage and the count
| Who | bday 9 (18a) | bday 10 (18b) | bday 11 (18c-19) | tonight start (23-36) | after paying |
|---|---|---|---|---|---|
| Mom | 0.10 | 0.25 | 0.40 (grey streak) | 0.45 | 0.51 |
| Kaplan | 0.55 | 0.70 | 0.85 (+ cane) | 0.90 | 0.96 |
| Ruiz | 0.50 | 0.65 | 0.80 | — | — |
| Baker / Mailman / #5-#11 | 0.15-0.35 | +0.15 | +0.15 | +0.05 | +0.06 each on their number |
| Kaplan flashback (8a) | 0.10 (dark brown hair, straight back) | | | | |

### 3.3 The ledger (new prop `ho_ledger`: black leather, gilt corners, 0.55 x 0.4 closed; spreads drawn on its `Page` material, 1024 x 720 canvases)
- **Cover**: black, a gilt clock emblem, the name **DANIEL** in gilt capitals (27b).
- **Spreads** (handwritten font, sepia ink 0x2a1a10; the year headings in red 0x9a1a14; each payer line ends with a tiny watch doodle "-1"):
  - `y1y2`: left "YEAR 1 — 1 YEAR — 1. MOM"; right "YEAR 2 — 2 YEARS — 1. MOM 2. KAPLAN" (28a/28b).
  - `flip` frames: YEAR 3 (adds 3. RUIZ), 4 (4. BAKER), 5 (5. MAILMAN), 6 (6. ODELL), 7 (7. VOSS), 8 (8. MARSH) (29a flipbook).
  - `y7`: the YEAR 7 page alone, 7 names, ink fresh (30a).
  - `y11`: YEAR 11 — 11 YEARS — 11 names in joining order (MOM, KAPLAN, RUIZ, BAKER, MAILMAN, ODELL, VOSS, MARSH, LIN, COLE, BIRD), the
    margin column of prices "1 2 3 … 11" visible down the left edge across the stacked page edges (29b, 31a, 31b). RUIZ in a shakier hand.
  - `y12`: YEAR 12 — 12 YEARS — **12 numbered lines in tonight's order**: 1 MOM, 2 KAPLAN, 3 BAKER, 4 MAILMAN, 5 ODELL, 6 VOSS, 7 MARSH,
    8 LIN, 9 COLE, 10 BIRD, 11 KHAN, **12 RUIZ — struck through in red** (42a). Hollow ticks each line as it is paid (37-40: the tick for
    line n appears on the number word n). In 52b he writes **BENJI** over the struck RUIZ.
  - `y13`: YEAR 13 — 13 YEARS — 13 empty numbered lines (56a/b).
  (KHAN joins in year 12, so tonight's count is Mom, Kaplan, baker, mailman, then #5-#11 = 11 people; Ruiz "used to be twelve".)

---

## 4. Clock-time plan (the master clock MC and every wall clock share one `wallTime(i, lt)`; the alarm clock and the shop sign as noted)

| Line(s) | Scene | Time shown | Where it reads on screen |
|---|---|---|---|
| 0, 2, 3-4 | shop, other nights | 11:20-11:40 (not read) | wall background |
| 1 | shop front | 10:59 → **11:00** on "eleven" (MC visible through the bay window, a single chime) ; **12:00** on "midnight" (time-jump) | 1b, 1c |
| 5 | street outside | 11:15 (not read) | through the window |
| 15 | daytime, closed shop | 2:40 pm (not read; sign CLOSED) | 15b background |
| 21 | bedroom | alarm clock 11:28 (not read) | 21a corner |
| 22 | bedroom | alarm clock **11:29 → 11:30** on "11:30" | 22a |
| 23-26 | street → shop | 11:31-11:38 (MC through the bay window in 25-26) | 25a/26b background |
| 27-35 | through the window | 11:40-11:47 (MC top of frame in 27a, 30b) | background |
| 36 | Hollow opens year 12 | **11:50** (minute jump + `clunk` on "Year", MC in frame) | 36a |
| 37-40 | the count | 11:51 → 11:57: one minute jump on "One", "Three", "Five", "Seven", "Nine", "Eleven" (only when MC is in frame; else it simply reads the new minute in the next shot that shows it) | 37a, 39a, 40a, 40c, 40e, 40g |
| 41-43 | then nobody / Ruiz | **11:58** (MC upper frame in 41a; seconds hand sweeping loud) | 41a, 43a |
| 44 | the blink | **11:58 → 11:59** CRASH on "11:59": MC + all wall minute hands jump together (`clunk` chorus) | 44a |
| 45-52 | Mom, Hollow, Daniel, Benji | 11:59 + seconds: :18 (45a), :31 (46b), :40 (47a), :47 (48a), :52 (50a), :57 (52b) | MC / seconds hand in 45a, 47a, 52b |
| 53 | midnight | **12:00** on "midnight": every clock strikes, cuckoos pop, pendulums kick (`chime12`, wall in frame) | 53a |
| 54-55 | street | 12:01-12:02 (not read; shop lantern goes OFF on "sell" in 54b, sign flips CLOSED) | 54a/b |
| 56 | empty shop | 12:05 (MC in 56a) | 56a |

---

## 5. Pose rigs used below

- **`wrist`** (the payment): customer at CS, `idle` lower body, left arm laid on the counter palm-up (ArmL x ≈ 1.35, z 0.15), the watch up;
  right hand holds the left elbow. Hollow at HS leans 0.2 forward (torso x 0.2), right arm `hold` with the fountain pen.
- **`tap`** (Hollow): the pen tip comes down onto the watch glass on the keyed word (0.18 s down, 0.25 s up, overshoot); `stamp` cue on
  contact; the digit changes 0.05 s after contact; the customer's hair tint +0.06 at the same instant and a small shiver (headX kick 0.05).
- **`peek`** (Daniel at the window): `crouch` lower body; head rises above the sill by `rise` (0..0.35); hands flat on the sill (ArmL/ArmR
  x ≈ 1.6); his breath fogs the glass (a soft white decal on the pane, opacity pulse 0.25 every 1.6 s).
- **`hug`**: two avatars face to face, arms wrapped (ArmL/ArmR x ≈ 1.25, z ±0.6), heads offset 0.2 to one side; Ruiz rocks 0.04 rad.
- **Kaplan's cane** (new `ho_cane`, in his right hand from 18c), Mom's robe tint + slippers (new `ho_slipper` ×2 parented to her feet).

---

## 6. Shot list (57 lines)

### Line 0 — "In this town, you can sell one year of your life for anything you want." (≈ 0.15-3.78)

**0a** · at start "In" (≈ 0.15) · 1.54 s
- comp: night, high wide over the rooftops from the east, the street running west past the dark square to the narrow crooked shop with
  its warm bay window and swinging clock sign at the vanishing point. `L (-30, 2.5, 8.5) a 98 e 18 r 42`, fov 44.
- move: push 12 %, pan 6° left, roll +1.5°.
- act: Mr. Lin (crowd_27) walks along the sidewalk toward the shop (`walk` 0.9, looking at his watch); a cat crosses; the sign swings.
- light: night. sfx: `amb_night`; `tick_wall` faint through glass (window in frame).
- why: the town and the shop in one frame, before anything happens.

**0b** · at 'sell' (≈ 1.58) · 1.26 s
- comp: shop interior, counter-level low across the counter top: Lin's wrist on the counter in the foreground right, Hollow's long pale hand
  with the pen top-left, the wall of clocks soft behind (pendulums in sync). `fr S: L (0.3, 1.12, -0.5) a 35 e 6 r 0.9`, fov 34.
- move: push 15 %.
- act: Lin `wrist`, face c_worried→c_happy on "life"; Hollow `tap` on "year": watch **31 → 30**.
- sfx: `tick_wall` (wall in frame), **`stamp` on "year"**, `watch_flip` 0.05 s after.
- why: the trade is ONE number on a watch, shown in the first two seconds.

**0c** · at 'anything' (≈ 2.84) · 1.11 s · **CRASH**
- comp: front on Lin across the counter, Hollow's sleeve in the left foreground sliding a gift box with a gold bow to him.
  `fr S: L (0.2, 1.45, 0.4) a 15 e -4 r 2.2`, fov 40.
- move: **CRASH** 35 % on "anything", creep 4 %.
- act: Lin lifts the lid on "want": gold light (a spot from inside the box) on his face, face c_grin; `cheer` arms half up.
- sfx: `zoom` on the crash, `swish` on the lid.
- why: "anything you want" = the shop's promise, visible.

### Line 1 — "Mr. Hollow's shop opens every night at eleven and closes at midnight." (≈ 3.96-6.99)

**1a** · at start "Mr." (≈ 3.96) · 1.52 s
- comp: night, low angle on the shop front from the cobbles, the door centre, the swinging sign top. `L (-29.6, 2.6, 9.0) a 195 e -10 r 6.5`, fov 46.
- move: push 10 %, roll -1.5°.
- act: on "Hollow's" the door's pull-blind snaps up: Hollow's pale face behind the glass, top hat, looking down at us (face c_neutral);
  the sign swings.
- sfx: `swish` (blind) on "Hollow's".
- why: meet Mr. Hollow as a face behind his door.

**1b** · at 'at' (≈ 5.47) · 0.70 s
- comp: the bay window from outside, frontal: through the panes the master clock and a dozen clock faces; the OPEN/CLOSED card on the door
  edge of frame right. `L (-32.2, 1.9, 9.0) a 185 e 0 r 3.4`, fov 40.
- move: push 12 %.
- act: MC hands at 10:59 → **11:00** on "eleven"; the lantern above the window clicks ON; the door card flips CLOSED→OPEN on "and".
- sfx: `chime` (one stroke, MC in frame) on "eleven", `click` on the lantern, `swish` on the card.
- why: "eleven" said and shown.

**1c** · at 'closes' (≈ 6.17) · 0.99 s · **CRASH on 'midnight'**
- comp: same window, tighter on the master clock through the glass. `L (-33.0, 2.3, 9.0) a 182 e 2 r 2.0`, fov 38.
- move: push 6 %, **CRASH** 40 % on "midnight" (`crashAt: 'midnight'`).
- act: time-jump on "closes": MC at 11:59, the sign swinging; on "midnight" MC at **12:00**; the lantern clicks OFF; Hollow's hand pulls the window blind down from inside (a dark quad slides).
- sfx: `chime` deeper ×1 (MC in frame), `click`.
- why: open 11 to 12, a one-hour window.

### Line 2 — "He only buys one year a night from each person." (≈ 7.17-9.27)

**2a** · at start "He" (≈ 7.17) · 1.35 s
- comp: interior, low OTS from behind Hollow's shoulder (soft, top-right) onto Mr. Voss (crowd_19) who tries to lay his wrist down a second time.
  `fr S: P (0.9, 2.1, -2.2) -> L (0.1, 1.4, 0.5)`, fov 44.
- move: push 10 %.
- act: Voss `wrist` again, face c_smug; Hollow raises ONE long finger in front of him on "one" (`point` up), face c_neutral; Voss
  face c_sad on "night", pulls his wrist back (`confused`).
- sfx: `tick_wall` (wall edge in frame right).
- why: the "one a night" rule, acted (it pays off in 45).

**2b** · at 'from' (≈ 8.51) · 0.93 s
- comp: **top-down** on the counter: three wrists in a row (Voss, Odell, Bird) as a little queue leans in, the pen moving along them.
  `fr S: P (0.3, 3.4, -0.45) -> L (0.3, 1.05, -0.45)`, up [0, 0, 1], fov 36.
- move: pan 15° left along the wrists, roll +2°.
- act: Hollow `tap` on "from" (Voss **16 → 15**), "each" (Odell **8 → 7**), "person" (Bird **6 → 5**) — last year's night (§3.1).
- sfx: `stamp` + `watch_flip` on each of the three words (watches in frame).
- why: one each, from each person: rhythm of the shop.

### Line 3 — "Just never sell your last one." (ElevenLabs: whispered) (≈ 9.45-10.91)

**3a** · at start "Just" (≈ 9.45) · 0.95 s
- comp: macro on an old trembling wrist in a tweed sleeve (E. Moss, crowd_44) hovering above the counter; the watch reads **1**.
  `fr S: L (0.15, 1.2, -0.3) a 25 e 10 r 0.4`, fov 30.
- move: slow push 20 %.
- act: the hand trembles (ArmL z noise 0.03), lowers on "sell".
- light: only the banker's lamp; the rest black. sfx: `tick_wall` drops to -10 dB, `drone` low.
- why: the last one, as a single digit.

**3b** · at 'last' (≈ 10.39) · 0.81 s · **CRASH**
- comp: Hollow from below, across the counter edge, top hat brim shading his eyes, the wall of clocks huge behind him.
  `fr S: L (0.2, 2.2, -1.6) a 10 e -24 r 2.4`, fov 42.
- move: **CRASH** 40 % on "last", creep 3 %, roll +2°.
- act: Hollow tilts his head slowly on "one" (head z 0.15), face c_neutral; pendulums behind in unison.
- sfx: `sting` low on "last", `tick_wall` (wall in frame).
- why: the deadly rule's owner, looming.

### Line 4 — "If you do, Mr. Hollow keeps you, and you become a clock on his wall." (≈ 11.21-14.77)

**4a** · at start "If" (≈ 11.21) · 1.28 s
- comp: mid shot from the side of the counter: Moss at CS, Hollow at HS. `fr S: L (0.2, 1.5, -0.6) a 80 e 0 r 3.2`, fov 42.
- move: push 12 %.
- act: Moss `wrist`; Hollow `tap` on "do": **1 → 0**; Moss freezes (face shock on "do" → blank on "Hollow").
- sfx: `stamp` + `watch_flip` on "do", `tick_wall` (wall in frame) stops dead on "Hollow", `drone`.
- why: shows what selling your last one does, before the words say it.

**4b** · at 'keeps' (≈ 12.48) · 1.52 s
- comp: closer on Moss and Hollow's hands; `fr S: L (0.2, 1.6, 0.3) a 40 e 4 r 1.8`, fov 40.
- move: pan 10° up-left with roll -2°.
- act: Hollow's hand closes on Moss's shoulder on "keeps"; on "become" Moss shrinks and folds into a spin of brass sparks and wood chips
  (0.35 s, non-gory: scale → 0 with a twist) and a small tweed-patterned clock drops out of the swirl into Hollow's waiting hand.
- sfx: `whoosh_1` on "become" (swirl in frame).
- why: the person becomes the clock, readably and without gore.

**4c** · at 'clock' (≈ 14.00) · 0.94 s
- comp: start close on the new clock in Hollow's hand as he hangs it on the empty hook EH, then PULL to the whole wall of clocks.
  `fr S: L (-1.1, 2.3, -4.4) a 5 e 4 r 1.4 → r 6.5`, fov 46.
- move: **pull** 35 % (the reveal), roll +1°.
- act: Hollow `hold` hangs it on "wall" (plate "E. MOSS"); its pendulum starts and falls into sync with the other 13 pendulums.
- sfx: `tick_one` from "clock" (the new clock in frame), `clink` on "wall", `tick_wall` back to full (wall in frame).
- why: THE WALL OF CLOCKS: dozens of people.

### Line 5 — "You can hear them ticking from the street." (≈ 14.95-16.32)

**5a** · at start "You" (≈ 14.95) · 1.72 s
- comp: night, outside, sidewalk height: a kid on a bike (crowd_31) rolls up past the shop's bay window; the clock faces and pendulums glow
  through the glass. `L (-33.2, 1.0, 8.0) a 210 e 2 r 4.6 → r 2.6`, fov 46.
- move: pan 10° right with the bike, roll +1.5°, then push 15 % as he stops.
- act: kid on the bike (st_bicycle, `sit` pose) brakes on "hear", turns his head to the window (face worried → shock on "ticking"), then
  pedals away fast on "street" (`run` legs), out of frame.
- sfx: `tick_wall` through glass (window in frame), `bike` freewheel, faster on "street".
- why: the ticking comes out to the street; the town lives next to it every night.

### Line 6 — "Everyone here wears a watch that shows how many years they have left." (≈ 16.67-19.49)

**6a** · at start "Everyone" (≈ 16.67) · 1.32 s
- comp: day, golden hour, the street looking east, low: the mailman delivering, the baker carrying a bread tray, Mrs. Marsh watering roses,
  Mr. Khan washing a window. `L (12, 1.4, 6.0) a -105 e -2 r 14`, fov 48.
- move: push 10 %, pan 5° right.
- act: everyone busy (`walk`, `hold`, `drink`-like watering); **on "watch" all four glance at their wrists at once** (ArmL up, head down,
  0.4 s, comic sync), then carry on.
- light: day. sfx: `amb_suburb`, `bird_1`.
- why: the custom: everyone checks their watch.

**6b** · at 'shows' (≈ 17.98) · 1.68 s
- comp: macro on two wrists in one frame at a gate: kid crowd_09 (watch **64**) takes a cookie from old Mrs. Marsh (watch **2**).
  `L (-10, 1.1, 7.7) a 175 e 6 r 0.7`, fov 34.
- move: pan 12° from the kid's wrist to hers, roll -2°.
- act: kid reaches (`eat`), face c_grin; Marsh's hand trembles a little; on "left" her face (soft, top of frame) smiles c_happy.
- why: big numbers / small numbers: years left, read in one shot.

### Line 7 — "Nobody asks how old you are. They ask how many you've got." (≈ 19.67-22.59)

**7a** · at start "Nobody" (≈ 19.67) · 1.53 s
- comp: day, sidewalk, two-shot of Voss and Lin meeting, tipping hats. `L (-16, 1.6, 6.8) a 175 e -4 r 4.2`, fov 44.
- move: push 8 %.
- act: Voss and Lin `hello`, face c_talk; a birthday-cake box under Lin's arm (comic: nobody cares about the age).
- why: small talk in this town.

**7b** · at 'They' (≈ 21.19) · 1.57 s
- comp: tighter on the pair, Kaplan stomping past behind them. `L (-16, 1.5, 6.8) a 150 e 0 r 2.6`, fov 40.
- move: push 12 %, pan 6° right.
- act: Lin taps his own wrist (`point` at it) on "ask"; Voss proudly shows **15** (face c_smug) on "many"; Lin shows **30** (c_grin); behind
  them Kaplan (`walk` 0.8, newspaper) shoves his hand into his coat pocket on "got" when a kid (crowd_17) points at his wrist (watch 4 glimpsed),
  face c_angry; Voss sulks (c_sad).
- why: the watch is the town's age; Kaplan grumpy with a low number (plant).

### Line 8 — "Mr. Kaplan sold three years for a sports car." (≈ 22.77-24.99)

**8a** · at start "Mr." (≈ 22.77) · 1.69 s
- comp: **flashback** (warmer grade, soft vignette, light grain): the counter, young Kaplan (age 0.10, dark brown hair, straight back) with his
  wrist down, the bay window behind him. `fr S: L (0.2, 1.15, -0.5) a 60 e 8 r 0.9`, fov 34.
- move: push 14 %.
- act: young Kaplan lays his wrist down on "Kaplan" (face c_grin); three nights in one shot (time-lapse): Hollow `tap` on "three" (**17 → 16**),
  the window behind flashes day/night, `tap` on "years" (**16 → 15**), flash, `tap` on "for" (**15 → 14**).
- sfx: `stamp` + `watch_flip` ×3 on the three words, a soft `whoosh_0` on each day flash (window in frame).
- why: one a night — three years took three nights (teaches the rule); he was young once.

**8b** · at 'sports' (≈ 24.45) · 0.71 s · **CRASH**
- comp: the counter top: Hollow's hand slides the red-fob key across to young Kaplan's hand. `fr S: L (0.1, 1.1, -0.3) a 20 e 30 r 1.0`, fov 36.
- move: **CRASH** 40 % on "sports".
- act: the key spins once and stops in his palm on "car"; young Kaplan's other fist pumps (`cheer`, soft top of frame).
- sfx: `zoom`, `car_key` on "car" (key in frame).
- why: what he got: a key. (No car ever appears.)

### Line 9 — "I've never seen him drive it." (≈ 25.17-26.34)

**9a** · at start "I've" (≈ 25.17) · 1.52 s
- comp: day, from behind Daniel and Benji leaning on the fence, Kaplan's driveway and the car-shaped cover beyond. `L (15.4, 0.9, 11.0) a 172 e 8 r 7.5`, fov 46.
- move: push 10 %, pan 8° following the tarp.
- act: Daniel `look`, face c_sus on "never" (Benji shrugs, chewing gum); a gust balloons the cover and it flaps away like a ghost on "drive"
  — **nothing underneath**, only a clean rectangle of concrete; on "it" Kaplan's door bangs open (Kaplan `run`, c_angry), the boys duck
  (`crouch`).
- sfx: `wind` on "drive", `tarp` flaps (tarp in frame), `door_open_0` on "it" (door in frame).
- why: **planted clue**: no car — read as a joke (pays off in 32).

### Line 10 — "Mrs. Ruiz sold years for a swimming pool." (≈ 26.69-29.17)

**10a** · at start "Mrs." (≈ 26.69) · 1.88 s
- comp: day (last summer), Ruiz's backyard: Mrs. Ruiz on her lounger in a yellow sunhat and sunglasses, lemonade. `L (-6.5, 1.0, 19.4) a 195 e 2 r 3.8`, fov 44.
- move: push 10 %.
- act: Ruiz `drink`, face c_happy; she lowers the glass and waves at the camera on "sold" (`wave`); swimsuit flapping on the line.
- why: meet her: sweet, sunny (her clock will be yellow).

**10b** · at 'swimming' (≈ 28.56) · 0.78 s · **CRASH**
- comp: low angle from behind the diving board: Ruiz in a swim cap at the end of the board against the sky. `L (-7.8, 1.6, 21.4) a -80 e -18 r 3.2`, fov 50.
- move: **CRASH** 35 % on "swimming".
- act: Ruiz pinches her nose, bounces twice on the board (board pivot springs) and jumps (`jump`) on "pool".
- sfx: `creak` board (in frame) on each bounce.
- why: we expect water.

### Line 11 — "Her backyard is still dirt." (≈ 29.35-30.62)

**11a** · at start "Her" (≈ 29.35) · 1.67 s
- comp: high (e 50) over the yard: the pool is a pool-shaped dirt pit; then down onto Ruiz. `L (-5, 0, 21.4) a 170 e 50 r 11 → L (-5.2, 0.5, 21.4) e 25 r 5`, fov 46.
- move: **pull** 10 % on the landing, then push 10 % (linear, two-segment).
- act: Ruiz lands in the dirt on "backyard" (`fall` → sitting): a puff of dust (12 brown sprites), the flamingo floatie bounces; on "still"
  she paddles her hands in the dirt like swimming, face c_happy on "dirt"; her watch **2** on the raised wrist.
- sfx: `bodyfall_0` + `dust` on "backyard" (in frame).
- why: **planted clue**: no pool — and she doesn't mind.

### Line 12 — "I'm Daniel, and my watch has always said one." (≈ 31.02-33.38)

**12a** · at start "I'm" (≈ 31.02) · 1.72 s
- comp: day, chest-up portrait of Daniel at his gate, his house behind. `L (8, 1.75, 6.9) a 180 e -6 r 2.4`, fov 42, then onto his wrist.
- move: push 8 %, then a 25 % push onto the wrist as he lifts it on "watch".
- act: Daniel `hello`, face c_talk → happy on "Daniel", pushes his glasses up on "and", lifts his wrist into the lens on "watch": blue strap, **1**,
  taps the glass on "always".
- why: the hero and **planted clue**: the 1.

**12b** · at 'said' (≈ 32.73) · 0.82 s
- comp: bedroom wall (day light), the three photos above the bed: Daniel at 3, 6, 9, wrist with **1** in each. `fr B: L (-5.4, 2.6, -2.3) a 90 e 0 r 2.0`, fov 40.
- move: pan 22° along the photos (3 → 9), roll +2°.
- act: the photos (canvas portraits) — moving object: dust motes in a sunbeam; a fly on the frame.
- why: "always": the number never changed while he grew up.

### Line 13 — "Mom says it means I'm her number one." (≈ 33.56-35.14)

**13a** · at start "Mom" (≈ 33.56) · 1.05 s
- comp: day, the front porch, two-shot: Mom kneels to Daniel's height. `L (8, 1.4, 8.8) a 160 e -2 r 3.0`, fov 42.
- move: push 10 %.
- act: Mom (av2_mom, day clothes) taps his watch on "says", boops his nose on "means", face c_happy/talk; Daniel face c_grin, squirms.
- why: Mom's explanation (the lie / love).

**13b** · at 'number' (≈ 34.60) · 0.83 s
- comp: over Daniel's shoulder as Mom hugs him: both wrists side by side across his back, **9** (pink) and **1** (blue). `L (8, 1.25, 8.6) a 200 e 10 r 0.9`, fov 34.
- move: push 12 %.
- act: `hug` (Mom → Daniel), face c_happy, she squeezes on "one".
- why: **plant**: Mom's number is low for a mom (pays in 37).

### Line 14 — "My best friend Benji says he'll never sell a year, not for anything." (≈ 35.44-38.47)

**14a** · at start "My" (≈ 35.44) · 2.31 s
- comp: day, the street, low: Benji skids in on his bike and jumps off beside Daniel. `L (6, 1.0, 5.0) a 200 e -4 r 4.6 → L (6.2, 1.6, 5.4) r 2.2`, fov 46.
- move: pan 12° left with the bike, roll -2°, then push 14 % onto Benji.
- act: Benji `jump` off (bike `st_bicycle` rolls on and falls over), fist bump with Daniel on "Benji", face c_grin; on "never" a hand on his
  heart and the other raised (swear; `point` up), face c_smug → serious (c_neutral) on "year".
- sfx: `bike` freewheel + clatter (bike in frame).
- why: meet Benji; the promise said out loud.

**14b** · at 'not' (≈ 37.74) · 0.90 s · **CRASH**
- comp: macro on Benji's wrist as he taps his own watch: **61**. `L (6.2, 1.25, 5.6) a 205 e 6 r 0.36`, fov 30.
- move: **CRASH** 30 % on "not".
- act: two taps on "for" and "anything"; his orange strap.
- why: the promise has a number (pays off in 52).

### Line 15 — "His grandpa is on Mr. Hollow's wall." (≈ 38.65-40.33)

**15a** · at start "His" (≈ 38.65) · 1.18 s
- comp: day, outside the closed shop (card CLOSED): Benji with his hands cupped against the bay window, Daniel beside him. `L (-33.0, 1.6, 8.6) a 160 e -2 r 2.8`, fov 42.
- move: push 10 %.
- act: Benji `peek` (standing variant), face c_sad on "grandpa"; Daniel puts a hand on his shoulder.
- sfx: `tick_wall` through glass (window in frame).
- why: his reason.

**15b** · at 'Hollow's' (≈ 39.82) · 0.95 s
- comp: inside, looking at the wall: the banjo clock **"WALTER HART"**, its pendulum swinging; Benji's face reflected in the glass of the clock.
  `fr S: L (-2.9, 3.1, -4.36) a 8 e 0 r 1.0`, fov 34.
- move: push 15 %.
- act: the pendulum; the reflection of Benji (a faint overlay quad of his face) blinks.
- sfx: `tick_one` (this clock in frame).
- why: grandpa = a clock: makes the cost personal for Benji.

### Line 16 — "Every birthday, our whole street throws me a party." (≈ 40.78-43.05)

**16a** · at start "Every" (≈ 40.78) · 0.87 s
- comp: day, Daniel's front door from the porch steps, low. `L (8, 1.4, 9.1) a 185 e -8 r 3.2`, fov 46.
- move: push 10 %.
- act: Daniel opens the door on "birthday" (sleepy, face c_neutral) → face shock/happy on "whole": confetti burst into frame.
- sfx: `door_open_0` (door in frame), `pop` confetti (popper in a neighbour's hand at frame edge) on "whole".
- why: the surprise.

**16b** · at 'whole' (≈ 41.64) · 1.58 s
- comp: wide over the party street: banner "HAPPY BIRTHDAY DANIEL" (number card "10"), tables, balloons, ~25 neighbours, Daniel in the middle.
  `L (11, 1.2, 4.5) a 160 e 14 r 16 → r 12`, fov 50.
- move: pan 15° right, roll +2°, push 10 %.
- act: neighbours `dance`, `dance2`, `clap`, `cheer` (staggered phases); the baker carries the cake to the table; kids `skip`; the mailman puts a
  party hat on Daniel on "throws" and Daniel blows a party horn on "party" (face c_happy).
- sfx: `party` bed (crowd in frame), `party_horn` on "party" (horn in frame).
- why: the whole street, for him.

### Line 17 — "Even grumpy Mr. Kaplan comes, and he hates kids." (≈ 43.23-45.77)

**17a** · at start "Even" (≈ 43.23) · 1.86 s
- comp: Kaplan at the edge of the party by the sawhorse, pointy party hat, arms crossed, a wrapped present under one arm. `L (21.5, 1.8, 5.8) a 190 e -8 r 3.4`, fov 44.
- move: push 10 %, roll -1°.
- act: Kaplan `idle` → huffs on "grumpy" (head shake), face c_angry; a balloon bumps his head on "comes" (balloon in frame).
- why: grumpy but here.

**17b** · at 'hates' (≈ 45.08) · 0.86 s
- comp: two-shot Kaplan + kid. `L (21, 1.3, 5.4) a 150 e -2 r 3.0`, fov 44.
- move: push 12 %, pan 6° left.
- act: kid crowd_09 runs into his legs with a water pistol (`run`); Kaplan glares on "hates" (c_angry); on "kids" he still holds out the present
  to Daniel off-left without looking at him (`hold`).
- sfx: `squirt` (pistol in frame).
- why: **planted clue**: he comes anyway (he paid too).

### Line 18 — "And every birthday, they all look a little older." (≈ 45.95-48.34)

**18a** · at start "And" (≈ 45.95) · 1.10 s
- comp: the group photo, frontal from behind the tripod camera (its body and flash in the lower-left foreground): ~12 neighbours behind Daniel and
  the cake, banner card "9", 9 candles. `L (11, 1.6, 6.6) a 180 e 0 r 6.2`, fov 42.
- move: push 6 %.
- act: everyone poses (`cheer` / `hold` / arms around each other), ages per §3.2 bday 9; the mailman runs back from the timer into place.
- sfx: `flash` + `shutter` on "birthday" (camera in frame).
- why: birthday 9.

**18b** · at 'they' (≈ 47.04) · 0.84 s
- comp: same frame (match cut), card "10", 10 candles. Same spec, `r 6.0`.
- move: push 6 % (continues the first).
- act: same poses, ages bday 10: hair a step greyer, Kaplan a bit more bent; watches one lower; Daniel a little taller (scale 1.02).
- sfx: `flash` + `shutter` on "they".
- why: the match cut makes the ageing readable.

**18c** · at 'older' (≈ 47.88) · 0.75 s
- comp: same frame, card "11", 11 candles, then push in toward Mom and Kaplan. `L (10.2, 1.9, 6.6) a 180 e 0 r 5.8`, fov 42.
- move: push 18 % (toward Mom's grey streak).
- act: ages bday 11: Kaplan with a **cane**, Ruiz white-haired, **Mom with a grey streak** (she touches it on "older", face c_sad for a beat
  then back to a smile); Daniel scale 1.04; flash on "older".
- sfx: `flash` + `shutter` on "older".
- why: **planted clue**: everyone ages faster than him.

### Line 19 — "Last year, Mrs. Ruiz hugged me for way too long." (≈ 48.64-51.23)

**19a** · at start "Last" (≈ 48.64) · 1.21 s
- comp: birthday 11, late afternoon, the party in the background; Ruiz walks toward Daniel with open arms. `L (9, 1.3, 5.0) a 160 e -2 r 4.2`, fov 44.
- move: push 8 %.
- act: Ruiz `walk` 0.7 (slow, white hair, sunhat), face c_happy → c_sad on "Ruiz"; Daniel turns to her (face c_happy).
- why: the hug begins.

**19b** · at 'hugged' (≈ 49.84) · 1.56 s
- comp: side two-shot of the hug, her gold-strap watch over his back, then push round to her face over his shoulder.
  `L (9, 1.2, 5.0) a 100 e 2 r 2.2 → L (9.1, 1.55, 5.0) a 125 r 1.0`, fov 38.
- move: push 22 % (two-segment linear), roll +1°.
- act: `hug` (Ruiz → Daniel), she rocks; her watch **1** in frame on "me"; Daniel's arms awkward (face c_neutral → c_worried on "way"); Ruiz
  face c_sad → c_cry on "too" (one tear sprite runs), eyes closed, one more squeeze on "long"; behind, Mom looks over (c_sad).
- sfx: `party` bed lower.
- why: **planted clue**: her number is 1 — and she knows; a goodbye we don't understand yet.

### Line 20 — "The next morning, her house was empty." (≈ 51.41-53.10)

**20a** · at start "The" (≈ 51.41) · 0.96 s
- comp: morning, low sun + light fog, Ruiz's house front: the door ajar and swinging slowly, her yellow sunhat on the step. `L (-5, 1.2, 9.2) a 190 e -4 r 5`, fov 44.
- move: push 10 %.
- act: the door creaks (rot.y 0.3 ↔ 0.5); the sunhat rolls one quarter turn in the wind on "morning".
- sfx: `creak` (door in frame), `bird_2` far.
- why: something's wrong.

**20b** · at 'house' (≈ 52.36) · 1.28 s
- comp: inside the doorway behind Daniel, looking past him into her bare front room (no furniture, pale squares on the wallpaper where frames hung).
  Build as a small room at (-5, 0, 11) or a backdrop card behind the door (author's choice). `L (-5, 1.4, 10.6) a 180 e 0 r 2.4`, fov 46.
- move: **pull** 12 %.
- act: Daniel steps in (`walk` 2 steps), stops, face c_worried on "empty"; dust motes in the light.
- why: **planted clue**: she's gone overnight (pays in 43).

### Line 21 — "Tonight is the night before my twelfth birthday." (≈ 53.65-56.25)

**21a** · at start "Tonight" (≈ 53.65) · 1.82 s
- comp: night, Daniel's bedroom: Daniel in bed awake, the "12" balloon bobbing on the bed post. `fr B: P (1.6, 1.4, -0.4) -> L (-3.2, 0.8, -2.4)`, fov 44.
- move: push 10 %.
- act: Daniel `sleep` pose, eyes open (face c_neutral), turns on his side on "night" (body roll), stares at the calendar.
- light: moon + night-light. sfx: `room_night`.
- why: the deadline.

**21b** · at 'twelfth' (≈ 55.46) · 1.08 s · **CRASH**
- comp: the calendar: tomorrow circled in red "DANIEL 12!" with a heart. `fr B: L (-0.4, 2.3, -4.33) a 0 e 0 r 1.2`, fov 36.
- move: **CRASH** 30 % on "twelfth".
- act: the moonlight bar from the curtain slides across the page (curtain sways).
- why: the number 12 is set up (the price).

### Line 22 — "At 11:30, I heard our front door close." (≈ 56.55-58.51)

**22a** · at start "At" (≈ 56.55) · 1.18 s
- comp: the alarm clock on the nightstand, his glasses beside it, Daniel's wrist (watch **1**) hanging off the bed edge in the foreground.
  `fr B: L (-1.2, 1.12, -3.9) a 25 e 6 r 0.8`, fov 34.
- move: push 8 %, then a 20 % mini-crash on "11:30".
- act: alarm clock **11:29 → 11:30** on "11:30" (no alarm: just the digit); on "heard" his wrist snaps up out of frame (he sits up) and his hand
  grabs the glasses on "our".
- sfx: `click` (digit) on "11:30" (clock in frame), `cloth_0` on "heard".
- why: the time is said and shown; he hears it.

**22b** · at 'front' (≈ 57.72) · 0.96 s
- comp: exterior, night, the porch of house_a, low: the front door swinging shut, a pink slipper heel disappearing off the step.
  `L (8, 0.8, 9.0) a 190 e -6 r 2.6`, fov 42.
- move: push 10 %.
- act: the door closes on "close" (latch); porch bulb off.
- sfx: `door_close_0` on "close" (door in frame).
- why: Mom is going out.

### Line 23 — "Mom was walking down the street in her slippers." (≈ 58.69-60.43)

**23a** · at start "Mom" (≈ 58.69) · 1.10 s
- comp: Daniel's POV from his bedroom window: long lens down the night street; Mom (pink robe) walking west under the lamps; his hand pulls
  the curtain aside in the foreground left. `P (9.9, 3.9, 9.6) -> L (-2, 0.9, 6.7)`, fov 24.
- move: push 10 %, pan 4° left with her.
- act: Mom `walk` 0.85 (head down, arms crossed against the cold); the curtain slides on "walking"; his breath fogs the pane on "street".
- why: where she goes.

**23b** · at 'in' (≈ 59.78) · 0.82 s · **CRASH on 'slippers'**
- comp: ground level on the asphalt: Mom's fluffy pink slippers stepping past the lens; the shop's warm window at the vanishing point.
  `L (-1, 0.15, 6.4) a -85 e 2 r 1.2` (tracking with her feet), fov 36.
- move: track with her, **CRASH** 35 % on "slippers" (`crashAt: 'slippers'`).
- act: slippers shuffle; she steps through a puddle (ripple decal).
- sfx: `slipper` shuffles (slippers in frame).
- why: she left in a hurry: whatever this is, it's tonight.

### Line 24 — "Mr. Kaplan was behind her. Then the baker. Then the mailman." (≈ 60.61-63.61)

**24a** · at start "Mr." (≈ 60.61) · 1.42 s
- comp: night, Kaplan's gate (x 21): Kaplan in pajamas, coat and cane steps out and falls in behind Mom on the sidewalk (both small). `L (20, 1.4, 7.2) a 200 e -4 r 6`, fov 44.
- move: pan 10° left with him, roll -2°.
- act: Kaplan `walk` 0.75 with cane, face c_neutral grim, pulls his coat tight on "behind"; Mom ahead.
- sfx: `gate` (gate in frame).
- why: the grumpy neighbour, out at night.

**24b** · at 'Then' (≈ 62.02) · 0.86 s
- comp: the baker's door (x 34): the baker in a dressing gown and his white hat steps out, yawning. `L (34, 1.6, 8.6) a 195 e -6 r 4`, fov 44.
- move: push 10 %.
- act: baker `walk` + stretch (`whoa`-arms), face c_neutral → c_sad on "baker".
- sfx: `door_close_0` (door in frame).
- why: one more.

**24c** · at 'Then#1' (≈ 62.88) · 0.90 s
- comp: **top-down** on the sidewalk: the procession in single file heading west: Mom, Kaplan, the baker, the mailman (bag over pajamas) joining at
  the back from his gate. `P (2, 14, 5.8) -> L (2, 0, 5.8)`, up [-1, 0, 0], fov 46.
- move: push 10 %, roll +2°.
- act: all `walk` (speeds by age), the mailman jogs (`run` 0.6) to catch up on "mailman".
- why: a line, like a ritual.

### Line 25 — "They were all lining up outside Mr. Hollow's shop." (≈ 63.79-65.93)

**25a** · at start "They" (≈ 63.79) · 0.90 s
- comp: high 3/4 along the queue: 11 neighbours in a line from the shop door eastward (Q_0..Q_10), the nearest faces big in the foreground,
  the shop's glowing window and swinging sign at the end. `L (-26, 1.4, 7.9) a 120 e 24 r 9`, fov 44.
- move: pan 15° left along the line toward the door, roll -2°.
- act: small business all along the line: Marsh shivers, Lin coughs, Cole checks his watch, Bird holds Marsh's arm, Kaplan leans on his cane;
  faces c_worried; heads turn to the door on "outside".
- sfx: `tick_wall` through glass (window in frame).
- why: the whole street, in line: a wall of faces we've met.

**25b** · at 'outside' (≈ 64.68) · 1.42 s
- comp: INSIDE the shop looking at the door from the counter: the door opens, the bell over it in frame top. `fr S: L (2.6, 1.8, 4.2) a 180 e -4 r 4.5`, fov 44.
- move: push 12 %.
- act: Mom opens the door on "shop" and steps in (`walk`), face c_worried; the queue behind her in the doorway.
- sfx: **`shop_bell` on "shop"** (bell in frame, it swings), `door_open_0`.
- why: the shop opens to them; the bell is established.

### Line 26 — "I hid under the window and looked inside." (≈ 66.11-67.80)

**26a** · at start "I" (≈ 66.11) · 1.02 s
- comp: night, the shop front west of the line, low: Daniel sneaks along the wall and crouches under the bay window. `L (-33.2, 0.8, 8.6) a 210 e 2 r 3.6`, fov 46.
- move: push 10 %.
- act: Daniel `sneak` (hood up) → `crouch` on "window", face c_worried, looks back at the line (nobody turns).
- why: he hides.

**26b** · at 'looked' (≈ 67.12) · 0.97 s
- comp: from inside, through the window glass, Daniel's face rising above the sill; two wall clocks as soft foreground at the frame edges
  (the ticking source in frame). `fr S: P (-2.0, 1.45, 2.6) -> L (-2.0, 1.4, 4.9)`, fov 40.
- move: push 15 %.
- act: Daniel `peek` rise 0 → 0.35 on "looked", face c_worried → shock on "inside".
- sfx: `tick_wall` (clocks in frame).
- why: the narrator becomes the witness.

### Line 27 — "On the counter was a black book with my name on the cover." (≈ 68.10-70.42)

**27a** · at start "On" (≈ 68.10) · 1.59 s
- comp: Daniel's POV through the window panes (mullions in frame): the counter, Hollow behind it, Mom at the counter, the black ledger; MC top
  of frame (11:40); then push onto the book. `fr S: P (-2.0, 1.55, 4.7) -> L (0.2, 1.3, -0.8)`, fov 38.
- move: push 18 %.
- act: Mom rubs her wrist (face c_worried); Hollow's long fingers drum on the closed ledger on "black" / "book" (4 taps); the banker's lamp chain swings.
- sfx: `tick_wall` (wall in frame), `wood_knock` light ×2 (fingers in frame).
- why: what he sees: the object of the story.

**27b** · at 'name' (≈ 69.68) · 0.91 s · **CRASH**
- comp: the cover: gilt **DANIEL**. `fr S: L (0, 1.08, -0.55) a 0 e 70 r 0.6`, fov 32.
- move: **CRASH** 45 % on "name".
- act: Hollow's fingertip traces the letters on "cover".
- sfx: `sting` on "name".
- why: midpoint turn: it's about HIM.

### Line 28 — "'Year one, one year. Year two, two years.'" (≈ 70.60-73.51)

**28a** · at start "Year" (≈ 70.60) · 0.99 s
- comp: top-down on the open ledger (spread `y1y2`), Hollow's finger on "YEAR 1 — 1 YEAR — 1. MOM". `fr S: P (0, 1.9, -0.5) -> L (0, 1.07, -0.55)`, up [0, 0, 1], fov 34.
- move: push 10 %.
- act: the finger slides along the line on "one year"; a page corner lifts in the lamp's warm air.
- why: reading the rule of the book.

**28b** · at 'Year#1' (≈ 71.58) · 2.22 s
- comp: same top-down, panned to the right page. `fr S: P (0.2, 1.85, -0.5) -> L (0.2, 1.07, -0.55)`, fov 34.
- move: pan 8° right, roll +1.5°.
- act: finger on "YEAR 2 — 2 YEARS — 1. MOM 2. KAPLAN" on "two", taps "KAPLAN" on "years".
- sfx: `page` small rustle.
- why: one more name every year.

### Line 29 — "Every birthday, the price went up by one." (≈ 73.81-75.66)

**29a** · at start "Every" (≈ 73.81) · 1.20 s
- comp: the ledger from a low 3/4 angle, pages flipping by themselves under Hollow's thumb (flipbook YEAR 3 → 8, each list longer). `fr S: L (0, 1.1, -0.55) a 30 e 25 r 0.9`, fov 36.
- move: push 12 %.
- act: 6 page flips through "birthday … price" (one every 0.15 s), names stacking up.
- sfx: `page` ×6 (book in frame).
- why: the escalation montage, in paper.

**29b** · at 'up' (≈ 75.00) · 0.83 s
- comp: the stacked page edges: the margin column of red numbers "1 2 3 … 11" running down. `fr S: L (-0.25, 1.08, -0.55) a 90 e 20 r 0.5`, fov 30.
- move: tilt/pan 15° down the column, roll -2°; lands on "11" on "one".
- act: page edges settle.
- why: the counter: the price grows by one each year.

### Line 30 — "Under every year was a list of who paid." (≈ 75.84-77.54)

**30a** · at start "Under" (≈ 75.84) · 0.94 s
- comp: macro on the YEAR 7 page: seven names, each with its watch doodle "-1". `fr S: L (0, 1.08, -0.5) a 10 e 55 r 0.5`, fov 32.
- move: push 10 %.
- act: Hollow's pen nib follows the list; a drop of ink falls.
- why: names = payers.

**30b** · at 'list' (≈ 76.77) · 0.94 s
- comp: Daniel through the glass, his eyes scanning, MC top of frame through the reflection. `fr S: L (-2.0, 1.45, 4.9) a 180 e 0 r 1.3`, fov 36.
- move: push 12 %.
- act: `peek`; his eyes flick left-right (face c_worried, eyes texture offset), lips moving on "who"; breath fog pulses.
- why: he's reading it as we are.

### Line 31 — "Mom. Mr. Kaplan. Mrs. Ruiz. Every name on our street." (≈ 77.72-81.26)

**31a** · at start "Mom" (≈ 77.72) · 1.45 s
- comp: the `y11` page, Hollow's pen moving down the list; Mom herself soft in the background at the counter.
  `fr S: L (0, 1.1, -0.5) a 40 e 30 r 0.8`, fov 34 (rack from the page to Mom and back).
- move: push 15 %.
- act: the pen underlines MOM on "Mom" (Mom, soft, lowers her eyes), then KAPLAN on "Kaplan"; at the door edge of frame Kaplan rubs his wrist.
- why: names 1 and 2: the people who love him.

**31b** · at 'Mrs.' (≈ 79.16) · 0.96 s
- comp: the `y11` page: "3. RUIZ" in a shaky hand. `fr S: L (0, 1.08, -0.5) a 0 e 60 r 0.45`, fov 30.
- move: push 20 %.
- act: the page edge flutters.
- why: the gone neighbour paid too.

**31c** · at 'Every' (≈ 80.12) · 1.31 s
- comp: exterior, high over the street east of the square: every front door ajar, every window dark, slippers' wet prints on the sidewalk.
  `L (10, 0, 9) a 160 e 32 r 30`, fov 48.
- move: push 8 %, roll +1°.
- act: doors swing slightly in the wind; a porch light flickers; a cat.
- sfx: `amb_night`, `creak` (a door in frame).
- why: "every name on our street" = every empty house.

### Line 32 — "There was no sports car. There was no pool." (≈ 81.44-83.82)

**32a** · at start "There" (≈ 81.44) · 1.70 s
- comp: night, Kaplan's driveway: the cover lies FLAT on the empty concrete. `L (15.4, 0.6, 12) a 175 e 12 r 5`, fov 44.
- move: push 10 %.
- act: a gust lifts one corner and lets it fall flat on "car" (nothing under it).
- sfx: `wind` + `tarp` (tarp in frame) on "car".
- why: **payoff**: the car never existed.

**32b** · at 'There#1' (≈ 83.13) · 0.98 s
- comp: night, Ruiz's backyard: the dirt pit, the flamingo half-deflated, the diving board. `L (-5, 0.8, 21.4) a 170 e 18 r 7`, fov 46.
- move: **pull** 12 %.
- act: the board bobs once on its own; the flamingo sags (scale y 1 → 0.7) on "pool"; the swimsuit flaps.
- sfx: `creak` (board in frame), `deflate` (flamingo in frame).
- why: **payoff**: the pool never existed.

### Line 33 — "There was only me." (≈ 84.12-84.83)

**33a** · at start "There" (≈ 84.12) · 1.31 s
- comp: Daniel at the window, the ledger page reflected in the glass over his face. `fr S: L (-2.0, 1.45, 4.9) a 175 e 0 r 1.6`, fov 36.
- move: slow push 22 %.
- act: `peek`; face c_shock → c_sad on "me"; glasses slip; he lets go of the sill.
- why: the realisation: their years went to him.

### Line 34 — "My watch didn't say one because I was her number one." (≈ 85.43-87.77)

**34a** · at start "My" (≈ 85.43) · 1.08 s
- comp: exterior, under the window: Daniel sitting on the cobbles, looks at his wrist; window glow on the watch **1**. `L (-33.0, 0.7, 8.45) a 200 e 20 r 0.8`, fov 34.
- move: push 12 %.
- act: Daniel `sit` (back to the wall), turns the wrist on "watch", face c_sad.
- sfx: `tick_wall` through glass (window top of frame).
- why: the 1, re-read.

**34b** · at 'because' (≈ 86.50) · 1.44 s
- comp: **memory**: the 13a framing replayed (day, desaturated, soft): Mom booping his nose. Same spec as 13a.
- move: push 10 %.
- act: Mom boops on "number" (face c_happy), Daniel grins; the image blooms out on "one".
- why: the innocent clue, now painful.

### Line 35 — "It said one because that's all I ever had." (≈ 87.95-90.09)

**35a** · at start "It" (≈ 87.95) · 1.13 s
- comp: macro on the watch **1**, the window above reflecting in its glass. `L (-33.0, 0.62, 8.5) a 190 e 30 r 0.32`, fov 30.
- move: push 15 %.
- act: Daniel's thumb rubs the glass on "because".
- why: one year at a time.

**35b** · at 'all' (≈ 89.07) · 1.71 s
- comp: wide-ish, Daniel alone under the bright window, the line of neighbours far right. `L (-31, 1.3, 7.5) a 210 e 6 r 6`, fov 44.
- move: **pull** 10 %.
- act: Daniel slides lower, knees up, hands over his mouth (`sit` → hug knees), face c_cry on "had".
- why: alone with it.

### Line 36 — "'Year twelve,' Mr. Hollow said. 'Twelve years. Tonight, or never.'" (≈ 90.79-94.77)

**36a** · at start "Year" (≈ 90.79) · 0.99 s
- comp: interior, low across the counter at Hollow, MC behind him at the top of frame. `fr S: L (0.2, 2.2, -1.6) a 15 e -14 r 3.0`, fov 44.
- move: push 10 %.
- act: Hollow turns the ledger to the `y12` page on "Year" (`talk`, c_neutral); MC 11:49 → **11:50** on "Year".
- sfx: `clunk` (MC in frame), `page`.
- why: the price tonight.

**36b** · at 'Mr.' (≈ 91.77) · 1.98 s
- comp: OTS past Hollow's shoulder at the line in the doorway (Mom at the front). `fr S: P (0.9, 2.2, -2.1) -> L (1.2, 1.5, 2.6)`, fov 42.
- move: push 12 %.
- act: Hollow writes "12" in the margin with a flourish on "Twelve#1" (the second "twelve"); the neighbours' faces tighten (c_worried) on
  "said"; Kaplan grips his cane.
- sfx: `scratch` pen (pen in frame).
- why: everyone hears the number.

**36c** · at 'Tonight' (≈ 93.75) · 1.36 s
- comp: CU Hollow, brim shadow, lamp in his eyes. `fr S: L (0.2, 2.15, -1.6) a 5 e -8 r 1.2`, fov 36.
- move: push 18 %, then a 15 % kick on "never".
- act: Hollow `talk`, lifts his chin; on "never" he snaps the pen down onto the counter.
- sfx: `stamp` (pen in frame) on "never".
- why: the deadline: tonight or never (11:59 will matter).

### Line 37 — "Mom stepped up first. 'One.'" (≈ 95.12-96.71)

**37a** · at start "Mom" (≈ 95.12) · 0.65 s
- comp: low from the counter edge, Mom stepping up out of the line toward the lens, MC top-right. `fr S: L (0.2, 1.5, 0.5) a 25 e -10 r 3.0`, fov 42.
- move: push 10 %.
- act: Mom `walk` 2 steps on "stepped" (slippers), face c_worried → c_neutral (resolute) on "up".
- sfx: `slipper` (in frame).
- why: she goes first, as every year.

**37b** · at 'first' (≈ 95.76) · 1.12 s · **CRASH on 'One'**
- comp: macro on the counter: Mom's wrist comes down into frame, the pen nib above. `fr S: L (0.2, 1.1, -0.3) a 30 e 25 r 0.35`, fov 30.
- move: push 8 %, **CRASH** 30 % on "One" (`crashAt: 'One'`).
- act: wrist down on "first" (`wrist`); `tap` on "One": **9 → 8**; her hair tint +0.06 (top of frame, soft); ledger line 1 ticked.
- sfx: **`stamp` + `watch_flip`** on "One".
- why: the count starts; the cost is visible.

### Line 38 — "Mr. Kaplan. 'Two.'" (≈ 96.89-98.02)

**38a** · at start "Mr." (≈ 96.89) · 1.31 s · **CRASH on 'Two'**
- comp: counter level from the side: Kaplan's brown-leather watch big in the foreground, his face (soft → sharp) above it.
  `fr S: L (0.3, 1.3, -0.3) a -40 e 12 r 1.0`, fov 34.
- move: pan 8° left as he arrives, roll -1.5°, **CRASH** 25 % on "Two".
- act: Kaplan stumps in (cane tap), slaps his wrist down on "Kaplan" (face c_angry); `tap` on "Two": **4 → 3**; he grunts (head kick).
- sfx: `cane` (in frame), `stamp` + `watch_flip` on "Two".
- why: the grump, number two.

### Line 39 — "The baker. The mailman. 'Three. Four.'" (≈ 98.20-100.47)

**39a** · at start "The" (≈ 98.20) · 1.42 s
- comp: low from the counter edge: the baker and the mailman stepping up side by side out of the line, MC top-left (11:52).
  `fr S: L (0.3, 1.6, 0.5) a 20 e -8 r 3.0`, fov 42.
- move: push 10 %, pan 6° left on "mailman", roll -2°.
- act: the baker wipes flour off his hands on his gown (flour puff) on "baker"; the mailman drops his bag on "mailman" (`crouch` half) and steps
  up beside him; both lay their wrists down; faces c_neutral / c_worried.
- sfx: `clunk` on "The" (MC in frame; 11:51 → 11:52), bag `thud` on "mailman".
- why: three and four, queued.

**39b** · at 'Three' (≈ 99.61) · 1.03 s
- comp: macro: the two wrists side by side on the counter, the floury one and the mailman's. `fr S: L (0.2, 1.1, -0.3) a 25 e 28 r 0.45`, fov 30.
- move: pan 10° right from one watch to the other, roll +2°.
- act: `tap` on "Three": baker **12 → 11**; the pen hops; `tap` on "Four": mailman **20 → 19**.
- sfx: `stamp` + `watch_flip` on "Three" and on "Four".
- why: the rhythm locks in: wrist, tap, number.

### Line 40 — "Five. Six. Seven. Eight. Nine. Ten. Eleven." (≈ 100.65-104.12)
Seven fast cuts, one neighbour per number. Every sub-shot shows the WATCH (lower third, sharp) and the FACE (upper frame, soft or sharp),
the tap lands on the number word, the hair greys a notch, and the waiting group at the window wall grows by one in the background.
Alternate sides and moves so the rhythm doesn't feel like one locked camera.

**40a** · at start "Five" (≈ 100.65) · 0.67 s
- comp: counter level from Hollow's left, Mrs. Odell. `fr S: L (0.2, 1.35, -0.3) a 40 e 10 r 0.9`, fov 34.
- move: push 15 %.
- act: `tap` on "Five": **7 → 6**; Odell closes her eyes (c_sad). MC 11:53 → **11:54** on "Five" (MC top-left).
- sfx: `stamp` + `watch_flip`, `clunk` (MC in frame).

**40b** · at 'Six' (≈ 101.31) · 0.40 s
- comp: from the wall side, past a soft clock in the foreground, Mr. Voss. `fr S: L (0.2, 1.4, -0.3) a -50 e 6 r 1.0`, fov 34.
- move: pan 10° right, roll +2°.
- act: `tap` on "Six": **15 → 14**; Voss (no longer smug) nods, c_neutral.
- sfx: `stamp` + `watch_flip`.

**40c** · at 'Seven' (≈ 101.71) · 0.58 s
- comp: tighter, Mrs. Marsh's trembling wrist, Mom's hand on her shoulder at the frame edge. `fr S: L (0.2, 1.3, -0.25) a 20 e 14 r 0.7`, fov 32.
- move: push 25 %.
- act: Marsh hesitates (wrist hovers, trembling) then lays it down; `tap` on "Seven": **2 → 1**; face c_worried → c_sad. MC in frame top
  (no jump).
- sfx: `stamp` + `watch_flip`.
- why: she's down to 1, like Daniel: the cost is real.

**40d** · at 'Eight' (≈ 102.29) · 0.56 s
- comp: **top-down** on the counter: Mr. Lin's wrist and the `y12` page side by side; line 8 gets its tick. `fr S: P (0.15, 2.3, -0.4) -> L (0.15, 1.06, -0.45)`, up [0, 0, 1], fov 36.
- move: push 12 %, roll +2°.
- act: `tap` on "Eight": **30 → 29**; the pen goes straight on to tick line 8.
- sfx: `stamp` + `watch_flip`, `scratch`.

**40e** · at 'Nine' (≈ 102.85) · 0.36 s
- comp: OTS from behind Hollow (his soft shoulder left), Mr. Cole across the counter. `fr S: P (-0.5, 2.0, -1.9) -> L (0.2, 1.2, 0.2)`, fov 38.
- move: push 12 %.
- act: `tap` on "Nine": **11 → 10** (watch sharp at the bottom centre); Cole swallows (headX kick), c_worried. MC → **11:56** on "Nine" (not in frame; reads in 40g).
- sfx: `stamp` + `watch_flip`.

**40f** · at 'Ten' (≈ 103.21) · 0.48 s
- comp: low angle from below the counter edge, Mrs. Bird. `fr S: L (0.2, 1.3, 0.0) a -15 e -12 r 1.1`, fov 36.
- move: pan 10° left, roll -2°.
- act: `tap` on "Ten": **5 → 4**; Bird pats the counter twice after, c_sad.
- sfx: `stamp` + `watch_flip`.

**40g** · at 'Eleven' (≈ 103.69) · 0.82 s
- comp: start close on Mr. Khan's wrist, then PULL OUT to the room: Hollow, Khan at the counter, the ten who paid along the window wall,
  the empty spot in front of the counter, MC (11:57) above. `fr S: L (0.2, 1.4, -0.2) a 15 e 8 r 0.9 → r 5.2`, fov 42.
- move: **pull** 40 %.
- act: `tap` on "Eleven": **18 → 17**; Khan steps aside on the next beat (`sadwalk`) leaving the counter empty; MC 11:56 → **11:57** on "Eleven".
- sfx: `stamp` + `watch_flip` on "Eleven", `clunk` (MC in frame).
- why: eleven paid; one is missing — the room shows the gap.

### Line 41 — "Then nobody." (≈ 104.52-105.19)

**41a** · at start "Then" (≈ 104.52) · 1.17 s
- comp: the empty space in front of the counter, the open doorway behind (night blue, empty sidewalk), Hollow's pen hovering above line 12.
  `fr S: L (0.2, 1.3, 0.8) a 10 e 4 r 4.0`, fov 42.
- move: slow push 8 %.
- act: nobody steps up; the eleven look at each other (`look`, staggered, faces c_worried); Hollow taps the pen on the counter twice (impatient);
  MC 11:57 → **11:58** on "nobody" (in frame top).
- sfx: `tick_wall` (wall in frame) loud, music drops out; `clunk` on "nobody".
- why: the silence where the twelfth should be.

### Line 42 — "Mrs. Ruiz used to be twelve." (≈ 105.69-107.08)

**42a** · at start "Mrs." (≈ 105.69) · 0.90 s
- comp: macro on the `y12` page: line "12. RUIZ" struck through in red. `fr S: L (0.1, 1.08, -0.5) a 0 e 62 r 0.45`, fov 30.
- move: push 15 %.
- act: Hollow's nib taps the struck name on "Ruiz", leaving a dot.
- why: the twelfth was her.

**42b** · at 'be' (≈ 106.58) · 0.84 s
- comp: Mom at the window wall, looking up past the counter. `fr S: L (-3.0, 1.75, 1.4) a 30 e -4 r 2.0`, fov 40.
- move: push 10 %.
- act: Mom `look` up and right (toward RC) on "twelve", face c_sad, hand to her mouth.
- why: her eyeline leads us to the wall.

### Line 43 — "Behind the counter, a clock with her name on it was ticking." (≈ 107.43-109.81)

**43a** · at start "Behind" (≈ 107.43) · 1.02 s
- comp: past Hollow's right shoulder (soft), the wall: the small yellow clock among the others. `fr S: L (1.7, 2.35, -4.36) a 20 e 4 r 3.0`, fov 40.
- move: push 10 % (rack from Hollow to the wall).
- act: Hollow glances back at it on "counter" (head turn), c_neutral; pendulums swing.
- sfx: `tick_wall` (wall in frame).
- why: "behind the counter", literal.

**43b** · at 'clock' (≈ 108.44) · 1.76 s · **CRASH on 'name'**
- comp: the yellow clock with its sunhat-brim top, frontal, then the brass plate under it. `fr S: L (1.7, 2.35, -4.36) a 0 e 0 r 1.0`, crash target
  `L (1.7, 2.08, -4.36) r 0.45`, fov 32.
- move: push 10 %, **CRASH** 45 % onto the plate **"ROSA RUIZ"** on "name" (`crashAt: 'name'`).
- act: its pendulum swings; the pendulum's shadow passes over the plate on each tick; the tick lands on "ticking".
- sfx: `tick_wall` dips, **`tick_one`** (this clock in frame) solo and loud, one tick keyed to "ticking".
- why: we recognise the hat; **payoff** of the hug and the empty house.

### Line 44 — "At 11:59, my watch started blinking." (≈ 110.21-112.86)

**44a** · at start "At" (≈ 110.21) · 1.72 s
- comp: the master clock, frontal, a ring of clocks round it. `fr S: L (0, 3.75, -4.38) a 0 e -6 r 2.4`, fov 38.
- move: push 8 %, **CRASH** 35 % on "11:59".
- act: MC 11:58 → **11:59** on "11:59" and every wall clock's minute hand jumps with it; all pendulums kick.
- sfx: **`clunk` chorus** on "11:59" (clocks in frame).
- why: the time is said and shown; one minute to midnight.

**44b** · at 'watch' (≈ 111.92) · 1.11 s
- comp: outside under the window, Daniel's face lit red from below by his watch, then down onto the watch. `L (-33.0, 1.0, 8.4) a 190 e -6 r 1.2 →
  L (-33.0, 0.85, 8.5) e 20 r 0.35`, fov 32.
- move: push 30 % (face → watch).
- act: Daniel lifts his wrist (face c_shock on "started"); the watch begins **1 / 0 (red) blinking** at 2 Hz on "started"; his fingers try to
  cover it on "blinking".
- sfx: **`watch_beep`** on each red 0 (watch in frame).
- why: his year is ending: the deadline made physical.

### Line 45 — "'I'll pay another,' Mom said. 'One a night,' said Mr. Hollow." (≈ 113.04-115.99)

**45a** · at start "I'll" (≈ 113.04) · 1.64 s
- comp: interior, Mom lunging back to the counter, MC (11:59:18) above. `fr S: L (0.2, 1.6, 0.3) a 30 e -6 r 2.6`, fov 42.
- move: push 12 %.
- act: Mom `lunge` and slams her wrist down again on "pay", face c_cry; her watch **8**.
- sfx: `hit` (palm on counter, in frame).
- why: she tries twice.

**45b** · at 'One' (≈ 114.67) · 1.49 s
- comp: low on Hollow, then pan to the neighbours along the wall behind Mom. `fr S: L (0.2, 2.1, -1.6) a -10 e -16 r 2.0 → L (-3.2, 1.6, 1.8) r 3.4`, fov 42.
- move: push 8 %, then pan 14° left across them, roll -2°.
- act: Hollow raises ONE finger on "One" (`point` up, the gesture from 2a) and pushes Mom's wrist away with it on "night" (c_neutral); on "said"
  Voss and Lin hold out their wrists again; Hollow shakes his head on "Hollow"; they lower them (half-step back, `sadwalk`).
- why: **payoff** of the rule (2a): nobody can pay twice.

### Line 46 — "I stepped inside. 'Then I'll pay it.'" (≈ 116.17-117.98)

**46a** · at start "I" (≈ 116.17) · 1.14 s
- comp: the door from inside, ajar (propped by the line's last man), the bell above it. `fr S: L (2.6, 1.8, 4.2) a 180 e -2 r 3.6`, fov 42.
- move: push 10 %.
- act: Daniel slips in on "stepped" and **catches the bell with his hand** so it can't ring; everyone turns (`look`), faces shock.
- sfx: `gasp` (crowd in frame) on "inside". NO bell (the bell is held).
- why: his active choice; and the bell stays saved for Benji.

**46b** · at 'Then' (≈ 117.30) · 0.85 s · **CRASH**
- comp: Daniel at the counter from Hollow's side, slightly high. `fr S: L (0.2, 1.3, 0.35) a 170 e 14 r 1.8`, fov 40.
- move: **CRASH** 30 % on "pay".
- act: Daniel slaps his blinking wrist on the counter (`wrist`, fast), face c_angry (determined) on "Then"; Mom behind, terror.
- sfx: `hit` on "pay", `watch_beep` (watch in frame).
- why: he offers his only year.

### Line 47 — "Mr. Hollow smiled. 'You only have one.'" (≈ 118.16-120.53)

**47a** · at start "Mr." (≈ 118.16) · 1.27 s · **CRASH on 'smiled'**
- comp: Hollow leaning down over the counter toward Daniel, from Daniel's eye height. `fr S: L (0.2, 1.8, -1.2) a 0 e -6 r 1.6`, fov 38.
- move: push 8 % then **CRASH** 40 % on "smiled".
- act: Hollow bends (torso x 0.35), face c_neutral → **evil (the smile)** on "smiled" — the only time he smiles before 56. MC 11:59:40 visible top.
- sfx: `sting` on "smiled", `tick_wall` swells.
- why: he wants it.

**47b** · at 'You' (≈ 119.42) · 1.60 s
- comp: OTS behind Daniel's soft head: Hollow's long finger tapping Daniel's blinking watch (no stamp). `fr S: P (0.15, 1.5, 0.9) -> L (0.2, 1.1, -0.3)`, fov 36.
- move: push 12 %.
- act: finger taps on "only" and "one" (light), watch blinking 1/0; Mom's face behind, c_cry.
- sfx: `watch_beep` (watch in frame), soft `tap` ×2.
- why: **payoff** of "never sell your last one": paying would make Daniel a clock.

### Line 48 — "Then the bell over the door rang." (≈ 121.03-122.39)

**48a** · at start "Then" (≈ 121.03) · 1.00 s
- comp: CU the brass bell on its spring above the door, still. `fr S: L (2.6, 2.62, 4.3) a 180 e -10 r 1.2`, fov 34.
- move: push 10 %.
- act: the bell hangs still; a shadow moves behind the door glass on "over".
- why: anticipation on the established sound source.

**48b** · at 'rang' (≈ 122.02) · 0.66 s · **CRASH**
- comp: wider on the door and bell. `fr S: L (2.6, 2.0, 4.2) a 175 e -6 r 3.0`, fov 42.
- move: **CRASH** 35 % on "rang".
- act: the door bangs open on "rang", the bell swings wildly (pivot ±0.7 rad decaying), night air blows the ledger page.
- sfx: **`shop_bell`** hard on "rang" (bell in frame), `door_open_0`.
- why: someone came.

### Line 49 — "It was Benji, out of breath, in his pajamas." (≈ 122.69-125.22)

**49a** · at start "It" (≈ 122.69) · 1.99 s
- comp: the doorway, Benji silhouetted against the street lamp, everyone's backs in the foreground; push in to his face.
  `fr S: L (2.6, 1.3, 4.3) a 180 e -4 r 4.2 → L (2.6, 1.55, 4.1) r 1.2`, fov 40.
- move: push 30 % (linear).
- act: Benji `idle` bent with hands on knees, panting (chest bob), face c_worried; gasps on "breath" (head bob), looks up at Daniel (lookAt dan),
  a weak c_grin; the bell still swinging above him.
- sfx: `shop_bell` tail (in frame), `pant` (Benji in frame).
- why: the friend arrives.

**49b** · at 'pajamas' (≈ 124.67) · 0.72 s
- comp: full figure, tilt up from his untied sneakers to the rocket-print pajamas. `fr S: L (2.6, 0.9, 4.0) a 182 e 4 r 2.6`, fov 42.
- move: pan (tilt) 15° up, roll +2°.
- act: Benji straightens, a sock half off; comic beat; behind him the empty night street.
- why: he ran straight from bed: he knew what tonight was.

### Line 50 — "'You said you'd never sell one,' I said. 'Not for anything.'" (≈ 125.40-128.45)

**50a** · at start "You" (≈ 125.40) · 2.22 s
- comp: two-shot, Daniel stepping toward Benji, side-on, then tighter on Daniel. `fr S: L (1.6, 1.4, 2.8) a 90 e -2 r 3.2 → L (1.9, 1.5, 2.8) a 115 r 1.6`, fov 40.
- move: push 18 % (linear), roll +1°.
- act: Daniel `walk` 2 steps, face c_worried → c_cry on "never"; grabs Benji's wrist on "said#1" (the second "said"); Benji stands still, looking down at him.
- why: Daniel holds him to the promise.

**50b** · at 'Not' (≈ 127.61) · 1.01 s
- comp: macro on Benji's watch **61** under Daniel's fingers. `fr S: L (2.2, 1.15, 2.9) a 110 e 20 r 0.35`, fov 30.
- move: push 20 %.
- act: Daniel's grip tightens on "anything".
- why: the promise (14b), echoed shot for shot.

### Line 51 — "'This isn't anything,' he said." (≈ 128.63-130.23)

**51a** · at start "This" (≈ 128.63) · 1.18 s
- comp: CU Benji, slightly low. `fr S: L (2.3, 1.55, 3.0) a 250 e -6 r 1.2`, fov 36.
- move: push 12 %.
- act: Benji gently takes Daniel's hand off his wrist on "isn't", small smile on "anything" (c_happy, soft).
- why: the line that turns the promise.

**51b** · at 'he' (≈ 129.80) · 0.77 s
- comp: Benji walking past Daniel to the counter, the neighbours parting. `fr S: L (1.0, 1.4, 1.2) a 60 e 4 r 3.4`, fov 42.
- move: pan 10° left with him, roll -2°.
- act: Benji `walk` → `wrist` at the counter on "said"; Daniel turns after him (face shock).
- why: his choice.

### Line 52 — "'Twelve,' said Mr. Hollow." (≈ 130.58-132.01)

**52a** · at start "Twelve" (≈ 130.58) · 0.82 s · **CRASH**
- comp: macro on Benji's orange-strap watch on the counter, the pen nib. `fr S: L (0.2, 1.1, -0.3) a 30 e 25 r 0.35`, fov 30.
- move: **CRASH** 40 % on "Twelve".
- act: `tap` on "Twelve": **61 → 60**.
- sfx: **`stamp` + `watch_flip`** on "Twelve".
- why: the twelfth year, paid.

**52b** · at 'Mr.' (≈ 131.39) · 1.11 s
- comp: top-down-ish on the ledger and Hollow's hands, MC 11:59:57 in a reflection on the brass rail. `fr S: L (0.1, 1.08, -0.5) a 10 e 60 r 0.9`, fov 36.
- move: push 10 %.
- act: Hollow writes **BENJI** over the struck RUIZ on "said", then shuts the book on "Hollow" (thump), face (soft top) back to c_neutral — disappointed.
- sfx: `scratch`, `book_shut` (book in frame).
- why: paid in full, before midnight.

### Line 53 — "At midnight, my watch said one again." (≈ 132.51-134.62)

**53a** · at start "At" (≈ 132.51) · 0.94 s · **CRASH on 'midnight'**
- comp: the wall of clocks, wide from the counter. `fr S: L (0, 2.6, -4.4) a 0 e 2 r 5.5`, fov 46.
- move: push 6 %, **CRASH** 30 % on "midnight".
- act: MC **12:00** on "midnight"; every clock strikes; six cuckoo doors pop open and the cuckoos bob; pendulums kick; Ruiz's clock too.
- sfx: **`chime12`** chorus on "midnight" (wall in frame).
- why: midnight, on the clocks.

**53b** · at 'watch' (≈ 133.44) · 0.74 s
- comp: macro on Daniel's watch. `fr S: L (0.6, 1.15, 0.2) a 30 e 20 r 0.32`, fov 30.
- move: push 20 %.
- act: the blink stops; **1** steady (white) on "one".
- sfx: `watch_flip` on "one" (watch in frame), last `watch_beep` before it.
- why: he has his year.

**53c** · at 'again' (≈ 134.18) · 1.03 s
- comp: Daniel hugging Benji, Mom joining, neighbours exhaling around them. `fr S: L (0.8, 1.4, 1.0) a 30 e 4 r 2.2 → r 4.6`, fov 42.
- move: **pull** 15 %.
- act: `hug` Daniel/Benji, Mom wraps both (face c_cry → c_happy), neighbours `relief`; behind, Hollow flips his door card to CLOSED.
- sfx: `cloth_0`, a group `relief` breath.
- why: saved — by twelve people.

### Line 54 — "In this town, you can sell one year of your life for anything." (≈ 135.22-138.13)

**54a** · at start "In" (≈ 135.22) · 1.18 s
- comp: night, the square, low from the cobbles: they come out of the shop together under the lamps, the shop window behind. `L (-27, 1.2, 8.0) a 150 e -4 r 7`, fov 46.
- move: push 8 %.
- act: the group `walk` east (Mom's arm round Daniel, Benji on his other side, Kaplan with his cane, Marsh held by Bird), faces tired c_happy.
- sfx: `amb_night`, `step` group.
- why: the opening line comes back over the town walking home.

**54b** · at 'sell' (≈ 136.39) · 0.84 s
- comp: **top-down** tracking the group across the cobbles. `P (-22, 12, 6.6) -> L (-22, 0, 6.6)`, up [-1, 0, 0], fov 46.
- move: pan 12° with them, roll +2°.
- act: walking; behind them the shop lantern goes OFF on "sell" (pool of light disappears).
- sfx: `click` (lantern in frame).
- why: the shop closes on them.

**54c** · at 'life' (≈ 137.23) · 1.07 s
- comp: chest-up two-shot of Daniel and Benji walking, slightly low. `L trk dan [0.5, 1.5, 0] a 200 e -6 r 2.4`, fov 42.
- move: push 12 %.
- act: Benji's arm round Daniel's shoulder; Daniel looks at him on "anything" (face c_happy), Benji grins (c_grin).
- why: "anything" now means him.

### Line 55 — "Twelve people sold one for me." (≈ 138.31-139.65)

**55a** · at start "Twelve" (≈ 138.31) · 1.69 s
- comp: the street under the lamps, a lateral track past their wrists as they walk home: Mom 8, Kaplan 3, baker 11, mailman 19, Odell 6,
  Voss 14, Marsh 1, Lin 29, Cole 10, Bird 4, Khan 17, **Benji 60**. `L trk ben [0, 1.0, 0] a 180 e 2 r 1.6`, fov 34.
- move: pan 30° along the line, roll +3°, ends on Benji's 60 (with Daniel's hand in his) on "me".
- act: arms swinging, watches lit one after another; faces tired c_happy at the top of frame.
- why: twelve people (Mom, ten neighbours, Benji), every number one lower: what it cost, counted on screen.

### Line 56 — "Next year, it costs thirteen." (≈ 140.00-141.89)

**56a** · at start "Next" (≈ 140.00) · 1.38 s
- comp: the empty shop, Hollow alone at the counter, MC 12:05, lamp low. `fr S: L (0.2, 1.6, -1.0) a 20 e 6 r 3.0`, fov 42.
- move: push 12 %.
- act: Hollow opens the ledger to a new page (`y13`) on "year", writes "YEAR 13 — 13 YEARS" (`hold` pen), face c_neutral → evil (smile) on "costs".
- sfx: `tick_wall` (wall in frame), `page`.
- why: the cycle continues.

**56b** · at 'thirteen' (≈ 141.37) · 1.54 s · **CRASH**
- comp: the page: "13" and thirteen empty numbered lines. `fr S: L (0, 1.08, -0.5) a 0 e 62 r 0.5`, fov 30.
- move: **CRASH** 50 % on "thirteen".
- act: the pen dots the 13; hold to the end of the video; one last `tick_one` on the final frame (MC reflected in the nib: in frame).
- sfx: `sting` + `boom` low on "thirteen".
- why: last line: the callback with a new, worse meaning.

---

## 7. Sound cues (new ids for `src/audio.py`; existing ids: bell bells handbell_hit sting boom hit zoom whoosh swish whisper cheer gasp rumble drone creak gate door_open door_close chime tick shuffle murmur step + `sfx/` files)

| id | what | source on screen |
|---|---|---|
| `tick_wall` | dense layered ticking (56 clocks, slightly detuned, unison beat at 1 Hz) + pendulum swish; gated by the wall's frustum check (full / -12 dB lowpassed "through glass" when only the bay window is in frame / off) | the wall, or the shop window from outside |
| `tick_one` | one clear clock tick | the single clock in frame (E. MOSS 4c, WALTER HART 15b, ROSA RUIZ 43b, MC 56b) |
| `clunk` | minute hand jump: click + low thunk; chorus version in 44a (12 clunks spread 30 ms) | MC / the wall |
| `chime` / `chime12` | one hour stroke (1b, 1c) / the midnight chorus of all clocks + cuckoos (53a), 3.5 s tail | MC / the wall |
| `shop_bell` | brass shop bell on a spring: 3-5 bright strikes decaying (`bell(f=1320, d=1.1)` + a jingle) | the bell over the door (25b, 48b, 49a tail) |
| `stamp` | the pen tip on watch glass: a hard tick + a soft wooden knock of the counter | Hollow's pen + the watch |
| `watch_flip` | LCD digit change: two tiny clicks + a 4 kHz chirp 40 ms | the watch whose number changes |
| `watch_beep` | Daniel's blink beep, 2.4 kHz, 70 ms, on every red 0 | Daniel's watch |
| `page` / `book_shut` / `scratch` | paper flip / leather thump / nib scratch | the ledger, the pen |
| `wind` / `tarp` / `deflate` | gust / cloth flaps / squeaky air hiss | the car cover / the flamingo |
| `party` / `party_horn` / `pop` / `flash` / `shutter` / `squirt` | party bed / horn / confetti popper / camera flash whine + click / water pistol | crowd, horn, popper, `ho_camera`, pistol |
| `slipper` / `cane` / `car_key` / `pant` / `bike` / `click` / `dust` | fluffy shuffles / cane tap / key jingle / panting / freewheel + clatter / switch / dirt puff | slippers, cane, key, Benji, the bike, lantern/alarm digit, the pit |

Ambience: `amb_night` on all exterior night lines; `amb_suburb` on day lines (6-17, 20); `room_night` 21-22b; the shop interior has no ambience
of its own besides `tick_wall`. Music (user track) ducked as FORMAT.md; **drop the music to -8 dB from line 41 to 44** so the ticking and the
blink carry, back up at 53 with the chimes, out on the last word.

---

## 8. Planted clues (each must be SEEN on screen)

| Clue | First, innocent | Again | Payoff |
|---|---|---|---|
| One year a night per person | 2a (Voss refused), 2b, 8a (three taps = three nights) | 36b | 45b (Mom refused, the same finger) |
| Never sell your last one | 3a (watch 1), 4a-c (Moss → clock) | 40c (Marsh down to 1) | 47b (Daniel only has one) |
| Kaplan's sports car | 8b key, 9a **empty driveway** under the blown tarp | 17 (he comes anyway) | 32a cover flat on nothing |
| Ruiz's pool | 10b board, 11a **dirt pit** | — | 32b pit at night |
| Daniel's watch says 1 / "number one" | 12a, 12b (photos), 13a-b (Mom's 9 next to it) | 22a (wrist), 34a | 34a-35a re-read, 44 blink, 53b |
| Benji never sells, grandpa on the wall | 14a-b (61), 15a-b (WALTER HART clock) | 49b (pajamas) | 50b-52a (61 → 60) |
| The whole street throws a party, even Kaplan | 16a-b, 17a-b | 18a-c | 31 (every name), 37-40 (every face at the counter) |
| Everyone looks older each birthday | 18a/b/c match-cut montage (hair, cane, Mom's streak, watches lower) | 24 (they walk slower) | 37-40 (each tap greys a notch) |
| Ruiz's long hug, her watch 1 | 19b (watch 1, tear) | 20a-b (empty house, sunhat) | 42a (struck RUIZ), 43a-b (her clock ticking) |
| The ledger with his name, prices up by one | 27b, 28, 29 | 30, 31 | 36 (twelve), 56 (thirteen) |
| Mr. Hollow's smile | 3b / 36c (never smiles) | — | 47a (smiles), 56a (smiles at 13) |

---

## 9. Set dressing / new props checklist

- **Shop exterior** `ho_shop` (facade, bay window with clock card + 6 pendulum quads, door with blind + OPEN/CLOSED card, swinging clock sign,
  wall lantern), queue spots Q_0..Q_10.
- **Shop interior** (SH): counter, **`ho_ledger`** (cover DANIEL, spreads §3.3), fountain pen + stand, banker's lamp, the bell **`ho_shopbell`**
  on its spring, **wall of clocks** (9 clock designs instanced, 56 name plates, 14 pendulums, 6 cuckoos), **MC** with seconds hand, two
  grandfather clocks, **RC** yellow sunhat clock "ROSA RUIZ", **GC** "WALTER HART", **EH** hook + the "E. MOSS" tweed clock, outside strip.
- **Watches** `ho_watch` on every avatar (§1.8).
- **Kaplan**: house_c restored at x 21, driveway, **`ho_carcover`** (rig), rocking chair, red-fob key, **`ho_cane`**.
- **Ruiz**: dirt pit with coping, ladder, diving board (pivot), **`ho_flamingo`**, lounger, lemonade, clothesline + swimsuit, **`ho_sunhat`**.
- **Party**: banner + number cards 9/10/11, sawhorses, picnic tables, lantern string, balloons, cake + candles 9/10/11, **`ho_camera`** tripod,
  party hats, horns, confetti popper, water pistol, wrapped presents.
- **Bedroom**: calendar (DANIEL 12!), "12" balloon, three photos (watch 1), alarm clock (existing).
- **People**: Mom's robe + **`ho_slipper`**, baker hat, **`ho_mailbag`** + cap, Hollow's **`ho_tophat`**, Benji's rocket pajamas (canvas tint on
  torso/legs) + untied sneakers, Ruiz's swim cap.
- Ruiz's bare front room (20b): a small room or a backdrop card.

---

## 10. Implementation notes for the scene author

1. Write `SUB` lists exactly in this order with `at: '<word>'`; repeated words with `'word#n'` (cuts: 24c 'Then#1', 28b 'Year#1', 32b 'There#1'; in-shot actions: 36b "Twelve#1", 50a "said#1"). `'11:30'` / `'11:59'`
   match the tokens "11:30" / "11:59" (key "1130" / "1159"). Lines 5, 9, 11, 33, 38, 41 and 55 are single sub-shots with several word-keyed actions inside.
2. Every event inside a shot (taps, digit changes, hair steps, bell, door, tarp, page flips, clunks, blink start/stop, face changes) is scheduled
   with `W(i, word)` / `lineWordTime(i, word)`, never with absolute times. `watchAt(who, i, lt)` returns the number from §3.1 (the change at the
   tap word); `ageAt(who, i, lt)` from §3.2; `wallTime(i, lt)` from §4 (minute jumps on the listed words).
3. Count montage (37-40): one function `pay(who, word)` = walk-up (if the shot shows it), `wrist`, `tap` on `word`, digit change, hair +0.06,
   ledger tick for line n, then the payer is moved to the window-wall group for every later shot (the group grows 1 → 11).
4. Sound gating: extend the existing frustum checks to the wall group, the bay window, the shop bell, every watch that changes, Daniel's
   watch (blink), MC, the tarp, the diving board, the party camera. The cue scheduler drops (or moves to the nearest word in a shot that shows
   the source) any cue whose source is off screen — log every moved cue.
5. Frame time (< 1.3 s at 1080x1920): the shop interior is a small set far from the town (the town is hidden while `fr S`); clocks are
   instanced (faces share one atlas texture, plates on one canvas atlas), pendulums are 14 meshes; one shadow-casting light inside (the banker's
   lamp is `prac`, no shadow). Exterior night shots keep the "Closest" lamp system; the shop lantern is one more `LAMP_FX` entry.
6. Preview: stills at 270x480 via `src/preview.js` for the first frame of every sub-shot, plus a still at each tap word in 37-40 and 52a (the
   watch must show the NEW number 0.1 s after the word) and at 25b / 48b (bell in frame when it rings), 44a (11:59), 53a (12:00).
