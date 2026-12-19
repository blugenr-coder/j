# faces: integration notes (`web/lib/faces.js`)

Face timelines keyed to narration words, talking on a character's own quoted words (3 styles from the references), one gesture
per spoken line, and blinks every 3-5 s. `faces.js` is a pure ES module (no THREE, no scene state); scene.js passes it the line's
words and applies the result with its own `setFace` / `faceVar` / `addRot`. 13 new face PNGs are in `faces/`.

## 1. What the references do, and what the module does

| reference (REFERENCE_V2 §3.3, measured on strips) | module |
|---|---|
| face swaps land ON the beat word, 1 frame, no tween (all 4) | `faces: [[word, face], ...]`: the face changes on the first frame at or after the word onset (checked: "shaking" onset 0.300 s, scream from frame 9 = 0.300 s) |
| v4 23.2-24.3 s: mouth closed/open, each state held 4-7 frames at 30 fps (about 5 swaps a second), body still, one gesture per line | `say: { mode: 'flap' }` (default): 5 swaps/s, state length jittered x0.7-1.3, first state open, the mouth shuts in pauses > 0.16 s; closed/open shapes come from the `MOUTH` pair table (e.g. `c_worried` <-> `c_worried_open`), else the scene's auto `#m` variant. Measured on the module: 5.00 swaps/s while talking |
| v3 152.1-153.5 s: faces cycle (closed smile -> open grin -> O) while the line plays | `say: { mode: 'cycle' }`: 4.5 swaps/s (x0.8-1.2), never the same face twice, opens on an open face; list = `[closed, open, 'c_gasp']` or `say.cycle` |
| v1: one face swap + one arm gesture per line, no flaps | `say: { mode: 'swap', face: 'c_happy' }` |
| one gesture per line: arm raise / both arms up, ~0.3 s | one gesture per quoted stretch: springs in (0.12 s anticipation dip, ~0.15 s rise), held 0.3-0.5 s, eases out ~0.3 s. Kinds: `beat beatL open raise point fist shrug nod up` (auto picks per line by seed); an arm that is already raised (> ~36 deg) is left alone (falls back to the other arm or a nod) |
| blinks | every 3-5 s per character (irregular, seeded by `ch.hs`, measured 3.27-4.77 s, mean 4.0 s), 0.1 s = 3 frames, 20% double blinks |
| scream, crying, shock faces on beat words (v1 "shaking"/"broke", v1 138 s tears, v4 140 s) | new PNGs (below); they read at Short size (checked at 270x480 MED, head about 70 px wide) |

## 2. New faces (`faces/*.png`, drawn by `web/lab/faces/draw_faces.py`, same 256x256 RGBA style)

c_ family (the classic dot-eye Roblox faces the references use):
`c_scream` (big red O, raised brows), `c_gasp` (medium O, bolder than c_shock), `c_terror` (gritted teeth + sweat drop),
`c_wail` (squeezed eyes, tears, open frown), `c_tears` (v1 crying: dots + tear streaks + frown), `c_cry_smile` (v1 "crying, but
smiling"), `c_brave` (determined brows, set smile), and open-mouth partners for flapping: `c_talk_open` (open "D" smile),
`c_sad_open`, `c_angry_open`, `c_worried_open`.
Big-eye family: `scream`, `cry`.
Sheet: `/tmp/claude-0/s/949951425115/scratchpad/refv/eng_faces/new_faces_sheet.png` (each with a 24 px thumbnail).
Note: Daniel's fringe covers brows drawn above y about 45 (c_scream / c_terror / c_wail brows are mostly hidden on him); the
mouth carries those faces anyway.

`FX.EXPR` maps meanings to keys (`scream`, `terror`, `cry`, `tears`, `wail`, `crysmile`, `gasp`, `brave`, ...).

## 3. API (`import * as FX from './lib/faces.js'`)

```js
FX.FACE_FILES                       // all faces/ PNG names (old + new): load each as FACE_PNG['f_' + name]
FX.faceKey(name)                    // 'c_cry' / 'terror' -> 'f_c_cry' / 'f_terror'; 'f_...', legacy keys ('normal', 'scared', 'sad',
                                    //   'happy', 'grin', 'worried', 'shock', 'blank', 'talk', 'closed', 'smile') unchanged
FX.wordAt(words, at, s0)            // absolute onset: 'broke' | 'broke#1' (2nd) | { w, n, d } | number (shot-local s); null if absent
FX.quoteFlags(words), FX.stretches(words)    // quoted words / quoted stretches [{ s, e, j0, j1 }] (no quotes = the whole line)
FX.spansFor(id, words, who)         // the stretches `id` speaks; who = SPK entry (id, or one id per stretch) or { idx: [0, 2] }
FX.timelineFace(T, base, list, words, s0)    // -> { face, x }
FX.blinkShut(T, seed, { min: 3, max: 5, dur: 0.1, dbl: 0.2 })   // -> bool
FX.gestureRots(kind, w, busy, dt)   // -> [[joint, x, y, z], ...] additive (premultiplied) rotations
FX.faceFrame(T, ctx, spec)          // everything, per character per frame:
//   ctx  = { words, s0 (shot start, abs), seed (ch.hs), base (the shot's face key), spans (spansFor), busy: { R, L } }
//   spec = { faces: [[at, face, until?, { x: true }?], ...],
//            say: true | { mode: 'flap'|'cycle'|'swap', rate, open, closed, two, cycle: [faces], face,
//                          gesture: kind | false | [kind per line], gAt: word, gw: weight, hold: s, nods: true },
//            blink: true | false | { min, max, dur, dbl } }
//   -> { face, v: null | 'b' | 'm', talking, open, rots }
```
Timeline entries: `[at, face]` switches at `at` and holds; `[at, face, until]` reverts at `until`; `{ x: true }` adds a 3-frame
blink across the switch (a double-take, like the scene's `rx()`). `at` / `until` are words of the current line (same rule as
`wd()`: n-th occurrence with `'word#n'`) or shot-local seconds.

## 4. scene.js changes (6 edits, 78-line patch)

Patch: `web/lab/faces/scene_hooks.diff`. Or run `python3 web/lab/faces/apply_hooks.py web/scene.js web/scene.js` (every
anchor is asserted to exist exactly once; nothing else is touched). The edits:

1. top: `import * as FX from './lib/faces.js';`
2. face loading: `for (const f of FX.FACE_FILES) FACE_PNG['f_' + f] = f;` (replaces the hard-coded list; loads the 13 new PNGs)
3. `resetChar()`: add `ch._fs = null;`
4. `S()`: `if (p.face) ch.setFace(FX.faceKey(p.face));` (so `face: 'c_cry'` works too) and store the spec:
   `if (p.faces || p.say || p.blink !== undefined) ch._fs = { faces: p.faces, say: p.say, blink: p.blink, who: p.who };`
5. `pose()`: delete the old "blink now and then (normal faces only)" line (the module blinks everyone).
6. `lifePass()`: replace the "speaker: mouth flaps ... blinks" block with:
```js
    if (!(ch._talked && !ch._fs) && !(ch.face && ch.face.includes('#'))) {
      const fs = ch._fs || { say: sp === ch ? { nods: true } : false, blink: !hol }, W = lineWords();
      const spans = fs.say ? FX.spansFor(ch.id, W, fs.who !== undefined ? fs.who : SPK[CUR.i]) : [];
      const busy = { R: P.ArmR.quaternion.w < 0.95, L: P.ArmL.quaternion.w < 0.95 }; // an arm already raised over ~36 degrees
      const r = FX.faceFrame(T, { words: W, s0: shotStart(CUR.i), seed: h, base: ch.face, spans, busy }, fs);
      if (r.face !== ch.face) ch.setFace(r.face);
      if (r.v) ch.faceVar(r.v);
      for (const [j, x, y, z] of r.rots) addRot(P[j], x, y, z);
    } else if (ch._mouth && ch.face !== 'talk' && ch.face !== 'normal') ch.faceVar('m');
```
Behaviour for shots that do not use the new options: unchanged faces; everyone blinks every 3-5 s; the SPK speaker flaps at 5
swaps/s on its own quoted words (was: one flap per word) with small phrase nods and one auto gesture per line (pass
`say: { gesture: false }`, or change the default `{ nods: true }` to `{ nods: true, gesture: false }`, if a set of old shots must
keep still arms). Shots using the old `talk:` pose option keep their old mouth code. A shot face that is an `rx()` blink
(`'...#b'`) is left alone for its 3 frames. Mr. Hollow keeps never blinking (pass `blink: false` for any such character).
Ordering: lifePass runs before lookPass, so a `lookAt` with a high `lookW` damps the head part of a gesture (arms are unaffected).

## 5. Usage in shot terms

```js
// ---- 31 "The Grey!" Daniel screamed. "Mia, run!" The wall broke behind them.
SPK[31] = 'dan';                                     // who speaks the quoted words (or ['dan', 'mia'], one per quoted stretch)
SHOTS[31] = (u, t) => {
  S('dan', P0, faceTo(P0, CAMP), { t, face: 'c_worried',
    faces: [['grey', 'c_scream'], ['mia', 'c_terror', null, { x: true }], ['broke', 'c_gasp']],
    say: { mode: 'flap', gesture: 'raise' }, lookAt: 'cam', lookW: 0.5 });
  S('mia', P1, faceTo(P1, P0), { t, face: 'c_sad', faces: [['broke', 'c_wail']] });  // no `say`: she only reacts (and blinks)
};
// ---- 58 "I'm safe," Mia cried. Daniel was crying, but he was smiling.
SHOTS[58] = (u, t) => {
  S('mia', P1, ry1, { t, face: 'c_tears', faces: [['safe', 'c_cry_smile']], say: { gesture: 'nod' } });
  S('dan', P0, ry0, { t, face: 'c_sad', faces: [['crying', 'c_tears'], ['smiling', 'c_cry_smile']] });
};
// v3 style chatter: say: { mode: 'cycle' }; v1 style: say: { mode: 'swap', face: 'c_happy', gesture: 'up' } ("We did it!")
// a crowd extra with a different blink: S(id, p, ry, { t, blink: { min: 2.5, max: 4 } })
```
Shotlist rule (diagnosis.md problem 13): every shot with a character gets a `faces` column; the reacting face is keyed to the
reaction word and shown front-on.

## 6. Tests (270x480, page.route interception, no port; `node web/lab/faces/strip.cjs <test.json> <outdir>`)

The lab copy `web/lab/faces/scene.js` = scene.js + the 6 hooks + paths + a `window.FACELAB` stage (a synthetic line appended to
TIMING, a real shot staged first for props and look, a key light on faces, a word + face-key label). timing.json is served from
`hollow/build/` because `roles/build/` is empty. Tests in `web/lab/faces/tests/` (each ≤ 60 frames).

Output in `/tmp/claude-0/s/949951425115/scratchpad/refv/eng_faces/`:
- `cmp_v1_scream.jpg`: v1 66.0 s "He was shaking" (top) vs ours (bottom), 10 fps: the O scream snaps on "shaking" in both
- `cmp_v1_cry.jpg`: v1 138.6 s "crying, but I was smiling" vs ours: tears+frown on "crying", tears+smile on "smiling"
- `cmp_v4_flap.jpg`: v4 23.2 s flaps vs ours (`c_worried` <-> `c_worried_open`, one `raise` gesture for the line)
- `cmp_v3_cycle.jpg`: v3 152.1 s face cycling vs ours (`mode: 'cycle'`)
- `flap_heads.jpg` (every frame, 30 fps, 2 s), `cycle_heads.jpg`, `duo_full.jpg` (two speakers via SPK array: Daniel flaps +
  `open` gesture, the kid wails then snaps to `c_cry_smile` on "safe"), `blinks.jpg` (3-frame blinks on c_neutral, c_scream,
  c_worried)
- `swap_up.jpg`: v1-style `mode: 'swap'` + `gesture: 'up'` on "We did it!" (both arms up, happy open face)
- frame folders `flap/ cycle/ duo/ cry/ up/ blink_a..c/`; reference crops in `ref/`
- unit check (node): `/tmp/claude-0/s/949951425115/scratchpad/faces_t/t.mjs` (snap frame, 5.00 swaps/s, blink intervals)
Regression: real shots of the old cut (34.4, 117.3, 125.6 s) render unchanged apart from faces, no page errors.

## 7. Limits

- Gestures are additive rotations on rigid R6 arms. Front-on, an arm raised straight forward foreshortens, so the beats also swing
  the arm out to the side (it reads as "arm out" in a MED). Use `nod` for a still body (v4) and `up` for "We did it!".
- No lip-sync (none of the references has any). Flaps follow the quoted words' timing, not the phonemes.
- `faces` keys only see the words of the current line (like `wd()`); for a beat in the next line, give shot-local seconds.
