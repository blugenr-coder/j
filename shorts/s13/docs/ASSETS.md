# #13 "Don't Blink": ASSETS (design part)

The story and its words do not change (`stories/r9/blink`, `lines.json`, 43 lines, the user's own voice, 139.56 s). This file
lists every set, character and prop, which #12 / lake asset provides it, and what is new. Who does what on each line (poses,
faces, camera) is in `docs/STAGING.md`. #12's own asset notes moved to `docs/ASSETS_12_ref.md` (unchanged copy).

**Proof first.** Everything risky was prototyped and rendered before this file was written:
`web/test/design13.js` (`TEST=design13`, views 0-11; it builds the PROTOTYPE dig site, tower, guard kit, held props and the
face set inside the test, so `sets.js` / `cast12.js` are untouched). Run:

    TEST=design13 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9,10,11 FRAC=0.5 node src/render.js stills 540 960

Last run: **page errors 0** (warnings: SwiftShader "GPU stall"), mean luma per view
`0:124 1:81 2:80 3:72 4:80 5:71 6:85 7:70 8:76 9:83 10:71 11:71` (all >= 65). All images were looked at.

| sheet | what it proves |
|---|---|
| `docs/design13/a_faces.jpg` | (a) the sleeper stare (`r_wide`) and the BLINK (`r_blink`) on Daniel (glasses), Mia and a crowd avatar at a medium close-up; Daniel's watering eye; Mia crying with her eyes shut; the Mia finalists; the 16 new face textures |
| `docs/design13/b_dig_scale.jpg` | (b) the hole + the tower + 50 diggers (high wide, from the rim, the tower with Daniel for scale, the bell, diggers with the shovel through both hands) |
| `docs/design13/c_guard.jpg` | (c) a guard: steel kettle helmet, red earmuffs, navy uniform with red stripes / brass buttons / belt, a lantern hanging from the hand, a burlap sack of gold; the line-17 lens (lantern at Daniel's face); the sleepwalkers' line with a guard |
| `docs/design13/contact_design13.jpg` | all 12 views with luma |
| `docs/design13/faces13.png` | the face textures alone (skin background) |

## 0. The rule for this film (the user loved #12)

- **#12's grammar, models and night.** Characters are the lake / crowd R6 avatars with the round-eye faces, animation is only
  the real R6 clips in `anims/r6.json` (+ the engine's procedural layers and `SET.aim` / `SET.reach`), the night is #12's
  moonlit blue with warm lanterns and windows. Camera = #12's `docs/shotlist_12_ref.md`.
- **Reuse first.** The #12 kit (`web/story/m12/*`, `kit12.js`) and the lake kit cover the woods, the town, the lanterns, the
  planks, ropes and props. New models are only what the story needs: the hole (a heightfield), the bell tower + bell, the
  tunnel, wooden shovels, sacks, gold, the guard kit, wax, and 16 face textures.
- **FACES ARE THE STORY.** Every beat of the plot is a face change: a stare, a blink, a tear. The face set below is drawn in
  the lake's round-eye geometry so the eyes never jump style at a cut, and every face has Daniel's glasses version.

## 1. World layout (Y up; one unit = one scene unit; Daniel 2.14 tall)

```
          N (-Z)
   THE WOODS / CLEARING  HC = (0, 0, -150)
      [heaps]  ___HOLE (R ~13, 3 terraces, floor -6)___  TOWER TW = (17.5, 0, -150) (east rim)
               \__________ramp (south)_______/            TUNNEL: under TW, mouth in the woods at (34, -?, -150)
                          |
                    the PATH (winding, 0..-135) ~ x -4..+4, lantern posts every ~12 along it, mist on the ground
                          |
   THE TOWN  street along Z from z +40 (south end) to z -40 (north end, into the woods)
      houses both sides at x = +-12, HOME at (12, 0, 8) (east side, front door facing the street, west)
          S (+Z)

   INTERIORS (indoor sets, far away so nothing outside leaks in):  BEDROOM at (300, 0, 0), KITCHEN at (330, 0, 0)
```

| place | anchor (proposed `SET.MAP` name) | notes |
|---|---|---|
| town street centre | `MAP.Street` (0, 0, 0) | cobble street 8 wide along Z (lake `st_cobble_path` / #12 `t12_kerb`), z +40 .. -40 |
| home (outside) | `MAP.HomeDoor` (8.5, 0, 8) | the family's house at (12, 0, 8) facing west (ry -PI/2); one lit upstairs window = the bedroom |
| bedroom | `MAP.Bedroom` (300, 0, 0) | interior, two beds side by side (Mia's by the window, Daniel's by the door), 9 x 7 room |
| kitchen | `MAP.Kitchen` (330, 0, 0) | interior by DAY, the table in a sunlit window: the staring contests (lines 9-10, 26-27, 41-42) |
| woods edge | `MAP.WoodsEdge` (0, 0, -45) | the street ends, the path enters the trees |
| the path | `MAP.Path(u)` u 0..1 | a gentle S from (0, 0, -45) to the ramp top (0, 0, -136.5): `x = 3.5 sin(u * 2.4 PI)`, `z = -45 - 91.5 u`; the sleepwalkers' line walks it |
| the face lens spot | `MAP.FacesSpot` (-2, 0, -118) | the prototype's FP: flat path, trees behind; every face close-up of the walk can be shot here |
| clearing / hole centre | `MAP.Hole` HC (0, 0, -150) | see 3.1; the floor at y -6, terraces at -2 / -4, ramp on the south |
| bell tower | `MAP.Tower` TW (17.5, 0, -150) | on the east rim (rim x ~13.5-14.3 on that side), footings at TW +-3 |
| tunnel | `MAP.Tunnel` (17.5, -3, -150) chamber, mouth (34, 0, -150) | under the tower, see 3.3 |
| guards' cart + sack pile | `MAP.Cart` (2.5, ~1, -168.5) | north rim (on the heap side), lanterns |
| last morning | town street by DAY (`bdawn`) + the kitchen | |

Rules: nothing on the ramp (south, |angle| < 0.3 rad from +Z round HC) except walkers; nothing within 4 of the tower footings
except the tunnel mouth markers; trees only at r >= 26 from HC (the prototype: 26 #12-kit trunks at r 30-70, 40 lake pines /
oaks at r 26-76, the path wedge kept open). Coordinates are free to move (no set built yet), but announce changes here.

**Sizes** (measured in `design13.js`, logged as `design13 heights`): Daniel 2.14, **Mia 2.44** (1.14 x Daniel: the teen sister),
crowd grown-ups 2.2-2.8 (`s0` 2.29), **guards 2.73**, kids (crowd avatars scaled to 0.8-0.95 of Daniel) 1.75-2.05. The
tower: posts 18.4, platform 11.5, bell 3.2 tall (x1.35 lathe), 8.6 x Daniel. The hole: ~26 across, 6 deep (~3 Daniels).

## 2. Characters

| who | asset | how | notes |
|---|---|---|---|
| **Daniel** (narrator, ~11) | `av2_daniel` (as #12) | `makeChar('dan', { av: 'av2_daniel', glasses: true })` | blue hoodie; glasses on EVERY face (`dg_` faces); wax blobs in both ears from line 6 on (he has worn them every night) |
| **Mia** (big sister, ~15) | **`av_crowd_22`** (long blonde hair, teal cable-knit sweater, the adult 'mom' body) **with Daniel's skin tone** | `E.AVMETA.av_crowd_22 = { ...meta, skin: E.AVMETA.av2_daniel.skin }` before makeChar; scale to **1.14 x Daniel (2.44)** | chosen from 10 teen girls (view 0, `a_faces.jpg`): `av_tess` and `av_crowd_13` carry glasses accessories (they would steal Daniel's identity), `av_crowd_44`'s white chef jacket reads as a cook, `av2_sophie` (#12's Mia) is a little girl. crowd_22 reads older, no glasses, distinct teal; with Daniel's skin they read as siblings. Drop `miaHair()` (it is av2_sophie-only). Wax in both ears every night. Her long back hair must be checked against her arms in the dig / run / kick poses (the cast part) |
| **townspeople** (~40-60 sleepwalkers / diggers, grown-ups) | `av_crowd_*` (46 exist; the prototype uses 27) | ids `s0..s59`, **not** `v*`/`x*` (cast12's idle stances would break the stare) | **exclude `av_crowd_03`** (an astronaut suit with a NASA flag: seen in views 1-2) and the guard avatars below. Faces: `r_wide` all night, `r_awake` on line 37-38 |
| **kids** (~50) | `av_crowd_*` with a kid look, scaled 0.82-0.95 x Daniel (kids are smaller than the grown-ups), plus `av_ben`, `av_dex`, `av_remy`, `av_red`, `av_ivy`, `av_zoe`, `av_skye`, `av_tess` | ids `k0..k49` | every kid has wax in both ears (they all lost a staring contest to Mia). Faces `r_wide` -> `r_blink` -> `r_awake` (the chain, line 32) |
| **guards** (~8: 4 walking the line, 4 at the hole / cart) | grown-up bodies: `av_crowd_19` (dad body), `av_crowd_10`, `av_crowd_25`, `av_crowd_45` (+ `av_crowd_04`, `av_crowd_15`, `av_crowd_20`, `av_crowd_42` if more are needed) | ids `g0..g7`; `dressGuard(id)` in design13.js | **uniform**: torso + arms navy `0x27345e`, legs `0x23211f`, two red front stripes, 3 brass buttons, a belt with a brass buckle (all parented to the Torso joint, sized from the torso mesh box); **steel kettle helmet** (dome + brim + ridge, from the head mesh box, head accessories hidden); **earmuffs** (red pads + steel caps on the head sides + a band over the brim: the bell does not affect them). Faces: `normal`/`c_sus`-style alert faces, never `r_wide` |

The 16 new faces (`src/faces_r13.py` -> `faces/r_*.png` + `faces/dg_r_*.png`, same eye geometry as `faces_r12.py`):

| face | look | who / where |
|---|---|---|
| `r_wide` | eyes x1.06 / x1.24 rounder, pin pupils (r 5) dead centre, no brows, a slack little open mouth (Daniel's glasses version keeps the standard lens size) | EVERY sleeper; Daniel / Mia / kids while they fake it |
| `r_blink` | eyes CLOSED: thick downward lid arcs + 3 lashes each, no brows, the same slack mouth (so only the eyes change) | the blink frame (0.12-0.2 s), every blink in the film |
| `r_blink_smile` | closed + a tiny knowing smile | Mia's single blink at Daniel (22), her double blink (31) |
| `r_wide_water` | strained inner-up brows, his RIGHT eye half shut under a skin lid with a red rim and a tear, the other eye wide, a wobbly mouth | Daniel, dirt in the eye (15-16) |
| `r_wide_tear` | the stare with a red-rimmed eye and a tear, no squeeze | Daniel holding it under the lantern (17-18) |
| `r_stare` | round eyes, steady pupils, level brows pressed in, a tight mouth | the staring contests (9-10, 41) |
| `r_awake` | normal eyes with a highlight, brows up, a small open mouth | kids after blinking back (32-33), the grown-ups waking (37-38) |
| `r_cry_closed` | eyes squeezed shut (^ ^), tears, a wobbly open smile | Mia, the last line (42) |

How they load: the cast part adds them like `cast12.js` FACE_NEW (`E.FACES['f_r_wide']`, `E.FACES['f_dg_r_wide']`) and a
SHORT map (`wide`, `blink`, `blink_smile`, `water`, `wide_tear`, `stare`, `awake`, `cry_closed`) so `glasses: true` picks the dg_
version. `design13.js` registers them directly (`F(id, 'r_wide')`). **The engine's auto blink (`ACTING.blink`) only fires on the
face 'normal'**: sleepers wear `r_wide`, so nobody blinks by accident; every blink in this film is authored.

## 3. Sets and props, per place

### 3.1 The dig site (NEW, prototype in design13.js)
- **Ground + hole**: one vertex-coloured heightfield `depth(x, z)` (non-uniform grid 0.35 near the hole -> 6 far, ~42k verts),
  so there is no seam, no hole in the set and no z-fighting. Rim `R(th) = 13 + 1.1 sin(3th + 1) + 0.6 sin(5th + 2.4)`;
  terraces at q = r/R: 0.88-1 wall to -2, 0.74-0.88 terrace -2, 0.65-0.74 wall to -4, 0.5-0.64 terrace -4, 0.43-0.5 wall to -6,
  floor -6; a straight ramp south (|th| < 0.32); 7 spoil heaps round the rim (not east = tower, not south = ramp); dirt
  colours (3 browns, darker with depth) blending into the forest floor (2 olive greens). Feet: `p.y = SET.depth13(x, z)`.
- **Gold glints**: 260 instanced gold nuggets (`goldM` 0xffc83c, metal, emissive 0x7a5200 x0.6) on the terraces, the floor and
  the heaps. They read at the wide and as sparkles near the camera; halve the count near close-ups (they are big at 0.09 r).
- **Wooden shovels** (NEW, code): a 1.6 shaft (r 0.05), a wooden spade blade 0.4 x 0.5 with a rounded tip, a collar, a D-grip,
  dirt on the blade; 2.2 long. ALWAYS placed through the two hand ends after the pose (`holdShovel`), so they are in the hands in
  every frame. The blade dips <= 0.15 into the dirt at the bottom of the stroke (it is digging).
- **Sacks** (NEW, code): a jittered burlap lathe (~1.0 tall), a rope tie at the neck, 6 gold nuggets in the open neck;
  held by the neck (hangs from a hand end) or stacked at the cart (9). `gt_garbage_bag` was rejected (it reads as a bin bag).
- **The cart** `t12_cart` (#12) + the sack pile; lantern posts (`SET.lantern` = #12's glowing `bt_lantern_post`) round the rim.
- **Mist** on the ground (NEW, not in the prototype): soft camera-facing sprites at y 0.2-0.8 between the trees and over the
  path (the fog part's `m12/fog.js` sprite approach; NOT the s12 fog slab). Keep it out of the hole (it would hide the diggers).

### 3.2 The bell tower + bell (NEW, prototype in design13.js)
- 4 splayed log posts (0.55 thick, foot spread +-3, top +-2.1, 18.4 high) on stone footings, two tiers of X braces + rings,
  a plank platform at 11.5 with a rail, a yoke beam at 16.7, a 4-sided shingle roof; two hand lanterns hung under the platform
  + a warm point light (the bell reads at night: `b_dig_scale.jpg` 10 / 11). **The sets part must cut a rope hole in the
  platform** (the pull rope passes through it today).
- **The bell**: a bronze lathe (metal 0.85) in **two half-lathes** (`SET.bellHalves13`) + an inner dark lathe, a crown and a
  clapper, on `SET.bell13` (pivot at the yoke). Ringing = `bell.rotation.x = 0.42 sin(2 PI t / 1.7)` (pure function of t;
  the clapper can lag by a phase). Sound waves optional (expanding thin rings at the bell, alpha by t).
- **Collapse rig** (`SET.towerDrop(k)`, NOT built; follow `m12/destruct.js`'s baked approach: a pure function of k):
  k 0-0.15 the last tunnel post is kicked out (it slides west and falls), the ground plate under the east footings sags
  (a separate "lid" mesh over the tunnel, part of the heightfield cut out there); 0.15-0.55 the tower tilts west about the
  west footings (rotation about +Z axis through TW + (-3, 0, 0)) and slides into the hole; 0.55-0.75 it drops, the bell
  tears off the yoke and falls to the floor (-6); **at the bell's impact (k ~0.75) the two halves split** (rotate +-0.5 rad
  about the lip, slide apart 0.6) and STOP swinging; 0.75-1 the posts settle, dust (sprites) and planks scatter (seeded).
  The tower must stay out of the camera; the ONE shake of the film is on the impact (line 36 "hole." / 37 "cracked").

### 3.3 Mia's tunnel (NEW)
- A box corridor (inside faces, dirt texture as the hole's) 2.4 high x 2 wide, from a mouth hidden by bushes / a plank lid in
  the woods at (34, 0, -150) sloping down to a chamber under the tower (14-21, -3.4..-0.6, -153..-147), the ceiling held by
  **wooden posts + cross beams** (the #12 plank kit: `SET.kit.deck` planks / beams, log posts as the tower's) every 2.
  The LAST post (under the east footings) is the one they kick (line 36). Lit by the kids' lanterns (warm) only: mean luma >= 65
  needs 2-3 point lights inside. Interior shots: the camera inside the corridor box (check: never inside a post).

### 3.4 The woods (REUSE)
- #12 trunk kit `SET.kit.tree(x, z, r, { top, lod })` at r 1.4-2.6, top 44-56 (roots, bark, crowns as #12) + lake
  `nt_pine_tall`, `nt_oak`, `nt_oak2`, `nt_birch`, `nt_bush_round`, `nt_mushrooms`, `nt_log` along the path; #12's
  `t12_trunk_lantern` nailed on trunks along the path; lantern posts every ~12. Moon + `bwoods` look (see 4).

### 3.5 The town at night (REUSE)
- Houses: lake `house_a`-`house_d` + #12 `t12_cabin_a/b/c`, `t12_home` (the family's house), with lit windows (the engine's
  `windowMats` night glow); street: `st_cobble_path` / `t12_kerb`, `st_lamp_classic` + `bt_lantern_post` lamps,
  `fs_lantern_string` across the street, `t12_well`, `t12_washline`, `st_picket_fence`, `st_flowerbed`, `st_bench_park`,
  `bt2_barrels`, `st_crates`. A church-like bell is NOT in town (the bell is in the woods; `fs_bell_post` is not used).
- The town wide (line 0, 29): the street from above with the woods and the bell tower silhouette beyond (tower top 18.4
  visible over the trees at ~150 away: the trees there must be shorter than the tower line of sight or the shot cranes up).

### 3.6 Home interiors (REUSE + small new)
- **Bedroom** (night, warm `bhome`): `E.room` walls (as the lake rooms), 2 x `bed` + `gd_duvet` + `gd_pillow`, `nightstand` +
  `gd_nightlight` (the warm practical), `in_rug`, `in_window_frame` (moonlit window, the town lights outside),
  `in_toy_box`, `in_wardrobe`, a `gd_plush_*` on Daniel's bed. Candidate whole-room assets to check first: `bt_bedroom`,
  `gt_home_int`.
- **Kitchen** (day, `bday` warm sun through the window): `bt2_kitchen_table` (or `cw_kitchen_room` set) + 2 x `cw_kitchen_chair`,
  `bt2_kitchen_counter`, `cw_fridge`, `bt2_pancakes` on the table (the last morning).
- **Wax** (NEW): a small yellow-white blob (`waxM` 0xf2e6a8, slightly emissive) on each side face of the head at the eye
  line, parented to the head joint (`addWax`): visible in every medium of Daniel / Mia / kids at night (a_faces 1-4). In the
  bedroom (line 6, 25) Mia presses it in: a second, bigger blob in her fingers is a hand close-up -> NOT shown (no hand
  close-ups): play it on the ear squish (her hands on his ears, the wax appears when she lets go).

### 3.7 Held props
| prop | asset | hold rule |
|---|---|---|
| hand lantern | lake `bt_lantern` (scaled to 0.62 tall, glass made emissive 0xffb050 x2.4) + a point light (0xffb468, 7-10, d 11) | hangs from a hand end: bail top 0.06 below `SET.hand(id, arm)`, kept upright; to lift it to a face use `SET.reach` with the target above-beside the face (line 17: the guard stands at Daniel's side, not in front: `c_guard.jpg`) |
| sack of gold | NEW burlap lathe | hangs from a hand end by its neck; swinging = rotation about the neck (line 30) |
| wooden shovel | NEW | through both hand ends (`holdShovel`), every frame |
| gold | NEW nuggets | in the dirt, in the sack necks, in the guards' hands on line 38 (a nugget pile in an open sack held at chest height, both hands) |

## 4. Looks (the night like #12's)
The placeholder `bwoods` (exp 1.36) gave luma 45-58 on the tower / hole wides. **Recommended (tested in design13.js):**
`bwoods: exp 1.5, hemi [0x8ea2d8, 0x403a48, 1.3]` + warm practicals (rim lantern point lights 0xffb060 14-18, d 22; the tower
lanterns 14, d 26) + `CUR.fill` 0.55 (1.0-1.6 on the tower wides). With that every view was >= 70. The tunnel and the bedroom
need their own warm practicals. `bnight` (town) is still the setup placeholder: check the street wides.

## 5. Not built here (next parts)
- The real sets (sets.js): the town, the interiors, the path, the woods, the dig site, the tower, the tunnel, the collapse rig,
  the mist. The prototype code in `web/test/design13.js` (`depth`, hole grid, gold, tower, shovel / sack / lantern / guard kits)
  is written to be lifted into `web/story/m13/*.js` as is.
- The cast (cast12.js): Mia = av_crowd_22 + Daniel's skin at 1.14 x Daniel, the guards, 50 sleepers, 50 kids, the face
  registration, wax, the pose helpers (sleepwalk, dig, blink timeline, kick, run).
- The look tuning of `bnight`, `bhome`, `bday`, `bdawn`; sound (the bell, digging, the tower drop, the crack).
