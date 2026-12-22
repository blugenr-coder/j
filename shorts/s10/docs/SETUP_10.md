# SETUP_10: the s10 fork ("The Last Street", video #10)

## Fork
* `/home/user/j/shorts/s10` = copy (`cp -a`, symlinks kept) of `/home/user/j/shorts/s8` minus `build/`, `out/` and
  `docs/qa_*` (qa_look, qa_story, qa_style_r8). `build/` and `out/` start empty. s8 itself was only read.
* Symlinks kept as in s8: `node_modules -> lake/node_modules`, `voices -> lake/voices`, `assets/rbx -> lake/assets/rbx`,
  `assets/rbx7 -> s7/assets/rbx7`, and many `assets/*.glb -> lake/ boat2/ ...`. **Copy a linked file before you change it
  and repoint the link** (otherwise you edit lake / boat2 / s7).
* `music/` (user_bg.wav) and `fonts/` copied. docs/ keeps s8's docs (ENGINE_R8, LENS_R8, LOOK_R8, shotlist_r8, ASSETS ...) as reference.
* `lines.json`, `pauses.json` = `stories/r5/q_1/` (39 lines, 419 words; not edited).
* `build.sh` writes `out/s10_<mode>.mp4`; `package.json` name s10. `src/page.js` still serves from `http://s8.local/` (an internal
  route name only, it serves THIS project's files).

## Voice
Piper placeholder: docs/VOICE_10.md (132.0 s voice, total 132.66 s, 191 wpm). `src/voice_draft.py`: header, NAMES (+Kyle) and
Whisper prompt changed for this story.

## Story stubs
* `web/story/stub.js` (new): `stubAct(E, [f0, f1])`, one plain shot per line: Daniel on the s8 town-square cobbles at (3, 0, 14.5)
  facing +Z, look `day`, lens fov 85 (CAM), head 8.5 %, default drift, angle alternating +-18 deg.
* `web/story/act1.js` lines 0-11, `act2.js` 12-16, `act3.js` 17-38: stubs calling stubAct.
* `web/story/cues.js`: empty dry / ambience / beats (engine footsteps, ambience bed and cut thumps still run).
* s8's real acts + cues + placeholder.js are kept for reference in `web/story/s8_orig/` (not imported).
* `web/story/sets.js` is still s8's (house, town, black floor, cast dan/mia/mom/dad/nbr; reset() keys some props on s8
  line numbers). The design step replaces the s8 sets/cast; engine helpers stay.

## Verified
* `STILLS=... SHOTS=0,5,13,17,25,38 FRAC=0.5 node src/render.js stills 540 960`: page errors 0 (4 SwiftShader
  "GPU stall" warnings), mean luma 101-108, Daniel with glasses, captions one word lower-case.
* `T0=0 T1=2 node src/render_range.js video 360 640 24`: page errors 0, build/preview.mp4 (timeline 133.06 s).
