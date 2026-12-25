
## GLITCH HUNT act2 (lines 13-25, S23-S44) -- web/story/act2.js only

Shared files: NONE edited. act2.js now also imports `home` from ./sets.js (read-only use: registers Mia's new cone prop so the
per-frame reset hides it outside L16-17). No word / cue time moved: tPark14 is still W(14,'stop'), so cues.js PARK is unchanged
(the L14 pull-in is only shorter + harder: parkAt d 3.2 m, v 9 m/s, same stop time).

| line | time (Piper) | glitch | fixed |
|---|---|---|---|
| 13 | 41.87 / 45.03 / 49.2 / 50.05 (first grab of a page) | ground renders BLACK on the first frame grabbed after page load (sidewalk/asphalt textures still in flight); every later frame is fine | n: engine/load race, not the film (render_par PAR_WARM / warm frames cover it); not in act2 |
| 14 | 45.03-45.88 | the park shot starts 0.16 s before tPark: the truck already looked stopped (8 m / 6 m/s soft stop) | y: hard short stop (3.2 m from 9 m/s): the last roll + nose dip land in the shot |
| 15 | 48.63-51.47 | SCOOP 2-shot: the scoop head sat between lens and face, covering Daniel's face/glasses | y: near-profile lens (side 3.2 m, 0.22 m ahead): face + scoop side by side, the inch gap reads |
| 16-17 | 51.47-57.27 | SCRIPT 16 "Mia holding an ice cream cone": no cone existed (empty fist) | y: detailed three.js cone (lathe waffle cone + canvas waffle texture, rolled rim, lumpy strawberry scoop, drip skirt, 26 instanced sprinkles) in her left hand |
| 18 | 57.27-59.40 | Dad (the subject) hidden behind Daniel's head; Mia hidden behind Daniel (kids 0.9 m apart) | y: lens moved west (60.2, 3.2, -10.8); KIDS5 1.5 m apart (62.75 / 64.25) |
| 19 | 59.40-60.81 | the orange a few pixels, lens at street level | y: higher, nearer lens: orange readable, the scoop comes down on it |
| 20 | 62.94-64.14 | Dad ~2 % of the frame (unreadable smile set-up); 2nd try: a walk lamp crossed the middle of the frame | y: closer over-shoulder from west of Daniel, DF drift (no orbit across Dad) |
| 21 | 67.05 | at the snap the leftover bag jumped from Dad's arms to the ground in one frame | y: it now falls 0.6 m from under the shut scoop (0.35 s, gravity ease) |
| 22 | 69.94-72.76 | a dark street prop at the left edge; Mia hidden behind Daniel | y: lens +0.6 m east; the KIDS5 spacing shows Mia |
| 23 | 75.31-76.41 | the Mia dolly stood inside the sprinkler's water arcs (a translucent wall at the lens), Daniel cut at the edge | y: dolly on the far side, wider, leading Daniel |
| 24 | 78.96-79.79 | the push onto Mia swelled Daniel's frozen arm across half the frame | y: pan onto Mia, no push (D0 drift still moves) |
| 25 | 79.79-82.55 | the brass speaker horn sat on Daniel's head like a hat | y: lens lower + north |
| all | | luma: every act2 seg mean 120-176 (>= 80); 0 page errors; no single-frame flicker found by the frame-difference scan |  |

## GLITCH HUNT act1 (lines 0-12, S01-S23) -- web/story/act1.js (+ 2 small shared edits)

Shared files edited (announced here):
- `web/scene.js` capWord: a kept caption name that the script SHOUTS ("MIA, THE PLUG!", lines 9/10) now shows in its kept
  spelling ("Mia") instead of all caps; every other word is unchanged (still lower case).
- `src/page.js` openPage: one throw-away `window.renderFrame(0)` after networkidle, so a page's first grab no longer renders the
  sidewalk / asphalt black (it hit render.js frame 0 = the hook, and every clip start). Deterministic: frames are pure in t.
- act1 shared init moves ONE street lamp (LampClassic at tw(5,·,-6.25), 0.7 m from hopscotch square 7) 7 m east, once
  (userData.h18moved). It grew out of Mia / stood between the kids in L11-L12. act2 L13+ hopscotch shots see it moved too.
- act1 L11 now has 2 sub-shots ('hop' wide with the parked truck, then 'mia' at W(11,'mia')): ONE more cut than before
  (act1 = 23 shots). No word / cue time moved; cues.js untouched.

| line | time (Piper) | glitch | fixed |
|---|---|---|---|
| 0 / all | frame 0, first grab of every page | ground textures black / dark red on the first frame | y (page.js warm frame) |
| 0 | 2.8-3.1 | hook crash-in made the paperboy-kid fill the frame | y (crashIn 0.93) |
| 1 | 5.58-6.07 | the scoop dome engulfed the paperboy's head before the snap | y (hover 1.75 m); ~3 frames of the dive still pass through him at the snap (accepted, it is the grab) |
| 1 | 6.4-8.8 | 'wave' lens: a fence slat filled the foreground | y (lens moved) |
| 2 | 10.0-10.8 | pale arcs in the sky during the cherry spin (the painted sky's high cirrus streaks pinch into arcs near the zenith; not the beam: still there with the beam at op 0) | y (the 'cherry' tilt-up stops lower: look target 3.9 m, was 5.6) |
| 2 | 8.8-12.4 | pigeon small in the frame | n |
| 3 | 12.4-14.9 | the coiled speaker cable drapes across the rear tyre face | n (truck asset) |
| 4 | 15.9-18.7 | truck's right side slightly cropped | n (minor) |
| 5 | 18.7-19.8 | jogger did not read as on one leg | partial (true profile shows the raised leg; her forearm still crosses her face) |
| 6 | 21.3-22.3 | Dad's fist hid the half beard | partial (lens higher, left; beard + razor read, fist still large) |
| 6 | 22.3-23.4 | table shot: faces small, wall-heavy | y |
| 7 | 23.4-24.8 | trophy statues tiny | n |
| 8 | 26.2-27.9 | Daniel half off the right edge; the 'unplugs' push landed on Daniel, not Mia (Mia ~10 % of the frame) | y (lens back, pan Daniel->Mia, and from 'Mia' the lens travels 35 % of the way to her) |
| 9 | 28.6-31.1 | Mia tiny, floor half the frame | y |
| 10 | 31.1-32.7 | Mia's back hid the blender / jet | y (higher lens) |
| 10 | 32.7-34.2 | captions "MIA" in caps | y (scene.js) |
| 11 | 34.2-37.2 | the parked truck a sliver at the edge; Mia only seen from behind | y (2 subs: wide with truck + Mia frontal) |
| 11-12 | 35-41.9 | street lamp grew out of Mia / between the kids (hid her hand on his shoulder) | y (lamp moved) |
| 12 | 37.2-41.9 | kids small; truck not in frame in L12 | n |
| 12/13 | 41.87 | tint jump at the cut into act2's red light | n (act2 look) |
| all | | page errors 0 on every run; luma of all act1 stills 118-170; no single-frame flicker in the 360x640 24 fps clips 0-15, 18.6-23.5, 26.1-41.9 | |

(act3.js briefly did not parse around 06:18-06:40 while hunt3 was editing it; it parses again now.)

## GLITCH HUNT act3 (lines 26-37, S45-S64) -- web/story/act3.js only

Shared files: NONE edited. No word / cue time moved (cues.js untouched). act3 adds a DEV probe hook `globalThis.A3DEV` (read-only,
no effect on the render). NB: for ~15 min (06:15-06:33 UTC) act3.js had a syntax error from one of my edits (a `//` comment inside a
one-line lens): any full-film render started in that window shows a page error -> re-render.

| line | time (Piper) | glitch | fixed |
|---|---|---|---|
| 26 | 82.55-84.28 | S45: kids ~8 m from the lens (~10 % of frame), the red circle on empty road 3 m ahead of them | y: lens ~4.5 m from the kids; the first circle key beside them |
| 27 | 86.00-86.93 | S47 memory: replayed STAGING's P5 (3.4 m west of what act2 showed at L18), its own lens: truck a speck, a kid cut at the edge | y: replays act2's real L18 (P5 +3.4 m, act2 kid/orange spots, act2's xwalk lens + settle on the memory clock); F.pose before the arm IK |
| 27 | 89.5-90.34 | S49: the driving truck left the frame on "truck" (aim only 15 % on it) | y: aim follows it 15 -> 55 % |
| 28 | 90.34-92.03 | S50: "the wheels rolled" barely reads (~0.1 m of roll in the shot) | n (more roll would pull the plug away from Mia's static hand before the yank) |
| 29 | 94.2-95.69 | S52: the yanked plug held up sat cut off at the left edge | y: aim leans 30 % to her fist after "yanked" (still touches the edge) |
| 30 | 95.69-98.1 | S53 payoff: no readable red circle (F.spin pitch 1.15 threw a faint ellipse ~12 m out); a jump to 42 % of the selfPose glide at "the" | y: from the line's first word the circle sweeps Daniel -> the west-walk kid ("while") -> the jogger ("the") and glides onto the hood by "landed"; selfPose from the line start (no jump) |
| 32 | 104.0-105.2 | S56: on "cone" the frame was empty road; the cone fell 3+ m away up-frame and landed 0.25 s before the cut | y: lens ends 2.2 m from the landing spot and the aim follows the falling cone (lands mid-frame ~104.9) |
| 33 | 105.3-109.6 | pigeon + bee never left: `u` clamped to 1 so `u < 1.6` was always true: both HOVERED frozen in mid-air for the rest of L33 (pigeon legs top-right, the bee over Mia's face) | y: unclamped, they fly out of shot; the bee heads NW away from Mia |
| 33 | 105.3-107.56 | S57: the lying paperboy's head/cap filled half the crack frame | y: he is staged only from the 'cap' cut on (no pop inside a shot) |
| 33 | 107.56-109.59 | S58: on "the balloon" no balloon or Mia in frame (she was behind the lens); the paperboy's face turned off-lens / hidden by hair | y: he sits up FACING the lens with Mia + the balloon + Daniel behind him; the lens opens wide/high and cranes in as he sits up |
| 33 | 108.2 | the paperboy's frost tint popped off in one frame at the sit-up | y: one fade (after the last render; syntax-checked, not re-rendered) |
| 34 | 109.59-113.41 | S59: Mia stood between the lens and Dad (her back), then hugged with her back to us; Dad's shoes at frame centre | y: Mia on Dad's south side facing the lens, lens straight in front of Dad aimed at the heads: both faces read, the hug in profile |
| 35 | 116.3-117.58 | S61: the drift took the lens back into the front-yard picket fence + a hedge (white slats over the lower frame) | y: lens 0.7 m further out, DF drift |
| 37 | 121.86-123.66 | S64: the cherry a small ring with half the frame black | partial: 1.25 m (was 1.75); the lower ~35 % is still the black swirl silhouette |
| 26-36 | | Daniel's glasses on in every frame; no T-poses / floating seen; scoop never through bodies (arm only on the roof in L30-32) | |
| all | | 0 page errors every run; luma: day shots 103-154, golden 83-133 (S57 is the darkest, 83-99), S64 22-28 (fdark, on purpose); frame-difference scan of the 24 fps clip 82.3-124: no single-frame flicker (all spikes are the whip / crash-in / pigeon tilt moves) | |

Not fixed: S50 wheel roll weak; S51/S52 Mia's raised forearm block covers her torso (R6 pose); S60 queue small in the high wide;
S62 Daniel's facepalm cut at the right edge (by design); S45 park: the truck covers its last ~0.9 m in the first 0.14 s of the shot.
Verified: stills 0.2/0.5/0.8 of all 20 shots + 24 fps 360x640 frames 82.3-124.0 (before the last fixes) and 105.2-109.6 (after),
scratch hunt3/{r0..r4, r4s, r4c, full, tiles}.
