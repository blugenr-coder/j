# #10 voice: THE USER'S OWN RECORDING (not a placeholder)

The user recorded #10 (ElevenLabs) on 2026-12-21, 21:07 UTC. It was installed by the lead after the setup step:

- source: `build/user_in/voice_raw.mp4` -> `build/user/src.wav` (144.1 s raw)
- `build/user/tr.json` (Whisper; "chess board" merged into "chessboard"), `build/user/cuts.json`: all 39 lines found
- `TEMPO=1.05 python3 src/voice_user.py` -> `build/voice.wav`, `build/timing.json` (every line `src: 'user'`), then `src/align_words.py`
- Piper placeholder kept as `build/voice_piper.wav`, `build/timing_piper.json`

RULES for every agent: use `build/voice.wav` and `build/timing.json` as they are. NEVER regenerate Piper, never run voice_draft/tts scripts, never overwrite voice.wav or timing.json. Wherever a prompt says "placeholder voice", read it as "the user's voice". Key cuts and camera beats on the words in timing.json.

Small reading differences from the script (captions use the script words on the user's timing): "a grey cloud past Last Street" is read "passed"; "Horsey" lower-case. No changes needed.
