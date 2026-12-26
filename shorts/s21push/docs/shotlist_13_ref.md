# #13 "Don't Blink" shot list

The authored cut for #13: **64 shots (S01-S64)**. Every time below comes from the user's recording
(`build/timing.json`, 139.56 s). Every cut and beat is keyed on a word, so a re-time moves with the voice.

- **Runnable form:** `web/test/sl13.js` (`TEST=sl13`). It holds every sub-shot list `SUB[0..42]` and a minimal staging per
  line (sets, cast rigs, the tower drop, looks, practical lights), so each shot's framing can be judged on a still. The act
  authors copy the `SUB` lists into act1 (lines 0-14), act2 (15-28) and act3 (29-42). `docs/STAGING.md` stays the pose
  authority.
- **Shot numbers:** the engine's segment order (`window.SEGS`), listed in `docs/shotlist13/segs.json`.
- **Check stills:** one per shot at 540x960, page errors 0 on every run.
  - `docs/shotlist13/S01_50.jpg` ... `S64_50.jpg`: each shot at 50 %.
  - `docs/shotlist13/sheetA.jpg` (S01-S39) and `sheetB.jpg` (S40-S64): contact sheets with the mean luma printed.
  - Scratch tool: `/tmp/claude-0/s/949951425115/scratchpad/s13/shotlist/shots13.js` (`OUT=<dir> SEGS=1,5 FRAC=0.3,0.7`, run from s13).

## 1. Global rules

- **Lens:** fov 85 everywhere. Roll 0. `CAM.cutOffset = 0.03` (set in sl13.js).
- **Drift:** bounded wander presets, as in #12:

  | Preset | Value | Use |
  |---|---|---|
  | `D0` | `{v:0.25, yaw:0.4, pitch:0.15, push:0.25, mode:'wander'}` | near L |
  | `DF` | `{v:0.2, yaw:0.12, pitch:0.08, push:0.2, mode:'wander'}` | far L |
  | `DR` | `{v:0.07, yaw:0.5, pitch:0.2, push:0.3, mode:'wander'}` | dread creep |

- **Shot lengths:** median **2.00 s**, mean 2.18 s, 64 cuts in 139.6 s.
- **Crash-ins (8):** blink S07, Mia S29, awake S34, wax S36, twice S46, fifty S49, bell S56, crying S64. Each is
  `B.crashIn(word, k, {lead})`, about 0.4-0.5 of the distance, 0.3-0.4 s.
- **Dissolves (short, during moves):** into S03 (0.12), S05 (0.12), S18 (0.15), S30 (0.12), S51-S52 "past" (0.18),
  S57 "wake" (0.15). Everything else is a hard cut.
- **The ONE shake:** S56, `shakeAt: 'cracked'` (the bell cracking as the tower lands). No other shake.
- **Blinks:** `SET.blinkFace(base, [T], {after})`: half → closed 0.14 s → half → after. Always in a CU or close medium.
- **Daniel's glasses:** on in every shot (rig default; checked on every still where he is in frame).
- **Faces** are set per frame from story time; nothing carries state frame to frame.
- **Luma:** every 50 % still ≥ 65 (lowest S02 68, S52 72).

## 2. The shots

Each shot gives the header (time span, words, head class), **Set / cast**, **Camera**, **Sound** and **Luma** (mean of
the 50 % still in `docs/shotlist13/`).


### ACT 1 (lines 0-14)

**S01 HOOK** · 0.00-5.38 · lines 0 · "In this town, at nine o'clock, the bell in the woods starts ringing. And everyone falls asleep. As" · M → W
- **Set / cast:** `bnight` town. Daniel on the home walk (`MAP.HomeDoor` 8.1,0,8.93), facing the lens, glasses, face normal → worried on "bell". The sleepwalk crowd fills the street behind from "asleep".
- **Camera:** Frame 1 is a medium on Daniel with his red-roof house behind (no empty frame). Pull out to the street on "woods", crane up; drift D0.
- **Sound:** Night crickets, one far bell toll on "bell" that keeps ringing under the whole act.
- **Luma:** 121.

**S02 STREET** · 5.38-7.13 · lines 1 · "long as it rings, we sleep." · W
- **Set / cast:** Lantern street (string lights, lamps at x ±4.9). The sleepwalk line (`sleepLine`, 2 lanes) walks toward the lens, eyes wide, arms out.
- **Camera:** Low on the cobbles in front of the line, DF, ease out, slow push.
- **Sound:** Bell ring loop, shuffling feet.
- **Luma:** 68.

**S03 EDGE** · 7.13-10.04 · lines 1 · "And we sleepwalk into the woods, with our eyes wide open. In" · M → W
- **Set / cast:** The line reaches the town edge; Daniel in it (lane 1). Dissolve 0.12 in, mid-move.
- **Camera:** `trk dan` a 200 e 4 head 0.13. "woods": `pullOut` x3.4 crane 14 (lead -0.15). "eyes": push 0.42.
- **Sound:** Bell, footsteps on dirt as the street ends.
- **Luma:** 101.

**S04 MORNING** · 10.04-13.75 · lines 2 · "the morning, nobody remembers anything. Just splinters in our hands. And" · W
- **Set / cast:** `bday` street, morning. A few townsfolk look at their palms (the splinters).
- **Camera:** Crane down the street toward the palms; DF.
- **Sound:** Birds, a door. Bell is gone (hard silence cut).
- **Luma:** 120.

**S05 GUARDS** · 13.75-15.75 · lines 3 · "all night, the guards walk the line," · W → M
- **Set / cast:** `bnight` path. Guards g1/g2 walk the line beside the sleepers with lanterns (`guardWalk`). Dissolve 0.12 in.
- **Camera:** `trk g1` a 175 e 12; "line" orbit -18.
- **Sound:** Bell, the guards' boots, lantern creak.
- **Luma:** 77.

**S06 CHECK** · 15.75-18.19 · lines 3+4 · "checking every face. Sleepers never blink." · M
- **Set / cast:** Guard on the near side lifts the lantern to sleeper s14 (`lanternToFace`, side -1). The rest walk past.
- **Camera:** `trk s14` a 140 e 6 head 0.1, push 0.92 over 0.8 s.
- **Sound:** Lantern creak close, a guard's breath.
- **Luma:** 101.

**S07 BLINKER** · 18.19-19.66 · lines 4 · "If you blink, you're awake." · CU
- **Set / cast:** Sleeper s16 (chef) stops; face wide → **blink at 18.50 s** ("blink" #2 +0.02) → gasp.
- **Camera:** `trk s16` a 190 e 3 head 0.075, dof. **CRASH-IN "blink"** 0.42 (lead -0.12).
- **Sound:** Bell, a sharp "tick" on the blink, music stab.
- **Luma:** 133.

**S08 TAKEAWAY** · 19.66-21.25 · lines 4 · "And you never come home." · M → W
- **Set / cast:** Two guards take s16 off the path toward the dark trees; the line walks on.
- **Camera:** `trk s16` a 205 e 16 r 7.5, orbit -14 on "home". DF.
- **Sound:** Bell, dragging feet, fade of the lantern.
- **Luma:** 112.

**S09 BED** · 21.25-24.88 · lines 5+6 · "I'm Daniel. And I've never slept through the bell. Not once. I don't know why." · M
- **Set / cast:** `bhome` bedroom. Daniel in BedDan (296.4,0.81,-4.09), eyes open, glasses on, looking at the ceiling. Mia's bed beside.
- **Camera:** P head+(0.95,1.25,1.05) over his face, D0, slow push.
- **Sound:** Room tone, clock tick.
- **Luma:** 123.

**S10 TUCK** · 24.88-27.13 · lines 6 · "Every night, my big sister Mia tucks me in" · M
- **Set / cast:** Mia `tuckIn` on Daniel (sits on the bed edge, pulls the quilt).
- **Camera:** P bed+(-1.7,1.75,1.5) from the far side, D0.
- **Sound:** Quilt rustle.
- **Luma:** 116.

**S11 SQUISH** · 27.13-29.09 · lines 6 · "and squishes my ears "for luck."" · CU
- **Set / cast:** Mia `squishEars` (both hands on his ears; this is the wax, hidden).
- **Camera:** P bed+(-1.55,1.45,0.35), head level, D0.
- **Sound:** Muffled "squish", room tone dips (his hearing).
- **Luma:** 128.

**S12 NOTHING** · 29.09-31.11 · lines 6 · "Then the bell rings, and... nothing." · W
- **Set / cast:** The bedroom window (289,2.4,0) at night; town lights; the bell from far away.
- **Camera:** Slow push to the window, DR.
- **Sound:** Bell very faint (muffled), then silence on "nothing".
- **Luma:** 114.

**S13 FAKE** · 31.11-32.84 · lines 7 · "So every night, I fake it. I" · M
- **Set / cast:** `bnight` home walk. Daniel steps out into the line, eyes wide, faking.
- **Camera:** Front medium, `trk dan`, D0.
- **Sound:** Bell, his breath held.
- **Luma:** 98.

**S14 WALK** · 32.84-35.94 · lines 8 · "walk with the others. I stare straight ahead. And I don't blink." · M → CU
- **Set / cast:** Daniel in the line (index 11), guards near; others s-kids around.
- **Camera:** `trk dan` a 115 e 3 head 0.085; "stare" orbit 55 + push 0.6.
- **Sound:** Bell, footsteps, a tense pad.
- **Luma:** 106.

**S15 MIAFACE** · 35.94-39.15 · lines 9 · "I learned that from Mia. Every day, she makes me do staring contests." · M
- **Set / cast:** `bday` kitchen, KitchenTable (329.4,1.25,0.6). `stareContest` Mia vs Daniel, Mia in the foreground.
- **Camera:** P table+(0,1.1,5.3) profile two-shot, D0.
- **Sound:** Kitchen morning: birds, a kettle.
- **Luma:** 127.

**S16 OTS** · 39.15-40.34 · lines 10 · "She always insists." · M
- **Set / cast:** Same contest, over Mia's shoulder onto Daniel.
- **Camera:** P table+(-2.2,1.45,1.35), D0.
- **Sound:** Clock tick, held breath.
- **Luma:** 134.

**S17 DANBLINK** · 40.34-42.02 · lines 10 · "And she always wins." · CU
- **Set / cast:** Daniel stare → **blink at 40.95 s** ("wins" +0.02) → worried; Mia stare_smile after.
- **Camera:** Daniel CU, D0, small push.
- **Sound:** Tiny "tick" on the blink, Mia's laugh.
- **Luma:** 136.

**S18 CREST** · 42.02-43.76 · lines 11 · "So I see what we really do at night." · W
- **Set / cast:** `bwoods` dig site. Daniel at the crest above the hole; the diggers below.
- **Camera:** `trk dan` (0,1.5,-3) a 8 e 14; "see" crane 16, "really" pullOut 1.5. Dissolve 0.15.
- **Sound:** Bell, many shovels.
- **Luma:** 93.

**S19 DIG** · 43.76-46.27 · lines 12 · "We dig. A giant hole next to the bell tower," · W
- **Set / cast:** Hole HC (0,0,-150); 48 diggers on `digSpots13` terraces; the bell tower behind (TowerTop 17.5,16.48,-150).
- **Camera:** Wide over the rim, DF, slow lateral move.
- **Sound:** Shovels in rhythm, bell.
- **Luma:** 112.

**S20 TERRACE** · 46.27-47.91 · lines 12 · "with old wooden shovels." · M
- **Set / cast:** Diggers on a terrace with the old wooden shovels (`dig`).
- **Camera:** P/L on the terrace line (`ter`), D0.
- **Sound:** Close shovel scrapes.
- **Luma:** 90.

**S21 SPLINTERS** · 47.91-49.29 · lines 13 · "That's where the splinters come from." · CU-M
- **Set / cast:** One digger's shovel handle (no hand close-up: the frame is the chest and handle).
- **Camera:** P splinter spot +(1.05 fwd,1.35 side,1.15 up), push 0.85.
- **Sound:** Wood creak, a splinter "tick".
- **Luma:** 106.

**S22 GOLD** · 49.29-52.84 · lines 14 · "And the guards fill their sacks with what we dig up. Gold." · M → W
- **Set / cast:** Guards at the Cart (2.5,0.36,-168.5) fill sacks with gold; diggers pass gold up.
- **Camera:** P cart+(1.3,2.0,6.4), "gold" pullOut x3.4 crane 22.
- **Sound:** Coins into sacks, the music lifts on "Gold."
- **Luma:** 102.


### ACT 2 (lines 15-28)

**S23 DIRT** · 52.84-55.91 · lines 15+16 · "Then, one night, dirt flew into my eye. It burned." · CU
- **Set / cast:** Daniel digging next to a digger; dirt clod flies at his eye (test clod, hidden outside the shot).
- **Camera:** Daniel CU, D0, small push.
- **Sound:** Shovel, a dirt hit, a wince.
- **Luma:** 97.

**S24 WATER** · 55.91-58.45 · lines 16 · "My eye watered. I needed to blink so bad." · CU
- **Set / cast:** Daniel face `water` (tear), fighting the blink; no blink.
- **Camera:** Daniel CU, DR, slow push.
- **Sound:** A high whine (tinnitus), heartbeat starts.
- **Luma:** 112.

**S25 GUARD** · 58.45-61.72 · lines 17 · "And a guard stopped right in front of me. He lifted his lantern to my face." · M
- **Set / cast:** Guard g0 stops in front of Daniel and lifts the lantern (`lanternToFace`).
- **Camera:** Over the guard toward Daniel, push in. Lantern warms the face (light13).
- **Sound:** Boots stop, lantern creak, heartbeat.
- **Luma:** 100.

**S26 C1** · 61.72-62.47 · lines 18 · "One second." · CU
- **Set / cast:** Daniel CU, wet eye, lantern lit.
- **Camera:** CU, D0.
- **Sound:** Heartbeat 1.
- **Luma:** 111.

**S27 C2** · 62.47-63.06 · lines 18 · "Two." · CU
- **Set / cast:** Guard CU, squinting.
- **Camera:** P from Daniel's eye line toward the guard's face (per-frame P), D0.
- **Sound:** Heartbeat 2.
- **Luma:** 84.

**S28 C3** · 63.06-64.10 · lines 18 · "Three. Then" · ECU
- **Set / cast:** Daniel ECU, tear.
- **Camera:** Push to ECU.
- **Sound:** Heartbeat 3, held.
- **Luma:** 130.

**S29 CRASH** · 64.10-66.06 · lines 19 · "someone crashed into him. Mia. She" · M
- **Set / cast:** Mia `crashInto` g0 (side -1, face wide).
- **Camera:** `trk mia` a 62 e 8. **CRASH-IN "Mia"** 0.4 (lead -0.08).
- **Sound:** Body thud, lantern clatter, the heartbeat stops.
- **Luma:** 100.

**S30 MIA** · 66.06-68.82 · lines 20 · "just kept walking, eyes open, like a sleepwalker." · M
- **Set / cast:** Mia keeps walking as a sleepwalker, eyes open. Dissolve 0.12.
- **Camera:** `trk mia` a 18 e 2 head 0.1, dof; "open" orbit -20.
- **Sound:** Bell, footsteps.
- **Luma:** 94.

**S31 RULE** · 68.82-70.58 · lines 21 · "But sleepwalkers walk around guards." · W
- **Set / cast:** The line parts round a guard (`part`).
- **Camera:** High wide over the path, DF.
- **Sound:** Bell, feet.
- **Luma:** 96.

**S32 THINK** · 70.58-72.00 · lines 21 · "They don't crash into them. As" · CU
- **Set / cast:** Daniel looks after Mia (thinking).
- **Camera:** Daniel CU, D0.
- **Sound:** A small sting.
- **Luma:** 114.

**S33 PASS** · 72.00-75.15 · lines 22 · "she passed me, she blinked. Just once. At me." · M → CU
- **Set / cast:** Mia passes Daniel, head turns to him (headY +0.75); **blink at 73.15 s** ("blinked" +0.04), smile.
- **Camera:** Per-frame `a` from her walk dir (front-side), D0.
- **Sound:** Bell; a soft "tick" on her blink.
- **Luma:** 130.

**S34 AWAKE** · 75.15-76.48 · lines 23 · "Mia was awake." · CU
- **Set / cast:** Mia CU walking on, face wide, head turned (headY 1.1).
- **Camera:** `trk mia` a 0 e 4, dof. **CRASH-IN "awake"** 0.45.
- **Sound:** Music hit.
- **Luma:** 113.

**S35 TOLD** · 76.48-78.61 · lines 24 · "Back home, she finally told me everything. The" · M
- **Set / cast:** `bhome` bedroom; Mia on her bed facing Daniel.
- **Camera:** P BedMia+(3.4,1.35,0.4), push 0.15.
- **Sound:** Room tone, whisper level.
- **Luma:** 110.

**S36 WAX** · 78.61-81.56 · lines 25 · "ear squish was wax. She plugs her own ears too." · CU
- **Set / cast:** Daniel CU listening; Mia plugs her ears on "plugs".
- **Camera:** **CRASH-IN "wax"** 0.5; "plugs" move + whipTo Mia's ear.
- **Sound:** A wax "squelch" on "plugs".
- **Luma:** 116.

**S37 WINDOW** · 81.56-82.53 · lines 25 · "Wax blocks the bell." · M
- **Set / cast:** Window; the bell muffled.
- **Camera:** Slow push to the window.
- **Sound:** Bell muted (EQ low-pass).
- **Luma:** 133.

**S38 GAME** · 82.53-85.73 · lines 26 · "And the staring contests weren't a game. She was training me." · M
- **Set / cast:** `bday` kitchen; the staring contest again (two-shot).
- **Camera:** P table+(0.4,1.1,5.2), D0.
- **Sound:** Kitchen, clock.
- **Luma:** 129.

**S39 KIDS** · 85.73-89.12 · lines 27 · "Not just me. Every kid in town has lost a staring contest to Mia." · M
- **Set / cast:** Town square (SQ). Kids in a ring around Mia, each loses a staring contest (blink at KBL[j], staggered).
- **Camera:** P SQ+(0.45,1.55,-0.35), D0.
- **Sound:** Kids laughing, a "tick" per blink.
- **Luma:** 99.

**S40 WAXLINE** · 89.12-90.75 · lines 27 · "And every one of them got wax." · M
- **Set / cast:** The kids line up; each gets wax (k20 at front).
- **Camera:** `trk k20` a = walk dir +210..225 deg, e 10 head 0.06.
- **Sound:** A run of soft squelches.
- **Luma:** 82.

**S41 PLAN** · 90.75-93.61 · lines 28 · ""Tomorrow night," she said, "we stop the bell." The" · M
- **Set / cast:** `bhome` Mia at the window, night.
- **Camera:** P window+(-0.35,2.15,1.9), D0.
- **Sound:** The bell far; her line dry.
- **Luma:** 88.


### ACT 3 (lines 29-42)

**S42 BELL** · 93.61-95.15 · lines 29 · "next night, the bell rang." · W
- **Set / cast:** The bell tower at night; the bell swings (`bellRing`).
- **Camera:** Low wide on the tower, DF.
- **Sound:** The bell, loud.
- **Luma:** 81.

**S43 TOWN** · 95.15-96.83 · lines 29 · "The whole town walked into the woods." · M → W
- **Set / cast:** The whole town walks into the woods; s1 at the front.
- **Camera:** `trk s1` a 185 e 4; "town" pullOut x4.5 crane 22.
- **Sound:** Bell, many feet.
- **Luma:** 98.

**S44 MARCH** · 96.83-99.40 · lines 30 · "And the guards marched behind us, swinging their sacks." · M
- **Set / cast:** Guards march behind the line, swinging sacks.
- **Camera:** Behind the guards, D0.
- **Sound:** Boots, sack jingle.
- **Luma:** 91.

**S45 STOP** · 99.40-100.79 · lines 31 · "Then Mia stopped in the middle of the crowd" · M
- **Set / cast:** Mia stops mid-crowd (TMSTOP); the line parts round her.
- **Camera:** Front-side on Mia, D0.
- **Sound:** Bell; feet slow.
- **Luma:** 110.

**S46 TWICE** · 100.79-102.10 · lines 31 · "and blinked twice." · CU
- **Set / cast:** Mia face wide; **two blinks** on "twice".
- **Camera:** `trk mia` a 172 e 3, dof. **CRASH-IN "twice"** 0.5 (lead -0.32).
- **Sound:** Two "ticks".
- **Luma:** 108.

**S47 SIGNAL** · 102.10-104.16 · lines 31+32 · "The signal. The kid next to me blinked back." · M
- **Set / cast:** Daniel (glasses) in the line; the kid beside him blinks back.
- **Camera:** `trk dan` (-0.5,1.7,0) a 192 e 6.
- **Sound:** "tick".
- **Luma:** 121.

**S48 CHAIN** · 104.16-105.97 · lines 32 · "And another. And another." · M
- **Set / cast:** Kids k10/k12/k16 next to Daniel blink one after another (KCH).
- **Camera:** Camera from in front of Daniel's head along the walk dir, per-frame; lookTo beat.
- **Sound:** A chain of ticks, music builds.
- **Luma:** 126.

**S49 FIFTY** · 105.97-108.04 · lines 33 · "Fifty kids. Wide awake." · M → W
- **Set / cast:** Fifty kids wide awake in the crowd.
- **Camera:** `trk k14` a 165. **CRASH-IN "fifty"** 0.5, then "wide" pullOut x6.5 crane 24.
- **Sound:** Music hit.
- **Luma:** 119.

**S50 RUN** · 108.04-110.65 · lines 34 · "We ran for the bell tower, the guards yelling after us." · M
- **Set / cast:** Kids run for the tower (`run13`), guards yelling after them. Dissolve.
- **Camera:** `trk mia` a 115 e 3.
- **Sound:** Running feet, guards shouting.
- **Luma:** 82.

**S51 PAST** · 110.65-112.73 · lines 35 · "For years, while we all dug for gold," · M
- **Set / cast:** The tunnel (TunnelMouth 42.5,0,-150); lid open; Mia digging the tunnel in the past (flashback, warm lantern).
- **Camera:** P inside the tunnel looking at Mia, dissolve 0.18, DR, push 0.15.
- **Sound:** Muffled scraping, warm hum.
- **Luma:** 112.

**S52 MOUTH** · 112.73-114.90 · lines 35 · "Mia dug her own tunnel. Right under the tower." · W
- **Set / cast:** The tunnel mouth beside the path.
- **Camera:** Wide on the mouth, D0.
- **Sound:** Night air.
- **Luma:** 72.

**S53 CHAMBER** · 114.90-116.69 · lines 35 · "The one place guards never look." · M
- **Set / cast:** Chamber under the tower (x 13.8-21.2, floor -3.6); kids reach the LastPost (17.4,-3.6,-150).
- **Camera:** P west end (LP.x-3,-2.6) looking east.
- **Sound:** Low creaks above.
- **Luma:** 109.

**S54 KICK** · 116.69-118.15 · lines 36 · "We kicked out the last wooden post," · M
- **Set / cast:** Mia + Daniel `kickPost` the last post.
- **Camera:** P (LP.x-2.6,-2.35,TZ+1.3) toward the post.
- **Sound:** Wood crack.
- **Luma:** 94.

**S55 DROP** · 118.15-120.06 · lines 36 · "and the whole tower dropped into the hole. The" · W
- **Set / cast:** `towerDrop` k 0 → .5 → .7: the tower leans and falls into the hole.
- **Camera:** Wide from the rim, DF.
- **Sound:** A long groan, the crash.
- **Luma:** 88.

**S56 CRACK** · 120.06-122.25 · lines 37 · "bell cracked in half. It stopped ringing." · CU → M
- **Set / cast:** The bell lands and **cracks in half** (towerDrop .75-.82).
- **Camera:** P BSAFE, L the bell. **CRASH-IN "bell"** 0.55; **the ONE shake** `shakeAt` "cracked" (120.36 s); push on "stopped".
- **Sound:** Bell crack, then the ring cuts dead (silence).
- **Luma:** 111.

**S57 WAKE** · 122.25-124.34 · lines 37 · "And the whole town woke up." · M
- **Set / cast:** The grown-ups wake in rows on the rim (face wide → **blink** → awake, staggered).
- **Camera:** P G(-2.5,-136.8,2.3) → move 4.6 on "whole". Dissolve 0.15.
- **Sound:** Gasps, murmurs.
- **Luma:** 80.

**S58 HUNDREDS** · 124.34-126.33 · lines 38 · "Hundreds of grown-ups holding shovels..." · M → W
- **Set / cast:** Hundreds of grown-ups holding shovels.
- **Camera:** `trk s0` a 0; "hundreds" pullOut x6 crane 26.
- **Sound:** Murmur rising.
- **Luma:** 108.

**S59 STARE** · 126.33-128.17 · lines 38 · "staring at the guards holding their gold." · W
- **Set / cast:** Grown-ups on the west rim stare at the guards holding gold by the Cart.
- **Camera:** P G(-17.5,-158.5,2.7) over their shoulders.
- **Sound:** Silence, crickets.
- **Luma:** 85.

**S60 FLEE** · 128.17-130.00 · lines 39 · "The guards didn't stay long." · W
- **Set / cast:** The guards run off into the woods, sacks dropped.
- **Camera:** P cart+(-9,3.2,+9); "long" whip -10.
- **Sound:** Running, a dropped sack.
- **Luma:** 79.

**S61 MORNING** · 130.00-132.68 · lines 40 · "The next morning, nobody in town had splinters." · W
- **Set / cast:** `bdawn` street; nobody has splinters.
- **Camera:** Crane down; "nobody" move to (−0.6,2.2,11.5), whipTo.
- **Sound:** Birds, morning.
- **Luma:** 104.

**S62 LAST** · 132.68-136.10 · lines 41 · "And Mia challenged me to one more staring contest." · M
- **Set / cast:** `bday` kitchen; last staring contest (pancakes).
- **Camera:** P table+(-0.6,1.1,5.2), D0.
- **Sound:** Kitchen, clock.
- **Luma:** 129.

**S63 FIRST** · 136.10-137.70 · lines 42 · "This time, she blinked first." · CU
- **Set / cast:** Mia face stare_wet → **blink at 136.90 s** ("blinked" +0.01) → cry_closed.
- **Camera:** Mia CU, D0.
- **Sound:** A soft "tick", the music opens.
- **Luma:** 140.

**S64 CRYING** · 137.70-139.56 · lines 42 · "Because she was crying." · CU
- **Set / cast:** Mia crying (cry_closed), Daniel happy across.
- **Camera:** P table+(0.9,0.95,2.5) on Mia's head, dof. **CRASH-IN "crying"** 0.42.
- **Sound:** The theme; end.
- **Luma:** 135.

## 3. What is not done / open

- **S06 check:** the guard's lantern reads, but the sleeper s14 is half turned away; a cleaner lantern-to-face angle is
  still open.
- **S41 plan:** the curtain sits in the left third of the frame; Mia at the window reads but is small.
- **S47 signal:** a near sleeper's white sleeve crosses the right edge of frame.
- **S56 crack:** the frame is busy with falling planks around the bell (intended chaos, but the crack itself is small at 50 %).
- **S44 march** and **S53 chamber** show the guards / kids partly from behind.
- **S02** is the darkest (luma 68), just above the bar.
- Stills only (50 %); no 360x640 motion clips were checked for the crash-ins, dissolves or the shake timing.
- The sounds are a spec only; nothing is mixed.
