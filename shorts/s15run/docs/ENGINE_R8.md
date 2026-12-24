# ENGINE_R8: the r8 camera, edit, caption, sound and acting API (s8 "Mia's Guards")

Read this with `/home/user/j/shorts/refs/r8/STYLE_REF8.md`. Everything here is in `web/scene.js` (the engine),
`src/audio.py` (the mix) and `web/index.html` (the caption font). The old API (docs/ENGINE.md) still works: old acts render
unchanged except for what the r8 defaults switch off (see "What changed for old act code").

Determinism: every frame is still a pure function of time. Drift, shakes, dissolves and the dissolve thump choice come
from the segment / cut index (`hash`), never from `Math.random` or the clock. Rendering one frame twice gives the same bytes
(checked, also after rendering other frames in between).

---

## 1. Style switches (read every frame)

Defaults are the r8 spec. Override in `sets.js` with a named export (applied before boot, so `tail`, `tone` and the caption
font work), or change `E.CAM.x` etc. from an act at build time.

```js
// sets.js
export const CAM = { fov: 85, cutOffset: 0.03 };   // every field is optional
export const POST = { sat: 0.8 };
```

| object | field | default | meaning |
|---|---|---|---|
| `CAM` | `fov` | 85 | project lens (three.js vertical fov on 9:16) for every sub-shot without `fov` |
| | `drift` | 0.2 | always-on drift, frame widths / s of image motion (measured, see §9) |
| | `driftGain` | 1.8 | calibration of `drift` against the reference's flow tool; leave it |
| | `roll` | false | authored `roll` is ignored (roll 0) unless the sub-shot has `rollOK: true` |
| | `cutOffset` | -0.05 | a line's cut relative to its first word. -0.05 = one frame before (old). The reference cuts 0-2 frames AFTER the first word's caption: +0.03 |
| | `tail` | 1.1 | seconds of picture after the last word (no fade; the reference ends ~1.1-1.2 s after the last word) |
| | `headM` | 0.46 | head-mesh height for `head:` framing (Daniel 0.46; pass `hm: 0.41` for Mia) |
| | `shakeFrames / shakeX / shakeY / shakeDecay` | 13 / 0.028 / 0.019 / 0.8 | the one-off shake |
| | `thump` | true | sub thump on every hard cut |
| | `musicOff` | 0 | music entry point in `music/user_bg.wav` (s) |
| `POST` | `tone` | 'agx' | `THREE.AgXToneMapping` ('aces' = old) |
| | `sat / con / bri` | 0.82 / 0.98 / 1.0 | the 2D grade; a look's own `sat / con / bri` win. No sepia. |
| | `legacyGrade` | false | true = old per-look `grade` strings and bloom strength |
| | `bloom` | 0.28 | bloom strength; a look's `bloomK` wins (its `bloom: [b, c, k]` keeps b, c as the threshold) |
| | `vignette / split / flashes / fadeOut` | 0 / 0 / false / 0 | all off (the reference has none) |
| | `dof` | true | depth of field on sub-shots with `dof` (`?dof=0` switches it off for an A/B) |
| `ACTING` | `talk` | false | pose option `talk` is ignored: no mouth flap, nods or word gestures |
| | `blink / blinkDur` | 30 / 2 frames | one blink per ~30 s per character (normal face only), on story time |
| | `f / z` | 3.25 / 0.7 | the acting spring for `E.act`, `E.holdW`, `E.poseSeq` (98 % in 5 frames, 4 % overshoot) |
| `CAPCFG` | `font / weight / xh` | CapB (Inter Bold) / 700 / 0.038 | x-height 3.8 % of the width (measured: 20.5 px at 540) |
| | `stroke / shadow / shadowA / y / maxW` | 0.007 / 0.0045 / 0.8 / 0.66 / 0.86 | hard stroke 0.7 % W per side, small hard shadow, baseline 66 % |
| | `lower / keep` | true / names | lower-case all but Daniel, Danny, Mia, Mom, Dad, Mommy, Daddy, Mr, Mrs and "I" forms (the reference keeps "I") |
| | `holdLast` | 0.7 | the last word stays up this long |

The default spring `spr()` (6 Hz, zeta 0.45) is NOT changed: STYLE_REF8 §3.4 / §6 found it is already 2.5x faster than the
reference's poses. Use `E.act` (3.25 Hz, 0.7) for acting poses, keep `spr` for impacts.

---

## 2. Sub-shots: what is new

A line's sub-shot list is unchanged in shape (`sub: { 15: [ {...}, {...} ] }`, `at:` words as before). New fields:

| field | example | meaning |
|---|---|---|
| `ease` | `'out'` | remaps the old linear move (L to L1, P to P1, a + pan, e + de, push) over the sub-shot: `lin` (default), `in`, `out`, `inOut`, `snap` |
| `head` | `0.08` | orbit framing without `r`: the distance that makes the head `head` of the frame height at this fov (`hm` = head-mesh height) |
| `fov` | `85` | per sub-shot lens (default `CAM.fov`). Keep it fixed through the shot: zoom is a dolly. |
| `drift` | `0`, `0.12`, `{ v: 0.2, yaw: 0.75, pitch: 0.2, push: 0.2, mode: 'wander' }` | the always-on drift. Default `CAM.drift`: an orbit (yaw share 0.75, side from the segment id), a little crane, a slow push. `mode: 'wander'` drifts back and forth (bounded) for long holds. `0` = locked. Near-still dread beats: `drift: 0.05-0.08`. |
| `beats` | see §3 | eased camera moves timed on words inside the shot |
| `cont` | `{ cont: true }` | first entry of a line only: no cut; the previous line's last sub-shot runs on (§4) |
| `dis` | `0.15` | this sub-shot comes in with a dissolve of 0.15 s (0.1-0.2; only during moves) (§5) |
| `thump` | `false`, `1.4` | the cut's sub thump: off, or a gain (reveals 1.3-1.4) |
| `riser` | `true`, `0.5` | a riser of 0.45 s (or the given length) peaking on this cut |
| `air` | `false` | no 0.13 s air lead-in into this cut |
| `shakeAt` | `'crashed'` | THE one shake (exactly one in the film; the engine warns if there are more) |
| `dof` | `true`, `{ focus, aperture: 0.003, maxblur: 0.008, from: 0.15, full: 0.25, always }` | depth of field focused on L. It ramps in only while the lens is close (head 15 % -> 25 %), so a wide that crashes into a CU blurs the background only in the CU. |
| `rollOK` | `true` | allow the old `roll` (true top-downs only) |

`trk` still works and is the easiest way to keep a character framed: `trk: ['mia', [0, 1.15, 0], 1]` with `L: [0, 0, 0]`.

Distance table (`E.headR(head, fov = CAM.fov, hm = 0.46)`; at fov 85: 4 % = 6.3 u, 6 % = 4.2 u, 8 % = 3.1 u, 30 % = 0.84 u).

```js
// a wide on Mia in the hall: head 6 % of the frame, eased out, default drift
{ tag: 'wide', fr: 'UP', L: [15.7, 1.3, 0], a: -68, e: 6, head: 0.06, hm: 0.41, ease: 'out' }
```

---

## 3. Beats (several eased moves per shot, timed on words)

`beats: [ { at, dur, ease, lead, ...move } ]`. Every beat starts at `at` (+ `lead`, negative = before the word), eases
0 -> 1 over `dur` and then STAYS applied (the next beat starts from where it left the camera). Beats are applied in time
order on top of the base move, then the drift.

`at`: `'word'` / `'word#n'` (first / n-th occurrence at or after the shot's cut, searched across all lines of a cont shot) |
a number (seconds after the cut, or after the line start for beats in a `cont` entry) | `{ u: 0.5 }` (fraction of the shot) |
`[line, 'word', offset]`.

| move field | what it does |
|---|---|
| `dolly: k` | camera distance to L x k (k < 1 crash in, > 1 pull out); fov stays fixed: a real dolly |
| `r: d` | camera distance to L becomes d |
| `orbit: deg` / `crane: deg` | around L (yaw: same sense as `a`; crane > 0 goes up) |
| `pan: deg` / `tilt: deg` | the camera turns in place (whip). pan > 0 turns left |
| `lookTo: [x, y, z]` | the camera turns in place onto a point (whip to an object), frame-local like L |
| `P: [x, y, z]` | the camera travels to a point, L stays |
| `moveTo: [x, y, z]` | the whole rig travels so L reaches the point (truck / track) |
| `move: [dx, dy, dz]` | the whole rig travels by a delta |
| `shake: amp` | the one-off shake (sign flips every frame, x0.8 per frame, 13 frames, +-2.8 % fw x, +-1.9 % fw y) |

Defaults by kind: crash-in (dolly < 1) 0.5 s `inOut`; pull-out (dolly > 1) 0.6 s `out`; pan / lookTo 0.5 s `inOut`;
orbit / crane 0.7 s `out`; others 0.7 s `inOut`.

Beat makers on `E.B` (all take a last options object that overrides anything, e.g. `{ lead: -0.1, dur: 0.4 }`):

```js
const { B } = E;
beats: [
  B.crashIn('no', 0.38, { lead: -0.05 }),  // x2.6 dolly-in landing on "No"          (spec: x1.7-3.1 in 0.36-0.6 s)
  B.pullOut('they', 2.8, 22),             // snap pull-out x0.36 with a 22 deg crane up (spec: x0.07-0.52)
  B.whip('bed', 40),                      // whip pan 40 deg left (at fov 85: 0.73 frame widths)
  B.whipTo('photo', [12, 1.4, -2.1]),     // whip onto an in-world object
  B.crane('down', -30), B.orbit('turned', 35), B.push('door', 0.7, 1.2), B.track('mia', [14.5, 0.9, 0], 1.1),
  B.shake('crashed'),                      // or shakeAt: 'crashed' on the sub-shot
]
```

Speeds to aim for (§2.1 of STYLE_REF8): about 25 fast moves per minute, 0.65-0.85 s each, peaks ~2.6 fw/s. At fov 85,
1 frame width of pan = 55 deg. A whip of 40-110 deg in 0.4-0.8 s, a crash of k 0.33-0.6.

---

## 4. Shots across lines (`cont`) and where cuts fall

```js
sub: {
  15: [ { tag: 'ots', fr: 'UP', L: [15.7, 1.3, 0], a: -68, e: 6, head: 0.06, hm: 0.41, ease: 'out',
          beats: [B.crashIn('no', 0.38), B.pullOut('they', 2.8, 22)] } ],
  16: [ { cont: true, tag: 'ots', beats: [B.whip('bed', 40)] },        // no cut at line 16: line 15's shot keeps going
        { at: 'she', fr: 'UP', trk: ['mia', [0, 1.15, 0], 1], L: [0, 0, 0], a: -100, e: 10, head: 0.07, hm: 0.41, dis: 0.15 } ],
}
```

- A `cont` entry has no camera of its own: the segment keeps its spec, and its base move (`ease`, L to L1, push...) and `CUR.su`
  now run over the whole merged span. Its `beats` are added (numbers there count from the line start). Its `tag` (if given)
  becomes `CUR.tag` for that line, else the original tag carries.
- The shot functions of both lines must stage the same set and keep the characters continuous (each line's shot function
  still runs for its own line's time).
- `CUR.st` = seconds since the segment's cut (across lines); `CUR.su` = 0..1 over the segment; `CUR.seg` = the segment;
  `E.subT(tag)` may be negative for a segment that started on an earlier line.
- Cuts land where the lists say: every first entry that is not `cont` and every later entry (on its `at` word). With
  `CAM.cutOffset: 0.03` the line cuts land 1 frame after the sentence's first word, as in the reference.
- Lists are still per line. A line with NO list is a cut (and uses the old fallback camera).
- `window.CUTS` / `E.CUTS` (every cut: t, line, dis) and `window.SEGS` / `E.SEGS` (every shot as seen) for tools.

---

## 5. Dissolves

`dis: 0.15` on the incoming sub-shot. From the cut for 0.15 s the outgoing shot keeps running (its shot function and camera
are staged a second time, past their end) and is blended under the incoming one (linear alpha). Costs one extra render per
frame for ~5 frames. Use them during moves (the reference: 10 dissolves of 0.10-0.20 s, 7 in the first 32 s, all mid-move,
never for a time skip). A dissolve gets the sub thump 4 times in 10 (deterministic), 3 dB down.

---

## 6. Captions

One word, lower-case (except the `CAPCFG.keep` names and "I"), no pop or scale, Inter Bold at x-height 3.8 % W, a hard black
stroke and a small hard shadow, baseline 66 %. Each word stays up until the next word starts, through pauses and across
lines; punctuation is dropped (8:00 is kept).

One SFX caption (CAPS, drawn in place of the word caption):

```js
E.sfxCap([14, 'squeak', 0.1], 0.9, 'SQUEEEAK');   // [line, word, offset] or seconds; duration; text
// or in an act's return value:  sfxcaps: [{ at: [14, 'duck'], dur: 1.2, text: 'SQUEEEAK' }]
```

For the long signature gap, add the pause to `pauses.json` (voice side) and put the SFX + the SFX caption in it.

---

## 7. Look (post)

- AgX tone mapping (`POST.tone`). AgX reads darker and less saturated than ACES at the same exposure: re-fit every story look's
  `exp` (and hemisphere / key) on a test render. Targets: night mean luma >= 65, p2 >= 7, the black water floor black;
  day 120-150, p2 >= 25; chroma S (pixels Y > 0.2) 0.22-0.32; Lab a* within +-4 (STYLE_REF8 §2.3; `work_models/stats.py`).
- A look's 2D grade: `sat`, `con`, `bri` fields (`sunset: { ..., sat: 0.85, con: 1.0, bri: 1.05 }`). Its old `grade` string is
  ignored unless `POST.legacyGrade`. `bloomK` sets its bloom strength (default 0.28).
- No vignette, split tone, white flashes (the `sting` cue no longer flashes) or fade to black.
- `CUR.overlay` (2D cards) still draws for old acts, but the r8 film has no 2D graphics: do not use it.
- Depth of field: `dof: true` on the sub-shot (§2). Measured on the test: background sharpness (Laplacian variance) 0.15x,
  face unchanged; the frame is otherwise identical (same tone mapping through OutputPass, 4x MSAA).

---

## 8. Acting

```js
E.act(dt)                       // the acting spring (3.25 Hz, 0.7): pose in 4-5 frames
E.holdW(t, 1.2, 2.6)            // a weight that springs in at 1.2 s, holds, springs out at 2.6 s (omit t1: holds)
// pose to pose with holds: numbers (and booleans) spring key to key (left out = back to 0), other fields (face, lookAt)
// switch on their key and stay
S('mia', p, ry, { t, ...E.poseSeq(t, [[wd('threw') - 0.08, { reach: 1, headX: -0.2 }], [wd('landed'), { point: 1 }]]) });
// hard face swaps on story time, carried across cuts (a shot that passes no face uses the timeline; force: true wins
// over the shot's face while an entry is in effect)
E.faceTL('mia', [[[15, 'screamed'], 'f_c_scream'], [[17, 'died'], 'f_c_terror'], [[27, 'froze'], 'normal']]);
// or in an act's return value:  faces: { mia: [[[15, 'screamed'], 'f_c_scream'], ...] }
```

- `talk` is off engine-wide (`ACTING.talk`): for yelled quotes use one held open-mouth face, swapped on the word.
- Blinks: one 2-frame blink per ~30 s per character, on story time (normal face only).
- Cut on action: start a pose sub-shot 2-3 frames after the pose starts (`at` the word, pose key `wd(word) - 0.08`).
- About 8-12 face swaps in the film, at most one per shot, each within -0.1..+0.3 s of its keyword.

---

## 9. Sound (`src/audio.py`)

Placed automatically from the cut list (`buildEvents` part 3); story cues are unchanged (`cues.js`, act `events`).

| bus / cue | level | notes |
|---|---|---|
| `cut_hit` on every hard cut (and 4/10 dissolves at -3 dB) | 30 ms peak -18.5 dB re the speech RMS (x the cut's `thump` gain) | sine 75 -> 45 Hz + noise LP 120 Hz, 5 ms attack, peak +0.06-0.10 s after the cut, -8 dB at +0.2 s, tail to 0.5 s, nothing above 90 Hz (measured: 0.5 % of its energy) |
| `cut_air` 0.13 s before every hard cut | -30 dB re speech | a quiet rising breath that stops on the cut |
| `riser` (sub-shot `riser`) | -20 dB re speech | 0.3-0.6 s noise sweep + low swell, peaking on the cut |
| music `music/user_bg.wav` | flat, 9.8 dB under the speech during the words (`MUSIC_DB` env) | no ducking, no fade-in, enters at `CAM.musicOff` (or `MUSIC_OFF` env), loops with 2 s crossfades |
| beds (`amb`, `blackwater`, `tv` ...) | -6 dB from before | still ducked under the voice |
| fx (story one-shots) | as before | `sting` and the white flash are for the story authors to delete |
| end | no fade (40 ms de-click) | |
| master | -14.5 LUFS, true peak <= -1.0 dBTP | the limiter ceiling drops until the true peak is under -1 dBTP |

Measured on the test mix: music -9.8 dB under the speech, 1 s level std 0.87 dB (the reference 0.96); cut_hit 30 ms peaks
-18.5 dB re speech, peak at +0.057-0.10 s; master -14.4 LUFS, -1.4 dBTP.

Voice pace (not engine): the Piper placeholder should be re-made at ~200-215 wpm with 0.36 s sentence gaps and ~0.3 s comma
pauses; every cut and caption follows `build/timing.json`, so nothing in the acts has to change if they key on words.

---

## 10. Lens preview and tests

- `LENS=85 LENSK=1.5 STILLS=... SHOTS=... node src/render.js stills 540 960`: every sub-shot at fov 85, the camera moved so
  the subject at L keeps its size x 1.5 further out. Sheet of lines 3 / 11 / 24 / 37 at fov 70 / 85 / 95 (LENSK 1.5):
  no holes or set edges at any of them; at 95 R6 blocks at the frame edge start to stretch; 85 is the default.
- `TEST=<name>` loads `web/test/<name>.js` (default export `(E, { SUB, SHOTS })`) to replace some lines' sub-shot lists or
  shot functions before the cut list is built. `web/test/r8_engine.js` re-shoots lines 15, 16, 19-22 on top of the acts'
  staging with every feature above:
  `TEST=r8_engine T0=39.05 T1=56.75 node src/render_range.js video 360 640 24`.
- Camera speed, measured on that clip with the reference's own tools (`work_camera/flow.py` mask `0,0,360,640|385,435`,
  `pershot.py`, `events.py`): r8 shots with the default drift: median image speed 0.20 fw/s, 17.5 % of the time under
  0.1 fw/s (targets 0.2-0.34 and 10-20 %); the near-still beat (`drift: 0.07`) 0.054 fw/s; fast moves 1.4-8 fw/s peaks.
- Shake, measured frame to frame at 360 px: +11.6, -18.2, +15.0, -11.9, +9.8 ... px (the reference +11.7, -19.9, +18.8, -16.1, +15.7).

---

## 11. What changed for old act code

Old acts still load and render with 0 page errors. What they now get by default: AgX + the neutral grade (their warm `grade`
strings are ignored), bloom 0.28, no vignette / split tone / flashes / fade, roll 0, the r8 captions, no talk flaps, 30 s
blinks, a 0.2 fw/s drift on every sub-shot (set `E.CAM.drift = 0` to compare), a sub thump on every cut, flat music, a
1.1 s tail. Their `crash` (fov zoom) still works; r8 shots use `B.crashIn` instead.
