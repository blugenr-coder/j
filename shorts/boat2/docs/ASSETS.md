# boat2 "Dad's New Boat" (lake engine + lake look): asset inventory

Law: `/home/user/j/shorts/lake/docs/FORMAT.md`. The look to match is the lake final (`lake/out/lake_final.mp4`) and its
contact sheet (`lake/build/contact.jpg`): close / medium-close shots, big faces, low angles, golden-hour rim light and
bloom by day, moonlit blue nights with warm windows and lamp halos, a Reflector mirror on the water, textured
"Creator Store" models (wood grain, shingles, brick, weathered paint), sepia flashback photos, one-word captions.

Story: `boat/lines.json` (59 lines). Voice: `boat/build/voice.wav` + `boat/build/timing.json` (times below are line
starts from that file, in seconds).

---------------------------------------------------------------------------------------------------------------------

## 0. Verdict in one screen

* **Reuse the lake kit as is** (it is the look the user liked): `house_a..d`, `townhall`, `st_lamp_classic`, `st_crates`,
  `st_cobble_path`, `st_picket_fence`, `st_bench_park`, `st_planter`, `fs_rowboat`, `fs_lifebuoy_post` (new sign texture),
  `fs_lantern_string`, `fs_banner_pole` (new banner texture), `fs_stall` (as a fish stall), `fs_torch`, `fs_warning_sign`
  (new text), `fs_picnic_table`, `bed`, `nightstand`, `chair`, `desk`, `door`, `curtain`, `frame`, `in_*` interior set,
  `nt_*` plants, `dock` (only as a small side jetty / ladder landing), the R6 cast `av2_*` and crowd `av_crowd_*`
  **with their own textures** (no flat repaint), the lake faces.
* **Every bt_* GLB is from the boat-v2 kit_v3 toolchain**: untextured flat-colour plastic, authored for a 2.28 u avatar.
  I looked at all 41 QA sheets and at 14 frames of `boat/out/boat_final.mp4`. **None of them matches the lake style.**
  Keep only four, as background / hidden pieces: `bt_glasses`, `bt_sea_shadow`, `bt_monster_shadow`, `bt_sea_shape`
  (only as a deep, fogged silhouette). Everything else that the story needs is rebuilt (section 4).
* **The big gaps** (section 4, in order): Dad's new boat with DANIEL, its tarp, the harbour pier + stone quay, the sea
  monster (jaws, eye, body), the glass name bowl, the old boat + its wreck, dark sea rocks + breakwater + lighthouse,
  the boathouse / slipway, the kitchen kit, the hand props, a textured trawler, harbour dressing.

### Asset directory warning (important)
`lake/assets` is the one real asset folder: `boat/assets`, `closest/assets`, `roles/assets` and `hollow/assets` are all
**symlinks to `/home/user/j/shorts/lake/assets`**. That is how the bt_*, gt_* and kv3_* GLBs ended up inside the lake's
folder (dated Dec 19, after the lake final of Dec 18). For boat2:
* make `/home/user/j/shorts/boat2/assets` a **real directory** (not a symlink of the whole folder), put every new
  `bt2_*.glb` there, and add per-file symlinks for the reused lake GLBs (`house_a.glb -> ../../lake/assets/house_a.glb`
  ...) plus `assets/rbx -> /home/user/j/shorts/lake/assets/rbx` (gitignored, never moved);
* never export into `lake/assets` (it is read-only for this job).

---------------------------------------------------------------------------------------------------------------------

## 1. Scale and axes (measured with Blender bpy on the GLBs; three.js units, Y up, water at y = 0)

| thing | height in the lake scene | note |
|---|---|---|
| Daniel `av2_daniel` | **2.14 u** (5.59 studs x 0.407 x 0.94) | head about 0.46 u wide; "D" below = 2.14 u |
| Mia `av2_sophie` | 1.90 u | |
| Mom `av2_mom` | 2.49 u | |
| Dad `av2_dad` | 2.72 u | "A" below = adult = 2.7 u |
| mayor `av2_mayor` | 3.11 u with the top hat | |
| crowd adults | about 2.4-2.6 u | |
| lake houses `house_a..d` | 9.7 / 8.8 u tall, 12.5 u wide | |
| `st_lamp_classic` | 4.5 u | |
| lake `dock` | 2.3 x 7.2 u, deck 0.45 u over the water | far too small for Picking Day |
| `fs_rowboat` | 3.64 x 1.41 u, 0.9 u tall | a dinghy, not a fishing boat |

The bt_* GLBs were authored for an avatar of **H = 2.28 u with the kids at 0.8 / 0.7**, so their kid-relative sizes are
about 17 % small in the lake scene. New bt2_* models are authored **directly in lake scene units** (no per-asset scale),
Blender Z up, front on -Y (three +Z), like `lake/src/models/waterfront.py`.

---------------------------------------------------------------------------------------------------------------------

## 2. What each line needs (set, people, props, effects)

Sets: **H** harbour (quay street with the lake houses, stone quay, timber pier, boathouse/slipway, moored boats),
**S** open sea (breakwater, lighthouse, black rocks), **U** under water, **B** Daniel's bedroom (lake bedroom),
**K** kitchen (new), **F** sepia flashback photo (lake `bakePhoto`). Light: day = warm golden hour; dusk = sunset;
night = moon + warm windows.

| # | t | line (short) | set / light | people | props / effects |
|---|---|---|---|---|---|
| 1 | 0.15 | every seven years, one kid into the sea | H+S dusk, high push-in | crowd tiny | town, harbour, moored fleet, lighthouse; huge shadow gliding under the boats (shadow card + body) |
| 2 | 3.98 | sea monster leaves our boats alone | H water level | 2 fishermen on a boat | trawler rocking, shadow passing under, Reflector water |
| 3 | 6.39 | This year, it was me. | H pier, day | Daniel, crowd wall of faces | pier deck, bunting; crash-zoom on Daniel |
| 4 | 7.83 | who really picked me | B night, window | Daniel | bedroom window looking down at the harbour: boathouse lamp, **tarp-covered new boat**, moon on the water |
| 5 | 10.24 | Everybody here fishes. My dad too. | H day | Dad, fishermen | **old boat**, nets with floats, fish crates, fish stall |
| 6 | 12.32 | old boat hit the rocks, broke in half | F (sepia photo, grey winter sea) or S | Dad | **broken old boat on dark rocks**, surf foam |
| 7 | 15.19 | "We can't fix it... can't buy a new one" | K evening | Dad, Mom | kitchen table, **empty wallet**, lamp |
| 8 | 18.03 | night before Picking Day, Mia climbed into my bed | B night | Daniel, Mia (pyjamas) | lake bed, door opening, moonlight through curtains |
| 9 | 21.13 | She's eight, and she was shaking. | B night close | Mia | blanket (bed `Blanket` material), tremble |
| 10 | 22.69 | "What if they pick me?" | B night close | Mia | moonlight key on her face |
| 11 | 24.42 | "Then I'll jump in for you" | B night | Daniel, Mia | arm around her |
| 12 | 26.06 | Mom made my favorite pancakes | K morning sun | Mom, Daniel | **pancake stack**, plate, mugs, stove + pan |
| 13 | 28.96 | she wouldn't look at me | K | Mom, Daniel | Mom turns to the window (harbour view outside) |
| 14 | 30.82 | Dad wasn't even home. | K | (empty) | empty chair, **empty coat hook** (Dad's raincoat gone) |
| 15 | 31.95 | Dad at the harbour, painting under a big blue tarp | H boathouse/slipway, day | Dad, Daniel | **new boat on its cradle**, **tarp**, ladder, paint can, brush; half-painted letters hidden |
| 16 | 35.07 | he pulled the tarp down fast | H | Dad, Daniel | tarp "pull down" morph |
| 17 | 37.42 | at noon the whole town came to the dock | H pier, golden day | crowd ~60 | pier head, bunting / lantern strings, PICKING DAY banner |
| 18 | 39.53 | mayor held up a big bowl of names | H | mayor | **glass name bowl**, podium crate |
| 19 | 41.69 | he didn't even put his hand in | H close | mayor's hand | bowl close-up, slips with names |
| 20 | 43.13 | looked right at me. "Daniel," | H | mayor, Daniel, crowd turns | (faces) |
| 21 | 45.76 | Mia screamed, bit the guard | H | Mia (day), guard, Daniel | guard accessory (cap) |
| 22 | 48.30 | I looked at Mom. | H | Daniel, Mom | over-the-shoulder |
| 23 | 49.19 | "I'm sorry," | H close | Mom | |
| 24 | 50.57 | two fishermen swung me over the edge | H pier edge | 2 fishermen, Daniel | pier edge: kerb beam, cleat, ladder, water below |
| 25 | 53.49 | "One, two, three!" | H POV swing | fishermen | sky / crowd / sky whip |
| 26 | 55.76 | glasses flew off, freezing black water | H water | Daniel | **glasses** arc, **splash** (on screen), black water |
| 27 | 58.51 | I came up, coughing | H water level | Daniel (no glasses: c_* faces) | ripples, droplets, pier piles from below |
| 28 | 59.77 | wind ripped the tarp off Dad's new boat | H | (boat) | tarp Billow > Peel > Fly, gust on water, bunting whipping |
| 29 | 62.54 | in fresh white paint... DANIEL | H hero push-in | | **DANIEL letters** on the hull, wet paint gloss |
| 30 | 66.19 | That's the deal in this town. | H | mayor, Dad | **brass boat key** with a float tag, handshake |
| 31 | 67.57 | give the sea your kid, the town gives you a boat | H or F | crowd claps | **wall of old sepia photos**: past boats with kids' names (lake bakePhoto style) on the harbour office wall, or a painted notice board |
| 32 | 70.44 | The mayor didn't pick me. | H | mayor | bowl untouched |
| 33 | 71.53 | My parents did. Sold me for a boat. | H | Dad, Mom | paper (contract) in Dad's hand (canvas texture in code) |
| 34 | 74.31 | why Mom wouldn't look at me | H close | Mom | tears face |
| 35 | 75.74 | why the mayor didn't need the bowl | H | mayor | bowl pushed aside |
| 36 | 77.36 | something huge moved under my feet | U | Daniel's kicking legs | underwater fog, light shafts, **monster body silhouette** below |
| 37 | 79.27 | bigger than the whole dock | H top-down | Daniel tiny in water | **shadow wider than the pier** sliding under him |
| 38 | 80.65 | And it was coming up. | U / H | Daniel | bubbles rising, shadow grows; optional **eye** opening |
| 39 | 81.84 | a rope splashed down next to me | H water level | Daniel | **rope** hitting the water, small splash |
| 40 | 84.21 | Mia had climbed onto Dad's new boat | H | Mia on deck | new boat deck + rail |
| 41 | 87.21 | She threw me the rope. | H | Mia, Daniel | rope in flight (code tube) |
| 42 | 88.20 | "Climb, Daniel!" | H low angle | Mia over the rail | |
| 43 | 89.94 | I climbed as fast as I could | H | Daniel on the hull | hull side with rub rails / rope, wet streaks |
| 44 | 91.44 | a giant mouth came up out of the water | H dusk, water level | Daniel above | **jaws** rising, water sheeting off, foam |
| 45 | 93.35 | snapped shut where my feet had been | H | Daniel tumbles on deck | jaws snap, spray burst |
| 46 | 95.47 | Mia cut the rope with Dad's fishing knife | H | Mia | **fishing knife**, **mooring rope** (code tube) on bollard/cleat, rope parts |
| 47 | 98.76 | wind filled the sail, we started moving | H | kids | sail Furled > Full morph/swap, bow wave, wake |
| 48 | 100.87 | "Stop them!" the mayor yelled | H | mayor | |
| 49 | 102.59 | Dad ran down the dock, yelling | H pier | Dad | pier long lens, lamps |
| 50 | 104.31 | he wasn't yelling my name | H close | Dad | |
| 51 | 105.60 | he was yelling for his boat | H | Dad reaching | hull leaving frame |
| 52 | 106.87 | Mom just stood there and cried | H pier end | Mom | |
| 53 | 108.46 | sailed past the rocks, never went back | S sunset | kids on boat | **black rocks**, **breakwater**, **lighthouse** (lamp on), town shrinking |
| 54 | 111.19 | I promised I'd save Mia | S sunset | Daniel, Mia | deck, sail, rim light |
| 55 | 112.96 | But she saved me first. | S | Mia grins with the knife | knife |
| 56 | 114.34 | Now it's just me and Mia. | S wide-ish | kids, Daniel at the tiller | tiller |
| 57 | 115.63 | And Mia is eight. | S close | Mia | |
| 58 | 116.96 | in seven years Dad would've wanted a bigger boat | H dusk/night | Dad | empty mooring at the pier, cut rope end hanging |
| 59 | 119.37 | So we took this one. | S sunset | boat | DANIEL boat sailing to the horizon, hull name readable as it turns |

**Sound-on-screen rule** (FORMAT.md): splashes, tarp rip/flap, rope splash, jaw snap, knife cut, sail fill, the paint
brush, the pier planks under running feet are all on screen in the table above. Do **not** use gull cries, a fog horn,
a boat engine or a bell unless that source is in the shot (gulls would need `bt2_gull`, section 4.12).

---------------------------------------------------------------------------------------------------------------------

## 3. Inventory of what exists, with a verdict for lake framing and light

### 3.1 Lake-era GLBs (lake style: textured, weathered, built in `lake/src/models/*.py`). Looked at the preview renders
`lake/build/prev_*.png` and the lake / closest / hollow contact sheets.

| asset | size (u) | use in boat2 | verdict |
|---|---|---|---|
| `house_a`, `house_b`, `house_c`, `house_d` | 12.5 x 9.7 x 9.5 | quay-street row facing the harbour (they are New England clapboard / brick, right for a fishing town), Daniel's house = `house_a` as in the lake; recolour `Wall`/`Shutter`/`DoorPaint` per house, mirror some, like `buildOutdoor()` | **KEEP**. Proven in close shots. |
| `townhall` | 6.7 x 10.8 x 5.6 (placed x1.6 in the lake) | harbour office / mayor's hall at the head of the pier; its belfry = town landmark | KEEP |
| `st_lamp_classic` | 4.5 tall | pier and quay lamps; `LAMP_FX` halo + light pool already tuned | KEEP |
| `st_cobble_path`, `textures/cobble_col.jpg` | | quay road | KEEP |
| `st_crates`, `st_bench_park`, `st_planter`, `st_picket_fence`, `st_gate`, `st_postbox`, `st_trashcan`, `st_flowerbed`, `st_hedge`, `st_hydrant` | | quay street dressing | KEEP |
| `fs_rowboat` | 3.64 x 1.41 | small rowboats tied along the quay steps and the pier; its peeling teal `HullPaint` is the model look for the old boat | KEEP (background boats, recolour `HullPaint` per copy) |
| `fs_lifebuoy_post` | 2.5 tall | pier life-ring posts; material `NoSwimSign` must get a new canvas text (e.g. "NO FISHING FROM THE PIER" or blank) | KEEP + retexture (the lake text "NO SWIMMING AFTER DARK" is wrong here) |
| `fs_lantern_string`, `fs_banner_pole` | 10.1 wide / 4.9 tall | Picking Day dressing over the pier head; `FestivalBanner` gets a "PICKING DAY" canvas | KEEP + retexture banner |
| `fs_stall` | 3.2 x 3.4 | fish stall on the quay (swap the candy apples for fish in code, sign "FRESH FISH") | KEEP + retexture `StallSign` |
| `fs_torch`, `fs_picnic_table`, `fs_warning_sign`, `fs_bell_post` | | quay dressing; `fs_bell_post` only if a bell is never heard off screen | KEEP (warning sign text to change) |
| `dock` (lake) | 2.3 x 7.2, deck 0.45 | a small side jetty / the stone-steps landing where the rowboats tie up; NOT the Picking Day pier (too narrow: one Daniel wide) | KEEP as a minor piece |
| `bridge` | 3.1 x 16.7 | not needed (no river); maybe a footbridge over a harbour inlet | optional |
| `nt_oak`, `nt_pine_tall`, `nt_bush_*`, `nt_grass_tuft`, `nt_reeds` | | the hill behind the town, gardens | KEEP |
| `nt_rocks_shore`, `rock` | 3.7 x 1.2 / 1.9 x 0.7 | pale beige sandstone with moss | **not for the sea rocks** (the story needs black wet rocks); fine on the grassy hill |
| `bed` (rc `Blanket`), `nightstand`, `in_lamp_table`, `curtain`, `in_window_frame`, `in_rug`, `in_toy_box`, `in_poster`, `in_wardrobe`, `in_bookshelf_full`, `in_lamp_floor`, `in_ceiling_lamp`, `door`, `frame`, `m_clock` | | **Daniel's bedroom exactly as the lake built it** (`buildInteriors()`), with the window backdrop changed from the night garden to the night harbour | KEEP (lines 4, 8-11) |
| `chair`, `desk`, `in_coat_rack`, `in_shoe_rack`, `in_plant_pot`, `in_corkboard`, `in_file_cabinet` | | kitchen chairs (x4), coat rack, the harbour office | KEEP |
| `clipboard` | 0.5 x 0.67 | the mayor's list / a paper in a hand | optional |
| `handbell` | | not in the story | no |
| `cl_*` (closest), `ho_*` (hollow) | | `ho_tophat` duplicates the mayor's hat; `cl_porch_post`, `cl_sign_dollar` style shows how a lake-style sign is made | no direct use |

### 3.2 Avatars and faces
* Cast (in `lake/assets/rbx`): `av2_daniel` (glasses read from the round-eye faces; blue hoodie), `av2_sophie` = Mia,
  `av2_mom`, `av2_dad` (yellow sou'wester + raincoat + satchel + 3D moustache), `av2_mayor` (top hat, teal band,
  moustache). In the lake they are used **with their own textures** (hoodie folds, knit, denim): that is the look the
  user liked. The boat-v2 `btDress` flat repaint (`boat/web/lib/bt_cast.js`) is what made v2 look "toy plastic" on
  `docs/bt_cast_lineup.png` and `out/boat_provisional_sheet.jpg`: **do not port it**. Keep Dad's bag and moustache
  (lake did). If Mia needs pyjamas at night, tint only her shirt/shorts textures warm-pink in code, keep the fabric.
* Fishermen / guard: crowd bodies from `av_crowd_*` (lake `crowd_lineup.png`: 46 textured bodies). boat-v2 picked
  `av_crowd_19` / `av_crowd_10` (fishermen) and `av_crowd_28` (guard); I saw them only repainted on the v2 line-up, not
  in their own textures, so re-check them on `lake/web/cast_lineup.html` before locking. Gap 4.13 gives them hats.
* Faces: lake `faces/` (22 PNGs; round-eye set = Daniel "with glasses", `c_*` dot-eye set). `boat/faces/` has 124 PNGs
  including `c_scream`, `c_squeeze(_open)`, `c_terror`, `c_tears`, `c_stern`, `c_furious` and `dn_*` (drawn glasses).
  After line 26 (glasses gone) Daniel switches to `c_*` faces. Copy the needed PNGs into `boat2/faces/` (read-only
  sources).
* R6 clips: `lake/anims/r6.json`.

### 3.3 What the lake `web/scene.js` builds in code (to port, not to model)
* `makeWater()`: a three.js **Reflector** with the lake water shader (deep/shallow tint, foam, glints, ripple distort),
  but as a 16 u **circle with a shore foam ring** (`LR`, `makeShore`). The harbour needs the same shader on a large
  plane (about 400 x 400 u, no shore ring; foam only at piles / rocks / hull as decals or a foam mask). Night colour
  close to the lake night look.
* `paintSky()` + `SKIES` / `LOOKS` (day, dusk, fog, night with moon), `GRADE`, `BLOOM` (night 0.72 / 3.6 / 0.75).
* `GLOWS` (materials named `Window`, `LampGlass`, `Glow`) and `LAMP_FX` halos / light pools: name new materials so they
  hit these.
* `room()` / `windowIn()` / `outsideBackdrop()` interiors far from the town (lake: x = 300 / 340 / 380), the bedroom
  mirror Reflector.
* `bakePhoto()`: renders the 3D set into a sepia, vignetted "old photograph" texture (used for the lake flashbacks).
  Use it for line 6 (last winter's wreck) and line 31 (wall of past "boat families").
* `poster()`, `chalk()`, `decal()`, `canvasTex()`: paper, posters, signs (contract, banner, notice) as canvas
  textures; no GLB needed for paper.
* Captions (`buildCaptions`), spring poses, SUB shots, crowd builder.

### 3.4 bt_* (boat v2, kit_v3): verdict per asset, with what I saw
All were viewed on `boat/build/qa/bt_*_sheet.jpg` (turntable, day rig, no faces) and the in-film ones also on frames of
`boat/out/boat_final.mp4` (t = 14, 33, 36, 61, 64, 66, 76, 79, 92, 94, 96, 99, 109, 118 s).
Common faults: no textures (one flat colour per part, no grain, no paint wear), bevel-less boxes, glossy toy plastic
under the normaliser, sizes made for a 2.28 u adult.

| bt asset | seen | verdict |
|---|---|---|
| `bt_boat_new` | flat red hull, thin rail, plain wooden mast; the **DANIEL lettering's drips cross the glyphs so it reads "ĐANIĘL"** (D with a bar, E/L with tails) on the sheet close-up and in the final at t = 66 and 96 s; small (6.5 u, 3 Daniels long); deck holes (QA WARN) | **REBUILD** (4.1) |
| `bt_boat_tarp` | a smooth saturated blue blob with no folds, ropes or grommets ("ripped" frame t = 61 s reads as a blue plastic cover); fits only bt_boat_new | **REBUILD** (4.2), keep its morph recipe (Lift / Billow / Peel / Fly / FlapA-B) |
| `bt_dock` | 40 u flat orange plank deck, thin dark sticks for piles, no texture, no underside detail, bunting of flat triangles; in the film the deck is a big empty orange floor | **REPLACE** (4.3) |
| `bt_town` | flat-colour clapboard boxes, a huge flat grey slab for the hills (a dark wall behind the street at t = 33 s), empty cobbles | **REPLACE** with the lake houses (3.1) + quay (4.3) |
| `bt_harbor_mouth` | breakwater of grey boxes, toy lighthouse, small black lumps for rocks | **REPLACE** (4.7) |
| `bt_boat_shed` | red box shed on a flat concrete block, plain walls | **REPLACE** (4.8) |
| `bt_kitchen`, `bt_bedroom` | flat colour rooms (red table runner, plain walls, painted diorama behind the window); bedroom shot at t = 118 s is an empty pink bed | **REPLACE**: bedroom = lake bedroom; kitchen = lake `room()` + 4.9 |
| `bt_boat_old`, `bt_boat_broken` | the best of the boats (teal hull, wheelhouse) but flat colour, no wood, the break is a clean cut with brown wedges; sits wrong on the water at t = 14 s | **REBUILD** in the `fs_rowboat` weathered style (4.6) |
| `bt_boat_trawler`, `bt_boat_skiff` | red/white and blue/white toy boats, clean plastic | **REPLACE** (4.11); for background use `fs_rowboat` copies until then |
| `bt_monster_jaws` | two smooth egg-shell halves with a ring of cone teeth: reads as a **clam / Venus flytrap**, not a mouth; only 2.8 avatar heights tall (the story says bigger than the dock); in the film (t = 92-94 s) it is a black dome | **REBUILD** (4.4) |
| `bt_monster_eye` | a cute dark blob with a cartoon eye and a rubber brow, 0.9 avatar heights | **REBUILD** (4.4) |
| `bt_monster_back` | smooth black whale/shark back with a dorsal fin and cone spikes | **REPLACE** (part of the 4.4 body) |
| `bt_sea_shape` | smooth dark whale with fins, 31 x 55 u | keep only as a fogged deep silhouette fallback for lines 36-38 until the 4.4 body exists |
| `bt_sea_shadow`, `bt_monster_shadow` | flat dark alpha cards | **KEEP** (a shadow under the surface cannot look "wrong"); scale to be wider than the new pier |
| `bt_seabed`, `bt_sea_flat` | flat sand slab with lumps / one quad | not needed (underwater = fog + light shafts in code; the Reflector replaces the flat sea) |
| `bt_name_bowl` | an **opaque pale-blue ceramic pot** with flat white wedges for slips; not glass, too small (0.84) | **REBUILD** (4.5) |
| `bt_glasses` | round black frames with pale lenses, clean | **KEEP** (scale about 0.95 to Daniel's head); fine for a 1-shot fly-off |
| `bt_knife` | an orange-handled combat dagger, 0.63 long: wrong object (a fishing knife) and wrong look | **REBUILD** (4.10) |
| `bt_rope_throw` | a straight stiff tan stick of 12 segments | **REPLACE** with a code rope (tube on a sagging curve + the lake `RopeTwist` texture), 4.10 |
| `bt_rope_moor`, `bt_rope_coil`, `bt_anchor`, `bt_lantern`, `bt_lantern_post`, `bt_oar` | plain tan tubes / flat iron / flat green box | REPLACE: rope in code; lamps = `st_lamp_classic`; oars come with `fs_rowboat`; coils and anchor in the harbour dressing (4.12) |
| `bt_pancakes` | flat orange discs on a white plate, block of butter, tiny (0.66) | **REBUILD** (4.9) |
| `bt_paint_can` | white can with a **blue** band (blue belongs to Daniel), flat | **REBUILD** (4.10) |
| `bt_paint_brush`, `bt_ladder`, `bt_boat_key`, `bt_wallet`, `bt_crate`, `bt_fish_crate`, `bt_fish` | flat-colour toy pieces (cartoon key, plank wallet, pale stick ladder) | REBUILD the ones in close-up (brush, ladder, key, wallet, fish crate: 4.10 / 4.12); `bt_crate` -> lake `st_crates` |
| `bt_contract`, `bt_sign_deal` | readable but flat white boards | REPLACE by canvas paper / notice in code (3.3) |

Other kits in `lake/assets` that are **not** lake style: `gt_*` and `kv3_*` (kit_v3, same toolchain as bt_*; the roles
video). Do not use them for boat2.

---------------------------------------------------------------------------------------------------------------------

## 4. Gaps to build in Blender, lake-era style, most important first

**Style rules for all of them** (copy from `lake/src/models/waterfront.py`, `houses.py`, `kit_festival.py`,
`kit_street.py`): Blender 5 bpy script `boat2/src/models/bt2_*.py` importing the lake `kit.py` helpers; numpy-generated
textures packed into the GLB: `wood_image()` (8 tone bands per tile, grain, knots, `weather` grey-out), `siding_tex`,
`shingle_tex`, `brick_tex`, `stone_tex`, `plank_tex`, `rope_image()`; bevels on every hard edge (kit `box(bevel=0.02-0.06)`);
plank-by-plank construction (each board its own tone band via `wood_uv`); materials named for engine hooks
(`Window`, `LampGlass`, `Glow*`, recolour slots like `HullPaint`); a wet dark band on anything that meets the water;
roughness 0.7-0.9 on wood, 0.3-0.4 on fresh paint / wet surfaces. No flat untextured colour on anything that fills
more than 5 % of a frame. Tri budget: like the lake (houses 10k, dock 20k, bed 35k): detail is fine.
Check every model the lake way: `lake/src/preview.js`-style render at 3 angles + a close-up, and one in-engine still
at 540x960 in the lake day and night looks with Daniel next to it.

### 4.1 `boat2/assets/bt2_boat_new.glb` - Dad's new boat (hero; lines 4, 15-16, 28-29, 39-47, 49-51, 53-59)
* **Type and size**: a small wooden fishing sloop with a cuddy cabin. LOA **9.0 u (4.2 D)**, beam 3.0 u, deck 1.05 u
  above the waterline at mid-ship (Daniel in the water reaches the rub rail with raised arms; climbing = one body
  length), sheer rising to 1.5 u at the bow. Mast 7.5 u above deck (boom 4.2 u), so a low angle from the water gets
  hull + sail + kids in one vertical frame.
* **Look**: brand-new but hand-built. Planked hull (visible plank seams in the texture), **deep green `#1f4a3a`** fresh
  glossy paint (roughness 0.35), cream sheer strake `#efe6cf`, oxblood boot-top `#6a2420`, dark antifouling below;
  varnished mahogany rails, cockpit coaming, tiller; brass cleats, mast fittings and portholes; white fenders on ropes,
  coiled lines on deck, a net basket, a fish box, a lifebuoy (blank) on the cabin. Cuddy cabin 2.2 x 1.6 x 1.0 with two
  round portholes (`Window` material, warm at dusk) and a masthead lamp (`LampGlass`). Cream canvas sail with stitched
  panels and reef points. Not red (the mayor owns red), not blue (Daniel and the tarp), not yellow (Dad).
* **DANIEL**: chunky hand-brushed white `#f6f3ea` capitals, **0.6 u tall**, word width about 3.8 u, centred
  mid-hull on both sides (port and starboard), slight brush texture and wet gloss (roughness 0.2). Drips: 1-3 short runs
  per letter that start at the **bottom edge** of a stroke and run straight down, never through or across a letter,
  never joining letters (the v2 drips made "ĐANIĘL"). Six separate meshes per side `NameF_D, NameF_A, ... NameF_L` /
  `NameB_*` so line 15 can show it half-painted (D-A-N done, I-E-L pencil outlines) and line 16-28 hidden. Acceptance:
  the word reads as DANIEL on a 120 px wide crop, in day and dusk light, at 0 and 30 degrees.
* **Nodes**: origin at the **waterline** (y 0 = water), bow +X like bt (or +Z; state it in the header). `Sail` pivot with
  children `SailFurled`, `SailFull`, `SailSlack`, `Boom`; `Tiller` pivot (rudder + tiller); `CleatBow`, `CleatStern`,
  `MoorPoint`; `DeckSpot`, `DeckSpot2`, `TillerSpot` (seated kid), `RailSpotF/B` (Mia leans: rail top 0.8 u over deck =
  her waist); `ClimbSpotF/B` + a hanging `ClimbRope` loop and two rub rails as foot holds (line 43); `BowTip`,
  `SternTip`, `MastTop`; `TarpRidge` (for 4.2); a `Cradle` group (trestles + chocks, 1.0 u high) for the boathouse shot.

### 4.2 `boat2/assets/bt2_boat_tarp.glb` - the big blue tarp (lines 4, 15-16, 28)
* Same origin as 4.1, fitted to its hull: covers the whole hull side to 0.15 u above the waterline (on the cradle: to the
  chocks), the cabin and the furled boom (tent ridge).
* Heavy canvas, **faded navy-blue `#3d5a80`** with lighter sun-bleached ridges and darker damp hems (never Daniel's
  saturated hoodie blue), weave texture, sculpted/simulated folds and sags between the tie-downs, brass grommets every
  0.8 u, 8 tie-down ropes to the rail cleats (separate meshes `Tie_0..7` so they can snap free), a few paint smears
  (white) near the name area (a clue).
* Morph targets (all 0 at rest), same contract as bt: `Lift`, `PullDown` (new: Dad yanks the front side down and
  tight, line 16), `Billow`, `Peel`, `Fly`, `FlapA`, `FlapB`. `frustumCulled = false` while morphing. 8-12k tris.

### 4.3 Harbour pier and stone quay (lines 1-3, 5, 17-35, 39-52, 58)
`boat2/assets/bt2_pier_seg.glb`, `bt2_pier_head.glb`, `bt2_quay.glb`, `bt2_podium.glb`.
* **Pier** (timber, built in 4 u segments so it can be any length; the set uses about 32 u + the head):
  width **8 u** (6 crowd adults across), deck **1.6 u** above the water (0.75 D: a real drop for the throw), planks
  0.35 u wide, gaps, nail heads, wood_image weather 0.45 like the lake dock, some boards replaced (fresher tone);
  edge kerb beam 0.2 u; piles 0.45 u diameter every 4 u on both edges + one middle row, with rope wraps, **a dark wet band
  and green algae / barnacles from y 0 to -0.8**, diagonal cross-bracing and stringers under the deck (lines 26-27,
  36-39 look at the pier **from the water**: the underside must be detailed); iron cleats and squat timber bollards every
  4 u; one iron ladder per side down to the water; fender tyres on ropes on the boat side.
  Empties: `SegStart`, `SegEnd`, `LampSpot` (for `st_lamp_classic`), `BuoySpot` (for `fs_lifebuoy_post`).
* **Pier head**: 14 x 8 u T-head platform at the end, same build, steps down to a lower landing 0.5 u above the water
  on the new-boat side (`NewBoatMoor` alongside it), the mooring bollard + cleat where Mia cuts the rope (`MoorBollard`),
  `EdgeSpot` / `SplashSpot` where Daniel is swung off, `MayorSpot`, `DanielSpot`, `CrowdMin/CrowdMax`.
* **Quay** (`bt2_quay.glb`): stone quay wall 1.6 u above water (granite blocks, `stone_tex`, wet band, weed), granite
  coping with iron mooring rings, a flight of stone steps down into the water (rowboats tie here), a 10 u cobbled quay
  apron with a drain gutter, iron railing on the open stretch; 60 u long in 20 u modules. The lake houses stand 12 u
  back from the edge facing the water.
* **Podium** (`bt2_podium.glb`): the mayor's stand: two stacked fish crates + plank top 1.0 x 1.6 u, 0.9 u high, with a
  draped cloth (dark green with gold fringe, not red) and a brass hand rail at the front. Lines 18-20, 30, 32, 35.
* Dressing points for 4.12 (nets, pots, barrels).

### 4.4 Sea monster (lines 1-2, 36-38, 44-45)
One creature design shared by three GLBs: a deep-sea **angler-eel**: slate-teal-black wet skin `#16262a` with mottled
lighter belly `#4b5a52`, barnacle clusters, scars, hanging kelp, glossy (roughness 0.3). Nothing gory.
* `bt2_monster_jaws.glb` (lines 44-45): the head breaching straight up. Mouth opening **10 u wide** (wider than the pier),
  **8 u** above the water when fully up (3.7 D), hinge 3 u below the water. Upper jaw with a rounded snout and lip ridge,
  lower jaw with a chin; **three staggered rows of teeth**, ivory with yellowed bases, sizes 0.3-1.4 u, some broken; dark
  wine gums `#3a1420`, a ribbed palate and a throat that falls off to black; water sheet cards / drips along the lips
  (`WaterSheet` alpha mesh). Pivots `JawUpper`, `JawLower` (rest open, 0 = snapped shut with interlocking teeth),
  `SnapSpot`, `Water` (y 0). Acceptance: reads as "a giant mouth" in one frame from a low water-level angle at dusk.
* `bt2_monster_eye.glb` (line 38 "coming up", optional on 36): a patch of head skin 6 x 4 u with one eye **2.4 u wide**
  (wider than Daniel is tall): glossy amber-green iris with dark veins `GlowEye` (faint emissive so it reads in dark
  water), vertical slit `Pupil` (scale x to narrow), wet `LidTop` / `LidBottom` pivots, a ring of barnacles.
* `bt2_monster_body.glb` (lines 1-2, 36-37): the underwater silhouette, **40 u long** (longer than the 32 u pier),
  serpentine body with a dorsal ridge of spines, two long pectoral fins, tail fin; low detail (it is seen through fog
  and the water surface), spine-bone chain `Seg_0..9` so it can undulate. Keep `bt_sea_shadow` / `bt_monster_shadow`
  cards for the surface shadow (scaled to 40 u).

### 4.5 `boat2/assets/bt2_name_bowl.glb` - the glass bowl of names (lines 18-19, 32, 35)
* A wide **glass fishbowl**, 1.0 u across, 0.85 u tall (big in the mayor's two hands at chest height), thick rolled rim,
  short foot. Glass = `Glass` material: transparent (opacity 0.2-0.3), roughness 0.05, strong env reflection, a bright
  rim highlight; the slips must be visible through it.
* About 80 folded paper slips (each its own small folded mesh: cream / off-white tones, slight curl), heaped to 3/4,
  some showing handwritten names in pencil (canvas texture atlas: TOM, LILY, MIA, SAM, ...; never DANIEL on top).
* Empties: `GripL`, `GripR` (two hands), `Grip` (foot, one hand), `SlipTop`.

### 4.6 `bt2_boat_old.glb` + `bt2_boat_broken.glb` - Dad's old boat (lines 5-6)
* Old wooden fishing boat, LOA 7.0 u, beam 2.4 u, small wheelhouse 1.6 x 1.4 x 1.9 u with cracked window panes
  (`Window`), **faded teal hull with peeling paint showing bare wood** (exactly the `fs_rowboat` `HullPaint` treatment),
  rust streaks from the cleats, patched planks, tyre fenders, a net pile with orange floats, a painted name on the
  bow ("SALLY", weathered). Origin at the waterline.
* Broken version: same boat split mid-ship with **jagged splintered planks** (not a clean cut), the stern half tipped
  down and flooded, the bow half up on the rocks; loose planks and a floating crate as separate meshes. Lined up with
  4.7 rocks (`WreckSpot`). Line 6 can be a sepia `bakePhoto` of this set in a grey winter light.

### 4.7 Open sea pieces (lines 1, 6, 53, 56, 58-59)
* `bt2_sea_rocks.glb`: black wet basalt rock clusters in 3 sizes (2, 5, 12 u across), sharp faceted shapes, glossy wet
  tops, a pale barnacle / green weed band at the waterline, foam ring meshes `FloatFoam` at y 0.02. Night/dusk: they
  must read as black silhouettes against a sunset (line 53 "past the rocks").
* `bt2_breakwater.glb`: 20 u modules of big stone blocks (stone_tex) with a 3 u walkway and an iron rail, rock armour
  on the sea side.
* `bt2_lighthouse.glb`: 14 u tall tapered white tower with two red bands, black iron gallery and railing, lantern room
  with glazing bars and a `LampGlass` lamp (code adds the rotating beam cone and halo), a door with a lamp, a small
  keeper's hut; at the breakwater end. In frame in lines 1 and 53 at dusk.

### 4.8 `bt2_boathouse.glb` - the fishing shed and slipway (lines 4, 15-16)
* 10 u wide x 12 u deep x 7 u tall (ridge), weathered **red board-and-batten** walls (siding_tex weather), grey shingle
  roof, big double doors open (`DoorL`/`DoorR` pivots), a hayloft door, windows (`Window`), a lantern over the door
  (`LampGlass`: the warm light Daniel sees at night, line 4). Hanging nets with cork floats, a row of painted buoys
  (muted colours), oars, a rope coil on a peg outside.
* Inside: concrete floor, workbench, tool wall, paint shelf, a hanging bulb (`LampGlass`); the new boat on its cradle
  (4.1 `Cradle`) at `BoatCradle`; a timber slipway with rails running from the doors into the water (`SlipwayEnd`).
  Cut walls `WallBack/WallLeft/WallRight` so interior shots work. `DadPaint` (ladder spot), `DanielArrive`.

### 4.9 Kitchen kit (lines 7, 12-14); the room shell is built in code with the lake `room()`
* `bt2_kitchen_table.glb`: farmhouse table 2.4 x 1.4 x 1.0 u (top at Daniel's chest when seated on `chair`), wood grain
  top with knife marks, a green-and-cream **check cloth runner** (cloth texture; not blue, so nothing
  competes with Daniel's hoodie), salt/pepper, a jug of milk, two mugs, a fruit bowl. `PlateSpot`, `Seat*` empties.
* `bt2_kitchen_counter.glb`: 5 u run: painted cabinets (cream, brass knobs), wooden worktop, ceramic sink under the
  window with a tap, a cast-iron stove with a frying pan, a kettle, a jar shelf, hanging copper pans, a tea towel.
* `bt2_pancakes.glb`: a stack of 6 pancakes **0.9 u across** (in lake scale), each a soft disc with golden-brown
  gradient tops and paler crumbed edges (texture), glossy amber syrup running down (roughness 0.15), a melting butter
  pat, berries; on a cream plate with a painted rim (not blue), fork.
* `bt2_raincoat_hook.glb`: a wall coat board with 3 iron hooks; Dad's yellow raincoat + sou'wester hanging
  (separate group `DadCoat`, hidden for line 14: the empty hook is the shot), Mom's cardigan, a kid's scarf.
* Window backdrop: the morning harbour (low warm sun, boats) through the window above the sink.

### 4.10 Hand props (close-ups)
* `bt2_knife.glb` (lines 46, 55): a fisherman's fixed-blade fillet knife, 0.38 u long (blade 0.22, slightly curved, worn
  steel with a bright edge), wooden handle with brass rivets and a lanyard loop, in a leather sheath variant
  (`Sheath`). `Grip` empty, blade down out of the fist.
* Ropes in code (lines 39, 41, 46): `TubeGeometry` on a sagging Catmull-Rom curve with the lake `RopeTwist` texture
  (from `waterfront.py`), so the throw arcs and the mooring line sags and parts; plus a static `bt2_rope_coil.glb`
  (textured twisted coil, 0.6 u) for decks and the pier.
* `bt2_paint_can.glb` (line 15): 0.32 u tall dented can, white paint drips over a **green/cream label**, wire bail
  `Grip`, a lid on the ground. `bt2_paint_brush.glb`: wooden handle, steel ferrule, bristles loaded with white paint.
* `bt2_ladder.glb` (line 15): 3.0 u wooden step ladder (A-frame), wood grain, paint splats.
* `bt2_boat_key.glb` (line 30): brass key 0.18 u on a cork float tag stamped with a boat (believable, not a cartoon).
* `bt2_wallet.glb` (line 7): worn brown leather wallet, open, empty, with stitching and a few coins.
* keep `bt_glasses` (line 26).

### 4.11 `bt2_trawler.glb` - the fleet (lines 1-2, 5, background everywhere in H)
* Textured working boat LOA 10 u: weathered paint (two recolour slots `HullPaint`, `CabinPaint`), wheelhouse with
  `Window`, mast + boom with a lamp, net drum, gallows, fish boxes, tyre fenders, rust streaks. One model, 3-4 recolours
  (dull red, faded green, cream, black) + `fs_rowboat` copies = a full harbour. Fishermen stand on its deck in line 2.

### 4.12 Harbour dressing (the "Creator Store" density on the quay and pier)
`bt2_lobster_pots.glb` (stack of 4 wood-and-net pots with floats), `bt2_net_floats.glb` (a net hung over a rail with cork
floats, and a heap version), `bt2_barrels.glb` (3 oak barrels, one open with fish), `bt2_fish_crate.glb` (textured
wooden crate on ice with 8 silver fish, stackable), `bt2_buoys.glb` (hanging painted buoys on a rope, muted colours),
`bt2_gull.glb` (a seagull with `WingL/WingR` pivots, standing / flying) - only if gull sounds are used. Every pier
segment and the quay get 2-4 of these by hand (like `dressStreet()`), so no floor is empty.

### 4.13 Character accessories
`bt2_beanie.glb` (knit fisherman's beanie, rust / olive / grey recolour, fits an R6 head) for the two fishermen and some
of the dock crowd; `bt2_guard_cap.glb` (dark peaked cap with a brass badge) for the guard. Fitted to the R6 Head
attachment like the av2 hats.

---------------------------------------------------------------------------------------------------------------------

## 5. Effects (code in `boat2/web/scene.js`, ported from the lake)
* Harbour water: lake water shader on a big Reflector plane (section 3.3); per-look colours; foam decals at piles,
  rocks, hulls; ripple rings where things touch the water.
* Splashes (lines 26, 39, 44-45): sprite / card particles + a foam ring + spray; always with the source on screen.
* Under water (36-38): blue-green exponential fog, light shafts from the surface, the surface seen from below as a bright
  rippling plane, rising bubbles (sprites), Daniel's kicking legs.
* Wind (28, 47): tarp morph sequence, bunting / lantern-string sway, sail swap Furled -> Full with a morph belly, wake and
  bow wave decals behind the moving boat.
* Lights: `LAMP_FX` halos on `st_lamp_classic`, boathouse lantern, lighthouse beam cone, boat portholes; moon and
  window glow at night (lines 4, 8-11); sunset sky for 53-59.
* Sepia photos with `bakePhoto()` (line 6 wreck, line 31 wall of past "boat families").
* Paper / banners / signs: canvas textures (contract, PICKING DAY banner, notice, the new `NoSwimSign` text).

---------------------------------------------------------------------------------------------------------------------

## 6. What I verified by looking, and what I did not
* Looked at: `lake/build/contact.jpg`, `lake/build/cast_lineup.png`, `lake/build/crowd_lineup.png`, 12 frames of
  `lake/out/lake_final.mp4`, the lake model previews `lake/build/prev_*` (dock, rv_dock, house_a..d, bridge,
  fs_rowboat, fs_lifebuoy_post, st_lamp_classic, st_crates, fs_bell_post, bed, desk, nt_rocks_shore, townhall), the 22
  lake faces, `closest/build/contact.jpg`, `hollow/build/contact.jpg`, `roles/build/contact.jpg`,
  `boat/out/boat_provisional_sheet.jpg`, `boat/docs/bt_cast_lineup.png`, 14 frames of `boat/out/boat_final.mp4`, and
  the QA sheets of all 41 bt_* GLBs.
* Measured with Blender bpy: sizes / tris / materials of the lake props and avatars listed in section 1 and 3.1, and the
  material names of `fs_lifebuoy_post`, `fs_warning_sign`, `fs_banner_pole`, `fs_rowboat`, `fs_stall`, `dock`,
  `st_lamp_classic` (the retexture slots named above).
* **Not done**: I did not render any candidate in the lake engine's own lighting (no in-engine stills; the lake
  previews are the lake-era renders already on disk), did not open `cast_lineup.html` / `model_qa.js` live, did not
  view the lake crowd bodies 19 / 10 / 28 in their own textures individually, did not look at `in_*` / `nt_*` previews
  beyond the ones named, and did not build any model.

Scratch contact sheets made for this inventory: `/tmp/claude-0/s/949951425115/scratchpad/boat2/` (lake_prev1.jpg,
lake_prev2.jpg, lake_faces.jpg, lake_frames.jpg, boat_final_frames.jpg, bt_a..e.jpg, bt_small.jpg).
