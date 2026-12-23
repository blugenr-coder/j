# Parallel final render (proved identical, 2026-12-22)
Proof on s11 (finished project), 360x640 30 fps:
1. frames 1800-1859 rendered after rendering every frame from 0 (like src/render.js) vs the same frames from a fresh page started at 60 s: 60/60 JPEGs byte-identical.
2. src/render_par.js with 2 workers over the same frames: 60/60 byte-identical to (1); concat output has exactly 60 frames.
Why: grab(t) is a pure function of t (every rig/camera/caption is computed from time, nothing accumulates frame to frame).
Speed under load: 2 workers ~2x the frames per second of 1 worker.
Use: `node src/render_par.js 1080 1920 30 3` -> build/frames.mp4 + build/events.json, then audio.py + mux as usual.
Before trusting it on a new project: rerun the check on a window with that project's stateful-looking parts
(s12: house collapse line 11, bridge collapse line 5, the fog fall line 21): PAR_TEST=a,b PAR_JPG=dir vs a from-0 render.
LESSON (#12 final): equal thirds were badly unbalanced (village crowd at the end: 6.9 s/frame vs 3.8 s at the start).
Next time: time a few frames per region first (or render every Kth frame interleaved) and split by measured cost, not by frame count.
LESSON (#13): a chromium worker crashed (Target crashed, memory pressure while other agents ran). Recovery: count packets of the truncated partK.mp4 (ffprobe -count_packets), render PAR_WORKER=<count>,<end> to partKb.mp4, concat in order.
