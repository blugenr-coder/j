# "In this town" Short format (approved by the user after video #1, the lake)

Reuse this format for every new video. **Only the story changes.**

## Fixed rules from the user
- **The main character is ALWAYS the same: Daniel** (`assets/rbx/av2_daniel.glb`, his face in `faces/`, glasses and blue hoodie).
  He is the first-person kid narrator in every video, and the stories are written for him.
- **The user records the voice LAST.** Order: approved story -> animation and edit timed with a provisional voice
  (`src/tts_edge.py`, same script) -> the user records -> `voice_user.py` re-times the user's voice to the same words -> final render.
  The cuts are tied to words, not seconds, so the edit carries over to the real voice.

## Pipeline (same commands)
1. Narration: the user records their own voice -> `build/user/src.wav` (+ `tr.json` from faster-whisper small.en).
   `src/cut_user_voice.py` maps the script's phrases onto the words -> `cuts.json`;
   `src/voice_user.py` cuts on real silences, clamps pauses (0.10-0.17 s inside a line, 0.18 s between lines),
   atempo 1.05, loudnorm -15 -> `build/voice.wav` + `build/timing.json`.
2. Animation: `web/scene.js` (three.js, rendered headless with Playwright + SwiftShader). Models in Blender (`src/models/*.py`),
   Roblox R6 avatars via `src/import_*.py` (`assets/rbx/`, gitignored), real R6 clips in `anims/r6.json`.
3. SFX + music: `src/audio.py`. The user's track in `music/user_bg.wav` (gitignored), looped with 2 s crossfades,
   ducked under the voice (1 - 0.55 * voice envelope), mix about -14.5 LUFS.
4. `./build.sh final` -> `out/lake_final.mp4` (1080x1920, 30 fps; about 70 min of render, ~0.8 s/frame).
   Quick preview: `T0=0 T1=15 node src/render_range.js video 360 640 24`.

## Editing grammar (measured on the reference video, 124 shots)
- Cuts on words: median 1.28 s per shot, 1-4 sub-shots per line.
- 77% linear push-ins (median +7% zoom, 10-20% common; crash zoom 30-75% only on story words).
- ~18% pans of 10-60% of the frame width with 1-3 degrees of roll; ~8% pull-outs. No handheld shake. Linear moves.
- Low angles, over-the-shoulder shots, top-down shots, long streets, walls of crowd faces.
- Captions: ONE word at a time, white, font weight 800, 0.085 x width, at 66% of the height. No persistent title.
- Warm golden-hour grade by day; night = moonlight + warm windows and lamps.
- Rule: if a sound comes from an object (e.g. the bell), that object is ON SCREEN when it sounds.

## Packaging
- Title: the script's title, "In This Town, Never ...", short.
- Description: 2 lines of hook without spoilers + a question for the comments + #shorts #inthistown #horrorstory #roblox.

## Story (what to improve: see docs/STORY_GUIDE.md)
