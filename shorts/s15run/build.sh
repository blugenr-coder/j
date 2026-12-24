#!/usr/bin/env bash
# s15 ("Never Stop Running", video #15) pipeline (forked from s14). Usage: ./build.sh [draft|final]
#   draft: 540x960 30 fps   final: 1080x1920 30 fps (the normal single-process renderer: src/render.js; no parallel render)
# The narration in build/voice.wav + build/timing.json is the USER'S OWN RECORDING (docs/VOICE_15.md; VOICE=user re-cuts it).
# (src/voice_draft.py = the Piper placeholder, only the base timing voice_user.py reads + the source of line 41's marked
#  placeholder tail "But only toward each other." (not recorded, TO BE REPLACED): do NOT ship any other Piper audio.)
#   VOICE=draft ./build.sh ...   remake the Piper placeholder first (src/voice_draft.py)
#   VOICE=user  ./build.sh ...   re-cut the user's recording first (build/user/src.wav + tr.json + cuts.json -> src/voice_user.py)
set -euo pipefail
cd "$(dirname "$0")"
MODE=${1:-draft}
if [ "${VOICE:-}" = draft ]; then python3 src/voice_draft.py; fi
if [ "${VOICE:-}" = user ]; then
  TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json && python3 src/align_words.py build/timing.json
fi
[ -f build/voice.wav ] && [ -f build/timing.json ] || { echo "build/voice.wav + build/timing.json missing: VOICE=draft ./build.sh (placeholder) or see src/retime_user_voice.md"; exit 1; }
[ -f music/user_bg.wav ] || echo "warning: music/user_bg.wav missing: audio.py falls back to its synth music"
if [ "$MODE" = final ]; then node src/render.js video 1080 1920 30; else node src/render.js video 540 960 30; fi  # frames + build/events.json
python3 src/audio.py build/events.json build/mix.wav                                                          # SFX + music + voice mix
mkdir -p out
ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/s15_$MODE.mp4
echo "-> out/s15_$MODE.mp4"
