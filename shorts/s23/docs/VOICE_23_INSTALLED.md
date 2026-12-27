# #23 voice: the USER'S REAL RECORDING is installed (2026-12-27 ~21:15 UTC)

build/voice.wav and build/timing.json are now the user's ElevenLabs recording (37/37 lines, total ~124.0 s),
NOT the Piper placeholder. Do not regenerate or restore the Piper voice. Piper copies: build/piper_timing/.
Source: build/user/ (src.wav trimmed 0.65-124.2 s of the upload, tr.json with the hook line spliced in
(Whisper skipped it), "bread" added at 118.90-119.38, "two"->"too", zero-length words widened by hand).
Key everything with W(line,'word') as before; nothing else changes.
