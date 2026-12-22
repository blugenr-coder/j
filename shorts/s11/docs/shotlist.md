# "MIA'S GUARDS" (s8) - director's shot list, in the lake grammar, with the camera zoomed out

> **The law for this cut is s7 "THE CLAW"** (`../s7/out/s7_final.mp4`, sheets `../s7/out/sheet_1..3.jpg`, `../s7/docs/shotlist.md`),
> which is the lake as boat2 rebuilt it (`docs/FORMAT.md`, `docs/LAKE_STYLE.md`, `docs/ENGINE.md`): low angles looking up,
> over-the-shoulder shots, low side keys with bloom, dramatic practicals, the Reflector water (here: **the black night floor**),
> one-word captions, spring pose-to-pose acting, cuts on words, linear push-ins, crash zooms only on story words, Creator-Store-style
> dressed sets, Daniel's glasses on every face.
>
> **The zoomed-out camera (kept from s7):** about **50 % farther from the subject than boat2, with the SAME lens** (authored fov
> 22-44 here, median 40; never wider than 44). **Median head ~13-15 %** of the frame height, close-ups **<= ~20 %**, **3 extreme
> close-up inserts** (21 Mia's hand at the bed edge, 29a the last sneaker sinking, 41b the open hand), faces that matter **>= ~8 %**,
> wides where the place matters (the hall is the place). Every distance below is AUTHORED in the sub-shot; **`PULL` stays at 1**.
>
> **Hard rule from the user: if a sound comes from an object, that object is on screen when it sounds.** Every object cue in the
> "sound" lines names the sub-shot where its source is in frame; if an author moves a cut, move the cue with it or drop it.
> Non-diegetic cues (`sting`, `zoom`, `drone`, `boom`, `swell`, `whoosh`, `tick1`, `chime`, the music) can go anywhere.
>
> **The voice is a PLACEHOLDER** (Piper `en_US-ryan-high`, 4.2 words/s, `build/timing.json`, total 101.97 s). The user will record
> `../stories/r4/c_6/ELEVENLABS.txt` and the main session re-times. Every cut below is a WORD (`at:`), every cue a word, a cut or a
> line fraction (`H.W`, `H.sub`, `H.subTag`, `H.at`, `H.crashT`); the seconds in this file are only for reading. The real voice
> will be slower than Piper, so every shot will grow (the medians below are the Piper ones).

**Numbers of this cut** (computed by `/tmp/claude-0/s/949951425115/scratchpad/s8/sl/gen.py` from `build/timing.json`, with
`buildSubs()`'s rule): **87 sub-shots** over 103.57 s · median **1.22 s**, mean 1.19, p10 0.75, p90 1.60,
min 0.38 (32b, see its note), max 1.98 (lake: median 1.25, p10 0.67, p90 2.17; s7: 1.23) · moves: push 74, crash 5,
track 5, pan 2, pull-out 1 · roll on 12 subs · lens below the eyes on 42 subs, top-downs / high
downs 8, OTS 8 · **ECU inserts 3**.
**Head-size targets** (authored, at mid-shot, from fov + r; 63 sub-shots with a face as subject, 74.9 s): median **13 %**
(time-weighted 13 %, p25-p75 10-14 %); Daniel as the subject (33 subs): median **13 %**; over 20 %: **0.0 s**;
under 8 %: 9.6 s, all deliberate wides (6a the neighbour on the fridge, 11a Mia laying the line, 16c / 20b Mia far down the black hall,
27a / 31a OTS down the hall, 33b / 34a the gap), each next to a readable face. No face as subject: 28.7 s (inserts, the floor, the
hall, the guards: the lake had 43 %). Daniel readable (his face): 36.2 s = 35 % of the running time, plus 15.6 s
(15 %) partly in frame (OTS, back, far, from above).

How to read an entry (as s7's list):

- **cut @ word (t)**: the sub-shot starts one frame before that word (`word.s - 0.04`); a line's first sub-shot starts at
  `start - 0.05` (line 0 at 0). The last sub-shot runs to the next line's start; line 41 runs to `TOTAL = total + 1.6`
  (= 103.57) with the 1.2 s fade. In the act files write `at: 'word'` exactly as cited (case and punctuation ignored), with
  `'word#n'` (0-based) for a repeated word; `u0.41` (41c only) is a line fraction (`at: 0.41`), used because 41c starts after the last word.
  Never type seconds.
- **size / head**: the shot class (ECU >= 38 % head, CU 22-38, MCU 13-22, MS 7-13, FS 3.5-7, WS < 3.5: LAKE_STYLE §3) and the
  **target head height %** at mid-shot for the face that is the subject (`dan` 0.46 u head mesh, `mia` 0.41, `mom` ~0.55, `dad` ~0.58,
  `nbr` ~0.58, `kid` ~0.44: Daniel's measured head scaled by each avatar's meta height). Most of this film is MCU/MS on the border
  (13-15 %), which is exactly the zoom-out. "insert" = a prop or place with no face.
- **cam**: `fr UP / LIV / KIT` = frame-local coordinates (§0.1). `L` = look-at point, `x.head` = the head centre (standing: feet + 1.81
  Daniel, + 1.62 Mia; kneeling on a bed ~ +1.25 over the mattress; sitting ~ +1.2 over the seat). `P (x, y, z)` = camera position;
  `arel` = yaw relative to the subject's facing (0 = in front of the face); `e` = elevation (negative = below the eyes); `r` = the lens
  distance to the subject's head (the head % is computed from it); `fov` = vertical lens. `trk` = the look-at follows a character.
  Every lens is placed by hand against the map in §0.1 so nothing stands between the lens and the subject; the entry says why where
  it is not obvious, and which wall node is hidden.
- **move**: linear over the sub-shot: `push n %` (image scale), `PULL-OUT`, `track`, `pan`, `tilt`, `roll [d0, d1]`, `CRASH k` (zoom
  factor k over 0.22 s at the cut or at `crashAt`, then hold: 0.25 turns a 14 % head into ~17.5 %).
- **in frame / act / faces / props**: who is visible, the clip or pose, the face key (engine keys; `f_<file>` for faces/; Daniel
  always through his `dg_*` glasses versions), and the asset names exactly as `docs/ASSETS.md` (`gd_*` new models, `av8_*` derived
  avatars, lake / boat2 / s7 GLBs). Faces marked "ASSETS 5.12" do not exist yet; each gives its fallback.
- **reads**: what the viewer must understand from this shot on ONE watch. If a shot does not deliver its "reads", it is wrong,
  however good it looks.

Line numbers are **0-based** (timing.json `i`, the act files). `docs/SCRIPT.md` numbers them 1-42 (SCRIPT #1 = line 0 here);
`docs/ASSETS.md` §3 gives both ("# (i)"). **Acts: act1 = lines 0-13, act2 = 14-27, act3 = 28-41.**

---

## 0. Global direction (applies to every shot)

1. **Lens and distance (THE zoom-out).** Same lenses as boat2 / s7: inserts and long-lens beats 22-38, faces 40, two-shots, moving
   shots and places 44. Never wider than 44. The distance does the zooming out: `r = h_mesh / (2 h tan(fov/2))`:

   | fov | 20 % (largest CU) | 16 % | **14 % (default)** | 12 % | 10 % | 8 % (minimum for a face) |
   |---|---|---|---|---|---|---|
   | 36 | r 3.5 | r 4.4 | r 5.1 | r 5.9 | r 7.1 | r 8.8 |
   | 40 | r 3.2 | r 3.9 | r 4.5 | r 5.3 | r 6.3 | r 7.9 |
   | 44 | r 2.8 | r 3.6 | r 4.1 | r 4.7 | r 5.7 | r 7.1 |

   (Daniel. Mia: x 0.89. Mom x 1.2, Dad / the neighbour x 1.26.) boat2's faces sat at r 2.3-3.5; here they sit at **r 3.8-5.5**.
   Keep the head centre at 0.30-0.45 H from the top, out of the caption band (0.60-0.72 H); hands and props that carry a beat
   (10b, 41a-b the hands, 29a the sneaker) sit at 0.40-0.55 H, never under the caption.
2. **Where the lens stands (nothing blocks it).** The hall is 4.4 u wide and 16 u long, so the zoomed-out distances only fit along
   its axis or from outside a hidden side wall. The stations (local coords of `fr UP`, §0.1):
   - **W (Daniel's end)**: over his bed or just inside his doorway (x -5.6 .. 0.6, y 2.3-4.4), looking +X down the hall: the POV,
     the long wides, OTS from his bed. A lens over his bed must stay above the duvet (y > 1.3) and, behind the headboard (x < -4.3),
     above y 2.6.
   - **E (Mia's end)**: in the hall over the water at x 11-14.6 looking -X at Daniel (front of him, the moon on his left cheek, his warm
     doorway behind him), or over Mia's bed (x 17-21, y 2.5-2.9; behind her headboard at x 20.3 above y 2.6) looking -X through her
     doorway (OTS from Mia). A lens in the hall looking +X into her room must see through the doorway opening (z -0.9..0.9, y < 3).
   - **S (side)**: z +4.6..+6.8 outside the hall's +Z wall, with ONLY the `HallWallR_0/1/2` segment behind the lens hidden (and,
     with `HallWallR_0`, Daniel's open door slab that rests against it). Looking -Z, it sees the moon window wall behind the subject.
     **Never hide `HallWallL_1`** (the window wall). The near floor in frame is inside the hall (lens y <= 2.2 at z <= 6.8 keeps the
     bottom ray inside the walls).
   - **Top (T)**: `HallCeiling` hidden, y 7.6-22.5; the lens sits a little to -X of the look point, so the frame's up is +X and Mia's
     door is at the top of the frame (the long axis runs up the 9:16 frame).
   - The hall pendant `in_ceiling_lamp` at x 8 hangs to y ~4.6: the long rays at y 3.4-4.6 near x 8 are checked in each entry.
   - **Bedrooms**: inside, never behind a wall; room corners behind the bed heads (x -6..-10 / 21..26) and beside the beds (|z| 2-5.5).
   - **LR / NK**: inside the room with `WallFront` hidden (0b is the one exception: OUTSIDE the LR front wall, which is then shown, looking
     in through its window glass).
   Check every shot with `measure.js` (occlusion ray to every head) and LOOK at stills at FRAC 0.2 / 0.5 / 0.8.
3. **Angles.** People from below the eyes (lens 0.3-1 u under the head) unless the entry says otherwise. High angles and top-downs are
   for the floor, the line of guards and the gap (1b, 8b, 11c, 18b, 24a, 32c, 34a, 38a-b, 41c). OTS / near-far two-shots replace "two
   small people side by side".
4. **Moves.** Linear push-ins 4-12 % on most shots; CRASH 0.2-0.25 only on "No" (15), "DANNY" (18), "STOP" (22), "Two" (29), "GUARDS"
   (30); tracking with the hops (5b, 13b, 26a, 35a, 39a); pans with a 1.5 deg roll for the two "camera swings behind Daniel" (10b, 41a);
   one pull-out (1b, "nobody comes back up"). No shake.
5. **Light** (§0.2): the palette changes every few lines: **sunset** (0, 2, 16, 41), **evening / dusk gold** (9-12, 14-15, 40), **moonlit
   night** (1, 3-6, 16c, 19-38), **sunrise** (6b, 13, 39a), **day / morning** (7, 39b), the **nightlight** (8, 17) and the **dark** (18, 21,
   27, 30b-31a, 33a, 36-37). Story looks for `sets.js` `LOOKS` (all hemi <= 1.1, crushed blacks: the floor must stay truly black):
   - **`sunset`**: the sun on the horizon (`dusk` sky with a hot orange band), key 0xffa060 ~2.4 very low through the windows, every
     `Window` glow forced on; the floor lamp `in_lamp_floor` lit in the LR.
   - **`evening`**: warm orange light low through the hall window (key ~2.0, 12 deg up), hall sconces `HallSconceA/B` lit warm, golden
     dust; long guard shadows.
   - **`moonhall`**: night; a cool `#a8bce8` moon spot through the hall window aimed down at x 6-9 (the hero patch: the last shoe and
     the duck land there), a faint additive shaft card; the hall otherwise deep blue; the engine moon placed outside the window (high,
     -Z side) so the Reflector glint lands in the hall; **Daniel's bedside lamp `in_lamp_table` stays lit all night** (16-38): its warm
     spill through his door is the warm practical at his end (`prac`), the moon the cool one in the middle; Mia's end is dark after 17.
     In the LR the same look comes through the front windows (+ the TV's blue flicker in 3-4); in the NK through the sink window
     (+ a warm hood lamp, and the fridge's own light in 5b).
   - **`dark`**: Mia's room after the nightlight dies: only the hall's moon spill through her door (a cold rectangle across her bed)
     + her own window's faint moon; faces keyed by that spill (lenses that look at her face stand on the door side), `CUR.fill` 0.5-0.7
     where a face must read.
   - **`sunrise`**: `morning` with the `dawn` sky, pink-gold key very low through the window, dust in the shafts.
   - engine **`office`** (7, bright day), **`morning`** (39b), **`indoor`** (8, 17: the nightlight as `prac`), **`dusk`** (the 16a drain).
6. **The black floor** (the KEY visual, ASSETS 5.2): glossy near-black Reflector (`blackfloor` water look: deep 0x010204, shallow
   0x070a10, no shore foam, moon glint 2.5), slow oily ripples (`uAmp 0.35`, `uSpeed 0.35`), ring ripples only where something lands
   or sinks, **bubbles only under a foot or a sinking object**, every loose thing bobbing and tipping like a pool toy, the black creep up
   whatever is sinking, the spread front when a floor turns (0b, 2a-b, 16a, 41c). Furniture stands dry on it with a waterline on its
   legs. Make it read in the first second of every night shot: keep a moon glint or a mirrored door casing in frame.
7. **Acting.** Nobody stands still: every character in frame has a clip or pose and a look target; a face change on a story word
   in about a third of the lines (`wd()`). `talk` only on quoted words (Mia 9, 12, 15, 18, 37; Daniel 22, 30).
8. **Daniel.** Readable whenever he is the subject: glasses on every face (`glasses: true`), crooked only after a fall (7b, 14b, 13b
   end, 29b, 36); blue hoodie always; jeans by day (7, 14, 39b-41), pajama bottoms `av8_daniel_pj` at night and in the half-asleep
   morning (13, 16-38). He is the subject in 33 sub-shots, median head 13 %.
9. **Faces budget (about 13 per person, as the lake).** Daniel `normal happy worried scared shock sad blank f_c_terror f_c_brave
   f_c_scream f_c_angry_open f_c_talk_open f_dazed`; Mia `normal happy scared f_c_tears f_c_talk_open f_c_scream f_c_wail f_c_gasp
   f_c_angry_open f_c_brave f_c_cry_smile f_c_worried_open f_peek f_salute`; Mom / Dad `normal shock worried sad`; the neighbour
   `normal happy shock f_snore`. New (ASSETS 5.12): `f_dazed` (+ crooked glasses), `f_peek`, `f_salute`, `f_snore`.
10. **Cards** (`CUR.overlay`, upper third 0.16-0.30 H, white with a pop spring, clear of the captions): "FURNITURE = SAFE" (3a) and
    "SMALL STUFF = FLOATS" (3b) icons, the 1-2-3 count (4b), the name card DANIEL (7a), the "1... 2..." count (29). No rule card and
    no "TILL MORNING" card (FORMAT: no persistent title; the one-word captions carry the rule). The dotted jump arcs (32c, 38b) and
    the spot outlines (38, 39) are in the world (decals / sprites), not cards.

## 0.1 World map (proposal for the sets author; three.js units, Y up, floor y = 0; Daniel 2.14 tall)

The placeholder `sets.js` has five lake `room()`s (`FRAMES.HALL/DANR/MIAR/LIV/KIT`). This cut assumes ASSETS 5.1's **one-piece
`gd_upstairs`** (hall + both bedrooms, so the through-door views are true) at **`FRAMES.UP` (300, 0, 0)**, replacing HALL / DANR / MIAR,
plus `gd_living_room` at `FRAMES.LIV` and `cw_kitchen_room` at `FRAMES.KIT`. If the sets author moves things, keep the RELATIONS:
bed foot - doorway - hall in one straight line at each end; the window in the middle of the -Z wall; nothing on the hall floor.

| thing | where (local to its frame) | notes |
|---|---|---|
| `FRAMES.UP` (300, 0, 0) | `gd_upstairs`: hall x **0..16**, z **-2.2..+2.2**, ceiling 5.5; DR x -11..0, z -6..6; MR x 16..27, z -6..6 | hall runs along +X from Daniel's door (x 0) to Mia's (x 16); doorways 1.8 w x 3.0 h centred z 0; "left" = -Z (looking from Daniel's door toward Mia's) |
| hall window `HallWindow` | in the -Z wall, centre **x 7.2**, 2.6 w x 2.9 h, sill 1.4 (x 5.9-8.5, y 1.4-4.3) | the moon shaft falls on the water at x 6-9: the last shoe (6.6) and the duck (8.4) are in it |
| hall walls | `HallWallL_0/1/2` (z -2.2) and `HallWallR_0/1/2` (z +2.2), segments x 0-5.3 / 5.3-10.7 / 10.7-16; `HallCeiling` | hide only the R segment behind a side lens (with Daniel's door slab for R_0); hide the ceiling only for 32c, 34a, 38a |
| side doors (closed) | bathroom (z +2.2, x 3.4), parents' room (z +2.2, x 11.8), linen cupboard (z -2.2, x 13.4) | they go with their wall segment when it is hidden |
| wall dressing | `frame` photos (z -2.2 at x 2.5 and 11; z +2.2 at x 7), `HallSconceA/B`, `in_ceiling_lamp` pendant at x 8 (to y ~4.6), the height chart on Mia's door casing | **nothing on the hall floor** (no console, chest, radiator, banister: it would be an island) |
| **Daniel's bed** `bed` (navy plaid) | foot at x -0.3, head x -4.3, z -1.28..1.28; mattress 0.85, duvet top 1.03 | sitting at the foot: head ~(-1.2, 2.2, 0); kneeling at the foot, leaning out: head ~(-0.3, 2.2, 0); standing on it: head ~(-0.9, 2.7, 0) |
| Daniel's door | in the x 0 doorway; swings OUT into the hall and rests against the +Z wall (x 0..1.5) | closed until 19b; open from 19b to the end of the night; open by day |
| DR dressing | `nightstand` + `in_lamp_table` (lit at night) at the head end, `in_bookshelf_full`, `in_poster` (SPACE), `in_wardrobe`, `curtain` (navy) at the window in the x -11 wall, `in_rug` | the pillow, backpack (on the bedpost) and sneakers (on the nightstand) are on furniture at night |
| **Mia's bed** `bed` (pink) | foot at x 16.3, head x 20.3, z -1.28..1.28 | kneeling at the foot: head ~(16.6-17.1, 2.0-2.2, 0); sitting up at the head: ~(19.4, 2.05, 0.1); lying: head on the pillow (19.6, 1.35, 0.2) |
| Mia's nightstand | (19.7, 0, -2.0), top y 1.0: `gd_nightlight` (19.6, 1.0, -2.0), `gd_alarm_clock` (19.9, 1.0, -1.85) facing the bed |  |
| MR dressing | `in_toy_box`, `in_wardrobe` (white-pink), `in_poster` (new art), `curtain` (pink) at the window in the x 27 wall, `in_rug`, `ho_slippers` by the bed | her door swings out and stays folded against the hall's end wall |
| **guard spots** `Spot_1..9` | x = 1.0 + 1.8 k (1.0, 2.8, 4.6, 6.4, 8.2, 10.0, 11.8, 13.6, 15.4), z 0 | 1.8 u = "two steps" = one jump. Path order: 1 duck, 2 frog, 3 bunny, 4 bear, 5 elephant, 6 penguin, 7 lion, 8 unicorn, 9 puppy |
| **Daniel's throw spots** | `Throw_Pillow` x 1.2, `Throw_Pack` 3.0, `Throw_Shoe1` 4.8, `Throw_Shoe2` 6.6 (under the window) | bed foot -> pillow 1.5, then 1.8 each |
| **Mia's toss spots** | `Land_Duck` 8.4, `Land_Bunny` 10.2, `Land_Frog` 12.0, `Land_Bear` **13.0** (short: 1.0, not 1.8) | `MiaBedEdge` x 16.3 = 3.3 u from the bear = "two jumps" |
| `FloorWater_Hall` / `_Dan` / `_Mia` | one Reflector per room at y 0.05; only the room in frame active | the hall body extends 0.3 into each threshold |
| `FRAMES.LIV` (420, 0, 0) | `gd_living_room` x -8..8, z -6.5..6.5; front wall z +6.5 (`WallFront`) with two windows at x -4.2 and +4.2 (sill 1.0, top 3.4), siding outside | stairs along the left wall x -8..-6.4, bottom at z +2, rising to the back (`StairTread` black at night) |
| LR furniture | `gd_couch` (0, 0, -3.6) facing +Z (seat 0.85; Mom `SitL` (-1.0), Dad `SitR` (+1.0), heads y ~2.3), `gd_coffee_table` (0, 0, -1.4), `gd_tv_stand` (0, 0, 6.0) facing -Z, `in_bookshelf_full` (7.4, 0, -2.0), `in_lamp_floor` (2.9, 0, -4.6), `in_plant_pot` (-6.6, 0, -1.0) | the floaters of 3-4 drift at x 0.5-2, z 0-1.5 |
| `FRAMES.KIT` (460, 0, 0) | `cw_kitchen_room` x -8.3..8.3, z -6.8..6.8 (`WallFront` hidden), window over the sink in the back wall | `cw_fridge` (-6.4, 0, -5.4) facing +Z (top y 3.0); `bt2_kitchen_table` (2.5, 0, 1.5); `cw_kitchen_chair` (2.5, 0, 2.7) facing -Z; `bt2_kitchen_counter` on the right wall (x +7.6), off his path |
| pizza-box path | 6 `gd_pizza_box` from the chair to the fridge: (1.0, 0.8), (-0.4, 0.0), (-1.8, -0.8), (-3.2, -1.6), (-4.4, -2.6), (-5.6, -3.6) | ~1.6 apart; he stands on the chair seat (0.75) in 5a |
| town (world) | s7's aerial ring of `house_a..d` round the origin (its `HM` list and recolours, without the claw props) | 0a only |

**Jump count (fixed):** bed foot (-0.3) -> pillow 1.2 -> backpack 3.0 -> shoe 4.8 -> shoe 6.6 (4 jumps, "halfway": 6.6 of 16.3,
under the window) -> duck 8.4 -> bunny 10.2 -> frog 12.0 (3 jumps, "each one exactly one jump ahead") -> bear 13.0 (a short hop: "it
landed short") -> her bed 16.3+ ("two jumps away", one biggest jump) = **9 jumps**. The twist's path (38) is bed -> `Spot_1..9` ->
bed: the same 1.8 u jump every time.

## 0.2 Light, line by line

| lines | look | what it looks like |
|---|---|---|
| 0 | `sunset` | aerial: the sun on the horizon, windows coming on; then the LR floor turning black in the last gold |
| 1 | `moonhall` (LR) | blue-black corner, one ring, dead still |
| 2 | `sunset` | gold through the windows as the black front arrives (LR couch, a stranger's kitchen) |
| 3-4 | `moonhall` (LR) | moon through the front windows, the TV's blue flicker on the islands |
| 5-6a | `moonhall` (NK) | cool sink-window moon, warm stove-hood lamp; the fridge's warm light on "snack" |
| 6b | `sunrise` | pink-gold dawn on the sleeping neighbour, the floor planks again |
| 7 | `office` -> `moonhall` + `CUR.memory` | bright day in the hall; the imagined box in a faded black kitchen |
| 8 | `indoor` | Mia's room: one warm crescent glow in the blue |
| 9-12 | `evening` | orange low sun through the hall window, warm sconces: the promise and the plant |
| 13 | `sunrise` | pink-gold raking shafts and dust along the guards |
| 14-15 | `evening` | later, redder |
| 16 | `sunset` -> `dusk` -> `moonhall` | the window light drains on "down", the hall turns black |
| 17 | `indoor` -> `dark` | the nightlight dies on "died" |
| 18, 21 | `dark` | only the moon spill through her door |
| 19-20 | `moonhall` | his warm bedside lamp behind, the moon shaft on the hall water ahead |
| 22-35 | `moonhall` (hall) / `dark` (her room) | the climax: the moon patch under the window is the stage; his doorway warm behind him, hers dark ahead |
| 36-37 | `dark` + moon spill + `CUR.fill` | cool, soft, close: the hug and the twist line |
| 38 | `moonhall`, cool | top-down "diagram" of the night hall, cyan outlines |
| 39 | `sunrise` + memory -> `morning` | the remembered mornings, then the bright present |
| 40 | `evening` | the next evening, golden |
| 41 | `sunset` -> `moonhall` | the sun sets on the finished line; the moon rises; the guards float |

## 0.3 White flashes (`sting`): 6, on scare words (about one every 17 s)

| # | line | word (placeholder t) | on screen |
|---|---|---|---|
| 1 | 1 | "under" (4.17) | the ring where something went under (1a) |
| 2 | 18 | "DANNY" (45.54) | Mia screaming in the dark (18a) |
| 3 | 22 | "STOP" (55.14) | crash on Daniel yelling (22a) |
| 4 | 29 | "Two" (73.30) | crash on Daniel, two seconds left (29b) |
| 5 | 33 | "short" (82.26) | the bear landing short (33b) |
| 6 | 36 | "crashed" (87.94) | Daniel slamming onto her bed (36a) |

No flash on "died" (17: the frame goes DARK, a white flash would undo it) nor in the twist (37-38: `swell` instead). End: 1.2 s fade.

## 0.4 Sound rules for this list

- Existing cue ids used (all in `src/audio.py`): `amb` (kinds `dusk room_night room_day room_morning`), `lap` (the black water's slow
  lap: ONLY while the black floor is in frame, `dur` per sub), `bubbles`, `blanket`, `bodyfall`, `boom`, `chime`, `clunk`, `creak`,
  `door_open`, `drone`, `gasp`, `hit`, `murmur`, `splash_s`, `squeak` (the duck), `step` (wood), `sting`, `swell`, `swish`, `tick`, `tick1`,
  `whoosh`, `zoom`.
- **New cue ids to add to `src/audio.py` `ONE` / `GAIN`** (ENGINE.md's s8 list): `plop` (a toy / box / pillow landing on the black
  water: soft, wet, low; g 0.25-0.4), `glug` (a sinking object: a deep gulp + fizz; pair it with `bubbles`), `click` (the nightlight
  switching off), `snore` (the neighbour, comic). Register them in cues.js's `SRC` with their world source.
- **The gate:** copy s7's cues.js on-screen gate (`SRC`, `srcSeen()`, `ptsSeen()`, `occluded()`): every object cue below is pushed
  only when `H.inView(objectPos)` is true; the entries name the sub-shot where the source is in frame. Footsteps come from the walker.
- Voices: Mia's and Daniel's screams are the narration (the voice track); no `scream` cue doubles them.
- **Not used** (no on-screen source): the alarm clock never rings; no doorbell, phone, TV dialogue (the TV is a murmur only in 3a),
  no outdoor birds except the `room_morning` bed.

---

## Act 1 - lines 0-13 (the rule, the neighbour, Daniel and Mia, the promise, the guards planted)

### Line 0 - "In this town, after sunset, every floor turns into black water." (0.00-3.14, voice 0.15-3.01) · SCRIPT #1

- words: In<sub>0.15</sub> this<sub>0.27</sub> town,<sub>0.41</sub> after<sub>0.81</sub> sunset,<sub>1.01</sub> every<sub>1.57</sub> floor<sub>1.73</sub> turns<sub>1.93</sub> into<sub>2.19</sub> black<sub>2.41</sub> water.<sub>2.65</sub>
- look: `sunset` (story look: the sun ON the horizon, `dusk` sky with a hot orange band, every `Window` glow forced on, long shadows) · set: TW aerial -> LR (outside the family's front window, looking in)

**0a** · cut @ start (0.00) · **1.53 s** · WS establishing (aerial) · no face
- cam: world · P (60, 30, 80) -> L (0, 3, 0), fov 44 (s7's line-50 aerial ring, without the claw props; nothing within 20 u of the lens)
- move: push 8 %, pan 4 deg left, roll [0, 1.5]
- in frame: nobody readable
- act / faces: the sun touches the hills; the windows come on house by house (`setWindowsStaggered`), street lamps pool on, long shadows across the streets
- props / dress: s7 aerial ring of recoloured `house_a..d`, `nt_oak`, `nt_pine_tall`, `nt_birch`, `st_lamp_classic`, `st_picket_fence`, `st_hedge`; `cw_clock_tower` and `cw_school` on the skyline; painted dusk hills
- reads: a small town at the very moment the sun goes down.

**0b** · cut @ "every" (1.53) · **1.61 s** · insert (place) through the window, high-ish · no face
- cam: fr LIV · P (4.6, 2.2, 9.4) outside the front wall -> L (3.2, 0.2, 2.0) on the floor inside, fov 40 (r 7.6; P1 (4.4, 2.0, 7.4) stays outside the glass at z 6.5)
- move: push 12 % toward the glass
- in frame: no one (the room is empty, the floor lamp on)
- act / faces: the oak planks turn glossy black: the spread front (ASSETS 5.2 `uFront`, radial from the window wall inward) starts on "floor" and reaches the far wall on "water", running under `gd_coffee_table` and swallowing `in_rug`; the furniture stays dry; the last sun shaft lies on the new water as a glint
- props / dress: `gd_living_room` front wall outside face (white clapboard, shutters, flower box), its window `Glass`; inside `gd_coffee_table`, `gd_couch`, `in_lamp_floor` (lit), `in_rug`; black-floor Reflector `FloorWater_LIV`
- reads: inside a house, the floor turns into black water at sunset.

- sound: `boom` g 0.45 at 0.02 (hook hit, non-diegetic); `amb` kind `dusk` under 0a; `drone` from the 0b cut to the end of line 1; `lap` g 0.3 from "black" (the water is on screen in 0b).

### Line 1 - "Touch it, and it pulls you under. Nobody comes back up." (3.14-5.73, voice 3.19-5.38) · SCRIPT #2

- words: Touch<sub>3.19</sub> it,<sub>3.33</sub> and<sub>3.61</sub> it<sub>3.71</sub> pulls<sub>3.83</sub> you<sub>3.99</sub> under.<sub>4.17</sub> Nobody<sub>4.51</sub> comes<sub>4.65</sub> back<sub>4.95</sub> up.<sub>5.19</sub>
- look: `moonhall` (story night look, here in the LR: cool moon through the front windows, the room deep blue, the black truly black) · set: LR, the empty corner by the foot of the stairs

**1a** · cut @ start (3.14) · **1.33 s** · insert (water), low · no face
- cam: fr LIV · L the ring centre (-5.0, 0.05, -2.0) · P (-2.4, 0.9, 0.6) (r 3.8) · fov 38
- move: push 8 %
- in frame: no one (nobody is ever shown going under)
- act / faces: one ring of ripples spreads from the centre (`uRings`, strength 1, 0.6 u/s), a few bubbles rise there and pop (the bubble sprite pool), as if something just went under; the black mirrors the stair treads and the moonlit window
- props / dress: black floor Reflector, bottom treads of the stairs (`StairTread`, black water at night), the white baseboard with its waterline, `in_plant_pot` standing dry
- reads: touch it, and something goes under right there.

**1b** · cut @ "nobody" (4.47) · **1.26 s** · WS high, looking down · no face · high / top
- cam: fr LIV · P (-3.4, 4.6, 1.6) -> L (-5.0, 0.0, -2.0) (r 6.8), fov 40
- move: PULL-OUT 10 %
- in frame: no one
- act / faces: the ring reaches the walls and fades; the water goes glass-still; the moon glint settles; nothing comes up
- props / dress: as 1a, the whole corner: stairs, baseboard, a framed photo on the wall (`frame`)
- reads: nobody comes back up.

- sound: `bubbles` g 0.35 at the 1a cut (bubbles on screen); `sting` + white flash on "under" (**FLASH 1**); `lap` stops on "Nobody" (dead still), `drone` continues.

### Line 2 - "So at sunset, wherever you are, you stay there till morning." (5.73-8.34, voice 5.78-8.21) · SCRIPT #3

- words: So<sub>5.78</sub> at<sub>5.96</sub> sunset,<sub>6.16</sub> wherever<sub>6.66</sub> you<sub>6.86</sub> are,<sub>6.96</sub> you<sub>7.32</sub> stay<sub>7.42</sub> there<sub>7.56</sub> till<sub>7.70</sub> morning.<sub>7.86</sub>
- look: `sunset` (gold through the windows, the black front arriving from the window side) · set: LR -> NK
- note: The kid is a one-beat montage stranger in the NK set re-dressed; nobody else is introduced here (Daniel at 7, Mia at 8).

**2a** · cut @ start (5.73) · **1.55 s** · MS two-shot, low (Mom and Dad) · head mom **11 %**
- cam: fr LIV · L (0, 2.2, -3.6) between their heads · arel 0 · e -8 · r 6.0 (P ~ (0, 1.4, 2.4), the coffee table below frame) · fov 44
- move: push 6 %
- in frame: Mom (`av2_mom`, left) and Dad (`av2_dad`, right, sou'wester and satchel hidden) on the couch; Daniel and Mia are not here
- act / faces: feet on the floor, then on "sunset" both yank their feet up onto the cushions (`snap`, `scared` 0.6) as the black front sweeps under the coffee table toward them; Dad hugs his knees; faces `normal` -> `shock` on "sunset" -> `worried`
- props / dress: `gd_couch` (`SitL` / `SitR`), `gd_coffee_table`, `in_lamp_floor` (lit), `in_bookshelf_full`, `curtain` (sage), two `frame` family photos (Daniel, Mia) on the wall behind them
- reads: at sunset, wherever you are (here, the couch), you pull your feet up.

**2b** · cut @ "you" (#1) (7.28) · **1.07 s** · MS, low (a kid on a chair) · head kid **12 %**
- cam: fr KIT · L kid head (2.5, 1.9, 2.7) · arel 20 · e -6 · r 5.0 · fov 40 (the lens inside the room, `WallFront` hidden)
- move: push 8 %
- in frame: a kid (`av_crowd_31`, not in blue) on `cw_kitchen_chair` at the table
- act / faces: spoon frozen halfway to the mouth, legs pulled up onto the seat, eyes on the floor going black under the chair legs; face `scared`
- props / dress: `cw_kitchen_chair`, `bt2_kitchen_table` (a cereal bowl), `cw_kitchen_room` re-dressed for another family (wallpaper recolour), its window card swapped to a sunset street
- reads: anyone, anywhere: you stay there till morning.

- sound: `swish` g 0.3 on "sunset" (feet yanked up, couch on screen 2a); `lap` g 0.2 in 2a and 2b (black water on screen); `amb` kind `dusk`.

### Line 3 - "Furniture is safe, like islands. Small stuff floats." (8.34-10.98, voice 8.39-10.86) · SCRIPT #4

- words: Furniture<sub>8.39</sub> is<sub>8.71</sub> safe,<sub>8.86</sub> like<sub>9.21</sub> islands.<sub>9.39</sub> Small<sub>9.97</sub> stuff<sub>10.15</sub> floats.<sub>10.41</sub>
- look: `moonhall` (LR at night: moon through the two front windows, the TV's blue flicker as the only practical) · set: LR

**3a** · cut @ start (8.34) · **1.59 s** · WS high (place), the floor is 60 % of the frame · no face
- cam: fr LIV · P (5.5, 5.2, 5.6) -> L (-0.5, 0.4, -2.0) (r 11), fov 44
- move: push 6 %, roll [0, 1]
- in frame: Mom and Dad small on the couch, feet up, lit by the TV (heads ~5 %, not the subject)
- act / faces: couch, coffee table, bookshelf, TV stand and floor lamp stand dry with the black water lapping their feet; card (`CUR.overlay`, upper third 0.18-0.30 H): a couch icon "FURNITURE = SAFE" + green check, popping in on "safe"
- props / dress: `gd_couch`, `gd_coffee_table`, `in_bookshelf_full`, `gd_tv_stand` (`GlowScreen` ON, flicker), `in_lamp_floor` (off), `curtain`, `frame`; the black floor Reflector
- reads: furniture stands dry like islands.

**3b** · cut @ "small" (9.94) · **1.05 s** · insert (props), low over the water · no face
- cam: fr LIV · L (1.4, 0.1, 1.2) · P (2.8, 0.6, 3.6) (r 2.8) · fov 40 (frame ~2 u)
- move: push 8 %
- in frame: no one
- act / faces: a red sneaker and a rubber duck bob and tip like pool toys (`float()`: +-0.02 bob, +-6 deg tip, own phases), turning slowly; the TV remote drifts past; card "SMALL STUFF = FLOATS" with a wave icon
- props / dress: `shoe` (scale 1.5, `ShoeUpper` red `#c8332e`, `ShoeAccent` white), `gd_rubber_duck`, `gd_remote`; the moon glint
- reads: small loose things float.

- sound: `amb` kind `room_night`; `murmur` g 0.12 (the TV, on screen in 3a); `lap` g 0.3 both subs (water on screen).

### Line 4 - "You can stand on it for three seconds. Then it sinks." (10.98-13.24, voice 11.04-13.11) · SCRIPT #5

- words: You<sub>11.04</sub> can<sub>11.12</sub> stand<sub>11.23</sub> on<sub>11.44</sub> it<sub>11.62</sub> for<sub>11.71</sub> three<sub>11.81</sub> seconds.<sub>11.99</sub> Then<sub>12.41</sub> it<sub>12.54</sub> sinks.<sub>12.68</sub>
- look: `moonhall` (same room, closer: the TV flicker on the coffee-table edge) · set: LR

**4a** · cut @ start (10.98) · **0.79 s** · insert (prop), low · no face
- cam: fr LIV · L (0.9, 0.6, -0.6) the coffee table's front edge · P (2.6, 0.7, 2.2) (r 3.3) · fov 40
- move: push 8 %
- in frame: no one
- act / faces: the wind-up `gd_toy_robot` (key turning) marches to the table edge and hops down onto the floating sneaker on "stand"; the sneaker dips 0.08 under it; a ring spreads
- props / dress: `gd_toy_robot` (`Key`, `LegL` / `LegR` pivots), `shoe` (the line-3 sneaker, now at (0.9, 0.05, 0.4)), `gd_coffee_table`
- reads: you can stand on a floating thing.

**4b** · cut @ "three" (11.78) · **1.46 s** · insert (prop), closer · no face
- cam: fr LIV · L (0.9, 0.15, 0.4) · r 2.4 · e -8 · fov 38
- move: push 10 %
- in frame: no one
- act / faces: overlay "1" on "three", "2" on "seconds", "3" on "then" (upper third, white, pop spring); the black creeps up the sneaker's sides (creep 0 -> 0.3); the robot keeps marching on the spot; on "sinks" sneaker and robot go under with a tilt; bubbles, one ring
- props / dress: `gd_toy_robot`, `shoe`, the black-creep material patch
- reads: three seconds, then it sinks, with you on it.

- sound: `tick` g 0.2 under 4a (the robot's clockwork, robot on screen); `plop` (new) on "stand" (robot lands, on screen); `tick1` g 0.3 on each overlay number (UI); `glug` (new) + `bubbles` on "sinks" (sneaker on screen 4b).

### Line 5 - "My neighbor once hopped to his fridge on pizza boxes, for a snack." (13.24-15.98, voice 13.29-15.85) · SCRIPT #6

- words: My<sub>13.29</sub> neighbor<sub>13.41</sub> once<sub>13.57</sub> hopped<sub>13.83</sub> to<sub>14.07</sub> his<sub>14.25</sub> fridge<sub>14.35</sub> on<sub>14.51</sub> pizza<sub>14.67</sub> boxes,<sub>14.89</sub> for<sub>15.19</sub> a<sub>15.41</sub> snack.<sub>15.51</sub>
- look: `moonhall` (NK: cool moon through the window over the sink, a warm hood lamp over the stove) · set: NK

**5a** · cut @ start (13.24) · **1.07 s** · MS / FS wide on the kitchen, the neighbour frame right · head nbr **14 %**
- cam: fr KIT · P (6.0, 2.6, 6.4) -> L (-1.5, 1.4, -1.5), fov 44 (r 5.1 to his head at (2.5, 2.95, 2.7); `WallFront` hidden, the lens inside the room)
- move: push 6 %
- in frame: the neighbour (`nbr` = `av8_neighbor`, bathrobe; `av_crowd_10` until built) standing on his chair
- act / faces: he eyes the fridge across the black floor, rubs his belly, `cw_pizza_slice` in his hand; six `gd_pizza_box` already float in a line from his chair to the fridge; on "hopped" he steps onto the first (it dips); face `normal` -> `happy` (a determined grin)
- props / dress: `bt2_kitchen_table`, `cw_kitchen_chair`, 6 `gd_pizza_box` (closed), `cw_fridge` (s8 notes in code: pizza-menu magnet, "SNACKS"), `cw_pizza_slice`, `cw_kitchen_room` (night window card)
- reads: a grown man in a bathrobe, and a path of pizza boxes across the black floor to his fridge.

**5b** · cut @ "fridge" (14.31) · **1.67 s** · MS side tracking · head nbr **14 %**
- cam: fr KIT · trk nbr [0, 2.2, 0] · P (3.2, 1.5, 5.2) -> (-3.6, 1.5, 1.6) (r ~5.0) · fov 44
- move: track left with him (~7 u), roll [0, 1.5]
- in frame: the neighbour
- act / faces: box, box, box: spring hops, bathrobe flapping, arms out; each box dips under him and rings spread; on "snack" he yanks the fridge door open and its warm light floods his happy face
- props / dress: 6 `gd_pizza_box`, `cw_fridge` (door open, a warm point light inside), the black floor
- reads: he hopped the boxes to the fridge, for a snack.

- sound: `amb` kind `room_night`; `lap` g 0.25 (water on screen); `plop` g 0.25 on each hop (box on screen); `clunk` g 0.3 on "snack" (the fridge door, on screen).

### Line 6 - "Every box sank behind him. He slept on the fridge till morning." (15.98-18.77, voice 16.03-18.64) · SCRIPT #7

- words: Every<sub>16.03</sub> box<sub>16.25</sub> sank<sub>16.53</sub> behind<sub>16.73</sub> him.<sub>17.03</sub> He<sub>17.35</sub> slept<sub>17.42</sub> on<sub>17.61</sub> the<sub>17.77</sub> fridge<sub>17.89</sub> till<sub>18.07</sub> morning.<sub>18.27</sub>
- look: `moonhall` -> `sunrise` (story look: pink-gold low sun through the window, the `dawn` sky card) · set: NK

**6a** · cut @ start (15.98) · **1.33 s** · FS, the path and the fridge · head nbr **7 %**
- cam: fr KIT · P (0.6, 1.4, 3.2) -> L (-4.0, 1.6, -3.0) (r ~10.9 to his head on the fridge front), fov 40
- move: push 6 %
- in frame: the neighbour climbing the fridge (an action beat: small on purpose)
- act / faces: the boxes sink one by one from the chair end toward the fridge (word-relative, staggered from "every" to "him": each a 0.25 s black creep + glug + bubbles); he clambers up the fridge front (`climb`) clutching `gd_pickle_jar` and the slice and flops onto the top; face `shock` -> `happy`
- props / dress: 6 `gd_pizza_box` sinking, `cw_fridge`, `gd_pickle_jar` (glass material `JarGlass`)
- reads: every box sank behind him; he made it onto the fridge.

**6b** · cut @ "he" (17.31) · **1.46 s** · MS, at fridge-top height · head nbr **15 %**
- cam: fr KIT · L his head on the fridge top (-6.4, 3.3, -5.0) · P (-3.0, 3.9, -1.2) (r 5.1) · fov 40
- move: push 8 %
- in frame: the neighbour asleep on the fridge
- act / faces: SUNRISE: he sleeps on top of the fridge under the crocheted blanket, overhanging, one slippered foot dangling, hugging the pickle jar; chest rising, snoring; below, the floor is planks again and the boxes are gone; face `f_snore` (ASSETS 5.12; fallback `closed`)
- props / dress: `cw_fridge`, `gd_blanket_drape`, `gd_pickle_jar`, the upper wall (crown moulding, top cabinets), the window's sunrise card
- reads: he slept on the fridge till morning.

- sound: `glug` x6 staggered + `bubbles` (boxes on screen 6a); `amb` kind `room_morning` in 6b; `snore` (new) on "slept" and on "morning" (him on screen 6b).

### Line 7 - "I'm Daniel, and I trip over everything. I'd sink on the first box." (18.77-21.89, voice 18.82-21.76) · SCRIPT #8

- words: I'm<sub>18.82</sub> Daniel,<sub>19.00</sub> and<sub>19.28</sub> I<sub>19.58</sub> trip<sub>19.70</sub> over<sub>19.84</sub> everything.<sub>20.04</sub> I'd<sub>20.60</sub> sink<sub>20.70</sub> on<sub>20.84</sub> the<sub>21.00</sub> first<sub>21.10</sub> box.<sub>21.26</sub>
- look: `office` (late-morning daylight in the hall: a bright sun shaft from the hall window across the runner, dust) -> 7c `moonhall` + `CUR.memory` · set: HA by day -> NK (imagined)

**7a** · cut @ start (18.77) · **0.89 s** · MS, low (Daniel walks toward the lens) · head dan **13 %** · Daniel readable
- cam: fr UP · L dan.head (walks (0.6, 0, 0) -> (2.6, 0, 0)) · P (7.4, 1.4, 1.2) (r ~4.8 at mid) · fov 40
- move: push 6 % (he grows as he walks in)
- in frame: Daniel (glasses, blue hoodie, jeans), the empty hall behind him
- act / faces: he walks out of his room toward us, waving (`hello` clip on "Daniel"); face `happy`; name card "DANIEL" (`CUR.overlay`, upper third, white, pop) on "Daniel"
- props / dress: the hall by day: `HallRunner`, `frame` photos, the sconces off, his open door with `in_poster` (SPACE) inside; no guards (by day they live on Mia's bed)
- reads: this is me, Daniel.

**7b** · cut @ "trip" (19.66) · **0.90 s** · FS side, low (the trip) · head dan **10 %** · Daniel readable
- cam: fr UP · L (4.0, 0.9, 0) · P (4.6, 0.9, 6.0) (`HallWallR_0` hidden; r ~6.0 to his head) · fov 40
- move: push 5 %
- in frame: Daniel
- act / faces: on the flat, empty runner he trips over his own feet (`fall` clip), faceplants, lifts his head with his glasses knocked crooked: `f_dazed` crooked (ASSETS 5.12; fallback `shock`)
- props / dress: `HallRunner`, nothing on the floor
- reads: he trips over NOTHING: he trips over everything.

**7c** · cut @ "i'd" (20.56) · **1.34 s** · MS (imagined insert) · head dan **14 %** · Daniel readable
- cam: fr KIT · L dan.head on a box (-0.4, 1.95, 0) · P (2.6, 1.4, 3.4) (r 4.6) · fov 40
- move: push 8 %, roll [0, 3] (the wobble)
- in frame: Daniel, alone in the black kitchen
- act / faces: `CUR.memory` (imagined): he steps onto ONE pizza box, wobbles, arms windmilling (`whoa`), the box tips and the black creeps over its edge; face `f_c_terror`; the sub ends on his heel slipping (he is never shown going under)
- props / dress: one `gd_pizza_box`, the black floor, `cw_fridge` far behind
- reads: I'd sink on the very first box.

- sound: `step` (wood, his walk in 7a: the walker); `bodyfall` on "over" (him on screen 7b); `whoosh` g 0.3 into the imagined 7c (non-diegetic); `lap` g 0.2 in 7c (water on screen).

### Line 8 - "My little sister, Mia, is scared of the dark." (21.89-23.82, voice 21.94-23.70) · SCRIPT #9

- words: My<sub>21.94</sub> little<sub>22.06</sub> sister,<sub>22.20</sub> Mia,<sub>22.68</sub> is<sub>22.98</sub> scared<sub>23.08</sub> of<sub>23.26</sub> the<sub>23.38</sub> dark.<sub>23.46</sub>
- look: engine `indoor` (MR at night: the crescent nightlight's warm pool on the pillow, the rest moon-blue from her window at x 27) · set: MR

**8a** · cut @ start (21.89) · **1.15 s** · MS, past the nightlight (Mia in bed) · head mia **12 %**
- cam: fr UP · L mia.head on the pillow (19.6, 1.35, 0.2) · P (19.0, 1.8, -4.4) behind the nightstand (r 4.6; the ray clears the nightlight top by 0.25) · fov 40
- move: push 6 %
- in frame: Mia (`av8_mia_pj`, pink pajamas)
- act / faces: Mia under her pink duvet, only her eyes and forehead above the duvet line, eyes wide on the nightlight (in the lower-left foreground); a small tremble; face `f_peek` (ASSETS 5.12; fallback `scared`)
- props / dress: `bed` (`Blanket` pink, `Sheet` white, `StarYellow`), `nightstand`, `gd_nightlight` (`NightGlow` on + its warm point light r ~3), `gd_alarm_clock` (9:00), black water glinting under the bed
- reads: my little sister Mia, scared of the dark.

**8b** · cut @ "scared" (23.04) · **0.78 s** · WS high (the dark room) · head mia **9 %** · high / top
- cam: fr UP · P (16.6, 3.6, 4.6) by her door -> L (19.4, 0.8, -0.6), fov 44 (r 5.8 to her head)
- move: push 5 %
- in frame: Mia small in the bed
- act / faces: one tiny warm glow in a big dark room; black water all round the bed; she pulls the duvet up to her eyes
- props / dress: MR at night: `bed`, `in_wardrobe` (white-pink), `in_toy_box`, `in_poster` (new art), `curtain` (pink), `ho_slippers` bobbing by the bed, the black floor Reflector `FloorWater_Mia`
- reads: the dark is everywhere except that little light.

- sound: `amb` kind `room_night`; `blanket` g 0.3 on "dark" (duvet pulled up, on screen 8b); `lap` g 0.15 in 8b (water on screen).

### Line 9 - "She made me promise, "If I ever scream at night, you'll come."" (23.82-26.46, voice 23.88-26.33) · SCRIPT #10

- words: She<sub>23.88</sub> made<sub>24.02</sub> me<sub>24.16</sub> promise,<sub>24.32</sub> "If<sub>24.50</sub> I<sub>24.77</sub> ever<sub>24.89</sub> scream<sub>25.07</sub> at<sub>25.32</sub> night,<sub>25.50</sub> you'll<sub>25.91</sub> come."<sub>26.05</sub>
- look: `evening` (story look: warm orange light low through the hall window, warm sconces on) · set: HA at Mia's doorway (x 14.5-16)

**9a** · cut @ start (23.82) · **1.03 s** · MS two-shot side, low · head mia **10 %** · Daniel readable
- cam: fr UP · L (14.9, 1.5, 0) between them · P (14.9, 1.3, 5.4) (`HallWallR_2` hidden; r ~5.4 to both) · fov 40
- move: push 6 %
- in frame: Mia standing in her doorway (15.8, 0, 0) facing -X; Daniel crouching at (14.6, 0, 0) facing +X (head ~11.5 %)
- act / faces: Mia (day clothes: yellow striped tee) teary, holds out her pinky (`gd_hands` `HandPinky`); Daniel crouches to her height; faces Mia `f_c_tears`, Daniel `normal` -> `happy`
- props / dress: her doorway casing with the kids' height chart, her pink room beyond, `HallRunner` (no guards yet)
- reads: Mia, teary, makes Daniel promise something.

**9b** · cut @ "ever" (24.86) · **1.61 s** · OTS over Daniel onto Mia · head mia **14 %**
- cam: fr UP · L mia.head (15.8, 1.62, 0) · P (12.2, 1.9, 1.5) (r 3.9; the ray passes 0.5 u beside his head) · fov 40
- move: push 8 %
- in frame: Mia; Daniel's right shoulder and glasses edge, frame left
- act / faces: Mia says the promise (`talk` on the quoted words, `f_c_talk_open` <-> `f_c_tears`), pinky out toward the lens
- props / dress: as 9a
- reads: "If I ever scream at night, you'll come."

- sound: `amb` kind `room_day`; `swell` g 0.2 under "scream at night" (non-diegetic). No object cue.

### Line 10 - "I promised. With my fingers crossed." (26.46-28.36, voice 26.51-28.01) · SCRIPT #11

- words: I<sub>26.51</sub> promised.<sub>26.65</sub> With<sub>27.11</sub> my<sub>27.19</sub> fingers<sub>27.37</sub> crossed.<sub>27.55</sub>
- look: `evening` · set: HA, Mia's doorway

**10a** · cut @ start (26.46) · **0.87 s** · MS OTS over Mia onto Daniel · head dan **15 %** · Daniel readable
- cam: fr UP · L dan.head (14.6, 1.35, 0) · P (18.6, 1.4, -1.3) inside her room over the bed (r 4.2; Mia's left shoulder at the right edge) · fov 40
- move: push 6 %
- in frame: Daniel crouching; Mia's shoulder
- act / faces: Daniel hooks her pinky (`HandPinky` on both, `PinkyTip` touching), smiling warmly: face `happy`
- props / dress: `gd_hands`, the hall behind him in evening light
- reads: he promises.

**10b** · cut @ "fingers" (27.33) · **1.03 s** · MS from behind Daniel (the camera swings round) · head mia **12 %**
- cam: fr UP · L his hand behind his back (14.3, 0.95, 0) · P (11.2, 1.3, -1.2) (r 4.8 to Mia's face; 3.3 to the hand) · fov 40
- move: pan 25 deg round to his back + push 6 %, roll [0, 1.5]
- in frame: Daniel from behind (knees up), Mia's face over his shoulder
- act / faces: his free hand behind his back: index and middle finger crossed (`gd_hands` `HandCrossed`, oversized, dark contour) held still at ~0.5 H (above the caption band); Mia beams at him, trusting (`happy`)
- props / dress: `gd_hands` `HandCrossed`
- reads: he promised with his fingers crossed: he does not mean it.

- sound: `swish` g 0.2 on the 10b swing (non-diegetic). No object cue.

### Line 11 - "Every evening, Mia lined up stuffed animals down the hall, from my door to hers." (28.36-31.71, voice 28.41-31.58) · SCRIPT #12

- words: Every<sub>28.41</sub> evening,<sub>28.59</sub> Mia<sub>29.05</sub> lined<sub>29.15</sub> up<sub>29.37</sub> stuffed<sub>29.53</sub> animals<sub>29.77</sub> down<sub>30.05</sub> the<sub>30.27</sub> hall,<sub>30.37</sub> from<sub>30.71</sub> my<sub>30.81</sub> door<sub>30.97</sub> to<sub>31.13</sub> hers.<sub>31.27</sub>
- look: `evening` (long orange shafts from the hall window across the runner; warm sconces; the plushies rim-lit) · set: HA (the KEY plant)

**11a** · cut @ start (28.36) · **1.13 s** · WS from Daniel's door, low · head mia **6 %**
- cam: fr UP · P (0.4, 1.2, 1.4) just inside the hall at his threshold -> L (9.0, 0.8, -0.2), fov 44 (r ~7.9 to Mia)
- move: push 6 %
- in frame: Mia mid-hall (FS: the line is the subject)
- act / faces: Mia (day clothes) walks down the runner with an armful of plushies and sets the elephant down on `Spot_5` with both hands, pats it; `Spot_1..4` (duck, frog, bunny, bear) already sit upright in a row between the lens and her; face `happy` (serious little-kid focus)
- props / dress: guards on `Spot_1..5`: `gd_plush_duck`, `gd_plush_frog`, `gd_plush_bunny`, `gd_plush_bear`, `gd_plush_elephant`; `HallRunner`, the window, `frame` photos, sconces `HallSconceA/B` lit
- reads: Mia sets stuffed animals down in a line along the hall.

**11b** · cut @ "stuffed" (29.49) · **1.18 s** · low along the floor (the row receding) · no face
- cam: fr UP · P (0.6, 0.55, -1.4) -> L (9.0, 0.35, 0.2), fov 38 (the duck 1.45 u from the lens at lower right; the line on the right-third diagonal)
- move: push 8 %
- in frame: Mia small at the far end
- act / faces: the line recedes, evenly spaced, each guard 1.8 u from the next; at the far end Mia sets the puppy on `Spot_9` at her own door
- props / dress: all 9 path guards on `Spot_1..9` (duck, frog, bunny, bear, elephant, penguin, lion, unicorn, puppy)
- reads: they are evenly spaced.

**11c** · cut @ "from" (30.67) · **1.04 s** · WS high (the whole line) · no face
- cam: fr UP · P (0.6, 4.4, 1.6) -> L (10.0, 0.0, -0.3), fov 44 (the ray passes 3.4 u under the pendant at x 8)
- move: push 5 %
- in frame: Mia in her doorway at the end, hands on hips, proud
- act / faces: the finished line, door to door, warm evening light raking across it
- props / dress: as 11b; his door casing at frame left
- reads: THE PLANT: a line of guards from my door to hers.

- sound: `step` (Mia's footsteps on wood: the walker); `amb` kind `room_day`; a soft `hit` g 0.1 as each guard is set down (on screen in 11a).

### Line 12 - ""They're guards," she said. "For the night."" (31.71-33.27, voice 31.76-33.14) · SCRIPT #13

- words: "They're<sub>31.76</sub> guards,"<sub>31.90</sub> she<sub>32.32</sub> said.<sub>32.44</sub> "For<sub>32.68</sub> the<sub>32.82</sub> night."<sub>32.90</sub>
- look: `evening` · set: HA at `Spot_3`

**12a** · cut @ start (31.71) · **1.57 s** · MS low on Mia, the line receding behind her · head mia **14 %**
- cam: fr UP · L mia.head (5.2, 1.62, 0.6) · P (1.3, 1.0, 0.2) (r 4.0; the ray passes 0.7 u over the bunny) · fov 40
- move: push 6 %, roll [0, 1.5]
- in frame: Mia; the bunny at her feet; guards 4-9 behind her
- act / faces: she sits the pink bunny upright (`SitUp`), stands and salutes it like a soldier, says "They're guards" (`talk`), then turns to the lens on "For the night", chin up; face `f_salute` (ASSETS 5.12; fallback `happy`)
- props / dress: `gd_plush_bunny` (`Badge` "GUARD" readable at ~9 % of the frame height, `PaperHat`), the row behind
- reads: "They're guards. For the night."

- sound: `amb` kind `room_day`. No object cue.

### Line 13 - "Every morning, I tripped over a guard every two steps." (33.27-35.69, voice 33.32-35.56) · SCRIPT #14

- words: Every<sub>33.32</sub> morning,<sub>33.50</sub> I<sub>33.96</sub> tripped<sub>34.10</sub> over<sub>34.32</sub> a<sub>34.52</sub> guard<sub>34.64</sub> every<sub>34.78</sub> two<sub>34.98</sub> steps.<sub>35.18</sub>
- look: `sunrise` (pink-gold low sun through the hall window, raking shafts and dust along the floor, long guard shadows) · set: HA

**13a** · cut @ start (33.27) · **0.79 s** · MS low, Daniel shuffling out · head dan **15 %** · Daniel readable
- cam: fr UP · L dan.head ((0.3 -> 1.2, 1.8, 0)) · P (5.0, 1.2, -1.4) (r 4.3; the ray passes 0.4 u over the bunny) · fov 40
- move: push 6 %
- in frame: Daniel (blue hoodie, pajama bottoms `av8_daniel_pj`)
- act / faces: half asleep, rubbing his eyes under his glasses, yawning, `sadwalk`; face `blank` -> `f_c_talk_open` (yawn)
- props / dress: guards on `Spot_1..9`, `HallRunner`, sunrise shafts
- reads: every morning, half-asleep Daniel heads down the hall.

**13b** · cut @ "tripped" (34.06) · **1.63 s** · WS side tracking (the spacing reads) · head dan **10 %** · Daniel readable
- cam: fr UP · trk dan [0, 1.0, 0] · P (1.6, 1.4, 6.0) -> (6.4, 1.4, 6.0) (`HallWallR_0` / `R_1` hidden; r ~6.1) · fov 40
- move: track right with him (4.8 u), roll [0, 1.5]
- in frame: Daniel
- act / faces: a stumble every two steps, word-relative: duck on "tripped", frog on "guard", bunny on "two", bear on "steps"; each a `whoa` stagger with the guard wobbling and toppling; glasses stay on; face `scared` -> `f_dazed`
- props / dress: guards 1-4 toppling, 5-9 upright ahead
- reads: he trips over a guard every two steps: the spacing is even.

- sound: `amb` kind `room_morning`; `squeak` g 0.4 on "tripped" (the duck stumbled on, on screen 13b); `hit` g 0.15 on each other stumble (guard on screen); `step` shuffle (walker).

---

## Act 2 - lines 14-27 (the duck, the guards thrown on her bed, sunset, 11:00, the dark, his own stuff)

### Line 14 - "One evening, her duck sent me flat on my face. I threw every guard onto her bed." (35.69-39.11, voice 35.74-38.98) · SCRIPT #15

- words: One<sub>35.74</sub> evening,<sub>35.88</sub> her<sub>36.34</sub> duck<sub>36.42</sub> sent<sub>36.60</sub> me<sub>36.80</sub> flat<sub>36.92</sub> on<sub>37.08</sub> my<sub>37.20</sub> face.<sub>37.34</sub> I<sub>37.68</sub> threw<sub>37.80</sub> every<sub>37.96</sub> guard<sub>38.22</sub> onto<sub>38.40</sub> her<sub>38.58</sub> bed.<sub>38.72</sub>
- look: `evening` (later and redder than 11) · set: HA -> MR

**14a** · cut @ start (35.69) · **0.87 s** · insert (prop), low: his foot on the duck · no face
- cam: fr UP · L the duck on `Spot_1` (1.0, 0.3, 0) · P (3.4, 0.5, 1.4) (r 2.8, frame ~2 u: his legs to the knee, the duck, the frog beyond) · fov 40
- move: push 10 %
- in frame: Daniel's legs
- act / faces: walking out of his door, his sneaker comes down square on the yellow duck; it squashes (`Squeak` node)
- props / dress: `gd_plush_duck` on `Spot_1`, the line of guards ahead
- reads: his foot lands on her duck.

**14b** · cut @ "sent" (36.56) · **1.20 s** · FS side, low (the faceplant) · head dan **11 %** · Daniel readable
- cam: fr UP · L (2.4, 0.6, 0) · P (3.0, 0.9, 5.6) (`HallWallR_0` hidden; r ~5.6 to his head) · fov 40
- move: push 6 %
- in frame: Daniel
- act / faces: he pitches forward (`fall`) and lands flat on his face along the runner, the frog and bunny bouncing; on "face" he lifts his head: glasses crooked, `f_dazed` crooked; then anger: `f_c_angry_open`
- props / dress: guards 1-3 scattered
- reads: her duck sent me flat on my face.

**14c** · cut @ "threw" (37.76) · **1.35 s** · MS from inside her room, past the headboard · head dan **11 %** · Daniel readable
- cam: fr UP · P (20.8, 2.9, 1.0) behind her bed's headboard (the ray clears it by 0.5) -> L dan.head in her doorway (15.2, 1.85, 0) (r 5.8) · fov 40
- move: push 6 %
- in frame: Daniel in her doorway; her bed in the foreground
- act / faces: grumpy (`f_c_angry_open`), arms full, he flings the guards through her door; they arc and land in a heap on her bed in the foreground, bouncing; the last armful on "bed"; he turns away
- props / dress: all 9 path guards land on `bed` (Mia's) with cat, turtle, owl already there: the pile of 12; `in_toy_box`, `in_wardrobe` in her room
- reads: he threw every guard onto her bed, right inside her door.

- sound: `squeak` g 0.8 on "duck" (duck on screen 14a); `bodyfall` on "flat" (him on screen 14b); `swish` on each throw + `blanket` g 0.25 as they land (bed on screen 14c).

### Line 15 - "Mia screamed, "No! They have to stay in the hall!"" (39.11-41.12, voice 39.16-40.99) · SCRIPT #16

- words: Mia<sub>39.16</sub> screamed,<sub>39.28</sub> "No!<sub>39.88</sub> They<sub>40.16</sub> have<sub>40.24</sub> to<sub>40.32</sub> stay<sub>40.44</sub> in<sub>40.56</sub> the<sub>40.66</sub> hall!"<sub>40.74</sub>
- look: `evening` · set: HA, Mia's doorway

**15a** · cut @ start (39.11) · **0.73 s** · OTS over Daniel onto Mia · head mia **12 %**
- cam: fr UP · L mia.head (15.8, 1.62, 0) · P (11.4, 2.3, -1.0) (r 4.6; his head 0.6 u off the ray, frame left) · fov 40
- move: push 6 %
- in frame: Mia in her doorway; the back of Daniel's head (walking back, turned at her scream)
- act / faces: Mia storms into her doorway, fists clenched, screaming at him: `f_c_scream`
- props / dress: the empty runner between them; her pile visible on the bed behind her
- reads: Mia screams at him.

**15b** · cut @ "no" (39.84) · **1.28 s** · MS low, CRASH · head mia **12 %**
- cam: fr UP · L mia.head · arel 0 · e -10 · r 4.6 · fov 40 (lens in the hall ~ (11.3, 0.9, 0)) · **CRASH 0.25** on the cut
- move: CRASH 0.25 on "No", then push 4 %
- in frame: Mia
- act / faces: on "No!" she stamps, then points down at the empty runner (`point`): "They have to stay in the hall!" (`talk`, `f_c_angry_open`)
- props / dress: the empty hall floor in front of her
- reads: "They have to stay in the hall!" (the clue).

- sound: `zoom` 0.12 s before "No". No object cue (her voice is the narration).

### Line 16 - "The sun went down. I was on my bed. She was on hers." (41.12-44.01, voice 41.17-43.45) · SCRIPT #17

- words: The<sub>41.17</sub> sun<sub>41.25</sub> went<sub>41.45</sub> down.<sub>41.63</sub> I<sub>41.93</sub> was<sub>42.01</sub> on<sub>42.09</sub> my<sub>42.21</sub> bed.<sub>42.35</sub> She<sub>42.69</sub> was<sub>42.79</sub> on<sub>42.89</sub> hers.<sub>43.05</sub>
- look: `sunset` -> `dusk` -> `moonhall` (the orange window light drains on "down"; the moon takes over) · set: HA, both doorways
- note: SCRIPT asks for a split screen; this cut uses ONE through-door wide (16c) instead (ASSETS §6: no engine change, and the geography reads better).

**16a** · cut @ start (41.12) · **0.77 s** · MS (place): the hall window and floor · no face
- cam: fr UP · P (7.2, 1.3, 1.8) -> L (7.2, 0.9, -1.4) (r 3.4) · fov 44
- move: push 6 %, tilt down 6 deg
- in frame: no one
- act / faces: the last sliver of sun sinks behind the neighbours' roofs in the window; the light drains orange -> blue; on "down" the black spreads along the hall from under the window both ways (spread front along X, ~1.0 s), swallowing the runner
- props / dress: hall window (`HallWindow`, curtains tied back, deep sill), `HallRunner`, `FloorWater_Hall`
- reads: the sun goes down and the hall floor turns black.

**16b** · cut @ "i" (41.89) · **0.76 s** · MS (Daniel on his bed), from the hall · head dan **14 %** · Daniel readable
- cam: fr UP · L dan.head standing on his bed foot (-0.9, 2.7, 0) · P (3.4, 2.0, 0.8) over the hall water (r 4.4) · fov 40
- move: push 6 %
- in frame: Daniel (`av8_daniel_pj`: blue hoodie, plaid pajama bottoms)
- act / faces: he hops onto his bed foot as the black floods in under it, pulls his feet in (`relief` -> `worried`)
- props / dress: `bed` (Daniel's: `Blanket` navy plaid), his doorway casing, `in_lamp_table` lit warm behind him, the black water at the threshold
- reads: at sunset, I was on my bed.

**16c** · cut @ "she" (42.65) · **1.36 s** · WS long lens down the black hall to her bed (OTS from his bed) · head mia **4 %**
- cam: fr UP · P (-2.2, 2.9, -0.7) over his bed, behind his left shoulder -> L (17.0, 1.9, 0) (r 19.3; the ray clears his doorway top (3.0) at y 2.77 and passes 0.65 u beside his head) · fov 30
- move: push 10 %
- in frame: Daniel's shoulder lower left; far end: Mia on her bed
- act / faces: through both open doors, 16 u of black water reflecting the blue window; at the far end in her nightlight's warm glow Mia kneels on her bed and tucks her feet in, the pile of plushies beside her
- props / dress: both doorways, `FloorWater_Hall`, Mia's `bed` + pile, `gd_nightlight` glow far off
- reads: she was on hers; the black hall lies between us.

- sound: `amb` `dusk` -> `room_night`; `lap` g 0.3 from "down" (water on screen); `blanket` g 0.2 on "bed" (his bed on screen 16b).

### Line 17 - "At eleven, her nightlight died." (44.01-45.49, voice 44.05-45.24) · SCRIPT #18

- words: At<sub>44.05</sub> eleven,<sub>44.13</sub> her<sub>44.53</sub> nightlight<sub>44.62</sub> died.<sub>44.91</sub>
- look: engine `indoor` (MR: the nightlight's warm pool) -> `dark` on "died" · set: MR

**17a** · cut @ start (44.01) · **0.57 s** · insert (prop): the clock · no face
- cam: fr UP · L the clock face (19.9, 1.16, -1.85) · P (18.2, 1.5, 0.2) over the bed's middle (r 2.7; clear of her head by 1.7 u) · fov 38
- move: push 10 %
- in frame: no one (her pillow edge)
- act / faces: the mint twin-bell clock: the minute hand clicks onto 12 on "eleven": 11:00 (`GlowHands` faint); the crescent nightlight glowing beside it
- props / dress: `gd_alarm_clock` (`HourHand` / `MinuteHand`), `gd_nightlight`, `nightstand`
- reads: 11:00.

**17b** · cut @ "nightlight" (44.58) · **0.91 s** · MS, Mia and the nightlight · head mia **14 %**
- cam: fr UP · L (19.2, 1.3, -0.9) between her head and the nightlight · P (16.6, 1.9, 2.8) above the bed foot (r ~4.0 to her head) · fov 40
- move: push 6 %
- in frame: Mia lying in bed
- act / faces: the nightlight flickers (0.4 s, from "nightlight") and dies on "died": the warm pool goes out, the room drops to blue-black; her eyes snap open: `f_c_terror`
- props / dress: `gd_nightlight` (`NightGlow` + its point light off), `bed`
- reads: her nightlight died; pitch dark.

- sound: `tick` g 0.3 in 17a (clock on screen); `click` (new) on "died" (nightlight on screen 17b); `drone` low from "died".

### Line 18 - ""DANNY! It's too dark! I'm coming to you!"" (45.49-47.23, voice 45.54-47.10) · SCRIPT #19

- words: "DANNY!<sub>45.54</sub> It's<sub>45.76</sub> too<sub>45.90</sub> dark!<sub>46.02</sub> I'm<sub>46.36</sub> coming<sub>46.54</sub> to<sub>46.72</sub> you!"<sub>46.88</sub>
- look: `dark` (story look: only the hall's moon spill through her door, a cold blue rectangle across her bed) · set: MR

**18a** · cut @ start (45.49) · **0.83 s** · MS frontal from her doorway, CRASH · head mia **16 %**
- cam: fr UP · L mia.head sitting up (19.4, 2.05, 0.1) · P (15.8, 2.0, 0.3) in the doorway opening (r 3.6) · fov 40 · **CRASH 0.2** on the cut
- move: CRASH 0.2, then push 4 %
- in frame: Mia
- act / faces: she bolts upright screaming "DANNY!" (`f_c_scream`), fists at her chest; the moon spill from behind the lens is her key; the pile is a dark heap at the bed foot in the foreground
- props / dress: `bed`, the plush pile, the dead `gd_nightlight` behind her
- reads: in the pitch dark, Mia screams for Danny.

**18b** · cut @ "i'm" (46.32) · **0.91 s** · FS from behind the headboard, high · head mia **12 %** · high / top
- cam: fr UP · P (21.6, 3.4, 2.8) room corner behind the headboard -> L (17.6, 1.2, 0) (r 4.4 to her head) · fov 44
- move: push 6 %
- in frame: Mia
- act / faces: she starts crawling down the bed toward the blue doorway (`crouch` + crawl), "I'm coming to you!" (`talk`, `f_c_wail`); the black water round the bed glints
- props / dress: `bed`, pile, the doorway light; `ho_slippers` bobbing on the water by the bed
- reads: she is coming to him, across a bed surrounded by black water.

- sound: `zoom` 0.12 s before "DANNY", `sting` + white flash on "DANNY" (**FLASH 2**); `blanket` g 0.3 at the 18b cut (duvet thrown off, on screen); `lap` g 0.15.

### Line 19 - "My bed is right by my door. I leaned over and opened it." (47.23-49.82, voice 47.28-49.69) · SCRIPT #20

- words: My<sub>47.28</sub> bed<sub>47.42</sub> is<sub>47.60</sub> right<sub>47.76</sub> by<sub>47.94</sub> my<sub>48.10</sub> door.<sub>48.24</sub> I<sub>48.64</sub> leaned<sub>48.67</sub> over<sub>48.84</sub> and<sub>49.06</sub> opened<sub>49.24</sub> it.<sub>49.44</sub>
- look: `moonhall` (DR: the warm bedside lamp `in_lamp_table` lit behind him, a cool moon line under the door) · set: DR

**19a** · cut @ start (47.23) · **1.37 s** · WS (the bed at the door) · head dan **8 %** · Daniel readable
- cam: fr UP · P (-5.6, 3.6, 4.8) DR corner, inside -> L (-1.4, 1.0, 0.2) (r 6.7 to his head) · fov 44
- move: push 6 %
- in frame: Daniel sitting up at the foot of his bed
- act / faces: feet tucked under him, listening toward the door (`look`), face `scared`; the bed's foot end butts right against the closed door; black water all round the bed legs
- props / dress: `bed` (navy plaid), `nightstand` + `in_lamp_table` (lit), `in_bookshelf_full`, `in_poster` (SPACE), `in_wardrobe`, `curtain` (navy), `door`; `FloorWater_Dan`
- reads: my bed is right by my door; the floor is black.

**19b** · cut @ "i" (48.60) · **1.22 s** · MS side (the knob) · head dan **14 %** · Daniel readable
- cam: fr UP · L dan.head leaning (-0.5, 2.0, 0.3) · P (-2.2, 1.6, 4.4) (r 4.4) · fov 40
- move: push 8 %
- in frame: Daniel
- act / faces: he leans off the bed foot (`reach`), turns the knob and pushes: the door swings OUT into the hall on "opened"; a blade of moonlight falls across his face and the duvet; his feet never leave the duvet; face `worried` -> `f_c_brave`
- props / dress: `door` (hinge pivot, swings out), the bed foot at the threshold, the moon blade on the black water outside
- reads: he opens the door from his bed without touching the floor.

- sound: `door_open` + `creak` g 0.4 on "opened" (door on screen 19b); `lap` g 0.2 (water on screen); `amb` kind `room_night`.

### Line 20 - "Moonlight lit the black hall. Mia was crawling to the edge of her bed." (49.82-52.47, voice 49.87-52.34) · SCRIPT #21

- words: Moonlight<sub>49.87</sub> lit<sub>50.09</sub> the<sub>50.29</sub> black<sub>50.41</sub> hall.<sub>50.61</sub> Mia<sub>51.01</sub> was<sub>51.07</sub> crawling<sub>51.25</sub> to<sub>51.45</sub> the<sub>51.65</sub> edge<sub>51.73</sub> of<sub>51.85</sub> her<sub>51.97</sub> bed.<sub>52.09</sub>
- look: `moonhall` (the hero night look: a moon shaft through the hall window onto the water, the glint; the warm lamp spill from his door behind the lens; Mia's end dark) · set: HA, POV from his doorway
- note: 20b keeps Mia small on purpose (the distance is the beat); 21 and 22b give her face.

**20a** · cut @ start (49.82) · **1.15 s** · WS POV (place) through his door casing · no face
- cam: fr UP · P (-0.6, 2.3, 0.2) his eye line, just inside his doorway (Daniel is not drawn in the POV subs) -> L (9.0, 0.6, -0.4), fov 44
- move: push 8 %, roll [0, 1.5]
- in frame: no one near; the far doorway dim
- act / faces: the long hall: glossy black water from the threshold to her open door, the moon shaft laying a silver patch and glint at x 6-9, slow oily ripples (`uAmp 0.35`, `uSpeed 0.35`), the walls, photos and door casings mirrored
- props / dress: `gd_upstairs` hall: `HallWindow`, `HallPaper`, wainscot, `frame` photos, closed side doors (bathroom, parents, linen), the pendant (off), `FloorWater_Hall`
- reads: moonlight on the black hall: all that water between the doors.

**20b** · cut @ "mia" (50.97) · **1.50 s** · WS long-lens push to the far end (POV) · head mia **6 %**
- cam: fr UP · P (-0.6, 2.3, 0.2) -> L (17.4, 1.6, 0) (r 18) · fov 26 -> fov1 22
- move: push 10 % + fov 26 -> 22
- in frame: Mia, far, through her doorway
- act / faces: Mia crawls on hands and knees toward the foot of her bed, toward the door; the moon spill catches her pink pajamas; the pile beside her
- props / dress: her doorway, `bed`, the pile
- reads: far away, Mia is crawling to the edge of her bed.

- sound: `lap` g 0.35 (hall water on screen); `amb` `room_night`; `drone`.

### Line 21 - "She couldn't see where her bed ended." (52.47-53.99, voice 52.52-53.86) · SCRIPT #22

- words: She<sub>52.52</sub> couldn't<sub>52.68</sub> see<sub>52.94</sub> where<sub>53.08</sub> her<sub>53.26</sub> bed<sub>53.38</sub> ended.<sub>53.54</sub>
- look: `dark` · set: MR, the bed foot — **ECU insert 1 of 3**

**21a** · cut @ start (52.47) · **1.52 s** · **ECU** insert (her hand at the bed edge) · no face · high / top
- cam: fr UP · L the bed edge at the foot (16.35, 1.0, 0.2) · P (16.9, 1.6, 1.9) beside the bed over the water, looking down (r 1.8; frame ~1.2 u) · fov 36
- move: push 8 %
- in frame: Mia's hand and forearm
- act / faces: her hand pats along the duvet toward the edge, fingers hovering over it; an inch below, the black water with one faint moon glint and a slow ripple
- props / dress: `bed` (duvet folds, the rail), `FloorWater_Mia`
- reads: she can't see where her bed ends; black water right below her hand.

- sound: `blanket` g 0.25 (the patting, on screen); `lap` g 0.2; `drone`.

### Line 22 - "I yelled, "MIA, STOP!" She was screaming too loud to hear." (53.99-56.78, voice 54.04-56.65) · SCRIPT #23

- words: I<sub>54.04</sub> yelled,<sub>54.16</sub> "MIA,<sub>54.62</sub> STOP!"<sub>55.14</sub> She<sub>55.48</sub> was<sub>55.54</sub> screaming<sub>55.64</sub> too<sub>55.90</sub> loud<sub>56.12</sub> to<sub>56.28</sub> hear.<sub>56.42</sub>
- look: `moonhall` (22a) -> `dark` (22b) · set: DR doorway -> MR

**22a** · cut @ start (53.99) · **1.45 s** · MS frontal on Daniel yelling, CRASH · head dan **14 %** · Daniel readable
- cam: fr UP · L dan.head kneeling at his bed foot (-0.2, 2.2, 0) · P (4.3, 1.7, -0.6) over the hall water (r 4.55) · fov 40 · **CRASH 0.25** crashAt "STOP"
- move: push 4 %, CRASH 0.25 on "STOP"
- in frame: Daniel leaning out of his doorway
- act / faces: hands cupped, yelling "MIA, STOP!" (`f_c_scream`); moon on his face, the warm lamp behind him; the glasses catch the moon
- props / dress: his door swung open against the hall wall, the bed foot at the threshold
- reads: he yells at her to stop.

**22b** · cut @ "she" (55.44) · **1.34 s** · MS frontal on Mia at the edge · head mia **14 %**
- cam: fr UP · L mia.head on all fours at the bed foot (16.6, 2.0, 0) · P (12.6, 1.6, 0.7) in the hall (r 4.1) · fov 40
- move: push 8 %
- in frame: Mia
- act / faces: eyes squeezed shut (`f_c_wail`), screaming, one hand reaching out past the edge over the black water in the doorway
- props / dress: `bed` foot, the pile behind her, the water below her hand
- reads: she screams too loud to hear him, at the very edge.

- sound: `zoom` 0.12 s before "STOP", `sting` + white flash on "STOP" (**FLASH 3**); `lap`.

### Line 23 - "Mom and Dad were stuck downstairs. It was me or nobody." (56.78-59.77, voice 56.83-59.52) · SCRIPT #24

- words: Mom<sub>56.83</sub> and<sub>57.11</sub> Dad<sub>57.33</sub> were<sub>57.51</sub> stuck<sub>57.69</sub> downstairs.<sub>57.91</sub> It<sub>58.63</sub> was<sub>58.69</sub> me<sub>58.79</sub> or<sub>58.93</sub> nobody.<sub>59.09</sub>
- look: `moonhall` (LR: moon through the front windows, the floor lamp off; the stairs dark) · set: LR -> HA

**23a** · cut @ start (56.78) · **1.81 s** · MS two-shot, low (Mom and Dad), the black stairs behind · head dad **13 %**
- cam: fr LIV · P (3.0, 1.6, 1.6) -> L (-1.5, 2.0, -3.6), fov 44 (r 5.6 to Dad, 6.6 to Mom ~10 %)
- move: push 6 %
- in frame: Mom and Dad on the couch, knees hugged
- act / faces: both stare at the stairs (frame left, toward the upstairs), Mom's hand at her mouth (`worried`), Dad half-rises on "stuck", looks at the water and sinks back (`sad`)
- props / dress: `gd_couch` island in the black, the stairs along the left wall rising into the dark with every `StairTread` black water too, the moonlit front window, `gd_coffee_table`
- reads: Mom and Dad are stuck downstairs; they can't come up.

**23b** · cut @ "it" (58.59) · **1.18 s** · MS on Daniel · head dan **15 %** · Daniel readable
- cam: fr UP · L dan.head kneeling at his bed foot (-0.3, 2.2, 0) · P (3.8, 1.8, 1.4) (r 4.35) · fov 40
- move: push 8 %
- in frame: Daniel in his doorway
- act / faces: his face in the moonlight: he looks down at the water, swallows, then up the hall; `worried` -> `f_c_brave` on "me"
- props / dress: doorway, bed foot, the black threshold
- reads: it was me or nobody.

- sound: `amb` `room_night`; `lap` g 0.25 in both subs (water on screen).

### Line 24 - "And every guard was on her bed, where I'd thrown them." (59.77-61.88, voice 59.82-61.75) · SCRIPT #25

- words: And<sub>59.82</sub> every<sub>59.90</sub> guard<sub>60.12</sub> was<sub>60.32</sub> on<sub>60.44</sub> her<sub>60.60</sub> bed,<sub>60.72</sub> where<sub>61.04</sub> I'd<sub>61.16</sub> thrown<sub>61.34</sub> them.<sub>61.50</sub>
- look: `moonhall` · set: HA wide -> MR

**24a** · cut @ start (59.77) · **0.79 s** · WS high, the empty hall · no face
- cam: fr UP · P (0.6, 3.8, 1.5) just outside his door -> L (10.0, 0.0, -0.2), fov 44
- move: push 5 %, roll [0, 1.5]
- in frame: no one near; Mia a dim shape far off
- act / faces: empty glossy water door to door: nothing on it, the runner gone, only the moon patch
- props / dress: `FloorWater_Hall`, both doorways
- reads: nothing to step on: the hall is empty.

**24b** · cut @ "her" (60.56) · **1.32 s** · MS (prop): the pile on her bed, Mia beyond · no face
- cam: fr UP · P (19.6, 2.6, -1.4) over her pillow end -> L (17.3, 1.3, 0) the pile (r 2.9) · fov 40
- move: push 8 %
- in frame: Mia from behind at the bed foot; far beyond her doorway, Daniel's warm doorway at the end of the black hall
- act / faces: the heap of 12 plushies; duck, bunny, frog and the big bear on top, the GUARD badge catching the moon
- props / dress: the pile (all 12 `gd_plush_*`), `bed`, her doorway, the hall
- reads: every guard is right there on her bed, where he threw them.

- sound: `lap` g 0.3 in 24a (water on screen). No object cue.

### Line 25 - "I threw my own stuff out the door. Pillow. Backpack. Two shoes." (61.88-64.68, voice 61.93-64.55) · SCRIPT #26

- words: I<sub>61.93</sub> threw<sub>62.05</sub> my<sub>62.21</sub> own<sub>62.37</sub> stuff<sub>62.55</sub> out<sub>62.77</sub> the<sub>62.95</sub> door.<sub>63.05</sub> Pillow.<sub>63.37</sub> Backpack.<sub>63.65</sub> Two<sub>64.07</sub> shoes.<sub>64.15</sub>
- look: `moonhall` · set: DR doorway -> HA

**25a** · cut @ start (61.88) · **1.45 s** · MS from the hall into his doorway · head dan **15 %** · Daniel readable
- cam: fr UP · L dan.head kneeling at the bed foot (-0.7, 2.2, 0) · P (3.6, 1.6, -0.9) (r 4.4) · fov 40
- move: push 6 %
- in frame: Daniel on his bed
- act / faces: he grabs his pillow, his backpack off the bedpost and his two red sneakers off the nightstand; on "door" he hurls the pillow out past the lens (`swish`); face `f_c_brave`
- props / dress: `gd_pillow`, `gd_backpack_float`, `shoe` x2 (scale 1.5, red/white), his bed, doorway
- reads: he throws his own stuff out the door.

**25b** · cut @ "pillow" (63.33) · **1.35 s** · WS side (the items land in a line) · head dan **8 %**
- cam: fr UP · P (3.6, 2.2, 6.2) (`HallWallR_0` hidden) -> L (3.4, 0.5, 0), fov 44 (r 7.5 to Daniel at the frame-left edge)
- move: push 5 %
- in frame: Daniel throwing at frame left
- act / faces: each lands on its word: pillow on "Pillow" (`Throw_Pillow` x 1.2), backpack on "Backpack" (`Throw_Pack` 3.0), shoe and shoe on "Two" / "shoes" (`Throw_Shoe1` 4.8, `Throw_Shoe2` 6.6): arc, tumble, ring, then bob in a line toward the moon patch
- props / dress: `gd_pillow`, `gd_backpack_float`, `shoe` x2, `FloorWater_Hall`
- reads: four things float in a line toward the window.

- sound: `swish` per throw (Daniel on screen); `plop` (new) per landing on its word (item on screen 25b); `lap`.

### Line 26 - "I jumped. Pillow. Backpack. Shoe. Shoe." (64.68-66.25, voice 64.73-66.12) · SCRIPT #27

- words: I<sub>64.73</sub> jumped.<sub>64.95</sub> Pillow.<sub>65.15</sub> Backpack.<sub>65.59</sub> Shoe.<sub>65.83</sub> Shoe.<sub>65.99</sub>
- look: `moonhall` · set: HA

**26a** · cut @ start (64.68) · **1.58 s** · WS side tracking (the hops) · head dan **10 %** · Daniel readable
- cam: fr UP · trk dan [0, 0.6, 0] · P (1.0, 1.8, 6.0) -> (6.4, 1.8, 6.0) (`HallWallR_0` / `R_1` hidden as the lens passes; r ~6.2) · fov 40
- move: track right with him (5.4 u), roll [0, 1.5]
- in frame: Daniel
- act / faces: crouch on the bed foot, jump (`jump` + arc): pillow on "Pillow", backpack on "Backpack", shoe on "Shoe", shoe on "Shoe#1"; each dips 0.06-0.12 under him, a ring, bubbles ONLY under his foot; arms out; glasses on; face `f_c_brave` -> `scared`; the moon window ahead
- props / dress: `gd_pillow` (`Squash`), `gd_backpack_float`, `shoe` x2, `FloorWater_Hall`
- reads: he hops pillow, backpack, shoe, shoe toward the window.

- sound: `plop` g 0.3 on each landing + `bubbles` g 0.2 (item on screen); `lap`.

### Line 27 - "Mia saw me coming. She stopped screaming and froze." (66.25-68.64, voice 66.30-68.51) · SCRIPT #28

- words: Mia<sub>66.30</sub> saw<sub>66.46</sub> me<sub>66.68</sub> coming.<sub>66.84</sub> She<sub>67.22</sub> stopped<sub>67.30</sub> screaming<sub>67.54</sub> and<sub>67.86</sub> froze.<sub>68.12</sub>
- look: `dark` (MR) with the moon spill · set: MR -> HA

**27a** · cut @ start (66.25) · **0.93 s** · OTS over Mia, down the hall · head dan **6 %**
- cam: fr UP · P (18.4, 2.6, 0.9) over her bed behind her -> L dan.head on shoe 2 (6.6, 2.2, 0) (r 11.9) · fov 34
- move: push 8 %
- in frame: the back of Mia's head (lower right); Daniel small in the moon shaft
- act / faces: Mia lifts her head; down the hall Daniel lands on the last shoe in the moonlight, coming for her
- props / dress: her doorway, `FloorWater_Hall`, the floating shoes
- reads: she sees him coming.

**27b** · cut @ "she" (67.18) · **1.46 s** · MS frontal on Mia · head mia **14 %**
- cam: fr UP · L mia.head (16.6, 2.0, 0) · P (12.6, 1.7, -0.8) in the hall (r 4.1) · fov 40
- move: push 8 %
- in frame: Mia
- act / faces: her scream stops (`f_c_scream` -> `f_c_gasp`), she freezes at the very edge and pulls her reaching hand back to her chest (`scared`); moon spill on her face
- props / dress: `bed` foot, the pile behind her
- reads: she stopped screaming and froze at the edge.

- sound: `lap`. No object cue.

---

## Act 3 - lines 28-41 (out of stuff, THROW THEM, duck bunny frog bear, the jump, the path, no crossed fingers)

### Line 28 - "Behind me, everything sank. Halfway there, I ran out of stuff." (68.64-71.63, voice 68.69-71.50) · SCRIPT #29

- words: Behind<sub>68.69</sub> me,<sub>68.93</sub> everything<sub>69.43</sub> sank.<sub>69.67</sub> Halfway<sub>70.15</sub> there,<sub>70.33</sub> I<sub>70.81</sub> ran<sub>70.85</sub> out<sub>70.97</sub> of<sub>71.11</sub> stuff.<sub>71.21</sub>
- look: `moonhall` · set: HA under the window

**28a** · cut @ start (68.64) · **1.47 s** · MCU looking back past Daniel · head dan **16 %** · Daniel readable
- cam: fr UP · P (10.4, 2.3, 1.2) ahead of him over the water -> L (4.0, 0.6, -0.3) (r 4.0 to his head) · fov 40
- move: push 5 %
- in frame: Daniel frame right, looking back over his shoulder (3/4 profile)
- act / faces: behind him the pillow goes under, then the backpack, then shoe 1 (staggered between "Behind" and "sank": black creep, glug, last bubbles) toward his warm doorway; face `scared`
- props / dress: `gd_pillow`, `gd_backpack_float`, `shoe` 1 sinking; his lit doorway far
- reads: everything behind me sank: no way back.

**28b** · cut @ "halfway" (70.11) · **1.52 s** · MS from behind him, forward (the empty half) · head dan **14 %**
- cam: fr UP · P (2.4, 2.9, 1.2) -> L (11.0, 1.2, -0.4), fov 40 (r 4.4 to the back of his head; the window at frame left)
- move: push 6 %
- in frame: Daniel's back on one foot; Mia tiny at the far edge
- act / faces: he balances on one foot on the last sneaker right under the moonlit window, arms out; ahead only black water to her doorway; on "stuff" he looks down
- props / dress: `shoe` 2 at `Throw_Shoe2` (6.6), the window shaft on him, his reflection
- reads: halfway there, out of stuff: nothing ahead.

- sound: `glug` x3 staggered + `bubbles` (items on screen 28a); `lap`.

### Line 29 - "My last shoe started sinking. One second. Two." (71.63-73.97, voice 71.68-73.62) · SCRIPT #30

- words: My<sub>71.68</sub> last<sub>71.80</sub> shoe<sub>72.02</sub> started<sub>72.20</sub> sinking.<sub>72.44</sub> One<sub>72.92</sub> second.<sub>73.00</sub> Two.<sub>73.30</sub>
- look: `moonhall` · set: HA — **ECU insert 2 of 3**

**29a** · cut @ start (71.63) · **1.63 s** · **ECU** insert (the sinking sneaker) · no face
- cam: fr UP · L (6.6, 0.15, 0) · P (7.6, 0.45, 1.0) (r 1.45; frame ~0.95 u) · fov 36
- move: push 10 %
- in frame: his socked foot and pajama cuff
- act / faces: the red sneaker going down under his foot, the black creeping over the white sole, then over the laces (creep 0 -> 0.25); bubbles only round the foot, a ring; overlay "1..." on "One"
- props / dress: `shoe` (or `gd_sneaker` if the shoe reads girly at this size: ASSETS 5.4), `FloorWater_Hall` glint
- reads: the last shoe is going down.

**29b** · cut @ "two" (73.26) · **0.71 s** · MS frontal, CRASH · head dan **15 %** · Daniel readable
- cam: fr UP · L dan.head (6.6, 2.15, 0) · P (10.8, 1.7, 0.8) (r 4.3) · fov 40 · **CRASH 0.2** on the cut
- move: CRASH 0.2, then push 3 %
- in frame: Daniel
- act / faces: he looks down, wobbling, arms out: `f_c_terror` with crooked glasses; overlay "2..." on "Two"; his warm doorway far behind him
- props / dress: the window shaft
- reads: two seconds left.

- sound: `glug` g 0.4 + `bubbles` (shoe on screen 29a); `tick1` g 0.3 on "One" and "Two" (UI); `zoom` before "Two", `sting` + white flash on "Two" (**FLASH 4**).

### Line 30 - ""MIA! THE GUARDS! THROW THEM!"" (73.97-75.28, voice 74.02-75.14) · SCRIPT #31

- words: "MIA!<sub>74.02</sub> THE<sub>74.26</sub> GUARDS!<sub>74.38</sub> THROW<sub>74.62</sub> THEM!"<sub>74.84</sub>
- look: `moonhall` (30a) -> `dark` (30b) · set: HA -> MR doorway

**30a** · cut @ start (73.97) · **0.61 s** · MS frontal, longer lens, CRASH · head dan **13 %** · Daniel readable
- cam: fr UP · L dan.head (6.6, 2.1, 0) · P (12.0, 1.6, -0.6) (r 5.45) · fov 36 · **CRASH 0.25** crashAt "GUARDS"
- move: push 3 %, CRASH 0.25 on "GUARDS"
- in frame: Daniel
- act / faces: yelling down the hall "MIA! THE GUARDS!" (`f_c_scream` -> `f_c_angry_open`), arms windmilling (`whoa`), the sneaker under him half gone
- props / dress: the window shaft, his doorway far behind
- reads: he yells for the guards.

**30b** · cut @ "throw" (74.58) · **0.69 s** · MS on Mia in the pile · head mia **14 %**
- cam: fr UP · L mia.head kneeling in the pile (17.0, 2.0, 0.3) · P (13.2, 1.6, -0.6) in the hall, through her doorway (r 3.9) · fov 40
- move: push 8 %
- in frame: Mia
- act / faces: she snaps out of her freeze (`f_c_gasp` -> `f_c_brave`), spins and grabs the yellow duck from the pile with both hands
- props / dress: the pile, `gd_plush_duck`
- reads: this time she hears him; she grabs a guard.

- sound: `lap`. No object cue.

### Line 31 - "She threw the duck. It landed right in front of me. Jump." (75.28-77.66, voice 75.33-77.53) · SCRIPT #32

- words: She<sub>75.33</sub> threw<sub>75.50</sub> the<sub>75.70</sub> duck.<sub>75.86</sub> It<sub>76.20</sub> landed<sub>76.25</sub> right<sub>76.41</sub> in<sub>76.64</sub> front<sub>76.83</sub> of<sub>76.94</sub> me.<sub>77.08</sub> Jump.<sub>77.33</sub>
- look: `dark` (31a) -> `moonhall` (31b) · set: MR -> HA

**31a** · cut @ start (75.28) · **0.89 s** · OTS over Mia down the hall (the throw) · head dan **5 %**
- cam: fr UP · P (18.8, 2.8, -1.0) over her bed behind her -> L (8.0, 1.2, 0) (r 12.3 to Daniel) · fov 38
- move: push 6 %
- in frame: Mia's back and throwing arm; Daniel small in the moon shaft
- act / faces: Mia hurls the duck overarm; it tumbles out through her doorway down the moonlit hall, a yellow speck, toward Daniel
- props / dress: `gd_plush_duck` in flight (ballistic arc with a tumble)
- reads: she throws the duck down the hall to him.

**31b** · cut @ "it" (76.16) · **1.49 s** · MS frontal, the duck lands in the foreground · head dan **10 %** · Daniel readable
- cam: fr UP · P (12.6, 1.5, 0.9) -> L (7.4, 1.4, 0) (r 6.1 to his head; the duck at x 8.4 lands below the ray) · fov 40
- move: push 8 %
- in frame: Daniel on the sinking shoe; the duck in the foreground
- act / faces: the duck drops into frame and lands exactly one jump in front of him (`Land_Duck` x 8.4), ring; on "Jump" the shoe goes under as he leaps onto the duck (it dips, squeaks); `f_c_brave`
- props / dress: `gd_plush_duck` (`Squeak`, `Top`), `shoe` 2 going under
- reads: it landed right in front of me: jump.

- sound: `swish` on the throw (Mia on screen 31a); `plop` on "landed" (duck on screen 31b); `glug` on "Jump" (shoe on screen 31b); `squeak` g 0.5 on "Jump" when he lands on the duck (duck on screen: the callback to 14).

### Line 32 - "Bunny. Jump. Frog. Jump. Each one, exactly one jump ahead." (77.66-80.29, voice 77.71-80.16) · SCRIPT #33

- words: Bunny.<sub>77.71</sub> Jump.<sub>78.07</sub> Frog.<sub>78.39</sub> Jump.<sub>78.57</sub> Each<sub>78.77</sub> one,<sub>78.92</sub> exactly<sub>79.33</sub> one<sub>79.39</sub> jump<sub>79.67</sub> ahead.<sub>79.85</sub>
- look: `moonhall` · set: HA
- note: 32b is 0.38 s on the Piper placeholder ("Frog." got a 0 s word, ENGINE.md); the real recording will lengthen it. If it stays under 0.4 s, merge it into 32a (cut 32a to "Each").

**32a** · cut @ start (77.66) · **0.69 s** · MS frontal, bunny lands in the foreground · head dan **10 %** · Daniel readable
- cam: fr UP · P (14.6, 1.6, -0.9) -> L (10.0, 1.2, 0) (r 6.3 to his head on the duck at 8.4) · fov 40
- move: push 8 %
- in frame: Daniel on the duck
- act / faces: the pink bunny (GUARD badge) sails in over the lens, lands at `Land_Bunny` (10.2), ring; he hops onto it on "Jump"; behind him the duck dips and starts to sink
- props / dress: `gd_plush_bunny`, `gd_plush_duck` sinking
- reads: bunny: jump.

**32b** · cut @ "frog" (78.35) · **0.38 s** · insert-medium, the frog and his landing foot · no face
- cam: fr UP · L (12.0, 0.6, 0) · P (13.6, 1.2, 1.6) (r 2.3; frame ~1.7 u) · fov 40
- move: push 10 %
- in frame: his legs from the knee down
- act / faces: the green frog plops down at `Land_Frog` (12.0); his socked foot lands on it on "Jump"
- props / dress: `gd_plush_frog` (flat squat top)
- reads: frog: jump.

**32c** · cut @ "each" (78.73) · **1.56 s** · high angle down the hall (the arcs) · no face · high / top
- cam: fr UP · P (4.0, 11.0, 0.8) (`HallCeiling` hidden; P on the -X side so Mia's door is at the top of the frame) -> L (10.0, 0.0, 0.0) · fov 40
- move: push 6 %
- in frame: Daniel from above on the frog
- act / faces: faint white dotted arcs of his last three jumps glow over the water: shoe 2 -> duck -> bunny -> frog, all exactly the same length; the duck and bunny sinking behind him with rings
- props / dress: dotted-arc decals (code, 6), the sinking guards, `FloorWater_Hall`
- reads: each one exactly one jump ahead: the same jump every time.

- sound: `plop` on "Bunny" (bunny on screen 32a) and on "Frog" (frog on screen 32b); `glug` + `bubbles` (duck sinking, on screen 32c); `lap`.

### Line 33 - "Last, the big bear. Too heavy. It landed short." (80.29-82.80, voice 80.34-82.67) · SCRIPT #34

- words: Last,<sub>80.34</sub> the<sub>80.84</sub> big<sub>80.94</sub> bear.<sub>81.12</sub> Too<sub>81.44</sub> heavy.<sub>81.60</sub> It<sub>82.08</sub> landed<sub>82.12</sub> short.<sub>82.26</sub>
- look: `dark` (33a) -> `moonhall` (33b) · set: MR -> HA

**33a** · cut @ start (80.29) · **1.11 s** · MS on Mia heaving the bear · head mia **15 %**
- cam: fr UP · L mia.head kneeling (17.1, 2.0, 0) · P (13.4, 1.7, -0.9) in the hall (Daniel is behind the lens at 12.0; r 3.8) · fov 40
- move: push 6 %
- in frame: Mia
- act / faces: she lifts the big brown bear with both arms (`GripL` / `GripR`), staggering under it (`hold`), straining: `f_c_brave`
- props / dress: `gd_plush_bear` (1.15 tall), the pile
- reads: last, the big bear: too heavy for her.

**33b** · cut @ "too" (81.40) · **1.40 s** · WS from behind Daniel (the short throw) · head mia **7 %**
- cam: fr UP · P (8.6, 3.0, 1.3) -> L (14.0, 1.0, 0) (r 8.6 to Mia; 3.8 to the back of his head) · fov 40
- move: push 5 %
- in frame: Daniel's back on the frog; Mia in her doorway
- act / faces: the bear arcs low out of her door and flops down with a heavy splash only ~1 u in front of him (`Land_Bear` 13.0, short of the 13.8 jump mark), a big ring; Mia gasps, hands to her mouth (`f_c_gasp`)
- props / dress: `gd_plush_bear` landing, `gd_plush_frog` under him
- reads: it landed short.

- sound: `swish` heavy on the throw (Mia on screen); `splash_s` g 0.5 on "landed" (bear on screen 33b); `gasp` g 0.4 on "short" (Mia on screen 33b); `sting` + white flash on "short" (**FLASH 5**).

### Line 34 - "Her bed was two jumps away. The bear was already sinking." (82.80-85.18, voice 82.85-85.05) · SCRIPT #35

- words: Her<sub>82.85</sub> bed<sub>82.95</sub> was<sub>83.09</sub> two<sub>83.25</sub> jumps<sub>83.43</sub> away.<sub>83.65</sub> The<sub>83.95</sub> bear<sub>84.01</sub> was<sub>84.17</sub> already<sub>84.35</sub> sinking.<sub>84.61</sub>
- look: `moonhall` · set: HA

**34a** · cut @ start (82.80) · **1.11 s** · high angle (top-ish) over him: the gap · head mia **7 %** · high / top
- cam: fr UP · P (11.2, 7.6, 0.6) (`HallCeiling` hidden) -> L (15.2, 0.5, 0) · fov 40 (r 8 to Mia)
- move: push 6 %
- in frame: Daniel from above-behind on the bear; Mia at the top of the frame on her bed foot, face up toward him
- act / faces: he hops the short 1 u onto the bear; between him and her bed: 3.3 u of empty black water (two jumps); Mia reaching out, `f_c_worried_open`
- props / dress: `gd_plush_bear` (`Top`), `gd_plush_frog` sinking behind, her `bed` foot
- reads: her bed is two jumps away.

**34b** · cut @ "the" (83.91) · **1.27 s** · MS side, the bear sinking under him · head dan **12 %** · Daniel readable
- cam: fr UP · L (13.0, 1.3, 0) · P (13.6, 1.1, 5.4) (`HallWallR_2` hidden; r 5.4 to his head) · fov 40
- move: push 10 %
- in frame: Daniel crouched on the bear
- act / faces: black creeping up the bear's brown fur (creep 0 -> 0.3), bubbles only round his feet, the bear tilting; he looks at the gap (frame right): `f_c_terror` -> `f_c_brave`; the frog's last bubbles at frame left
- props / dress: `gd_plush_bear` sinking, `FloorWater_Hall`
- reads: the bear is already sinking.

- sound: `glug` + `bubbles` (bear on screen 34b); `lap`.

### Line 35 - "Biggest jump of my life. I trip over everything. Not tonight." (85.18-87.78, voice 85.23-87.66) · SCRIPT #36

- words: Biggest<sub>85.23</sub> jump<sub>85.47</sub> of<sub>85.65</sub> my<sub>85.79</sub> life.<sub>85.91</sub> I<sub>86.25</sub> trip<sub>86.29</sub> over<sub>86.45</sub> everything.<sub>86.67</sub> Not<sub>87.19</sub> tonight.<sub>87.29</sub>
- look: `moonhall` (slow motion; the moon shaft behind him) · set: HA -> MR doorway

**35a** · cut @ start (85.18) · **1.03 s** · WS side, slow-mo launch · head dan **8 %** · Daniel readable
- cam: fr UP · trk dan · P (14.6, 2.2, 6.8) (`HallWallR_2` hidden; r ~7.0) · fov 44
- move: track right with him, push 4 %, roll [0, 1.5]
- in frame: Daniel
- act / faces: slow motion (the pose is a pure function of t, stretched over the line): he crouches on the sinking bear (it goes half under from the push) and springs; arms windmilling; the black gap passes under him, his reflection in it
- props / dress: `gd_plush_bear`, `FloorWater_Hall`, her doorway at frame right
- reads: the biggest jump of my life, over the gap.

**35b** · cut @ "i" (86.21) · **1.57 s** · MCU mid-air, from her bed (he flies at the lens) · head dan **16 %** · Daniel readable
- cam: fr UP · L dan.head mid-air (~(15.0, 3.0, 0)) · P (18.9, 2.6, 0.6) over her bed (r 3.95; the ray passes over Mia's ducked head) · fov 40
- move: push 6 %
- in frame: Daniel; the back of Mia's head at the bottom of the frame
- act / faces: slow-mo: he flies through her doorway straight at the lens, arms windmilling, glasses lifting off his nose (the crooked-glasses face: they stay on); `f_c_terror` -> `f_c_brave` on "Not tonight"
- props / dress: her doorway casing (the height chart) framing him
- reads: "Not tonight": he makes it.

- sound: `whoosh` slow g 0.4 (non-diegetic); `swell` g 0.5 into 36; `drone`.

### Line 36 - "I crashed onto her bed." (87.78-89.39, voice 87.83-88.84) · SCRIPT #37

- words: I<sub>87.83</sub> crashed<sub>87.94</sub> onto<sub>88.17</sub> her<sub>88.39</sub> bed.<sub>88.58</sub>
- look: `dark` + the moon spill · set: MR

**36a** · cut @ start (87.78) · **1.61 s** · MS side of her bed (the crash), the doorway behind · head dan **13 %** · Daniel readable
- cam: fr UP · P (18.4, 2.2, 4.8) beside her bed (`MiaWallFront` z +6 kept) -> L (17.6, 1.4, 0) (r 4.9 to him) · fov 40
- move: push 6 %
- in frame: Daniel, Mia; the hall through the doorway at frame left
- act / faces: he slams onto her bed on "crashed" (`fall`), plushies bounce up all round (spring), Mia bounced; through the doorway behind, the bear's ears slip under the black water with a last ring; Daniel `f_dazed` crooked
- props / dress: `bed`, the 8 remaining plushies (elephant, penguin, lion, unicorn, puppy, cat, turtle, owl), `gd_plush_bear` going under
- reads: he made it; the bear is gone.

- sound: `bodyfall` + `blanket` on "crashed" (on screen); `glug` g 0.2 (the bear, on screen through the door); `sting` + white flash on "crashed" (**FLASH 6**).

### Line 37 - "Mia hugged me. "They're not guards, Danny. They're a path. So you can come when I scream."" (89.39-92.90, voice 89.44-92.65) · SCRIPT #38

- words: Mia<sub>89.44</sub> hugged<sub>89.72</sub> me.<sub>89.78</sub> "They're<sub>90.06</sub> not<sub>90.12</sub> guards,<sub>90.28</sub> Danny.<sub>90.90</sub> They're<sub>91.10</sub> a<sub>91.24</sub> path.<sub>91.30</sub> So<sub>91.72</sub> you<sub>91.79</sub> can<sub>91.88</sub> come<sub>92.00</sub> when<sub>92.16</sub> I<sub>92.26</sub> scream."<sub>92.38</sub>
- look: `dark` + the moon spill + `CUR.fill` 0.7 (cool, soft) · set: MR

**37a** · cut @ start (89.39) · **0.63 s** · MS two-shot (the hug) · head mia **12 %** · Daniel readable
- cam: fr UP · L (17.8, 1.9, 0) · P (17.2, 1.7, 4.6) (r ~4.65; Daniel ~13 %) · fov 40
- move: push 6 %
- in frame: Mia and Daniel on her bed among the plushies
- act / faces: Mia throws her arms round him and squeezes; he is stunned, then hugs back; Mia `f_c_tears` -> `f_c_cry_smile`, Daniel `shock` -> `happy`
- props / dress: `bed`, 8 plushies
- reads: she hugs him.

**37b** · cut @ "they're" (90.02) · **1.66 s** · OTS over Daniel onto Mia · head mia **13 %**
- cam: fr UP · L mia.head (17.4, 2.15, -0.2) · P (20.4, 2.5, 2.9) beside the headboard (r 4.3; his ear at the right edge) · fov 40
- move: push 8 %
- in frame: Mia; Daniel's shoulder
- act / faces: teary, she says "They're not guards, Danny. They're a path." (`talk`, `f_c_talk_open` -> `f_c_cry_smile`), pointing past him out the door down the hall
- props / dress: her doorway and the black hall beyond her
- reads: they're not guards: they're a path.

**37c** · cut @ "so" (91.68) · **1.21 s** · MS over Mia's shoulder onto Daniel (the realisation) · head dan **15 %** · Daniel readable · OTS
- cam: fr UP · L dan.head (18.2, 2.2, 0.3) · P (13.9, 1.9, 0.3) in the hall, through her doorway (r 4.3) · fov 40
- move: push 8 %
- in frame: Daniel; Mia's shoulder at the edge
- act / faces: "So you can come when I scream": he looks past her, out the door at the black water where the path was; `shock` -> `sad` -> a soft `happy`; the glasses catch the moon
- props / dress: `bed`, the pile
- reads: he understands: the line was for him.

- sound: `swell` g 0.4 on "path" (non-diegetic). No object cue.

### Line 38 - "A guard every two steps. Exactly one jump apart." (92.90-95.27, voice 92.95-95.14) · SCRIPT #39

- words: A<sub>92.95</sub> guard<sub>93.03</sub> every<sub>93.21</sub> two<sub>93.47</sub> steps.<sub>93.67</sub> Exactly<sub>94.27</sub> one<sub>94.50</sub> jump<sub>94.71</sub> apart.<sub>94.79</sub>
- look: `moonhall`, cool (the twist: a "diagram" of the night hall) · set: HA top-down

**38a** · cut @ start (92.90) · **1.33 s** · **TOP-DOWN** on the whole hall · no face
- cam: fr UP · P (7.0, 22.5, 0) -> L (8.0, 0, 0) (`HallCeiling` hidden; the -X offset puts Mia's door at the top), fov 40 (frame 16.4 x 9.2 u: the whole hall and both doorways)
- move: push 6 %
- in frame: no live person
- act / faces: the night hall from above, glossy black; the 9 path guards (as they lay every evening: duck, frog, bunny, bear, elephant, penguin, lion, unicorn, puppy) float on `Spot_1..9`, and a soft cyan-white outline (decal) lights under each one by one from his door to hers, word-relative from "guard" to "steps": the 1.8 u spacing reads as a grid
- props / dress: the 9 path guards (memory copies), spot-outline decals, `FloorWater_Hall`, both beds in their doorways
- reads: a guard every two steps, door to door.

**38b** · cut @ "exactly" (94.23) · **1.04 s** · high angle along the hall (the ghost hops) · no face · high / top
- cam: fr UP · P (0.6, 4.6, 1.2) under the ceiling at his door end (`HallCeiling` back on) -> L (9.0, 0.2, 0) · fov 44 (the ray passes 3.9 u under the pendant)
- move: push 6 %
- in frame: ghost Daniel (a 35 % cool-white additive clone of `dan`)
- act / faces: the ghost hops bed -> 1 -> 2 ... -> 9 -> her bed, one hop per outline, each dotted arc the same size, the hops spread evenly over the sub-shot (landing beats on "one", "jump", "apart")
- props / dress: guards + outlines as 38a, dotted arcs
- reads: exactly one jump apart: it was always a path for him.

- sound: `chime` g 0.12 per outline lighting (UI, non-diegetic); `swell` g 0.4.

### Line 39 - "Every morning, I'd been tripping over a path." (95.27-97.49, voice 95.32-97.04) · SCRIPT #40

- words: Every<sub>95.32</sub> morning,<sub>95.50</sub> I'd<sub>95.76</sub> been<sub>96.06</sub> tripping<sub>96.16</sub> over<sub>96.42</sub> a<sub>96.58</sub> path.<sub>96.72</sub>
- look: `sunrise` + `CUR.memory` (39a) -> `morning` (39b) · set: HA by day

**39a** · cut @ start (95.27) · **0.85 s** · WS side tracking (memory replay of 13b) · head dan **10 %** · Daniel readable
- cam: fr UP · trk dan [0, 1.0, 0] · P (1.6, 1.4, 6.0) -> (6.4, 1.4, 6.0) (as 13b; r ~6.1) · fov 40
- move: track right with him, roll [0, 1.5]
- in frame: Daniel (memory)
- act / faces: `CUR.memory`: the 13b morning again, Daniel stumbling over duck, frog, bunny, bear, now with the faint cyan outline under each guard
- props / dress: guards on `Spot_1..9` (memory), outline decals
- reads: all those mornings, he was tripping over the path.

**39b** · cut @ "tripping" (96.12) · **1.37 s** · MS, Daniel now · head dan **14 %** · Daniel readable
- cam: fr UP · L dan.head (2.0, 1.81, 0) · P (6.4, 1.5, -1.0) (r 4.5) · fov 40
- move: push 6 %
- in frame: Daniel in the empty sunny hall
- act / faces: present morning: he pushes his glasses up his nose (`hold` hand to glasses; they stay on: no wiping-off), looks down the faint outlines on the bare planks toward her door, a small smile (`sad` -> `happy`)
- props / dress: `HallRunner` back, outline decals fading, no guards on the floor (8 on her bed)
- reads: every morning, I'd been tripping over a path.

- sound: `amb` kind `room_morning`; `squeak` g 0.25 on "tripping" only if the duck is on screen (39a, memory) - optional; `swell` tail.

### Line 40 - "Now we line up the guards together. And I promised her again." (97.49-100.22, voice 97.54-99.87) · SCRIPT #41

- words: Now<sub>97.54</sub> we<sub>97.70</sub> line<sub>97.84</sub> up<sub>98.02</sub> the<sub>98.14</sub> guards<sub>98.28</sub> together.<sub>98.52</sub> And<sub>98.92</sub> I<sub>99.02</sub> promised<sub>99.14</sub> her<sub>99.36</sub> again.<sub>99.54</sub>
- look: `evening` (golden, warm sconces: the next evening) · set: HA

**40a** · cut @ start (97.49) · **1.39 s** · WS low, both of them setting guards down · head dan **14 %** · Daniel readable
- cam: fr UP · P (0.6, 1.9, 1.8) at his door end -> L (8.0, 0.8, 0), fov 44 (r 4.1 to Daniel kneeling at `Spot_3`; Mia at `Spot_4` ~8 %)
- move: push 6 %
- in frame: Daniel and Mia (day clothes)
- act / faces: they kneel side by side and set the plushies down two steps apart; Daniel paces the gap with two steps before each one; both `happy`, Mia laughing
- props / dress: the survivors elephant, penguin, lion, unicorn, puppy, cat, turtle, owl + `ho_slippers` (Mia's bunny slippers, set on `Spot_1` by Daniel) = 9 on `Spot_1..9`; `HallRunner`
- reads: now we line up the guards together.

**40b** · cut @ "and" (98.88) · **1.33 s** · MS two-shot side (the pinky) · head dan **12 %** · Daniel readable
- cam: fr UP · L (8.6, 1.5, 0) · P (8.8, 1.4, 5.4) (`HallWallR_1` hidden; the window and evening sun behind them; r 5.4) · fov 40
- move: push 6 %
- in frame: Daniel (8.0) facing +X, Mia (9.4) facing -X, kneeling
- act / faces: HE holds out his pinky now (the mirror of 9a, where she did); Mia looks at it, then at him; `happy` both
- props / dress: `gd_hands` `HandPinky`, the line of guards between and behind them
- reads: and I promised her again.

- sound: `amb` kind `room_day`. No object cue.

### Line 41 - "No crossed fingers." (100.22-103.57, voice 100.27-101.19) · SCRIPT #42

- words: No<sub>100.27</sub> crossed<sub>100.43</sub> fingers.<sub>100.71</sub>
- look: `sunset` -> `moonhall` (the sun sets through the window; the hall turns black) · set: HA
- note: 41c starts after the last word ("fingers"), so it is cut at a line fraction (`u`), not a word; with the user's slower recording keep it after the last word (the engine allows `u` sub-shots).

**41a** · cut @ start (100.22) · **0.45 s** · MS from behind Daniel (the mirror of 10b) · head mia **13 %**
- cam: fr UP · L his hand behind his back (8.3, 0.95, 0) · P (5.4, 1.3, -1.0) (r 4.4 to Mia's face; 3.1 to the hand) · fov 40
- move: pan 20 deg round to his back + push 5 %, roll [0, -1.5]
- in frame: Daniel from behind, Mia's face over his shoulder
- act / faces: Mia hooks his pinky (`HandPinky` both), beaming (`happy`); his other hand behind his back
- props / dress: `gd_hands`, the guards line on the runner
- reads: the same promise, from behind, like the first time.

**41b** · cut @ "fingers" (100.67) · **0.93 s** · **ECU** insert (his open hand) · no face
- cam: fr UP · L the hand (8.3, 0.95, 0.15) · P (7.3, 1.05, 0.8) behind him (r 1.2; frame ~0.8 u) · fov 36
- move: push 6 %
- in frame: his hand
- act / faces: his hand behind his back, open, fingers straight and a little spread, palm to the lens (`gd_hands` `HandOpen`), centred at ~0.45 H (above the caption band); warm sunset light on it; it holds
- props / dress: `gd_hands` `HandOpen`
- reads: no crossed fingers.

**41c** · cut @ u 0.41 (after the last word) (101.59) · **1.98 s** · WS high (the ending: the path on the black water) · no face
- cam: fr UP · P (-2.4, 3.3, -0.8) over his bed, behind him (the ray passes his doorway at y 2.74, under its 3.0 top) -> L (10.0, 0.4, 0) · fov 44
- move: push 6 %, then the engine's 1.2 s fade to black
- in frame: Daniel on his bed in his doorway (back, lower left), Mia on hers far end
- act / faces: the sun sets in the window; the black spreads from under the window both ways along the hall; the 9 guards lift and float on their spots, evenly spaced, bobbing and tipping like pool toys in the first moonlight; the moon rises in the window; fade
- props / dress: the guards line (8 plushies + `ho_slippers`), `FloorWater_Hall`, both beds, the window
- reads: every night now, a path from my door to hers.

- sound: `amb` `dusk` -> `room_night`; `lap` g 0.3 from the 41c cut (water on screen); `swell` + the music up to the fade.

---
## Clue -> payoff: where each planted clue is ON SCREEN (SCRIPT.md's table, 0-based lines)

| clue (line) | planted in (sub-shot: what the viewer sees) | paid off in |
|---|---|---|
| "I trip over everything. I'd sink on the first box." (7) | 7b he trips over NOTHING, glasses crooked; 7c the imagined wobble on one pizza box | 10b why his fingers are crossed; 13b, 14b he trips; 26a he hops four floating things without falling; 35b "Not tonight" (`f_c_brave`, he does not trip) |
| The promise, made with crossed fingers (9-10) | 9a Mia's pinky out; 9b OTS "you'll come"; 10a the pinky hook; 10b from behind: `HandCrossed` held at mid-frame | 37c "So you can come when I scream" on Daniel's face; 40b HE offers the pinky (mirror of 9a); 41a the same shot from behind (mirror of 10b); 41b ECU `HandOpen` |
| Animals lined up "down the hall, from my door to hers", every evening (11) | 11a she lays them; 11b the row receding, evenly spaced; 11c the whole line door to door from his door (the key plant wide) | 38a the same line from above, each guard lit in turn from his door to hers; 41c the line floating on the black water |
| "They're guards. For the night." (12) | 12a the pink bunny with its paper GUARD badge and hat, Mia's salute | 37b "They're not guards, Danny. They're a path."; 38a they float there at night (they were "for the night"); 41c |
| "I tripped over a guard every two steps." (13) | 13b side track: a stumble on each of duck, frog, bunny, bear, 1.8 u apart, the spacing even and readable | 32c the dotted arcs of his jumps, all the same length; 38a the grid of spots; 38b the ghost hops them one jump each; 39a the 13b mornings replayed with outlines |
| "No! They have to stay in the hall!" (15) | 15b Mia pointing at the EMPTY runner | 24a the empty black hall; 25-28 his own stuff laid where the guards would have been; 28b "nothing ahead" |
| He threw every guard onto her bed (14) | 14c the guards arc through her door and land in a pile on her bed; 16c the pile beside her at sunset | 24b the pile on her bed (duck, bunny, frog, bear on top); 30b she grabs the duck; 31a she throws it |
| The duck that squeaks (13, 14) | 13b squeak on the stumble; 14a squeak under his foot | 31b it squeaks under his foot again, this time saving him |
| The three-second rule (4) | 4b 1-2-3 overlay, the sneaker and robot sink; 6a the boxes sink | 28a his stuff sinks behind him; 29 "One second. Two." overlay; 34b the bear sinking |
| Furniture is safe, like islands (3) | 3a the couch, table, shelf dry; 2a / 23a Mom and Dad on the couch | 16b-c both kids on their beds; 19a his bed at the door; 36a the crash onto her bed (an island) |
| Her nightlight (8) | 8a-b the only light in her room | 17b it dies on "died": the reason she can't see where her bed ends (21) |

## Continuity

### Time, in story order
The rule (0-4: a town at sunset; the LR on another night) -> the neighbour's night and dawn (5-6) -> a day: Daniel (7) -> a night:
Mia (8) -> **an evening**: the promise (9-10) -> **every evening**: the line (11-12) -> **every morning**: the trips (13) -> **one
evening** (14-15): the duck, the throw, "stay in the hall" -> **the same evening's sunset** (16) -> **11:00** (17) -> the climax, the
same night (18-37) -> the twist (38: a memory diagram of every night) -> the mornings remembered and this morning (39) -> **the next
evening** (40) -> its sunset and night (41) -> fade. The hall window is in the -Z wall: the evening sun and the sunrise both come in
through it, low (sets.js gives each its own key direction: evening from the -Z/+X side, sunrise from the -Z/-X side), and the moon
stands outside it, high, so every night shot has the same moon patch at x 6-9.

### Where everyone and everything is, line by line (`fr UP` x along the hall; Spot / Throw / Land names from §0.1)

| line | light | floor | Daniel | Mia | path guards (9) + room three (cat, turtle, owl) | Daniel's items (pillow, backpack, shoe 1, shoe 2) |
|---|---|---|---|---|---|---|
| 0-2 | sunset | LR floor turns black (0b, 2a); a kitchen floor (2b) | - | - | - | - |
| 3-4 | moonhall LR | black | - (Mom and Dad on the couch, 3a) | - | - | (the LR sneaker and robot sink in 4b; not seen again) |
| 5-6 | NK night -> dawn | black -> planks at 6b | - (the neighbour: chair -> 6 boxes -> fridge top) | - | - | (all 6 pizza boxes sink in 6a) |
| 7 | day | planks, runner | out of his door x 0.6 -> 2.6, trips ~x 4; 7c imagined in NK | - | by day all 12 live on Mia's bed (not on the hall floor) | on his bed / nightstand |
| 8 | night (nightlight) | MR black | - | lying in bed, pajamas | the 9 path guards in the hall (off screen); cat, turtle, owl on her bed | - |
| 9-10 | evening | planks, empty runner | crouched at x 14.6 facing +X | in her doorway x 15.8, day clothes | all 12 on her bed (seen through her door) | - |
| 11 | evening | planks | - (his door casing only) | lays the line: on Spot_5 in 11a, Spot_9 in 11b, in her doorway 11c | Spot_1..5 (11a) -> Spot_1..9 (11b-c) | - |
| 12 | evening | planks | - | at x 5.2, z 0.6 by the bunny | Spot_1..9; the bunny sat up on Spot_3 | - |
| 13 | sunrise | planks | shuffles out x 0.3 -> 6.4, trips on Spot_1..4 | asleep (off screen) | Spot_1..9; duck, frog, bunny, bear toppled | - |
| 14 | evening (another day) | planks | steps on the duck (Spot_1), faceplant along x 1.5-3.6; 14c in her doorway x 15.2 | off screen | that evening's line on Spot_1..9 -> **all 9 thrown onto her bed in 14c**: the pile of 12 | - |
| 15 | evening | planks, **empty runner** | walking back, x 12.4 | in her doorway | the pile of 12 on her bed | - |
| 16 | sunset -> night | hall + both rooms black from "down" | standing on his bed foot | kneeling on her bed foot, pajamas | pile of 12 beside her | pillow on his bed, backpack on the bedpost, sneakers on his nightstand |
| 17-18 | 11:00, nightlight dies | black | (off screen) | lying -> sits up -> starts crawling | pile at her bed foot | as 16 |
| 19 | moonhall | black | sitting at his bed foot -> leans, opens the door (open from here on) | - | - | as 16 |
| 20-22 | moonhall / dark | black | 20 POV from his doorway; 22a kneeling at his bed foot, leaning out | crawling at the bed foot -> at the edge, hand out | pile of 12 | as 16 |
| 23 | moonhall | LR black, stairs black | kneeling at his bed foot | - (Mom and Dad on the couch) | - | as 16 |
| 24 | moonhall | **the hall: nothing on it** | (his doorway, far, in 24b) | at the edge, back to us (24b) | **pile of 12 on her bed** (duck, bunny, frog, bear on top) | as 16 |
| 25 | moonhall | black | kneeling at his bed foot, throwing | - | pile of 12 | thrown: pillow x 1.2, backpack 3.0, shoe 4.8, shoe 6.6: all floating |
| 26 | moonhall | black | jumps: pillow -> backpack -> shoe 1 -> **shoe 2 (x 6.6)** | - | pile of 12 | each dips as he lands |
| 27 | dark / moonhall | black | landing on shoe 2 at 6.6 | at the edge, freezes, hand pulled back | pile of 12 | pillow starts to sink |
| 28 | moonhall | black | on shoe 2, one foot, under the window | far at the edge (28b) | pile of 12 | **pillow, backpack, shoe 1 sink** (gone by "Halfway") |
| 29 | moonhall | black | on shoe 2 | - | - | shoe 2 sinking (1... 2...) |
| 30 | moonhall / dark | black | on shoe 2, windmilling | spins, grabs the **duck** | pile of 12 -> 11 in her hands | shoe 2 half under |
| 31 | dark / moonhall | black | -> **duck (x 8.4)** on "Jump" | throws the duck from her bed foot | duck lands on Land_Duck 8.4 | **shoe 2 gone** on "Jump" |
| 32 | moonhall | black | -> **bunny 10.2** -> **frog 12.0** | throws bunny, frog (off screen in 32) | bunny 10.2, frog 12.0; **duck sinks** (32a-c), bunny sinking (32c) | - |
| 33 | dark / moonhall | black | on the frog 12.0 | heaves the **bear**, gasps | bear lands **13.0** (short); **bunny gone**; frog sinking under him | - |
| 34 | moonhall | black | hops -> **bear 13.0**; 3.3 u of black to her bed | at the edge, reaching | **frog gone**; bear sinking | - |
| 35 | moonhall | black | the biggest jump, 13.0 -> her bed | ducks low on the bed | bear half under from the push | - |
| 36 | dark | black | **crashes onto her bed** (~x 17.5) | bounced | **bear gone**; 8 left on her bed: elephant, penguin, lion, unicorn, puppy, cat, turtle, owl | - |
| 37 | dark | black | sitting on her bed (18.2) | kneeling, hugging him (17.4) | the 8 round them | - |
| 38 | moonhall (memory diagram) | black | ghost Daniel only | - | memory copies of the 9 on Spot_1..9 | - |
| 39 | morning | planks (the floor gives nothing back: no sunk thing ever reappears) | 39a memory (= 13); 39b standing at x 2.0 | - | 39a memory 9 on spots; 39b none on the floor (the 8 on her bed) | gone (sank in 28-31) |
| 40 | evening (the next day) | planks | kneels at Spot_3 (40a), at x 8.0 (40b) | kneels at Spot_4 (40a), at x 9.4 (40b) | **the new line**: Spot_1 `ho_slippers` (set by Daniel), Spot_2 elephant, 3 penguin, 4 lion, 5 unicorn, 6 puppy, 7 cat, 8 turtle, 9 owl | - |
| 41 | sunset -> night | black from the window, both ways | 41a-b at x 8.0; 41c on his bed foot | 41a at 9.4; 41c on her bed foot | the 9 float on their spots, bobbing | - |

### Costumes and props
| who / what | state |
|---|---|
| Daniel's glasses | **on in every line he is in** (`glasses: true`); crooked only after a fall (7b, 13b end, 14b, 29b, 36); never off, never wiped off (39b he pushes them up) |
| Daniel | blue hoodie always; jeans by day (7, 14-15, 39b-41); pajama bottoms `av8_daniel_pj` in 13 (half asleep) and 16-38 |
| Mia | yellow striped tee + denim shorts by day (9-12, 14-15, 40-41); pink star pajamas `av8_mia_pj` at night (8, 16-37) |
| Mom / Dad | Mom lilac hoodie; Dad yellow shirt (sou'wester and satchel hidden in `cast()`); on the couch in 2a, 3a, 23a |
| the neighbour | bathrobe (`av8_neighbor`), pizza slice in 5, pickle jar from 6a, blanket over him at 6b |
| the bunny | GUARD badge + paper hat from 12 to its sinking in 32-33 |
| the duck | squeaks in 13b, 14a, 31b |
| doors | Daniel's: open by day, closed at night until 19b, then open; Mia's: open always (folded against the end wall) |
| nightlight / clock | on in 8 and 17 until "died"; the clock reads 9:00 in 8, 11:00 in 17 |
| bedside lamp (Daniel) | lit all night 16-38 |
| hall runner `HallRunner` | by day; under the water at night (hidden or covered) |

## Asset index (names as in `docs/ASSETS.md`)
- **Sets**: `gd_upstairs` (hall + DR + MR, nodes `HallWallL_0/1/2`, `HallWallR_0/1/2`, `HallCeiling`, `HallWindow`, `HallRunner`,
  `HallSconceA/B`, `Spot_1..9`, `Throw_*`, `Land_*`, `MiaBedEdge`, `FloorWater_Hall/_Dan/_Mia`, `DanWallFront`, `MiaWallFront`),
  `gd_living_room` (`WallFront`, `StairTread`), `cw_kitchen_room` (`WallFront`, night and sunrise window cards in code), the s7 aerial
  ring (`house_a..d`, `nt_*`, `st_*`, `cw_clock_tower`, `cw_school`).
- **Furniture**: `bed` x2, `nightstand` x2, `in_lamp_table`, `in_wardrobe` x2, `in_toy_box`, `in_bookshelf_full`, `in_poster`, `in_rug`,
  `curtain`, `door`, `frame`, `in_ceiling_lamp`, `in_lamp_floor`, `in_plant_pot`, `gd_couch`, `gd_coffee_table`, `gd_tv_stand`,
  `cw_fridge`, `cw_kitchen_chair`, `bt2_kitchen_table`, `bt2_kitchen_counter`.
- **Props**: the 12 guards `gd_plush_duck`, `gd_plush_frog`, `gd_plush_bunny`, `gd_plush_bear`, `gd_plush_elephant`,
  `gd_plush_penguin`, `gd_plush_lion`, `gd_plush_unicorn`, `gd_plush_puppy`, `gd_plush_cat`, `gd_plush_turtle`, `gd_plush_owl`;
  `gd_pillow`, `gd_backpack_float`, `shoe` x2 (or `gd_sneaker`), `gd_nightlight`, `gd_alarm_clock`, `gd_hands` (`HandCrossed`,
  `HandOpen`, `HandPinky`), `gd_rubber_duck`, `gd_toy_robot`, `gd_remote`, `shoe` (the LR sneaker), `gd_pizza_box` x6,
  `cw_pizza_slice`, `gd_pickle_jar`, `gd_blanket_drape`, `ho_slippers`.
- **Avatars**: `av2_daniel` (`glasses: true`) + `av8_daniel_pj`, `av2_sophie` + `av8_mia_pj`, `av2_mom`, `av2_dad`, `av8_neighbor`
  (from `av_crowd_10`), `av_crowd_31` (the kid in 2b).
- **Code** (no GLB): the black floor (palette, slow ripples, `uRings`, bubbles under a foot, `float()` / `sink()`, black creep, the
  spread front), the moon spot + shaft card, ballistic throws, dotted jump arcs, spot outlines, ghost Daniel, the cards.
- **Faces** (ASSETS 5.12): `f_dazed` (+ crooked glasses), `f_peek`, `f_salute`, `f_snore`.
- **New sound ids**: `plop glug click snore`.
- **Not used by this cut**: `cw_bear`, `cw_backpack`, `ho_shop_interior`, `cw_pizza_petes`, every `bt_*` / `kv3_*` / `gt_*`, `desk`,
  `chair`, `in_corkboard`, `bakePhoto`.

## Deviations from `docs/SCRIPT.md` / `docs/ASSETS.md` (decided here)
1. **No rule card (0) and no "TILL MORNING" card (2)**: FORMAT says no persistent title and the one-word captions carry the rule
   (s7 did the same). The icon cards (3), the counts (4, 29) and the name card (7) stay.
2. **No split screen in 16**: one through-door wide (16c) from Daniel's bed to Mia's (ASSETS §6's no-engine-change option); 16b gives
   his face first.
3. **The guards he stands on sink and stay gone** (duck, bunny, frog in 32-34, the bear in 36), as his own stuff does ("Behind me,
   everything sank", the three-second rule, "nobody comes back up"). So the next evening's line (40-41) is the 8 surviving plushies
   + **Mia's bunny slippers `ho_slippers` on `Spot_1`**, set down by Daniel. If the main session prefers all four back, the only
   consistent fix is to show them never sinking (he leaves each in under three seconds) and to cut the sinking from 32c / 33b / 34b
   (but the bear "already sinking" in 34 is in the script).
4. **38 shows the guards themselves** (memory copies on the 9 spots, each lit by an outline), not outlines alone, so the path of items
   is clearly visible again in the twist (the task's key visual); 39a replays the 13b mornings in `CUR.memory` with outlines.
5. **Glasses never leave his face**: "glasses flying" (7), "lifting off his nose" (35), "wipes his glasses" (39) become the crooked-
   glasses face and "pushes them up" (boat2 QA_FIXLIST: the fly-off prop is off for good).
6. **3a puts Mom and Dad on the couch at night** (wherever you are at sunset, you stay there: it agrees with 2a and 23a).
7. **2b's kid** is a one-beat stranger in the NK set re-dressed (ASSETS §2), not a family member.
8. **Mia grabs the duck in 30b** (on "THROW"), one line before SCRIPT's 32, so the cut answers his yell at once.
9. **The duck squeaks under him in 31b** (callback to 13-14; the duck is on screen).
10. **Throw landing marks**: the guards land on ASSETS' `Land_*` (8.4, 10.2, 12.0, 13.0), 0.2 u off `Spot_5..7`: invisible at these
    distances; kept so the sets author exports ASSETS' empties unchanged.
11. **37 is three sub-shots** (hug, OTS on her "path" line, OTS on his realisation) instead of SCRIPT's single hug shot.
12. **ECU budget**: 21 (her hand at the bed edge), 29a (the sneaker), 41b (the open hand) = ASSETS' three. 10b's crossed fingers are a
    MEDIUM from behind, as ASSETS 5.6 asks; 14a and 32b are insert-mediums (frames ~2 u), not ECUs.

## What was checked, and what was not
- **Checked:** every cut word exists in `build/timing.json`, and every time and duration in this file was computed from it by
  `/tmp/claude-0/s/949951425115/scratchpad/s8/sl/gen.py` with `buildSubs()`'s rule (first sub at `start - 0.05`, cuts at
  `word.s - 0.04`, `'word#n'` 0-based, `u` as a fraction of the line, the last line to `total + 1.6`); the header numbers come from
  the same script, which also recomputes every stated head % from the entry's `fov` and `r` (`r = h_mesh / (2 h tan(fov/2))`) and
  flags any mismatch over 1.5 points (none left). Daniel 0.46 and Mia 0.41 are ENGINE/ASSETS numbers; Mom / Dad / the neighbour /
  the kid are Daniel's head scaled by their meta heights (my estimate). Asset names were checked against `docs/ASSETS.md`; cue ids
  against `src/audio.py` (all used ids exist except the 4 new ones named in §0.4). R6 clip names (`jump fall climb whoa hold crouch
  sadwalk hello point look`) exist in `anims/r6.json`; face files exist in `faces/` except the 4 ASSETS 5.12 faces (fallbacks given).
- **Not checked (nothing here was rendered):** the s8 sets do not exist yet (`sets.js` is the placeholder; no `gd_*` model is built),
  so every camera is placed by hand against the PROPOSED map of §0.1 and the clearances (headboards, the pendant, doorway openings, the
  hidden wall segments, the open doors) are reasoned on paper, not raycast. The act authors must run
  `docs/lake_style/tools/measure.js` + `src/head_size.py` on the real sets and LOOK at stills at FRAC 0.2 / 0.5 / 0.8 (especially
  every side shot through a hidden `HallWallR_*`, the OTS shots and the top-downs). Head % for `P -> L` shots use my hand-computed
  lens-to-head distance. The sound cues are a plan (4 need new samples). All timings are the Piper placeholder's: 32b (0.38 s) and
  41a (0.45 s) are short only because Piper runs "Frog. Jump." and "No crossed" together; check them after the user's recording.
