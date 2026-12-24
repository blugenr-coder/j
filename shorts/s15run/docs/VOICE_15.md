# Voice #15 ("Never Stop Running")
The narration is the USER'S OWN RECORDING, installed the s13 / s14 way (src/retime_user_voice.md, s14 docs/VOICE_14.md).
**One known gap:** the recording ends after "In this town, we still run." (line 41). The last sentence of line 41,
**"But only toward each other."**, was NOT recorded. It is a clearly marked Piper placeholder segment, **TO BE REPLACED** when
the user sends it (how: section "Replacing the tail" below). Every other word is the user's voice.

## Source
- `/tmp/claude-0/s/949951425115/scratchpad/s15voice/user/{src.wav,tr.json}` (README there): 141.5 s, 44.1 kHz mono, Whisper
  word transcript. Copied to `build/user/src.wav`, `build/user/tr.json`.

## Steps run (from the project root)
1. Piper placeholder (base timing + fallback for voice_user.py, and the source of the line-41 tail):
   `python3 src/voice_draft.py` (header + Whisper name prompt updated for #15; also src/transcribe.py's prompt) ->
   build/voice.wav + build/timing.json (42 lines, 135.61 s of voice, 450 words, 199 wpm) and build/lines/pNN.wav.
   Kept ONLY for reference in `build/piper_backup/` (never restore it, never ship it). Log:
   `/tmp/claude-0/s/949951425115/scratchpad/s15run/setup/voice_draft.log`.
2. `cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json` -> cuts.json (42 entries) + **partial.json**
   `{"41": {"user": "Now our houses don't have wheels. In this town, we still run.", "missing": "But only toward each other."}}`.
   cut_user_voice.py changes (s15):
   - alias `too -> two` in words_of() (Whisper writes "Too short" for the whistle's "Two short", lines 10 / 21; the script has
     no "too", so align_words.py, which reuses words_of(), is unaffected);
   - a line that is not found whole is matched on its longest run of leading sentences; the rest goes to partial.json.
3. `TEMPO=1.05 python3 src/voice_user.py` -> build/user/voice.wav + timing.json. voice_user.py changes (s15):
   - partial.json: line 41 = the user's audio for the recorded part, then 0.36 s, then ONLY the 5 missing words cut out of
     the Piper line build/lines/p41.wav (at Piper's own exact sentence pause before "But"). The timing entry stays ONE line
     (`i: 41, src: 'user'`) and carries
     `placeholder_tail: {text: 'But only toward each other.', s: 139.152, e: 140.23, word0: 12, src: 'piper_placeholder', note: 'NOT RECORDED ... TO BE REPLACED ...'}`
     (word0 = index of "But" in the line's words). Line 41 is not split into two entries, because the engine keys shots and
     captions on the 42 line indices of lines.json.
   - line boundaries: a 50 ms gap is often a stop closure INSIDE a word ("back" = ba..k, "blue" = b..lue). The first listen check
     heard "whistled back. Back." and "turned blue. Blue.": the next line's start had snapped back into the previous word. Fix:
     a line ends at the first 100 ms silence when there is one before the next word, and a line never starts before the end of
     the word before it. After the fix: no overlapping cuts except 3 x 20 ms of silence (lines 6/7, 12/13, 29/30, all < -64 dB).
4. `cp build/user/voice.wav build/user/timing.json build/` and `python3 src/align_words.py build/timing.json` (aligned 42
   lines, no "not heard" words).

## Result
- `build/voice.wav` 140.38 s (mean -17.3 dB, peak -1.5 dB); `build/timing.json` total **141.201 s** (render_range reports the
  timeline as 141.20 s); 42 entries, every one `src == 'user'`; line 41 also has the marked `placeholder_tail` (139.15-140.23 s).
  450 words, 191 wpm; every line's words equal lines.json word for word (0 mismatched lines).
- Listen check: build/voice.wav re-transcribed with faster-whisper small.en (src/transcribe.py) against lines.json:
  **99.8 % word match** (451 script tokens, 451 heard, 450 matched; the only difference: "cloud sank" heard as "clouds sank").
  Transcript: `/tmp/claude-0/s/949951425115/scratchpad/s15run/setup/listen_tr.json` (+ listen.txt).
- Line starts (s): 0 0.14 | 1 4.43 | 2 7.78 | 3 12.02 | 4 16.41 | 5 21.09 | 6 23.21 | 7 26.09 | 8 30.66 | 9 34.22 | 10 38.54 |
  11 42.76 | 12 44.64 | 13 48.51 | 14 51.63 | 15 53.62 | 16 56.11 | 17 57.14 | 18 60.49 | 19 63.89 | 20 65.75 | 21 69.33 |
  22 71.82 | 23 73.76 | 24 78.04 | 25 79.24 | 26 82.16 | 27 85.09 | 28 88.57 | 29 91.60 | 30 95.77 | 31 97.50 | 32 100.04 |
  33 103.48 | 34 106.56 | 35 110.97 | 36 114.80 | 37 119.83 | 38 124.80 | 39 127.79 | 40 129.99 | 41 135.58 (full word table:
  build/timing.json). Words to key on that came out right: 10 / 21 "two short, one long", 16 "MIA!" 55.91, 24 "Grandpa." 77.91,
  33 "STOP!" 105.24.

## Re-cut
`VOICE=user ./build.sh draft` (TEMPO=1.05 in build.sh) re-runs step 3 + 4 from build/user/{cuts,partial}.json. Re-run step 2
first if tr.json changes. DO NOT run `VOICE=draft` unless you mean to remake the Piper base: it overwrites build/voice.wav (then
re-run `VOICE=user`). build/lines/p41.wav must exist for the tail.

## Replacing the tail (when the user sends "But only toward each other.")
Append the new take to the recording (or record line 41 whole) and re-transcribe:
`ffmpeg -i build/user/src.wav -i new_take.wav -filter_complex "[0][1]concat=n=2:v=0:a=1" -ac 1 -ar 44100 build/user/src2.wav`,
move it over src.wav, `HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json`, then step 2 (partial.json
becomes `{}` once the line is found whole; if only the tail sentence is appended, the whole-line match runs across the join and
voice_user.py keeps line 41 as ONE range with the join's silence uncut: keep the silence at the join ~0.4 s, and check
cuts.json[41]), then `VOICE=user ./build.sh ...`. Check `placeholder_tail` is gone from build/timing.json.
Shots keyed on line 41's words keep working (word-keyed, not seconds).

## Tail replaced (21:20 UTC)
The user sent the missing sentence. build/user/src.wav = original up to 139.40 s + "In this town, we still run, but only toward each other." from the second take (scratchpad s15voice/user/src_full.wav). partial.json is {}, 42/42 user lines, no placeholder_tail, total 141.133 s. The tail re-transcribes as "In this town, we still run, but only toward each other." Old partial install kept in build/user_partial_bak/.
