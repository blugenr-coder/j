#!/bin/bash
# sheet.sh <test> <t0> <t1> <n> <cols>  -> eng_moves/<test>/ frames + eng_moves/<test>_sheet.jpg
O=/tmp/claude-0/s/949951425115/scratchpad/refv/eng_moves
rm -rf $O/$1; timeout 600 node /home/user/j/shorts/roles/web/lab/moves/strip.cjs $1 $2 $3 $4 $O/$1 || exit 1
ffmpeg -y -v error -pattern_type glob -i "$O/$1/$1_*.jpg" -vf "scale=180:320,tile=${5}x$(( ($4 + $5 - 1) / $5 ))" -frames:v 1 $O/$1_sheet.jpg && echo $O/$1_sheet.jpg
