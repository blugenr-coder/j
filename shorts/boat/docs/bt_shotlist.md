# Dad's New Boat (#5): shot list

Generated from `build/timing.json` (provisional voice, 59 lines, 133.56 s) and checked by the lint at the end. Every cut sits **0.06 s before** the onset of the word in the "cut" column (`word#1` = its 2nd occurrence in the line); shot 1 starts at 0.00 and the last shot runs to the end, then whips (4 frames) into shot 1 at the loop seam. When the user records the real voice, re-run the generator: the cuts follow the words. Source and lint: `docs/bt_shotlist_src/` (`shots.py` = the data, `build.py` = times + lint, `md.py` = writes this file; run `python3 -I docs/bt_shotlist_src/md.py`). Cast, faces and caption colours: `docs/bt_cast.md`, `web/lib/bt_cast.js`.

**Rules this list is written to** (REFERENCE_V2 §11-§14, FIX_PLAN, CAMERA_DIAG §4, ANIM_DIAG):
- **Lens 70° on every shot** unless the camera column says `fov:55` (the 3 key MCUs) or `insert` (the engine uses 55 for inserts). No zoom inside a shot: every push is a dolly. `head` stays at the default 0.40, so heads land at 0.34-0.40 from the top, never in the caption band.
- **Shot size:** "MS" = knees-up, head 8-11 % of the frame height (`r` 3.8-4.8 for Daniel/adults at 70°); "FULL" = whole body (verbs); MCU only on the 3 key lines. Only the jaws and the DANIEL letters are allowed ECU (`ecu:true`).
- **Camera height** chest to just above the head (e +3..+12°). Low angles (`low:true`) only for the creature shots. The camera never stands inside the crowd, under the dock, inside the boat or within 1.2 u of a character; the water shots keep the lens 0.4-0.6 u above the flat water plane.
- **One idea per shot**, linear, moving on frame 1 and still moving at the cut. Arcs are the only roll (pan ±8, roll ±6, push 0.08), signs alternate in shot order. Shake only on the 3 peril shots (the crash, the bubbles, the snap).
- **Animation:** Roblox speeds (walk 4.6 u/s, run 9 u/s, scaled by size; Daniel ×0.8, Mia ×0.7), walk cycle ≤ 0.95 s, run ≤ 0.55 s; pose-to-pose snaps of 0.07-0.3 s then a dead hold; heads within ±0.45 rad of the torso (a bigger look = a 0.4 s body turn); one acting layer at a time (a talker = flaps + ONE held gesture); props welded to the `Grip`; contacts touch. Every verb in CAPS below is the visible action of the shot.
- **Faces:** a whole-face swap in 1 frame on the named word; every character in frame has a face (listeners too); fear = white eyes. "flaps" = mouth flaps at 4.5 Hz on that character's quoted words using the MOUTH pair named. Daniel wears the `dn_` (glasses) faces **until line 26, when his glasses fly off**; from shot 57 on he uses the plain `c_` faces (identity = the blue hoodie).
- **Captions:** one word, hard swap, at 72 % (79 % when a face or the letters sit low). Narration white; quoted words in the speaker's colour (Daniel `#7CCBFF`, Mia `#FF92C8`, Mom `#FFB27A`, Dad `#FFE066`, mayor `#FF6B5E`, fishermen `#8FE8C8`); the tags ("she said", "he said") go back to white.

## The story on one watch: every rule and clue is a picture
| idea the viewer must get | the image that carries it | shots |
|---|---|---|
| the rule: every 7 years a kid goes into the sea, so the monster spares the boats | the bell; two fishermen's arms swinging at the dock edge (no kid shown); a splash ring with the shape under it; a shadow bigger than the boats gliding under them | 2-7 |
| this year it is Daniel | the crowd steps back and leaves him alone in a ring; big dolly onto his face | 8-9 |
| clue 1: Dad's old boat broke, "we can't buy a new one" | the crash on the rocks, Dad in the surf by the two halves, the empty wallet | 15-19 |
| the promise | Daniel's arm round Mia in bed: "Then I'll jump in for you" | 26 |
| clue 2: favourite pancakes, but Mom will not look at him | the LOCKED kitchen two-shot: Mom turns her whole body to the window (planted; the move is repeated at the boat in shot 74) | 29-31 |
| clue 3: Dad paints something under a tarp and hides it | Dad happy on the ladder; the huge tarp; Dad yanks it down and stands in front of it | 34-37 |
| clue 4: the mayor never reaches into the bowl | the bowl heaped with names; the PLANTED insert of his hand beside the rim (repeated in shot 71) | 40-43 |
| clue 5: Mom's "I'm sorry" | key MCU, eyes down, Dad beside her looking at the boat | 51 |
| the twist | the tarp rips off: DANIEL in fresh white paint (big dolly); the mayor hands Dad the boat key; Dad pats the hull; the bowl pushed over | 60-76 |
| the threat | a shape under the boats (shot 5) -> under Daniel -> wider than the dock -> the jaws rise and snap on empty water | 5-6, 77-81, 92-94 |
| the payoff | Mia on the boat, the rope, the knife cutting the mooring; Dad yelling for the BOAT; past the old wreck on the rocks; "And Mia is eight" MCU; Dad at the empty slip; Mia's empty bed | 84-117 |

## Sets, looks, runtime
| set | what | look | runtime |
|---|---|---|---|
| DOCK | The Picking-Day dock: long WoodPlanks pier, the mayor's crate, bunting on banner poles, lifebuoy posts, the crowd (60), the black water off the end. Backed by the harbor houses and the cliff so no void shows at 70°. | day (overcast but bright, p50 105-130); suspense mix from shot 77 (the shape); dusk for shot 115 | 32.2 s (24%) |
| BOAT | Dad's new boat moored at the dock end: white hull with DANIEL in big white letters on the side (text 1), a mast + furled sail (Cloth sail that fills), rail, deck, tackle box, bow cleat + mooring rope, the tarp (flat mid-blue `#3a5f96`, never Daniel's saturated blue), ladder, paint can. | day; suspense from shot 92 | 26.9 s (20%) |
| HOME | Kitchen (table, 3 chairs, stove + pan, window on the harbor, coat hook) and Daniel's bedroom (bed with blanket, window on the harbor, door). Small and closed. | night (navy + warm lamp) for the bedroom and line 7; interiorDay for the morning kitchen | 20.0 s (15%) |
| WATER | Flat water plane (`#0A1522`-`#2E4A5C`, white foam box strips, no waves), the dock pilings and hull side as backdrop; an underwater variant (dark gradient, light shafts as `Beam*`); the creature = dark smooth shape + two white eyes + cream teeth (jaws). | day -> suspense | 19.1 s (14%) |
| HARBOR | The working harbor: quay with crates and nets, the bell post, fishing boats, the slip where Dad builds the boat, the black rocks with the old boat in two halves. | morning / day; cold (storm) for shots 15-17; night for shot 11; dusk for shot 115 | 16.6 s (12%) |
| SEA | Open sea at sunset past the black rocks: the boat sailing, flat cut-out cliff town behind, 2-stop sunset sky. | dusk -> hope | 14.5 s (11%) |
| TOWN | The aerial establishing set: grey cliff town of toy houses (2 wall / 3 ridge), harbor, boats (can be the HARBOR set seen from high). | day | 4.2 s (3%) |

**Props the sets agent must build (kit_v3, `bt_` prefix, every GLB through `node src/model_qa.js --gate --look` = PASS + the sheet looked at):** `bt_boat_new` (white hull, DANIEL letters as a +2 mm proud decal, mast, sail as `Cloth*`, rail, tackle box, cleat), `bt_boat_old` (brown patched wooden boat, plus a split variant in two halves), `bt_tarp` (thin box cloth, flat mid-blue), `bt_ladder`, `bt_paint_can` (white drip), `bt_brush` (Grip), `bt_bowl` (wide opaque silver-plastic bowl heaped with white paper slips, Grip on the rim), `bt_key` (big brass key, flat `#FFC93C`, Grip), `bt_fishing_knife` (chunky box blade, wooden handle, Grip), `bt_rope_coil` + `bt_rope` (24-sided tube), `bt_crate` (mayor's crate; `kv3_crate` passes the gate and may do), `bt_bell_post` (or `fs_bell_post` if it passes), `bt_wallet` (Grip), `bt_pancakes` (stack on a plate), `bt_pan` (Grip), `bt_glasses` (round black wire frames for the 1-shot fly-off), `bt_jaws` + `bt_shape` (the creature, dark smooth parts, cream teeth, white eye discs), `bt_rocks`, `bt_dock`, `bt_bunting` (`Bunting*` cards). Reuse only after a PASS: `fs_rowboat`, `fs_banner_pole`, `fs_lifebuoy_post`, `fs_lantern_string`, `kv3_crate`, `kv3_lamp_post`.

**Sound arc** (v3's, REFERENCE_V2 §7): a light sea-shanty-ish bed (accordion/plucks) under the voice at -7 dB through the set-up; a low drone layer enters with the shape (shot 5) and comes back at shot 77; the bed **drops out** on "it said" (shot 65) and stays out through the 0.7 s pause, returning with one low boom on the letters (shot 66); it thins at "I'm sorry"; a heavy low layer from "something huge" to the snap; a swell under the escape; near silence from "Now it's just me and Mia" to the end, a whoosh on the loop whip. No stingers. Every SFX below names its on-screen source.

## Shots
Columns: **#**, **cut** (word @ onset), **time** (start-end, length), **framing**, **camera** (class, then the ENGINE_V2 `SUB` spec: `L` look-at, `a` azimuth, `e` elevation, `r` distance, `push` = subject growth), **WHO DOES WHAT** (CAPS = the visible verb), **faces** (snap on the named word), **set**, **sound source**. Flags after the number: `still` = no visible body motion, `F` = a face beat shown 3/4-front MS or closer, `D` = Daniel in frame, `T` = text insert, `K` = key MCU at fov 55, `S` = shake.

### Line 1 - 0.15-3.70 s - In this town, every seven years, we throw one kid into the sea.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 1  | In @0.00 | 0.00-1.11 (1.11) | WIDE aerial, high 3/4: grey cliff town, toy houses, the harbor and its boats, dark sea | **narrative push** `{mv:'npush', L:[harbor], a:-25, e:30, r:26}` | boats bob at their moorings; tiny townsfolk walk the quay (crowd walk 4.6 u/s); gulls cross | - | TOWN | gulls, water slap (boats) |
| 2  | every @1.17 | 1.11-2.29 (1.19) | MS-FULL, eye level: the Picking-Day bell post on the quay, an old fisherman beside it | **arc** `{mv:'arc', L:[bell chest], a:20, e:6, r:4.6, pan:+8, roll:+6}` | the old fisherman (fishers crowd, av_crowd_15) PULLS the bell rope twice (0.3 s snaps); townsfolk WALK past behind toward the dock | fisherman c_stern | TOWN | bell clang x2 (bell in frame) |
| 3  | throw @2.35 | 2.29-3.00 (0.70) | MS, eye level from the dock end: fish1 + fish2 side by side, arms out over the edge (Daniel NOT shown) | **creep** `{mv:'push', L:[mid chest], a:-15, e:6, r:4.4, push:.08}` | fish1 + fish2 SWING their arms forward and release (one 0.27 s linear swing, then hold), an empty dock edge in front of them | fish1 c_stern, fish2 c_stern | DOCK | whoosh (arms) |
| 4  | into @3.06 | 3.00-3.85 (0.85) | WIDE high (e 40) over the black water off the dock end | **creep** `{mv:'push', L:[splash], a:0, e:40, r:7, push:.07}` | a white splash ring opens on the black water; far below, the giant dark shape slides past (low contrast) | - | WATER | splash (in frame) |

### Line 2 - 3.88-6.43 s - That way, the sea monster leaves our boats alone.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 5  | That @3.91 | 3.85-4.82 (0.97) | OVERHEAD top-down: four little fishing boats on dark water | **overhead** `{mv:'orbit', L:[boats], e:84, r:16, pan:10}` | a dark shape BIGGER than the boats glides under them, left to right (1.5 u/s) | - | TOWN | low drone layer enters |
| 6  | monster @4.88 | 4.82-5.64 (0.82) | WIDE at water level (e 3), the shape rising under the lens | **creep** `{mv:'push', L:[shape], a:30, e:3, r:5, push:.08, fg:'threat', low:true}` | the creature back slides past just under the surface; foam strips part | - | WATER | deep whoomp (the shape) |
| 7 F | boats @5.70 | 5.64-6.59 (0.95) | MS 3/4 front: an old fisherman in a rowboat | **arc** `{mv:'arc', L:[fisher chest], a:-25, e:8, r:4.2, pan:-8, roll:-6}` | the rowboat rocks once as the shape passes; on "alone" he lets his shoulders drop and goes back to his net (one 0.25 s pose change) | fisherman c_shock -> c_neutral on "alone" | TOWN | creak (rowboat) |

### Line 3 - 6.62-7.92 s - This year, it was me.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 8 D | This @6.65 | 6.59-7.38 (0.78) | WIDE, high 3/4: the dock on Picking Day, crowd packed, bunting | **narrative push** `{mv:'npush', L:[dan], a:15, e:18, r:11}` | the crowd STEPS BACK in one ring (crowd part, 0.4 s): a gap opens around one small blue figure | crowd c_neutral | DOCK | crowd shuffle |
| 9 F D | it @7.43 | 7.38-8.08 (0.70) | MS knees-up -> MCU, Daniel 3/4 front, crowd heads soft behind | **BIG dolly** `{mv:'dolly', L:[dan neck], a:-15, e:5, r:4.2, push:.45, who:'dan'}` | Daniel stands alone, ARMS DOWN, looks left then right (two 1-frame head snaps <=0.4 rad) | Daniel dn_worried, snap dn_c_shock on "me" | DOCK | bed drops a layer |

### Line 4 - 8.10-10.19 s - And this is how I found out who really picked me.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 10 F D | And @8.14 | 8.08-9.23 (1.15) | MS knees-up, Daniel 3/4 front at his bedroom window (night), the window frame at the edge | **creep** `{mv:'push', L:[dan neck], a:-30, e:6, r:4.0, push:.07}` | Daniel KNEELS on the bed under the window and looks down and out (one 0.3 s tween, hold) | Daniel dn_worried | HOME-bed | night crickets / far waves |
| 11  | who @9.29 | 9.23-10.57 (1.34) | WIDE from the window height: the harbor at night, one lamp pool on the slip | **narrative push** `{mv:'npush', L:[tarp boat], a:180, e:22, r:12}` | below, the boat under the big tarp; Dad (yellow coat) CLIMBS the ladder with a lantern (climb cycle) | - | HARBOR | ladder creak (far) |

### Line 5 - 10.59-12.94 s - Everybody here fishes. My dad too.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 12  | Everybody @10.63 | 10.57-11.19 (0.62) | WIDE, eye level, the quay in the morning: boats, nets, crates | **narrative push** `{mv:'npush', L:[quay], a:20, e:10, r:10}` | fishermen (fishers crowd) WALK the quay carrying crates; boats rock | - | HARBOR | gulls, footsteps |
| 13  | fishes @11.25 | 11.19-12.02 (0.83) | MS-FULL 3/4: one fisherman on a boat deck | **creep** `{mv:'push', L:[fisher chest], a:25, e:8, r:4.5, push:.08}` | he HAULS a net up hand over hand (arm cycle 0.4 s), fish flop in it | fisherman c_grin | HARBOR | net drip, fish flop |
| 14 F | My @12.08 | 12.02-13.09 (1.07) | MS knees-up, Dad 3/4 front on his OLD wooden boat (patched, brown) | **arc** `{mv:'arc', L:[dad neck], a:-20, e:6, r:4.6, pan:+8, roll:+6}` | Dad WAVES at the lens (arm raise 0.2 s, 2 waves at 0.5 s) | Dad c_joy | HARBOR | boat creak |

### Line 6 - 13.12-16.26 s - But last winter, his old boat hit the rocks and broke in half.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 15  | But @13.15 | 13.09-14.56 (1.47) | WIDE, winter storm (cold look): the old boat pitching toward black rocks | **follow / truck / lead** `{mv:'truck', path:boatPath, a:-90, r:9}` | the old boat PITCHES through waves (hull roll 0.25 rad at 1 Hz); Dad at the tiller leans | Dad c_worried | HARBOR | wind, waves (sea in frame) |
| 16 S | hit @14.62 | 14.56-15.34 (0.79) | WIDE, eye level from the rocks | **creep** `{mv:'push', L:[bow], a:30, e:6, r:9, push:.09, shake:.6}` | the bow SLAMS the rocks: the boat stops dead and tips 20 deg in 0.15 s, Dad jolts forward | Dad c_worried (too small to read a swap) | HARBOR | crack + crunch (hull on rocks) |
| 17 F | broke @15.40 | 15.34-16.42 (1.07) | FULL, Dad standing in the surf beside the two halves | **pull** `{mv:'pull', L:[dad chest], a:-10, e:8, r:5, push:-.10}` | the two halves sit split on the rocks; Dad stands in the surf, arms hanging, then drops his head (0.2 s) | Dad c_sad | HARBOR | surf |

### Line 7 - 16.44-19.74 s - "We can't fix it," Dad said. "And we can't buy a new one."

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 18 F | We @16.48 | 16.42-18.41 (1.99) | MS two-shot, kitchen (night): Dad seated 3/4 front, Mom standing behind him | **creep** `{mv:'push', L:[dad neck], a:-20, e:8, r:4.0, push:.07}` | Dad SHAKES his head once (0.25 s each way) and talks; ONE held gesture: both hands open on the table | Dad c_sad (flaps c_sad/c_sad_open on the quote); Mom sad | HOME-kitchen | - |
| 19 F | And @18.46 | 18.41-19.90 (1.49) | MS two-shot reversed, Dad 3/4 front, Mom behind his shoulder | **arc** `{mv:'arc', L:[dad neck], a:20, e:8, r:4.2, pan:-8, roll:-6}` | Dad flips an empty wallet open toward Mom (0.2 s, hold); Mom looks DOWN (head 0.3 rad) | Dad c_sad (flaps); Mom c_sad | HOME-kitchen | wallet flap |

### Line 8 - 19.92-23.50 s - The night before Picking Day, my little sister Mia climbed into my bed.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 20  | The @19.96 | 19.90-21.41 (1.51) | WIDE, night (navy, warm lamps): the dock being dressed for Picking Day | **narrative push** `{mv:'npush', L:[dock], a:-30, e:12, r:12}` | two townsfolk HANG bunting on the banner poles (arms up, step along); the empty mayor crate in the middle | - | HARBOR | hammer taps (in frame) |
| 21 F | my @21.47 | 21.41-22.31 (0.90) | FULL, Daniel's bedroom (night): the door at frame right, bed at left | **creep** `{mv:'push', L:[mia chest], a:-25, e:10, r:4.6, push:.08}` | the door swings open (0.3 s); Mia (pyjamas) WALKS in on tiptoe toward the bed (walk 4.6 x 0.7) | Mia worried | HOME-bed | door creak (door in frame) |
| 22 F D | climbed @22.37 | 22.31-23.65 (1.34) | MS high 3/4 (e 22) over the bed | **arc** `{mv:'arc', L:[bed head], a:30, e:22, r:4.4, pan:+8, roll:+6}` | Mia CLIMBS onto the bed (knee up, 0.3 s) and slides under the blanket beside Daniel; Daniel, lying, turns his head to her | Mia worried; Daniel dn_c_neutral -> dn_worried on "bed" | HOME-bed | blanket rustle |

### Line 9 - 23.68-25.34 s - She's eight, and she was shaking.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 23 F | She's @23.71 | 23.65-24.47 (0.82) | MS, Mia 3/4 front in bed, holding the blanket edge | **creep** `{mv:'push', L:[mia neck], a:-15, e:10, r:3.8, push:.07}` | Mia pulls the blanket up to her chin (0.25 s, hold) | Mia worried | HOME-bed | - |
| 24 F | and @24.53 | 24.47-25.49 (1.02) | MS tighter (head ~13%), Mia front | **narrative push** `{mv:'npush', L:[mia neck], a:-5, e:8, r:3.4}` | Mia SHIVERS (torso yaw +/-0.03 rad at 8 Hz, the only layer) | Mia c_worried_open on "shaking" | HOME-bed | wind on the window |

### Line 10 - 25.52-27.14 s - "What if they pick me?" she said.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 25 still F D | What @25.55 | 25.49-27.30 (1.80) | OTS: Daniel's shoulder at frame left edge, Mia 3/4 front, moonlight from the window | **creep** `{mv:'ots', fg:[dan head], L:[mia face], push:.07}` | Mia whispers; one held gesture: she grips Daniel's sleeve | Mia c_worried (flaps c_worried/c_worried_open on the quote) | HOME-bed | - |

### Line 11 - 27.32-28.96 s - "Then I'll jump in for you," I said.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 26 F D | Then @27.36 | 27.30-29.12 (1.82) | MS two-shot, high 3/4 (e 20), both in bed | **arc** `{mv:'arc', L:[pair], a:-30, e:20, r:4.4, pan:-8, roll:-6}` | Daniel puts his arm round Mia's shoulder (reach 0.25 s, hand ON her shoulder box), talks; Mia leans in (0.25 s) | Daniel dn_happy (flaps dn_happy/dn_grin on the quote); Mia worried -> c_neutral on "you" | HOME-bed | - |

### Line 12 - 29.14-31.62 s - In the morning, Mom made my favorite pancakes.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 27 D | In @29.18 | 29.12-29.88 (0.76) | WIDE, kitchen morning (interiorDay): table, window on the harbor, stove | **follow / truck / lead** `{mv:'truck', path:danKitchen, a:90, e:10, r:5.5}` | Daniel WALKS in from the hall and SITS at the table (walk, then sit 0.3 s) | Daniel dn_c_neutral | HOME-kitchen | chair scrape |
| 28 F | Mom @29.94 | 29.88-30.78 (0.90) | MS 3/4, Mom at the stove, her back half to Daniel | **creep** `{mv:'push', L:[mom neck], a:35, e:8, r:4.2, push:.07}` | Mom FLIPS a pancake (pan jerk 0.15 s, the pancake flips in the air, lands) | Mom c_sad | HOME-kitchen | sizzle (pan in frame) |
| 29 F D | pancakes @30.84 | 30.78-31.77 (0.99) | MS, Daniel at the table 3/4 front, the plate low in frame | **creep** `{mv:'push', L:[dan neck], a:-15, e:12, r:4.0, push:.07}` | Mom's arm SLIDES a tall pancake stack in front of him (0.3 s); he sits up | Daniel dn_happy | HOME-kitchen | plate on wood |

### Line 13 - 31.80-33.84 s - But she wouldn't look at me. Not once.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 30 F D | But @31.83 | 31.77-33.08 (1.31) | LOCKED two-shot (the planted framing, reused in line 34): Daniel seated left, Mom standing right, window behind her | **creep** `{mv:'push', L:[mid], a:0, e:10, r:5.2, push:.06}` | Daniel looks UP at Mom (head 0.3 rad); on "look" Mom TURNS her whole body to the window (0.4 s linear) | Daniel dn_c_neutral; Mom c_sad | HOME-kitchen | - |
| 31 still F K | Not @33.14 | 33.08-33.99 (0.92) | MCU Mom at the window, face 3/4 to the lens (key MCU, fov 55) | **creep** `{mv:'push', L:[mom face], a:-35, e:5, r:2.6, fov:55, push:.06}` | Mom stands still, eyes down; she does not turn back | Mom c_sad | HOME-kitchen | - |

### Line 14 - 34.02-35.11 s - Dad wasn't even home.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 32 still F D | Dad @34.05 | 33.99-35.27 (1.27) | MS, Daniel 3/4 front at the table, Dad's empty chair and empty coat hook in the foreground edge | **pull** `{mv:'pull', L:[dan neck], a:20, e:10, r:4.4, push:-.08}` | Daniel turns his head to the empty chair (1 frame) | Daniel dn_worried | HOME-kitchen | clock tick (clock in frame) |

### Line 15 - 35.29-38.72 s - I found him down at the harbor, painting something under a big blue tarp.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 33 D | I @35.33 | 35.27-36.86 (1.59) | FULL, Daniel walking down the harbor slip toward the lens (morning, grey) | **follow / truck / lead** `{mv:'follow', path:danSlip, a:180, e:8, r:5.5, lead:true}` | Daniel WALKS (4.6 x 0.8 u/s) down the slip, the boat yard behind | Daniel dn_c_neutral | HARBOR | footsteps on planks |
| 34 F | painting @36.92 | 36.86-37.75 (0.89) | MS, Dad 3/4 front on the ladder at chest height, brush in his fist | **creep** `{mv:'push', L:[dad neck], a:-30, e:5, r:4.2, push:.08}` | Dad PAINTS (two brush strokes, 0.3 s each); paint can hooked on the ladder | Dad c_joy | HARBOR | brush strokes |
| 35  | big @37.81 | 37.75-38.88 (1.13) | WIDE: the new boat under a huge blue tarp (dull mid-blue, not Daniel's), ladder, paint can | **narrative push** `{mv:'npush', L:[tarp], a:25, e:12, r:11}` | the tarp corners flap in the wind (Cloth tarp, 2 corners at 1.2 Hz); Dad small on the ladder | - | HARBOR | tarp flap (in frame) |

### Line 16 - 38.90-41.23 s - When he saw me, he pulled the tarp down fast.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 36 F D | When @38.94 | 38.88-39.73 (0.85) | MS, Dad on the ladder 3/4 front, Daniel small at frame left foot | **creep** `{mv:'push', L:[dad neck], a:-20, e:5, r:4.6, push:.08}` | Dad TURNS his upper body to Daniel (0.3 s) and freezes mid-stroke | Dad c_joy -> c_shock on "saw"; Daniel dn_c_neutral | HARBOR | - |
| 37 F | he#1 @39.79 | 39.73-41.50 (1.77) | FULL, the boat side, Dad + ladder whole in frame | **arc** `{mv:'arc', L:[dad chest], a:25, e:8, r:6, pan:+8, roll:+6}` | Dad YANKS the tarp down over the fresh paint (arm pull 0.15 s, tarp drop 0.3 s), climbs down two rungs and stands in front of it, arms out | Dad c_worried -> c_neutral (fake calm) on "fast" | HARBOR | tarp whump |

### Line 17 - 41.52-43.60 s - At noon, the whole town came to the dock.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 38  | At @41.56 | 41.50-42.19 (0.69) | MS-FULL: the bell post (same framing as shot 2) | **arc** `{mv:'arc', L:[bell chest], a:20, e:6, r:4.6, pan:-8, roll:-6}` | the old fisherman PULLS the bell rope twice | fisherman c_stern | HARBOR | bell clang x2 |
| 39  | whole @42.25 | 42.19-43.75 (1.56) | WIDE high: the dock filling with the whole town, bunting overhead, dark sea behind | **narrative push** `{mv:'npush', L:[dock mid], a:15, e:30, r:14}` | the crowd WALKS onto the dock (4.6 u/s, one direction) and fills it | crowd c_neutral | DOCK | crowd footsteps, murmur |

### Line 18 - 43.78-45.99 s - The mayor held up a big bowl full of names.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 40 F | The @43.81 | 43.75-44.84 (1.08) | MS knees-up, the mayor on his crate, 3/4 front, eye level to his chest | **creep** `{mv:'push', L:[mayor neck], a:-15, e:4, r:4.6, push:.08}` | the mayor RAISES the bowl over his head with both arms (0.25 s, hold) | mayor c_stern | DOCK | crowd hush |
| 41  | bowl @44.90 | 44.84-46.14 (1.31) | INSERT, high (e 35): the wide silver-plastic bowl heaped with folded white paper names | **insert** `{mv:'insert', prop:'bowl', a:0, e:35}` | the bowl turns slightly in his hands (0.1 rad) | - | DOCK | paper rustle |

### Line 19 - 46.17-47.80 s - But he didn't even put his hand in.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 42 F | But @46.20 | 46.14-47.16 (1.02) | MS, the mayor 3/4 front, bowl at his chest in the left arm, right hand down | **creep** `{mv:'push', L:[mayor neck], a:20, e:5, r:4.4, push:.07}` | the mayor scans the crowd (body turn 0.4 s, 25 deg); his right hand stays down | mayor c_sus | DOCK | - |
| 43  | hand @47.22 | 47.16-47.95 (0.80) | INSERT (planted framing, reused in 32): the bowl rim and the mayor's hand beside it | **insert** `{mv:'insert', prop:'bowl+hand', a:-20, e:20}` | the hand hovers by the rim, then drops away (0.2 s); the papers are untouched | - | DOCK | - |

### Line 20 - 47.98-50.45 s - He just looked right at me. "Daniel," he said.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 44 F | He @48.01 | 47.95-48.51 (0.55) | MS, the mayor 3/4 front | **creep** `{mv:'push', L:[mayor neck], a:-10, e:4, r:4.2, push:.07}` | the mayor's head SNAPS to the lens-side (1 frame), then his body follows (0.3 s) | mayor c_stern | DOCK | - |
| 45 still F D | right @48.57 | 48.51-49.28 (0.78) | MS knees-up, Daniel 3/4 front in the crowd gap | **narrative push** `{mv:'npush', L:[dan neck], a:15, e:5, r:4.4}` | Daniel FREEZES (one 0.1 s flinch, then dead still) | Daniel dn_c_neutral -> dn_c_shock on "me" | DOCK | - |
| 46 F | Daniel @49.34 | 49.28-50.61 (1.32) | MS, the mayor 3/4 front, crowd behind him | **arc** `{mv:'arc', L:[mayor neck], a:-20, e:5, r:4.6, pan:+8, roll:+6}` | the mayor POINTS (0.15 s, held) and says the name; the crowd behind TURNS to look (crowd look, 1 frame each, +/-0.1 s) | mayor c_stern (flaps c_stern/c_angry_open on "Daniel"); crowd c_shock | DOCK | crowd gasp |

### Line 21 - 50.63-53.23 s - Mia screamed. She bit the guard who grabbed me.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 47 F | Mia @50.67 | 50.61-51.66 (1.05) | MS, Mia (coral jacket) 3/4 front at the crowd edge | **narrative push** `{mv:'npush', L:[mia neck], a:-15, e:6, r:3.6}` | Mia SCREAMS, arms straight down at her sides, rising on her toes (0.1 s) | Mia c_scream on "screamed" | DOCK | scream (Mia) |
| 48 F D | She @51.72 | 51.66-52.47 (0.81) | MS three-shot 3/4 high: the guard holding Daniel's arm, Mia at the guard | **arc** `{mv:'arc', L:[guard arm], a:25, e:12, r:4.6, pan:-8, roll:-6}` | the guard GRABS Daniel's arm (IX grab); Mia lunges and BITES the guard's forearm (head to the arm in 0.12 s) | guard c_stern -> c_squeeze_open on "bit"; Mia c_furious; Daniel dn_c_terror | DOCK | yelp (guard) |
| 49 F D | who @52.53 | 52.47-53.38 (0.91) | MS, the guard 3/4 front, Daniel in his grip | **creep** `{mv:'push', L:[guard neck], a:-20, e:6, r:4.4, push:.08}` | the guard SHAKES the bitten hand (2 shakes) but keeps the other hand locked on Daniel; Mia is pulled back by a townsman | guard c_angry; Daniel dn_c_terror | DOCK | scuffle |

### Line 22 - 53.41-54.23 s - I looked at Mom.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 50 F D | I @53.44 | 53.38-54.39 (1.01) | MS knees-up, Daniel 3/4 front, held by the arm | **creep** `{mv:'push', L:[dan neck], a:15, e:5, r:4.2, push:.08}` | Daniel TURNS his whole body toward Mom (0.4 s linear) | Daniel dn_c_terror -> dn_worried on "Mom" | DOCK | - |

### Line 23 - 54.41-55.65 s - "I'm sorry," she said.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 51 still F K | I'm @54.45 | 54.39-55.80 (1.41) | MCU Mom in the crowd, eyes down (key MCU, fov 55); Dad beside her, looking away at the boat | **creep** `{mv:'push', L:[mom face], a:-10, e:4, r:2.6, fov:55, push:.06}` | Mom says it without lifting her eyes; one held gesture: hands clasped | Mom c_sad (flaps c_sad/c_sad_open); Dad c_neutral | DOCK | bed thins |

### Line 24 - 55.83-59.05 s - Two fishermen grabbed my arms and legs and swung me over the edge.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 52 F D | Two @55.86 | 55.80-56.91 (1.11) | MS 3/4 high (e 15): fish1 + fish2 step in on both sides of Daniel | **arc** `{mv:'arc', L:[dan chest], a:-30, e:15, r:4.8, pan:+8, roll:+6}` | fish1 GRABS his arms, fish2 GRABS his legs (two IX grabs, 0.15 s apart) | fish1 + fish2 c_stern; Daniel dn_c_terror | DOCK | boots on planks |
| 53 F D | arms @56.97 | 56.91-57.81 (0.90) | FULL, side 3/4: the two men lift Daniel flat between them | **creep** `{mv:'push', L:[dan chest], a:70, e:10, r:5.4, push:.08}` | they LIFT him to waist height (0.3 s): fish1 at the shoulders, fish2 at the knees, Daniel horizontal and kicking (legs 3 Hz) | Daniel dn_scream | DOCK | grunt |
| 54 D | swung @57.87 | 57.81-59.21 (1.40) | WIDE from a moored boat, eye level: the dock edge, the black water in front | **narrative push** `{mv:'npush', L:[dan], a:-150, e:6, r:7}` | the men SWING him back and forth over the edge (0.5 s period), the crowd behind watching | Daniel dn_scream; crowd c_neutral | DOCK | whoosh x2 |

### Line 25 - 59.23-60.29 s - "One, two, three!"

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 55 F D | One @59.27 | 59.21-59.78 (0.58) | MS, the two fishermen 3/4 front, Daniel between them | **creep** `{mv:'push', L:[pair heads], a:-20, e:8, r:4.8, push:.10}` | swing one, swing two (0.37 s each) | fish1 c_stern (flaps on the count: c_stern/c_angry_open); fish2 c_stern held (his beard covers the mouth: no flaps) | DOCK | whoosh |
| 56 D | three @59.84 | 59.78-60.47 (0.68) | WIDE from the water: the dock edge, the crowd above | **creep** `{mv:'push', L:[dan], a:180, e:8, r:7, push:.09}` | they LET GO: Daniel flies off the edge (0.27 s linear flight, T arms), crowd still | Daniel dn_scream | DOCK | whoosh |

### Line 26 - 60.49-63.50 s - My glasses flew off, and I hit the freezing black water.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 57 F D | My @60.53 | 60.47-62.08 (1.62) | MS mid-air against the grey sky, the camera falling with him | **follow / truck / lead** `{mv:'follow', path:danFall, a:20, e:5, r:4.6}` | Daniel FALLS (MV.fall, arms up); on "glasses" the 3D glasses (bt_glasses) fly off his face and tumble out of frame; from here his face set has NO glasses | Daniel dn_scream -> c_scream on "flew" (glasses gone) | WATER | wind rush |
| 58 D | hit @62.14 | 62.08-63.66 (1.57) | WIDE high (e 40), same framing as shot 4 | **creep** `{mv:'push', L:[splash], a:0, e:40, r:7, push:.07}` | Daniel HITS the black water: a big white splash ring | - | WATER | splash (in frame) |

### Line 27 - 63.68-64.95 s - I came up, coughing.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 59 F D | I @63.72 | 63.66-65.10 (1.44) | MS at water level (e 4), Daniel 3/4 front, hair wet | **creep** `{mv:'push', L:[dan neck], a:-15, e:4, r:4.0, push:.08}` | Daniel BURSTS up (rise 0.3 s), coughs (torso jerks x2), arms sweep the water (treading, 1 Hz) | Daniel c_squeeze_open on "came", c_squeeze/c_squeeze_open cycling on "coughing" | WATER | splash, cough |

### Line 28 - 65.13-67.99 s - And right then, the wind ripped the tarp off Dad's new boat.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 60  | And @65.16 | 65.10-66.06 (0.96) | WIDE, low from the water: the dock, the bunting, the tarp boat moored at the end | **narrative push** `{mv:'npush', L:[boat], a:-30, e:6, r:12}` | a GUST: the bunting snaps sideways, hats lift, the tarp balloons (0.3 s) | crowd c_neutral | BOAT | wind gust |
| 61  | wind @66.12 | 66.06-67.03 (0.97) | MS-FULL: the boat side with the tarp | **arc** `{mv:'arc', L:[tarp], a:30, e:8, r:6, pan:-8, roll:-6}` | the tarp RIPS off and flies out of frame right (0.5 s, linear, tumbling) | - | BOAT | rip + flap |
| 62 still F D | Dad's @67.09 | 67.03-68.15 (1.12) | MS at water level, Daniel 3/4 front looking up | **creep** `{mv:'push', L:[dan neck], a:25, e:4, r:4.0, push:.08}` | Daniel stops treading and looks UP at the boat (head 0.3 rad) | Daniel c_neutral -> c_shock on "boat" | WATER | - |

### Line 29 - 68.17-71.77 s - On the side, in fresh white paint, it said... DANIEL.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 63  | On @68.21 | 68.15-69.10 (0.95) | WIDE: the bare hull, tarp gone, painted side away from us | **pull** `{mv:'pull', L:[hull], a:40, e:8, r:9, push:-.08}` | the torn tarp slides off the stern into the water | - | BOAT | water lap |
| 64  | fresh @69.16 | 69.10-70.04 (0.95) | INSERT: the white paint can on the dock, brush across it, a white drip | **insert** `{mv:'insert', prop:'paintcan', a:-20, e:25}` | a white drip runs down the can (0.6 s) | - | BOAT | drip |
| 65 still F D | it @70.10 | 70.04-71.18 (1.13) | MS at water level, Daniel front | **creep** `{mv:'push', L:[dan neck], a:-5, e:4, r:3.8, push:.08}` | Daniel stares, mouth open, still | Daniel c_shock | WATER | music drops out (0.7 s pause follows) |
| 66 still T | DANIEL @71.24 | 71.18-72.44 (1.27) | INSERT -> the hull letters DANIEL in big white paint, whole word inside the frame with a 10% margin | **BIG dolly** `{mv:'dolly', L:[letters], a:0, e:4, r:9, push:.5, ecu:true}  # TEXT 1` | the letters still wet (one drip runs from the L) | - | BOAT | one low boom |

### Line 30 - 72.47-73.77 s - That's the deal in this town.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 67 F | That's @72.50 | 72.44-73.92 (1.48) | MS two-shot 3/4 at the new boat's mooring (dock end, hull behind): the mayor hands Dad a big brass key | **arc** `{mv:'arc', L:[hands], a:-25, e:6, r:4.6, pan:+8, roll:+6}` | the mayor gives Dad the key; they SHAKE hands (2 pumps, 0.25 s); the crowd behind CLAPS (cheer clip, 0.5 s period) | Dad c_joy; mayor c_smug | BOAT | polite applause (crowd in frame) |

### Line 31 - 73.95-76.71 s - Give the sea your kid, and the town gives you a brand new boat.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 68 D | Give @73.98 | 73.92-75.02 (1.10) | OVERHEAD top-down: Daniel small in the black water beside the dock edge | **overhead** `{mv:'orbit', L:[dan], e:82, r:9, pan:10}` | Daniel treads water (arms 1 Hz); far below, the dark shape circles | Daniel c_worried | WATER | - |
| 69 F | and @75.08 | 75.02-75.81 (0.79) | MS, Dad 3/4 front holding the key up, Mom beside him | **creep** `{mv:'push', L:[dad neck], a:15, e:5, r:4.4, push:.08}` | Dad holds the key up to the light (0.2 s, hold) | Dad c_joy; Mom c_sad | BOAT | key jingle |
| 70  | brand @75.87 | 75.81-76.86 (1.06) | WIDE 3/4 from the dock: the DANIEL boat, new and shiny, sail furled | **narrative push** `{mv:'npush', L:[boat], a:30, e:10, r:11}` | the boat rocks gently (0.08 rad at 0.6 Hz); gulls land on the mast | - | BOAT | gulls |

### Line 32 - 76.89-78.02 s - The mayor didn't pick me.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 71  | The @76.92 | 76.86-78.18 (1.32) | INSERT, the planted framing of shot 43: the bowl on the crate, the mayor's hand beside it | **insert** `{mv:'insert', prop:'bowl+hand', a:-20, e:20}` | the mayor SETS the full bowl down on the crate (0.2 s); his hand lifts away | - | DOCK | clunk |

### Line 33 - 78.20-80.61 s - My parents did. They sold me for a boat.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 72 still F | My @78.24 | 78.18-79.33 (1.16) | MS two-shot, symmetric: Dad and Mom side by side in front of the DANIEL hull, facing the lens | **BIG dolly** `{mv:'dolly', L:[pair necks], a:0, e:5, r:6, push:.45}` | both stand still; Dad holds the key; Mom does not look up | Dad c_neutral; Mom c_sad | BOAT | - |
| 73 F | They @79.39 | 79.33-81.18 (1.85) | MS, Dad 3/4 front at the new hull | **creep** `{mv:'push', L:[dad neck], a:-30, e:5, r:4.4, push:.07}` | Dad PATS the new hull with his free hand (2 pats, hand ON the hull), not looking at the water | Dad c_joy | BOAT | pat on wood (0.6 s pause follows) |

### Line 34 - 81.21-82.54 s - That's why Mom wouldn't look at me.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 74 F | That's @81.24 | 81.18-82.70 (1.52) | MS, Mom 3/4 front beside the hull (the line-13 move mirrored) | **creep** `{mv:'push', L:[mom neck], a:20, e:6, r:4.2, push:.07}` | Mom TURNS her whole body away from the water (0.4 s, as in shot 30) and cries | Mom c_sad -> c_tears on "look" | BOAT | - |

### Line 35 - 82.72-84.42 s - That's why the mayor didn't need the bowl.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 75 still F | That's @82.76 | 82.70-83.45 (0.75) | MS, the mayor 3/4 front beside the crate | **creep** `{mv:'push', L:[mayor neck], a:-15, e:5, r:4.4, push:.08}` | the mayor glances at the bowl (head 0.3 rad) and smirks | mayor c_smug | DOCK | - |
| 76  | didn't @83.51 | 83.45-84.57 (1.12) | INSERT high: the bowl on the crate | **insert** `{mv:'insert', prop:'bowl', a:20, e:35}` | his hand PUSHES the bowl over the crate edge: it tips and the paper names spill and flutter onto the planks (FXS.chips paper) | - | DOCK | bowl clatter, paper |

### Line 36 - 84.59-86.70 s - Then something huge moved under my feet.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 77 still F D | Then @84.63 | 84.57-85.55 (0.98) | MS at water level, Daniel 3/4 front (suspense look begins) | **creep** `{mv:'push', L:[dan neck], a:20, e:4, r:4.0, push:.09}` | Daniel stops dead, looks DOWN (head 0.3 rad down) | Daniel c_worried -> c_terror on "moved" | WATER | deep rumble (the shape) |
| 78 D | moved @85.61 | 85.55-86.85 (1.30) | UNDERWATER, low (threat): Daniel's legs kicking at the top of frame, a huge dark shape below | **narrative push** `{mv:'npush', L:[shape], a:10, e:-25, r:8, low:true, fg:'threat'}` | Daniel's legs KICK (2 Hz); the shape glides under him, its two white eyes open (1 frame) | - | WATER | muffled rumble |

### Line 37 - 86.88-88.35 s - It was bigger than the whole dock.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 79 D | It @86.91 | 86.85-87.59 (0.74) | OVERHEAD high: the dock, the boat and Daniel; a shadow WIDER than the dock slides beneath | **BIG pull / crane** `{mv:'crane', L:[dan], a:0, r:6}` | the shadow slides under the whole dock (2 u/s); Daniel a small blue dot | - | WATER | rumble grows |
| 80  | whole @87.65 | 87.59-88.50 (0.91) | WIDE from the water: the dock crowd | **creep** `{mv:'push', L:[crowd], a:170, e:6, r:9, push:.08}` | the crowd STEPS BACK from the edge as one (crowd freeze -> part, 0.3 s) | crowd c_shock | DOCK | crowd gasp |

### Line 38 - 88.53-89.49 s - And it was coming up.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 81 F D S | And @88.56 | 88.50-89.86 (1.36) | MS at water level, Daniel front, bubbles rising round him | **narrative push** `{mv:'npush', L:[dan neck], a:-10, e:4, r:3.8, shake:.4}` | bubbles RISE round Daniel (FXS.motes, white); he paddles backward (arms 2 Hz) | Daniel c_terror | WATER | bubbling |

### Line 39 - 89.89-91.81 s - Then a rope splashed down right next to me.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 82  | Then @89.92 | 89.86-90.37 (0.51) | WIDE from the water: the boat rail above, the sky | **creep** `{mv:'push', L:[rail], a:-40, e:10, r:8, push:.10}` | a coiled rope FLIES out over the rail and arcs down (0.5 s) | - | BOAT | rope whip |
| 83 F D | splashed @90.43 | 90.37-91.97 (1.59) | MS at water level, Daniel 3/4 front, the rope landing beside him | **creep** `{mv:'push', L:[dan neck], a:25, e:4, r:4.0, push:.09}` | the rope SMACKS the water at his right (splash); he turns his whole body to it (0.3 s) | Daniel c_terror -> c_shock on "next" | WATER | rope slap |

### Line 40 - 91.99-95.19 s - While everyone was watching me, Mia had climbed onto Dad's new boat.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 84  | While @92.03 | 91.97-93.23 (1.27) | WIDE low from the water: the crowd on the dock staring down | **pull** `{mv:'pull', L:[crowd faces], a:160, e:4, r:9, push:-.08}` | the whole crowd stands frozen, leaning to look down at the water (crowd look) | crowd c_shock | DOCK | - |
| 85 F | Mia @93.29 | 93.23-94.03 (0.80) | FULL, the DANIEL boat's rail from the dock side | **creep** `{mv:'push', L:[mia chest], a:-35, e:8, r:5.2, push:.08}` | Mia CLIMBS over the rail onto the deck (knee up, swing over, 0.5 s) | Mia c_brave | BOAT | boots on wood |
| 86 F | onto @94.09 | 94.03-95.35 (1.31) | FULL, running along the deck | **follow / truck / lead** `{mv:'follow', path:miaDeck, a:-30, e:8, r:5.6}` | Mia RUNS along the deck (9 x 0.7 u/s, run cycle 0.44 s) to the rope coil | Mia c_brave | BOAT | running steps |

### Line 41 - 95.37-96.51 s - She threw me the rope.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 87 F | She @95.41 | 95.35-96.03 (0.68) | MS, Mia at the rail 3/4 front | **creep** `{mv:'push', L:[mia neck], a:20, e:6, r:4.0, push:.10}` | Mia THROWS the rope overarm (wind-free snap 0.12 s, hold the follow-through) | Mia c_brave | BOAT | rope whip |
| 88 F D | rope @96.09 | 96.03-96.66 (0.63) | MS at water level, Daniel 3/4 front | **creep** `{mv:'push', L:[dan neck], a:-20, e:4, r:4.0, push:.10}` | Daniel GRABS the rope with both hands (reach 0.15 s, the rope welded in both fists) | Daniel c_brave | WATER | grab |

### Line 42 - 96.69-98.42 s - "Climb, Daniel!" she screamed.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 89 F | Climb @96.72 | 96.66-98.58 (1.92) | MS, Mia over the rail, camera on the hull at her chest height | **narrative push** `{mv:'npush', L:[mia neck], a:-10, e:3, r:4.0}` | Mia shouts down, one held gesture: both hands hauling the rope | Mia c_furious (flaps c_furious/c_angry_open on the quote) | BOAT | shout (Mia) |

### Line 43 - 98.60-100.24 s - I climbed as fast as I could.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 90 F D | I @98.64 | 98.58-99.22 (0.65) | MS side 3/4, Daniel on the hull | **follow / truck / lead** `{mv:'follow', path:danClimb, a:60, e:6, r:4.6}` | Daniel CLIMBS hand over hand (arm cycle 0.3 s, feet on the hull) | Daniel c_brave | BOAT | rope creak |
| 91 D | fast @99.28 | 99.22-100.40 (1.17) | WIDE side: the hull, Daniel halfway up, Mia hauling, the water below darkening | **narrative push** `{mv:'npush', L:[dan], a:80, e:5, r:9}` | Daniel climbs; Mia leans back hauling; the black water bulges under him | Daniel c_terror; Mia c_brave | BOAT | water churn |

### Line 44 - 100.42-102.31 s - A giant mouth came up out of the water.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 92  | A @100.46 | 100.40-101.18 (0.78) | WIDE low over the surface below the hull (threat) | **creep** `{mv:'push', L:[water below], a:20, e:-8, r:6, push:.10, low:true}` | the water BULGES and turns black, foam strips spread | - | WATER | deep swell |
| 93 D | came @101.24 | 101.18-102.47 (1.29) | SCALE, low: giant jaws rising out of the water, Daniel small on the hull at the top of frame | **BIG scale (creature)** `{mv:'scale', kid:'dan', top:[jaws top], r:9, az:20, push:-.35, low:true}` | the jaws RISE out of the water (slow linear lift 1.0 s): dark smooth shape, cream teeth, no gore | Daniel c_terror (small) | WATER | roar swell (no stinger) |

### Line 45 - 102.49-104.74 s - It snapped shut right where my feet had just been.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 94 S D | It @102.53 | 102.47-103.23 (0.76) | MS: Daniel's dangling feet at the top, the jaws closing below | **creep** `{mv:'push', L:[feet], a:30, e:2, r:5, push:.10, shake:.6, fg:'threat'}` | the jaws SNAP shut (0.35 s) on empty water just under his feet; Daniel yanks his knees up (0.1 s) | - | WATER | SNAP (jaws in frame) |
| 95 F D | right @103.29 | 103.23-104.89 (1.67) | FULL, high 3/4 over the deck | **arc** `{mv:'arc', L:[deck], a:-30, e:20, r:5.4, pan:-8, roll:-6}` | Daniel TUMBLES over the rail onto the deck (MV.fall land back); Mia pulls him by the hoodie | Daniel c_terror -> c_shock on "been"; Mia c_brave | BOAT | thud on deck |

### Line 46 - 104.92-108.67 s - Mia grabbed Dad's fishing knife and cut the rope that tied the boat to the dock.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 96 F | Mia @104.95 | 104.89-106.14 (1.25) | FULL, Mia running to the tackle box at the mast | **follow / truck / lead** `{mv:'follow', path:miaBox, a:30, e:8, r:5.2}` | Mia RUNS 3 steps (run cycle) and snatches Dad's fishing knife from the tackle box | Mia c_brave | BOAT | box lid bang |
| 97  | knife @106.20 | 106.14-106.65 (0.51) | INSERT: the knife (bt_fishing_knife) in Mia's fist, held up | **insert** `{mv:'insert', prop:'knife', a:-15, e:6}` | the fist raises the knife into frame (0.15 s, hold) | - | BOAT | metal tick |
| 98 F | cut @106.71 | 106.65-107.72 (1.07) | MS high 3/4: Mia at the bow cleat, the dock rope taut to the dock | **creep** `{mv:'push', L:[mia chest], a:35, e:18, r:4.4, push:.08}` | Mia SAWS the rope (arm 4 Hz) | Mia c_furious | BOAT | rope sawing |
| 99  | boat @107.78 | 107.72-108.83 (1.10) | WIDE: the bow, the snapping rope, the dock | **narrative push** `{mv:'npush', L:[bow], a:-40, e:10, r:9}` | the rope SNAPS (end whips 0.2 s); a gap of black water opens between boat and dock | - | BOAT | snap |

### Line 47 - 108.85-111.15 s - The wind filled the sail, and we started moving.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 100 F D | The @108.89 | 108.83-110.12 (1.29) | MS low 3/4 on the deck, the sail above | **arc** `{mv:'arc', L:[dan chest], a:25, e:6, r:4.8, pan:+8, roll:+6}` | the sail DROPS and FILLS (Cloth sail scales out in 0.3 s); Daniel hauls the sheet line | Daniel c_brave; Mia c_brave | BOAT | sail whump |
| 101 D | and @110.18 | 110.12-111.30 (1.18) | WIDE: the boat pulling away from the dock, the crowd behind | **follow / truck / lead** `{mv:'truck', path:boatAway, a:-90, r:12}` | the boat moves off (3 u/s); the crowd on the dock surges to the edge (crowd walk) | crowd c_shock | SEA | water rush |

### Line 48 - 111.33-112.88 s - "Stop them!" the mayor yelled.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 102 F | Stop @111.36 | 111.30-113.03 (1.73) | MS, the mayor 3/4 front on the dock | **narrative push** `{mv:'npush', L:[mayor neck], a:-15, e:5, r:4.2}` | the mayor POINTS and YELLS (pointShout 0.15 s, held); the guard runs past behind him | mayor c_furious (flaps c_furious/c_angry_open) | DOCK | yell |

### Line 49 - 113.06-114.87 s - Dad ran down the dock, yelling.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 103 F | Dad @113.09 | 113.03-114.42 (1.39) | FULL, Dad running down the dock toward the lens | **follow / truck / lead** `{mv:'follow', path:dadRun, a:180, e:8, r:6.5, lead:true}` | Dad RUNS (9 u/s, run cycle 0.44 s, arms pumping) down the dock | Dad c_furious | DOCK | boots pounding |
| 104 F | yelling @114.48 | 114.42-115.02 (0.60) | MS, Dad at the dock end, 3/4 front | **creep** `{mv:'push', L:[dad neck], a:15, e:5, r:4.2, push:.10}` | Dad stops at the edge (legs together), arms out, yelling (mouth flaps, no words) | Dad c_furious (flaps) | DOCK | yell (Dad) |

### Line 50 - 115.05-116.41 s - But he wasn't yelling my name.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 105 still F D | But @115.08 | 115.02-116.57 (1.54) | MS two-shot at the stern, Daniel and Mia 3/4 front looking back | **pull** `{mv:'pull', L:[pair necks], a:-15, e:6, r:4.6, push:-.08}` | Daniel and Mia stand at the stern rail looking back (still) | Daniel c_neutral -> c_sad on "name"; Mia c_worried | SEA | - |

### Line 51 - 116.59-117.92 s - He was yelling for his boat.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 106 F | He @116.63 | 116.57-117.44 (0.88) | MS, Dad 3/4 front, arms out past them | **narrative push** `{mv:'npush', L:[dad neck], a:20, e:5, r:4.2}` | Dad REACHES both arms toward the hull (0.2 s, hold), yelling | Dad c_furious (flaps) | DOCK | yell (Dad) |
| 107 T | boat @117.50 | 117.44-118.08 (0.63) | INSERT: the DANIEL letters on the departing hull, whole word in frame, Dad small on the dock behind | **insert** `{mv:'insert', prop:'letters', a:-25, e:6}  # TEXT 2 (same word)` | the hull slides past (2 u/s) | - | SEA | water rush |

### Line 52 - 118.10-119.65 s - Mom just stood there and cried.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 108 F | Mom @118.14 | 118.08-119.81 (1.73) | MS, Mom standing at the dock end, crowd around her | **pull** `{mv:'pull', L:[mom neck], a:-10, e:5, r:4.4, push:-.10}` | Mom stands still and cries (the only motion: crowd heads turning to follow the boat) | Mom c_cry | DOCK | bed swells |

### Line 53 - 119.83-122.54 s - We sailed out past the rocks, and we never went back.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 109 D | We @119.87 | 119.81-121.41 (1.60) | WIDE, sunset (dusk look): the boat sailing past the black rocks with the old boat's two halves still on them | **follow / truck / lead** `{mv:'truck', path:boatSea, a:-90, r:14}` | the DANIEL boat sails past the rocks (3 u/s), sail full | - | SEA | waves, wind |
| 110 D | and @121.47 | 121.41-122.91 (1.50) | WIDE, behind the boat: the town on its cliff shrinking | **BIG pull / crane** `{mv:'pull', L:[boat], a:160, e:12, r:10, push:-.45}` | the little boat sails on; the town gets small | - | SEA | bed thins |

### Line 54 - 122.94-124.34 s - I promised I'd save Mia.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 111 F D | I @122.97 | 122.91-124.49 (1.58) | MS high 3/4, Daniel and Mia sitting on the deck against the mast | **arc** `{mv:'arc', L:[pair necks], a:30, e:15, r:4.4, pan:-8, roll:-6}` | Mia LEANS her head on Daniel's shoulder (0.25 s, head ON the shoulder box) | Daniel c_neutral; Mia c_neutral | SEA | - |

### Line 55 - 124.52-125.86 s - But she saved me first.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 112 F D | But @124.55 | 124.49-126.01 (1.52) | MS two-shot 3/4 front | **creep** `{mv:'push', L:[pair necks], a:-20, e:8, r:4.2, push:.08}` | Mia sits up and grins, holding up the cut rope end; Daniel LAUGHS (shoulders 2 bounces) | Mia c_grin on "saved"; Daniel c_happy on "first" | SEA | laugh |

### Line 56 - 126.04-127.29 s - Now it's just me and Mia.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 113 D | Now @126.07 | 126.01-127.44 (1.43) | WIDE high, slow: two kids alone on the open sea, Daniel at the tiller | **BIG pull / crane** `{mv:'crane', L:[boat], a:20, r:6}` | Daniel steers (tiller 0.1 rad sway), Mia at the bow | - | SEA | open-sea wind |

### Line 57 - 127.47-128.48 s - And Mia is eight.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 114 still F K | And @127.50 | 127.44-128.96 (1.51) | MCU Mia, eight, looking up at Daniel (key MCU, fov 55) | **creep** `{mv:'push', L:[mia face], a:-15, e:6, r:2.4, fov:55, push:.06}` | Mia looks up (head 0.2 rad up), still | Mia c_neutral -> happy on "eight" | SEA | - |

### Line 58 - 128.98-131.36 s - In seven years, Dad would've wanted a bigger boat.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 115 F | In @129.02 | 128.96-129.97 (1.01) | MS, Dad alone at the empty slip where he built the boat, dusk, 3/4 front | **pull** `{mv:'pull', L:[dad neck], a:20, e:5, r:4.4, push:-.10}` | Dad stares at the empty water, the cut rope at his feet; he lets the key drop (0.3 s fall) | Dad c_stern | HARBOR | key clink |
| 116  | Dad @130.03 | 129.97-131.52 (1.54) | INSERT, night: Mia's empty bed at home, her pillow, moonlight | **insert** `{mv:'insert', prop:'bed', a:15, e:30}` | the curtain moves in the draft (one sway) | - | HOME-bed | wind |

### Line 59 - 131.54-132.58 s - So we took this one.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 117 F D | So @131.58 | 131.52-133.56 (2.04) | WIDE behind the boat, low sun: the DANIEL boat heading into the horizon | **follow / truck / lead** `{mv:'follow', path:boatSea, a:200, e:10, r:9, lead:true}  # ends on the 4-frame whip into shot 1 (loop seam)` | Daniel and Mia at the stern look back at the lens and grin, then turn forward (0.4 s) | Daniel c_grin; Mia c_grin | SEA | whoosh on the whip |

## Lint (vs REFERENCE_V2 / CAMERA_DIAG §4 targets)
```
117 shots, total 133.56
PASS min shot 0.51 s >= 0.30 (no 1-frame glitch shots)
PASS longest shot 2.04 s <= 3.3
PASS median shot 1.10 s in 1.05-1.25 (refs 1.07-1.30)
PASS p10 / p90 0.69 / 1.59 (refs 0.70-0.80 / 1.58-1.93)
PASS shots < 0.8 s: 21% (refs 8-21%)
PASS shots >= 2.0 s: 1% (<= 6%)
PASS hook median (first 12 s) 0.85 s <= 0.95
PASS cuts per 10 s window: 6-11 (6-11), mean 8.7 (target 8-9)
PASS creep (push .05-.10 incl. inserts and OTS) 46% (45-55%)
PASS narrative push 17% (15-20%)
PASS big moves (dolly / crane / big pull / scale) 7 (6-8)
PASS big pulls 4 (2-3, plus the creature scale)
PASS arcs 14% (<= 20%)
PASS arc signs alternate (+ - + -)
PASS follow / truck / lead 9% (10-15%)
PASS overheads (orbit) 2% (<= 8%; plus crane overheads)
PASS static 0% (<= 5%)
PASS pulls (pull + crane / big pull) 9% (8-25%)
PASS key-MCU lens 55: 3 shots (<= 1 in 8 = 14)
PASS shake shots 3 (1-3, peril only)
PASS eased fly <= 1
PASS no roll outside an arc
PASS shots with visible in-frame motion 89% (>= 50%; refs 48-72%)
PASS inserts 7% (~10%)
PASS text inserts 2 (<= 4)
INFO Daniel in frame in 40% of shots
PASS every face change / flap is on a 3/4-front MS-or-closer shot (bad: [])
PASS every quoted line has a speaker shot with flaps (missing: [])
PASS all 59 lines covered
PASS every line opens on a new shot (58/58)
PASS location DOCK: 32.2 s = 24% (<= 25%)
PASS location BOAT: 26.9 s = 20% (<= 25%)
PASS location HOME: 20.0 s = 15% (<= 25%)
PASS location WATER: 19.1 s = 14% (<= 25%)
PASS location HARBOR: 16.6 s = 12% (<= 25%)
PASS location SEA: 14.5 s = 11% (<= 25%)
PASS location TOWN: 4.2 s = 3% (<= 25%)
PASS 7 locations (4-6 + the town aerial)
errors 0 warnings 0
```

Camera class mix: creep 46 (39%), narrative push 20 (17%), arc 16 (14%), follow / truck / lead 11 (9%), insert 8 (7%), pull 7 (6%), BIG dolly 3 (3%), BIG pull / crane 3 (3%), overhead 2 (2%), BIG scale (creature) 1 (1%).

What the lint above cannot check (the act builders must): `node src/lint_cam.js` on every act (head size 8-11 %, head y, occluders, through-geometry, the void at 70°, characters within 1.2 u of the lens) and `node src/lint_anim.js` (cadence, head-torso yaw, overshoot, sliding, weld distance, interpenetration), then 15 fps strips at 540x960 of the action moments (the throw 52-56, the fall 57, the climb 90-91, the snap 94, the tumble 95, Mia's run 86, Dad's run 103) next to `docs/fix_b`/`anim_diag/ref`.

Notes for the builders
- **Water shots:** the lens sits 0.4-0.6 u above the water plane; Daniel is posed with his root 1.0 u under the surface (only chest and head out). The lint's through-geometry check will flag the plane if the camera dips: keep `e` ≥ 3.
- **The throw (shots 52-56):** fish1 at Daniel's shoulders, fish2 at his knees, Daniel lying (horizontal pose) with both men's hands welded to his arm / leg boxes; the swing is a 0.5 s pendulum of the whole group root (no IK). Release = `IX push` style 0.27 s linear flight, then `MV.fall`.
- **Glasses:** shot 57 swaps Daniel's face from `dn_scream` to `c_scream` on "flew" and spawns `bt_glasses` at his head, flying off on a 0.6 s arc. Every Daniel face after that is the plain set.
- **Crowd:** `BT_CROWDS.dock` (60, seed 5). One group state at a time: walk (shot 39), stand, look (shots 46, 84), part (shot 8), cheer as polite applause (shot 67), freeze -> part (shot 80), walk to the edge (shot 101). Faces all `c_shock` from shot 77 on.
- **Mia's outfits:** `mia_pj` (dotted coral pyjamas) for shots 21-26 only; `mia` (coral jacket) everywhere else. Both use the auburn bob (eyes clear).
