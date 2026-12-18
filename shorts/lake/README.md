# In this town — "Never look at the lake after dark" (YouTube Short)

Vertical 3D short (1080x1920, 30 fps) in the "In this town…" format: blocky toy-like avatars,
one town, one rule, one kid who breaks it, word-by-word captions, high-pitched fast narration.

## Pipeline
| Step | Tool | File |
|---|---|---|
| 3D assets (avatars, houses, town hall, bridge, trees, props) | Blender 5.3 (`bpy`) -> GLB | `src/assets_blender.py` |
| Narration lines | vidIQ voice (final) or local Piper voice (draft) | `src/tts_draft.py` |
| High-pitch "toy" voice + timings | FFmpeg (asetrate x1.20, atempo 0.95) | `src/voice.py` |
| Animation, camera, reflections, captions | three.js (Reflector for lake and mirror) | `web/scene.js` |
| Rendering | headless Chromium (Playwright) -> FFmpeg | `src/render.js` |
| SFX + music, ducking, loudness (-14 LUFS) | NumPy/SciPy synthesis | `src/audio.py` |

```bash
./build.sh draft   # 540x960 preview (~7 min)
./build.sh final   # 1080x1920 (~30 min)
```
Setup: `pip install bpy==5.3.1 piper-tts scipy`, `npm install`, Piper voice
`en_US-ryan-high.onnx` in `voices/` (only for the draft voice).

## Swapping in the final voice
Put one audio file per script line in `build/lines/` named `00.mp3 … 32.mp3`
(same order as `lines.json`) and run `./build.sh final`. Shots, captions and sound
effects re-time themselves from the new line durations.

## Reflections
Characters tagged `reflOnly` exist only inside the water or mirror; `noRefl` ones never appear
there. That is how a reflection can disobey its person (shots 1, 4, 20, 27, 28, 32).
