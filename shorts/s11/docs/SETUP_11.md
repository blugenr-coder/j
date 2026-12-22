# s11 setup ("Rainy Mia", video #11)

Project: `/home/user/j/shorts/s11`, a fork of `/home/user/j/shorts/s8` (video #8, the r8 engine). Story:
`/home/user/j/shorts/stories/r6/g_1` (SCRIPT.md, lines.json, pauses.json): the words do not change.

## 1. What was copied
- Everything in s8 except `build/`, `out/` and the `docs/qa_*` image folders (qa_look, qa_story, qa_style_r8), with `cp -a`
  (symlinks kept as symlinks: `node_modules -> lake/node_modules`, `voices -> lake/voices`, and many `assets/*.glb`
  -> lake / boat2 / s7 assets). **Before changing an asset that is a symlink, copy it into s11/assets and replace the
  link** (`ls -la assets/<name>.glb`), so the originals are never edited.
- `music/user_bg.wav` (the user's music) and `fonts/` came with the copy. Empty `build/` and `out/` created.
- The s8 docs (ENGINE_R8.md, LENS_R8.md, LOOK_R8.md, shotlist_r8.md, QA_STYLE_R8.md, ASSETS.md, ...) are copied as the
  engine reference; they still describe #8's story (Mia's Guards) and its sets.
- `lines.json` and `pauses.json` now are the story's (`stories/r6/g_1`), 39 lines, 376 words.

## 2. Voice (placeholder): see docs/VOICE_11.md
`build/voice.wav`, `build/timing.json` (aligned words): Piper, 112.23 s of voice, 376 words, 201 wpm.
`src/voice_user.py`, `src/retime_user_voice.md` (updated for s11), `src/transcribe.py`, `src/cut_user_voice.py` kept for
the user's recording.

## 3. Story files (stubs)
- `web/story/act1.js` (lines 0-12), `act2.js` (13-25), `act3.js` (26-38): SETUP STUBS through the new `web/story/stub.js`:
  one shot per line, Daniel standing in one of s8's existing sets, an r8 sub-shot (fov 85, head ~9 %, eased orbit + drift).
  Town lines: the cobbled square at world (0, 0, 15) under the `day` look (lines 0-5, 8, 11-17, 38) or `sunset`
  (18-37); living-room lines 6, 7, 9, 10: FRAMES.LIV under `a1day`. Nothing in them is meant to survive.
- `web/story/cues.js`: stub that only maps the ambience to beds src/audio.py knows (`day` / `dusk` / `house_day`);
  the engine still writes footsteps, beds and the r8 cut thumps.
- `web/story/placeholder.js` (s8's old fov-40 placeholder) removed (nothing imports it).
- `web/story/sets.js` is s8's, unchanged: it still builds s8's town, upstairs, living room and kitchen and casts dan, mia
  (av2_sophie), mom, dad, nbr. The design agent replaces s8's sets / cast with #11's (fair, corn maze, Kyle, maze man...).
- The s8 originals of the replaced story files are kept for reference in s8 itself (`/home/user/j/shorts/s8/web/story/`)
  and in `/tmp/claude-0/s/949951425115/scratchpad/s11/setup/s8_story_orig/`.
- `build.sh`: header and output names changed to s11 (`out/s11_draft.mp4` / `out/s11_final.mp4`). Nothing else changed in
  `web/scene.js`, `src/render*.js`, `src/page.js` (it still serves the project as http://s8.local/ inside Playwright; that
  host name is only a route label, the files come from s11 via __dirname) or `src/audio.py`.

## 4. Verified
- `STILLS=<dir> FRAC=0.5 node src/render.js stills 540 960`: all 39 lines render, **page errors 0** (4 warnings, all
  SwiftShader "GPU stall due to ReadPixels"), mean luma 82-121 per still. Contact sheet:
  `/tmp/claude-0/s/949951425115/scratchpad/s11/setup/stills_all/contact.jpg`.
- `T0=0 T1=3 node src/render_range.js video 360 640 24` -> build/preview.mp4, page errors 0 (audio mix ran).

## 5. Not done here (for the next parts)
- No #11 sets, cast, props, VFX (personal rain clouds), shots or sound design: the acts are stubs.
- s8's sets.js still loads all of #8's GLBs (slow boot, unused).
- The s8 docs are not rewritten for #11.
