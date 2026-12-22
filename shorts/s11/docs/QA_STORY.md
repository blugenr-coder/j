# QA_STORY - s11 "Rainy Mia", read by a first-time viewer

Pass date: 2026-12-22, about 02:30 UTC. Line numbers are 0-based, as in lines.json and build/timing.json. SCRIPT.md counts
from 1, so line 21 here is SCRIPT #22. Acts: act1 = lines 0-12, act2 = 13-25, act3 = 26-38.
(This file replaces the s8 QA_STORY.md that came over with the fork.)

The voice is still the Piper placeholder (build/voice.wav + build/timing.json, docs/VOICE_11.md). No audio was listened to and
no 1080 render was made.

**State at the time of the pass:** act1 and act2 were being written by their authors while I worked (act1.js saved 02:20,
act2.js 02:21, and the act2 author was still rendering checks at 02:25). **act3.js is still the setup STUB**: every line from 26
to 38 is Daniel standing in the town square under a sunset look. So the twist, the climax, the found-her beat and the
callback do not exist on screen yet. They cannot be fixed with a small edit; the act3 author has to build them.

## Method
- Tool: `/tmp/claude-0/s/949951425115/scratchpad/s11/story/shoot.js` (a scratch copy of s10's QA shoot tool pointed at
  s11/src/page.js: the same page and scene code as the final render). It writes frames, the sub-shot, the camera position and
  each visible head's size.
- Stills at 15 / 50 / 85 % of all 39 lines (117 stills, 540x960): `.../s11/story/r0/`. Contact sheets with each cell labelled
  with the word being spoken at that instant (PIL + DejaVuSans-Bold): `.../s11/story/r0_s_0.jpg` (lines 0-6), `r0_s_7.jpg`
  (7-12), `r0_s_13.jpg` (13-19), `r0_s_20.jpg` (20-25), `r0_s_26.jpg` (26-32), `r0_s_33.jpg` (33-38).
- 6 fps strips of the lines that looked wrong: `strip_L07.jpg`, `strip_L21.jpg` (before), `after_L21.jpg`. Full-size crops:
  `z1.jpg`..`z4.jpg` (z4 = after the fixes, lines 13, 14, 21).
- Page errors: 0 in every run (6 warnings, the same as before my edits).

## Fixes (2, both in act2.js, both marked `QA_STORY`)
1. **Line 21 "Nothing. Not one cloud over the field."** The camera passed through Dad's head: at 15 % the frame was a black head
   filling the screen (an unreadable, dark frame), and through the whole line the camera slid about 8 m sideways and the
   pull-back on "field" never showed the searchers. The cause: the POV's look point was 50 m out (`L(6, 3.2, -50)`), and the
   always-on drift orbits the camera around L, so 0.1 frame-widths/s became metres. The fix puts L on the **same ray** 8 m out
   (`L(9.68, 4.76, -6.51)`): the framing at the start is the same, the drift is about a metre, nothing goes through a head, and
   "field" now pulls back to Daniel and Mom on the hay-bale stack, as the shot was designed to do. Before: `strip_L21.jpg`; after:
   `after_L21.jpg`.
2. **Lines 13-14 "Not one drop." / "I didn't notice."** Mia's face for 'sad' is her cast plan's crying face with tear streaks.
   With no cloud over her, a crying face breaks the one rule on the exact line that says she did not rain, and it gives away the
   plant (she is holding it in). Both lines now use `f_c_sad` (a frown, no tears). After: `z4.jpg` (frames 1-3).

## Line by line (what a first-time viewer sees)
| Line | Reads? | Notes |
|---|---|---|
| 0 rule | yes | Daniel in frame 1, a crying kid with a cloud raining only on her; Daniel beside her stays dry ("only on you"). |
| 1 wedding / onion farmer | mostly | Umbrellas under the clouds read. The farmer's raincoat and his own drizzle read, but the onions read as eggs or balloons, and the stall says TREATS. Minor (act1). |
| 2 Kyle's thunder | yes | One thundercloud with a lightning flash over the team only. |
| 3 lost kid | yes | Cloud over the clothes rack, the guard walks to it. The plant for the climax is clear. |
| 4 just look up | yes | A street with small clouds over a few people. |
| 5 Daniel, driest kid | yes | Clear sky, crash-in on "town". |
| 6 Mia cries at everything | yes | Couch, cloud, rain. |
| 7 juice / songs / dog food | yes | Three set-ups read. At 85 % the frame is mid-whip (stairs, empty), then lands on Mia wailing under the downpour; it is a 0.2 s transition, not a wrong aim. The TV ad holds 0.5 s without Mia. |
| 8 duck umbrella | yes | |
| 9 "Rainy Mia" | yes | Daniel beside her under the umbrella. |
| 10 "Brave kids don't rain" | yes | Her cloud fades as she takes it in. |
| 11 bike, knee | partly | The bike ride reads; at 85 % ("knee") the crash-in is on her back and shoulder, the knee is not seen until line 12 (the red scrape on her knee is visible there). Minor (act1). |
| 12 lip / whisper | yes | A grey wisp at 15 %, gone by 50 %. Her brave face (c_brave) reads as a determined grin rather than a bitten lip; it still reads as "holding it in". |
| 13 not one drop | yes (fixed) | No tears now. The high angle hides the sky above her, so "no cloud" is told by line 12's vanishing wisp, not by this frame. Could be better with sky in frame (act2). |
| 14 good job / didn't notice | yes (fixed) | Daniel walks past on his phone; her face drops to a frown. |
| 15 fall fair / corn maze | mostly | The fair and the corn read; no GIANT CORN MAZE sign was seen at these three instants. |
| 16 let go / corn dog | yes | |
| 17 she was gone | yes | The empty spot, then the corn. |
| 18 sun going down | yes | Bright and warm. |
| 19 hay bales, looking | yes | Family on the bales, scanning. |
| 20 "She'd be pouring" | mostly | The imagined insert's cloud is white-grey and its rain is thin, so "pouring" is weak. Minor (act2). |
| 21 not one cloud | yes (fixed) | See fix 1. |
| 22 Dad: maybe not scared | yes | |
| 23 six, alone in the corn | yes | Mia alone in a row of corn. |
| 24 orange, then pink | yes | |
| 25 maze man | yes | The sky is still pink. |
| 26-38 | **NO** | act3 is the stub: Daniel in the town square for every line. Nothing of the twist (26-28: her knee, being brave because of him, "no cloud because of me"), the climb and yell (29-30), the cloud popping up (32), the run, Mia found, the hug, his own cloud (33-36), the two clouds (37) or Rainy Danny (38) is on screen. |

## The five story beats
- **Rule:** reads (line 0, then four gags 1-4).
- **Plant:** reads. "Lost kids are easy to find" (3) is clear; the knee and "Not one drop" (11-13) read now that her face has no tears.
- **Crisis:** reads (15-25): she is gone into the corn, everyone looks for a cloud, there is none, the sky turns pink.
- **Twist:** NOT on screen (act3 stub).
- **Callback:** NOT on screen (act3 stub).

## Not done
- act3 (26-38) is not built, so the twist, climax and callback cannot be QA'd. Re-run this pass when act3 exists.
- act1 and act2 were being edited during the pass; my stills are of those versions. The minor notes above (onion props, the knee
  at line 11, the sky in line 13, the weak "pouring" insert, the maze sign) were left to the act authors, not changed.
- Act1 had no fix from me.
