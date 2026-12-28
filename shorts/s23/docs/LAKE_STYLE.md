# LAKE_STYLE: the measured look of video #1 ("Never look at the lake after dark")

The user's verdict: of the 5 videos, the first one, `shorts/lake/out/lake_final.mp4` (148.7 s, 1080x1920, 30 fps), had the
editing, models, lighting, faces and camera they liked most. `boat2` copies that look exactly. This page is the spec, built by
looking at the lake and measuring it. `shorts/lake/docs/FORMAT.md` still applies as written. Where the boat v2 docs
(`shorts/boat/docs/ENGINE_V2.md`, `REFERENCE_V2.md`, `CAMERA_DIAG.md`, `FIX_PLAN.md`) disagree with this page, **this page wins**.

Evidence (all in `docs/lake_style/`):
- `lake_sheet_00..04.jpg` show one frame per authored sub-shot (the middle frame), labelled `#n start dur Lline.k fov`. `boat_sheet_00..04.jpg` do the same for the boat, using detected cuts.
- `lake_strips_a/b.jpg` and `boat_strips_a/b.jpg` are 5 fps strips of 4 s windows. Lake windows: 0, 26, 55, 86, 109 and 130 s. Boat windows: 0, 20, 50, 80, 100 and 112 s.
- `lake_faces.jpg` is the lake's 22 face decals.
- `lake_rows.json` / `boat_rows.json` hold the per-shot measurements. `lake_subs.json` is the lake's authored cut list, rebuilt from `SUB` and `timing.json`.
- `tools/` holds the scripts. `measure.js` loads a project's engine in headless Chromium with `?lab=1`. For 3 frames of every authored sub-shot, it runs `renderFrame(t)` and projects every visible character's head mesh, then raycasts to check for occlusion. `analyze.py` turns that into the numbers below. `grade.py` works on the final MP4 pixels. `subs.js` rebuilds the cut list. `sheets.py` / `strips.py` make the contact sheets. Use them as a lint on boat2: `node docs/lake_style/tools/measure.js /home/user/j/shorts/boat2 8195 boat2_measure.json`, then `python3 analyze.py boat2`.

What I verified by looking: all five lake sheets, the lake strips a and b, boat sheets 00, 02 and 03, boat strip a, and the lake face montage.
I did not open boat sheets 01 and 04 or boat strip b. The numbers come from the scripts. Their limits are listed in §9.

---

## 1. Editing rhythm (exact: rebuilt from the authored `SUB` list and `build/timing.json`)

| | lake | boat v2 |
|---|---|---|
| shots | **110** in 148.7 s (33 lines, 1-5 sub-shots per line: 4 subs x14 lines, 3 x11, 2 x5, 5 x2, 1 x1) | 118 in 122.8 s (59 lines) |
| median / mean shot | **1.25 s / 1.35 s** | 0.96 s / 1.04 s |
| p10 / p25 / p75 / p90 | 0.67 / 0.91 / 1.76 / **2.17** s | 0.63 / 0.78 / 1.32 / 1.48 s |
| min / max | 0.25 / 2.80 s | 0.14 / 3.37 s |

- I checked this against the video: scene detection on the final MP4 found 113 cuts, and 108 of the 110 authored cuts matched within 0.1 s. The 5 extra hits are white flashes and crash zooms.
- Cuts land **one frame before a word**: `buildSubs()` uses `w - s0 - 0.04` (scene.js 1256-1273). Each line's first shot starts at `start - 0.05` (`shotStart`, line 1873). The cuts follow words, not a clock.
- Shot length tracks content. Inserts run 0.4-1.0 s, for example the clock, the bell, the lock and the door. Reveals hold 1.9-2.8 s, for example the photo (`#61-#63`), the note and Sophie on the porch. The lake keeps a long tail of 2-2.8 s shots. The boat had almost no shots above 1.5 s and felt rushed.
- Each sub-shot is a single linear move. There are no in-shot easing curves on the camera, except the 0.22 s crash.
- **10 white flashes** ("sting" events, `FLASHES`), about one every 14 s, each on a scare beat. The flash is `rgba(255,255,255, 0.85 * 0.5^(dt*10))` over 0.4 s (`grade()`, line 1868). The video ends with a 1.2 s fade to black. `TOTAL = timing.total + 1.6` (line 1911).

## 2. Camera: lens, moves, angles

### 2a. Lens (scene.js `cam()` 1284-1312, `SUB` 1605-1783)
- Default `PerspectiveCamera(50)` (line 35). **Every sub-shot sets its own `fov`, and the authored values run 30-56, median 44, mean 44.0.**
  Histogram of the authored `fov`: 28-31: 2 | 32-35: 6 | 36-39: 11 | **40-43: 23 | 44-47: 33 | 48-51: 24** | 52-55: 10 | 56: 1.
  At the middle of each shot (after crash zooms) the measured fov is p10 31.3, median 44, p90 50, min 22.3.
- Use long lenses (30-40) for portraits, inserts and crash targets, 44-50 for two-shots and moving shots, and 52-56 only for rooms and crowds.
- Boat v2 used **70 for 100% of the measured frames** (`CAMV2.FOV = 70`, `boat/web/lib/camera.js` line 116). That doubles the field of view compared with fov 44 and shrinks every face to about half (§3).

### 2b. Moves (exact, from the 110 specs)
| move | share | values |
|---|---|---|
| linear push-in (`push`, or `P1` closer to `L`) | **65%** (72) | `push` median **0.08**, range 0.03-0.20 (image-scale change over the sub-shot) |
| crash zoom (`crash`) | **19%** (21) | 0.20-0.55, median 0.30. The fov zooms in `ease()` over **0.22 s** at the cut or on `crashAt: 'word'`, then holds (line 1305) |
| truck / pan (lateral `P1`, `pan`, `L1`) | 7% (8) | `pan` -14..+4 deg |
| pull-out (`push < 0` or `P1` farther) | 5% (6) | used for emptiness: "nobody there", the empty water, the fade-out |
| static | 3% (3) | |
| roll on top (`roll: [0, d]`) | 17% (19) | **1-2 deg**, linear over the shot |

- A measured check on the pixels agrees. A character's head grows by a median of **+10%** from 12% to 88% of its shot, 91% of character shots grow, and 5% shrink.
- There is no handheld shake. `shake` only appears on knock jolts (≤ 0.04 for 0.25 s) and the midnight bells.
- Orbit specs (`a`, `e`, `r`) appear in 24 shots. `trk` follows a runner in 3 shots.

### 2c. Angles (measured on the main character: the largest unoccluded head in frame)
| | lake | boat v2 |
|---|---|---|
| camera **below** the eyes (camera y - head-centre y < -0.25) | **58%** of character time | 13% |
| eye level (±0.25) | 7% | 15% |
| above the eyes | 37% | **72%** |
| median camera height - eye height | **-0.31** (below) | +0.47 (above) |
| pitch, all shots: looking up > 3 deg / level / down < -3 deg | **26% / 28% / 46%**, median -2 deg | 1% / 1% / **98%**, median -18 deg |
| steep top-down (pitch < -35 deg) | 9% (clipboard, shoes, the note, over the rail) | 8% |

The authored comments in `SUB` name 17 "low" shots, 6 "high", 1 top-down, 1 aerial, about 6 over-the-shoulder or behind-the-heads,
20 CRASH, 5 pull-outs, about 25 prop inserts (sign, clock, bell, door, poster, shoes, photo, calendar, note) and 11 reflection compositions.
In practice the lake is mostly **low and close on faces, high only on objects and places**. The boat looked down on nearly everything.

## 3. Framing: shot sizes, head size, how full the frame is

The head size is the angular height of the head mesh (no hair or hat) as a fraction of the frame height, corrected for head tilt.
Daniel's head mesh is 0.46 scene units tall. The classes are for a vertical 9:16 frame: **ECU ≥ 38% | CU 22-38% | MCU 13-22% | MS 7-13% | FS 3.5-7% | WS < 3.5%**.
I calibrated them by eye on the sheets. For example, `#33` (Dan, "you", 0.79 s) has a head at 55% of the frame height and reads as an ECU.

| share of running time | lake | boat v2 |
|---|---|---|
| ECU | 4% | 0% |
| CU | **13%** | 0% |
| MCU | **16%** | 5% |
| MS | 19% | **51%** |
| FS | 5% | 30% |
| WS | 1% | 6% |
| **no live character in frame** | **43%** | 8% |
| main-character head, median (p25-p75, p10-p90) | **16.6%** (10.6-23.5, 7.7-35.1) | 7.8% (5.5-9.8, 3.8-10.8) |
| head ≥ 15% of the frame height | 29% of time | 3% |
| head < 6% | 4% | 27% |
| Daniel's head when he is on screen, median (p25-p75) | **15.0%** (9.2-24.4) | 6.6% (4.3-8.3) |
| Daniel on screen (live body) | 29% of time, plus his reflection and mirror shots | 48% |
| head-centre height on screen (0 = top), median (p25-p75) | 0.40 (0.31-0.48) | 0.35 |

- When the lake shows a person, the person is big: of character time, 7% is ECU, 23% CU, 28% MCU, 33% MS and 9% FS or wider.
  The rest of the time it shows **things and places**. On the sheets, the 43% "no character" time splits into about 22 prop inserts
  (sign, clock, bell, door, MISSING poster, shoes, calendar, lock, cupboard), about 9 establishing or environment shots (the lake by night and by day, the bridge,
  the tower, the house, the foggy shore) and about 13 "figures that aren't live bodies" (reflection-only people in the water or the mirror, and the sepia photos).
  `measure.js` cannot see reflection-only figures, so it counts those 13 as "no character".
- People per frame (lake): 0 in 42% of shots, **1 in 48%**, 2 in 6%, 3 in 1%, 5 or more in 3% (the crowd walls: festival, climbing out, the rehearsal).
  Boat: 1 in 52%, **2 in 31%**, 3 or more in 8%. The lake almost never puts two small people side by side. A two-shot there is an OTS or one face plus a second smaller face.
- Empty frame. This was measured on the pixels as 8x8 blocks with luma std < 2.5 on a 270x480 copy, with the caption band left out.
  In the lake, 16% of the frame is **flat and lit** and 34% is **flat and dark**. In the boat, it is 41% flat and lit and 10% flat and dark.
  The lake's empty space is shadow, night sky or vignette. The boat's empty space is bright flat planes: sea, deck, sky and wall.
  Don't leave large lit surfaces bare. Either fill them with dressing or let them fall into shadow.

## 4. Lighting and grade

### 4a. The rig (scene.js 37-48, `LOOKS` 166-173, `look()` 175-187)
- `WebGLRenderer({ antialias: true })`, `PCFSoftShadowMap`, **`ACESFilmicToneMapping`**, sRGB output (lines 26-30).
- There is one key light, `sun`, a `DirectionalLight` that casts shadows. Its map is 2048², its frustum ±26, bias -0.0005, normalBias 0.035. The rig puts it 80 units from the focus along the look's direction.
- The fill is `hemi`, cool sky over warm ground, **at intensity only 0.85-1.1**. This low fill is what gives the lake its contrast.
  Boat v2 ran `hemi` at **1.7-1.9** (`boat/web/lib/looks.js` lines 72-116) and added a RoomEnvironment env map. That is why its frames look flat.
- `warm` is a `PointLight(0xffb060, 0, 18, 1.6)`, or `0xffc890` indoors. Each shot places it by hand close to the faces at intensity 2-10, and it casts shadows indoors (line 1888).
  At night this is the warm practical that keys the faces, for example on lines 7, 12-16, 24-26 and 31-32.
- `prac` is a `PointLight(0xffa850, 0, 9, 1.8)`. It snaps to the room's own lamp nearest the action, at 3.2 when on (`lampFx`, 290-297). `porchLight` is a cold blue 0x9ab4ff at 1.2-9, set per shot. `red` is a 0xff2020 sting light.
- The lake has **no separate rim light**. The rim you see on the sheets comes from three things: the low golden key coming from the side or behind (SUN_DAY (40,22,30), about 24 deg up, and SUN_DUSK about 10 deg),
  the bright edges the bloom picks up, and the warm point light placed beside the face. To copy it, keep the key low and to the side, and keep the fill low.

### 4b. Looks
| look | sky | key | hemi (sky / ground / int) | fog | exposure | measured Y mean / p1 / p99, HSV sat, R-B |
|---|---|---|---|---|---|---|
| **day** (golden hour) | `day`: deep blue zenith #1f5bbd to peach horizon #ffc88a, 38 sunlit cumulus with a warm rim, sun glow | 0xffc58a **3.9** from (40,22,30) | 0xb8d2ff / 0x8a6a48 / 1.0 | 0xeccaa0 60-290 | 1.02 | 78 / 0 / 202, sat 136, +4 |
| **night** (45% of the lake's time) | `night`: #02050e to #2b4170, 1600 stars plus 160 point stars, a moon disc, a cold halo | moon 0xb2c4ea **1.95** from high (-30,50,-40) | 0x7088b8 / 0x221d26 / 1.05 | 0x16233f 32-165 | 1.2 | 53 / 3 / 202, sat 167, **-20 (blue)** |
| **indoor night** (20%) | night | moonlight through the window 0x9ab4ff 0.9 | 0x7a8cc0 / 0x3a2818 / 0.85 | none (black, 200-600) | 1.3 | 47 / 0 / 140, sat 179, **+21 (warm)** |
| **office** (day interior, 16%) | day | 0xffcf98 1.8 | 0xfff0dc / 0x5a3c26 / 0.85 | none | 1.05 | 56 / 5 / 164, sat 169, **+44** |
| dusk (5%) | `dusk`: navy, violet, orange | 0xffa874 2.2, low | 0xb0a0e0 / 0x4a2c30 / 0.85 | 0x7a5260 40-200 | 1.02 | 56 / 0 / 177, sat 159, +45 |
| fog (5%, "the morning after") | `fog`: grey | 0xfff4e4 0.7 | 0xdde4ea / 0x667066 / 1.1 | 0xb4bec4 **6-55** | 1.0 | 79 / 12 / 178, sat 107, +11 |
| flashback photo | `bakePhoto()` (1191-1217) renders the 3D town into a 768x520 target with the key behind the photographer, then applies a sepia ramp `R=255v+20, G=230v+10, B=180v` with `v = l^0.6 * 1.12 + noise - 0.04`, and a brown vignette `rgba(40,20,0,0.75)`. It is framed on a wall and pushed into with fov 30-40 | | | | | 74 / 4 / 221, sat 179, +54 |

Overall, the lake's luma mean is **57** (low key) against the boat's **99**. Black level p1 is about 0-3 (crushed) and HSV saturation is **163**, against the boat's 124.
The lake is darker, more contrasty and more saturated. Its saturation comes from deep blue nights and warm interiors, not from bright plastic.

### 4c. Night practicals and glow (lines 235, 242, 267-297)
- Window materials get emissive 0xffc060 at **1.6** at night (`setWindows`). They can go out or come on house by house (`setWindowsStaggered`).
- Lamp glass gets an additive **halo sprite**: 128 px radial, from `rgba(255,240,200,1)` to `rgba(255,150,60,0.22)` at 0.4 to 0 at the edge. Halo scale: street lamp 2.2, torch 1.3, table lamp 1.1, floor lamp 1.3, ceiling lamp 1.4.
  Street lamps and torches also get an additive warm **ground pool** (4.2 and 2.6). They switch on with the night looks (`LAMP_FX`, `buildLampFx`, `lampFx`).

### 4d. 2D grade (lines 1835-1870, applied in `renderFrame` 1890-1891)
1. Copy filter per look (`GRADE`):
   - day `saturate(1.32) contrast(1.14) brightness(1.02) sepia(0.08)`
   - dusk `saturate(1.25) contrast(1.14) sepia(0.06)`
   - fog `saturate(1.05) contrast(1.08)`
   - night `saturate(1.04) contrast(1.16) brightness(1.04)`
   - indoor `saturate(1.15) contrast(1.14) brightness(1.06)`
   - office `saturate(1.28) contrast(1.14) sepia(0.1)`

   Boat v2 ran `saturate(0.85-1.04)` with no sepia.
2. Bloom (`BLOOM`, `bloom()`). A quarter-size copy is thresholded with `brightness(b) contrast(c) saturate(1.3)`, blurred at W/4/160 px and at W/12/90 px, then screened back at alpha k x 0.55 and k x 0.7.
   The values are [b, c, k]: day [0.62, 3.2, 0.55], night **[0.72, 3.6, 0.75]**, indoor [0.7, 3.4, 0.7], office [0.62, 3.2, 0.5], dusk [0.62, 3.0, 0.6], fog [0.6, 3.0, 0.35].
3. Soft-light split tone, top to bottom. Day: `rgba(255,190,110,0.2)` to `rgba(60,70,120,0.25)`. Outdoor night: `rgba(90,130,200,0.3)` to `rgba(20,30,70,0.35)`.
4. Radial vignette, centred at (W/2, 0.47H), from radius 0.26H to 0.66H: 0, then 0.22 at 0.6, then **0.62** at the edge (`rgba(10,5,0,...)`).
5. Flashes, then the end fade (§1).

### 4e. Water and mirrors (lines 537-633, 758, 826-835)
- The lake is a three.js **`Reflector`**: a circle of radius LR+0.3 with 128 segments, `textureWidth/Height = W/2, H/2`, `clipBias 0.003`, and a custom shader (`WATER_VS/FS`).
- The shader runs 6 travelling sine-wave normals, the fine ones faded out past 16-60 units, on top of a domain warp. Reflection distortion is `uDistort 0.07`.
  Fresnel is `mix(fmin, fmax, (1-cosT)^4)`. The water body blends shallow to deep over 0.6-9 m from the shore, plus sandy shallows and twinkling glints (`pow(nh,1400)*5 + pow(nh,260)*0.08`). A lacy foam line runs along the shore.
- `WATER_LOOKS`:
  - day: deep 0x136f86, shallow 0x3fb8b0, glint 5, fmin 0.32
  - night: deep 0x06142a, shallow 0x18405a, glint 1.3, **fmin 0.66** (a near-mirror)
  - dusk: deep 0x24264a, glint 4, fmin 0.5
  - fog: fmin 0.3, fmax 0.72
- `hookReflector()` toggles `userData.reflOnly` objects, which only appear in mirrors and water, and `noRefl` objects, which never do, during the mirror pass.
  The story's doubles and the mirror in the bedroom (a `Reflector` of 1.6 x 2.6, 512x832) use this.
- Boat v2 used **one flat opaque sea colour with no waves and no reflections** (`boat/web/story/common.js` lines 63-72). That is the single biggest look loss: the lake's best frames are reflections.

## 5. Characters, faces, animation

- **Avatars.** The R6 Roblox GLBs under `assets/rbx` use `AV_SCALE = 0.407` studs-to-units times `meta.height` (Daniel 0.94, dad 1.18, mayor 1.22, Sophie 0.84) (lines 840-873).
  boat, lake and closest all use the same `av2_daniel.glb` file (identical md5).
- **Faces.** The head mesh gets a 256² canvas texture: skin colour plus a decal PNG (`headTex`, line 842). The decals are Town-Story-Engine style: big round eyes with white sclera and thick black outlines, sweat drops, tears, an open red mouth (`lake_faces.jpg`).
  There are 22 files in `faces/` (`FACE_PNG`, lines 205-212). Each avatar has a face plan in `meta_cast_v2.json`, and `PLAN_KEYS` maps plan keys onto engine keys (line 851). In the engine, `smile` is the evil grin and `happy` is the friendly smile.
  Three faces are drawn in code: `black` (black eyes), `hollow` and `blank` (`face()`, line 213).
- **How faces change.** The lake uses **13 distinct faces in total**. The boat used 34 face variants, many `f_dn_*` and `f_c_*` subtle ones.
  - Main-character faces at the middle of shots: normal 23%, scared 20%, worried 17%, evil smile 9%, blank 6%, shock, sad and black about 5% each.
  - Daniel's faces: scared 37%, worried 25%, sad 13%, normal 10%, shock 10%.
  - 34% of character-line pairs change face inside the line, timed to a word with `wd('word')`. Examples: `normal` to `shock` on "turn" (line 1), `worried` to `scared` on "back", `f_c_smug` to `smile` on "beginning", `smile` to `black` at 0.52 of line 26.
  - Use few, bold, readable faces, and change them on a story word.
- **Talking** (`pose`, `p.talk`, 1081-1100). There is a head nod on every word of 0.05-0.12 rad, sinusoidal over the word. The mouth switches to the `talk` face for the first 70% of each word.
  On about a third of the words, an arm gesture springs in with `pop(dt, 5, 0.42)` and springs out with `spr(dt - hold, 3.2, 0.6)`. The hold is 0.45-0.95 s.
- **Springs, pose to pose.**
  - `spr(x, f = 6, z = 0.45)` is a damped step with about 15% overshoot that settles in about 0.2 s (lines 17-20).
  - `snap(u, a, f, z)` is a spring on the line's normalised time (line 22).
  - `pop(dt, f = 5, z = 0.42, lead = 0.12, dip = 0.22)` adds anticipation: a 22% opposite dip in the 0.12 s before the beat (line 982).
  - Idle head glances settle with `spr(dt, 2.2, 0.55)` every 2.4-4.6 s (1070-1075). The fear tremble is `sin(43 t)`, about 7 Hz (1116-1122). Blinks last 0.12 s every 2.6-4.4 s (1136).
  - Clip segments cross-fade over `XFADE = 0.2` s (line 935).
- **Motion data.** Real R6 keyframe clips come from `anims/r6.json`: idle, walk, run, sneak, sadwalk, wave, point, hello, whoa, relief, crouch, climb, fall, cheer, clap, skip, confused and more. They are converted from Motor6D space (`loadClips`, 885-921).
  Walks are stride-locked to the ground covered (`walk()`, 1159). Procedural layers go on top: breathing, sway, glances, talk, fear.
- **Looks at.** `lookAt: 'cam' | 'near' | Vector3` is resolved after the camera is placed (`lookPass`, 1141-1158). The head turns ±1.15 rad with a 20% torso follow.

## 6. Captions (lines 1801-1833)
- **ONE word at a time**, with its case as written and punctuation stripped. Each word shows from its own start until the next word starts. `CAPS.e` is the next start minus 0.12, and `drawCaption` adds the 0.12 back.
- Font: Inter Black ('Cap') at weight **800**, size **0.085 x W** (92 px at 1080), shrinking only if the word is wider than 0.8 W.
- Centre at **0.66 H**, fill white `#fff`. Stroke `rgba(0,0,0,0.85)` at 0.12 x fs with round joins. Drop shadow blur 0.15 x fs, offset 0.04 x fs.
- Pop-in: each word scales up with `0.85 + 0.15 * spr(t - s, 9, 0.5)`. There is no persistent title.
- Boat v2 changed this to 0.042 H (81 px), at 0.72 H, with speaker colours (green, pink, yellow) and no pop. Go back to the lake values.

## 7. Models and sets
- The models are hand-built Blender meshes (`lake/src/models/*.py`, helpers in `kit.py`). They use bevelled boxes with 0.06 bevel and 3 segments, smooth-by-angle shading at 40 deg, lathes, and **readable named materials** (Window, LampGlass, Wall, Shutter, DoorPaint, Louver) at roughness about 0.55.
  three.js recolours materials by name, so neighbouring houses never repeat (`HV` / `BV` tables, lines 334-354).
- The sets are dense, Creator-Store-style kits: `st_*` street (lamp_classic, picket_fence, gate, hedge, hydrant, bench, sign), `nt_*` nature, `in_*` interior and `fs_*` festival.
  Every prop is typed in by hand with jitter in position, angle and scale. There is broken-off fencing, leaning lamp posts, toys on the lawn, a sock on the mirror (`dressStreet`, from line 392).
  Real textures cover the large surfaces (grass, asphalt, concrete, cobble). Floors are procedural planks. Rooms are lived in, and each has a window opening onto a dressed night garden (`outsideBackdrop`).
- Boat v2's `kit_v3` made large flat, untextured, saturated planes: deck, sea and walls. That is the "toy" look the user disliked (§8).

## 8. Side by side: what changed in the boat, and why the user disliked it

Sheets: compare `lake_sheet_00.jpg` with `boat_sheet_00.jpg`, then `lake_sheet_02.jpg` with `boat_sheet_02.jpg`.

| | lake (liked) | boat v2 (disliked) | effect |
|---|---|---|---|
| lens | fov 30-56, median 44 | **70 everywhere** (`CAMV2.FOV`) | every face about 2x smaller, wide-angle distortion, more empty set in frame |
| face size | head median **16.6%**, Daniel 15% | head median **7.8%**, Daniel 6.6% | faces unreadable on a phone |
| shot sizes | CU, MCU and MS (64% of character time) plus inserts | **MS and FS (81%)**, 0% CU and ECU | "wide knees-up framing" |
| camera height | **58% below the eyes**, pitch median -2 deg | **72% above the eyes**, 98% looking down, median -18 deg | figures look small and seen from above |
| lighting | hemi fill 0.85-1.1, low side key, warm practicals on faces, ACES, crushed blacks (luma mean 57) | hemi **1.7-1.9** plus an env map, high-key (luma mean 99), blacks lifted | flat and even, no modelling of shape |
| grade | saturate 1.04-1.32, sepia 0.06-0.1 by day, bloom k 0.55-0.75, heavy vignette 0.62 | saturate 0.85-1.04, no sepia, weaker bloom | pastel, plastic |
| water | `Reflector` with ripples, fresnel, glints, foam | flat opaque sea, no reflection | the reflections (the lake's signature) are gone |
| empty frame | 16% flat-lit, 34% flat-dark | **41% flat-lit**, 10% dark | big bare decks, sea and sky |
| people in frame | 1 person 48% of shots, 0 people (inserts) 42% | 2 or more small people 39% | busy but nobody is close |
| editing | median 1.25 s, p90 2.17 s, 19% crash zooms, 10 white flashes | median 0.96 s, p90 1.48 s, **0 crash zooms, no flashes** (REFERENCE_V2 rule 3) | rushed and without punch |
| inserts | about 25 prop inserts, fov 30-40, with crash zooms | 5 `insert` specs | the objects of the story are never shown big |
| captions | 0.085 W white, at 0.66 H, spring pop | 0.042 H, at 0.72 H, coloured, no pop | smaller and less punchy |
| faces | 13 bold faces | 34 subtle variants | expressions read less |

The boat's camera lint (`ENGINE_V2.md` §1) even reported low angles, ECUs and rolls as errors (`low: true`, `ecu: true` opt-ins, roll only inside an `arc`).
Those are exactly the lake's signature moves. **Do not port `lib/camera.js` or `lint_cam.js` into boat2.**

## 9. Limits of these measurements
- Head size uses the head mesh's bounding box, corrected per avatar to its 5th-percentile height. Turned or pitched heads still read a few % large.
- Main character means the largest unoccluded head whose centre is in frame. Occlusion is one ray to the head centre. Transparent and additive objects and the sky sphere are ignored.
- Reflection-only figures (`reflOnly`) and people in the photos are not measured as characters. I sorted them by eye on the sheets.
- The automatic OTS detector found 3% in both videos, which is unreliable. The OTS count in §2c comes from the authored comments.
- The grade numbers are 8-bit pixel stats of the final MP4 at 270x480, with the caption band (0.57-0.76 H) left out, averaged over 2 frames per shot.
- Not every lake shot is good. `#108` and `#109` (line 32, the last 3.9 s) are muddled: a grey frame and the camera tangled in the floating reflection crowd.
  `#55` and `#59` are fine but abstract. Copy the grammar, not these frames.

---

## 10. Builder checklist for boat2 (numbers to hit, checked with `docs/lake_style/tools/measure.js` + `analyze.py`)

**Engine**
- [ ] Start boat2 from `lake/web/scene.js` (or the closest fork) and its `cam()`, `SUB`, `SHOTS`, `pose()`, `drawCaption()`, `GRADE`, `BLOOM`, `bloom()`, `grade()` and `makeWater()`.
  Do **not** import boat v2's `lib/camera.js`, `lib/looks.js`, the flat sea, the `kit_v3` sets or `lint_cam.js`.
- [ ] Renderer: ACES Filmic, sRGB, PCF soft shadows, a 2048² sun shadow map, `antialias: true`. Final render is single-process at 1080x1920, 30 fps (`render.js video 1080 1920 30`).

**Cut**
- [ ] 59 lines in 120.4 s, so about **90-100 sub-shots** (1-3 per line). Median **1.25 s** (accept 1.15-1.35). p10 about 0.65 s, p90 about **2.1 s**, max 2.8 s.
- [ ] Every cut sits on a word (`at: 'word'`, cut at the word's start minus 0.04 s). The first sub-shot of each line starts at `start - 0.05`.
- [ ] Inserts run 0.4-1.0 s. Reveals (the boat, the monster, the photo) hold 1.8-2.8 s.
- [ ] 8-10 white flashes on scare beats, 0.85 peak with a 10x/s decay. A 1.2 s fade to black at the end, `TOTAL = total + 1.6`.

**Camera**
- [ ] Authored `fov` on every sub-shot, **median 44**, range 30-56. Portraits and inserts 30-40, two-shots 44-50, crowds and rooms up to 56. **Never 60+.**
- [ ] Moves: about 65% linear push-ins (`push` 0.05-0.15, median 0.08). About **19% crash zooms** (0.25-0.55 over 0.22 s, on the story word). About 7% truck or pan. About 5% pull-outs (for emptiness). About 3% static.
- [ ] 1-2 deg roll on about 17% of shots. No shake except impacts (≤ 0.04 for 0.25 s).
- [ ] Angles on people: **about 55-60% below the eyes** (camera 0.3-1 unit under the head, looking up), about 35% above, about 7% eye level.
  Over all shots the median pitch is about 0 deg and at most 50% of shots look down. Use top-downs (pitch < -35) for about 9% of shots, and only on objects.
- [ ] Include about 6 over-the-shoulder or behind-the-head shots (a soft head or shoulder in the foreground corner), the low hero angles, and walls of crowd faces where the story has a crowd.

**Framing**
- [ ] When a person is on screen: head median **15-18%** of the frame height (IQR about 10-24%). At least 30% of the running time with the head ≥ 15%, and at most 5% with the head < 6%.
- [ ] Shot-size mix of character time: ECU about 7%, **CU about 23%, MCU about 28%, MS about 33%**, FS or wider ≤ 10%.
- [ ] **Daniel**: on screen 30-45% of the time, his head median ≥ 15% when he is on screen, and always the readable face in his own beats (glasses and blue hoodie visible). The head centre sits at 0.30-0.48 H from the top, never in the caption band (0.60-0.72 H).
- [ ] One person per frame is the norm (about 50% of shots). Two-person frames are OTS or "near face plus far face", not two small figures.
- [ ] About 35-40% of the time shows no live character: prop inserts (the boat, the rope, the bowl, the tarp, whatever sounds), establishing shots, reflections.
  **Any object that makes a sound is on screen, big, when it sounds.**
- [ ] Flat-lit empty area ≤ 20% of the frame (measured with `grade.py`). Fill decks and walls with dressing, or let them go dark.

**Light and grade**
- [ ] Use the lake `LOOKS` table as is: day = golden hour, key 3.9 low from the side, hemi 1.0; night = moon 1.95, hemi 1.05, exp 1.2; indoor night = hemi 0.85, exp 1.3, warm point light at the lamp; office or day interior = key 1.8, hemi 0.85.
  New looks (a storm, under water) must keep **hemi ≤ 1.1** and a warm practical near the faces.
- [ ] Hit these on the final MP4: day luma mean about 75-80; night about 50-55 with R-B about -20 (blue); indoor night about 45-50 with R-B about +20 (warm). Black level p1 ≤ 5. HSV saturation 150-180.
- [ ] Use `GRADE` per look exactly as in §4d: day saturate 1.32, contrast 1.14, sepia 0.08. Use `BLOOM` night [0.72, 3.6, 0.75], the soft-light split tone, and the vignette with a 0.62 edge.
- [ ] Night practicals: windows at emissive 0xffc060 × 1.6, halo sprites on every lamp glass (2.2 street, 1.1-1.4 indoors), ground pools under street lamps.
- [ ] Flashbacks (Dad's old boat, the story's past) are `bakePhoto()` sepia prints framed in the set and pushed into at fov 30-40.

**Water**
- [ ] The harbour or sea is a `Reflector` with the lake water shader: `textureWidth/Height` W/2, H/2, `clipBias 0.003`, `uDistort 0.07`, glints and fresnel, `WATER_LOOKS` per look (night fmin 0.66).
  The sea is too big for one circle: use a large plane or several, and the `reflOnly` / `noRefl` tags for doubles.
  At least one hero composition per act shows a character and their reflection together, low over the water at fov 44-52.

**Faces, acting, captions**
- [ ] Use the lake's 22 face PNGs plus `black`, `hollow` and `blank`. Use **at most about 13 distinct faces** in the video. Change faces on a story word (`wd()`) in at least a third of character lines.
- [ ] `talk` nods, mouth flaps and gestures as in `pose()`. `spr(6, 0.45)` and `pop(5, 0.42, lead 0.12, dip 0.22)` for every arm or head beat. `XFADE 0.2` between clips. Real R6 clips from `anims/r6.json`.
- [ ] Captions: one word, white, weight 800, **0.085 W**, at **0.66 H**, stroke 0.12 fs, pop spring 0.85 to 1 at 9 Hz. No title, no colours.

**Models**
- [ ] Blender assets in the lake `kit.py` style: bevel 0.06, 3 segments, smooth at 40 deg, named materials for recolouring, real textures on large surfaces, hand-placed jittered dressing.
  No large untextured single-colour planes in frame.
