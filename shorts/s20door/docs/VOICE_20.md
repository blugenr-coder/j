# Voice #20 ("I Was Too Big For The Door")

## NOW: THE USER'S REAL RECORDING (installed in setup, 2026-12-26). No Piper placeholder exists in this project.
`build/voice.wav` (44.1 kHz mono, 137.56 s) + `build/timing.json` (total **138.381 s** = voice end + 0.8 s; last word end 137.43 s),
**38/38 lines `src: 'user'`**, 440 words, every line's words == lines.json word for word (script spelling + case, from align_words.py).
Pace: 440 words / 137.4 s = **3.20 words/s** (#19 142.5 s, #18 142.6 s, #15 141.1 s, #13 139.6 s).
Every camera key / action / sound cue MUST still be keyed to words: `W(line, 'word', n)` on `E.TIMING.timing[i].words`, never
absolute seconds (a re-cut, a retake or a TEMPO change re-times everything).

## What was done (all from /home/user/j/shorts/s20door)
1. Source: `/tmp/claude-0/s/949951425115/scratchpad/s20voice/src.wav` (the user's take, silence trimmed, 44.1 kHz mono, 137.35 s)
   + `tr.json` (faster-whisper words, run before setup: 437/440 words matched; differences only "12" for twelve, "three quarter"
   for three-quarter, "roll" for role, and an extra "Haha," at 23.86 s). Copied to `build/user/src.wav`, `build/user/tr.json`.
2. Word-time fixes in `build/user/tr.json` (Whisper's original kept as `build/user/tr_whisper_orig.json`). Whisper pinned the first
   word of a segment late / zero-length; the real onsets were read off the 10 ms RMS of src.wav:
   "Above" (line 8) 27.50-27.50 -> 27.29-27.50; "Brick," (10) 38.78-38.84 -> 38.64-38.88; "Kyle" (10) 37.68 -> 37.56-37.74;
   "Full" (24) 84.84-84.90 -> 84.64-84.92 and "moon," 84.90 -> 84.92-85.18. (Times are src.wav seconds, before TEMPO.)
3. `cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json` -> `cuts.json`: **lines 38, partial.json `{}`,
   0 NOT FOUND**, and every line's matched words == the script's normalised words (0 mismatches, checked).
   cut_user_voice.py: the s18 + s19 alias tables kept; s20 additions: roll / rule -> role, threequarter -> three quarter,
   doorboy(s) -> door boy, bonk / bunked / banked / bonged / bonkt / bonkd -> bonked, pinged / pling / pings / pin / peng -> ping,
   stamper / stompa -> stomper, stampers / stompas / stompors -> stompers, kile / kyles / kail / kial / kylie / kai -> kyle, puf ->
   puff; JOIN ("stomp ers" / "stomp pers" -> stompers, "stomp er" -> stomper). "12" -> twelve needs nothing (the digit path:
   say(12)); "three quarter" == "three-quarter" (hyphens split on both sides).
4. `TEMPO=1.05 python3 src/voice_user.py` -> build/user/voice.wav + timing.json ("total 137.6s user lines 38 placeholder lines 0"),
   then `cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json && python3 src/align_words.py build/timing.json`
   ("aligned 38 lines", no "not heard"). = `VOICE=user ./build.sh draft` without the render.
   voice_user.py for #20 (no story hacks): the line count now comes from lines.json (there is no placeholder build/timing.json:
   a line without a cut / a partial line now fails with a clear assert instead of reading build/lines/pNN.wav); the s15-only
   "Sophie. Sophie." caption dedupe REMOVED (the s18 line-37 hack was already gone in s19).
5. Listen check: faster-whisper (src/transcribe.py, #20 name prompt) on build/voice.wav vs lines.json: **441/441 normalised words
   = 100 %** (transcript `/tmp/claude-0/s/949951425115/scratchpad/s20door/setup/listen/listen.txt` + tr.json).

## Notes for the act / sound parts
- THE LAUGH: the user laughed ("Haha," 0.5 s) right before line 7 "Brick kids are our wall." (tags.json gives line 7 `laughs`).
  The cut starts at "Brick", so the laugh is NOT in voice.wav. To put it back: in build/user/cuts.json set line 7's range start to
  23.86 (the laugh's src time), re-run step 4 (not tested). align_words.py writes only the script's tokens, so the extra "Haha,"
  gets no caption, but line 7's start moves 0.7 s earlier. Ask the user before changing it.
- Line 35 is tagged `laughs` but the user did not laugh there.
- Short words (< 60 ms, do not key a beat on them): 0 "the" (before Stompers), 9 "Mom", 16 "A" and "I", 22 "and", 23 "And",
  34 "And".
- W keys: `normW` = lower case, everything but a-z 0-9 and the apostrophe stripped: `W(11, 'bonked')`, `W(13, 'door')` (the
  shouted "DOOR!" is the 1st "door" of line 13), `W(18, 'ping')`, `W(27, 'run')`, `W(27, 'at')`, `W(30, 'fifth')`,
  `W(31, 'exploded')`, `W(32, 'grew')`, `W(32, 'crop')`, `W(21, 'threequarter')` (the hyphen vanishes), `W(30, "didn't")`,
  `W(9, "you'll")`, `W(36, "i'm")`.
- Peak words (s, they WILL move if the voice is re-cut: never type them in): 0 "Stompers" 5.91 / "mountain." 6.85; 1 "house." 9.48;
  3 "Boulders" 14.86; 8 "feet." 28.83; 11 "bonked" 40.88 / "top." 41.56; 13 "DOOR!" 46.83; 14 "mop." 51.99; 16 "Half" 55.62;
  18 "Ping." 64.50; 21 "footstep" 75.72; 22 "nails." 78.58 / "heartbeat." 81.04; 23 "shorter." 82.87; 24 "Full" 83.98;
  25 "shattered." 86.46; 27 "RUN!" 95.24 / "At" 96.53; 28 "huge." 100.73; 29 "feet." 104.06; 30 "FIFTH" 106.68;
  31 "exploded." 110.56; 32 "grew." 113.19 / "crop" 116.41; 33 "mountain." 119.74; 34 "ran." 122.65; 36 "wall." 129.26;
  37 "creaking." 136.93.
- Line starts (s): 0 0.14 | 1 7.73 | 2 11.88 | 3 13.72 | 4 15.89 | 5 18.05 | 6 20.52 | 7 23.44 | 8 26.26 | 9 31.26 | 10 35.73 |
  11 38.97 | 12 42.23 | 13 45.71 | 14 49.30 | 15 52.66 | 16 55.56 | 17 58.81 | 18 62.49 | 19 67.02 | 20 69.84 | 21 72.93 |
  22 77.63 | 23 81.86 | 24 83.97 | 25 86.14 | 26 90.78 | 27 93.74 | 28 97.35 | 29 101.64 | 30 106.47 | 31 110.29 | 32 112.91 |
  33 117.23 | 34 120.45 | 35 123.60 | 36 128.76 | 37 131.34. THESE MOVE with a re-cut: never type them into a shot.
- THE END: SCRIPT.md wants, after "...and it started creaking.", the nail PING + a 1 s hold on Mia's grin with no narration, then
  black. Engine TOTAL = max(timing total 138.381, last word end 137.43 + CAM.tail 1.7) = 139.13 s; raise CAM.tail in sets.js if
  the PING + hold + black need more (render_par.js / par_plan.py / par_measure.js count the same TOTAL).

## Re-cutting (a retake, a different TEMPO)
Put the new take in build/user/src.wav (44.1 kHz mono: `ffmpeg -y -i take.wav -ac 1 -ar 44100 build/user/src.wav`), transcribe
(`HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json`), check the short shouted words ("Ping.",
"DOOR!", "RUN!") are in tr.json (insert a missing one at its real time, see s19chair/docs/VOICE_19.md step 4), then steps 3-4.
