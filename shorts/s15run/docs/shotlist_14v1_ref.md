# #14 "Never Climb the Mountain" shot list

The authored cut for #14: **64 shots (S01-S64)** over the 43 lines. Every time below comes from the user's real recording
(`build/timing.json`, src 'user', 134.50 s). Every cut and beat is keyed on a word, so a re-time moves with the voice.

- **Runnable form:** `web/test/sl14.js` (`TEST=sl14`). It holds every sub-shot list `SUB[0..42]` and a minimal staging per
  line (sets, cast, the dragons, the eruption rig, looks, the warm key), so each shot's framing can be judged on a still.
  The act authors copy the `SUB` lists into `act1.js` (lines 0-14), `act2.js` (15-28) and `act3.js` (29-42).
  `docs/STAGING.md` stays the pose authority except where a shot below says "Differs from STAGING".
- **Shot numbers:** the engine's segment order (`window.SEGS`), 64 segments.
- **Check stills:** one per shot at 540x960 (never 1080), page errors 0 on every run (5 SwiftShader warnings, harmless).
  - `docs/shotlist14/frames_r8.jpg`: all 64 shots at 10 / 50 / 90 %, with the mean luma printed (red = under 65).
    The numbers are in `docs/shotlist14/lum_r8.json`.
  - `docs/shotlist14/fix_r9.jpg`: the last pass on S14, S25 and S32 (after r8). S14 went back to the r8 lens after this pass.
  - The scratch tool that renders one still per shot is `/tmp/claude-0/s/949951425115/scratchpad/s14/sl/shots.js`
    (`OUT=<dir> SEGS=1,5 FRAC=0.1,0.5,0.9 node shots.js`). It writes `<dir>/segs.json` (every segment and cut).
    `sheet.py <dir> <cols> <out>` makes the contact sheet and prints the luma.
- **Coordinates:** world, from `SET.MAP` and the rigs.
  - `PA(u)` = `SET.path.at(u)` (the mountain path, u 0 = the TURN BACK sign end).
  - `BR(x, z, y)` = `SET.bedroomToWorld` (the bedroom set at x ≈ 300).
  - `POOL` = `MAP.DragonPool` + (0,-1.5,0) (Dad's feet). `RIM` = `MAP.Rim` moved 1.3 u in toward the pool, onto the crest
    (MAP.Rim sits 1.4 u below the crest on the outer slope, and the lip hid Daniel). `toR` = pool → rim, `sideR` its side.
  - `PM / RHD / RCH` = Dad's palm / head / chest at the catch pose (k 1), measured once at load. `BHD` = Daniel-dragon's
    head in the spicy pose, `BKP` = his back point in the flight.
  - `DST` (1,0,16.5) the hook spot, `DANST` (3.2,0,13) and `DADST` (0,0,4) the dragons in the street.

## 1. Global rules

- **Lens:** fov 85 everywhere. Roll 0. `CAM.cutOffset = 0.03` (sl14.js sets it; recommend it in sets.js).
- **Drift:** bounded wander presets:

  | Preset | Value | Use |
  |---|---|---|
  | `D0` | `{v:0.25, yaw:0.4, pitch:0.15, push:0.25, mode:'wander'}` | near L |
  | `DF` | `{v:0.2, yaw:0.12, pitch:0.08, push:0.2, mode:'wander'}` | far L (up to ~60 u) |
  | `DD` | `{v:0.07, yaw:0.5, pitch:0.2, push:0.3, mode:'wander'}` | slow inserts (clocks, faces) |
  | `DL` | `{v:0.2, yaw:0.04, pitch:0.03, push:0, mode:'wander'}` | L on the mountain (100+ u) |

  **Warning (learned the hard way):** dolly, push, crane, orbit and the drift push all scale with the distance to L. With
  L on the mountain they move the lens tens of units, into houses or under the ground. A far-L shot uses `DL` and no
  push / crane / orbit beat; a crash-in toward the mountain needs a near L (S01) or a far L with a small k (S35).
- **Shot lengths:** median **2.01 s**, mean 2.10 s, min 0.67 s (S27), max 4.38 s (S53). 64 cuts in 134.5 s. Cuts are on
  sentence starts, except S14 "Mia thinks" (a new subject inside line 7), S38 "where Mom" and S55 "Mia rode" (each the
  second clause of a line).
- **Crash-ins: 8.** All physical dollies (`B.crashIn`, k 0.5-0.6, about x1.7-2, 0.5-0.55 s inOut).

  | # | Word | Time | Shot |
  |---|---|---|---|
  | 1 | roars | 2.82 | S01 |
  | 2 | dragon | 5.78 | S03 |
  | 3 | peanut | 64.78 | S30 |
  | 4 | dad | 68.89 | S32 |
  | 5 | blew | 75.18 | S35 |
  | 6 | fire | 89.11 | S42 |
  | 7 | dragon | 92.34 | S45 |
  | 8 | burnt | 133.16 | S64 |

  Snap pull-outs: "climbed" (S04, x1.8 + crane 8), "sky" (S24, x3.2 + crane 16), "small" (S45, x1.6).
- **Fast moves:** 0.5-0.9 s whips, cranes and orbits about every 2 s on top of the drift; every shot has at least one beat,
  a base push or an eased base move. No shot is still.
- **Dissolves: 6**, all during a move:

  | Into | Time | Length |
  |---|---|---|
  | S05 (old river) | 8.66 | 0.15 |
  | S07 (swing set) | 12.34 | 0.12 |
  | S36 (flashback rim) | 76.07 | 0.15 |
  | S37 (river high) | 78.97 | 0.15 |
  | S44 (wings) | 90.86 | 0.15 |
  | S54 (flight) | 115.51 | 0.18 |

- **THE ONE SHAKE:** S35, `shakeAt: 'blew'` (75.18), with `thump: 1.4` and `riser: 0.45`. No other shake: the crack (S28),
  the catch (S29) and the fire (S42) are crane / orbit / crash moves.
- **Captions:** the engine's one-word captions. No SFX caption.
- **Sound:**
  - A cut thump on every hard cut (engine). Bigger thumps: S35 (1.4), S45 (1.3).
  - Risers: S25 (0.5, the pool reveal), S35 (0.45).
  - Music `music/user_bg.wav` flat, about 10 dB under the voice.
  - Story SFX only while the source is on screen (listed per shot).
- **Looks:** `mnight` (the town and the path at night), `mflash` (the flashbacks S04-S05 and S36: defined in sl14.js as
  mnight with sat 0.55, bri 1.08, exp 1.62, a warmer fog; **move it into sets.js LOOKS**), `mhome` (the bedroom at night),
  `mmorning` (the kitchen, the 6 a.m. bedroom), `mday` (the bakery S17-S18), `mpath` (the red sky from S24 "sky", the hot
  rocks S62), `mcrater` (S25-S34), `mdawn` (S54-S58).
  - **Per-shot exposure `lift(k)`:** scales every look's `exp` for that frame only (the wrapper puts 1 back each frame).
    Used on the night lenses near luma 65: S01 1.12, S03 1.3, S06 1.15, S07 1.6 → 1.4 (from "melted"), S24 1.1,
    S25-S26 1.12, S32 1.5, S35 1.32 → 1.1 (from "blew"), S53 1.2, S61 1.12, S62 1.25.
  - `CUR.fill` 0.7 by default; 1.2-1.6 on the night exteriors (S03, S06-S07, S24, S28, S35, S53, S61, S62).
  - Lanterns (`SET.lantern`) put in for light: S06/S07 (-5.2,0,-6.2 / -9.5), S35 (7.6,0,-15).
- **Luma:** every 10 / 50 / 90 % still ≥ 65 except S25_50 (63.3 in r8, 67.6 in r9) and S32 (61.6-64.2 in r8, 66.9-69.6
  in r9). Lowest after the fixes: S27 65.2, S03 65.6, S02 65.7, S01 65.8. A bright end: S38 (163, Mom's window by day
  light inside the room) and S13 (155, the kitchen).
- **Head classes** (head height / frame height): W < 5 %, M 5-12 %, C 12-20 %, X > 20 % (crash peaks). Estimated from the
  stills, not measured.
- **Dragon scale:** Dad H 12.6, Daniel-dragon H 5.3 in every shot (no per-shot scale).
- **Per-frame staging:** `SET.footprints` is visible only on lines 13-16; `SET.miaBedEmpty` only on line 13.

## 2. The shots

Each shot gives:
- **Header:** the time span, the words and the head class.
- **Set / cast:** what the staging in sl14.js does.
- **Camera:** `P` / `L` (`P1` = end, `trk` = follow), the drift, the base ease and the beats.
- **Sound** and **Luma** (10 / 50 / 90 % in r8, unless noted).

### ACT 1 (lines 0-14)

**S01 HOOK** · 0.00-3.79 · "In this town, every night at midnight, the mountain roars." · M → C
- **Set / cast:** `mnight`. Daniel at DST (1,0,16.5), ry 0.12, his back to the lens, looking up at the crater
  (lookAt (0,120,-230)). Face worried, scared from "roars". The roar flare (`roarFlare`: the crater light x2.6, the halo
  and the sky glow up, the plume) pulses on "roars".
- **Camera:** P DST+(0.75,2.0,3.7), L DST+(0.3,4.2,-7) (near L, up the street over his head). Drift: wander v 0.25,
  yaw 0.3, pitch 0.1, push 0. Ease out.
  - Frame 1: Daniel in the street from behind, the mountain glowing at the street's end.
  - **CRASH 1** "roars" (k 0.5, lead -0.12, 0.55 s): over his head up the street toward the mountain.
- **Sound:** night crickets, a far rumble that swells into the roar on "roars". No thump at frame 1.
- **Luma:** 71 / 66 / 74.

**S02** · 3.79-5.44 · "And nobody is allowed to climb it," · W (no characters)
- **Set / cast:** the TURN BACK sign at the path foot, the path snaking up behind it.
- **Camera:** P (3.6,1.5,-53.2), L (8.2,3.4,-62). D0, out. "climb": crane 9 (0.8 s), up the path.
- **Sound:** wind on the slope, the roar's tail.
- **Luma:** 68 / 66 / 69.

**S03** · 5.44-6.92 · "because a dragon lives on top." · W → M (the silhouette)
- **Set / cast:** Dad (dragon) as a silhouette (`sil 0.5`) on the rim at `SET.onRim(0,20)`, roaring (roar 0.7), wings 0.9.
  The roar flare at full. lift 1.3, fill 1.3.
- **Camera:** P SIL+(4,3,40), L SIL+(0,8,0). DF, out. **CRASH 2** "dragon" (k 0.5, lead -0.08).
- **Sound:** the roar, a deep wing flap.
- **Luma:** 69 / 66 / 66.

**S04** · 6.92-8.66 · "Fifty years ago, a kid climbed it," · W
- **Set / cast:** FLASHBACK `mflash`. The kid (cast `t6`) hiking the path PA(0.115) → PA(0.145), face happy.
- **Camera:** P PA(0.122)+(-2.2,2.2,3.6), L PA(0.135)+(0,1.4,0), trk t6 (0.7). D0, out. "climbed": pull-out x1.8 + crane 8.
- **Sound:** an old-film hush (low-pass the ambience), footsteps on gravel.
- **Luma:** 77 / 76 / 72. Open: the kid is small and from behind.

**S05** · 8.66-10.74 · "and lava poured down on half the town." · W (no characters)
- **Set / cast:** `mflash`. `SET.oldRiver` from 0.25, spilling into the west half.
- **Camera:** dissolve 0.15 in. P (44,30,30), L (-14,3,-16). DF, inOut. "half": push 0.8 / 0.9 s.
- **Sound:** a lava roll, distant crackle.
- **Luma:** 77 / 78 / 80.

**S06** · 10.74-12.34 · "That half is still black." · M
- **Set / cast:** `mnight`. Daniel walks (-3.2,0,-8.5) → (-3.2,0,-0.5), sad, past the charred houses. A lantern at
  (-5.2,0,-6.2). lift 1.15, fill 1.5.
- **Camera:** P (0.6,1.9,-9.6), L (-5.5,2.4,-3.0), trk dan (0.75). D0, inOut. Base move +2.2 z over 1.6 s (a lateral track).
- **Sound:** his footsteps, wind through the burned frames.
- **Luma:** 67 / 67 / 68.

**S07** · 12.34-14.84 · "Burned houses. A melted swing set." · W
- **Set / cast:** the charred row, the swing at (-13,0,-13.5). A lantern at (-5.2,0,-9.5). warm 12 on the facade.
  lift 1.6 before "melted", 1.4 after.
- **Camera:** dissolve 0.12 in. P (-2.6,2.6,-2.2), L (-13.5,4.2,-2.5). D0, out.
  "melted": whip to (-13,2.4,-13.5) (0.6 s, lead -0.12). "swing": push 0.75 / 0.8 s.
- **Sound:** a slow creak of the bent swing chain.
- **Luma:** 68 / 79 / 79.

**S08** · 14.84-17.65 · "I'm Daniel. My dad's a baker. He works the night shift." · C → M
- **Set / cast:** `mnight`. Daniel at (-1.9,0,25.6) by the porch, facing the lens, happy, a wave at 0.15.
  Dad at the door (0.7,0,27.4) in his apron with the bread basket (steam).
- **Camera:** P DPOS+(-0.4,1.75,-3.3), L DPOS+(0,1.7,0). D0, out. "dad's": whip to Dad's head (0.6 s). "night": push 0.85.
- **Sound:** porch boards, the door, the basket's crackle.
- **Luma:** 100 / 97 / 90.

**S09** · 17.65-19.15 · "Every night at 11:59," · insert (no characters)
- **Set / cast:** `mhome`. The bedroom clock at 11:59 (`SET.bedClock.set('11:59')`).
- **Camera:** P BR(-6.0,-3.2,2.9), L the clock. DD, out, base push 0.15.
- **Sound:** a loud clock tick.
- **Luma:** 140 / 139 / 139.

**S10** · 19.15-22.38 · "he kisses my little sister Mia. Night, peanut. And he leaves." · M
- **Set / cast:** `SET.kissGoodnight('dad','mia', BedMia, k)`: k ramps in to "kisses", holds, releases to "leaves". From
  "leaves" Dad walks BR(-6.8,-1.2) → BR(-0.6,1.0) and Mia sleeps. Daniel lies in his bed (`lieIn14`), watching.
- **Camera:** P BR(-7.0,0.4,2.3), L BR(-8.6,-3.8,1.4). D0, out. "peanut": push 0.78 / 0.6 s. "leaves": whip to the door
  BR(-4.0,1.5,1.8).
- **Sound:** the kiss (soft), "night, peanut" is the voice; the door click on "leaves".
- **Luma:** 117 / 116 / 103. Open: at 90 % Dad walks past the lens close (a wipe; keep it or move the walk 0.5 u away).

**S11** · 22.38-24.27 · "One minute later, the roar." · M
- **Set / cast:** `mhome`. Daniel at the window BR(-9.6,1.2) from behind, worried, a `look` clip. `SET.bedroomGlow` pulses
  on "roar" (the mountain flares in the window).
- **Camera:** P BR(-6.4,3.4,2.4), L BR(-11,0.2,2.6). DD, out. "roar": push 0.72 / 0.8 s (lead -0.1).
- **Sound:** the roar through the glass, the window rattles.
- **Luma:** 110 / 111 / 110.

**S12** · 24.27-26.20 · "At sunrise, he brings home hot bread." · M
- **Set / cast:** `mmorning`, the kitchen. Dad walks in (337.0,0,2.6) → (334.6,0,2.0) with the steaming basket.
- **Camera:** P (333.6,2.3,6.2), L (336.2,1.7,2.2). D0, out. "bread": orbit -14.
- **Sound:** birds, the back door, a bread crackle.
- **Luma:** 136 / 138 / 139.

**S13** · 26.20-28.45 · "His eyebrows are always burned off." · C
- **Set / cast:** Dad at (332.2,0,2.2) with the basket, happy, no brows (his model has none).
- **Camera:** P KDad+(-1.3,2.4,2.4), L KDad+(0,2.25,0). DD, out, base push 0.25.
- **Sound:** a comic little "tink".
- **Luma:** 150 / 155 / 155.

**S14** · 28.45-29.62 · "Mia thinks it's hilarious." · M
- **Set / cast:** `SET.laughing('mia')` at (330.6,0,3.4), pointing at Dad's head.
- **Camera:** P KMia+(2.2,1.05,-0.9), L KMia+(0,1.1,0). D0, out. "hilarious": push 0.85 / 0.6 s.
- **Sound:** Mia's giggle.
- **Luma:** 129 / 133 / 141. Open: the 10 % frame has Dad's sleeve in the near left edge; the laugh pose bends forward,
  so her face is only seen at 50-90 %. A lens from her front (tried in r9) shows her back: the pose needs a turn of ~0.5 rad
  toward the lens, or the camera on the other side of Dad.

**S15** · 29.62-32.44 · "His hands are hot like a heater. Mia warms her feet on them." · M
- **Set / cast:** `SET.warmFeet('dad','mia', (331,0,2), π)` with the heat shimmer.
- **Camera:** P WF+(4.2,1.8,1.2), L WF+(0,1.2,0.8). D0, inOut. "mia": orbit 16 (1.2 s). No hand close-up.
- **Sound:** a cosy hum, a tiny sizzle.
- **Luma:** 126 / 126 / 122. Open: the warm-feet pose reads weakly (Mia high on a stool, her feet hidden by Dad's arms).

**S16** · 32.44-35.06 · "But Dad's never tucked me in. Not once." · M
- **Set / cast:** `mhome`. Daniel alone in bed (`lieIn14`, sad); Mia asleep in hers.
- **Camera:** P BR(-3.0,-1.2,4.6), L BR(-3.6,-3.6,0.8). DD, out, base push 1.25. "not": whip to the empty doorway
  BR(-0.4,4.0,1.6).
- **Sound:** silence but the clock; a single low note on "not once".
- **Luma:** 113 / 115 / 110.

**S17** · 35.06-37.38 · "And the sign on his bakery says, oven broken." · W → sign
- **Set / cast:** `mday`. Daniel at (8,0,12.6) looking at the OVEN BROKEN sign (`MAP.OvenSign`).
- **Camera:** P DBK+(-1.8,1.9,2.6), L the sign -0.3 y. D0, out. "oven": push 0.55 / 0.7 s (lead -0.2).
- **Sound:** a street by day, a shop bell.
- **Luma:** 123 / 125 / 127. Open: Daniel is out of frame (the sign carries the shot).

**S18** · 37.38-39.30 · "So where does the hot bread come from?" · M
- **Set / cast:** `mday`. Daniel at (6,0,12.4) facing the mountain, worried, a `confused` act clip.
- **Camera:** P DBK2+(0.45,1.75,3.0), L (4.6,9,-60) (far L). DL, out (no push).
- **Sound:** a questioning sting.
- **Luma:** 113 / 108 / 103. Open: the drift carries Daniel to the left edge by 50 %.

**S19** · 39.30-42.92 · "Also, lately, when I sneeze, a little smoke comes out." · M → C
- **Set / cast:** `mhome`. Daniel at BR(-8.0,1.6). `SET.sneeze` + `DR.sneeze` smoke (scale 1.15) from "sneeze".
- **Camera:** P BR(-5.4,2.4,1.9), L his head. D0, out. "sneeze": push 0.6 / 0.45 s. "smoke": crane 6.
- **Sound:** "ah-choo" is the voice; a soft puff, a hiss.
- **Luma:** 107 / 95 / 98.

**S20** · 42.92-45.64 · "One night, right after Dad left, Mia's bed was empty." · M
- **Set / cast:** `mhome`. Daniel sits up on his bed (`sitOn`, fright). Mia's bed empty (`miaBedEmpty`).
- **Camera:** P BR(-1.0,0.8,2.2), L BR(-3.6,-2.2,1.9). D0, out. "mia's": whip to her bed (0.7 s). "empty": push 0.85.
- **Sound:** a curtain flapping at the open window.
- **Luma:** 109 / 108 / 112.

**S21** · 45.64-47.90 · "Her tiny footprints went past the turn back sign." · W (no characters)
- **Set / cast:** `mnight`. The footprints (`SET.footprints`) up to and past the sign.
- **Camera:** P (4.6,0.9,-55.5), L (7.6,0.6,-63). D0, out. "turn": crane 9 (0.9 s).
- **Sound:** wind, a far rumble.
- **Luma:** 81 / 84 / 90.

**S22** · 47.90-49.43 · "She wanted to see where Dad bakes." · W
- **Set / cast:** Mia hiking PA(0.12) → PA(0.14) with her teddy (`SET.teddy('mia','ArmL')`), happy.
- **Camera:** P PA(0.09)+(-2.4,2.4,6.0), L PA(0.13)+(0,1,0). D0, out. "bakes": push 0.8 / 0.8 s.
- **Sound:** tiny footsteps.
- **Luma:** 68 / 68 / 68. Open: Mia is tiny (W): it is the "small girl, big mountain" frame, but the teddy does not read.

### ACT 2 (lines 15-28)

**S23** · 49.43-51.59 · "So I grabbed a flashlight, and I climbed." · M
- **Set / cast:** `mnight`. Daniel at the path foot (`SET.hike` with the flashlight; it switches on at "flashlight"),
  brave; he starts up from "and".
- **Camera:** P PA(0)+(1.6,1.7,3.6), L PA(0)+(0,1.4,0). D0, out. "climbed": orbit -70 (0.9 s) round behind him.
- **Sound:** the flashlight click, gravel.
- **Luma:** 85 / 88 / 75.

**S24** · 51.59-54.02 · "The rocks got hotter. The sky turned red." · M → W
- **Set / cast:** Daniel hiking PA(0.29) → PA(0.32) with the beam, wiping his brow. `mnight`, then `mpath` (the red sky)
  from "sky". lift 1.1, fill 1.6.
- **Camera:** P PA(0.31)+(1.6,0.9,2.6), L PA(0.30)+(0,1.3,0), trk dan (0.4). D0, out. "sky": snap pull-out x3.2 + crane 16.
- **Sound:** a rock crackle, heat shimmer hum.
- **Luma:** 80 / 70 / 71.

**S25** · 54.02-56.86 · "At the top was a giant hole full of glowing lava." · M (OTS) / W pool
- **Set / cast:** `mcrater`. Daniel on the crest at RIM, facing the pool, standing (crouch 0), shock. Dad gulping in the
  pool (`crater`: dip 0.35, gulps rate 0.8). lift 1.12.
- **Camera:** P RIM+toR·2.4+sideR·1.1+(0,3.4,0), L POOL+(0,1.5,0). D0, out. riser 0.5. "lava": push 0.92 / 0.9 s.
- **Sound:** the riser, the lava's bubbling roar opening up.
- **Luma:** 73 / 68 / 75 (r9). Open: the rim rocks fill the lower third; Daniel goes small as the push lands.

**S26** · 56.86-59.20 · "And a huge red dragon gulping it down." · C (dragon)
- **Set / cast:** the dragon's head up, the gulp bulge going down. Daniel crouching (0.6) on the rim, off frame.
- **Camera:** P POOL+toR·9.5+(0,6.5,0), L POOL+(0,8.5,0). D0, out. "gulping": crane -8.
- **Sound:** a huge wet gulp on "gulping".
- **Luma:** 94 / 95 / 97.

**S27** · 59.20-59.87 · "Mia was standing on the edge." · M (0.67 s, the shortest)
- **Set / cast:** Mia on EdgeTop, arms out (balancing: the `slipOff` pose at k 0), happy.
- **Camera:** P POOL.lerp(ET,0.62)+(2.2,0.2,2.2), L ET+(0,0.9,0). D0, out. "edge": push 0.85 / 0.6 s.
- **Sound:** a small pebble falling into the lava.
- **Luma:** 67 / 66 / 65. Open: a rock in the foreground covers her legs; she is small and seen from behind.

**S28** · 59.87-62.17 · "The rock cracked. She slipped." · M → W
- **Set / cast:** `SET.edgeCrack` from "cracked" - 0.2; Mia slips (`slipOff`, drop 5) from "slipped" - 0.1. fill 1.2.
- **Camera:** P POOL.lerp(ET,0.7)+(3.6,3.2,3.0), L ET+(0,0.2,0). D0, out. "slipped": crane 22 (0.6 s, lead -0.08).
- **Sound:** a sharp rock crack, a gasp.
- **Luma:** 84 / 84 / 92.

**S29** · 62.17-64.42 · "The dragon spun around and caught her in one claw." · M (claw + Mia + chest)
- **Set / cast:** the catch (`DR.catchOpts(k)` over 1.1 s from "spun" - 0.1); `DR.holdMia` from k 0.55.
- **Camera:** P PM+cf·9+cr·(-4)+(0,1.5,0), L PM.lerp(RCH,0.4). D0, out. "spun": orbit -22 (0.5 s inOut). "claw": push 0.85.
- **Sound:** a wing whoosh on "spun", a soft thump on "caught".
- **Luma:** 94 / 86 / 87.

**S30** · 64.42-65.79 · "Got you, Peanut." · C → X
- **Set / cast:** the claw lifted to his face (clawR lift 1), Mia happy, Dad looking at her (look -0.3,0.45), jaw 0.15.
- **Camera:** P PM.lerp(RHD,0.5)+cf·6.5+cr·(-2.5)+(0,-1,0), L PM.lerp(RHD,0.5). D0, out. **CRASH 3** "peanut" (k 0.55).
- **Sound:** a warm low rumble under the line.
- **Luma:** 83 / 99 / 96.

**S31** · 65.79-68.64 · "The dragon had no eyebrows and flour on its chest." · C → M
- **Set / cast:** the dragon holding Mia (k 1). The flour patch on the chest (rig).
- **Camera:** P RHD+cf·5.5+(0,1.2,0), L RHD+(0,0.5,0). DD, out. "flour": `lookTo` RCH + `move` (0,-4.2,0) (0.7-0.9 s,
  inOut): a tilt down to the chest.
- **Sound:** a little flour puff.
- **Luma:** 92 / 88 / 117.

**S32** · 68.64-69.92 · "It was Dad." · C → X
- **Set / cast:** Daniel on the crest at RIM, facing the pool, looking at the lens, shock → cry_smile at "dad". lift 1.5,
  warm 4.5 from the lens side. **Differs from STAGING:** he stands on the crest (RIM moved 1.3 u inward), not at MAP.Rim.
- **Camera:** P RIM+toR·(-2.2)+(0,4.4,0) (above him on the pool side), L RIM+(0,1.7,0). D0, out. **CRASH 4** "dad" (k 0.5).
- **Sound:** a single held note; the lava drops away under it.
- **Luma:** 67 / 70 / 69 (r9). Open: the high angle plus the crest makes the frame mostly red ground; his body is cut by
  the ground edge (he reads as crouched). A level lens would need the camera over the pool.

**S33** · 69.92-71.80 · "But behind him, the lava bubbled up." · W
- **Set / cast:** `SET.eruptAt` (the pool boiling up). The dragon + Mia from behind.
- **Camera:** P POOL+cf·(-9)+cr·3+(0,3.2,0), L POOL+(0,4.5,0). D0, out. "bubbled": crane 10.
- **Sound:** big lava bubbles, a rising rumble.
- **Luma:** 87 / 83 / 84.

**S34** · 71.80-73.70 · "For one second, he'd stopped gulping." · C (dragon)
- **Set / cast:** the dragon's head turns back to the pool (look -0.9 by "stopped"), face scared.
- **Camera:** P RHD+cf·7+cr·(-4)+(0,0.8,0), L RHD. D0, out. "stopped": push 0.75 / 0.7 s.
- **Sound:** the rumble stops for a beat (silence on "stopped").
- **Luma:** 85 / 84 / 84.

**S35** · 73.70-76.07 · "The mountain was a volcano, and it blew." · W
- **Set / cast:** `mnight`, the town and the mountain. `SET.eruptAt` (the blast at 75.18). A lantern at (7.6,0,-15),
  fill 1.5, warm 4. lift 1.32 → 1.1 at "blew".
- **Camera:** P (6,5,-10), L (0,120,-230). DL, out. thump 1.4, riser 0.45. "volcano": push 0.9 / 0.8 s.
  **CRASH 5** "blew" (k 0.6) + **THE ONE SHAKE** (`shakeAt: 'blew'`).
- **Sound:** the riser, then the blast (the biggest hit of the video), falling rocks.
- **Luma:** 77 / 67 / 77.

**S36** · 76.07-78.97 · "Just like 50 years ago, when that kid made the dragon look away." · M (dragon) / W (kid)
- **Set / cast:** FLASHBACK `mflash`. The kid t6 on the rim at RIM waving; the dragon turns from the pool to him by "away"
  (dip released). `SET.oldRiver` from 0.15.
- **Camera:** dissolve 0.15 in. P RIM+toR·1+sideR·1.5+(0,7.5,0), L POOL.lerp(RIM,0.4)+(0,2.5,0). DF, inOut.
  "that": orbit 14 (1.4 s). "look": push 0.8.
- **Sound:** the old-film hush again, the dragon's curious grunt.
- **Luma:** 102 / 102 / 109. Open: the kid is out of frame (behind the lens); the shot reads as "the dragon looking away".

**S37** · 78.97-80.77 · "Lava rolled down, straight at our house," · W
- **Set / cast:** the eruption river racing down the slope.
- **Camera:** dissolve 0.15 in. P (26,30,-32), L (0,6,-66). DL, out. "straight": whip to (0,2,26) (the house; 0.7 s).
- **Sound:** a roaring lava river, crackle.
- **Luma:** 91 / 93 / 80.

**S38** · 80.77-82.03 · "where Mom was sleeping." · M
- **Set / cast:** Mom asleep (`sleepIn('mom', MAP.MomBed)`), `SET.momGlow` ramping 0.3 → 0.9 on the glass.
- **Camera:** P (MW.x-0.3,3.0,MW.z-1.5), L (MW.x+0.7,1.2,MW.z+2.8). DD, out, base push 0.2.
- **Sound:** a quiet room, the river's rumble muffled through the wall.
- **Luma:** 152 / 162 / 163. Open: the window frame bars cross the bed; Mom is small behind them.

**S39** · 82.03-83.57 · "Dad gulped and gulped." · M (dragon)
- **Set / cast:** Dad in the street at DADST, facing the river (dip 0.8, gulps rate 1.4, glow 0.5).
- **Camera:** P (8.2,2.2,-3.0), L (0,5,2). D0, out. "gulped" (the 2nd): push 0.85 / 0.6 s.
- **Sound:** gulp, gulp (big, wet).
- **Luma:** 78 / 77 / 84.

**S40** · 83.57-85.63 · "But it was too much lava for one dragon." · W
- **Set / cast:** the river flowing past him toward the house.
- **Camera:** P (14,24,26), L (0,1,6). DF, out. "dragon": crane 8.
- **Sound:** the river louder, Dad straining.
- **Luma:** 89 / 91 / 94.

**S41** · 85.63-87.33 · "I was so scared, I sneezed." · M
- **Set / cast:** Daniel at DANST behind Dad, fright; the smoke sneeze (`DR.sneeze`, scale 1.15) from "sneezed".
- **Camera:** P DANST+(-1.2,1.7,-3.4), L DANST+(0,1.55,0). D0, out. "sneezed": push 0.8 / 0.4 s.
- **Sound:** the sneeze puff.
- **Luma:** 89 / 87 / 90.

**S42** · 87.33-89.84 · "And this time, it wasn't smoke. It was fire." · M → C
- **Set / cast:** Daniel turned 3/4 (facing (-4,0,-0.6)) so the fire crosses the frame; the fire sneeze
  (`DR.sneeze(..., {fire: true, scale: 1.8})`) from "fire".
- **Camera:** P DANST+(-1.8,1.6,-4.0), L DANST+(0,1.5,0). D0, out. **CRASH 6** "fire" (k 0.6).
- **Sound:** a fire whoosh, a crackle.
- **Luma:** 89 / 94 / 104. Open: the fire is small at 80-95 % (a puff by his face); a bigger cone would need the fx rig.

**S43** · 89.84-90.86 · "My hands glowed," · M (not a hand close-up)
- **Set / cast:** `DR.transform(k)` 0.18 → 0.42: both arms up, the hands glowing.
- **Camera:** P DANST+(-2.2,0.9,-3.4), L DANST+(0,1.6,0). D0, out. Orbit 25 (1.0 s) from the start.
- **Sound:** a rising magic hum.
- **Luma:** 105 / 98 / 101.

**S44** · 90.86-92.00 · "and I grew wings." · M
- **Set / cast:** `DR.transform(k)` 0.42 → 0.72: the wings sprout, from behind.
- **Camera:** dissolve 0.15 in. P DANST+(1.6,1.6,3.6), L DANST+(0,1.7,0). D0, out. Orbit -20 (1.0 s).
- **Sound:** a leathery wing snap.
- **Luma:** 114 / 119 / 121.

### ACT 3 (lines 29-42)

**S45** · 92.00-96.30 · "I was a dragon, small, blue, with rings around my eyes like glasses." · M → C
- **Set / cast:** `DR.transform(k)` 0.78 → 1 in 0.5 s (the flash), the blue dragon facing the same way as Daniel;
  look up (0,0.45), then to the lens (0,0.1) from "rings".
- **Camera:** P DANST+(-1.2,3.8,-9.5), L DANST+(0,4.4,0). D0, out, thump 1.3. **CRASH 7** "dragon" (k 0.55).
  "small": pull-out x1.6 (0.6 s). "rings": push 0.7 / 0.9 s to the glasses rings.
- **Sound:** a transformation boom on "dragon", a sparkle on "glasses".
- **Luma:** 84 / 96 / 98.

**S46** · 96.30-98.29 · "Dad roared, swallow with me, son." · M (both dragons)
- **Set / cast:** Dad at DADST facing Daniel, roaring; Daniel-dragon at DANST facing Dad.
- **Camera:** P (9,1.2,15), L (1,6.5,6). D0, out. "swallow": push 0.72 / 0.6 s.
- **Sound:** the roar under the line.
- **Luma:** 85 / 87 / 87. Open: a lamp post / roof edge in the top left corner.

**S47** · 98.29-100.32 · "So I dove at the lava and swallowed." · M → W
- **Set / cast:** Daniel dives (4,9,16) → (-2.6,0.6,7.2) over 1.2 s from "dove", then dips at the front at DGP.
- **Camera:** P (6.5,8.5,20.5), L (0,3.5,10). D0, out. "lava": whip to (-2.6,1.5,7).
- **Sound:** a dive whoosh, a lava splash.
- **Luma:** 106 / 102 / 98.

**S48** · 100.32-101.62 · "Gulp, gulp, gulp." · M
- **Set / cast:** Daniel at DGP gulping (gulp phase on each "gulp"); Dad behind.
- **Camera:** P DGP+(-6.6,1.6,1.4) (the west side), L DGP+(0,1.8,-1). D0, out. Push 0.9 / 0.3 s on each "gulp".
- **Sound:** three gulps in sync.
- **Luma:** 98 / 119 / 126.

**S49** · 101.62-104.25 · "It tasted like the spiciest soup in the world." · C
- **Set / cast:** Daniel-dragon at DGP, spicy (tongue out, smoke 0.6, glow 0.6), no brows.
- **Camera:** P BHD+(1.3,0.2,3.4), L BHD+(0,-0.3,0). Drift wander v 0.35, yaw 0.6, pitch 0.25 (the comic wobble). Out.
  "spiciest": push 0.82.
- **Sound:** a comic sizzle, a steam whistle.
- **Luma:** 100 / 100 / 98.

**S50** · 104.25-105.24 · "The lava stopped," · W
- **Set / cast:** the crusted front (`erupt`), the house beyond. The dragons in the street behind the lens.
- **Camera:** P (1.6,0.9,16.5), L (0,1.2,28.5). DD, out. "stopped": push 0.85 / 0.8 s.
- **Sound:** the river stops; a hiss of cooling rock.
- **Luma:** 85 / 86 / 91.

**S51** · 105.24-107.21 · "one step from our front door." · M (the door)
- **Set / cast:** the front against the porch step, the door.
- **Camera:** P (3.6,1.3,23.0), L (-0.4,0.5,28.4). D0, out. "door": push 0.8 / 0.8 s.
- **Sound:** a steam wisp, a last crackle.
- **Luma:** 122 / 128 / 149.

**S52** · 107.21-111.12 · "The roar we all fear is Dad, gulping the lava so it never spills." · M → W
- **Set / cast:** Dad (-2.5,0,14) and Daniel (2.8,0,17) in the steaming street; `SET.lavaCool` from 0.4.
- **Camera:** P (6.5,5,24), L (0,4.5,13). DF, inOut. From "dad": P → (10,30,36) and lookTo (0,20,-80), 2.4 s inOut
  (the crane up to the town and the mountain).
- **Sound:** a calm low hum; the music swells a little here (still under the voice).
- **Luma:** 97 / 104 / 84.

**S53** · 111.12-115.51 · "Dad never tucked me in, because every night, he was tucking in the whole town." · M (dragon)
- **Set / cast:** `mnight`. Dad on the rim at `SET.onRim(0.1,20)`, wings spreading over 2.5 s, the roar flare 0.6. lift 1.2,
  fill 1.6.
- **Camera:** P RIM2+(4,15,-18) (behind and above him), L RIM2+(0,4,14) (over him to the town). DF, out. "night": push 0.85.
  "tucking": crane -8.
- **Sound:** a slow wing sweep, the town quiet below.
- **Luma:** 71 / 67 / 78. Open: the town below is dark; the wings-as-blanket idea reads only from the wings.

**S54** · 115.51-117.84 · "At sunrise, two dragons flew home." · W
- **Set / cast:** `mdawn`. The flight over the town at y 42: Daniel (with Mia waving) and Dad behind/above.
- **Camera:** dissolve 0.18 in. P (-6,45,14), L (-8,44,-5). DF, inOut. Base move +7.5 x over 2.4 s (a side track).
- **Sound:** wing beats, morning birds below.
- **Luma:** 99 / 100 / 99.

**S55** · 117.84-119.11 · "Mia rode on my back." · M
- **Set / cast:** Mia riding (`DR.rideMia`, waving) on Daniel's back.
- **Camera:** P BKP+(0.5,1.2,5.0), L BKP+(0,0.5,0). D0, out. Base move +3.8 x (lin, 1.2 s) keeping pace.
- **Sound:** wind, Mia's happy shout.
- **Luma:** 97 / 105 / 105. Open: Mia is half hidden behind his head and wing; only her hair and arm read.

**S56** · 119.11-121.13 · "Mom was on the porch. She just laughed." · M
- **Set / cast:** `mdawn`. Mom laughing on the porch at (0.4,0.36,28.6). Daniel (-0.9,0,25.6) and Dad (-2.6,0,26.4) as
  humans, off frame.
- **Camera:** P MP+(1.6,1.6,-4.4), L MP+(0,1.8,0). D0, out. "laughed": push 0.85 / 0.6 s.
- **Sound:** Mom's laugh.
- **Luma:** 120 / 120 / 121.

**S57** · 121.13-122.37 · "There go your eyebrows!" · C
- **Set / cast:** Daniel grinning with burnt brows (`SET.brows('dan','burnt')`).
- **Camera:** P DP37+(0.55,1.95,1.5), L DP37+(0,1.85,0). DD, out. "eyebrows": push 0.8 / 0.6 s.
- **Sound:** a comic "poof".
- **Luma:** 101 / 100 / 105.

**S58** · 122.37-123.79 · "She always knew." · M (two-shot)
- **Set / cast:** Mom smiling to Dad; Daniel in front.
- **Camera:** P MP+(4.0,1.9,-3.4), L MP.lerp(DD37,0.5)+(0,1.9,0). D0, out. "knew": orbit 10.
- **Sound:** a warm chord.
- **Luma:** 115 / 113 / 108.

**S59** · 123.79-124.70 · "At 6 a.m.," · insert
- **Set / cast:** `mmorning`. The clock at 6:00.
- **Camera:** P BR(-3.0,-3.0,2.9), L the clock. DD, out, base push 0.2.
- **Sound:** a clock tick, morning birds.
- **Luma:** 133 / 134 / 133.

**S60** · 124.70-127.52 · "Dad tucked me in. For the first time ever." · M
- **Set / cast:** `SET.tuckIn14('dad','dan', BedDan, k)` over 1.4 s from "dad"; Mia asleep.
- **Camera:** P BR(-1.2,1.8,2.6), L BR(-3.6,-3.2,1.3). D0, out, base push 0.25. "first": push 0.85 / 1.0 s.
- **Sound:** the blanket rustle, a soft music lift.
- **Luma:** 122 / 123 / 123. Open: Dad's back covers Daniel; the tuck reads only from Dad's pose.

**S61** · 127.52-129.04 · "Now I work the night shift, too." · W
- **Set / cast:** `mnight`. Two dragon silhouettes (sil 0.85) side by side on the rim at `onRim(-0.08)` / `onRim(0.12)`,
  the roar flare at 1. lift 1.12, fill 1.6.
- **Camera:** P mid+(6,6,46), L mid+(0,5,0). DF, out. "night": push 0.7 / 0.7 s.
- **Sound:** two roars, one deep, one small.
- **Luma:** 71 / 70 / 67.

**S62** · 129.04-130.57 · "We bake the bread on the hot rocks." · M (dragons)
- **Set / cast:** `mpath`. The hot rocks (`MAP.HotRocks`) with loaves; Dad and Daniel-dragon behind, Daniel reaching.
  lift 1.25, fill 1.6, warm 5.
- **Camera:** P HR+HRo·8+HRs·3+(0,4.5,0), L HR+HRo·(-3)+(0,3.5,0). D0, out, dof. "rocks": crane 8.
- **Sound:** bread crackling on the rocks.
- **Luma:** 70 / 70 / 72.

**S63** · 130.57-132.77 · "And every morning, Mia gets warm bread." · M (two-shot)
- **Set / cast:** `mmorning`, the kitchen. Mia eats a steaming loaf at (331.4,0,3.0); Daniel at (329.6,0,3.4) with his
  burnt loaf (k 0).
- **Camera:** P KM.lerp(KDn,0.6)+(0.1,1.6,3.9), L KM.lerp(KDn,0.6)+(0,1.35,0). D0, out. "warm": push 0.85 / 0.7 s.
- **Sound:** a crunchy bite, birds.
- **Luma:** 125 / 123 / 121.

**S64** · 132.77-134.50 · "Mine's a little burnt." · C → X
- **Set / cast:** Daniel with the burnt loaf (`eatBread ... burnt, k 1`), burnt brows.
- **Camera:** P KDn+(0.5,1.7,2.8), L KDn+(0,1.65,0). D0, out. **CRASH 8** "burnt" (k 0.5). Hold for the tail.
- **Sound:** a smoky "fff" puff, a last comic sting; the music out.
- **Luma:** 124 / 118 / 117.

## 3. What is not done / open

- **Weak poses (cast work, not lens):** S15 the warm feet, S60 the tuck-in (Dad's back covers Daniel), S55 Mia on Daniel's
  back (half hidden), S14 Mia's laugh (bends away), S27 Mia on the edge (small, from behind, a rock over her legs).
- **Framing still open:** S17 (Daniel out of frame), S18 (Daniel at the left edge after 50 %), S32 (high angle, he reads
  as cut by the ground), S36 (the kid not in frame), S38 (window bars over Mom), S42 (the fire puff small), S46 (a corner
  object top left), S10 90 % (Dad's walk wipes the lens).
- **The flashback grade `mflash`** lives only in sl14.js; move it into sets.js LOOKS.
- **`lift(k)` per-shot exposure** is a test-file helper; the acts need the same (or the looks re-balanced).
- act1.js / act2.js / act3.js are not updated with these `SUB` lists.
- No clip render was made (stills only, 540x960); the moves, the dissolves, the shake and the sound are unchecked in motion.
- The head classes and the "cuts on sentence starts" were judged from the stills and the words, not measured.
