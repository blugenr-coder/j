# Mia's Guards (#8): the r8 cut, 47 shots

This file is the authored cut for r8. It replaces the role of `docs/shotlist.md`. The old file stays as the reference for story beats, props and continuity: what each line has to show, who holds what, and the map.

The runnable form of every camera key below is **`web/test/sl_r8.js`** (run it with `TEST=sl_r8`). It holds the same 47 shots as sub-shot lists, `T.SUB[0..41]`, laid over the current act staging. Act authors should copy the lists from there into their acts and then make the staging changes listed under "Required restaging".

- **Timing:** every time in this file comes from the user-voice `build/timing.json` of 13:28 UTC (total 126.48 s; see `docs/USER_VOICE_R8.md`). Every cut and beat is keyed on a word, so a later re-time moves with the voice.
- **Coordinates:** all are frame-local.
  - `UP` = upstairs (300,0,0): the hall runs x 0..16, z ±2.2, ceiling 5.5. Daniel's room is x < -0.2, Mia's room is x > 16.2. His door is at x 0 and hers at x 15.9.
  - `LIV` = living room (420,0,0).
  - `KIT` = kitchen (460,0,0).

## 1. Global rules (apply to every shot)

- **Lens**
  - fov is 85 for all 47 shots. No shot needed 90-95; that range is allowed only for rooms, top-downs and crash CUs.
  - Faces stay inside the middle 60 % of the width except where noted.
  - Roll is 0 everywhere. No shot sets `roll`.
- **Head classes** (head height as % of frame height, the largest face ≥ 4 %):

  | Class | Head height |
  |---|---|
  | **W** wide | < 5 % |
  | **M** medium | 5-12 % |
  | **C** close | 12-20 % |
  | **X** crash CU | > 20 %, brief, at the peak of a crash only |

  Measured median over the 175 faces ≥ 4 % in the check stills: **8.6 %** (target 8-10 %). 5 % of those faces are above 20 %, all at crash peaks.
- **Drift (important)**
  - The engine drift orbits the camera around L (yaw share × v × 1.8 × hFOV deg/s). With a far L (looking down the hall, or a `whipTo`/`lookTo` 7-10 u away), a few degrees moves the lens several units. The first pass measured the lens at z 3.5-4.6 (outside the 2.2 u hall), at y 6 (above the ceiling) and inside door walls.
  - So every shot uses one of three bounded `mode: 'wander'` presets (defined at the top of `sl_r8.js`):

    | Preset | Value | Use |
    |---|---|---|
    | `D0` | `{v:0.25, yaw:0.4, pitch:0.15, push:0.25, mode:'wander'}` | L within about 4 u |
    | `DF` | `{v:0.2, yaw:0.12, pitch:0.08, push:0.2, mode:'wander'}` | far L, or any shot that ends on a far `whipTo`/`lookTo` |
    | `DR` | `{v:0.07, yaw:0.5, pitch:0.2, push:0.3, mode:'wander'}` | dread beats: near-still creep |

  - Four shots carry their own, lower preset: S23, S38, S47 and S42 (S42 is 0, a pure follow).
  - Never crane or orbit around a far L. When the lens has to travel, use an explicit `P` beat (with `lookTo` when the aim changes too). This is how S01, S05, S14, S17, S22, S23, S29, S30, S35, S37, S38, S46 and S47 move.
- **Moves**
  - Beat makers come from `E.B`, eased as listed.

    | Beat maker | Duration | Ease |
    |---|---|---|
    | `crashIn` | 0.42-0.5 s | inOut |
    | `pullOut` | 0.36-0.8 s | out |
    | `whip` / `whipTo` | 0.55-0.9 s | engine default (out where noted) |
    | `crane` | 0.45-0.9 s | out |
    | `orbit` | 0.6-0.9 s | default |
    | `push` | 0.6-2.2 s | default (in / out where noted) |

  - Fast moves (0.65-0.85 s) fall about every 2 s on top of the drift.
  - 90 beats in all over 126.5 s; the fast-move rate per minute was **not measured** (see section 7).
- **Cuts**
  - A line cut is at line start + `CAM.cutOffset`. The reference value is +0.03; **recommend `CAM.cutOffset = 0.03` in sets.js** (it is -0.05 now).
  - A mid-line `at` cut is at word.s - 0.04.
  - Every hard cut gets the engine's sub thump. S43 also has `thump: 1.4` and `riser: 0.45`.
- **Dissolves:** 7, all 0.12-0.18 s, all landing during a move. They are S04, S06, S10, S11, S13, S24 and S29.
- **Shake:** exactly one, on "crashed" (S43). No other shot shakes.
- **Look**
  - Lifted moonlight for the night shots.
  - No vignette, split tone, white flashes or motion blur.
  - `dof: true` only on the crash shots (S19, S22, S25, S36, S41, S45).
- **Captions:** one word, lower case, from the engine.
  - The one SFX caption is `SQUEAK`, at `[31,'jump',0.08]` for 0.5 s.
  - With the user voice, "Jump." at the end of line 31 runs 95.13-95.47, so the caption sits on the duck landing in S37. A longer gap would be a voice-side decision.
- **Faces**
  - Round-eye faces for Mia, Dad and the neighbour. Daniel always wears his glasses.
  - Hard face swaps on keywords, carried across cuts (`E.faceTL`):
    - Mia `f_c_scream` on 15 "screamed" and on 18 "danny";
    - Mia `f_c_gasp` on 27 "froze".
  - Other faces come from the act staging as listed per shot.
- **Sound:** music is flat, about 10 dB under the voice. A story SFX plays only while its source is on screen (examples are given per shot).
- **Twist rule:** "They're a path" must read only from the guards' even spacing, through camera and staging: S14, S38, S46 and S47. There are no rings, arcs, ghost Daniel, glows or labels (see section 5).

## 2. The shots

Each row gives the lines, the in (C = hard cut with thump, D x = dissolve of x s) and the head class. Then come:

- **Set / cast:** the set, the characters, their poses and face swaps.
- **Camera:** the keys (`P` position, `L` target, `a`/`e`/`r`/`head` orbit spec, `trk` follow, beats as `word → move`).
- **Sound:** the sounds on the shot.
- **Verified:** the 540x960 check stills, at fov 85, with the head % measured on each.

Times are shot start-end.

### ACT 1 (lines 0-13): S01-S16

**S01 HOOK**
- **Lines:** 0.00-6.12 (6.12 s), lines 0 + 1 up to "Nobody". In: first frame. Heads M→C→M.
- **Set / cast:**
  - UP hall at sunset turning to evening.
  - Daniel stands at the hall window, (7.0, 0, -1.0), 3/4 to the lens (ry -2.5), face normal. He is in frame 1.
  - On "every" (1.95) he runs -X to his bed foot (-0.3, 1.03, 0) by 2.95, face shock, then worried from 3.5.
  - The black floor spreads from the window (`SET.floorFront`) from 1.85.
  - His door is open (`danDoorOpen(1)`) for the whole shot.
  - On "Touch" his toe dips to the black; on "pulls" it jerks back.
- **Camera:** base P (9.3,1.55,1.4), L (7.3,2.05,-1.6), drift DF, ease out.
  - "town": push 0.62 over 1.1 s, out. The lens passes him at the left edge to the window and the sky.
  - "every": whipTo (3.2,0.1,0.3), 0.55 s, lead -0.05. Down to the floor as the black arrives.
  - "turns": P → (3.0,0.55,-0.6), 1.0 s, inOut. Low along the hall after him, on the -Z side so the open door leaf on the +Z wall stays out of frame.
  - "black": whipTo (-0.4,1.9,0), 0.7 s, out. Onto him standing on the bed foot.
  - "touch": push 0.72 over 1.0 s, out.
  - "pulls": crane -8, 0.8 s.
- **Sound:** sunset ambience, then the black-floor swell from 1.85; a toe-dip hiss on "Touch". No thump at frame 1.
- **Verified:**

  | t | Frame | Head |
  |---|---|---|
  | 0.3 | Daniel at the window | 8.0 % |
  | 1.2 | Daniel | 13.6 % |
  | 2.1 | window and sky | |
  | 3.1 | hall, his door | |
  | 4.0 | low on him at the bed | 9.3 % |
  | 4.9-6.1 | same | 11-12 % |

  - Clear in every still.
  - The toe dip is not in the stand-in staging.

**S02 dread 1**
- **Lines:** 6.12-7.49 (1.37 s), line 1 "Nobody comes back up." In: C. Head: none (no face).
- **Set / cast:** UP, evening. The empty hall over the black water.
- **Camera:** P (2.4,0.32,1.2), L (9.0,0.12,-0.9), drift DR, no beats.
- **Sound:** low water tone. The thump is ducked to about half (dread).
- **Verified:** 6.3, 6.8, 7.3 show the black hall with reflections; clear.

**S03**
- **Lines:** 7.49-9.44 (1.95 s), line 2 to "you#1". In: C. Head M.
- **Set / cast:** LIV at sunset. Mom and Dad on the couch (act1 tag `couch`).
- **Camera:** P (1.7,0.75,0.6), L (0,1.55,-3.4), drift D0.
  - "sunset": crane 9, 0.6 s.
  - "wherever": whip -38, 0.6 s, lead 0.2. The dissolve lands inside this whip.
- **Sound:** none extra.
- **Verified:** 7.8 (m 7.3 %, d 8.7 %), 8.5, 9.2; clear.

**S04**
- **Lines:** 9.44-10.67 (1.23 s), line 2 "you are, you stay there till morning". In: **D 0.15**. Head M.
- **Set / cast:** KIT. A kid (a1kid) at the table, stuck (tag `kid`).
- **Camera:** P (6.0,1.35,5.2), L (3.6,1.45,3.3), drift D0.
  - Cut: whipTo (2.5,1.35,2.7), 0.55 s, out.
- **Verified:** 9.6, 10.1, 10.5 (kid 5.4-6.2 %, seen from behind at the table); clear.

**S05**
- **Lines:** 10.67-13.51 (2.84 s), line 3. In: C. Head W.
- **Set / cast:** LIV, high over the furniture islands and the floaters (tag `wide`).
- **Camera:** P (6.6,3.6,5.6), L (-0.5,0.5,-1.6), drift DF.
  - "islands": orbit 14, 0.8 s.
  - "small": P → (3.6,0.55,2.6), 0.9 s, out, together with whipTo (1.2,0.15,0.4), 0.9 s, out. Down to the floaters at water level.
- **Sound:** a small float plink on "floats" (the floaters are on screen).
- **Verified:** 11.1, 12.1, 13.1 (heads 3-4.5 %); clear. **The "FURNITURE = SAFE" card shows: remove it.**

**S06**
- **Lines:** 13.51-15.79 (2.28 s), line 4. In: **D 0.15** (during S05's descent). Head M.
- **Set / cast:** LIV, ground level on the robot and the sneaker sinking (tag `count`).
- **Camera:** P (2.5,0.42,2.3), L (0.95,0.35,-0.1), drift D0.
  - "three": push 0.8 over 1.1 s, in.
  - "sinks": crane -14, 0.7 s, lead -0.1.
- **Sound:** a glug on "sinks", on screen.
- **Verified:** 13.8, 14.7, 15.4 (5-7 %); clear. **The counters "2" and "3" and the sink sparkles show: remove them.**

**S07**
- **Lines:** 15.79-20.49 (4.70 s), line 5 + line 6 to "He". In: C. Head M.
- **Set / cast:** KIT. The neighbour hops box to box to the fridge (tags `nbr`, then `sink`).
- **Camera:** trk ['nbr',[0,1.6,0],1], a 48, e 12, head 0.055 (hm 0.58), drift DF.
  - "fridge": orbit -20, 0.8 s.
  - "snack": crane -8, 0.5 s.
  - Line 6 "every": whipTo (-2.5,0.3,-1.8), 0.65 s. Back to the boxes sinking behind him.
  - "behind": push 0.85 over 0.8 s.
- **Fixed on this pass:** the first pass's a -42 and its whip -95 + crane pull-out put the lens in the curtain and above the ceiling.
- **Sound:** a box-hop thud per hop; glugs on "sank".
- **Verified:** 16.3-19.1 (neighbour 5-6 %), 20.0 (bubbles where the boxes sank); clear.

**S08**
- **Lines:** 20.49-21.92 (1.43 s), line 6 "He slept on the fridge till morning." In: C. Head M→C.
- **Set / cast:** KIT at sunrise. The neighbour asleep on the fridge (tag `sleep`).
- **Camera:** P (-2.6,3.4,-2.2), L (-5.4,3.3,-5.3), drift D0.
  - "fridge": push 0.8 over 1.0 s.
- **Verified:** 20.7, 21.2, 21.7 (9-14 %); clear.

**S09**
- **Lines:** 21.92-24.15 (2.23 s), line 7 to "I'd". In: C. Head M.
- **Set / cast:** UP, morning. Daniel walks to the lens and trips on nothing (tag `walk`).
- **Camera:** P (6.6,1.15,1.1), L (2.2,1.45,0), drift D0.
  - "trip": crane -14, 0.6 s.
  - "everything": push 0.75 over 0.7 s, out.
- **Verified:** 22.2, 23.0, 23.8 (5.6-7.2 %); clear. **The "DANIEL (me)" card shows: remove it.**

**S10**
- **Lines:** 24.15-25.66 (1.51 s), line 7 "I'd sink on the first box." In: **D 0.18**. Head M.
- **Set / cast:** KIT. Imagined: Daniel on a pizza box, sinking (tag `box`).
- **Camera:** P (-0.4,0.45,1.6), L (-1.9,0.6,-0.8), drift D0.
  - Cut: whipTo (-1.9,1.6,-0.8), 0.8 s, out (up from the box to his face).
- **Sound:** a glug as the box goes under.
- **Verified:** 24.4, 24.9, 25.4 (7.6-8.8 %); clear.

**S11**
- **Lines:** 25.66-27.57 (1.91 s), line 8. In: **D 0.15**. Head M→W.
- **Set / cast:** UP, Mia's room. Past the nightlight onto Mia in bed (tag `mia`).
- **Camera:** P (20.5,1.5,-2.35), L (19.3,1.6,0), drift D0.
  - "scared": pullOut 2.0, crane 18, 0.8 s.
- **Fixed on this pass:** 2.4/32 put the lens in her ceiling.
- **Verified:** 25.9, 26.6 (9.2-9.4 %), 27.3 (4.6 %, the dark room); clear.

**S12**
- **Lines:** 27.57-31.23 (3.66 s), line 9. In: C. Head M.
- **Set / cast:** UP at Mia's door. Two-shot: Mia makes Daniel promise (tag `side`).
- **Camera:** L (15.15,1.55,0), a -48, e 2, r 3.2, drift D0.
  - "if": orbit -16, 0.8 s (to the OTS onto Mia).
  - "scream": push 0.8 over 1.0 s.
- **Fixed on this pass:** orbit -30 put the lens inside Daniel's head (19 %).
- **Verified:** 28.1, 29.4, 30.7 (d 9.7-11.4 %, m 7.9-8.6 %); clear.

**S13**
- **Lines:** 31.23-33.42 (2.19 s), line 10. In: **D 0.12** (during S12's push). Head M→C.
- **Set / cast:** UP. From behind Daniel: his hand behind his back, fingers crossed (tag `behind`).
- **Camera:** P (11.9,1.05,-1.0), L (14.6,1.25,0), drift D0.
  - "with": lookTo (14.3,0.95,0.05) + dolly 0.55, 0.9 s, inOut (onto the crossed fingers).
- **Verified:** 31.6, 32.3, 33.1. The crossed hand reads big in the foreground. OCC is flagged by his own body, which is intended.

**S14 THE PLANT**
- **Lines:** 33.42-37.56 (4.14 s), line 11. In: C. Head W (Mia far, by design).
- **Set / cast:** UP, evening. Mia lines the guards down the hall (tag `row`).
- **Camera:** P (0.35,0.42,-0.95), L (9.0,0.45,0.3), drift DF.
  - "down": track to (10.2,0.45,0.3), 1.0 s.
  - "from": P → (1.6,3.7,1.0), 0.9 s, out. Up the wall to see the whole even line from door to door.
- **Fixed on this pass:** a crane round the far L put the lens through the -Z wall.
- **Verified:** 33.8-37.1 (Mia 2.1-2.6 %; the line of guards reads evenly spaced); clear.

**S15**
- **Lines:** 37.56-39.69 (2.13 s), line 12. In: C. Head M.
- **Set / cast:** UP. Mia salutes the bunny; low.
- **Camera:** P (2.5,0.85,1.35), L (5.1,1.2,0.4), drift D0.
  - "for": push 0.75 over 0.9 s, plus orbit 15.
- **Verified:** 37.9, 38.6, 39.4 (9.7-10.3 %); clear.

**S16**
- **Lines:** 39.69-42.57 (2.88 s), line 13. In: C. Head M.
- **Set / cast:** UP, sunrise. Daniel stumbles over a guard every two steps (tag `out`).
- **Camera:** trk DAN(1.0), a 108, e 6, head 0.065, drift DF.
  - "guard": crane -10, 0.45 s.
  - "steps": orbit -14, 0.6 s.
- **Fixed on this pass:** a 66 put his half-open door leaf over a third of the frame. Now the lens is on the -Z side and the leaf stays at the left edge.
- **Verified:** 40.1, 41.1, 42.1 (8.6-11 %); clear. The leaf is a dark strip at the left edge.

### ACT 2 (lines 14-27): S17-S33

**S17**
- **Lines:** 42.57-45.10 (2.53 s), line 14 to "I". In: C. Head M→C.
- **Set / cast:** UP, evening. Ground level at the duck: his foot, the squeak, flat on his face toward the lens.
- **Camera:** P (3.1,0.38,-0.5), L (1.0,0.45,0), drift D0.
  - "sent": P → (4.2,0.9,-0.6) + lookTo (2.4,0.7,0), 0.7 s, out.
- **Sound:** a duck squeak when his foot hits it (on screen), then a body thud.
- **Verified:** 43.0 (7.7 %), 43.8 (15.7 %), 44.7 (18 %, face-plant); clear. The frog sits big at the lens (a prop near the lens).

**S18**
- **Lines:** 45.10-46.90 (1.80 s), line 14 "I threw every guard onto her bed." In: C. Head W.
- **Set / cast:** UP, Mia's room. Past her headboard, the guards land on her bed (tag `throw`).
- **Camera:** P (20.7,3.1,1.45), L (16.2,1.45,0), drift DF.
  - "guard": crane -8, 0.6 s.
- **Sound:** soft plush thumps as they land.
- **Verified:** 45.4, 46.0, 46.6. Daniel (4 %) is seen through her door past the bedpost; the guards land in the foreground. The OCC flag is the bedpost, which is intended.

**S19 CRASH 1**
- **Lines:** 46.90-49.80 (2.90 s), line 15. In: C. Head M → **X** → C.
- **Set / cast:** UP. Mia in her doorway (tag `ots`). Face `f_c_scream` on "screamed".
- **Camera:** trk MIA(1.5), a -75, e 6, head 0.06, drift D0, dof.
  - "no": crashIn 0.26, 0.42 s, lead -0.06.
  - "they": pullOut 3.0, crane 12, 0.55 s.
- **Verified:** 47.3 (7.5 %), 48.4 (35 %, crash CU), 49.4 (15 %). After the pull-out Mia is seen from behind, because the old staging turns her into her room. Accept it, or have act2 keep her facing the hall.

**S20**
- **Lines:** 49.80-53.36 (3.56 s), line 16. In: C. Head W.
- **Set / cast:** UP. The sun goes down in the hall window; the black floor; his bed; her bed (tag `win`).
- **Camera:** P (7.5,1.0,1.7), L (7.2,2.7,-2.2), drift DF.
  - "down": whipTo (6.4,0,-0.6), 0.6 s, out.
  - "i": whipTo (-0.9,2.4,0), 0.6 s.
  - "she": whipTo (16.9,1.9,0.3), 0.7 s.
  - "hers": push 0.75 over 0.8 s, out.
- **Verified:** 50.3 (window), 51.6 (Daniel on his bed through his door, 4 %), 52.8 (Mia on hers, 4.7 %); clear.

**S21 dread 2**
- **Lines:** 53.36-55.24 (1.88 s), line 17. In: C. Head M.
- **Set / cast:** UP, Mia's room. The clock and the nightlight in the foreground, Mia beyond; it dies on "died".
- **Camera:** P (20.45,1.3,-3.05), L (19.3,1.7,0.1), drift DR, no beats.
- **Sound:** the nightlight click on "died" (on screen). The thump is ducked.
- **Verified:** 53.6, 54.3, 55.0 (7.2-7.5 %); clear.

**S22 CRASH 2**
- **Lines:** 55.24-58.05 (2.81 s), line 18. In: C, opening already moving. Head **X** → C → M.
- **Set / cast:** UP, Mia's room. She bolts upright, then on "I'm" crawls -X on the duvet (x 18.9 → 16.9). Face `f_c_scream` on "danny".
- **Camera:** L (19.2,2.1,0.1), a -90, e 5, head 0.085, drift D0, dof.
  - Cut: crashIn 0.34, 0.42 s, out.
  - "i'm": P → (18.9,2.5,-1.7) + lookTo (17.2,1.4,0.3), 0.7 s, out. A snap up and round to her -Z side; she crawls away toward her door with plushies at the lens.
- **Do not trk 'mia' here:** act2's `crawl()` moves the model, not the group, so the follow aimed at the hall.
- **Fixed on this pass:** the first pass's pull-out 3.6/30 put the lens inside the door wall.
- **Verified:** 55.7 (27.5 %), 56.6 (25 %), 57.3 (13.7 %), 57.8 (8.5 %); clear.

**S23**
- **Lines:** 58.05-62.94 (4.89 s), line 19 + line 20 to "Mia". In: C. Head M → W.
- **Set / cast:** UP, Daniel's room. He sits on his bed by his door, leans, opens it; moonlight in the hall (tag `pov` from line 20).
- **Camera:** P (-3.5,2.5,3.6), L (-0.8,1.9,0.1), drift {v 0.1, yaw 0.1, pitch 0.05, push 0.3, wander}.
  - "leaned": orbit -40, 0.8 s.
  - "opened": P → (1.1,1.7,0.0), 1.2 s, inOut, on the doorway's centre line, with whipTo (9.0,0.6,-0.4), 1.2 s.
  - Line 20 "black": P → (2.4,1.0,0) + lookTo (9.0,0.3,-0.2), 0.8 s, out. Forward and down over the black.
- **Fixed on this pass:** a crane here swung the lens back into his mattress.
- **Sound:** the door latch on "opened".
- **Verified:** 58.5, 59.5, 60.5 (5.4-6.3 %), 61.5, 62.5 (the moonlit black hall, Mia 1.8 % far at her bed); clear.

**S24 dread 3**
- **Lines:** 62.94-66.12 (3.18 s), line 20 "Mia was crawling..." + line 21. In: **D 0.12** (during S23's descent). Head M→C.
- **Set / cast:** UP. Low over the black water at her doorway; Mia crawls to her bed edge.
- **Camera:** P (13.35,0.45,0.95), L (16.0,1.6,0.2), drift DR.
  - "crawling": push 0.85 over 2.2 s, inOut.
- **Verified:** 63.4 (9.6 %), 64.5 (13.7 %), 65.6 (12.4 %); clear.

**S25 CRASH 3**
- **Lines:** 66.12-68.12 (2.00 s), line 22 to "She". In: C. Head M → **X**.
- **Set / cast:** UP. Daniel at his doorway yelling (tag `dan`).
- **Camera:** L (-0.1,2.1,0), a 90, e -8, head 0.07, drift D0, dof.
  - "stop": crashIn 0.3, 0.45 s, lead -0.1.
  - Then pullOut 2.6, crane 10, 0.38 s, lead +0.42 (a snap out before the cut).
- **Verified:** 66.4 (7.1 %), 67.1 (6.5 %), 67.8 (19.8 %); clear. His door leaf is at the left edge.

**S26**
- **Lines:** 68.12-69.75 (1.63 s), line 22 "She was screaming too loud to hear." In: C. Head M.
- **Set / cast:** UP. Mia at the edge of her bed, screaming (tag `mia`).
- **Camera:** L (15.95,1.9,0.3), a -95, e -6, head 0.09, drift D0.
  - "loud": orbit 20, 0.6 s.
- **Verified:** 68.4, 68.9, 69.5 (11-12 %); clear. The first pass's trk lost her.

**S27**
- **Lines:** 69.75-71.39 (1.64 s), line 23 to "It". In: C. Head W→M.
- **Set / cast:** LIV. Mom and Dad stuck on the couch island; the black stairs (tag `liv`).
- **Camera:** P (4.4,3.2,3.0), L (-1.6,1.4,-2.8), drift DF.
  - "stuck": crane -12, 0.7 s, plus push 0.8 over 0.8 s.
- **Verified:** 70.0, 70.6, 71.1 (3.8-5.4 %); clear.

**S28**
- **Lines:** 71.39-72.90 (1.51 s), line 23 "It was me or nobody." In: C. Head C → W.
- **Set / cast:** UP. Daniel at his doorway (tag `dan`).
- **Camera:** L (-0.3,2.1,0), a 80, e -6, head 0.15, drift D0.
  - "nobody": pullOut 3.3, crane 28, 0.6 s, lead -0.05.
- **Verified:** 71.6 (15 %), 72.2 (13.6 %), 72.7 (4.4 %, alone in the black hall); clear.

**S29**
- **Lines:** 72.90-75.25 (2.35 s), line 24. In: **D 0.15** (during S28's pull-out). Head M (Mia's back).
- **Set / cast:** UP, Mia's room. Over her pillow: the guard pile on her bed, Mia's back (tag `pile`).
- **Camera:** P (20.6,3.3,-1.05), L (17.1,1.3,0), drift DF.
  - "where": whipTo (1.0,2.0,0), 0.6 s. Down the hall to his warm doorway.
  - "thrown": push 0.8 over 0.8 s.
- **Verified:** 73.2, 74.1 (Mia 5.2-5.7 %, the pile), 74.9 (his doorway far, Daniel 1.1 %); clear.

**S30**
- **Lines:** 75.25-78.72 (3.47 s), line 25. In: C. Head M→W.
- **Set / cast:** UP. Daniel at his door throws pillow, backpack and two shoes; they land in a line (tag `line`).
- **Camera:** P (4.2,1.6,-1.25), L (0,1.9,0), drift DF.
  - "door": P → (9.6,3.2,1.0), 1.3 s, inOut, with whipTo (3.6,0.3,0), 1.3 s. The lens flies back and up as each thing lands.
  - "two": crane -6, 0.5 s.
- **Sound:** a thud per landing (on screen).
- **Verified:** 75.8 (7.2 %), 77.0, 78.2 (3-4 %, the line of his things); clear.

**S31**
- **Lines:** 78.72-81.52 (2.80 s), line 26. In: C. Head M.
- **Set / cast:** UP. He jumps pillow → backpack → shoe → shoe toward the lens.
- **Camera:** trk ['dan',[0,1.2,0],0.75], L (3.2,1.2,0), a 74, e 4, head 0.055, drift DF.
  - "backpack": orbit 10, 0.6 s.
  - "shoe": crane 8, 0.5 s.
- **Fixed on this pass:** e -6 with a crane of -10 put the lens under the floor and outside the house.
- **Sound:** a squish per hop.
- **Verified:** 79.1, 80.1, 81.1 (6.5-8 %); clear.

**S32**
- **Lines:** 81.52-82.26 (0.74 s), line 27 to "She". In: C. Head M (Mia OTS).
- **Set / cast:** UP. OTS over Mia down the hall to him coming (tag `ots`).
- **Camera:** P (17.7,2.55,0.75), L (6.6,1.9,0), drift DF.
  - "coming": push 0.8 over 0.7 s.
- **Verified:** 81.6, 81.9, 82.2 (Mia's back 10-13 %, Daniel 2.2 % mid-hop); clear.

**S33 dread 4**
- **Lines:** 82.26-84.10 (1.84 s), line 27 "She stopped screaming and froze." In: C. Head M→C.
- **Set / cast:** UP. Mia at her bed edge (tag `mia`). Face `f_c_gasp` on "froze".
- **Camera:** L (16.0,1.9,0.25), a -100, e -4, head 0.1, drift DR, no beats.
- **Verified:** 82.5, 83.2, 83.8 (11.4-13.4 %); clear.

### ACT 3 (lines 28-41): S34-S47

**S34**
- **Lines:** 84.10-87.55 (3.45 s), line 28. In: C. Head M.
- **Set / cast:** UP. Daniel on the last shoe; behind him everything sinks.
- **Camera:** P (9.7,0.5,0.55), L (4.6,1.15,-0.2), drift DF.
  - "halfway": pullOut 1.5, crane 18, 0.7 s.
- **Fixed on this pass:** 1.9/30 put the lens through the +Z wall.
- **Sound:** glugs behind him (on screen).
- **Verified:** 84.6 (9 %), 85.8 (8.3 %), 87.0 (6.3 %); clear.

**S35 dread 5**
- **Lines:** 87.55-90.62 (3.07 s), line 29. In: C. Head: none → C.
- **Set / cast:** UP. Ground level on his last shoe sinking.
- **Camera:** P (7.35,0.3,0.6), L (6.6,0.22,0), drift DR.
  - "one": P → (8.4,0.5,0.9) + lookTo (6.6,1.85,0), 1.0 s, out. Up his body to his face on "Two."
- **Sound:** a slow glug and the silence after "Two."
- **Verified:** 88.0, 89.1 (shoe ECU), 90.2 (11.5 %); clear. **The "2..." counter shows: remove it.**

**S36 CRASH 4**
- **Lines:** 90.62-92.61 (1.99 s), line 30. In: C. Head M → **X**.
- **Set / cast:** UP. Daniel yelling at Mia (`f_c_terror`).
- **Camera:** L (6.6,1.95,0), a 90, e -6, head 0.06, drift D0, dof.
  - "throw": crashIn 0.26, 0.45 s, lead -0.08.
  - "them": pullOut 2.8, crane 12, 0.36 s, lead +0.32.
- **Verified:** 90.9 (7.4 %), 91.6 (8.6 %), 92.3 (38.8 %, crash CU); clear.

**S37**
- **Lines:** 92.61-95.42 (2.81 s), line 31. In: C. Head M.
- **Set / cast:** UP. OTS over Mia as she throws the duck; it lands in front of him.
- **Camera:** P (18.5,2.6,-0.95), L (8.4,1.0,0), drift DF.
  - "duck": P → (11.0,1.55,0.85), 1.0 s, inOut. The lens flies out after the duck.
  - "jump": push 0.8 over 0.6 s.
- **Sound:** the duck squeak on its landing; the caption `SQUEAK` at "jump" + 0.08 for 0.5 s (the duck is on screen).
- **Verified:** 93.0 (Mia's back 13.9 %), 94.0 (7.5 %), 95.0 (8.4 %, duck at his feet); clear.

**S38**
- **Lines:** 95.42-99.66 (4.24 s), line 32. In: C. Head W→M.
- **Set / cast:** UP. Bunny, frog: he hops each guard toward the lens.
- **Camera:** P (14.2,0.85,0.55), L (8.4,1.6,0), drift {v 0.08, yaw 0.1, pitch 0.05, push 0.4, wander}.
  - "frog": whipTo (10.2,1.3,0), 0.65 s.
  - "each": P → (14.4,3.3,1.0) + lookTo (8.0,0.2,-0.2), 0.9 s, out. Up to see one guard per jump down the hall.
- **Fixed on this pass:** a trk'd lens ran past the hall end into her door frame at x 16.1, and the crane went through the wall.
- **Sound:** a squish per landing.
- **Verified:** 95.8 (4.4 %), 96.7 (5.7 %), 97.5 (9 %), 97.9, 98.4, 99.2 (6.9-8.3 %, high, the ripples of the guards behind him); clear.

**S39**
- **Lines:** 99.66-102.72 (3.06 s), line 33. In: C. Head C (his OTS) + W (Mia).
- **Set / cast:** UP. OTS behind Daniel on the frog onto Mia heaving the big bear; it lands short.
- **Camera:** P (10.5,3.0,-1.1), L (16.4,1.6,0.1), drift DF.
  - "heavy": whipTo (13.1,0.3,0.1), 0.7 s.
  - "short": push 0.8 over 0.7 s.
- **Fixed on this pass:** the first pass had his head at 21-29 %; the lens is now higher and farther.
- **Verified:** 100.1, 101.2 (d 11.8-12.9 %, Mia 3.6 %), 102.3; clear.

**S40**
- **Lines:** 102.72-104.24 (1.52 s), line 34 to "The". In: C. Head C→M.
- **Set / cast:** UP. Behind him onto the bear and her bed.
- **Camera:** L (13.0,2.0,0), a -112, e 18, head 0.09, drift D0.
  - "two": pullOut 1.65, crane 20, 0.7 s.
- **Verified:** 103.0 (12.3 %), 103.5 (6.8 %), 104.0 (5.4 %); clear.

**S41 dread 6 + CRASH 5**
- **Lines:** 104.24-108.32 (4.08 s), line 34 "The bear was already sinking." + line 35 to "Not". In: C. Head M → **X** → M.
- **Set / cast:** UP. **Daniel holds on the sinking bear (Land spot 13.0) until "Not"** (restaging, see section 5). Face `f_c_terror`.
- **Camera:** P (14.6,0.5,1.3), L (13.0,1.75,0), drift DR, dof. Low, near-still on the bear.
  - Line 35 "jump": crashIn 0.42, 0.45 s, lead -0.05. On "Biggest jump", the biggest jump.
  - "everything": pullOut 2.2, crane 14, 0.5 s.
- **Sound:** a slow sinking glug under "The bear was already sinking".
- **Verified:** with the stand-in hold: 104.7, 105.5 (11.4 %), 106.3, 107.1 (22-24 %, crash), 107.9 (11.3 %); clear.

**S42**
- **Lines:** 108.32-109.03 (0.71 s), line 35 "Not tonight." In: C. Head M.
- **Set / cast:** UP. The leap over the lens into her room; Mia in her doorway beyond. Face `f_c_brave` from "Not".
- **Camera:** P (14.1,0.7,-1.25), trk DAN(1.0), drift 0. Pure follow: the look rides him over the lens.
- **Sound:** a riser from 108.3 into S43.
- **Verified:** 108.4, 108.7, 108.9 (Daniel mid-air 8.8-9.9 %, Mia 13.7 %); clear.

**S43 THE SHAKE**
- **Lines:** 109.03-110.81 (1.78 s), line 36. In: C, with riser 0.45 and thump 1.4. Head M.
- **Set / cast:** UP, Mia's room. He crashes onto her bed among the plushies.
- **Camera:** L (18.4,1.6,0.2), a 0, e 8, head 0.07, drift D0, **shakeAt "crashed"** (the only shake).
- **Sound:** a bed crash impact on "crashed".
- **Verified:** 109.3 (11.4 %), 109.9 (12.1 %), 110.5 (12.5 %); clear.

**S44**
- **Lines:** 110.81-113.07 (2.26 s), line 37 to the second "They're". In: C. Head M→C.
- **Set / cast:** UP, Mia's room. Mia hugs him on her bed.
- **Camera:** L (17.8,2.0,0.05), a -30, e 4, head 0.09, drift D0.
  - "they're": orbit 62, 0.9 s, plus crane 12, 0.9 s.
- **Fixed on this pass:** orbit 85 put his back over her.
- **Verified:** 111.2, 111.9, 112.7 (d 12-13 %, m 8.5-10.5 %); clear.

**S45 THE TWIST + CRASH 6**
- **Lines:** 113.07-115.46 (2.39 s), line 37 "They're a path. So you can come when I scream." In: C. Head M → **X** → C.
- **Set / cast:** UP. Through her doorway onto Daniel on her bed.
- **Camera:** P (13.9,1.95,0.35), L (18.1,2.2,0.3), drift DF, dof.
  - "path": crashIn 0.24, 0.48 s, lead -0.06.
  - "come": pullOut 2.0, crane 8, 0.55 s.
- **Fixed on this pass:** 2.6 plus drift put the lens in the wall.
- **Verified:** 113.4 (9.2 %), 114.3 (35 %, crash CU), 115.1 (20 %); clear.

**S46**
- **Lines:** 115.46-118.71 (3.25 s), line 38. In: C. Head: none (the line).
- **Set / cast:** UP, night hall (act3 tag `b`). A guard on every spot, Daniel and Mia out of shot.
  - The act must hide HallCeiling, DanCeiling and MiaCeiling for the top-down.
  - **Remove the act3 outlines, arcs and ghost.**
- **Camera:** P (-0.2,2.0,0.35), L (9.0,0.35,0), drift DF.
  - At 0.12/0.62/1.12/1.62 s: four hops, each move +1.8 x over 0.46 s, inOut, one jump per guard on the line's rhythm.
  - "exactly": P → (6.0,13.5,0) + lookTo (8.6,0,0), 1.0 s, inOut, to the top-down: the even spacing door to door.
- **Sound:** a soft tick per hop, matching the guard steps.
- **Verified:** 116.0, 117.1 (the line from the bed foot), 118.2 (top-down, the line reads evenly spaced); clear. The current act outlines show: remove them.

**S47 ENDING**
- **Lines:** 118.71-126.48 (7.77 s, no fade), lines 39 + 40 + 41. In: C. Head M.
- **Set / cast:**
  - Line 39: morning memory. Daniel walks x 0.6 → 5.6 (z 0.45) stumbling over each guard.
  - Line 40: evening. Daniel kneels at (4.7,0,0.75) and Mia at (6.5,0,-0.75), both facing -X, setting guards down two steps apart.
  - Line 41: they kneel at 7.75 / 9.05, pinky linked; Daniel's other hand open behind his back, palm to the lens.
- **Camera:** P (3.4,0.45,-1.75), L (1.8,1.0,0.3), drift {v 0.1, yaw 0.2, pitch 0.1, push 0.2, wander}. A low profile from the -Z wall; he crosses the frame.
  - "tripping": lookTo (4.6,0.9,0.3), 1.3 s, inOut (pan with him).
  - Line 40 "now": P → (2.2,1.45,-0.6) + lookTo (5.8,0.9,0), 0.8 s, out. Round to his door end: both kneel facing the lens with the line receding behind them.
  - "and": push 0.85 over 1.0 s, inOut.
  - Line 41 "no" (lead -0.12): P → (4.4,0.5,-1.4) + lookTo (9.0,0.7,0.2), 0.7 s, inOut. Low 3/4 down the line behind Daniel.
  - "fingers": push 0.8 over 1.3 s, **in** (the ending push past his open hand down the evenly spaced guards to Mia; ends on the last frame).
- **Sound:** music resolves under the voice; a soft plush set-down on "guards".
- **Verified:**

  | t | Frame | Head |
  |---|---|---|
  | 119.1, 119.9 | profile | 8.1-8.7 % |
  | 120.6 | the guards | |
  | 121.4 | Daniel kneeling | 9 % |
  | 121.9-123.8 | both facing the lens | d 8-10 %, m 5-6 % |
  | 124.6-126.4 | his back and open hand, Mia beyond, the guards' line | d 7.6-11 %, m 5-7 % |

  - All clear.
  - **Line 39's act staging hides HallWallR_0/1, so the -Z camera sees sky behind him: keep those walls in.**

## 3. Ownership by act (a shot belongs to the act where it starts)

| Act | Lines | Shots | Spanning shots |
|---|---|---|---|
| act1 | 0-13 | S01-S16 (16 shots) | S01 spans 0-1; S07 spans 5-6 |
| act2 | 14-27 | S17-S33 (17 shots) | S23 spans 19-20; S24 spans 20-21 |
| act3 | 28-41 | S34-S47 (14 shots) | S41 spans 34-35; S47 spans 39-41 |

No shot crosses an act border, so no act needs another act's line.

## 4. Stats (from the engine's SEGS on the 13:28 timing)

- 47 shots.
- Durations: median 2.35 s, mean 2.69 s, min 0.71 s (S42), max 7.77 s (S47).
- Hook: S01, 0-6.12, unbroken, Daniel in frame 1. It is 0.1 s over the 5-6 s target because "Nobody" falls at 6.17 in the user voice. Cutting at "comes" instead would break the line.
- Ending: S47, 7.77 s, a push with no fade.
- Crash dolly-ins: 6, each left by a snap pull-out (S22's is an explicit snap `P` beat).

  | Shot | Word |
  |---|---|
  | S19 | "No" |
  | S22 | "DANNY" |
  | S25 | "STOP" |
  | S36 | "THROW" |
  | S41 | "jump" |
  | S45 | "path" |

- Near-still dread beats: 6 (S02, S21, S24, S33, S35, and the first half of S41), each after a run of fast moves.
- Dissolves: 7, at 0.12-0.18 s, all during moves.
- Shake: 1 (S43, "crashed").
- Beats in all: 90 (whips, crashes, pull-outs, cranes, orbits, pushes, hops).
- Head median: 8.6 % over faces ≥ 4 %.
- Shots that end tighter or wider than they start (estimated from the stills, not measured as a ratio):
  - More than 1.5x tighter: about 13 of 47, which is about 28 %. They are S01 (part), S08, S13, S17, S19, S22, S24, S25, S35, S36, S41, S45 and S47.
  - Below 0.8x: about 12 of 47, which is about 26 %. They are S05, S11, S14, S18, S20, S22 (end), S28, S30, S34, S38, S40 and S46.

## 5. Required restaging and removals (for the act authors)

### act1
- **Hook (lines 0-1):** Daniel in the UP hall.
  - At the window (7.0,0,-1.0), ry -2.5, until 1.95.
  - Runs -X to his bed foot (-0.3, DUVET, 0) by 2.95.
  - Stands there through 6.12.
  - Toe dips the black on "Touch" and snaps back on "pulls".
- **Door:** his door is open (`SET.danDoorOpen(1)`) for lines 0-1 (sets.js closes it for lines < 19 unless a shot sets it).
- **Look and floor:** sunset → evening at 1.6; `SET.floorFront('up', k, window)` from 1.85 over 1.2 s.
- **Reference:** the stand-in in `sl_r8.js` (`stand()`) is the reference.
- **Line 7:** keep the walk-and-trip.
- **Remove:**
  - the "DANIEL (me)" card (line 7);
  - the "FURNITURE = SAFE" card (line 3);
  - the "2" and "3" counters and the sink sparkles (line 4).

### act2
- **Line 15:** optionally keep Mia facing the hall after "They" (S19's pull-out currently sees her back).
- **Line 18:** as is. The camera handles the crawl.
- **Remove:** any count or caption card.

### act3
- **Line 35:** Daniel must **hold on the bear at Land spot 13.0 until "Not"**, crouched, and leap on "Not" into her room. Now he leaps on "Biggest".
  - The stand-in in `sl_r8.js` (`T.SHOTS[35]` wrapper) only stands him there; author a real crouch.
  - Keep the leap path over S42's lens.
- **Line 39:** keep the morning stumble walk.
  - **Do not hide HallWallR_0 / HallWallR_1**; S47 looks at +Z from the -Z side.
  - Remove the outlines (`stageOutlines`).
- **Lines 40-41:** the pair's shift from (4.7 / 6.5) to (7.75 / 9.05) happens at the line-41 start, inside the "No" move. Alternatively, keep line 41 at the line-40 spots and move S47's "no" target -3.0 in x.
- **Line 38:** remove the stage outlines, the ghost Daniel and the arcs. Hide the three ceilings for the top-down.
- **Remove:**
  - the "2..." counter (line 29);
  - every `stageOutlines` ring (lines 32-34, 38-39);
  - the sparkles on the sinking shoe (line 29);
  - any floor diagram.

  Real water ripples around a landing guard may stay.

### sets.js
- `CAM.cutOffset = 0.03`.
- Lift the night look per `docs/LOOK_R8.md`.

## 6. Check method (what was verified)

- **Tool:** scratch QA tool (`/tmp/claude-0/s/949951425115/scratchpad/s8r/shot/shoot.js`, adapted from `src/render.js`), `TEST=sl_r8`, 540x960, fov 85.
- **Head readings:** frame-local head centres, head height %, and a raycast occlusion flag per face.
- **Runs:**

  | Pass | Stills | What |
  |---|---|---|
  | v1 | 102 | first test, Piper timing |
  | v2 | 102 | after the drift presets; timing changed mid-run |
  | v3 | 161 | all 47 shots at 0.15/0.5/0.85 of each shot (5-8 stills on long shots), user-voice timing |
  | v4 | 25 | re-check of fixes |
  | v5 | 15 | re-check of fixes |
  | v6 | 2 | re-check of fixes |

- Every shot has at least three verified stills. Every blocked frame found (the lens in a wall, above a ceiling, under the floor, inside a head, or the subject lost) was fixed and re-checked. The fixes are listed per shot.
- Page errors were 0 on every run; warnings were 2-5 (the known cue warnings).
- Accepted compromises:
  - S19 ends on Mia's back (old staging);
  - S16/S25 have his door leaf as a dark strip at the left edge;
  - S29 shows Daniel at 1.1 % (by design: his far doorway);
  - S02, S35 (start) and S46 have no face (by design).

## 7. Not done or not verified

- Camera image speed (target median 0.2-0.34 fw/s), the fast-move rate (about 25/min) and the tighter/wider end ratios were **not measured** on a 360x640 range clip; the counts in section 4 are from the beat lists and the stills. Run a range clip per act once the acts are restaged.
- The stills sit on the current act staging, so:
  - the hook toe dip, the line-35 crouch and the line 39-41 staging changes are only stand-ins or notes;
  - the overlays to remove still show.
- Sounds are specified here, not wired: the thumps are the engine's, and the SFX need cues in the acts' events.
- Dissolve timing inside moves was checked by beat time only, not on a clip.
