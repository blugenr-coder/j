#!/usr/bin/env bash
# Full pipeline. Usage: ./build.sh [draft|final]
#  draft: 540x960 preview   final: 1080x1920
set -euo pipefail
cd "$(dirname "$0")"
MODE=${1:-draft}
[ -f assets/avatar.glb ] || python3 src/assets_blender.py                       # 1. Blender assets
[ -n "$(ls build/lines/[0-9][0-9].* 2>/dev/null)" ] || python3 -I src/tts_edge.py  # 2. narration (free Microsoft voice + word times)
if [ -f build/user/src.wav ]; then python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json  # 3a. user's own narration, cut to the script
else python3 src/voice.py; fi                                                    # 3b. generated high-pitch voice + timings
if [ "$MODE" = final ]; then node src/render.js video 1080 1920 30; else node src/render.js video 540 960 30; fi  # 4. animation
python3 src/audio.py                                                            # 5. SFX + music + mix
mkdir -p out
ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/lake_$MODE.mp4
echo "-> out/lake_$MODE.mp4"
