# VOICE_11: the narration of #11 "Rainy Mia" is the USER'S OWN VOICE

The user recorded #11 (ElevenLabs) on 2026-12-21 22:02 UTC. Installed automatically right after the setup step:
build/user_in/voice_raw.mp4 -> build/user/src.wav, tr.json, cuts.json -> src/voice_user.py (TEMPO 1.0) -> build/voice.wav + build/timing.json (src 'user'), then src/align_words.py.
The Piper placeholder is kept only as build/voice_piper.wav / build/timing_piper.json.
RULES for every agent: use build/voice.wav and build/timing.json as they are. NEVER regenerate Piper, never run voice_draft/tts scripts, never overwrite voice.wav/timing.json. Wherever a prompt says "placeholder voice", read it as "the user's voice".
The last line ends at "Now they call me Rainy Danny too." ("I don't mind." was not recorded; lines.json matches).
