# VOICE_12: the narration of #12 "You Go, I Go" is a PLACEHOLDER (Piper), NOT the user's voice

The user has NOT recorded #12 yet. Until they do, `build/voice.wav` + `build/timing.json` are a local Piper read made with
`src/voice_draft.py` (the s8 / s11 draft route), so the whole pipeline (stills, clips, sound cues, the cut on words) can run.
Do not judge delivery, pauses or emotion from it; do not publish anything with it.

## What it is
- Text: `lines.json` (42 lines, 398 words, copied unchanged from `stories/r7/y_1/lines.json`); pauses: `pauses.json` (same source).
- Voice: Piper `voices/en_US-ryan-high.onnx` (offline, `voices -> /home/user/j/shorts/lake/voices`), `LS=0.63` (length scale),
  short-sentence runs x1.3, comma pieces x1.35, sentence gap 0.36 s, comma 0.30 s, line gap 0.36 s + the story's pauses, no atempo.
- Word times: faster-whisper small.en (offline cache), then `src/align_words.py` (the script's spelling on every word). The
  Whisper name prompt was changed for this story: "Daniel, Mia, Mom, Dad, Lake Night, the mayor, purple crayon, slip, bowl, lantern, oar."
- Result: **117.39 s of voice, timing total 118.0 s (the engine adds CAM.tail: timeline 118.49 s), 398 words, 202 wpm overall
  (203 wpm over the voice)**. Every line has `src: 'piper'`; every line's word count matches lines.json.
- The end of the file: Piper's last word ("Nobody.") stopped mid-decay at the -45 dB trim, so `voice_draft.py` now fades the
  last 25 ms and appends the 0.6 s TAIL of silence (s12 change; the timing is unchanged).
- Pace tries (kept in /tmp/claude-0/s/949951425115/scratchpad/s12/setup/): LS 0.55 -> 216 wpm (voice_ls055/), LS 0.60 -> 207 wpm
  (voice_ls060/), LS 0.63 -> 202 wpm (installed). Copies of the installed one: `build/voice_piper.wav`, `build/timing_piper.json`.
- Remake: `VOICE=draft ./build.sh draft` or `LS=0.63 python3 src/voice_draft.py` (about 5 min on 2 cores; cached per sentence).

## When the user records it
The user reads `stories/r7/y_1/ELEVENLABS.txt` in ElevenLabs (one generation, ~1:50, the bracketed v3 tags are not spoken).
Then follow `src/retime_user_voice.md` (s12 version): `src/transcribe.py` -> `src/cut_user_voice.py` -> `src/voice_user.py`
(`VOICE=user ./build.sh draft`) -> `src/align_words.py`. Every shot keys on words / line fractions, so the edit follows the new
timing. Expect the user's read to be slower than Piper (their #8 / #11 reads: ~203 wpm), so lengths will move a little.
Never use ElevenLabs / Roblox credentials from here: the user exports the audio file themselves.
