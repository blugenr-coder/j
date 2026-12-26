# Voice #21 ("Never Stop Pushing")

## NOW: THE USER'S REAL RECORDING (installed in setup, 2026-12-26). There is no Piper placeholder in this project.
`build/voice.wav` (44.1 kHz mono, 146.32 s) + `build/timing.json` (total **147.143 s** = voice end + 0.8 s; last word "them." ends at
146.105 s). **37/37 lines `src: 'user'`**, 440 words. Every line's words == lines.json word for word (the script's spelling and
case, written by align_words.py). Pace: 440 words / 146.1 s = **3.01 words/s** (#20 3.20, #19 142.5 s, #18 142.6 s, #15 141.1 s).
This is the slowest read so far, so #21 is about 8 s longer than #20.
Every camera key, action and sound cue MUST still be keyed to words: `W(line, 'word', n)` on `E.TIMING.timing[i].words`, never
absolute seconds. A re-cut, a retake or a TEMPO change re-times everything.

## What was done (all from /home/user/j/shorts/s21push)
1. Source: `/tmp/claude-0/s/949951425115/scratchpad/s21voice/src.wav` (the user's take, silence trimmed, 44.1 kHz mono, 149.6 s)
   + `tr.json` (faster-whisper words, run before setup: 435/440 words matched; the misses were "grounds" for crowns, "great -great
   -grandpa" for Great-great-grandpa, and "gotta see" for "got a C"). Copied to `build/user/src.wav` and `build/user/tr.json`.
   Whisper's original is kept as `build/user/tr_whisper_orig.json`. All three sound words are in it: BOOM x4, CRACK x3, BONK.
   None had to be inserted.
2. Word onset fixes in `build/user/tr.json`, read off the 10 ms RMS of src.wav (src.wav seconds, before TEMPO). Whisper often
   pins a segment's first word late or gives it zero length:
   line 10 "Cheek" 47.26 -> 47.15; 13 "Boom!" 54.32-54.96 -> **54.72-55.17** (Whisper had started it in the silence after
   "slipped.") and "Notch" 55.68 -> 55.52; 14 "Cups," 58.96-58.96 -> 58.75-58.92; 21 "Now" 84.86 -> 84.71; 24 first "crack,"
   95.32 -> 95.21; 28 "I" 110.34-110.34 -> 110.71-110.80 and "ran" -> 110.80, "Stop" 112.20 -> 111.95 and "pushing!" -> 112.30;
   29 "Dad" 116.36 -> 116.21; 30 "Bonk!" 122.90-123.18 -> 122.83-123.06; 34 "And" 138.84 -> 138.68; 36 "Tag" 149.20 -> 149.05.
   The other BOOMs (19.18, 68.74, 80.76) and the 2nd and 3rd CRACK were already on their onsets.
3. `cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json` -> `cuts.json`: **lines 37, partial.json `{}`,
   0 NOT FOUND**. Every line's matched words == the script's normalised words (0 mismatches, checked).
   cut_user_voice.py keeps the s18 / s19 / s20 alias tables and adds an s21 table that runs after them:
   - boom / booms / bum / boum / thoom / voom / doom / whoom / vroom -> **boom**. s19 had mapped boom to thoom. Script and
     transcript both go through the same map, so either way works, but BOOM is its own word again.
   - bonked / bonks / bunk / bonnk / bong / boink / honk -> **bonk** (s20 had mapped bonk to bonked).
   - cracks / crak / krack / crac -> crack.
   - grounds / crowds / clowns -> **crowns**.
   - liners / leaders / leaner's / leeners / lieners / lenders -> **leaners**.
   - greatgreatgrandpa -> great great grandpa. Hyphens are split on both sides, so "great -great -grandpa" already equals the
     script's "Great-great-grandpa".
   - An s21 SEQ pass for multi-word mishearings, with the times shared evenly over the original span: "gotta see" / "got a see" /
     "gotta c" / "got to see" -> **got a c** (the script's "I got a C.").
4. `TEMPO=1.05 python3 src/voice_user.py` -> `build/user/voice.wav` + `timing.json` ("total 146.3s user lines 37 placeholder lines
   0"), then `cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json && python3 src/align_words.py
   build/timing.json` ("aligned 37 lines", no "not heard"). This is the same as `VOICE=user ./build.sh draft` without the render.
   voice_user.py has no story hacks: the line count comes from lines.json, and the s15 / s18 caption dedupes are gone (only a
   comment changed for #21).
5. Listen check: faster-whisper (src/transcribe.py with the #21 name prompt) on build/voice.wav vs lines.json: **441/442 normalised
   words = 99.8 %**. The only difference is "onto" heard as "on to" (line 28, the same audio). Transcript:
   `/tmp/claude-0/s/949951425115/scratchpad/s21push/setup/listen/listen.txt` + `tr.json` there.

## Notes for the act / sound parts
- W keys: `normW` = lower case, with everything except a-z, 0-9 and the apostrophe stripped:
  - `W(3, 'boom')`, `W(13, 'boom')`, `W(17, 'boom')`, `W(20, 'boom')`
  - `W(13, 'notch')`, `W(17, 'notch')`, `W(20, 'notch')`
  - `W(24, 'crack', 0|1|2)`, `W(30, 'bonk')`
  - `W(19, 'push')` and `W(19, 'harder')` (the quote mark is stripped), `W(28, 'stop')`, `W(28, 'pushing')`, `W(28, 'each')`
    (= "EACH OTHER!")
  - `W(7, 'greatgreatgrandpa')`: the hyphens vanish, so this is ONE token in timing.json.
  - `W(8, 'c')`, `W(0, 'leaners')`, `W(13, 'fingertip')`, `W(17, 'elbow')`, `W(20, 'jewel')`, `W(25, 'snapped')`,
    `W(32, 'sunshine')`, `W(35, 'hands')`, `W(36, 'tag')`, `W(6, "you'll")`, `W(22, "can't")`, `W(20, "grandma's")`,
    `W(16, "bakery's")`
- Short words (< 60 ms: do not key a beat on them): 1 "Gary" (Whisper gave it 20 ms; the real word runs into "took"), 1 "He",
  7 "So", 8 "I" (before "got a C"), 13 "A", 23 "So", 35 "we". The three tokens "got a C" share the 0.44 s span of Whisper's "gotta see" evenly, so
  key the report-card beat on `W(8, 'got')`, not on 'c'.
- Peak words (s; they WILL move if the voice is re-cut, so never type them in): 0 "Leaners" 3.67; 3 "crowns." 16.49 / "BOOM."
  18.60; 13 "BOOM." 51.29 / "Notch" 52.05 / "fingertip" 53.44; 16 "snapped." 64.60; 17 "BOOM." 65.38 / "Notch" 66.05 / "elbow"
  67.32; 19 "PUSH" 73.73 / "HARDER!" 73.85 / "split." 76.42; 20 "BOOM." 77.17 / "Notch" 77.95 / "jewel" 79.11; 24 "CRACK." 92.14 /
  92.67 / 93.28; 25 "snapped." 97.94; 28 "STOP" 109.18 / "PUSHING!" 109.51 / "EACH" 111.17; 30 "BONK." 119.99; 32 "sunshine."
  129.51; 35 "hands." 143.47; 36 "YOU" 145.02 / "Tag" 145.73.
- Line starts (s): 0 0.14 | 1 5.36 | 2 10.04 | 3 15.42 | 4 20.52 | 5 23.05 | 6 25.81 | 7 30.20 | 8 34.85 | 9 39.30 | 10 42.19 |
  11 45.04 | 12 48.25 | 13 51.27 | 14 55.36 | 15 59.11 | 16 61.69 | 17 65.33 | 18 69.07 | 19 72.77 | 20 77.14 | 21 81.17 |
  22 84.98 | 23 87.35 | 24 91.57 | 25 95.84 | 26 100.63 | 27 105.00 | 28 107.98 | 29 112.13 | 30 116.87 | 31 121.11 | 32 125.91 |
  33 131.28 | 34 135.71 | 35 138.52 | 36 144.54. THESE MOVE with a re-cut: never type them into a shot.
- Line 13 opens on BOOM 0.02 s after its start: the notch-one drop IS the cut. Line 30's BONK is followed by the 0.8 s pause from
  pauses.json (the silence SCRIPT.md asks for).
- Tags: tags.json marks 3, 11 and 22 whispers, 6 / 19 / 25 / 28 shouting, 8 / 34 laughs. As recorded, the user did not laugh on
  8 or 34 (no "haha" in Whisper's words), so there is nothing to restore.
- THE END: SCRIPT.md wants a 1.5 s hold on the laced stone hands after "Tag them." Engine TOTAL = max(timing total 147.143, last
  word end 146.105 + CAM.tail 1.7) = 147.81 s, which is only 1.7 s after "them.". Raise CAM.tail in sets.js if the hold + black
  need more (render_par.js / par_plan.py / par_measure.js count the same TOTAL).

## Re-cutting (a retake, a different TEMPO)
1. Put the new take in build/user/src.wav (44.1 kHz mono: `ffmpeg -y -i take.wav -ac 1 -ar 44100 build/user/src.wav`).
2. Transcribe: `HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json` (the #21 name prompt).
3. Check that the short shouted words (BOOM x4, CRACK x3, BONK) are in tr.json and that their onsets sit on the RMS onsets.
   Insert a missing one at its real time (s19chair/docs/VOICE_19.md step 4).
4. Run steps 3-4 above.
