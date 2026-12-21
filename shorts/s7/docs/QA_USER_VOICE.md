# QA: the edit on the user's own voice (s7 "The Claw", retime_user_voice.md step 6)

Voice: the user's recording, cut and timed (52/52 lines `src: 'user'`, TEMPO 1.05). The look, the cameras (PULL 1, same fovs) and the
editing were not touched. The only file changed is `src/voice_user.py` (one cut bug, below).

## 1. Voice (build/voice.wav)

- **Fixed: 4 lines began with the end of the line before** (7 "Me?", 16 "Mom looked", 27 "It came", 48 "She climbed").
  Whisper glued each line's first word onto the previous word ("lift. Me?", "two. It"), so there was no silence before the cut start.
  `snap()` then fell back to 0.05 s *before* that point, so each line opened on a 0.13-0.17 s piece of the previous last word
  ("...Try two. -oo. It came...": at -31 dB in line 27, at -38 dB in line 48). The same audio was heard twice.
  Fix in `src/voice_user.py`: when no silence is found before a line's start, the cut moves forward into the real gap after it.
  The fix only applies before the first word's end. A word's start is never put before its cut. Every one of the 4 starts now falls
  exactly on the previous line's end (28.22, 55.99, 84.47, 141.92 s in the source), so nothing is repeated. The other 48 cuts did not change.
  Re-ran step 5: `TEMPO=1.05 python3 src/voice_user.py`, copied voice + timing, then `align_words.py` (no "not heard" words).
- After: build/voice.wav **142.43 s** (timing total **143.25 s**, including the 0.8 s tail), 0.59 s shorter than before the fix
  (143.02 / 143.84). 3.7 words/s. Peak -1.5 dBFS.
- Every one of the 52 line cuts was checked against the source energy and tr.json. No cut lands inside speech (all start/end cuts are in the -55 to -120 dB
  range), and no line starts on a fragment of another line (checked on the output too).
- Non-story audio: the recording's 152-316 s is digital silence (plus Whisper's invented "watching!" at 316 s). None of it is cut in.
  A fresh Whisper pass over build/voice.wav reads the whole story once, from "In this town" to "This year, it got a hoodie.", with
  nothing doubled or extra.

## 2. Shots on their words (all 52 lines, FRAC 0.2 / 0.5 / 0.8, 540x960)

Sheets: `docs/qa_user_voice/sheet_01..09.jpg`. Each frame is labelled with the time and the word heard then. Every shot still shows its line at the time
it is said. The look matches out/s7_final_sheet.jpg. Page errors **0** on every load (stills, 3 range clips, measure). The warnings are only the
SwiftShader "GPU stall" notes and the cue report. No `no shot for line`, no `cut word missing`. A static check of every
literal `wd('…')`, sub-shot `at:`/`crashAt:` and cue word key against build/timing.json finds **0 missing keyed words**.

Captions use the script words on the recorded times. Two words differ from the read: line 5 "moms smear" (heard "Mom smeared") and line 10
"in tiny hoodies" (heard "and tiny hoodies"). Each caption word shows on its spoken word and means the same, so they were kept: line 5's
cut keys on 'moms' and its squeak on 'smear', and both are present.

## 3. Busy action (range clips 360x640 24 fps, strips at 5-6 fps: `docs/qa_user_voice/strip_*.jpg`)

- Try 1: the white flash on "CLINK" (66.0), the claw on "backpack" (70.0), Kyle lifted on "lifted". He wobbles, falls and lands on "SPLASH" (75.4).
- Try 2: CLINK flash on "CLINK", TRY 2 on "Try", the claw comes down to Mia on "straight down", squeezes on "squeezed" and slides off on "slid right off".
- Try 3: LAST TRY on "Last", the shadow slides over Kyle and Mia on their names, Daniel on "On me". He is grabbed on "hood", his sneakers lift on "feet left", "Mom" shows Mom.
- The escape: Mia "ARMS UP" on her words, the bears' arms up on "Arms up", Daniel's arms go up on "threw my arms". He slides out on "slid … out" (117.3-118.1, no face through the hoodie), then SPLASH on "SPLASH" (118.8) and the empty hoodie on "The claw went".
- Left as authored: in 25 Kyle keeps shaking in the claw through "dropped him. Too heavy!". The fall is authored as at most 0.72 s, landing on
  SPLASH, and the user's pause before SPLASH is longer than Piper's. So he drops after "Too heavy!" and lands exactly on "SPLASH".

## 4. Head size (docs/ENGINE.md "Zoomed-out camera")

measure.js + head_size.py on the new timing: main head median **13.0 %**, max 19.9 %, 0 % over 20 %, no sub-shot over 20 %. Daniel median
12.7 % (p10 5.7, p90 15.3). These are the same numbers as the approved QA_LOOK pass (13.0 / 19.9 / Daniel 12.6).

## 5. Sound cues (events from the new timing)

Object sounds are on their words: CLINK x3 on "CLINK", clink on "quarter", the clamp on "backpack" / "squeezed" / "hood",
SPLASH x2 on "SPLASH", zip on "zipped", the squeak + slide on "squirted", clap on "clapped", buzzer on "won one", moo on "cow", whines on the lifts.
Compared with the Piper events, every cue keeps its word. The small differences are only the user's longer words, plus one more footstep in line 9.
Cue report unchanged: 6 of 98 object cues not placed (15 rumble, 19 rumble, 21 gasp, 30 gasp, 32 rattle, 35 scream), the same as approved.

## 6. Daniel in the tee (42-49)

`docs/qa_user_voice/tee.jpg`: the chin blob is gone, and his glasses show in every tee frame where his face shows (43, 47, 48, 49).

Not done here: the final render (`./build.sh final` -> out/s7_final.mp4). It is still the Piper version.
