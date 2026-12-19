# motionqa: measure our videos the way the references were measured

Module: `/home/user/j/shorts/roles/src/motion_qa.py` (Python 3, numpy + opencv + the ffmpeg/ffprobe binaries; no scene.js
changes needed). It runs the method from `refv/diagnosis.md` (work_diag/scripts/measure.py, shots.py, look.py, audio.py),
puts it in one tool, and grades the result against `docs/REFERENCE_V2.md`.

Reference cache: `${REFV}/motion_ref.json` (REFV = `/tmp/claude-0/s/949951425115/scratchpad/refv`, or set `MOTIONQA_REFV`),
with a durable copy in `web/lab/motionqa/motion_ref.json`. That copy is used if the scratchpad has been cleared.
Rebuild with `--build-refs`, which takes about 3 minutes.

## Proof that it reproduces the diagnosis (video #3, `hollow/out/hollow_final.mp4`)

| measure | diagnosis.md | motion_qa | refs v1/v2/v3/v4 (motion_qa = diagnosis) |
|---|---|---|---|
| shots | 113 | 113 | 131/167/137/107 |
| median shot | 1.10 | 1.10 | 1.10/1.03/1.17/1.33 |
| **in-frame motion > 2 px** | **24%** | **23.9%** | 71.8/57.5/48.2/19.6 (72/57/48/20) |
| residual px (time-weighted) | 1.25 | 1.25 | 3.94/3.16/3.33/1.26 |
| static shots | 27% | 26.5% | 3/11/9/2 |
| push-in ≥3% / median | 64% / +10% | 63.7% / +10.2% | 65/53/72/92 |
| pans ≥8% / tilts ≥8% | 7% / 6% | 7.1% / 6.2% | 25/31/18/10 and 28/17/10/7 |
| highly saturated px | 60% | 60.2% | 24/39/20/36 |
| words/s, gaps >0.25 s | 3.41, 35.6 s | 3.41, 35.6 s | 4.48/4.46/4.20/4.31 |
| bed vs speech, onsets/s | −7.2 dB, 1.36 | −7.19 dB, 1.36 | 2.47/1.90/0.87/0.79 |
| flash frames | 46.3, 47.4, 48.0, 69.8, 118.6 | the same 5, plus 10.4 and 108.97 (also real: luma 154→225, then a decay) | |

Full report: `web/lab/motionqa/hollow3_report.txt` (also `refv/eng_motionqa/hollow_report.txt`). Result: 7 PASS, 14 FAIL,
and the MOTION GATE fails (24% of shots against a target of ≥ 50%).
Contact sheet: `refv/eng_motionqa/h_contact.jpg` has one frame per shot, labelled green if the shot has in-frame motion and red if it is held.

The numbers match because the tool re-encodes to 270x480 / 30 fps / libx264 crf 23 first, the same way the diagnosis made
its `small_*.mp4` files. `--fast` decodes the raw video directly, and the results then drift by about 1 point.

## CLI

```
python3 -I src/motion_qa.py VIDEO.mp4 [--words build/timing.json] [--name v4draft]
        [--json run.json] [--contact sheet.jpg] [--col hollow3=h.json ...] [--end SECONDS]
python3 -I src/motion_qa.py --build-refs            # re-measure v1..v4 into motion_ref.json
python3 -I src/motion_qa.py CLIP.mp4|FRAME_DIR --clip   # lab strip: per-shot table, no gates
```
- `VIDEO` can be any size (the 1080x1920 final, a 360x640 preview, a 270x480 lab strip) or a directory of PNG/JPG frames
  (read at 30 fps).
- `--words` accepts our `build/timing.json`, a reference `tr.json`, or `[{s,e,w}]`. It enables words/s, gaps, pauses, the
  bed level and SFX onsets. Without it, only the onset density is reported.
- `--col NAME=run.json` adds the saved `--json` of an earlier run as an extra column, for before/after comparisons.
- Caches: `MOTIONQA_CACHE` (default `$TMPDIR/motionqa_cache`) holds the small re-encodes.
- CPU: about 40 s for a 144-s video. `cv2.setNumThreads(1)` is set, so it is light on the shared CPU.

Output: a table with one row per measure, columns `target | v1 v2 v3 v4 | [extra cols] | ours | verdict | §section`.
- `PASS`: inside the REFERENCE_V2 target.
- `NEAR`: outside the target but inside the range of the 4 references.
- `FAIL`: outside both.
- Hard gates never get `NEAR`: in-frame motion, residual px, static %, saturation, flashes, black ending, words/s, gaps.

Then come info rows (luma, dark, warm, R−B, orange, onsets), the camera-class mix, luma and dark share by quarter, the flash
timestamps, and the line `RESULT: n PASS, n FAIL … MOTION GATE PASS/FAIL`. The exit code is always 0. Read the RESULT line, or
use the JSON to gate.

### What is measured (all videos identically)
- Frames: 270x480, with rows 50..440 kept. The reference player-UI band is cropped from every video, ours too; `--nocrop`
  turns this off, but then the numbers are no longer comparable.
- Cuts: HSV-histogram Bhattacharyya distance > 0.45, or > 0.25 with tracking collapse (< 40 inliers) and MAD > 12. Cuts closer
  than 3 frames are merged.
- Camera per shot: LK tracks plus a RANSAC similarity fit per frame pair, giving zoom = Π scale − 1, pan = Σtx / 270,
  tilt = Σty / 390, and roll in degrees.
  - Classes: static (zoom < 3%, pan < 8%, tilt < 8%, roll < 2°); otherwise the dominant one of push/pull/pan/tilt/roll.
  - Big moves: push ≥ +30%, pull ≤ −40%.
  - Linear: each third of the zoom holds 18-48% of the total.
- **In-frame motion**: `locmag` is the 90th percentile of the tracking error left after the camera fit, as the per-shot
  median. A shot counts as moving if `locmag > 2 px`.
- Grade: luma, dark share (< 40), warm (R > B + 25), R−B, mean S, highly saturated (S > 150), orange/brown and edge density
  (the look.py sampling, every 15 frames).
- Captions: white ink next to a dark outline, centred, in rows 55-95% of the full frame, sampled every 0.5 s. Reported as the
  median centre (% of height) and an ink height. On the references the centre reads 77 / 78 / 72 / 71%, which matches
  REFERENCE_V2 §6.
- Audio: 50 ms RMS dB at the source sample rate. Onsets are 100-ms rises of more than 9 dB (the diagnosis "transients/s").
- Flashes: a one-frame luma jump of ≥ 40, then a decay of ≥ 25 within 10 frames. A cut to a brighter shot does not decay, so
  it is not counted.

## Python API (for a build step or for other agents)

```python
import sys; sys.path.insert(0, '/home/user/j/shorts/roles/src'); import motion_qa as mq
R, shots, caps, S = mq.analyse('out/x.mp4', words='build/timing.json')   # S = summary dict
refs = mq.json.load(open(mq.ref_path()))
print(mq.report('v4', S, refs))
S['motion_shots'], S['static'], S['hisat'], S['flashes'], S['audio']['wps']   # gate values
[mq.cam_class(s) for s in shots]; shots[i]['locmag'], shots[i]['dense']      # per shot
```
`shots[i]` holds `t0, dur, zoom, pan, tilt, roll, z3, locmag, locmag_p90, jitter, luma, dark, warm, rb, sat, hisat, orange,
edge`, plus `dense` when you pass `dense=True` or use `--clip` / `--dense`.

## Lab strips (for the other 7 engine agents)

```
python3 -I /home/user/j/shorts/roles/src/motion_qa.py my_strip.mp4 --clip     # or a PNG directory
```
This prints one row per shot with the reference metric (`ref>2px`) and a second, lab-only metric (`acting`).
- `acting` is the 97th percentile of the dense Farneback flow left after removing the fitted camera motion, with the caption
  band masked, and counts when it is > 1.5 px.
- Why it is needed: in short strips the reference metric is noisy for small, slow walkers. v3's 3-kid walk at 39.5 s measures
  locmag 1.92 ("no"), but dense 2.2 ("YES").
- Calibration: walking or acting reference shots measure 2.2-6 px dense. #3's held poses (113.0, 36.7, 87.9 s) measure
  0.25-0.65 px. A new clip should be **YES on both** to count in the final measure.

Test clips and strips: `refv/eng_motionqa/clip_*.mp4`, `cmp_strips.jpg` (top: #3 at 60 s; bottom: v3's walk), `pngseq/`
(the directory input). Each clip is 45-60 frames.

## Integration (no scene.js changes)

`build.sh` (owned by the integrator) can add a QA step after the final mux, for example:
```diff
 ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/lake_$MODE.mp4
+python3 -I src/motion_qa.py out/lake_$MODE.mp4 --words build/timing.json --name $MODE \
+    --json build/motion_qa_$MODE.json --contact build/motion_qa_$MODE.jpg | tee build/motion_qa_$MODE.txt
```
Run it on 360x640 previews too: shot and camera numbers are resolution-independent, because everything is rescaled to 270x480.

Shot-spec usage: for each SUB shot the shotlist expects to "move" (walk, run, jump, fall, hug, push, cheer…), check
the `--json` `shots` list at that `t0`. `locmag > 2` is required for it to count towards the ≥ 50% gate (REFERENCE_V2
§3.1 / §9 #12). Static camera classes should be ≤ 5% (§9 #11), and the `flashes` list must be empty (§9 #14).
