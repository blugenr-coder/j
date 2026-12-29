#!/usr/bin/env bash
# s24 ("Get To The Bank", video #24) pipeline (forked from s23). Usage: ./build.sh [draft|final]
#   draft: 540x960 30 fps   final: 1080x1920 30 fps (the normal single-process renderer: src/render.js; the 1080 par-render
#   recipe is docs/FINAL_STEPS_22_ref.md)
# The narration in build/voice.wav + build/timing.json is the USER'S REAL RECORDING (docs/VOICE_24_INSTALLED.md): never replace it.
# Every shot / cue is word-keyed.
#   VOICE=draft ./build.sh ...   (#24: NEVER: it would overwrite the user's installed voice)
#   VOICE=user  ./build.sh ...   re-cut the user's recording first (build/user/src.wav + tr.json + cuts.json -> src/voice_user.py)
set -euo pipefail
cd "$(dirname "$0")"
MODE=${1:-draft}
if [ "${VOICE:-}" = draft ] && [ -f docs/VOICE_24_INSTALLED.md ]; then echo "refusing VOICE=draft: the user's recording is installed (docs/VOICE_24_INSTALLED.md)"; exit 1; fi
if [ "${VOICE:-}" = draft ]; then LS=${LS:-0.52} GAP=${GAP:-0.40} SENT=${SENT:-0.37} COMMA=${COMMA:-0.30} python3 src/voice_draft.py; fi
if [ "${VOICE:-}" = user ]; then
  TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json && python3 src/align_words.py build/timing.json && python3 src/widen_words.py build/timing.json
fi
[ -f build/voice.wav ] && [ -f build/timing.json ] || { echo "build/voice.wav + build/timing.json missing: VOICE=draft ./build.sh (placeholder) or VOICE=user (docs/VOICE_24_INSTALLED.md)"; exit 1; }
[ -f music/user_bg.wav ] || echo "warning: music/user_bg.wav missing: audio.py falls back to its synth music"
if [ "$MODE" = final ]; then node src/render.js video 1080 1920 30; else node src/render.js video 540 960 30; fi  # frames + build/events.json
python3 src/audio.py build/events.json build/mix.wav                                                          # SFX + music + voice mix
mkdir -p out
ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/s24_$MODE.mp4
echo "-> out/s24_$MODE.mp4"
