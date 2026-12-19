# REFERENCE_STYLE.md — the ItsBaseplate "In this town…" look, as a spec for video #3 ("Never Sell Your Last Year")

Implement this in `web/scene.js`: `SUB` lists (SUBS grammar of `cam()`), the R6 clip player (`pose()` options) and faces (`setFace`).
It does not change the story, `lines.json` or the voice. Where it disagrees with `docs/shotlist.md` §2 (global direction), this file wins.
Shot content and coordinates in the shotlist still apply wherever this file does not override them.

**Tags.** **[measured]** means counted or computed from `ref2/cuts.txt`, `ref2/motion.json` (via `camstat.json`) or pixel statistics.
**[inferred]** means judged by eye from the stills (one mid-shot still per shot, 160x293 px) or deduced from poses, setups recurring at
different phases, or the consecutive frames in `ref/ref2_seq.jpg`. Stills cannot show character motion. Animation speed and smoothness
were **not** measurable.

**Source caveats (checked).**
- `qa/f0.15|f0.5|f0.85` and `qa/mine_*` are stills of OUR video #1 (lake), not the reference. The only consecutive reference frames are
  in `ref/ref2_seq.jpg`. `ref/sheet1.jpg` is a different, older reference.
- `ref2/ref_contact.jpg` shows reference scenes that are missing from `qa/ref` (twins, pantry, Tobin, sunrise kitchen, a night giant).
  The recurring-setup counts below therefore describe the 124 sampled shots and are **medium confidence**.
- **Correction to the CAMERA analysis:** setup "A" (r000, r007, r014, r035, r044, r064, r071) is **the church bell**, not "a giant hand and
  broom". I looked at r000 and r044 at 2x: a tiered orange bell with its rope, hung in a stone arch, with the town lit behind it. It
  swings: the tilt differs between shots [inferred]. The reference's most-repeated object is therefore a sound-making prop in a frame,
  which is exactly our shop bell and our wall of clocks.
- **Shot count [measured, re-checked by the critic from `ref2/cuts.txt`]:** 131 cuts = **132 segments in 174.2 s**. 8 of them are
  micro-segments of 1–10 frames (0.03–0.33 s, at 7.1, 7.3, 21.1, 21.1, 44.2, 92.4, 107.2, 167.4 s) that have no still; they may be
  flash frames or detector glitches (unknown). The other **124** are the sampled shots, and only **115** stills exist
  (`qa/ref` lacks r001, r003, r005, r018, r025, r039, r048, r057, r059). All segments: median 1.27 s, quartiles 0.93 / 1.67 s,
  mean 1.32 s; 22 under 0.8 s (17%), 15 of 2 s or more (11%), 4 of 3 s or more.
- I re-checked the camera totals from `camstat.json` [measured]:
  - shot length (the 124 sampled shots): median 1.28 s, quartiles 0.99 / 1.68 s;
  - pushes of +3% or more: 80 of 124 (65%), median +13.4%; moves of +30% or more: 6; pulls: 7;
  - **of the 6 moves of +30% or more, only 2 are front-loaded hits** (60.1 s: +33% with most of it in the first third; 107.4 s:
    +41% in 0.47 s). 3 are fast *steady* pushes (43.1 s: +34% over 1.1 s; 102.2 s: +50% over 0.57 s; 116.5 s: +74% over 1.47 s) and
    1 is a slow decelerating push on a 3.3 s hold (141.1 s, +33%). [measured, critic]
  - **all 7 pulls are slow and steady** (−4% to −27% over 0.6–2.4 s; the biggest is at 55.5 s). There is **no fast pull "whoosh"** in
    the data. [measured, critic]
  - nearly static (zoom under 3% and pan under 8%): 26 (21%);
  - pans of 8% of the width or more: 26 (17 R / 9 L); roll of 2° or more: 40 (32%); roll of 5° or more: 12.
- **Brightness [measured]:**
  - the median reference still has 21% of its pixels darker than luma 40; 37 of 115 stills (32%) are more than 30% dark;
  - video #2 sub-shots (tiles of `look/final_0|1.jpg`): 45–50% dark pixels, and 84 of 118 (71%) are more than 30% dark;
  - median luma: reference 85, video #2 65–70. (Critic re-measure with the player UI bar cropped: reference median luma 78, dark 20%;
    the video #2 sheets give median luma 40–42 — the earlier 65–70 figure could not be reproduced, the dark-pixel figure could.)
- **Colour warmth [measured, critic]:** share of pixels with R > B + 25 and luma > 40: reference median **77%**, mean R−B **+74**;
  video #2 sheets (`look/final_0|1.jpg`): **28% / 11%**, R−B **+12 / −15**. Video #2 is a cool navy picture; the reference is an
  orange-gold picture. This is a bigger difference than the brightness one (see §7).

---

## 1. The numbers (targets for video #3, with tolerances)

| quantity | reference (124 shots) | target for video #3 | tol. | this plan (table §5) | tag |
|---|---|---|---|---|---|
| shots | 132 cut segments in 174.2 s (128 of 0.2 s or more; 124 sampled) | **~110 sub-shots** over 142.9 s | ±8 | 112 authored (109 visible, because 3 holds carry across a line) | measured |
| median shot | 1.27 s all segments; 1.28 s sampled (was 1.29) | **1.30 s** | ±0.10 | 1.23 s (visible holds included: about 1.27) | measured |
| interquartile range | 0.93–1.67 s all; 0.99–1.68 s sampled | 0.95–1.70 s | ±0.15 | 0.91–1.64 | measured |
| shots < 0.8 s | 11% of the 124 sampled; 14% of the 128 segments ≥ 0.2 s; 17% of all 132 | 10–15%, clustered (triples, name lists) | | 14% | measured |
| shots ≥ 2.0 s | 13% | 10–13%, on reveals and ends | | 9% (10 visible) | measured |
| mean shot per tenth of runtime | 1.11–1.66 s (all 132 segments; the earlier 1.19–1.75 used a different split), flat ±25% | flat, every section within ±20% of 1.33 s | | 1.12–1.59 | measured |
| framing WIDE / MED / CU / FULL / INSERT | 33 / 23 / 16 / 14 / 12% (+1 MCU, 1 XWIDE). **Critic recount of all 115 stills:** WIDE 22 + TOP 13 (= 35), MED 24, CU 16 (crowd-mass CUs 12, giant body-part CUs 3, 1 MCU), FULL 14, INSERT 11 — confirms the mix | 30 / 30 / 10 / 15 / 15% | ±7 each | 25 / 39 / 5 / 13 / 18% (+2 XWIDE) | inferred |
| character face CU or ECU (a hero's head filling the frame) | **0** (one MCU, r094, head ≈ 34% of the width) | **0**: hero heads at **15–30%** of frame width | 0 | 0 | inferred |
| head size (critic, measured by eye on the 2x stills) | heroes in MED/FULL: 18–25% of the width (seeker ≈ 19%, alien kid ≈ 22%, old lady ≈ 25%); faces in the crowd-mass CU (B): ≈ 30%; max 34% (r094) | hero 18–25%; crowd wall 25–32%; never above 35% | | — | inferred |
| angle eye / low / high / top | 47 / 36 / 6 / 11%. **Critic recount (115 stills): 61 / 23 / 3 / 13%** (the bell is level with the camera up in the tower, not low; the seeker is eye level) | **55 / 27 / 6 / 12%** | ±8 | 44 / 32 / 19 / 5% before the critic's edits; ≈ 44 / 32 / 16 / 8% after re-tagging 28b, 29a, 31c as top-down. Still too many HIGH: the 10 H3 inserts at 50° account for most of it, which is acceptable because they are inserts | inferred |
| dutch: static tilt of 15–25° in the still | 11 shots (the C setup) | 6–8, only on the H2 wall of clocks | | 6 | inferred |
| foreground occluder | 45%. **Critic recount: 42 of 115 (37%)**: crowd bodies in B (14), the tower edge left of the alien kid in E (10), the stone arch around the bell (7), fences in front of the sign (3), door frames (3), OTS heads (2), other (3) | 35–45% | ±5 | 43% | inferred |
| lens | wide 58%, normal 42%, tele 0 | fov 50–60 for threat, street and crowd; 40–46 for people; 34 only for the watch | | per setup, §2 | inferred |
| push-in (within the shot) | 65%, median +13% (3–30%) | 55–62%, `push` 0.06–0.20, median 0.12 | | 54% | measured |
| moves ≥ +30% | 6 (5%), +33…+74%: **2 front-loaded hits** (0.47–0.97 s shots), **3 fast steady pushes** (0.57–1.47 s), 1 slow push on a hold | **2–3 eased `crash` hits** (0.35–0.55) + **3–4 fast linear `push` 0.30–0.45**, only on story words | ±1 | 3 crashes (36b, 43b, 52a) + 3 fast pushes (0d, 27b, 47b) | measured |
| pull-out | 7 (6%), all slow and steady, −4…−27% | 3–6 linear pulls, `push` −0.05…−0.25, for reveals of smallness or emptiness | | 3a (`push` −0.20) + the 18a–c reverse | measured |
| nearly static | 21% | 18–24%: dialogue A/B, number reads, endings | | 23% | measured |
| pan ≥ 8% of width | 21% (17 R / 9 L) | 18–22%, 2/3 to the R | | 17% (2/3 R) | measured |
| roll ≥ 2° (moving) | 32%; 10% ≥ 5°; max 16° | 30%, mostly 2–4°, 3–4 shots at 5–8° | | 34% incl. dutch | measured |
| speed curve (pushes ≥ 3%, rate per third of the shot) | linear 57%, hit 17%, ease-out 9%, ease-in 6%. Critic re-run with a simple thirds classifier: of 80 pushes, linear ≈ 59%, front-loaded ≈ 10%, decelerating ≈ 14%, accelerating ≈ 18% (rough; classifier-dependent) | linear (as `cam()` does); `crash` only for the 2–3 hits | | — | measured (rough) |
| handheld shake | none | `shake: 0` everywhere | 0 | 0 | measured |
| transitions | hard cuts only (no dissolves or fades in any still) [measured]; 8 unsampled micro-segments of 1–10 frames, **content unknown** (could be flashes, could be detector noise) [the "flash" reading is inferred] | hard cuts; ≤2 single-frame white flashes (bell 48a, midnight 53a) — optional, low evidence | | 2 | measured / inferred |
| reused "home" setups | **Critic recount: 7 setups give 76 of the 115 stills (66%)**, and 70 of the 81 stills before shot 90 (86%): A bell 7, B crowd mass 14, C giant hand 11, D seeker 16, E alien kid 10, F top-down 12, G giant WIDE 6. After shot 90 only 2 (E r117, B r123) | **8 home setups ≈ 50–60% of shots**, mostly in the rules, the count and the ending | ±8% | 58 of 112 = 52% | inferred (medium) |
| character mid-action | ~75% of stills (critic: ≈ 76 of ≈ 100 stills with a character). **But the most-used hero setup, the seeker (16 stills from 7 s to 155 s), is one identical held pose** | **≥ 70%** of shots with a character in them; the H4 signature pose may be held | | ≈ 84% (§4) | inferred |
| dark frame (pixels < luma 40) | median 21%; 32% of stills > 30% dark | median ≤ 25%; ≤ 35% of shots > 30% dark, even at night | | render check | measured |
| warm pixels (R > B + 25, luma > 40) | median 77%, mean R−B +74 | **≥ 60%**, mean R−B ≥ +40, night included | | render check (video #2: 11–28%) | measured |
| exterior sky | blue with big lit cumulus clouds, golden low sun; **0 true night exteriors** in 115 stills; 1 dark still (r100, an interior) | night skies dusk-blue with lit clouds, never black or star-field | | render check | inferred |

### Converting reference measures to SUBS parameters [inferred from the `cam()` code; check once in a still]
- **`push`.** The camera distance shrinks to `1/(1+push)`, so the subject grows by about `(1+push)`. Background points grow less.
  The reference's whole-frame +13% therefore corresponds to `push` 0.12–0.18.
- **`crash`.** `zoom = 1 + crash` over 0.22 s, eased, starting at `crashAt`. Use it only for the reference's 2 front-loaded hits
  (+33%, +41%): `crash` 0.35–0.55. The reference's other big moves are **fast linear pushes**: `push` 0.30–0.45 over the whole shot.
- **Pull-outs** are a negative `push` (linear, e.g. `push: -0.20`; `scene.js` already uses `push: -0.3`). Do not use a negative
  `crash`: the reference has no fast pull.
- **`pan`** is an orbit in degrees, so the subject stays put and the background slides. The horizontal fov of a 9:16 frame is
  `2·atan(tan(fov/2)·9/16)`:

  | fov | horizontal fov | 1° of pan moves the far background by |
  |---|---|---|
  | 34 | 19.4° | 5.2% of the width |
  | 44 | 25.6° | 3.9% |
  | 50 | 29.4° | 3.4% |
  | 56 | 33.5° | 3.0% |

  So the reference's 10–45% pans are **`pan` 3–12°**. A 60% whip is about 15°. Anything above 15° is too much: the shotlist's current
  `pan: 25` (hug, 19b) at fov 38 sweeps the background more than a full frame width.
- **Directions.**
  - Increasing `a` moves the camera toward +X while it keeps the target. The view therefore turns left and the background flows right
    on screen.
  - **A reference "pan R" (content flows left) is `pan: -N`.**
  - In the reference, R pans come with content rotating counter-clockwise (`motion.json` `r` < 0 in 11 of 17), which is a
    `camera.rotateZ` < 0. **So `pan` and `roll` have the same sign.** `scene.js` already does this (`pan: -10, roll: [0,-2]`).
- **`roll: [a,b]`** is a change of roll over the shot. The H2 dutch is a constant offset, for example `roll: [-20,-23]`, which is a
  20° dutch drifting 3°.

---

## 2. Camera rules

### 2.1 The 8 home setups (locked framing, reused). This is the main change [inferred, medium confidence]
The reference builds its rules and myth section (0–113 s) from 7 setups and cuts back to them in rotation. The framing stays fixed each
time and only the move changes.

**Implementation.** Define the base framing once and spread it into each use, for example `{ ...HOME.H4, at: 'said', push: 0.06 }`.
**Never retune the base of a single use.** Each return gets a different move from the list. The coordinates are starting values taken
from `scene.js` (`HS`, `CS`, `SL`, the existing `wrist`, `top` and `wall` specs). Verify each one once in a still.

| id | what | reference setup | base framing (SUBS) | moves allowed when it returns | uses |
|---|---|---|---|---|---|
| **H1** SHOP | shop exterior, WIDE, low, wide lens; lantern and sign in frame, lamppost FG left (for the window variant, the window frame is FG) | G / r041, r050 | `{ L:[-31.0,3.2,9.0], a:180, e:-10, r:12, fov:54 }`. Window variant H1w: `{ L:[-33.0,1.7,8.9], a:185, e:0, r:3.0, fov:46 }` | push .08–.14; pan -4 with roll [0,-2]; never a crash | 3 |
| **H2** WALL | wall of clocks, worm's-eye up from the customer side, **dutch 20–22°**, pendulums swinging, tiny heads or the counter edge along the bottom | C / r004, r011, r020, r032 | `{ fr:'S', P:[0.8,0.5,1.2], L:[0.2,3.2,-4.4], roll:[-20,-22], fov:58 }` | push .10–.15 with the dutch drifting 2–4°; static ×2; no pan | 6 |
| **H3** WATCH | the wrist insert. **Identical framing every time**; the number sits in the upper half, clear of the caption band | sign r095–097 (the number changes, the framing does not) | `{ fr:'S', L:[0,0,0], trkW:'<id>', a:180, e:50, r:0.65, fov:34 }` | **static** when the number changes on screen; push .15–.30 only in the count | 10 (hard max 10) |
| **H4** HOLLOW | Mr. Hollow behind the counter, waist-up, **slightly low (-6°)**, centred, clock wall behind, banker's lamp FG left; **signature pose** (§4) | D (the seeker) / r006, r012, r021, r027 (critic: in the reference D is knee-up, centred, **eye level**, the same held pose in all 16 uses; the -6° low angle is our choice for menace, not copied) | `{ fr:'S', L:[0.3,2.35,-1.72], a:8, e:-6, r:3.2, fov:42 }` (`L` = Hollow's chest above HS) | push .04–.10; static for dialogue; crash .35 ×2 ("Twelve" 36b and 52a); fast push .30 on "one" (47b) | 11 |
| **H4r** CUSTOMER | reverse: the customer at CS, seen over Hollow's sleeve and shoulder (FG left, out of focus), a little high so that he looms | — (our A/B rhythm; reference dialogue shot/reverse 157–163 s) | `{ fr:'S', P:[0.75,2.75,-2.27], L:[0.35,1.75,-0.3], fov:40 }` (HS + (0.45,2.6,-0.55) looking at CS + 1.75 up) | push .08–.12; push .25–.30 in the staccato; static for Mom 45a | 11 |
| **H5** FACES | **a wall of faces**: the queue seen from the door end, packed edge to edge. Reference B (14 stills): 3–5 readable faces, each ≈ 30% of the frame width, the rest of the frame filled with bodies and raised arms, background visible only as a sliver or not at all, blank faces into the lens. So: the first head soft in FG, 3–5 faces large and sharp, more bodies behind, wrists lifted toward the camera | B / r002, r009, r016, r023 | `{ L:[-26.6,1.75,7.9], a:-84, e:2, r:1.7, fov:56 }` (queue Q_k faces -X, toward the camera). Party twin H5d uses the same framing in daylight | push .10–.20 with roll [0,-3…-5]; pan -10 with roll [0,-4] ("Every name"); push .40 on "Eleven" | 6 |
| **H6** TOP | top-down: the queue on the cobbles, down to the warm pool of light at the door. Interior variant: the counter queue from above | F / r010, r017, r024 | outside `{ L:[-27.0,0,7.9], a:180, e:84, r:14, up:[-1,0,0], fov:50 }`; inside `{ fr:'S', P:[-0.15,4.3,-0.4], L:[-0.15,1.0,0.6], up:[0,0,-1], fov:56 }` | push .10 with pan ±6 and roll; **static** for the empty pool (41a, 42a) | 5 |
| **H7** BELL | the shop bell over the door, from below, inside the door frame (FG), the night street through the door glass | A / r000, r014, r035 | `{ fr:'S', P:[2.1,1.25,2.9], L:[2.6,2.62,4.3], fov:50 }` | push .15 with pan +8 and roll [0,6] | 1 (plus the sign insert 0a as its exterior twin) |
| **H8** DANIEL | Daniel FULL body in the **right third**, mid-action (walk, sneak, run), a FG occluder on the left (lamppost, fence, door frame), eye level or -6° | E (the alien kid) / r008, r015, r022, r028 | follow form `{ trk:['dan',[0,1.3,0],1], a:<heading+200>, e:2, r:5.5, fov:44 }`. Put him in the right third by offsetting `trkO` about 0.25·r to his screen-left | pan -6…-10 with roll [0,-2…-3] (the camera tracks with him); push .10 | 5 |

Totals: 58 of 112 sub-shots are home setups. The story beats (party, ledger, Benji's arrival) use new setups, as the reference does after
about shot 90 [inferred].

### 2.2 Do / don't
| do | don't | tag |
|---|---|---|
| Cut back to a home setup while the narration stays on that topic: Hollow, the clocks, the watch, the queue | Invent a new angle for every word (video #2: about 118 unique setups) | inferred |
| Change the move on every return, cycling through push, pan with roll, static, and the occasional crash | Repeat the same move on the same framing in consecutive uses | measured (setup-move table) |
| Use big moves only on story words: 2–3 eased crashes plus 3–4 fast linear pushes (`push` .30–.45) in the whole video | Use 18 crashes, as the shotlist currently has (0c, 1c, 3b, 8b, 10b, 14b, 21b, 23b, 27b, 37b, 46b, 47a, 48b, 52a, 53a, 56b, plus 43b and 44a): **cut to the 3 crashes + 3 fast pushes in §5** | measured |
| Make linear moves the default; a crash has an eased 0.22 s hit, then creeps on | Use eases on ordinary pushes, any shake, or a fast pull "whoosh" (the reference's pulls are all slow) | measured |
| Hold static for dialogue A/B, for numbers changing, and for one empty-place hold | Go static on wides that open a scene, or make every long hold static (3 of the reference's 4 holds of 3 s+ keep pushing: +7%, +33%, +17%) | measured |
| Open a scene on a low or top-down WIDE with a push | Open a scene on a tight MED at eye level | inferred |
| Close a scene on a held, static or slowing shot of an empty place or of the threat (2–4 s) | End a scene on a mid-crash | measured (endings 103, 122, 123) |
| Use low angles for Hollow (-6°), for the wall (worm's-eye) and for people arriving (Benji -8°) | Show Hollow at eye level from above | inferred |
| Put a FG occluder in about 40% of shots: counter edge, banker's lamp, Hollow's sleeve, window muntins, door frame, lamppost, nearest head | Leave clean frames all the time | inferred |
| Place people at MED or FULL with the set readable behind them; crop a body by the frame edge only for peeks, entrances and OTS foreground heads (the reference does this in about 6 stills: r026, r049, r101, r109, r116, r120) | Use giant cartoon faces filling the frame, or crop a speaking hero's face | inferred |
| Keep in-world text (watch digits, ledger, name plates, the shop sign, the "12" card) | Use full-screen graphic cards (video #2's notebook, "380 steps") | inferred |
| Use hard cuts | Use fades, dissolves or black frames | measured |

### 2.3 Example SUBS (real parameter names; values from the plan)
```js
const HOME = {
  H2: { fr: 'S', P: [0.8, 0.5, 1.2], L: [0.2, 3.2, -4.4], roll: [-20, -22], fov: 58 },
  H3: { fr: 'S', L: [0, 0, 0], a: 180, e: 50, r: 0.65, fov: 34 },          // + trkW per use
  H4: { fr: 'S', L: [0.3, 2.35, -1.72], a: 8, e: -6, r: 3.2, fov: 42 },
  H4r: { fr: 'S', P: [0.75, 2.75, -2.27], L: [0.35, 1.75, -0.3], fov: 40 },
  H5: { L: [-26.6, 1.75, 7.9], a: -84, e: 2, r: 1.7, fov: 56 },
  H6: { L: [-27.0, 0, 7.9], a: 180, e: 84, r: 14, up: [-1, 0, 0], fov: 50 },
};
SUB[36] = [
  { tag: 'top',   ...HOME.H6, push: 0.10, pan: -6, roll: [0, -3] },                  // scene opens top-down
  { at: 'said',   tag: 'hol', ...HOME.H4, push: 0.04, crash: 0.35, crashAt: 'Twelve#1' },
  { at: 'Tonight', tag: 'wall', ...HOME.H2 },                                         // static dutch
];
SUB[40] = [ // staccato: each shot ~0.4-0.9 s, the push grows each time
  { tag: 'w5', ...HOME.H3, trkW: 'n5', push: 0.20 },
  { at: 'Six', tag: 'c6', ...HOME.H4r, push: 0.25 },
  { at: 'Seven', tag: 'w7', ...HOME.H3, trkW: 'n7', push: 0.30 },
  { at: 'Eight', tag: 'top', ...HOME.H6, push: 0.15, pan: 6, roll: [0, 3] },
  { at: 'Ten', tag: 'c10', ...HOME.H4r, push: 0.30 },
  { at: 'Eleven', tag: 'faces', ...HOME.H5, push: 0.40, roll: [0, -5] },
];
SUB[3] = [ { tag: 'pull', ...HOME.H3, trkW: 'moss', push: -0.20 }, { at: 'last', tag: 'hol', ...HOME.H4 } ]; // steady pull, no whoosh
```
**Holds across a line boundary.** The three planned holds are 33→34a, 41→42a and 55→56a. For the static carry (41→42a) give the second
line's first sub **the identical spec**; then there is no visible cut. For the moving carries (33→34a, 55→56a), set the second sub's `P` to the first one's end position
and its `P1` further along, so that the push continues instead of restarting.

---

## 3. Editing rhythm per story section [measured on the reference; times from `build/timing.json`]

Reference devices:
- **Holds:** the reference has 4 holds of 3 s or more (82.6 s: 3.60 s, +7%; 119.9 s: 3.00 s, static; 141.1 s: 3.33 s, +33% slowing;
  168.1 s: 3.73 s, +17%). Only 2 of them (141.1, 168.1) follow two shots under 0.95 s, so **fast-fast-HOLD is a device used twice,
  not a rule**. 3 of the 4 holds keep pushing slowly: holds are mostly slow pushes, not freezes.
- **Staccato triples:** two runs, at 107.2–108.4 s (0.20 / 0.47 / 0.57 s; +41%, +19%) and 111.3–113.0 s (0.60 / 0.47 / 0.67 s;
  +16%, +15%, +8%), i.e. pushes of **+8–41%** at 61–65% of runtime, the climax.
- **Flat base pace:** every tenth of the runtime has a mean shot of 1.11–1.66 s (lowest 1.11 s in the 60–70% tenth).
- **First shot:** 0.83 s with a +13% push.
- **Last two shots:** 3.73 s with a slow +17% push, then 2.37 s nearly still (+3%).

| section (lines, time) | shots | mean | what happens to the rhythm |
|---|---|---|---|
| Hook 0–5 (0–16.3 s) | 14 | 1.19 s | First shot 0.70 s (sign, push .13); one fast push ("anything", 0d); a **steady pull** on "never" (3a; the reference's pulls at 0.8 s and 12.2 s are slow, −7% and −16%). Rotate H1/H2/H3/H4/H5 like the reference's montage. Contrast cutting: big (wall, Hollow's hand) → small (tiny Moss) → big. |
| Customs 6–11 (16.7–30.6 s) | 9 | 1.59 s | Setup → punch, given room: the driveway (9a, 1.52 s static) and the dirt (11a, 1.67 s static) are the punch lines. The reference's 2.4 s holds sit at the same 16–17%. Day, golden hour. |
| Daniel & party 12–21 (31–56.3 s) | 19 | 1.34 s | New setups (the story half). The party years 18a–c are three cuts on **identical framing**, the content ages and the last one is closer (reference sign 2,114 → 41). The hug is held 1.6 s; the empty house is one static shot of 2.24 s. |
| Night & ledger 22–35 (56.6–90.1 s) | 29 | 1.18 s | One cut per name ("baker", "mailman") on a locked framing. The ledger fast push toward "name" (27b). The callbacks (32a = 9a, 32b = 11a, exact angles) are the fast pair, then **HOLD #1**: 33 + 34a, one continuous slow push (.04 carried to .08), 2.34 s, on Daniel at the window. |
| Count 36–47 (90.8–120.5 s) = climax at 64–84% | 27 | 1.12 s | H4 / H4r / H3 / H5 / H6 rotation, A B A B. **Staccato** in 40 (6 cuts of 0.40–0.92 s, pushes rising .20 → .40). **HOLD #2**: 41 + 42a, static top-down of the empty pool, 2.16 s. Crash on "Twelve" (36b) and on "name" (Ruiz's clock, 43b, .55, the biggest of the video); a fast linear push on "one" (47b). Statics for Mom / Hollow (45). |
| Benji 48–53 (121–134.6 s) | 9 | 1.58 s | Slows after the climax, as the reference does. The bell (48, the only H7, one white frame). A/B 50 (static), then **HOLD #3**: 51, 1.95 s, Benji's wrist on the counter, push .05 slowing. The crash on "Twelve" (52a). Midnight on H2 with one white frame. |
| Coda 54–56 (135–142.9 s) | 5 | 1.53 s | Bookend: 54a uses the **exact** framing of 0b. **HOLD #4**: 55 + 56a continuous, slow push on the twelve faces, 2.24 s. **Last shot 56b**, from "year" to the end: **2.32 s, push .03**, Hollow writing "13" and looking into the lens (reference r123: the threat, nearly still). |

Cut rules:
- Cut one frame before the noun that the shot shows, **on story beats only** [inferred: 12 of 44 story stills show exactly the caption's
  noun]; `res()` already subtracts 0.04 s. In the reference's home-setup montage the mid-shot caption word is a function word ("the",
  "and", "of", "it", "with"…) in about 25 of 115 stills: the montage cuts on rhythm and matches the sentence's *topic*, not each noun.
- Aim for 2–6 words per shot. We have 483 words over 112 sub-shots, about 4.3 per shot.
- If a sound comes from an object, that object is on screen when it sounds: ticking → H2 or H1w, beep → H3, bell → H7.

---

## 4. Acting rules [inferred from poses, recurring setups and `ref2_seq`; speed not measurable]

1. **At least 70% of character shots are mid-action.** Use a clip or an arm move, never `idle` alone: `walk`, `run`, `sneak`,
   `crouch`, `reach`, `point`, `wave`, `cheer`, `clap`, `fall`, the `tap` and `peek` rigs, `talk` with gestures. The reference has
   about 75% mid-action; our lake video about 24%, video #2 about 25%. In this plan, by my count, 69 of the 82 shots with a person in
   them are mid-action (84%). The 10 H3 watch inserts are counted separately: in them the hand taps. The still ones are deliberate:
   the queue standing (25a, 31a–b, 36a), the A/B listening shots (47a, 50b), 33–34a, and 43a (Hollow perfectly still).
2. **No arms-at-sides.** Every held pose has one clear angle:
   - an arm up or across: arm across the eyes like the seeker, `armsUp`;
   - the torso leaning 15–25°: Hollow over the counter, Benji with his hands on his knees, Kaplan on his cane;
   - the head turned or looking back: `headY`, `lookAt`;
   - or a prop held: the ledger, keys, the flamingo, the box.
   If a lean does not exist as a `pose()` option, add it (e.g. `p.lean` → `rot(B,'Torso', lean)`) instead of standing straight.
3. **Hollow's signature pose (= the reference seeker's arm across her eyes, 15 returns):**
   - the torso leans 0.35 rad (20°) forward over the counter, both palms flat on it, the pen in the right hand standing up between two
     fingers, the head tilted 0.1;
   - he moves at 0.7 speed and never blinks (no `sleep` face);
   - the face is `evil` only on the smile words (2a, 47b, 56b), otherwise `blank`/`neutral`;
   - every H4 use starts from this pose and adds **one** gesture on the stressed word: one finger up ("one", 2a and 45b), the pen up
     ("Twelve"), the head turning to the lens (3b), the finger running down the list (30a).
4. **Faces.**
   - Use small Roblox faces: `worried` / `c_worried` (raised inner brows) for fear, `c_sad`, `happy`, `c_angry` for Benji's resolve.
   - Avoid `terror` and `shock` except for Moss's 0.3 s change (4a).
   - Hero heads take **18–25% of the frame width** (15–30% allowed; crowd-wall faces ≈ 30%), a speaking hero's face is never cropped
     by the frame edge (peeks, entrances and OTS FG heads may be cut, see §2.2), and every face has a warm key on it (counter lamp,
     window glow, lantern), at night too.
   - Reference faces are default Roblox decals: blank dot-eyes in the crowd; raised inner brows (worried) on the alien kid, the old lady
     and the mayor; no open-mouth or wide-eyed faces in any of the 115 stills [inferred].
   - The H5 wall uses **blank/neutral faces staring into the lens**: it is creepy because of how many there are, not because of the
     expression (`lookAt: 'cam'`).
5. **Facing.**
   - The hero faces the lens or is 3/4 to it.
   - Speakers face the lens, waist-up, and make **one arm move on the key word**: Mom points on "number" (13a), reaches on "another"
     (45a); Daniel points on "never" (50a).
   - Back views only when the shot is about where they are going (54b).
6. **Fear by scale, not by eyes:**
   - Hollow at -6° with his sleeve over tiny customers (H4r, 47a);
   - his hand closing over tiny Moss (4b, like r019's hand over the mayor);
   - the worm's-eye dutch wall over small heads (H2);
   - Daniel alone from above or low against the sill (35a).
7. **Crowd behaviour:**
   - The queue (H5) is a dense wall, a dozen or more faces stacked in depth, wrists raised toward the lens, small per-person phase
     offsets (`ch.ph`), so that arms shift from frame to frame (as `ref2_seq` "and/slow/slow/and" shows).
   - The same people make the party wall (H5d): a visual rhyme.
   - During the count the wall visibly thins (36b → 40e → 41a empty).
8. **Two-shots are rare:** only 7a (neighbours), 14a (the two boys walking), 19b (the hug) and 54b. They are FULL or MED, with no
   overlapping heads.
9. **Props are touched by a hand in frame:** the pen taps the watch, a finger runs down the ledger, Ruiz hugs the flamingo, Kaplan
   twirls his keys. The only prop-only shots are 0a (sign), 9a/32a (driveway), 20a (empty room), 21b/22a (card, alarm clock) and the H2
   wall. Even there something moves: the sign, the sprinkler, the curtain, the pendulums.
10. **Ageing reads in the frame:** the hair-tint and slump values of the shotlist (§2.5) change on the tap word, visible in H4r MEDs.
    This is why the count's taps are mostly shown in MED rather than as watch inserts.

---

## 5. Per-line table (57 lines, 112 sub-shots)

Columns:
- **at**: the cut word (`SUBS` `at`).
- **t0 / dur**: absolute start and length in seconds, computed from `build/timing.json` with the same rule as `buildSubs()`.
- **setup**: home id (H1–H8) or a one-off.
- **move**: in SUBS terms. `pan -N (R)` = content flows left, with `roll` of the same sign.
- **ref**: the reference still `qa/ref/rNNN.jpg` the shot should resemble.

`(locked)` = identical framing to the other uses named. Lines with one sub-shot are a single shot.

| line | sub | at | t0 / dur (s) | setup | size | height / angle / FG | move | action, face | ref |
|---|---|---|---|---|---|---|---|---|---|
| 0 "In this town, you can sell one year of your life for anything you want." | 0a | start | 0.00 / 0.70 | SIGN | INS | LOW | push .13, roll [0,2] | shop sign swinging ±6° on its bracket, lantern flickers | r000 |
|  | 0b | 'town' | 0.70 / 0.84 | STREET | XWIDE | HIGH | push .12, pan -4 (R), roll [0,-2] | Lin walks to the lit shop, checking wrist (walk + headX .3) | r091/r103 |
|  | 0c | 'sell' | 1.54 / 1.26 | H3 | INS | HIGH 50° | static (push .03) | Hollow pen taps Lin watch 31->30 on "year" | r096 |
|  | 0d | 'anything' | 2.80 / 1.16 | H4r | MED | EYE, Hollow sleeve FG | push .30 (fast linear) | Lin lifts the box lid, arms half up (cheer .5), face grin | r073 |
| 1 "Mr. Hollow's shop opens every night at eleven and closes at midnight." | 1a | start | 3.96 / 1.63 | H1 | WIDE | LOW -10° | push .10, pan -4 (R), roll [0,-2] | lantern switches on, OPEN card flips, Hollow silhouette in window | r041 |
|  | 1b | 'eleven' | 5.59 / 1.58 | H2 | WIDE | XLOW dutch -20°, heads FG bottom | push .14 | every clock at 11; minute hands sweep toward 12 on "midnight"; pendulums in unison | r004 |
| 2 "He only buys one year a night from each person." | 2a | start | 7.17 / 1.30 | H4 | MED | LOW -6°, lamp FG | push .06 | Hollow signature pose (lean 20°, hands on counter), lifts ONE finger on "one", face evil | r006 |
|  | 2b | 'from' | 8.47 / 0.98 | H5 | CU wall | EYE, near head FG | push .18, roll [0,-3] | queue faces stare into lens, wrists raised to camera | r002 |
| 3 "Just never sell your last one." | 3a | start | 9.45 / 0.90 | H3 | INS->MED | HIGH | push -.20 (steady linear pull; no whoosh) | old Moss watch "1"; pull reveals him at the counter, worried | r088 (small figure under the big thing) |
|  | 3b | 'last' | 10.35 / 0.86 | H4 | MED | LOW -6°, lamp FG | push .05 | Hollow turns head slowly to lens (lookAt cam), never blinks | r021 |
| 4 "If you do, Mr. Hollow keeps you, and you become a clock on his wall." | 4a | start | 11.21 / 1.23 | H4r | MED | EYE, OTS Hollow sleeve FG | push .12 | Hollow taps Moss watch 1->0, Moss face shock->blank | r012 |
|  | 4b | 'keeps' | 12.44 / 1.10 | HAND | WIDE | LOW, Hollow hand FG top | push .08, pan +6 (L), roll [0,4] | Hollow's long hand closes over tiny Moss who shrinks/fades | r019 |
|  | 4c | 'become' | 13.54 / 1.41 | H2 | WIDE | XLOW dutch -22° | push .10 | new clock pops onto the empty hook, plate E. MOSS, pendulum starts | r020 |
| 5 "You can hear them ticking from the street." | 5a | start | 14.95 / 1.72 | H1w | WIDE | EYE, window frame FG | push .08 | through the bay window: pendulums swing; passer-by turns head to the glass | r091 |
| 6 "Everyone here wears a watch that shows how many years they have left." | 6a | start | 16.67 / 0.85 | STREETd | WIDE | EYE | push .10, pan -6 (R), roll [0,-2] | day: mailman walks at camera checking his wrist, kids run past | r103 |
|  | 6b | 'watch' | 17.52 / 2.15 | H3 | INS | HIGH 50° | static | mailman watch "41" | r097 |
| 7 "Nobody asks how old you are. They ask how many you've got." | 7a | start | 19.67 / 1.48 | TWO | MED 2-shot | LOW -5° | push .06 | baker and neighbour meet, baker holds out his wrist (reach .7), talk | r116 |
|  | 7b | 'they' | 21.15 / 1.62 | PERSON | MED | EYE | static | neighbour thrusts her wrist at the lens on "many", proud smile | r118 |
| 8 "Mr. Kaplan sold three years for a sports car." | 8a | start | 22.77 / 1.64 | H4r | MED | EYE, Kaplan head FG | push .10 | Kaplan lays wrist, Hollow slides car keys over, tap on "three" | r012 |
|  | 8b | 'sports' | 24.41 / 0.76 | KAP | FULL | LOW -10° | push .12, pan -5 (R), roll [0,-2] | Kaplan swaggers out of the shop twirling car keys, grin | r022 |
| 9 "I've never seen him drive it." | 9a | start | 25.17 / 1.52 | DRIVE | WIDE | EYE | static | empty driveway, car cover over nothing, sprinkler ticking | r103 |
| 10 "Mrs. Ruiz sold years for a swimming pool." | 10a | start | 26.69 / 2.66 | RUIZ | FULL | EYE, fence FG left | push .10, pan +5 (L), roll [0,2] | Ruiz walks out of the shop hugging an inflatable flamingo and a POOL brochure, happy, watch visible | r008 |
| 11 "Her backyard is still dirt." | 11a | start | 29.35 / 1.67 | DIRT | WIDE | HIGH 35° | static (push .03) | dirt pit in pool shape, Ruiz in a lawn chair fanning herself, sunglasses | r105 |
| 12 "I'm Daniel, and my watch has always said one." | 12a | start | 31.02 / 0.97 | H8 | FULL right third | EYE, fence FG left | push .10, pan -6 (R), roll [0,-2] | Daniel walks at camera and waves (wave clip), face happy | r008 |
|  | 12b | 'watch' | 31.99 / 1.57 | H3 | INS | HIGH 50° | static | Daniel watch "1" | r097 |
| 13 "Mom says it means I'm her number one." | 13a | start | 33.56 / 1.88 | MOM | MED waist-up | EYE | push .05 | Mom faces lens, points at Daniel on "number" (point), happy | r118 |
| 14 "My best friend Benji says he'll never sell a year, not for anything." | 14a | start | 35.44 / 1.24 | H8b | FULL 2 kids | EYE | push .08, pan -8 (R), roll [0,-2] | Daniel and Benji walk at camera (walk), talking | r104 |
|  | 14b | 'never' | 36.68 / 1.97 | BENJI | MED | EYE | push .05 | Benji arms crossed, shakes head on "never", c_angry | r119 |
| 15 "His grandpa is on Mr. Hollow's wall." | 15a | start | 38.65 / 1.35 | WIN | MED | EYE, window frame FG 40% | push .08 | Benji palm flat on the shop glass, sad face | r026 |
|  | 15b | 'wall' | 40.00 / 0.78 | H2 | WIDE | XLOW dutch -20° | push .12, roll [-20,-23] | WALTER HART banjo clock, pendulum swinging | r032 |
| 16 "Every birthday, our whole street throws me a party." | 16a | start | 40.78 / 1.40 | PARTY | WIDE | HIGH 40° | push .10, pan +8 (L), roll [0,3] | day party: crowd cheering, balloons, banner | r098 |
|  | 16b | 'throws' | 42.18 / 1.05 | H5d | CU wall | EYE | push .20, roll [0,-4] | SAME framing as H5: the same neighbours' faces cheering into lens, confetti | r009 |
| 17 "Even grumpy Mr. Kaplan comes, and he hates kids." | 17a | start | 43.23 / 1.81 | KAP | FULL | LOW -8°, fence FG | push .10, roll [0,-2] | Kaplan stomps in with cane (walk .6), scowl | r117 |
|  | 17b | 'hates' | 45.04 / 0.91 | KAP | MED | EYE | push .05 | a balloon bonks Kaplan, he swats it, sneaks cake (gag), face c_angry->c_sus | r094 |
| 18 "And every birthday, they all look a little older." | 18a | start | 45.95 / 1.05 | YEARS | WIDE | EYE | static | party year 9 (locked framing) | r095 |
|  | 18b | 'they' | 47.00 / 0.84 | YEARS | WIDE | EYE | static, r -6% | year 10, same framing, hair greyer | r096 |
|  | 18c | 'older' | 47.84 / 0.80 | YEARS | MED | EYE | push .15 | year 11, closer, greyest hair, everyone smiling at Daniel | r097 |
| 19 "Last year, Mrs. Ruiz hugged me for way too long." | 19a | start | 48.64 / 1.16 | RUIZ | FULL | LOW -6°, balloons FG | push .08, roll [0,2] | Ruiz walks to Daniel arms open | r113 |
|  | 19b | 'hugged' | 49.80 / 1.61 | HUG | MED 2-shot | EYE | push .06, pan -4 (R) (NOT 25) | long hug, Ruiz rocks, Daniel arms out stiff, face worried | r116 |
| 20 "The next morning, her house was empty." | 20a | start | 51.41 / 2.24 | EMPTY | WIDE | EYE through window | static | morning: Ruiz's room empty, curtain blowing | r122 |
| 21 "Tonight is the night before my twelfth birthday." | 21a | start | 53.65 / 1.77 | BED | MED | HIGH 30° | push .08, roll [0,-2] | Daniel sits on bed, turns wrist to read watch (headX .3) | r105 |
|  | 21b | 'twelfth' | 55.42 / 1.13 | CARD12 | INS | HIGH | push .12 | birthday card "12" on nightstand, alarm clock 11:29 behind | r122 |
| 22 "At 11:30, I heard our front door close." | 22a | start | 56.55 / 1.13 | ALARM | INS | EYE, clock FG | push .10 | alarm clock flips to 11:30, Daniel head lifts off pillow behind | r049 |
|  | 22b | 'front' | 57.68 / 1.01 | PORCH | WIDE | LOW -8° | push .10, roll [0,2] | front door swings shut, Mom's slipper leaves frame | r040 |
| 23 "Mom was walking down the street in her slippers." | 23a | start | 58.69 / 1.27 | POV | WIDE | HIGH 55° (from window) | push .10, roll [0,-3] | Mom in robe walking to the lit shop at the vanishing point | r098 |
|  | 23b | 'slippers' | 59.96 / 0.65 | FEET | INS | GROUND low | pan -10 (R), push .05 | slippers shuffling on cobbles, tracking | r082 |
| 24 "Mr. Kaplan was behind her. Then the baker. Then the mailman." | 24a | start | 60.61 / 1.65 | PASS | FULL | LOW -8° (locked), lamppost FG | push .06, roll [0,2] | Kaplan walks through the same spot | r095 |
|  | 24b | 'baker' | 62.26 / 0.80 | PASS | FULL | LOW -8° (locked), lamppost FG | static | baker walks through, same framing | r096 |
|  | 24c | 'mailman' | 63.06 / 0.73 | PASS | FULL | LOW -8° (locked), lamppost FG | push .10, roll [0,-2] | mailman walks through, same framing | r097 |
| 25 "They were all lining up outside Mr. Hollow's shop." | 25a | start | 63.79 / 0.85 | H6 | WIDE | TOP-DOWN | push .10, pan +8 (L), roll [0,4] | queue on the cobbles, light pool at the door | r010 |
|  | 25b | 'outside' | 64.64 / 1.47 | H1 | WIDE | LOW -10° | push .10, roll [0,2] | queue along the shop front, sign swinging | r050 |
| 26 "I hid under the window and looked inside." | 26a | start | 66.11 / 0.97 | H8 | FULL right third | EYE, lamppost FG left | pan -10 (R), push .05, roll [0,-3] | Daniel sneaks along the front, crouches under the sill (sneak, crouch) | r015 |
|  | 26b | 'looked' | 67.08 / 1.02 | PEEK | MED | EYE, window muntins FG | static | peek rig: head rises over sill, c_worried, breath fogs glass | r101 |
| 27 "On the counter was a black book with my name on the cover." | 27a | start | 68.10 / 0.92 | H4 | MED | LOW -6°, window muntins FG | push .08 | Hollow behind counter opens the black ledger | r027 |
|  | 27b | 'book' | 69.02 / 1.58 | LEDGER | INS | TOP-DOWN | push .35 (fast linear, lands on "name") | cover "DANIEL" gilt letters | r088 |
| 28 ""Year one, one year. Year two, two years."" | 28a | start | 70.60 / 1.56 | H4 | MED | LOW -6°, lamp FG | push .05 | Hollow reads aloud (talk), finger raised on each "one" | r042 |
|  | 28b | 'Year#2' | 72.16 / 1.65 | PAGE | INS | TOP-DOWN 88° | push .12 | Hollow finger slides from YEAR 1 to YEAR 2 row (`'Year#2'` = the 3rd "year" token: tokens are Year, year., Year) | r049 |
| 29 "Every birthday, the price went up by one." | 29a | start | 73.81 / 2.03 | PAGE | INS | TOP-DOWN 88° | push .10, pan -6 (R), roll [0,-3] | pages flip under Hollow's hand; price column 9 10 11 rises | r049 |
| 30 "Under every year was a list of who paid." | 30a | start | 75.84 / 1.17 | H4 | MED | LOW -6°, lamp FG | push .08 | Hollow runs one long finger down the list of names (reach) | r027 |
|  | 30b | 'who' | 77.01 / 0.71 | PEEK | MED | EYE (= 26b framing) | static | Daniel reaction: c_worried, mouth opens | ref2_seq row 1 |
| 31 "Mom. Mr. Kaplan. Mrs. Ruiz. Every name on our street." | 31a | start | 77.72 / 0.62 | QPERS | MED | EYE (locked), next head FG | push .08 | Mom in the queue, eyes down | r012 |
|  | 31b | 'Mr.' | 78.34 / 0.78 | QPERS | MED | EYE (locked), next head FG | push .08 | Kaplan in the queue, same framing | r013 |
|  | 31c | 'Mrs.' | 79.12 / 0.96 | PAGE | INS | TOP-DOWN 88° | push .15 | ROSA RUIZ on the list | r097 |
|  | 31d | 'Every' | 80.08 / 1.36 | H5 | CU wall | EYE, near head FG | pan +10 (L), roll [0,4], push .05 | queue faces turn to lens one by one (lookAt cam) | r002 |
| 32 "There was no sports car. There was no pool." | 32a | start | 81.44 / 1.65 | DRIVE | WIDE | EYE (= 9a exact) | static | empty driveway callback | r103 |
|  | 32b | 'There#1' | 83.09 / 1.03 | DIRT | WIDE | HIGH (= 11a exact) | static | dirt pit callback, chair empty now | r105 |
| 33 "There was only me." | 33a | start | 84.12 / 1.31 | PEEK | MED | EYE (= 26b) | push .04 -> carried into 34a (reference holds keep pushing) | Daniel sinks below sill slightly, c_sad | r119 |
| 34 "My watch didn't say one because I was her number one." | 34a | start | 85.43 / 1.03 | PEEK | MED | EYE (= 33a end position: no visible cut) | push continues to .08 total | Daniel looks at his wrist (headX .35) | r119 |
|  | 34b | 'because' | 86.46 / 1.49 | QPERS | MED | EYE | push .08 | Mom in queue looks at her own watch, tender | r114 |
| 35 "It said one because that's all I ever had." | 35a | start | 87.95 / 1.56 | PEEK | MED | LOW -10°, sill FG | push .08 | Daniel slides down the wall below the sill, sitting (sit), c_sad | r105 |
|  | 35b | 'had' | 89.51 / 1.28 | H3 | INS | HIGH 50° | push .05 | Daniel watch "1" held | r097 |
| 36 ""Year twelve," Mr. Hollow said. "Twelve years. Tonight, or never."" | 36a | start | 90.79 / 1.28 | H6 | WIDE | TOP-DOWN | push .10, pan -6 (R), roll [0,-3] | inside: queue line from above the counter | r017 |
|  | 36b | 'said' | 92.07 / 1.64 | H4 | MED | LOW -6°, lamp FG | push .04, crash .35 crashAt "Twelve#1", creep | Hollow talks, pen up on "Twelve", evil | r030 |
|  | 36c | 'Tonight' | 93.71 / 1.41 | H2 | WIDE | XLOW dutch -20° | static | clocks tick, master seconds hand | r011 |
| 37 "Mom stepped up first. "One."" | 37a | start | 95.12 / 1.30 | MOMc | FULL | LOW -6° | push .08, roll [0,-2] | Mom steps to the counter (walk 2 steps), lays wrist | r113 |
|  | 37b | 'One' | 96.42 / 0.47 | H3 | INS | HIGH 50° | push .15 | tap: Mom 31->30 | r095 |
| 38 "Mr. Kaplan. "Two."" | 38a | start | 96.89 / 1.31 | H4r | MED | EYE, Hollow sleeve FG | push .10 | Kaplan at the counter, tap on "Two" visible in frame, hair greys | r012 |
| 39 "The baker. The mailman. "Three. Four."" | 39a | start | 98.20 / 0.63 | H4r | MED | EYE, Hollow sleeve FG | push .12 | baker | r013 |
|  | 39b | 'mailman' | 98.83 / 1.82 | H4r | MED | EYE, Hollow sleeve FG | push .12 | mailman, same framing; taps on "Three" and "Four" in frame | r027 |
| 40 "Five. Six. Seven. Eight. Nine. Ten. Eleven." | 40a | start | 100.65 / 0.62 | H3 | INS | HIGH 50° | push .20 | tap "Five" | r107-108 triple |
|  | 40b | 'Six' | 101.27 / 0.40 | H4r | MED | EYE, Hollow sleeve FG | push .25 | customer flinches, hair greys | r107-108 triple |
|  | 40c | 'Seven' | 101.67 / 0.58 | H3 | INS | HIGH 50° | push .30 | tap "Seven" | r107-108 triple |
|  | 40d | 'Eight' | 102.25 / 0.92 | H6 | WIDE | TOP-DOWN | push .15, pan -6 (R), roll [0,-3] | the queue shrinking, paid ones shuffle to the window wall | r024 |
|  | 40e | 'Ten' | 103.17 / 0.48 | H4r | MED | EYE, Hollow sleeve FG | push .30 | customer, greyest yet | r111-112 triple |
|  | 40f | 'Eleven' | 103.65 / 0.87 | H5 | CU wall | EYE, near head FG | push .40, roll [0,-5] | the last faces into lens | r111-112 triple |
| 41 "Then nobody." | 41a | start | 104.52 / 1.17 | H6 | WIDE | TOP-DOWN | static -> carried into 42a | empty light pool where the queue was | r103 |
| 42 "Mrs. Ruiz used to be twelve." | 42a | start | 105.69 / 0.99 | H6 | WIDE | TOP-DOWN (= 41a identical) | static | empty pool of light | r103 |
|  | 42b | 'twelve' | 106.68 / 0.75 | H4r | MED | EYE, Hollow sleeve FG | push .10 | the customer spot EMPTY: nobody steps up (same framing as 38-40) | r103 |
| 43 "Behind the counter, a clock with her name on it was ticking." | 43a | start | 107.43 / 0.97 | H4 | MED | LOW -6°, lamp FG | push .06 | Hollow still; yellow clock over his right shoulder | r056 |
|  | 43b | 'clock' | 108.40 / 1.81 | RUIZC | INS | EYE | crash .55 crashAt "name", creep | ROSA RUIZ plate, sunhat clock, pendulum | r088 |
| 44 "At 11:59, my watch started blinking." | 44a | start | 110.21 / 1.67 | H2 | WIDE | XLOW dutch -22° | push .12, roll [-22,-25] | every clock 11:59, master seconds hand | r044 |
|  | 44b | 'watch' | 111.88 / 1.16 | H3 | INS | HIGH 50° | static | Daniel watch blinks 1/0 red | r097 |
| 45 ""I'll pay another," Mom said. "One a night," said Mr. Hollow." | 45a | start | 113.04 / 1.59 | H4r | MED | EYE, Hollow sleeve FG | static | Mom pleads, reach toward Hollow on "another", c_worried | r114 |
|  | 45b | 'One' | 114.63 / 1.54 | H4 | MED | LOW -6°, lamp FG | static | Hollow raises ONE finger, slow head shake | r118 |
| 46 "I stepped inside. "Then I'll pay it."" | 46a | start | 116.17 / 1.09 | H8 | FULL right third | LOW -6°, door frame FG left | push .10, roll [0,2] | Daniel steps through the door (walk), backlit | r040 |
|  | 46b | 'Then' | 117.26 / 0.90 | DANc | MED | EYE, counter edge FG | push .05 | Daniel lays his wrist on the counter, determined (c_angry soft) | r119 |
| 47 "Mr. Hollow smiled. "You only have one."" | 47a | start | 118.16 / 1.22 | H4r | MED | LOW, Hollow shoulder FG | push .08 | tiny Daniel under Hollow's looming shoulder | r019 |
|  | 47b | 'You' | 119.38 / 1.65 | H4 | MED | LOW -6°, lamp FG | push .30 (fast linear, toward "one") | Hollow slow smile (evil), talk | r078 |
| 48 "Then the bell over the door rang." | 48a | start | 121.03 / 1.66 | H7 | INS | LOW, door frame FG | push .15, pan +8 (L), roll [0,6] | bell swings, rope/spring bounce; 1 white frame on "rang" | r014 |
| 49 "It was Benji, out of breath, in his pajamas." | 49a | start | 122.69 / 0.94 | BENd | FULL | LOW -8°, door frame FG | push .10, roll [0,3] | Benji bursts in, pajamas, panting (torso bob) | r040 |
|  | 49b | 'out' | 123.63 / 1.77 | BENd | MED | EYE | push .05 | hands on knees, gasping, c_worried | ref2_seq row 1 |
| 50 ""You said you'd never sell one," I said. "Not for anything."" | 50a | start | 125.40 / 2.17 | DANc | MED | EYE, counter edge FG | static | Daniel talks, points at Benji on "never" | r118 |
|  | 50b | 'Not' | 127.57 / 1.06 | BENd | MED | EYE | static | Benji listens, jaw set | r119 |
| 51 ""This isn't anything," he said." | 51a | start | 128.63 / 1.95 | BENc | MED waist-up | EYE | push .05 (slowing) | Benji lays wrist on counter, steady, c_neutral -> small smile | r119 |
| 52 ""Twelve," said Mr. Hollow." | 52a | start | 130.58 / 1.93 | H4 | MED | LOW -6°, lamp FG | crash .35 (on the cut), creep | Hollow says "Twelve", pen taps Benji's wrist in frame | r078 |
| 53 "At midnight, my watch said one again." | 53a | start | 132.51 / 0.89 | H2 | WIDE | XLOW dutch -20° | push .12, roll [-20,-24] | midnight: cuckoo doors open, pendulums; 1 white frame on the chime | r071 |
|  | 53b | 'watch' | 133.40 / 1.82 | H3 | INS | HIGH 50° | static | Daniel watch stops blinking: "1" | r097 |
| 54 "In this town, you can sell one year of your life for anything." | 54a | start | 135.22 / 1.97 | STREET | XWIDE | HIGH (= 0b exact) | push .12, pan -4 (R) | neighbours walk home in twos, lamplight | r091 |
|  | 54b | 'life' | 137.19 / 1.12 | H8b | FULL 2 kids | EYE | push .08, roll [0,-2] | Daniel and Benji walk away together, Benji arm on Daniel's shoulder | r104 |
| 55 "Twelve people sold one for me." | 55a | start | 138.31 / 1.69 | H5 | CU wall | EYE, near head FG | push .10 -> carried into 56a | the twelve faces into lens, gentle wave (wave .5), soft smiles | r002 |
| 56 "Next year, it costs thirteen." | 56a | start | 140.00 / 0.55 | H5 | CU wall (= 55a continued) | EYE | push continues to .15 total | same | r002 |
|  | 56b | 'year' | 140.55 / 2.32 | H4 | MED | LOW -6°, lamp FG | push .03 (nearly still) | Hollow writes "13" in the ledger, looks up into lens, small smile | r123 |

Plan totals (the §5 table, computed):
- **112 sub-shots**; median 1.23 s; 16 shots under 0.8 s; 7 of 2 s or more, plus 3 visible holds across lines.
- **Moves (after the critic's edits):** push 66 (incl. 3 fast pushes .30–.35 on 0d "anything", 27b "name", 47b "one", and 1 pull,
  3a), static 24, pan with roll 19, crash 3 (36b "Twelve", 43b "name", 52a "Twelve").
- **Home setups:** H4 ×11, H4r ×11, H3 ×10, H2 ×6, H5 ×5 (+H5d), H6 ×5, H8 ×5 (incl. H8b), H1 ×3 (incl. H1w), H7 ×1.
- **Against `docs/shotlist.md`:** the shotlist has 121 sub-shots. This table has 112 and supersedes the shotlist's cut words,
  framings and moves. The shotlist's set, prop, watch-number and sound details still apply.

---

## 6. What video #2 ("Closest") got wrong vs the reference, prioritized
Counted from the stills in `look/final_0.jpg` and `final_1.jpg` (118 sub-shots, no motion data) and from `closest/build/contact.jpg`.

1. **No refrain of home setups** [inferred, medium]. Almost every sub-shot was a new setup. The only things that came back were about
   11 clock or clock-pole inserts (L00_1, L01_0, L04_0, L25_0, L26_0, L30_2, L31_0, L31_2, L39_0, L43_1, L45_1). That is a repeated
   **prop**, not a repeated **character setup**. → §2.1: 8 home setups, about 50% of shots, the move changing on every return.
2. **Giant cartoon faces in CU/ECU** [inferred]:
   - about 15 face CUs (L08_0, L13_1, L14_0/1, L15_0, L16_1, L18_1, L23_1, L24_0, L28_0, L29_0 ECU, L32_0, L34_1, L40_0), against 0 in
     the reference;
   - faces often cropped or hidden behind another head (L13_1, L14_1, L42_0, L43_0).
   → Hero heads at 18–25% of the frame width (max 30%), MED or FULL with the set behind, small worried faces (§4.4).
3. **Too dark and too cold** [measured]: warm pixels 11–28% against 77%, mean R−B −15…+12 against +74 (§7). 45–50% of the pixels darker than luma 40, against 21%, and 71% of shots more than 30% dark, against 32%.
   Large navy or black areas (L01_2, L03_1, L17_2, L30_2, L31_2). → Customs and party by day. At night keep readable mid-tones:
   a lit cobble pool, warm windows, a warm key on every face, a sky lifted to mid-navy. Check the dark-pixel median ≤ 25% on the preview
   contact sheet.
4. **Static actors; the camera did all the moving** [inferred]. About 25% of shots had a character mid-action, against 75%. Arms were at
   the sides near a T-pose (L08_0, L12_1, L22_1, L28_0). There were too many backs to camera (L08_1, L27_1, L30_0, L36_1), and the
   action was shown tiny in wides and top-downs (L09_2, L10_1, L11_0, L19_0, L41_2). → §4.1–4.5.
5. **Full-screen graphic cards and prop-only shots** [inferred]: the "380 steps" card (L18_3), notebook cards (L17_3, L20_1, L41_1) and
   about 30 prop or text shots of 118, against 19 of 115. → Text only in the world; a hand in every prop shot; at most 10 watch
   inserts.
6. **Few foreground occluders** [inferred]: about 15%, against 45%. → Counter edge, lamp, sleeve, muntins, door frame, lamppost
   (§2.2).
7. **No mass crowd** [inferred]: small distant clusters (L03_1, L04_1, L13_0), never a wall of faces into the lens. → H5 and H5d.
8. **Weak scale contrast** [inferred]: low shots of the clock pole but no small humans under a big thing. → H2 dutch over small heads,
   Hollow's hand over tiny Moss, H4r with Hollow looming.
9. **Too many crashes and over-wide pans** [measured on our shotlist, not on video #2's render]: the current video #3 shotlist has
   18 crash cues (15% of 121, against 5%) and pans up to 25° (more than a frame width at fov 38). → 3 crashes + 3 fast linear pushes,
   pans of 3–12°.
10. **Cutting too uniform** [measured]: the shotlist has 121 sub-shots, a mean of 1.18 s and a median of 1.10 s. → Median 1.3 s,
    clustered shorts, four fast-fast-HOLD holds, a slow ending (§3).

## 7. Look: grade, light, captions, inserts (added by the critic)

1. **Grade = golden hour, everywhere** [measured warmth; the rest inferred]. 77% of reference pixels are warm (R > B + 25), mean R−B
   +74. Low sun from one side, long warm shadows that stay brown (not black), cream walls and orange roofs, blue sky with big lit
   cumulus. Interiors are warm wood and cream with a hanging lamp (r049, r113–r120). There is **no true night exterior** in the 115
   stills; lit windows appear in daylight. Our story is at night (11 pm–midnight), so treat night like the reference's sunset:
   - sky dusk-blue to violet with clouds lit from below by the town, never black, never a star field;
   - lantern and shop-window pools large enough to cover 40–60% of every night frame, warm amber (≈ #ffb060);
   - every interior shot warm (the shop is our main night set);
   - check on the preview contact sheet: warm pixels ≥ 60%, dark pixels median ≤ 25%.
2. **Softness** [inferred]: highlights bloom slightly (windows, sun on walls); there is mild softness or depth of field on FG
   occluders (the tower edge in E, the OTS heads in r049/r120). No film grain, no vignette that reads, no letterbox.
3. **Captions** [measured on the stills]: one word at a time, white, heavy rounded sans with a dark outline and a soft drop shadow,
   centred, caption centre at **≈ 70% of the frame height** (y ≈ 205 of 293; `lake/docs/FORMAT.md` says 66%, use 70%), cap
   height ≈ 4% of the frame height, a long word ≈ 45–50% of the width. Lower case except at sentence starts and names ("Learned",
   "Friday", "Saturday"); numbers as digits with separators ("2,114", "40", "41"). Nothing else is overlaid.
4. **Ignore the player UI**: the pause, volume, CC and fullscreen icons along the top of every still come from the screen recording.
   They are not part of the style.
5. **Inserts are in-world** [inferred]: the town sign "2,114 → 41" shown three times in one locked framing behind a wooden fence
   (r095–r097: the number changes, nothing else does), and the "NO DOGS / ORDER OF THE TOWN" sign (r102). No graphic cards, arrows,
   split screens, icons, maps or diagrams in any still. Our watch digits, ledger pages, name plates and the "12" card follow this.
6. **Scale is the spectacle** [inferred]: 38 of 115 stills (33%) put tiny people against a huge thing made of people: the C giant hand
   over tiny heads (11), the F top-down view along the tower (12), the G giant WIDE (6), giant body-part CUs and low angles (5: r081–r084,
   r087) and r019, r058, r091, r092. Our equivalents are the clock wall over small heads (H2), Hollow's looming shoulder (H4r, 47a), his
   hand over Moss (4b) and the queue from above (H6). Give each of them the room (WIDE, wide lens) the reference gives its giant.

## Open checks for the implementer (cannot be settled from stills)
- The sign of `pan` and `roll` in a rendered still. A reference pan R is content flowing left, which should be `pan` < 0 and
  `roll` < 0.
- The base framing of each HOME setup. Render one still each and keep it locked once it is approved.
- The 8 micro-segments of 1–10 frames (§ source caveats): flashes or detector noise? Unknown, so the white flash frames are optional.
- Animation speed: the reference's walk and run look like standard Roblox clips at full speed [inferred from poses]. Do not slow them
  below 0.85, except for Hollow at 0.7.
