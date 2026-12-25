# LOOK_R8 - lights, grade and faces for video #8 (r8 style)

The owner is sets.js (LOOKS, lights, cast). scene.js was not changed. All numbers come from 540x960 stills at FRAC 0.5.
They are measured with the reference definitions: Y = sRGB luma mean, p2 = 2nd percentile of luma, S = HSV saturation of pixels with Y > 0.2, a* = Lab a* mean, crush = pixels with Y < 3 %.
The caption band (0.58-0.74 of the height) is left out. Night = 17 lines (1,3,5,8,16-22,24,26,28,30,32,36). Day/eve = 11 lines (0,2,6,7,9,11-13,39-41).
Page errors were 0 in every run. Determinism: L16 and L41 rendered twice are byte-identical. The project command
`STILLS=.. SHOTS=4,16,20,41 FRAC=0.5 node src/render.js stills 540 960` gives page errors 0.

## Targets vs measured (medians)

| | Y | p2 | S (Y>0.2) | a* | crush |
|---|---|---|---|---|---|
| night target | >= 65 | >= 7 | 0.22-0.32 | +-4 | < 1 % (except the black water) |
| night before (s8 looks) | 75.5 | 3.0 | 0.291 | +3.1 | 5.9 % |
| **night after (r8)** | **90.9** | **9.8** | **0.291** | **+3.3** | **1.6 %** |
| day target | 120-150 | >= 25 | 0.22-0.32 | +-4 | < 1 % |
| day/eve before | 76.9 | 4.1 | 0.402 | +8.1 | 3.0 % |
| **day/eve after (r8)** | **130.7** | **31.7** | **0.192** | **+3.3** | **0.0 %** |

How the iterations went (night Y / day Y): base 75 / 77, v1 130 / 173 (looked like day, rejected), v2 105 / 140, v3 96 / 137, v4 93 / 133,
v5 91 / 130 (first write), v7 91 / 131 (albedo desat and floor body), v8 = final.
Variants tried and rejected after v8:
- day sat 1.16: S 0.207, a* +3.8. Only a small gain, and a* goes near the limit.
- warm con 1.06: p2 drops 31.7 -> 24.3 and the look barely changes.

### Frames that still miss (final run)
- Night p2 < 7: L05 5.1, L20 6.1, L21 4.1, L36 6.1. The dark pixels are the black glossy water and black hair (`look_r8/p2mask.jpg`). This is allowed by the spec ("water kept black").
  Crush in those frames is 3.3-4.9 %, again the water.
- Night Y 114-129 in L08/L17/L18 (Mia close-ups). These are bright because of act lights, not the look: act3 SpotLights (26, 140), a PointLight 53 at (306.7, 6.9, -0.7), the faceFill `cool` light (FILLK 1.1 at night) and a fill directional.
  **Action for act authors:** with the r8 looks, drop FILLK to about 0.5 and the act spots by about half.
- a* +5 to +11 in L08, L17, L18, L19 (night) and L00, L11, L12, L41 (eve). The cause is content: Mia's auburn hair, the pink paper and bedding, the red runner and the warm wood (`look_r8/amap.jpg`).
  A cooler light barely moved it (test t_cool). The albedo desat (below) took the median into range.
- Day S 0.19 (target 0.22). White and grey wall rooms (L06, L07, L13, L40: S 0.03-0.15) pull the median down. Coloured frames are at 0.20-0.27.
- L41 sunset hall reads a bit pale and milky. It is the sun pool from the window over the runner. A contrast bump did not help (see above).

## What changed in web/story/sets.js

1. **New LOOKS** (all 19 names that act1/act3 use; sets.js names win over act fallbacks). There are three builders:
   - `NIGHT`: cool moonlight. hemi 0x8ea4d0/0x444252 at 1.0, moon key 0xc4d2f0 at 2.8, exp 1.12, sat 0.92, con 0.97, bri 1.03.
   - `WARM` (sunset/evening/sunrise): sun 0xffdcc0-0xffe8d8 at 2.6-2.8, exp 1.1, sat 0.92, con 0.98. a1sunset exp 1.25 lifts the town hook.
   - `DAY`: soft white sun 0xfff2e2 at 2.8, hemi 1.0, exp 0.96, sat 1.05.
   - `dark` is a dimmer NIGHT (hemi 0.85, key 1.8). The per-room a1* variants only re-aim the key through that room's window.
2. **Image-based fill:** each look has `env: [top, mid, bottom, intensity]` (0.38-0.55). A gradient sphere is put through PMREM once per colour set and set as `scene.environment` in after().
   This lifts the shadow sides without a flat ambient, and is what moves night p2 from 3 to about 10.
3. **Black water floor (`BLACK` waterLook):** body deep 0x05070b, shallow 0x0a0d14, Fresnel fmin 0.16 / fmax 0.9 (was 0x010204 / 0x070a10, 0.55 / 1.0).
   It is still black and glossy with a clear reflection, but it is no longer a crushed hole (`look_r8/cmp_floor.jpg`). The after() floor loop reads deep, shallow, fmin and fmax from the look.
4. **Bloom** threshold `[0.52, 4.0, 0.28]` on all looks. This removed the halo over Mia's door (L20 before/after). Strength stays POST.bloom 0.28.
5. **Albedo desaturation** of the built world only (sets, town, furniture; not the guards, cast or act props). onBeforeCompile mixes the albedo toward its luma.
   k = 0.72 by default, 0.5 on the rugs, 0.55 on wool, 0.6 on Mia's paper, 0.66 on the floors. This gives the r8 desaturated grade without a post grade, and keeps the characters at full colour.
6. **Sconces** 0xffd8b4 (was 0xffc080), evening intensity 1.8 (was 2.2): less orange.
7. **Town sunset key** uses KEYDIR.sunsetTown for every sunset look in the town (was only `sunset`).
8. **Kitchen front wall** shows when the camera is inside the kitchen (lens coverage, see LENS_R8.md).
9. Not used: vignette, split tone, white flashes, motion blur. Shadows stay PCFSoft (VSM was not adopted).

## Faces
- The `NOGLASS` export and its face remap are removed from sets.js. act1.js `a1kid` (line 472) was the only other use and now uses plain `makeChar`.
  `grep -rn NOGLASS web/` finds only a comment.
- Mia, Mom, Dad, the neighbour and the act kids use their original round-eye faces. Daniel is `glasses: true` on every face (the act3 ghost copy also has glasses). Sheet: `look_r8/faces.jpg`.

## Floor diagram, ghost, sparkle
sets.js turns none of them on by default. `SET.ring` and `SET.bubbles` run only when an act calls them, and are physical water effects. The window shaft and glints are physical lights.
The diagram systems are in **act3.js**, which I do not own: DOTS `stageArcs` (line 605), OUTL `stageOutlines` (lines 702/722/732), the `a3ghost` pale Daniel (lines 407/706) and the MOONP moon patch (line 438).
The final contact sheet still shows the pink spot outlines on the runner in the L39 still ("tripping"). **Act3's author has to remove them** to follow the lead decision (no 2D overlays or floor diagram).

## Sheets (docs/look_r8/)
- `ba_final.jpg`: before (s8 looks) / after (final) for 10 lines.
- `ba1.jpg`: before / after (v8, about the same as final) / r8 reference frames for 6 matching moods.
- `base0_contact.jpg`, `final_contact.jpg`: all 28 measured stills, before and after.
- `base_contact.jpg`: the 42-line baseline contact.
- `p2mask.jpg` (where p2 < 7 lives), `amap.jpg` (a* map), `cmp_floor.jpg` (floor body variants), `faces.jpg`.

## FIX r8 (user feedback "dark shots", after the wip stills)
- NIGHT builder: hemi 0xa2aecb/0x4e4c56 at 1.12, moon key 0xd2d9ec at 2.9, env 0xa4b0cc/0x5c6476/0x28292e at 0.52, exp 1.28 (was 1.12),
  sat 0.95. `dark` and the a1moon*/a1nightMR keys moved the same way (less blue, a little brighter).
- after(): at night every bluish light (b > r: the acts' cool fills and moon spots) is pulled 45 % toward 0xdfe3ee for the frame;
  reset() restores the act's colour first (no compounding). Warm practicals are untouched.
- Black water: the moon glint outside the window light patch is 0.05 of before (a blown white blob under Mia's bed in L36).
- Measured (42 stills, FRAC 0.5, 540x960): every line mean Y >= 71 (before 8 lines < 65, min 26); night median b* -12 -> about -8
  (what is left is the blue hall wallpaper and Daniel's hoodie). Sheet: scratchpad s8fix/sets/night_before_after.jpg.
