# "In This Town, Never Be The Closest" — director's shot list (video #2)

Hand-authored for `build/timing.json` (provisional voice, 47 lines, 133.3 s of speech, total 134.3 s). Same engine, same
grammar and same entry format as the lake list (`/home/user/j/shorts/lake/docs/shotlist.md`); read `docs/FORMAT.md` first.

> **TIMING RULE (the user records LAST).** Every cut, crash, bell strike, hand move and face change below is keyed to a
> **WORD of its line** (`at: 'word'` in `SUB`, `lineWordTime(i, word, after)` for actions), never to absolute seconds.
> The times in brackets (`≈ 12.45`) are the provisional voice, for reading only. A repeated word (line 34 "Five", line 36
> "It"/"swung") resolves to the occurrence after the previous cut, as `buildSubs()` already does. If a word disappears in the
> user's read, use the nearest word or the same fraction of the line.

> **SOUND RULE (the user).** Anything that makes a sound is ON SCREEN when it sounds: the pole clock's bell (every strike,
> all twelve at midnight), the clock's iron hand (creak / ratchet / clamp), the minute-hand clunk, Biscuit's bark, the
> bedroom alarm clock, the bike crash, the pie. Where a cue would fall on a shot without its source, move the cue to a word
> inside a shot that shows it, or move the cut. The bell plan in §3 already does this for midnight.

> **CAST (fixed).** Narrator and hero: **Daniel** = `av2_daniel` (glasses, blue hoodie) in every video. **Benji** = `av2_friend`.
> **The mayor** = `av2_mayor`. **Biscuit** = `dog.glb` (scale 0.85). Mom = `av2_mom` (2 cameos). **Mr. Pell** = `av_crowd_15`
> (grey hair, white beard, the tallest old man). **The baker** = `av_crowd_10` (big beard) + a white baker's hat (new prop).
> **Peters twins** = `av_crowd_38` loaded twice (red cap, identical; clone the GLB with SkeletonUtils). Townsfolk = the
> remaining crowd (`CROWD` order), `av2_sophie`/`av2_dad` are NOT used (they belong to the lake story).

---

## 0. How to read an entry

- **NNx · at 'word' (≈ t) · d s**: sub-shot NNx starts one frame before that word (first sub-shot of a line = the line start).
  `d` = provisional duration.
- **comp**: location, then the camera. Either `P -> L` (position -> look target, scene units) or the orbit form of `SUB` specs:
  `L (x,y,z) a/e/r` where a = azimuth in degrees (**a 0 = camera on the +Z side looking -Z; a 180 = camera on the -Z side
  looking +Z toward the houses / town hall; a 90 = camera on the +X side looking west toward the square; a -90 = on the -X
  side looking east toward the town limit**), e = elevation, r = distance. fov in degrees.
- **move**: push % (linear image-scale change over the sub-shot), pan ° with roll °, pull %, **CRASH** (30-75 % in 0.15-0.3 s on
  the cut word, then hold or creep). No handheld shake except the bell/hand impacts noted (≤ 0.03, 1-2 frames).
- **act**: who is in frame, R6 clip from `anims/r6.json` (idle look walk jump fall sit wave point cheer laugh dance climb hold dance2
  dance3 slash lunge confused relief whoa clap biglaugh hello skip takel run sneak crouch sadwalk chair sleep eat drink) or a pose
  rig (§5: `piggy`, `drag`, `heel`), the face (neutral talk worried shock sad cry smug sus grin happy angry evil terror blank sleep;
  `c_*` variants where the cast meta maps them), and on which word it changes.
- **props / light**: what is dressed for this shot and what lights the faces.
- **sfx**: sound cues (existing `src/audio.py` ids: bell bells handbell_hit sting boom hit zoom whoosh swish whisper cheer gasp
  rumble drone creak gate door_open door_close chime tick shuffle murmur step; files in `sfx/`) plus the NEW ids of §7
  (`pole_bell`, `clunk`, `iron`, `clamp`, `bark`, `pant`, `alarm`, `bike`, `splat`, `leash`). Each cue is keyed to a word.
- **why**: what the shot has to make readable (story beat or planted clue).

---

## 1. World layout for "Closest" (real coordinates from `web/scene.js` + the new set)

Existing (unchanged unless said): road z 2..6 along X (asphalt, 160 long, centred x 0), sidewalks z 1.3 / 6.7, fence line z 7.62,
house fronts z 9.35 (porches to 7.8), front row z 13 at x -44, -31, -5, **8 (Daniel, `house_a`, door (8, 0.45, 9.1), gate (8, 0, 7.62))**,
21, 34, 47; back row z 30 at x -24, -10, 4, 18, 32. Town hall `townhall` at (-17, 0, 15) scale 1.6, front steps z ≈ 9.9, door z ≈ 11.6.
Interiors BED (300,0,0), OFF (380,0,0); `BL()` = bedroom-local. Night look `night`, day look `day` (golden hour), `fog` for one morning.

### 1.1 The lake is OUT of this story
- **Recommended (frame time too):** `water.visible = false`, hide the shore ring, dock, bridge, rowboat, reeds, warning sign, bell post,
  lifebuoy, shoes, memorial, MISSING posters, festival group; cover the lake hole with a grass disc (r 18.5, y 0.004, same grass
  material) and plant a **tree screen** along the south side of the road: `st_hedge` x -32..30 at z -2.2 (every 2.8, small turns),
  `nt_oak`/`nt_oak2`/`nt_pine_tall` at z -4..-7 every ~6 (irregular). Turning the reflector off also saves its render pass.
- Cameras still prefer a 90..270 (looking north/east/west); any a ≈ 0 shot is framed high enough that only the tree screen and sky show.

### 1.2 Town square and the clock pole (NEW)
- **Square**: cobbled plaza x -29..-5, z -4..9.6 (one plane 24 x 13.6, `cobble_col.jpg` at 2.5 m tiles, colour 0xd8cfc0) laid over the
  road; the asphalt is cut at x -29 and x -5 (two kerb-less seams, a thin granite edging strip 0.25 wide). Replaces the old 13 x 3.2 patch.
- **Clock pole C = (-17, 0, 2.8)**, the centre of the square, 7 units in front of the town-hall steps. Head centre HEAD = (-17, 6.0, 2.8),
  bell BELL = (-17, 7.35, 2.8). Details in §2.
- Lamps: remove `st_lamp_classic` (-16.4, 1.1), (-9.5, 1.0), (-22, 6.9) and `st_sign` (-11.2, 1.5); add four at the corners
  (-28.2, -3.2, ry 0.4), (-5.8, -3.2, -0.4), (-28.2, 8.8, 2.7), (-5.8, 8.8, -2.7). Keep notice board (-11.7, 8.3) but replace its
  posters with "CLOSEST LIST" / "SNEAKERS ON AT 11" / "LEASH NOT INCLUDED"-style town notices (see §6); keep benches, postbox, planters, pigeons.
- **Town-hall clock**: there must be ONE clock in town. Hide `ClockFace`, `ClockHand`, `ClockTick`, `ClockHub` on the town hall and put a
  round stained-glass window there (disc r = CR, material named `Window` so it glows at night).
- **$1 houses near the square**: x -31 and x -5 (and back row x -24, -10): curtains gone, windows dark (exclude from `setWindows`),
  boards across the doors (3 planks), a "FOR SALE $1" sign on a stake in each lawn (new `sign_sale` prop, §6), weeds (`nt_grass_tuft`).
- **Peters twins' spot**: 20 steps west of the pole, (-25.2, 0, 2.8) (see the step unit below).

### 1.3 Daniel's house and Biscuit's circle (changed)
- Remove the neighbour house at x 21 (and its hedge (17.9, 8.2), bush (18.4, 9.0) and gate (21, 7.62)): it becomes **Daniel's side lawn**.
  Continue the picket fence along z 7.62 from x 14 to x 27 (no gate).
- **Side porch**: a low wooden deck on the east wall of Daniel's house, x 13.5..14.9, z 10.0..13.4, top 0.45, two steps down to the east,
  railing on the north side, a warm porch bulb at (14.6, 2.6, 10.1) (`porchLight`, warm 0xffc070 at night).
- **The porch post** BP = (19.0, 0, 12.0): a white turned post 1.5 high with a brass ring at y 0.5 (where the leash clips), standing at the
  foot of the side-porch steps line. Biscuit is tied there all day.
- **Biscuit's circle**: a worn dirt ring decal, centre BP, radius **4.1** (= the leash), width 0.45, brown 0x7a5a3a with soft edges, grass
  inside and outside untouched. It must read as a perfect circle from above (planted clue). Ring spans x 14.9..23.1, z 7.9..16.1: it grazes the
  side-porch edge (that is "on the porch") and stops just short of the fence.
- Biscuit's bowl (14.2, 0.45, 12.6 on the deck), a chewed ball, Benji's bike leaning on the fence (from line 12 on, until he crashes it).

### 1.4 The street east and the town limit (NEW)
- Extend the road and sidewalks east to x 170 (second road plane x 80..170). Past house x 47 the street becomes a country road: no kerbs
  after x 60, grass verges, a few leaning fence posts, `st_lamp_classic` every ~18 (x 62, 81, 99, 117, 136) on the north verge only.
- Pines (`nt_pine_tall`, `m_pine`) both sides from x 95 to x 175 (z -12..-3 and z 9..24), density rising toward the limit so the road
  enters a dark forest gap.
- **The town limit at x 150**: a painted white band 0.3 wide across the road, continued over the verges as a white chalk line from z -10 to
  z 20; a sign on two posts at (151.2, 0, 0.6), facing -X (readable from town): **"TOWN LIMIT"**, smaller "DO NOT CROSS AFTER 11:30".
  Two `fs_torch` at (149.0, 0, -0.6) and (149.0, 0, 7.2) (warm key for the crowd at night).
- The whole town waits INSIDE the line at x 146.5..149.6 (toes at the line), facing -X (they watch for the hand). Kids in pyjamas and sneakers.

### 1.5 The step unit (so the clues add up on screen)
- One **step = one heel-to-toe foot length of an R6 avatar = 1 stud = 0.41 scene units.** The mayor measures heel-to-toe (line 7).
- Biscuit's leash: **10 steps = 4.1**. Tied by its middle: **5 steps = 2.05 each side**.
- Distances from C that the script names or implies: Daniel's gate (8, 0, 6.0) = 25.2 → 61 steps; Peters twins 20 steps (8.2);
  **Mr. Pell 212 steps → (69.9, 0, 4.0)** on the country road; **the baker 380 steps → (138.8, 0, 4.2)**, 11 short of the line; the town at the
  limit ≈ 405-410 steps. The mayor's book uses these numbers.
- **The leash** (new prop `leash`): red webbing 0.05 wide, 4.1 long, a brass clip at one end, a hand loop at the other, and **ten white bands**,
  one per step, so "ten steps" and "five steps for him / five for me" can be COUNTED on screen. A knot marker (the middle, band 5|6)
  is a slightly wider brass ring.

### 1.6 Bedroom and the mayor's book
- Bedroom BED: hide the lake mirror(s) and the dad photo; Daniel's bed on the left wall, a nightstand with a **digital alarm clock**
  (new `alarm_clock`, red LED canvas, shows 11:29 → 11:30, §3), a framed photo of the two friends at six (piggyback; canvas photo on `frame`),
  a Benji drawing pinned on the corkboard, the window with the clock pole glowing far away (painted backdrop card in the window).
- **The mayor's book** (new prop `ledger`): red leather, gilt "STEPS" on the cover, 0.5 x 0.36 closed, opens to two pages (canvas
  1024 x 720 per spread). Spreads (handwritten font, ink 0x1a2a4a, numbers bold):
  - **MORNING LIST**: rows "MRS. ODELL 406 · T. KAPLAN 409 · ... · **BENJI 408 · DANIEL 408**" (everyone ends the night at the limit,
    405-411 steps). The two names always sit on adjacent rows with IDENTICAL numbers, in every column (Mon..Sun).
    This is the main planted clue (lines 7, 16, 41).
  - **MON**: "MON — MR. PELL — 212" with "TAKEN" stamped in red, the rest of the column normal.
  - **TUE**: "TUE — BAKER (A. ROSS) — 380" + "went back for pie" in small writing, "TAKEN".
  - **WED**: "WED — PETERS TWINS — 20 | 20 — **MIRACLE?**" — MIRACLE written large and circled twice, a small sketch: a pole dot,
    a dashed circle through two stick figures back to back. No one taken.

---

## 2. The clock pole and its hand (new model + rig)

- **Model `clockpole` (Blender kit, `src/models/kit_street.py` style)**: square stone plinth 0.9 x 0.9 x 0.6; fluted cast-iron column
  (dark green-black 0x1f2a24, gilt bands) to y 5.2; a **four-dial head** (dials r 0.72 facing ±X ±Z, centre y 6.0, cream faces with black
  Roman numerals, gilt bezels); a small open crown on top with **its own bell** (`PoleBell`, r 0.32, pivot `PoleBellPivot` at y 7.6, clapper
  `PoleClapperPivot`), finial at y 8.1. Each dial: `HourHand_N/E/S/W`, `MinuteHand_N/E/S/W` (pivots at the dial centre). Dial glass uses a
  glow material named `Glow` (warm 0xfff0c8) so dials light up at night (they must read from far away; set `fog: false` on the dial glow so
  the dial is a tiny lit point even from the town limit, 167 units away).
- **Hands follow the clock plan** (§3) on all four dials, driven by one `clockTime(t)` function per shot (minutes after 11:00 etc.).
  Minute hand moves in **1-minute jumps** with a 0.12 s overshoot (`clunk` sound) only in shots where a dial is in frame.
- **The hand (the thing that grabs)**: the **minute hand of the dial facing the victim** lifts off the face at the hub, turns outward and
  becomes the first link of an iron arm: a chain of 28 square iron rods (0.14 thick, gilt rivet at each joint) along a CatmullRom curve
  from the hub, up in a high arc, and down onto the target. It ends in a **three-finger iron claw** with an arrow-shaped back (the hand's tip),
  blocky Roblox style, 0.9 long, fingers open 0..1. Params per shot: `ext` (0..1 along the curve), `open` (0..1), `sway` (lateral swing, rad),
  `lift` (carry height). The curve is recomputed from HEAD to the target, so the same rig reaches 2 m (the climax) or 155 m (the baker).
  Long reaches pass above the roofs (curve apex y ≈ 18 + 0.08 × distance).
- **Taking someone (non-gory)**: the claw closes around the torso (fingers wrap, no squeeze), the person goes limp-still (`idle` frozen,
  face shock -> blank), and is lifted straight up into the dark with the arm retracting; they dwindle into the black sky above the
  lamps and are gone. Nothing drops but what the script names (the baker's pie; one sneaker in line 2). No blood, no struggle beyond a kick.
- **At the climax the claw never touches anyone**: it hovers at y 1.3, exactly at the midpoint, swings ±0.6 rad toward each kid (stopping
  ~0.35 from the face), quivers, and goes back up empty.

---

## 3. Clock time plan (what the dials show; every named time is ON a dial on screen)

| Line(s) | Scene | Dial shows | Where it is read on screen |
|---|---|---|---|
| 0 | any midnight (cold open) | 11:59 → **12:00** on "midnight" (both hands up), bell strike 1 | 0b low angle on the head + bell |
| 1-2 | same night | 12:00; on "Its" the minute hand of the east dial lifts away (hour hand alone at XII), back at 12:01 by 2b | 1a CU dial |
| 3 | another night | 11:58 (dial far away, tiny, not read) | — |
| 4 | the nightly race | 11:29 → **11:30** clunk on "11:30" | 4a CU dial |
| 5 | day | 2:15 | 5c in the background |
| 6 | Daniel's bedroom, night | alarm clock 11:29 → **11:30** on "sneakers" (alarm beeps, clock in frame) | 6a/6b |
| 7 | morning | **7:00** | 7a, the pole head lit by low sun |
| 13-15 | at the limit, a normal night | 11:52-11:55 (tiny lit dial at the end of the road) | 13b background |
| 17 | Monday | 11:59 → 12:00 on "Monday" | 17a far dial, long lens |
| 18 | Tuesday | 12:00 | 18a background dial |
| 19-20 | Wednesday morning | 6:40 | 19c top-down (dial seen from above, legible) |
| 21 | Benji reads for an hour | **4:00 → 5:00** in one shot (time-lapse, hands sweep) | 21b, dial behind him |
| 22 | Thursday afternoon | 4:10 | 22a background |
| 23-24 | Thursday night at the porch | 11:31-11:33 (far, not read) | 23b far background |
| 25 | | **11:40** (clunk on "11:40") | 25a long-lens insert from Daniel's gate |
| 26 | | **11:50** (clunk on "11:50") | 26a insert |
| 27 | | 11:51 | 27b far dial behind the empty street |
| 28-30 | | 11:52 → 11:55 | 30b/30c dial grows as they approach |
| 31 | | **11:56** (clunk on "11:56") | 31a CU, 31c top of frame |
| 32-34 | | 11:57, 11:58, **11:59** on the second "Five" | 34b top of frame |
| 35-39 | MIDNIGHT | **12:00** on "midnight"; the minute hand leaves the dial facing the kids (south dial); back on the dial at "up" | every shot (bell plan below) |
| 40-43 | after / memory | 12:01 (40), memory shots any night 11:5x | 40a background |
| 44-45 | "Now" (a later night) | **12:00**, one strike on "clock" (bell in frame), the hands stay on the dial | 44b, 45b |
| 46 | | 12:01 | 46b far top |

### 3.1 Midnight bell plan (twelve strikes, every one on screen)
Even spacing ≈ 0.74 s, each keyed to a word. `pole_bell` event on that word; the bell swing (PoleBellPivot rot 0.5·sin, clapper lags 0.08 s)
and a 1-frame 0.02 shake on the strike. **Every sub-shot from 35a to 39a frames the pole bell** (top of frame, foreground, or reflected in
Daniel's glasses is NOT enough: the bell itself).

| Strike | Line | Word | ≈ t | Sub-shot |
|---|---|---|---|---|
| 1 | 35 | "midnight" | 104.18 | 35a |
| 2 | 35 | "hand" | 104.98 | 35b |
| 3 | 35 | "between" | 105.57 | 35b (late) — moved to the cut of 35c if the user's read puts "between" after the cut |
| 4 | 36 | "It" (1st) | 106.54 | 36a |
| 5 | 36 | "Benji" | 107.09 | 36b |
| 6 | 36 | "It" (2nd) | 107.84 | 36c |
| 7 | 36 | "me" | 108.43 | 36d |
| 8 | 37 | "takes" | 109.33 | 37a |
| 9 | 37 | "closest" | 110.01 | 37b |
| 10 | 38 | "And" | 110.93 | 38a |
| 11 | 38 | "one" | 111.51 | 38a |
| 12 | 39 | "twelfth" | 112.33 | 39a (the big one: longest tail) |

The cold-open strike (line 0 "midnight") and the epilogue strike (line 44 "clock") follow the same rule.

---

## 4. Global direction

1. **Cutting**: 117 sub-shots over 134 s (mean 1.15 s, median ≈ 1.1 s; the provisional voice runs ~3.9 words/s, a bit faster than the
   lake read). Longest holds (1.6-2.0 s) only on reveals: the photo (12a), the baker turning back (18a), the miracle page (20b), "You
   promised" (24a), "I tied" (31a), the final two-shot (46b). Inserts (dial, book, leash bands, sneakers, sign) 0.5-1.0 s.
   The climax (35-39) cuts on every bell strike (0.46-1.3 s).
2. **Camera**: ~75 % linear push-ins (5-20 %), ~17 % pans 6-15° with 1-3° roll the same way, ~8 % pull-outs (emptiness: 2b, 5c, 27a,
   39b, 45a). CRASH only on story words: midnight (0b), comes (3b), dollar (5b), sneakers (6b), ten (10b), fell (22b, 25c), post (29c),
   pulled (32b), closest (37b), even (43b).
3. **Angles**: low angles at knee height against the sky (the pole is always shot from below except the top-downs), OTS with a soft head in
   the foreground corner, top-down for every distance idea (0c, 11a, 19c, 26b, 33a, 35c, 37a, 41c, 45a) because distance from the pole is the
   whole story, long street lines with the lit dial as vanishing point (4b, 25a, 27b), walls of crowd faces (3c, 13a, 19d, 26b).
4. **Look**: day = warm golden hour; morning = low warm sun with long shadows (7, 16, 20) and `fog` for the Wednesday morning (19); night =
   moonlit blue-teal fill + warm practicals: dial glow (key on faces near the pole), street lamps, porch bulb, torches at the limit.
   The square at midnight is lit mostly by the four dials (warm, top-down) and the corner lamps; the claw catches a gilt rim.
5. **Acting**: nobody idles in a T-pose. Every character in frame has a clip, a look target (`lookAt`) and a face change on a word.
   Daniel's default: glasses on, slight slump (headX 0.1). Benji: big grins, confident, (after line 22) left leg in a white cast (§5).
6. **The geometry must be honest**: the leash bands are always 10 and the middle ring always at the pole; Daniel and Benji at the pole are
   always at radius 2.05 on opposite sides (B5 = (-19.05, 0, 2.8) Benji, D5 = (-14.95, 0, 2.8) Daniel, the town hall behind both in a
   south-side two-shot); Biscuit's ring radius is always 4.1; in piggyback Daniel's head is directly above/behind Benji's (same distance).
7. **Captions** as FORMAT.md (one word, white 800, 0.085 W, at 66 % height). Keep the claw, dial and book text out of the caption band
   (y 62-70 % of frame) in inserts: book numbers sit in the upper half.

---

## 5. New pose rigs (used below)

- **`piggy`**: Benji `run`/`walk`/`idle` lower body, arms `hold` folded back under Daniel's knees (ArmL/ArmR x ≈ 0.4, z ±0.5).
  Daniel parented to Benji's Torso at (0, 0.55, -0.42), legs from `sit` (knees forward around Benji's waist), arms forward around his neck
  (ArmL/ArmR x ≈ 1.2, z ∓0.35), head just above and behind Benji's right shoulder. Both heads within 0.35 of each other.
- **`drag`**: Daniel walking backward (`walk` reversed, 0.6 speed), torso pitched back 0.25, both arms forward hooked under Benji's
  arms; Benji sitting (`sit`) sliding along the ground, cast leg straight, good leg pushing (`LegR` small kicks).
- **`heel`**: the mayor walking heel-to-toe: `walk` at 0.35 speed with stride clamped so each foot lands exactly 0.41 ahead, head down
  (headX 0.45) toward the open book held in the left hand (`hold` ArmL), pencil in the right.
- **Cast**: white rounded box over Benji's `LegL` (0.44 x 0.9 x 0.44 at R6 scale), marker doodles canvas ("BENJI", a star, Daniel's
  signature "D." in blue). From 22c to the end. With the cast, Benji uses `sit` / `idle` only; he never stands unaided after line 22.

---

## 6. Shot list (47 lines)

### Line 0 — "In this town, at midnight, the clock in the square takes whoever is closest to it." (≈ 0.15-4.17)

**0a** · at start "In" (≈ 0.15) · 0.90 s
- comp: night, high wide over the rooftops from the east, the street running to the lit square and the glowing four-dial clock pole in the
  middle distance; town hall behind it. `L (-17, 4, 3) a 75 e 22 r 34`, fov 46. Lit windows along the row, lamps.
- move: push 10 %, pan 6° left, roll +1.5°.
- act: empty street; one cat crossing (optional).
- light: night: moon fill, dial glow, lamps. sfx: `amb_night`, `drone` low starts; a soft `tick` from the clock (clock in frame).
- why: the town and the one clock, in one frame, before anything happens.

**0b** · at 'midnight' (≈ 1.05) · 1.55 s · **CRASH**
- comp: extreme low angle at the foot of the pole looking straight up the column to the four-dial head and the bell crown against stars.
  `P (-16.2, 0.4, 1.6) -> L (-17, 6.6, 2.8)`, fov 50.
- move: **CRASH** 40 % on "midnight" (0.2 s) as the minute hand clunks onto XII, then creep 3 %, roll +2°.
- act: south dial hands at 11:59 → 12:00 on "midnight"; the bell swings once.
- sfx: `clunk` on "midnight", **`pole_bell` strike** 0.15 s after (bell in frame), `zoom` on the crash.
- why: hook: "midnight" + the clock + its bell, the sound source on screen.

**0c** · at 'takes' (≈ 2.60) · 1.75 s
- comp: **top-down** high above the clock head (head small in the centre of frame), the square and the street below; townspeople as small
  figures scattered at different distances; the pole's long lamp-shadow points like a needle at the NEAREST figure (a man, crowd_25,
  standing 6 units east). `P (-17, 26, 3.2) -> L (-17, 0, 2.8)`, camera up = -Z so the town hall is at the top of frame. fov 44.
- move: push 12 %, roll +2° (the frame slowly turns like a dial).
- act: 8 crowd figures standing frozen (`idle`, lookAt the clock), on "closest" the nearest one's lamp pool brightens a touch (the dial
  light swings onto him: the south dial glow is a spotlight cone that rotates toward him). Nobody else moves.
- sfx: `drone` swells; `tick` stops on "closest".
- why: "closest" is a distance: show distances from above at once.

### Line 1 — "Its hand bends down and grabs one person." (≈ 4.35-6.63)

**1a** · at start "Its" (≈ 4.35) · 1.21 s
- comp: CU of the east dial (fills 70 % of frame), the minute hand at XII. `L (-16.3, 6.0, 2.8) a 95 e -8 r 2.6`, fov 40.
- move: push 8 %.
- act: on "hand" the minute hand unpins from the hub, tilts out of the dial plane, and on "bends" it hinges down and outward, the first iron links
  unfolding after it out of frame-left (down).
- sfx: `iron` (ratchet + metal creak) from "hand" to the cut. Hand in frame throughout.
- why: the clock's hand IS the hand: readable as a clock hand before it becomes an arm.

**1b** · at 'grabs' (≈ 5.56) · 1.25 s
- comp: night street east of the square, low angle at knee height on crowd_25 (the man from 0c), the iron arm curving down from the top of
  frame with the lit dial visible top-left; the claw opens above him. `L (-9.5, 1.6, 4.0) a -120 e -12 r 4.4`, fov 48.
- move: push 12 %, pan 4° up-left following the lift.
- act: crowd_25 `whoa` (looks up, face shock on "grabs"); the claw closes around his chest on "one", lifts him straight up (`idle` frozen,
  face blank) and out of the top of frame by "person". Legs dangle, one small kick.
- sfx: `clamp` on "one" (claw in frame), `whoosh_1` on the lift.
- why: "one person": exactly ONE, picked out of an empty street; non-gory lift.

### Line 2 — "Nobody it takes ever comes back." (≈ 6.81-8.56)

**2a** · at start "Nobody" (≈ 6.81) · 0.85 s
- comp: looking straight up from the street into black sky: the arm retracting toward the dial (dial top-right), the tiny figure gone into the dark
  above the lamp glow. `P (-9.6, 0.5, 4.1) -> L (-11, 20, 3.5)`, fov 55.
- move: **pull** 10 %, roll -2°.
- act: the arm slides back into the dial; the minute hand clicks back on at XII-ish (12:01).
- sfx: `iron` reversed tail, a final `clunk` as the hand seats (dial in frame).
- why: the taking ends in nothing; we never see where.

**2b** · at 'ever' (≈ 7.66) · 1.08 s
- comp: ground level on the cobbles where he stood: **one sneaker** on its side, still rocking, the empty square and the pole behind,
  out of focus. `L (-9.5, 0.15, 4.0) a -80 e 4 r 1.4`, fov 40.
- move: slow push 6 %.
- act: nobody. A few doors along the street open a crack (faces peeking: crowd_13, crowd_22) far in the background.
- sfx: silence but `amb_night`; one `step` far away.
- why: "never comes back": what is left.

### Line 3 — "Leave town, and it comes for you first." (≈ 8.74-11.07)

**3a** · at start "Leave" (≈ 8.74) · 1.28 s
- comp: the town limit at night, ground level on the painted white band: a teenager's sneaker toe (crowd_14) creeping over the line, the TOWN
  LIMIT sign and pines beyond. `L (150.0, 0.25, 3.6) a -10 e 6 r 1.8`, fov 38.
- move: push 10 %.
- act: crowd_14 `sneak`, one foot crosses on "town"; behind him (soft focus) the crowd at the line, faces turning toward him (worried).
- light: torches warm on the band, moonlight on the pines.
- sfx: `step_grass_1` on "town", a `murmur` rising.
- why: shows where "the edge" is and what "leave" means: one step past a painted line.

**3b** · at 'comes' (≈ 10.02) · 1.23 s · **CRASH**
- comp: low angle behind crowd_14 (his back left foreground), looking west down the dark road: the iron arm arriving over the treetops,
  claw open, already descending toward him; the tiny lit dial on the horizon at the end of the road (fog-free dial). `L (142, 6, 4) a -98 e -6 r 9`,
  fov 44.
- move: **CRASH** 35 % on "comes", then creep 4 %.
- act: on "first" three townsfolk (crowd_19, crowd_04, crowd_27) grab his hoodie and yank him back over the line (`lunge`/`takel`); he falls on
  his back inside the line (`fall`). The claw stops, hovers, then retreats back over the pines.
- sfx: `iron` on "comes" (arm in frame), `gasp` on "first", `bodyfall_0` when he lands, `iron` tail as it withdraws.
- why: "first": the hand comes at once, from the whole length of the town. Also teaches the reach of the arm.

### Line 4 — "So at 11:30, the whole town runs to the edge." (≈ 11.25-14.03)

**4a** · at start "So" (≈ 11.25) · 1.28 s
- comp: insert, the south dial at 11:29, slightly low and frontal, the gilt numerals catching lamp light. `L (-17, 6.0, 2.1) a 180 e -6 r 2.4`, fov 38.
- move: push 6 % then a 20 % mini-crash on "11:30" as the minute hand clunks to VI.
- sfx: `tick` ×2, **`clunk`** on "11:30" (dial in frame).
- why: the time is said and shown.

**4b** · at 'whole' (≈ 12.53) · 1.68 s
- comp: the street from Daniel's side, low, looking east: doors slamming open, people pouring out in pyjamas and sneakers, everyone running
  east toward the dark end of the road; Daniel on Benji's back in the middle of the stream (piggy), small. `L (20, 1.5, 4) a -112 e -4 r 9`, fov 50.
- move: push 14 %, pan 8° right with the runners, roll +2°.
- act: ~24 crowd `run` (staggered phases, speeds 0.9-1.2), kids with flashlights, crowd_06 grandma pushed in a wheelbarrow (comic),
  Benji `piggy` + `run`, Daniel face worried, Benji grin. On "edge" the runners' backs fill the frame and the road ends in the dark pines.
- props: pyjama tints on 6 crowd (stripes canvas), a dog on a leash with one family, door_open on 3 houses.
- sfx: `door_open_0` ×3 (doors in frame), `shuffle` crowd steps, `cheer`-like shouts low.
- why: the nightly race is the town's custom; plant Benji carrying Daniel from the first night we see.

### Line 5 — "Houses near the square cost one dollar, and they're still empty." (≈ 14.21-17.25)

**5a** · at start "Houses" (≈ 14.21) · 1.33 s
- comp: day, golden hour, low angle on the boarded house x -5 (planks across the door, dark windows), the clock pole visible just to the
  left in the square. `L (-5, 2.5, 9) a 200 e -4 r 11`, fov 46.
- move: pan 8° left toward the pole, roll -1.5°.
- act: a tumbleweed-like leaf pile drifting; a pigeon on the "FOR SALE" sign.
- light: day. sfx: `amb_suburb`, `bird_1`.
- why: "near the square" = in sight of the pole.

**5b** · at 'one' (≈ 15.54) · 1.00 s · **CRASH**
- comp: the FOR SALE sign on its stake in the weedy lawn: "FOR SALE — **$1** — (NEAR SQUARE)". `L (-3.2, 0.9, 7.9) a 185 e 0 r 1.6`, fov 36.
- move: **CRASH** 45 % on "dollar".
- sfx: `zoom` on the crash (no cash-register ding: no register on screen).
- why: the absurd custom, readable as a joke.

**5c** · at 'still' (≈ 16.54) · 0.89 s
- comp: high wide from behind the clock head (head in the foreground, out of focus, dial at 2:15), looking east down the street: the $1 houses
  nearest the square dark and empty, then normal lived-in houses farther away with laundry, bikes, kids. `P (-18.4, 7.2, 1.4) -> L (6, 1, 9)`, fov 50.
- move: **pull** 8 %.
- why: the gradient of life away from the pole.

### Line 6 — "We sleep in our sneakers." (≈ 17.43-18.91)

**6a** · at start "We" (≈ 17.43) · 0.79 s
- comp: bedroom, night, side-on mid shot of Daniel asleep on his back, glasses on the nightstand next to the **alarm clock showing 11:29**
  (red LED, in the foreground), the window with the far glowing clock pole. `fr B: P (1.8, 1.2, -0.8) -> L (-3.2, 0.7, -2.6)`, fov 44.
- move: push 8 %.
- act: Daniel `sleep`, face sleep; blanket up to the chest.
- light: moon through the window, a night-light. sfx: `room_night` amb.
- why: home base; plant the alarm clock.

**6b** · at 'sneakers' (≈ 18.22) · 0.87 s · **CRASH**
- comp: the foot of the bed: two blue sneakers sticking out from under the blanket, laced and double-knotted. `fr B: L (-3.0, 0.75, -0.9) a 150 e 10 r 1.3`,
  fov 38.
- move: **CRASH** 35 % on "sneakers".
- act: the alarm clock (edge of frame, in focus) flips to **11:30** on "sneakers" and beeps; the sneakers twitch awake (feet wiggle).
- sfx: **`alarm`** beep ×2 (clock in frame), `cloth_0`.
- why: the second custom, and why the house sleeps ready to run.

### Line 7 — "Every morning, the mayor writes everyone's steps from the clock pole in his book." (≈ 19.09-22.87)

**7a** · at start "Every" (≈ 19.09) · 0.98 s
- comp: morning, low sun from +X, the square from the south-east, long shadows across the cobbles, the pole and its dial at **7:00**, the mayor a
  small figure at its base. `L (-17, 2.5, 3.5) a 140 e 6 r 14`, fov 46.
- move: push 8 %, pan 5° right.
- act: pigeons; the mayor `idle`, opening the book.
- light: morning gold (day look, sun low: SUN at azimuth +X 10° elevation).
- sfx: `amb_suburb`, `bird_0`.
- why: establishes the square by day and the morning ritual.

**7b** · at 'mayor' (≈ 20.07) · 1.02 s
- comp: side-on knee-height tracking: the mayor walking **heel-to-toe** away from the pole along a line of cobbles, book open in one hand, lips
  moving (counting). `L trk mayor [0, 1.0, 0] a 180 e 2 r 3.4`, fov 44.
- move: push 6 %, the camera tracks with him (slow).
- act: mayor `heel`, face c_talk (counting), pencil tapping the page each step.
- sfx: `step` stone ×4 in rhythm with the heel-to-toe.
- why: shows HOW steps are counted: one foot = one step.

**7c** · at 'steps' (≈ 21.09) · 1.19 s
- comp: ground-level insert at the pole's plinth: the mayor's shoe heel pressed against the stone base, starting the next count; the column rises
  out of frame. `L (-16.5, 0.2, 2.8) a 120 e 4 r 1.5`, fov 40.
- move: push 10 %.
- act: heel taps the plinth, then the toe of the other foot steps in front of it.
- why: "from the clock pole": the zero point of every number.

**7d** · at 'his' (≈ 22.28) · 0.77 s
- comp: OTS over the mayor's shoulder onto the open book (MORNING LIST spread), the rows legible, **BENJI 408 · DANIEL 408** on adjacent rows.
  `P (-20.2, 2.0, 1.6) -> L (-20.7, 1.25, 2.1)` (the mayor stands at ≈ (-20.9, 0, 2.6) after 9 steps), fov 34.
- move: push 8 %, roll +1°.
- act: pencil writes "408" next to DANIEL on "book".
- why: **planted clue #1**: the two numbers are the same (the audience will not notice yet).

### Line 8 — "I'm Daniel, the slowest kid in town." (≈ 23.05-25.20)

**8a** · at start "I'm" (≈ 23.05) · 0.97 s
- comp: day, chest-up centred portrait of Daniel at his gate, his house behind, sky top. `L (8, 1.75, 6.9) a 180 e -6 r 2.4`, fov 42.
- move: push 8 %.
- act: Daniel `hello` (small wave), face talk -> happy on "Daniel", pushes his glasses up.
- sfx: `amb_suburb`. why: the hero, his look.

**8b** · at 'slowest' (≈ 24.02) · 1.36 s
- comp: the sidewalk, low, looking west: four kids race past the camera (crowd_09, crowd_31, crowd_24, crowd_17), and far behind them Daniel
  running hard, arms flailing, getting nowhere. `L (2, 1.0, 6.5) a -100 e -2 r 6`, fov 48.
- move: push 12 %, pan 6° left with the kids.
- act: kids `run` 1.25 speed (face grin), Daniel `run` 0.6 speed, face worried -> sad on "town"; crowd_31 looks back and laughs (`laugh`).
- sfx: `step` sneakers on concrete, kids laughing.
- why: his one trait, shown not told.

### Line 9 — "Even our dog Biscuit is faster, and he's on a leash." (≈ 25.38-28.44)

**9a** · at start "Even" (≈ 25.38) · 0.77 s
- comp: Daniel's side lawn, day, low angle: Daniel jogging along the fence, a blur of dog overtaking him in the foreground. `L (18, 0.7, 9) a 160 e -4 r 4`, fov 48.
- move: pan 10° right, roll +2°.
- act: Daniel `run` 0.6; Biscuit trot at 2× his speed.
- sfx: `pant` (Biscuit in frame), `step_grass_0..2`.

**9b** · at 'Biscuit' (≈ 26.15) · 1.34 s
- comp: dog-height close-up of Biscuit running straight at the lens, tongue out, ears flapping, the red leash trailing taut behind him.
  `L (19.5, 0.45, 8.2) a 175 e 2 r 1.6` (tracking with the dog), fov 40.
- move: push 10 %.
- act: Biscuit gallop (bob y |sin 8t| 0.15), one happy `bark` on "faster".
- sfx: **`bark`** on "faster" (dog in frame).
- why: Biscuit's introduction: friendly, fast, leashed.

**9c** · at 'and' (≈ 27.49) · 1.13 s
- comp: top-down-ish (e 60) on the lawn: Biscuit hits the END of the leash at full speed and swings round in an arc, the leash snapping straight from the post;
  Daniel stops, hands on knees. `L (19, 0, 12) a 160 e 62 r 9`, fov 46.
- move: push 8 %.
- act: Biscuit arcs at radius 4.1, Daniel `idle` panting (face happy).
- sfx: `leash` (webbing snap) on "leash".
- why: the leash defines a radius, seen once from above.

### Line 10 — "His leash is exactly ten steps long." (≈ 28.62-30.89)

**10a** · at start "His" (≈ 28.62) · 1.29 s
- comp: insert, the brass clip on the porch post's ring, then along the red leash with its white bands receding toward Biscuit lying on the grass
  (shallow depth). `L (19.4, 0.5, 11.6) a 120 e 10 r 1.4`, fov 36.
- move: push 6 % + pan 6° along the leash, roll -1°.
- why: show the bands before they are counted.

**10b** · at 'ten' (≈ 29.91) · 1.16 s · **CRASH**
- comp: top-down on the leash laid straight on the lawn; Daniel's blue sneakers walking heel-to-toe beside it, one shoe per white band,
  counting; ten bands = ten shoes. `P (21.1, 4.6, 12.0) -> L (21.1, 0, 12.0)`, up = -X, fov 40.
- move: **CRASH** 30 % on "ten", then hold.
- act: Daniel `heel` (his own version: arms out for balance), a band lights a tiny bit as each foot lands (no UI; just the band in sun).
  He lands the 10th step on "long".
- sfx: `step_grass` ticks per step.
- why: **planted clue**: ten steps = the leash; the middle will be five and five.

### Line 11 — "All day, he runs the same circle around the porch post." (≈ 31.07-34.02)

**11a** · at start "All" (≈ 31.07) · 1.46 s
- comp: **top-down** high over the side lawn: the perfect worn dirt ring, the post in the centre, Biscuit trotting the ring, his leash the radius
  sweeping like a clock hand. `P (19, 13, 12.2) -> L (19, 0, 12)`, up = -Z, fov 44.
- move: push 10 %, roll +3° (the frame turns with him).
- act: Biscuit trot along the circle at 2.2 rad/s, leash always taut.
- light: day, the house shadow covering a third of the ring.
- why: **the circle**: from above it is a clock face. Readable at once.

**11b** · at 'circle' (≈ 32.53) · 1.67 s
- comp: ground level inside the ring near the post, Biscuit running past the lens left to right along the worn track, the side porch behind him with
  the bowl and ball. `L (17, 0.5, 11) a 150 e 2 r 2.8`, fov 46. On "post" the camera is close on the post's ring with the leash wound once round it.
- move: pan 12° right with the dog, roll +2°, then push 8 % on "post".
- act: Biscuit trot; Daniel on the porch step eating a popsicle (`eat`), watching (face neutral).
- sfx: `pant`, the leash ring rattling `leash` light (post in frame).
- why: "on the porch" (line 28) is this place: the post, the porch, the ring.

### Line 12 — "Since we were six, my best friend Benji has carried me on his back every night." (≈ 34.20-38.26)

**12a** · at start "Since" (≈ 34.20) · 1.40 s
- comp: bedroom nightstand insert: the framed photo of two six-year-olds, Benji grinning and carrying little Daniel piggyback in front of the clock
  pole. `fr B: L (-4.4, 1.0, -3.4) a 140 e 6 r 1.1`, fov 34.
- move: push 12 %.
- props: photo canvas painted in the house style (from a still of the two avatars scaled 0.75 in front of the pole).
- light: warm lamp. why: the bond, and the piggyback, from age six.

**12b** · at 'best' (≈ 35.60) · 0.97 s
- comp: night, Daniel's gate, low angle chest-up on **Benji** grinning, crouching with his back to Daniel, thumbs pointing over his shoulder
  ("hop on"). `L (8.2, 1.3, 6.3) a 200 e -10 r 2.2`, fov 44.
- move: push 10 %.
- act: Benji `crouch` -> `point` (thumb back), face grin; Daniel's hand enters frame to grab his shoulder.
- light: porch bulb warm, lamps. why: meet Benji.

**12c** · at 'carried' (≈ 36.57) · 1.87 s
- comp: night street, the running crowd, side-on tracking low: Benji running with Daniel on his back, both heads stacked together, the lamps
  streaking behind. `L trk friend [0, 1.6, 0] a 170 e -4 r 4.2`, fov 48.
- move: push 8 % with the track, roll +1.5°.
- act: Benji `piggy`+`run` (face grin), Daniel `piggy` (face happy, glasses bouncing), crowd `run` around them.
- sfx: `shuffle`, Benji's steps, `whoosh_0` light on the cut.
- why: **planted clue #2**: every night, the two heads together.

### Line 13 — "Even at the edge of town, he never puts me down." (≈ 38.44-40.86)

**13a** · at start "Even" (≈ 38.44) · 1.43 s
- comp: the town limit, night, wide low from inside the line looking along it: the whole town sitting down along the white line in a long row,
  torches, pines; only Benji still standing, with Daniel on his back. `L (148, 1.2, 4) a -150 e 4 r 11`, fov 50.
- move: push 10 %, pan 5° right.
- act: ~30 crowd `sit` along the line (faces tired, relief), a mom (crowd_16) hugging a kid; Benji `piggy` `idle` breathing hard, grin.
- light: torches warm, moonlight. sfx: `amb_night`, crickets (no `tick`: the clock is not legible here).
- why: everybody puts their load down; Benji doesn't.

**13b** · at 'never' (≈ 39.87) · 1.17 s
- comp: close side profile of the two: Benji's face in front, Daniel's chin on Benji's shoulder, both heads in the same column; far down the road
  behind them the tiny lit dial (11:52, unreadable but glowing) exactly between their heads. `L (148.2, 2.0, 3.6) a -95 e 0 r 1.9`, fov 36.
- move: push 8 %.
- act: Benji hitches Daniel higher on "down" (hold clip bump), face grin; Daniel face happy.
- why: **clue**: their heads are the same distance from the clock (the dial between them in the far background).

### Line 14 — "'Promise you'll never leave me behind,' I said." (≈ 41.04-43.60)

**14a** · at start "Promise" (≈ 41.04) · 1.15 s
- comp: same place, two-shot from the front, chest-up, Benji in front and Daniel's face over his shoulder. `L (148.3, 2.1, 4.0) a -70 e -4 r 2.4`, fov 42.
- move: push 8 %.
- act: Daniel face talk -> worried; Benji turns his head toward Daniel (lookAt Daniel's head).
- light: torch warm from the right. sfx: soft wind.

**14b** · at 'behind' (≈ 42.19) · 1.59 s
- comp: OTS from behind Benji's head (soft, frame-left) onto Daniel's face, close. `L (148.25, 2.35, 3.75) a -40 e 2 r 1.3`, fov 38.
- move: push 12 %.
- act: Daniel face worried, eyes down, then up at Benji on "said".
- why: the pact is said out loud, in close-up.

### Line 15 — "'Never,' he said. 'Wherever you are, I'm right there.'" (≈ 43.78-47.02)

**15a** · at start "Never" (≈ 43.78) · 1.34 s
- comp: reverse: close on Benji, low, firm. `L (148.25, 2.0, 3.95) a -110 e -8 r 1.5`, fov 40.
- move: push 10 %.
- act: Benji face talk on "Never" -> grin on "said".

**15b** · at 'Wherever' (≈ 45.12) · 1.19 s
- comp: low two-shot from the road: Benji bumps his forehead to Daniel's, both heads aligned. `L (148.3, 2.2, 3.9) a -150 e -10 r 2.0`, fov 44.
- move: pan 6° right, roll +2°.
- act: Benji face talk, Daniel face happy. why: "wherever you are": the line is literally about position.

**15c** · at 'I'm' (≈ 46.31) · 0.89 s
- comp: top-down over the two at the line: the two bodies read as ONE dot in the row of seated townsfolk. `P (148.3, 9, 3.95) -> L (148.3, 0, 3.95)`, fov 40.
- move: **pull** 10 %.
- why: **clue**: from above, Daniel and Benji occupy the same spot ("right there").

### Line 16 — "Benji reads the mayor's book like it's a comic." (≈ 47.20-49.48)

**16a** · at start "Benji" (≈ 47.20) · 1.40 s
- comp: morning, the town-hall steps: Benji sprawled on the top step with the mayor's red book open on his knees like a comic, a juice box; the
  mayor beside him tapping his foot. `L (-17, 1.6, 10.2) a 190 e -6 r 4`, fov 44.
- move: push 10 %.
- act: Benji `sit`, face grin; the mayor `idle` arms crossed, face c_sus; Daniel sitting one step lower (`sit`, face neutral).
- light: morning sun from +X. sfx: `amb_suburb`, page flip `cloth_2` (book in frame).

**16b** · at 'like' (≈ 48.60) · 1.06 s
- comp: insert over Benji's shoulder onto the MORNING LIST page, his finger running down the numbers, stopping on BENJI 408 / DANIEL 408.
  `P (-16.6, 2.0, 10.6) -> L (-17.0, 1.4, 10.0)`, fov 34.
- move: push 10 %.
- act: Benji laughs (`laugh` upper body, face grin) on "comic".
- why: plant that Benji studies the numbers (pays off in 21, 41).

### Line 17 — "Monday, it took Mr. Pell and his walker. Two hundred twelve steps." (≈ 49.66-53.69)

**17a** · at start "Monday" (≈ 49.66) · 0.81 s
- comp: night, the country road at x ≈ 70: Mr. Pell alone, shuffling east with his walker under a lamp, the town ahead small at the limit; long lens
  from behind him so the far lit dial is in the frame's top-left. `L (69.9, 1.2, 4.0) a -70 e 4 r 7`, fov 34.
- move: push 6 %.
- act: Pell `sadwalk` 0.4 speed with the walker (new prop `walker`: aluminium frame, two tennis balls) moving in hops; face worried.
- sfx: walker `clunk`-light taps (walker in frame), `amb_night`. On "Monday" the far dial reads 12:00 (no strike heard: the bell is not
  legible at this distance, so NO bell sound here).

**17b** · at 'took' (≈ 50.47) · 1.04 s
- comp: low angle up past Pell: the iron arm curving down out of the dark from the west over the roofs, claw opening right above him.
  `L (69.9, 3.0, 4.0) a 150 e -20 r 4.5`, fov 52.
- move: push 14 %.
- act: Pell looks up (`look`), face terror on "Pell".
- sfx: **`iron`** (arm in frame).

**17c** · at 'walker' (≈ 51.51) · 0.80 s
- comp: wider: the claw closes around Pell; he keeps hold of his walker and both rise up together, the walker's legs dangling, out of the lamp light
  into black. `L (69.9, 3.5, 4.0) a 175 e 6 r 8`, fov 48.
- move: tilt-up pan 10°, roll -2°.
- act: Pell frozen `idle`, face blank, still holding the walker.
- sfx: **`clamp`** on "walker" (claw in frame), `whoosh_2`.
- why: "and his walker" literally; non-gory.

**17d** · at 'Two' (≈ 52.31) · 1.56 s
- comp: next morning, the mayor's book (MON spread): "MON — MR. PELL — **212**" being written, the red TAKEN stamp coming down on "steps".
  `P book insert, top-down: L (-17.6, 1.2, 3.4) e 80 r 0.9`, fov 34.
- move: push 8 %.
- act: the mayor's hand writes 2-1-2 on "Two", "hundred", "twelve".
- sfx: pencil scratch, a stamp `hit` on "steps" (stamp in frame).
- why: the count is the evidence: 212 was the closest.

### Line 18 — "Tuesday, the baker, who went back for a pie. Three hundred eighty steps." (≈ 53.87-58.00)

**18a** · at start "Tuesday" (≈ 53.87) · 1.37 s
- comp: night, the town limit: the baker (crowd_10, white hat) in the row, sniffs, slaps his forehead (forgot the pie!) and turns back toward town
  against the crowd's hands. `L (148.5, 1.6, 2.6) a -60 e -4 r 4`, fov 44.
- move: push 10 %.
- act: baker `confused` -> turns -> `run` west on "who"; crowd_22 and crowd_16 reach after him (`point`), faces shock.
- sfx: `gasp` (crowd in frame).

**18b** · at 'went' (≈ 55.31) · 1.33 s
- comp: the road, low frontal: the baker running back EAST toward the camera with a steaming cherry pie held high, grinning, 11 units short
  of the line. `L (138.8, 1.4, 4.2) a -90 e -6 r 3.4` (tracking back with him), fov 44.
- move: push 10 %.
- act: baker `run` 0.8 with ArmR/ArmL `hold` up, face grin; CU on the pie on "pie" (camera tilt 4° up).
- props: `pie` (new: tin + lattice crust, steam sprite).
- why: comic stupidity = closest.

**18c** · at 'Three' (≈ 56.64) · 0.81 s
- comp: wide low from the line (crowd heads soft in the foreground): the claw drops behind the baker, scoops him up; the pie tumbles out of his
  hands to the road and lands face down. `L (139, 3, 4.2) a -80 e 4 r 10`, fov 50.
- move: push 6 %.
- act: baker face shock -> blank, lifted into the dark; crowd faces terror (crowd_22, crowd_16, crowd_04 in the foreground).
- sfx: **`clamp`** on "Three" (claw in frame), **`splat`** when the pie hits the road (pie in frame, ≈ "eighty").

**18d** · at 'steps' (≈ 57.45) · 0.73 s
- comp: morning insert on the road: the upside-down pie tin, and next to it the mayor's chalk mark on the asphalt "**380**", his polished shoes
  entering frame. `L (138.8, 0.2, 4.4) a 200 e 40 r 1.6`, fov 38.
- move: push 8 %.
- why: 380 shown, varied from the book insert.

### Line 19 — "Wednesday, the Peters twins woke up on the square, back to back, untouched." (≈ 58.18-62.56)

**19a** · at start "Wednesday" (≈ 58.18) · 1.48 s
- comp: misty dawn on the square (`fog` look, low sun): two identical red-capped kids lying on the cobbles asleep, back to back, the pole above them.
  `L (-25.2, 0.6, 2.8) a 150 e 10 r 4.5`, fov 44.
- move: push 8 %.
- act: twins `sleep` (on their sides, backs touching), faces sleep.
- sfx: `fog` amb, pigeons cooing.

**19b** · at 'woke' (≈ 59.66) · 1.32 s
- comp: closer, ground level: both twins sit up at the same moment, still back to back, and look around in the same way. `L (-25.2, 0.8, 2.8) a 90 e 0 r 2.2`, fov 40.
- move: push 10 %.
- act: twins `sit` (mirror-synced), face confused -> shock.
- why: they're identical in everything, including distance.

**19c** · at 'back' (≈ 60.98) · 0.99 s
- comp: **top-down** over the square: the pole's head in the bottom-right, the twins as one back-to-back pair at 20 steps west; the long morning
  shadow of the pole falls exactly between them. `P (-21, 14, 2.8) -> L (-21, 0, 2.8)`, up = -Z, fov 46. Dial at 6:40 legible from above.
- move: push 12 %, roll +2°.
- why: **the miracle, drawn**: two people, one distance.

**19d** · at 'untouched' (≈ 61.97) · 0.77 s
- comp: a wall of townsfolk faces arriving at the square edge, low angle, gasping. `L (-21, 1.7, -1) a 200 e -8 r 3.5`, fov 50.
- move: push 10 %.
- act: 8 crowd faces shock/whoa (`whoa`), a mom covering her mouth.
- sfx: **`gasp`** (crowd in frame).

### Line 20 — "The mayor wrote 'miracle' in his book." (≈ 62.74-64.92)

**20a** · at start "The" (≈ 62.74) · 0.85 s
- comp: the mayor kneeling beside the twins, measuring heel-to-toe from the pole to each in turn, finding the same number twice, puzzled.
  `L (-21.5, 1.4, 2.8) a 160 e -4 r 3.4`, fov 44.
- act: mayor `heel` then `confused`, face c_sus -> c_shock.

**20b** · at 'miracle' (≈ 63.59) · 1.51 s
- comp: the WED spread, top-down insert: "PETERS TWINS — 20 | 20 —" and the mayor writes **MIRACLE?** large, circles it twice, then sketches
  the pole and the two stick figures on a dashed circle. `L (-21.3, 1.1, 3.4) e 85 r 0.85`, fov 34.
- move: push 10 %.
- why: **planted clue #3**: equal numbers = nobody taken (the audience reads "20 | 20").

### Line 21 — "Benji read that page for an hour." (≈ 65.10-66.83)

**21a** · at start "Benji" (≈ 65.10) · 1.07 s
- comp: afternoon, the town-hall steps: Benji alone with the book open on the miracle page, chin on his fist, staring at it; the pole and its
  dial behind him at 4:00. `L (-17, 1.5, 10.0) a 200 e -4 r 3.0`, fov 42.
- move: push 8 %.
- act: Benji `sit`, face neutral (thinking hard; not grin for once), finger tracing the dashed circle.

**21b** · at 'for' (≈ 66.17) · 0.84 s
- comp: wider, same axis, a **time-lapse**: the sun drops, shadows swing, the dial hands sweep **4:00 → 5:00**, pigeons blink in and out; Benji
  never moves. `L (-17, 2.5, 8) a 200 e 6 r 9`, fov 46.
- move: push 6 %.
- sfx: a fast `tick` run (dial in frame).
- why: Benji is working something out (the twist's author).

### Line 22 — "Thursday, Benji fell off his bike and broke his leg." (≈ 67.01-70.01)

**22a** · at start "Thursday" (≈ 67.01) · 1.09 s
- comp: afternoon, the street in front of Daniel's house: Benji riding his bike no-hands past the camera, showing off, Daniel on the sidewalk
  cheering. `L (14, 1.2, 4.2) a 160 e -6 r 5`, fov 46.
- move: pan 10° right with him, roll +2°.
- act: Benji on `st_bicycle` (`sit` + legs pedalling), arms out, face grin; Daniel `clap`, face happy.
- sfx: `bike` freewheel ticking (bike in frame).

**22b** · at 'fell' (≈ 68.10) · 1.04 s · **CRASH**
- comp: low at the kerb: the front wheel hits the kerb at (16.5, 0, 6.6), Benji flies over the handlebars toward the lens and lands on the grass.
  `L (16.5, 0.6, 6.4) a -140 e 0 r 3`, fov 50.
- move: **CRASH** 40 % on "fell".
- act: Benji `fall`, face shock; the bike flips (rz spin) and slides.
- sfx: **`bike`** crash (bike in frame), `bodyfall_0`.

**22c** · at 'broke' (≈ 69.14) · 1.05 s
- comp: evening, Daniel's side porch: Benji sitting on the deck, left leg out straight in a fresh white cast, Daniel kneeling, signing it with a blue
  marker. `L (14.2, 1.0, 11.6) a 120 e 10 r 2.4`, fov 40.
- move: push 10 %.
- act: Benji `sit`, face sad -> grin; Daniel `crouch` writing (ArmR small loops), face worried.
- why: non-gory; the cast is the handicap for the rest of the story.

### Line 23 — "'I can't stand,' he said. 'Go. Run.'" (≈ 70.19-73.03)

**23a** · at start "I" (≈ 70.19) · 1.71 s
- comp: Thursday night, Daniel's front steps under the porch bulb; townsfolk running past on the street behind (11:3x). Benji tries to push up on
  Daniel's shoulder and his good leg buckles. `L (8.2, 1.2, 8.6) a 200 e -6 r 3.0`, fov 44.
- move: push 10 %.
- act: Benji `climb`-like push up then `fall` back to `sit`, face sad -> worried; Daniel `idle` arms out to catch, face worried; background crowd `run`.
- sfx: `shuffle` crowd far, `door_close_0` from a neighbour (door in frame, background left).

**23b** · at 'Go' (≈ 71.90) · 1.31 s
- comp: close on Benji, low, the porch bulb rimming him. `L (8.3, 1.05, 8.9) a 180 e -10 r 1.5`, fov 40.
- move: push 12 % (a small extra 15 % bump on "Run").
- act: Benji pushes Daniel's chest away (`point` forward hard), face angry on "Go" -> sad on "Run".
- why: Benji gives up his half of the pact.

### Line 24 — "'You promised,' I said. 'So did I.'" (≈ 73.21-75.69)

**24a** · at start "You" (≈ 73.21) · 1.75 s
- comp: reverse: Daniel crouched in front of Benji, chest-up, determined, glasses catching the bulb. `L (8.25, 1.0, 8.1) a 10 e -8 r 1.6` (camera on the house
  side looking out: framed high enough to see only the street lamps and fence behind), fov 40.
- move: push 10 %.
- act: Daniel `crouch`, face talk -> angry (firm) on "promised".

**24b** · at 'So' (≈ 74.96) · 0.91 s
- comp: two-shot side-on, both faces level. `L (8.25, 1.0, 8.5) a -90 e 0 r 2.4`, fov 42.
- move: push 8 %.
- act: Daniel face talk; Benji face sad -> neutral (moved).
- why: the pact is now Daniel's to keep.

### Line 25 — "At 11:40, I tried to carry him, and fell." (≈ 75.87-78.93)

**25a** · at start "At" (≈ 75.87) · 1.19 s
- comp: long lens down the street from Daniel's gate to the square: the lit dial at the vanishing point, **11:40** (the frame is a near-flat
  telephoto so the dial reads). `P (8.5, 1.2, 4.6) -> L (-17, 6.0, 2.8)`, fov 9.
- move: push 6 %.
- sfx: **`clunk`** on "11:40" (dial in frame, minute hand jumps from VII to VIII), faint `tick`.

**25b** · at 'tried' (≈ 77.16) · 1.30 s
- comp: the sidewalk at the gate, low angle: Daniel hoists Benji onto his back, knees shaking, the cast leg sticking out. `L (8, 1.3, 6.0) a 160 e -10 r 3.2`, fov 46.
- move: push 10 %.
- act: Daniel `piggy` in reverse (Daniel carries, Benji on top), Daniel face worried (strain), Benji face worried.
- sfx: `pant` (Daniel), `cloth_0`.

**25c** · at 'fell' (≈ 78.46) · 0.65 s · **CRASH**
- comp: ground level on the sidewalk: both crash down into frame, glasses skitter across the concrete toward the lens. `L (8.4, 0.25, 6.1) a 120 e 2 r 1.8`, fov 46.
- move: **CRASH** 35 % on "fell".
- act: Daniel `fall`, Benji `fall`; Daniel's glasses (separate prop, 0.12 wide) slide 0.5.
- sfx: **`bodyfall_0`** (bodies in frame), a glasses clink.

### Line 26 — "At 11:50, the whole town ran past us." (≈ 79.11-81.86)

**26a** · at start "At" (≈ 79.11) · 1.18 s
- comp: CU insert of the south dial from below, **11:50**. `L (-17, 6.0, 2.1) a 175 e -14 r 2.6`, fov 38.
- move: **CRASH** 20 % on "11:50".
- sfx: **`clunk`** on "11:50" (dial in frame).

**26b** · at 'whole' (≈ 80.37) · 1.67 s
- comp: ground level from where the two lie: a forest of running legs and sneakers streaming past both sides, faces glancing down then away
  (a wall of faces in the top of frame). On "us" cut-in move to a **top-down** half: the camera rises straight up over them as the river of crowd
  parts around them. `L (8.2, 0.4, 5.6) a -100 e 6 r 2.2` rising to `e 80 r 6` by the end (de +74, linear).
- move: push 6 % then the rise (counts as a pull 12 %).
- act: ~30 crowd `run` east; Daniel (glasses back on) `sit` face terror; Benji `sit` face sad; one kid (crowd_31) looks back, hesitates, runs on.
- sfx: **`shuffle`** big (crowd in frame), panting, a kid's shout.
- why: everyone passes: now they are the last.

### Line 27 — "We were the closest people in town." (≈ 82.04-83.86)

**27a** · at start "We" (≈ 82.04) · 0.91 s
- comp: high crane pull-out over the street: the two small in the centre on the sidewalk, the crowd already far east, the square and the glowing pole
  to the west. `P (8, 24, 0) -> L (-2, 0, 4.2)`, fov 50.
- move: **pull** 14 %, pan 6° left toward the pole, roll -2°.
- why: the map makes "closest" obvious.

**27b** · at 'people' (≈ 82.95) · 1.09 s
- comp: low, behind the two (their heads in the foreground corners, soft), looking west down the empty street to the lit pole, dial at 11:51.
  `L (2, 2.5, 4.2) a 85 e -2 r 7`, fov 34.
- move: push 12 %.
- act: Daniel `look` toward the pole, face terror.
- sfx: `drone` swells; `tick` (dial in frame, far).

### Line 28 — "Then I saw Biscuit on the porch, running his circle." (≈ 84.04-86.61)

**28a** · at start "Then" (≈ 84.04) · 0.59 s
- comp: close on Daniel's face, he turns his head toward the house, the porch bulb catching his glasses. `L (8.2, 0.6, 6.0) a -150 e 0 r 1.0`, fov 40.
- move: push 10 %.
- act: Daniel `look`, face terror -> blank (an idea starts).

**28b** · at 'Biscuit' (≈ 84.63) · 1.50 s
- comp: his POV through the fence pickets: Biscuit under the side-porch bulb, trotting the dirt ring at night, leash taut. `P (13.5, 0.7, 6.4) -> L (19, 0.4, 12)`, fov 42.
- move: push 10 %, pan 4° right.
- act: Biscuit trot; a happy `bark` on "porch".
- sfx: **`bark`** (dog in frame).

**28c** · at 'circle' (≈ 86.13) · 0.66 s
- comp: **top-down** on the ring at night, porch bulb warm on one side: the dog, the post, the leash sweeping like a clock hand. Match-frame to 11a.
  `P (19, 13, 12.2) -> L (19, 0, 12)`, up = -Z, fov 44.
- move: push 8 %, roll +3°.
- why: the clue comes back in the same frame as when it was planted.

### Line 29 — "Same circle. Always ten steps from the post." (≈ 86.79-89.69)

**29a** · at start "Same" (≈ 86.79) · 1.17 s
- comp: extreme CU of Daniel's eyes behind his glasses: the moving ring reflected in the lenses (a reflection card with the circle). `L (8.2, 0.62, 6.0) a -150 e 0 r 0.45`, fov 36.
- move: push 12 %.
- act: Daniel face blank -> shock (he gets it).

**29b** · at 'Always' (≈ 87.96) · 1.23 s
- comp: ground level at the post's ring, the leash running out from the lens to Biscuit, who runs around the camera; the leash stays the same length
  as he sweeps (the camera pans with him around the post). `L (19, 0.5, 12) a -120 e 4 r 0.7` panning a -120 → -40.
- move: pan 80° around the post (fast, linear), roll +3°.
- act: Biscuit trot at 4.1 the whole time.
- why: "always ten steps": the distance never changes.

**29c** · at 'post' (≈ 89.19) · 0.68 s · **CRASH**
- comp: the post, frontal, low: its brass ring, the clip. `L (19, 0.6, 12) a 150 e 0 r 1.6`, fov 38.
- move: **CRASH** 40 % on "post".
- sfx: `zoom`, `leash` ring rattle (post in frame).
- why: the post = the pole. Match cut next.

### Line 30 — "I grabbed his leash and dragged Benji toward the clock." (≈ 89.87-92.67)

**30a** · at start "I" (≈ 89.87) · 1.16 s
- comp: Daniel at the post unclipping the leash from the ring AND from Biscuit's collar; Biscuit sits and licks his face. `L (19, 0.8, 11.6) a 170 e 0 r 2.0`, fov 42.
- move: push 10 %.
- act: Daniel `crouch` hands working the clip, face angry (focused); Biscuit `sit`, tail wag.
- sfx: **`leash`** clip unclick (in frame), Biscuit `pant`.

**30b** · at 'dragged' (≈ 91.03) · 1.13 s
- comp: on the street, low frontal from the west: Daniel dragging Benji backward under the arms toward camera (toward the square), the leash over
  his shoulder; the lit pole looms behind the camera (shot reversed: we see the empty street behind them and the crowd's far torches).
  `L (0, 1.0, 4.0) a -95 e -6 r 3.4`, tracking with them, fov 46.
- move: push 10 %.
- act: `drag` rig: Daniel face angry (effort), Benji face worried, cast leg sliding (the dial is behind the camera here: no tick).
- sfx: `pant`, scrape of the cast on asphalt.

**30c** · at 'clock' (≈ 92.16) · 0.69 s
- comp: reverse long lens over their heads toward the pole: the four-dial head huge and close now, dial 11:55. `P (-6, 1.4, 4.0) -> L (-17, 5.6, 2.8)`, fov 28.
- move: push 15 %.
- sfx: `tick` (dial in frame).

### Line 31 — "At 11:56, I tied the middle of the leash to the clock pole." (≈ 92.85-96.50)

**31a** · at start "At" (≈ 92.85) · 1.65 s
- comp: dial CU, south face, **11:55 → 11:56** on "11:56". `L (-17, 6.0, 2.1) a 180 e -4 r 2.0`, fov 36.
- move: push 8 %.
- sfx: **`clunk`** on "11:56" (dial in frame).

**31b** · at 'tied' (≈ 94.50) · 1.30 s
- comp: CU at the plinth: Daniel's hands folding the leash in half (brass middle ring at the fold), wrapping it twice round the column just above
  the plinth (y 0.75) and pulling the knot. `L (-17, 0.8, 2.25) a 170 e 8 r 1.0`, fov 36.
- move: push 12 %.
- act: Daniel's arms `hold`+small loops; the middle ring sits on the column front; on "middle" the 5|6 band seam is centred in frame.
- sfx: `leash` webbing rub, knot tighten.
- why: **"the middle"** must be readable: five bands left, five right.

**31c** · at 'clock' (≈ 95.80) · 0.88 s
- comp: low angle up the column from the knot to the dial (11:56) and the bell crown. `P (-16.6, 0.3, 2.0) -> L (-17, 5.8, 2.8)`, fov 48.
- move: push 10 %, roll +2°.
- why: the leash and the clock in one frame.

### Line 32 — "Benji held one end, pulled tight." (≈ 96.68-98.73)

**32a** · at start "Benji" (≈ 96.68) · 1.34 s
- comp: Benji sitting at B5 (-19.05, 0, 2.8) facing the pole, cast leg out, winding his end of the leash round his fist; the pole and the town hall behind
  in a south-side frame. `L (-19.05, 0.9, 2.8) a 210 e -4 r 2.2`, fov 42.
- move: push 8 %.
- act: Benji `sit`, ArmR `hold`, face grin (he understands too).

**32b** · at 'pulled' (≈ 98.02) · 0.89 s · **CRASH**
- comp: along the leash at ground level from the knot to Benji's fist: the leash snaps straight and taut. `L (-18.0, 0.55, 2.8) a -95 e 2 r 1.2`, fov 40.
- move: **CRASH** 30 % on "pulled".
- sfx: **`leash`** snap taut (in frame).

### Line 33 — "I walked around the pole with the other end and sat." (≈ 98.91-101.29)

**33a** · at start "I" (≈ 98.91) · 1.74 s
- comp: **top-down** over the pole (head in the centre, bell in the foreground of the lens): Benji's half of the leash a straight spoke west; Daniel
  walks round the pole carrying the other half until it is a straight spoke east. `P (-17, 11, 2.85) -> L (-17, 0, 2.8)`, up = +Z (town hall at the top), fov 46.
- move: push 8 %, roll -4° (the frame turns as he walks, like a hand).
- act: Daniel `walk` along an arc r 2.05 from the south side to the east side (0.6 speed), face angry (focused).
- light: the four dials light the cobbles in a warm cross pattern.

**33b** · at 'and' (≈ 100.65) · 0.82 s
- comp: south-side wide two-shot: Benji at B5 west, Daniel at D5 east, the pole exactly between them, the town hall centred behind. `L (-17, 1.6, 2.8) a 180 e 4 r 7.5`, fov 46.
- move: push 6 %.
- act: Daniel `sit` on "sat", leash taut; both faces neutral, breathing.
- why: the composition of the climax, symmetrical.

### Line 34 — "Five steps for him. Five steps for me." (≈ 101.47-103.79)

**34a** · at start "Five" (≈ 101.47) · 1.31 s
- comp: ground level along Benji's half, the lens at the knot: five white bands receding to his fist; Benji's face at the end, in focus. `L (-18.0, 0.45, 2.8) a -88 e 4 r 1.4`, fov 40.
- move: push 10 % (the five bands pass, one per word beat).
- act: Benji face grin -> neutral.

**34b** · at 'Five' (2nd, ≈ 102.78) · 1.19 s
- comp: the mirror shot along Daniel's half: five bands to Daniel's fist and his face; the dial at **11:59** and the bell in the top of frame.
  `L (-16.0, 0.45, 2.8) a 88 e 8 r 1.4` with a tilt so the head enters the top, fov 44.
- move: push 10 %.
- act: Daniel face worried; on "me" the dial clunks to 11:59.
- sfx: **`clunk`** on "me" (dial in frame).
- why: equal, and countable.

### Line 35 — "At midnight, the hand stopped between us." (≈ 103.97-106.33) — BELL PLAN strikes 1-3

**35a** · at start "At" (≈ 103.97) · 1.01 s
- comp: low angle from the cobbles between the two kids, looking up the column: Daniel's and Benji's profiles at the frame's lower corners, the
  dial and **the bell** at the top. `P (-17, 0.35, 1.9) -> L (-17, 5.8, 2.8)`, fov 54.
- move: push 8 %.
- act: dial 11:59 → **12:00** on "midnight"; both kids look up (`look`), faces terror.
- sfx: **`clunk`** + **`pole_bell` strike 1 on "midnight"** (bell in frame, swinging).

**35b** · at 'hand' (≈ 104.98) · 0.95 s
- comp: high side angle (from the south-east, above the kids): the south dial's minute hand peels off and the iron arm unfolds straight down
  toward the gap between them; the bell swinging in the crown above. `L (-17, 3.5, 2.8) a 150 e 22 r 6`, fov 46.
- move: push 10 %.
- act: arm `ext` 0 → 0.9 down to y 1.3; claw open.
- sfx: **strike 2 on "hand"** (bell in frame), **`iron`** under it (arm in frame); **strike 3 on "between"** if it falls before the cut.

**35c** · at 'between' (≈ 105.93) · 0.58 s
- comp: **top-down** from above the crown: the bell big in the foreground (centre), the claw below it, hovering exactly over the midpoint, the two
  kids at the frame's left and right edges. `P (-17, 10.5, 2.85) -> L (-17, 0, 2.8)`, up = +Z, fov 50.
- move: push 6 %.
- act: claw stops dead on "between" (spring overshoot 0.05).
- sfx: strike 3 here if "between" lands after the cut (bell in frame either way).
- why: "between us": the claw, the midpoint, both kids, one frame.

### Line 36 — "It swung to Benji. It swung to me." (≈ 106.51-108.71) — strikes 4-7

**36a** · at start "It" (≈ 106.51) · 0.58 s
- comp: low behind Daniel's shoulder (soft, frame-right) toward Benji, the arm above swinging toward him, the bell crown in the top-left.
  `L (-18.0, 2.2, 2.8) a 75 e -14 r 3.8`, fov 50.
- move: pan 10° left with the swing, roll -2°.
- act: claw `sway` → -0.6 (toward Benji), stops 0.35 from his face.
- sfx: **strike 4 on "It"** (bell in frame), `iron` creak on the swing.

**36b** · at 'Benji' (≈ 107.09) · 0.75 s
- comp: below Benji's chin looking up: his face lit by the gilt claw inches away, the bell above in the frame top. `L (-18.9, 1.6, 2.8) a -120 e -30 r 1.6`, fov 52.
- move: push 12 %.
- act: Benji face terror -> sets his jaw (neutral), does NOT let go of the leash.
- sfx: **strike 5 on "Benji"** (bell in frame).

**36c** · at 'It' (2nd, ≈ 107.84) · 0.59 s
- comp: the mirror of 36a: low behind Benji's shoulder toward Daniel, the arm swinging across. `L (-16.0, 2.2, 2.8) a -75 e -14 r 3.8`, fov 50.
- move: pan 10° right, roll +2°.
- act: claw `sway` → +0.6.
- sfx: **strike 6 on "It"**, `iron`.

**36d** · at 'me' (≈ 108.43) · 0.46 s
- comp: below Daniel's chin: the claw open in front of his glasses (reflected in both lenses), the bell top of frame. `L (-15.1, 1.6, 2.8) a 120 e -30 r 1.5`, fov 52.
- move: **CRASH** 25 % on "me".
- act: Daniel face terror, squeezes his eyes shut (face sleep for 6 frames) then opens (shock).
- sfx: **strike 7 on "me"** (bell in frame).

### Line 37 — "It only takes the one who's closest." (≈ 108.89-110.71) — strikes 8-9

**37a** · at start "It" (≈ 108.89) · 1.12 s
- comp: **top-down** again (as 35c, a touch higher): the claw swinging left-right in ever smaller arcs over the midpoint, like a compass needle
  that can't settle; the two kids and the two taut halves of the leash form one straight line through the pole. `P (-17, 11.5, 2.85) -> L (-17, 0, 2.8)`, fov 48.
- move: push 8 %, roll +2°.
- act: claw `sway` = 0.45·sin(9t)·decay.
- sfx: **strike 8 on "takes"** (bell in foreground), `iron` creaks per swing.

**37b** · at 'closest' (≈ 110.01) · 0.88 s · **CRASH**
- comp: side-on at claw height, the claw tip quivering exactly at the midpoint; Benji soft at frame-left, Daniel soft at frame-right, the bell
  crown top-centre. `L (-17, 1.5, 2.8) a 180 e 25 r 3.0`, fov 44.
- move: **CRASH** 35 % on "closest".
- sfx: **strike 9 on "closest"** (bell in frame), `zoom`.
- why: the rule, applied: no closest.

### Line 38 — "And there wasn't one." (≈ 110.89-111.85) — strikes 10-11

**38a** · at start "And" (≈ 110.89) · 1.14 s
- comp: wide south-side two-shot (as 33b but lower, e -6), the pole, the bell, the arm hanging still with the claw between them; the dial glow
  on both faces. `L (-17, 2.5, 2.8) a 180 e -6 r 7.0`, fov 50.
- move: push 6 %.
- act: claw dead still; Benji and Daniel look at each other across it (lookAt each other), faces shock -> neutral.
- sfx: **strike 10 on "And"**, **strike 11 on "one"** (bell in frame both times).

### Line 39 — "On the twelfth bell, it went back up empty." (≈ 112.03-114.28) — strike 12

**39a** · at start "On" (≈ 112.03) · 1.28 s
- comp: **the signature shot**: extreme low angle at the column looking straight up into the swinging pole bell (crown arches framing it, stars
  beyond, the dial edge glowing in the bottom of frame). `P (-16.75, 5.4, 2.55) -> L (-17, 7.6, 2.8)`, fov 56.
- move: no push (the bell swing is the motion), roll 2°.
- act: PoleBellPivot big swing (0.55 amplitude), clapper lag.
- sfx: **strike 12 on "twelfth"** (the longest tail of the night, + `boom` low under it).

**39b** · at 'back' (≈ 113.49) · 0.97 s
- comp: low wide from the south: the arm retracting up into the dial, the claw opening as it rises: **empty**; the kids small below, still holding
  the leash. `L (-17, 3.5, 2.8) a 170 e -10 r 8`, fov 48.
- move: **pull** 10 %.
- act: arm `ext` 0.9 → 0 by "empty", claw `open` 1, the minute hand re-seats at XII (12:00 → 12:01 on the cut out).
- sfx: `iron` reversed + `clunk` as it seats (dial in frame).
- why: "empty": shown with the open claw.

### Line 40 — "Benji grinned. 'Took you long enough.'" (≈ 114.46-116.49)

**40a** · at start "Benji" (≈ 114.46) · 1.08 s
- comp: chest-up on Benji at B5, low, the dial (12:01) behind him. `L (-19.05, 1.0, 2.8) a 220 e -8 r 1.8`, fov 42.
- move: push 10 %.
- act: Benji face neutral -> **grin** on "grinned".

**40b** · at 'Took' (≈ 115.54) · 1.13 s
- comp: OTS from behind Benji (soft head left) onto Daniel across the pole, who lets out a breath and laughs. `L (-15.0, 0.9, 2.8) a -70 e 0 r 4.5`, fov 38.
- move: push 8 %.
- act: Benji face talk; Daniel `relief` -> `laugh`, face happy.
- why: Benji knew (the miracle page) and waited for Daniel to see it.

### Line 41 — "On his back, I was always exactly as far from the clock as he was." (≈ 116.67-120.51)

**41a** · at start "On" (≈ 116.67) · 1.22 s
- comp: memory (warm push of the night grade, slight vignette): the line-12c frame again, side-on tracking, Benji running with Daniel on his back,
  both heads in one column. `L trk friend [0, 1.6, 0] a 170 e -4 r 4.2`, fov 48.
- move: push 8 %.
- act: Benji `piggy`+`run`, Daniel `piggy`.

**41b** · at 'always' (≈ 117.89) · 1.63 s
- comp: the book insert again (MORNING LIST spread, wider): seven columns MON..SUN, BENJI and DANIEL on adjacent rows with the SAME number in
  every column (408 | 408, 411 | 411, 407 | 407 ...), Benji's finger underlining the pairs. `P (-16.6, 2.0, 10.6) -> L (-17.0, 1.4, 10.0)`, fov 38.
- move: push 12 %, pan 4° down the columns.
- why: **the twist paid**: the clue from 7d and 16b, now obvious.

**41c** · at 'clock' (≈ 119.52) · 1.17 s
- comp: **top-down** over the street at night: the pole at frame-top, a single faint lamp-glow ring centred on the pole passing through Benji-with-Daniel
  running piggyback (one dot = two people), then the crowd around them at other radii. `P (-2, 22, 3.5) -> L (-6, 0, 3.5)`, camera up = -X (the pole at the top of frame), fov 50.
- move: push 10 %.
- act: the piggy pair `run` across the frame.
- why: "as far from the clock as he was": one radius for two.

### Line 42 — "He wasn't carrying me to be fast." (≈ 120.69-122.56)

**42a** · at start "He" (≈ 120.69) · 1.22 s
- comp: memory, the town limit, low: kids sprinting past, Benji jogging steadily with Daniel, not trying to win, the line ahead. `L (144, 1.3, 4) a -120 e -6 r 5.5`, fov 46.
- move: pan 8° right with them.
- act: kids `run` 1.2 overtaking; Benji `piggy`+`walk` 1.0, face grin; Daniel face happy.

**42b** · at 'fast' (≈ 121.91) · 0.83 s
- comp: low behind them: they reach the line LAST, the whole row already sitting. `L (146, 1.2, 4) a -60 e -4 r 4.5`, fov 44.
- move: push 6 %.
- why: speed was never the point.

### Line 43 — "He was carrying me to be even." (≈ 122.74-124.26)

**43a** · at start "He" (≈ 122.74) · 1.14 s
- comp: close side profile of the two heads (13b frame), Benji glancing back over his shoulder at the far lit dial, measuring. `L (148.2, 2.0, 3.6) a -95 e 0 r 1.7`, fov 36.
- move: push 8 %.
- act: Benji `look` back toward the clock, face neutral (knowing); Daniel face happy, unaware.

**43b** · at 'even' (≈ 123.88) · 0.56 s · **CRASH**
- comp: hard match cut to the present: top-down on the pole with the two kids on the taut leash, one straight line. `P (-17, 9, 2.85) -> L (-17, 0, 2.8)`, fov 46.
- move: **CRASH** 30 % on "even".
- sfx: `hit` on the cut.
- why: "even" = the leash geometry = the piggyback.

### Line 44 — "Now the whole town sits around the clock, every leash the same length." (≈ 124.44-128.01)

**44a** · at start "Now" (≈ 124.44) · 1.46 s
- comp: a later night: high crane over the square: the whole town sitting in a perfect ring around the pole, each person holding a leash tied to
  the column, leashes like spokes of a wheel. `L (-17, 0, 2.8) a 160 e 48 r 20`, fov 46.
- move: push 10 %, pan 6° right.
- act: 30 crowd `sit` at radius 6.15 (15 steps, every leash identical: 15 bands), small talk (`talk` faces, a few `laugh`), kids in sneakers, Biscuit
  lying in the middle by the plinth. Pell and the baker are NOT in the ring (nobody it takes comes back).
- props: 30 `leash` instances (length 6.15, colours varied, same bands), a ring collar on the column at y 0.75.
- light: the four dials + lamps, warm.
- sfx: `murmur` (crowd in frame), crickets.

**44b** · at 'clock' (≈ 125.90) · 1.04 s
- comp: low from a seated kid in the ring (crowd_09's shoulder soft in the foreground), up past the spokes to the dial at **12:00** and the bell.
  `P (-11.3, 0.6, 2.2) -> L (-17, 6.2, 2.8)`, fov 46.
- move: push 8 %.
- act: the bell swings once; the minute hand twitches and stays on the dial.
- sfx: **`pole_bell` single strike on "clock"** (bell in frame), no `iron`.

**44c** · at 'leash' (≈ 126.94) · 1.25 s
- comp: ground level along the ring: a row of leashes running in from the edge of frame to the pole, all taut, their white bands lined up like
  rungs. `L (-17, 0.4, 2.8) a 200 e 4 r 6.5`, fov 40.
- move: pan 10° along the ring, roll +2°.
- why: "the same length", countable.

### Line 45 — "In this town, nobody is the closest anymore." (≈ 128.19-130.80)

**45a** · at start "In" (≈ 128.19) · 0.98 s
- comp: **top-down** straight over the clock head: the town as a perfect wheel round the dial, the dial at 12:00 in the centre (an echo of 0c).
  `P (-17, 30, 2.85) -> L (-17, 0, 2.8)`, up = +Z, fov 44.
- move: **pull** 12 %, roll +3°.
- why: callback of the opening frame (0c), now ordered.

**45b** · at 'nobody' (≈ 129.17) · 1.81 s
- comp: the south dial, frontal, warm: the minute hand clicks on to **12:01** and stays; the bell crown still. `L (-17, 6.1, 2.1) a 180 e -4 r 2.6`, fov 38.
- move: push 8 %.
- sfx: `clunk` on "anymore" (dial in frame), crickets.
- why: the clock takes nobody; time just moves on.

### Line 46 — "Except Benji and me. To each other." (≈ 130.98-133.31)

**46a** · at start "Except" (≈ 130.98) · 1.63 s
- comp: in the ring, Daniel and Benji sitting side by side, SHOULDER TO SHOULDER (their two leashes side by side), Benji's cast covered in the
  town's signatures, his arm around Daniel. Chest-up from the front (camera between the spokes). `L (-17, 0.9, 8.95) a 170 e -4 r 2.6`, fov 40.
- move: push 8 %.
- act: Benji `sit`, face grin; Daniel `sit`, face happy, leans his head on Benji's shoulder on "me".

**46b** · at 'To' (≈ 132.61) · ~1.7 s (to the end)
- comp: low side-on two-shot, the dial glowing above them in the top of frame, the rest of the ring soft; end on the two heads together.
  `L (-17, 1.0, 8.95) a 110 e -6 r 2.2`, fov 42, then hold the last 0.6 s.
- move: push 10 %, roll +1°.
- act: Benji ruffles Daniel's hair on "other", both laugh (`laugh` upper).
- sfx: crickets, the music swells and ends.
- why: callback: "closest" now means love. Ends on the two friends.

---

## 7. Sound cues (new ids for `src/audio.py`)

| id | what | source on screen |
|---|---|---|
| `pole_bell` | the clock pole's own bell: `bell(f=294, d=3.2)` brighter and smaller than the town-hall bell; strike 12 gets d 5.5 + `boom` | PoleBell, swinging |
| `clunk` | minute hand jumping one minute: a metal click + low thunk (0.15 s) | a dial |
| `tick` | existing `tick()` | a dial |
| `iron` | the arm unfolding: ratchet clicks (click() train 18 Hz) over `creak(lo=90, hi=600)` + a metallic ring | the arm |
| `clamp` | the claw closing: two iron clanks 0.06 apart + cloth | the claw |
| `bark` | one happy dog bark (synth: band-passed noise burst + pitch drop) | Biscuit |
| `pant` | dog / kid panting loop | Biscuit or Daniel |
| `alarm` | digital alarm beeps 2 kHz, 2 × 0.12 s | the alarm clock |
| `bike` | freewheel ticks; crash = metal scrape + bodyfall | the bike |
| `splat` | pie landing face down (wet thud) | the pie |
| `leash` | webbing snap / clip click / ring rattle | the leash, the post |

Ambience: `night` for all night lines; `day` 5, 8-11, 22; `room_night` 6, 12a; `fog` 19. Music (user track) ducked as FORMAT.md; drop the music
to -6 dB from line 35 to 39 so the twelve strikes carry, back up on line 40.

---

## 8. Planted clues (each must read on screen)

| Clue | First (innocent) | Again | Payoff |
|---|---|---|---|
| The hand grabs ONE person | 1b (one figure, empty street) | 17c, 18c (one each night) | 36-38: two equal people, it can't pick |
| Steps measured from the pole, heel-to-toe | 7b, 7c | 20a, 18d (chalk 380) | 34a/b (5 + 5 bands) |
| BENJI and DANIEL always the same number | 7d (book) | 16b (Benji's finger) | 41b (every column equal) |
| Biscuit's leash = exactly ten steps (bands) | 10a, 10b | 31b (the middle ring) | 34 (five each) |
| Biscuit's circle around the post | 9c, 11a, 11b | 28b, 28c (same frame), 29b | 30a (he takes the leash), 33a top-down |
| Benji carries Daniel, heads together | 4b, 12c | 13a, 13b, 15c (one dot) | 41a, 41c, 43a/b |
| Twins back to back = equal distance | 19a, 19c (top-down) | 20b (20 / 20, MIRACLE) | 21 (Benji studies it), 40 (he knew) |
| The "miracle" page | 20b | 21a/b | 40b, 41b |

---

## 9. Set dressing checklist per location (new props in bold)

- **Square**: cobble plaza, **clockpole**, four corner lamps, benches, planters, postbox, pigeons, notice board with three new posters:
  "CLOSEST LIST POSTED DAILY", "SNEAKERS ON BY 11", "RUN TO THE LINE — 11:30"; boarded $1 houses with **sign_sale**.
- **Daniel's house**: house_a x 8, front porch bulb, his bike (line 4 on), welcome mat, **side porch deck**, **porch post** with brass ring,
  **dirt ring decal**, Biscuit's bowl + ball, **leash**, Benji's bike leaning on the fence (12-22), the crashed bike in the grass (22c-30).
- **Street east / country road**: road extension, verges, lamps, pines, **TOWN LIMIT** line + sign, two torches; Pell's spot under lamp x 62..70.
- **Bedroom**: bed, nightstand, **alarm_clock**, photo frame (piggyback at six), glasses on the nightstand, window card with the far lit pole.
- **Props on people**: **ledger** (mayor), pencil, **walker** (Pell), **baker hat** + **pie** (baker), **cast** (Benji from 22c), glasses as a separate
  prop for 25c only, pyjama tints for 6-8 crowd in race shots, flashlights for 3 kids (cylinder + spot cone, optional).

---

## 10. Implementation notes for the scene author

1. Write `SUB` lists exactly in this order with `at: '<word>'`. `lineWordTime` strips everything but [a-z0-9'] on both sides, so
   `at: '11:30'` matches the token "11:30" (key "1130") and `'sat'` matches "sat." (line 33). Same for the clunks on 11:40 / 11:50 / 11:56.
2. All actions (bell strikes, clunks, claw sway, face changes, the alarm, pie splat) are scheduled with `lineWordTime(i, word)` inside the shot
   functions, never with absolute times.
3. Clock: one `clockAt(i, lt)` → {h, m} per line from §3, shared by all four dials; the minute jump uses the word time of the named minute.
4. Hand rig: build once (28 links + claw), re-aim per shot with a CatmullRom from the hub of the dial facing the target; hide when `ext = 0`.
   Long reaches (17, 18, 3) keep the links above the roofs (apex y = 18 + 0.08·d). Keep the link count fixed (frame time).
5. Crowd: NC 36 is enough; the edge shots use ~30 seated/standing + 4 runners; the final ring uses 30. Twins = two clones of crowd_38.
6. Frame-time budget (< 1.3 s at 1080x1920): the lake reflector off saves a pass; the extended road and pines are instanced; the dial glow and
   torches are emissive + the existing lamp halo/pool system (no extra shadow-casting lights). The midnight square uses at most 4 point lights
   (dials share one), as in the lake's lamp system.
7. Preview: stills at 270x480 via `src/preview.js` for every sub-shot first frame; check the twelve bell strikes have the bell in frame
   (sample a still at each strike word).
