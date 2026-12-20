#!/usr/bin/env bash
# boat2 pipeline. Usage: ./build.sh [draft|final]
#   draft: 540x960 30 fps   final: 1080x1920 30 fps (the normal single-process renderer: src/render.js)
# The narration is ALREADY the user's own recording (build/voice.wav + build/timing.json, cut in /home/user/j/shorts/boat).
# This script never runs TTS or re-cuts the voice. To re-cut it on purpose: VOICE=1 ./build.sh ... (src/voice_user.py from
# build/user/src.wav + tr.json + cuts.json, then align_words.py), and only if the user asks.
set -euo pipefail
cd "$(dirname "$0")"
MODE=${1:-draft}
[ -f build/voice.wav ] && [ -f build/timing.json ] || { echo "build/voice.wav + build/timing.json missing (copy them from ../boat/build)"; exit 1; }
[ -f music/user_bg.wav ] || echo "warning: music/user_bg.wav missing: audio.py falls back to its synth music"
if [ "${VOICE:-0}" = 1 ]; then
  python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json && python3 src/align_words.py build/timing.json
fi
if [ "$MODE" = final ]; then node src/render.js video 1080 1920 30; else node src/render.js video 540 960 30; fi  # frames + build/events.json
python3 src/audio.py build/events.json build/mix.wav                                                          # SFX + music + voice mix
mkdir -p out
ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/boat2_$MODE.mp4
echo "-> out/boat2_$MODE.mp4"
