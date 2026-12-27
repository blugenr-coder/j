#!/usr/bin/env bash
# s22 ("We Sleep Standing Up", video #22) pipeline (forked from s21push). Usage: ./build.sh [draft|final]
#   draft: 540x960 30 fps   final: 1080x1920 30 fps (the normal single-process renderer: src/render.js; the 1080 par-render
#   recipe is /home/user/j/shorts/s21push/docs/FINAL_STEPS_21.md)
# The narration in build/voice.wav + build/timing.json is a PIPER PLACEHOLDER (src/voice_draft.py) until the user records
# their own (docs/VOICE_22.md: transcribe -> cut_user_voice.py -> VOICE=user ./build.sh). Every shot / cue is word-keyed.
#   VOICE=draft ./build.sh ...   remake the Piper placeholder first (src/voice_draft.py; NEVER after the user's voice is installed)
#   VOICE=user  ./build.sh ...   re-cut the user's recording first (build/user/src.wav + tr.json + cuts.json -> src/voice_user.py)
set -euo pipefail
cd "$(dirname "$0")"
MODE=${1:-draft}
if [ "${VOICE:-}" = draft ]; then LS=${LS:-0.52} GAP=${GAP:-0.40} SENT=${SENT:-0.37} COMMA=${COMMA:-0.30} python3 src/voice_draft.py; fi
if [ "${VOICE:-}" = user ]; then
  TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json && python3 src/align_words.py build/timing.json
fi
[ -f build/voice.wav ] && [ -f build/timing.json ] || { echo "build/voice.wav + build/timing.json missing: VOICE=draft ./build.sh (placeholder) or VOICE=user (docs/VOICE_22.md)"; exit 1; }
[ -f music/user_bg.wav ] || echo "warning: music/user_bg.wav missing: audio.py falls back to its synth music"
if [ "$MODE" = final ]; then node src/render.js video 1080 1920 30; else node src/render.js video 540 960 30; fi  # frames + build/events.json
python3 src/audio.py build/events.json build/mix.wav                                                          # SFX + music + voice mix
mkdir -p out
ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/s22_$MODE.mp4
echo "-> out/s22_$MODE.mp4"
