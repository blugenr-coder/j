# boat2 engine: "Dad's New Boat" in the lake engine

boat2 is a fork of the **lake** engine (video #1, "Never look at the lake after dark", `../lake`). The user liked that video's look best. `docs/FORMAT.md` (copied from the lake) is the law: close and medium-close shots, low angles, over-the-shoulder shots, cuts on words (median 1.28 s), linear push-ins, one-word white captions, a golden-hour day, a moonlit night with warm windows, and the lake's Reflector water.

The look code is the lake's, unchanged: the `day`, `night`, `dusk`, `fog`, `indoor` and `office` looks, the painted skies, the lights, the 2D grade, bloom, split tone and vignette, the water shader, the faces, characters and animation, the camera and the captions. Nothing from the boat v2 engine was taken (no 70° lens, no kit_v3 toy look, no repainted flat-colour cast). Additions from video #2 (`../closest`) are all **opt-in** and are never used unless a shot asks for them:
- a `morning` look and `dawn` sky;
- the `word#n` cut syntax;
- the pose options `pedal`, `kick`, `drag`, `walker`, `carry`, `ride`, `lookPh`, `lookSgn`;
- `CUR.memory` (a warm flashback grade) and `CUR.fill` (a soft key light from the camera side);
- `stage()`, which keeps the sound in step with the picture;
- captions that keep "8:00"-style times.

## File layout
```
web/index.html            page (import map: three from node_modules)
web/scene.js              ENGINE: renderer, lights, sky, looks, grade, bloom, water, place/props, rooms, characters,
                          R6 clips + pose layers, camera + sub-shots, captions, timeline, boot, sound dry run
web/story/sets.js         SETS author: world (harbour town, sea, dock, rooms), cast, per-frame prop reset, footstep surfaces
web/story/act1.js         ACT 1 author: lines 0-19  (shots + sub-shots + sound beats)
web/story/act2.js         ACT 2 author: lines 20-39
web/story/act3.js         ACT 3 author: lines 40-58
web/story/cues.js         sound: object sounds read off the screen, ambience overrides, global beats
web/story/placeholder.js  FORK PLACEHOLDER (one Daniel close-up per line); delete when the acts are real
src/render.js             stills / full video (the FINAL render: single process)
src/render_range.js       quick preview of a time range (+ the user's voice under it)
src/page.js               headless Chromium + file routing (no port: parallel renders are safe)
src/audio.py              SFX + music + voice mix (the lake/closest mixer)
src/voice_user.py, cut_user_voice.py, transcribe.py, align_words.py   voice tools (NOT needed: the voice is done)
src/models/*.py           the lake's Blender models; assets/ = symlinks to every lake asset + assets/rbx
build/voice.wav, build/timing.json   the USER'S OWN recorded voice, cut (from ../boat/build). Do not regenerate.
build/user/               the raw recording + transcript + cuts (reference only)
lines.json, pauses.json, docs/SCRIPT.md   the story
music/user_bg.wav         the user's music (gitignored)
```
New GLBs go into `boat2/assets/` as real files, next to the symlinks. Never write into `../lake/assets`. `assets/rbx` is a symlink to the lake's avatars. The `bt_*`, `gt_*` and `kv3_*` files are visible here because they sit in the lake's assets folder. Those are the boat-v2 kit_v3 toy models the user disliked, so do not use them for the look.

## Commands
```
T0=0 T1=6 node src/render_range.js video 360 640 24      # preview -> build/preview.mp4 (with voice), _frames.mp4, _events.json
OUT=build/a2 T0=45 T1=60 node src/render_range.js video 360 640 24   # one OUT per author: no clobbering
STILLS=build/a1_stills SHOTS=0,1,2 FRAC=0.3 node src/render.js stills 540 960   # one still per line (FRAC through it)
node src/render.js stills 360 640                         # every line -> build/stills/ + build/contact.jpg (10x6)
./build.sh draft                                          # 540x960 full film -> out/boat2_draft.mp4
./build.sh final                                          # 1080x1920 30 fps, single process -> out/boat2_final.mp4
```
**How the final pipeline runs:** `./build.sh final` runs three steps.
1. `node src/render.js video 1080 1920 30` writes `build/frames.mp4`. Before the first frame it also writes `build/events.json`, the cue list from the dry run.
2. `python3 src/audio.py build/events.json build/mix.wav` mixes the sound.
3. ffmpeg muxes the picture and the mix into `out/boat2_final.mp4`.

The script runs **no TTS** and does not re-cut the voice. The lake's `build.sh` ran `tts_edge.py` whenever `build/lines/` was missing, and boat2's does not. Re-cutting the voice only happens with `VOICE=1`, and only if the user asks.

**How audio.py takes its cue list:** `python3 src/audio.py [events.json] [out.wav]` (defaults: `build/events.json`, `build/mix.wav`).
- The input is `{ total, events: [{ t, id, g?, dur?, kind?, ... }] }`, with `t` in absolute seconds.
- Ids it does not know are skipped and printed as `unknown cues (skipped)`.
- The voice comes from `build/voice.wav`. The music is `music/user_bg.wav`, looped with 2 s crossfades and ducked under the voice (`1 - 0.55 * voice envelope`). The loudness is set to about -13.5 LUFS with a limiter. These are the lake's mixing rules (closest's levels).

Known cue ids:
`alarm amb bark bell bells bike bodyfall boom cheer chime clamp clunk creak curtain door_close door_open drip drone fire gasp gate handbell_hit hit iron kids knock knock_glass knock_in lap leash lift lock murmur pole_bell rumble shuffle splash splash_s splat stampede step sting swell swish tick tick1 whisper whoosh zoom`.
- `amb` takes `kind` = day / night / dusk / fog / room_night / room_day, plus `dur`.
- `lap`, `murmur`, `drone`, `shuffle` and `tick` take `dur`.
- `step` takes `s` = wood / stone / grass, `g`, `run`.

There are **no sea sounds yet**: no waves, gulls, rope, sail, knife, tarp or monster. `../boat/src/audio.py` has synthesized versions (`waves`, `gull`, `rope_*`, `knife_saw`, `tarp_*`, `sail_whump`, `jaws_*`, `growl`...). Port the ones you need into boat2's `ONE` and `GAIN` tables, keeping the lake mix (not boat's v2 music arc).

## The story contract
Order at boot:
1. `sets.build(E)` builds the world.
2. `sets.cast(E)` makes the characters.
3. `buildLampFx()` (engine) adds the halos and pools for lamps.
4. `sets.boot(E)` runs, if present.
5. Each act's `default(E)` is called.
6. Captions and sub-shots are built.
7. The sound dry run runs.

Every frame, `stage(t)` does this:
1. Finds the line `i` at `t`.
2. Resets every character (hidden).
3. Calls `sets.reset(E, t, i)`.
4. Calls `SHOTS[i](u, t, d, i)`.
5. Calls `cam()` if the shot did not.
6. Calls `sets.after(E, t, i)`.
7. Calls `lookPass()`.

The engine then renders the 3D frame and draws the grade, bloom, `CUR.overlay`, and the caption on top.

```js
// sets.js
export const ASSETS = ['house_a', 'dock', ...];        // assets/<n>.glb  -> E.G[n]
export const RBX_ASSETS = ['av2_daniel', ...];        // assets/rbx/<n>.glb -> E.RBX[n] (every avatar a makeChar uses)
export const LOOKS = { storm: { sky: 'night', fog: [...], hemi: [...], sun: [...], exp, night, indoor?, water, grade?, bloom?, amb?, waterLook? } };
export function build(E) {}   export function cast(E) {}   export function boot(E) {}
export function reset(E, t, i) {}   export function after(E, t, i) {}   export function surface(p, E, ch) { return 'wood'; }
// act2.js
export default function act2(E) { return { lines: [20, 39], shots: { 20: fn, ... }, sub: { 20: [...], ... }, events(H) {} }; }
// cues.js
export function dry(E, H) {}  export function ambience(E, H, st) {}  export function beats(E, H) {}
```
The engine checks the acts at boot:
- a shot outside an act's `lines` gives a warning;
- a line defined by two acts gives a warning;
- a line no act covers gives `no shot for line i` and falls back to a plain Daniel close-up.

Story handles live on `E.SET` (for example `SET.sea`, `SET.danGate`, `SET.rowboat`). sets.js fills it and the acts read it.

## The helper API (`E`)
Write `const { v3, PI, S, walk, look, cam, CH, SET, wd, snap } = E;` at the top of an act function.

**Math.** `PI clamp lerp ease seg v3 rng(seed) hash(a,b)`. `spr(x, f=6, z=0.45)` is a damped spring step from 0 to 1. `snap(u, a, f, z)` is a spring that starts at fraction `a` of the line, for pose-to-pose moves. `pop(dt)` is a spring with anticipation.

**Looks and lights.**
- `look(name, focus)` must be called by every shot. `name` is one of `day`, `night`, `dusk`, `fog`, `indoor` (room at night), `office` (room by day), `morning`, or a sets.js look. `focus` centres the sun's shadow box: pass the action's position.
- `look()` resets `warm` and `red` to 0, turns the window glow and lamp halos on at night, and puts `prac` in the nearest indoor lamp.
- A shot then adds practicals: `warm.position.copy(p); warm.intensity = 3` (it casts shadows indoors), `prac`, `red`.
- `CUR.fill = 0.9` adds a soft key light from the camera (opt-in). `CUR.noShadow = true` turns off the sun shadow. `CUR.memory = true` gives the flashback grade. `CUR.overlay = (ctx, W, H, t) => {}` draws a 2D layer under the caption.
- `E.LOOKS`, `E.GRADE` and `E.BLOOM` are the tables. `E.curLook` and `E.curLookName` are the current look.

**World.**
- `place(name, pos, ry, s, recolor, o)` places a GLB copy. `o` takes `{ rx, rz, sx, parent, clone, shadow, tint }`.
- `P(name, x, z, ry, s, o)` places a GLB on the ground (`o.y` overrides the height, `o.rc` recolours).
- `inst(name, [[x, z, ry, s, y?]...])` makes instanced copies.
- `addBox(parent, size, pos, mat, rot)` and `std(color, o)` make boxes and materials.
- Also `fence`, `gate(x, z, open)` (hinge in `userData.hinge`), `decal`, `chalk`, `poster(lines)`, `canvasTex(w, h, draw)`, `tex(file, rx, ry)`, `planks`.
- `setGround(fn(x, z))` sets the ground height that `P` and `gy` use.
- `room(origin, wall, floor, windowX)`, `windowIn(g, x)` and `outsideBackdrop(g, x)` build the lake's rooms. Put rooms far from the town and register them as `E.FRAMES.BED = v3(300, 0, 0)`.
- `makeWater({ center, radius } | { center, w, d, shore: { p: [x, z], n: [nx, nz] } })` makes a Reflector water body: a round lake, or the sea with a foam line along a straight shore. Each one costs an extra scene render per frame.
- `bakePhoto(stage, camPos, camLook, { look, w, h, fov, sepia })` renders an aged sepia photograph (or `sepia: false` for a warm colour print) from the 3D world at boot.
- Tagged objects: `tagged.push(o)` with `o.userData.reflOnly` (only in the water, while `.active`) or `noRefl`.
- Lamp glow: the GLB names listed in `E.LAMP_FX` get halos and ground pools at night. Add new lamp models there before they are placed.

**Characters.**
- `makeChar(id, { av, face, fmap, pale, reflOnly, glasses })`. `glasses: true` (Daniel) swaps every face for its `faces/dg_<file>.png` version, so he wears his round glasses on EVERY expression (the round-eye faces get a bridge, the dot-eye `f_c_*` faces and the blink get the same lenses drawn in). Rebuild them with `python3 src/faces_glasses.py` after changing `faces/`. The cast is: `dan` (av2_daniel, the narrator, must stay readable), `mia` (av2_sophie), `mom`, `dad`, `mayor`, `fish1`, `fish2`, `guard`, and the townsfolk `c0`–`c35` (`crowdAv(i)`, the lake's order).
- `S(id, pos, ry, pose)` shows a character this frame. `ry = 0` faces -Z, and `face2(from, to)` gives a heading toward a point.
- `walk(id, a, b, u, t, { speed, ...pose })` keeps the stride locked to the ground, and the sound dry run hears its footsteps.
- Pose options: `t talk hold reach point waveR waveL armsUp ring knock scared cower fall climb cheer clap sit lie float look sad run sneak headX headY calm lookAt ('cam' | 'near' | Vector3) lookW face noRefl pedal kick drag walker carry ride act emote`.
- `act: [[t0, 'clip', { upper: true | 'T', only, loop, hold, w, s, rate }], [t1, null]]` plays real R6 clips (`E.CLIPS`, from `anims/r6.json`) cross-faded over 0.2 s.
- Weights can come from `snap()`, so they spring in with a small overshoot (the lake's pose-to-pose animation).
- Faces: `normal blank scared sad closed smile` (**the evil grin**), `happy` (the friendly smile), `worried grin talk shock black hollow`, and every `f_<file>` in `faces/`. That includes the added Town-Story-Engine-style `f_c_scream f_c_terror f_c_brave f_c_tears f_c_gasp f_c_wail f_c_angry_open f_c_sad_open f_c_talk_open f_c_worried_open f_c_cry_smile f_cry f_scream`.
- Each avatar's own face plan (`meta_cast_v2.json`) maps `normal`, `talk`, `scared`, `sad`, `happy` and `smile` to their files.
- Measured heights: Daniel's eye line is about 1.78 above his feet (his head spans 1.48–2.15). Mia's head is about 1.54, Mom's 2.04, Dad's 2.16, the mayor's 2.22.

**Editing.** Line `i` gets `sub[i] = [ ...sub-shots ]`. The cuts land on the user's words. Fields of a sub-shot:
- `at`: the word that starts it, or `'word#n'` for the n-th occurrence, or `u`, a fraction of the line. The first sub-shot needs no `at`.
- `tag`: lets the shot switch content with `tagIs('x')`. `subT('x')` gives the local start time of that sub-shot.
- `fr: 'BED'`: the coordinates are local to that frame.
- Camera: `L` / `L1` is the look-at target (start / end). `P` / `P1` is the camera position. Alternatively orbit with `a` (yaw, degrees, 0 = camera on +Z), `e` (elevation, degrees, negative = a low angle) and `r` (distance), plus `pan` / `de` (yaw / elevation change).
- `push`: 0.08 means 8 % closer by the end. Negative values pull out. All moves are linear.
- `fov` / `fov1`, and `roll: [deg0, deg1]` (1–3 degrees on pans).
- `crash` (0.3–0.75, only on story words) with `crashAt`.
- `trk: ['id' | TRACK name, [ox, oy, oz], w]` makes the target follow a character or an object.
- In a shot, `wd('word', n, fb)` gives the local time of a word in the current line. `CUR` holds `{ i, lt, d, T, k, tag, su, st }`.
- Captions are automatic: one word at a time from `build/timing.json`.

**Sound.** `events(H)` in an act, and `beats` in cues.js, place cues by hand:
- `H.push(t, id, opts)` adds a cue.
- `H.W(i, 'word')` gives an absolute word time, `H.at(i, f)` a fraction of a line, `H.sub(i, k)` / `H.subTag(i, tag)` a cut time, `H.crashT(i, k)` a crash-zoom time.
- `FLASHES` (the white flash) fire on every `sting` cue.

`cues.dry(E, H)` runs every frame of the 60 Hz dry run. It gets `H.t`, `H.i`, `H.key`, `H.inView(p)`, `H.once`, `H.state` and `H.camera`.

**The user's rule:** if a sound comes from an object, the object is on screen when it sounds. Push object sounds only when `H.inView(objectPos)` is true.

## Worked example (one line, lake style)
```js
// act1.js, line 19: "He just looked right at me. Daniel, he said."   (wd() matches words case-insensitively, punctuation stripped)
export default function act1(E) {
  const { v3, PI, S, look, cam, wd, snap, CH } = E;
  const shots = {
    19: (u, t, d) => {
      look('day', v3(13, 0, -9));
      const tD = wd('daniel', 0, 0.6);                                        // local time of "Daniel"
      S('mayor', v3(12.6, 0.45, -8.2), PI * 0.9, { t, talk: true, face: t > tD ? 'f_c_sus' : 'normal', lookAt: CH.dan.g.position.clone().setY(2.2) });
      S('dan', v3(13.2, 0.45, -11.2), PI, { t, face: t > tD ? 'scared' : 'worried', scared: 0.5 * snap(u, tD / d, 5, 0.45), lookAt: v3(12.6, 2.6, -8.2) });
      for (let k = 0; k < 6; k++) S('c' + k, v3(10.5 + k * 0.9, 0.45, -6.4 - (k % 2) * 0.8), PI + 0.2, { t, lookAt: 'near' });
      cam();                                                                  // the authored cut below drives the camera
    },
  };
  const sub = {
    19: [
      { L: [12.6, 2.2, -8.2], a: -20, e: -12, r: 3.4, push: 0.1, fov: 40 },                           // low on the mayor
      { at: 'me', P: [13.9, 2.4, -7.6], L: [13.2, 1.9, -11.2], push: 0.08, roll: [0, 1.5], fov: 44 },   // OTS of the mayor onto Daniel
      { at: 'daniel', L: [13.2, 2.0, -11.2], a: 15, e: -8, r: 2.4, crash: 0.35, fov: 38 },               // CRASH on "Daniel"
    ],
  };
  return { lines: [0, 19], shots, sub, events(H) { H.push(H.crashT(19, 2) - 0.12, 'zoom'); H.push(H.crashT(19, 2), 'sting'); } };
}
```

## Placeholder state (this fork)
- sets.js has the lake's street turned to face a straight sea shore at z = -6:
  - houses at z 13 and z 30, sidewalks and lamps;
  - Daniel's gate;
  - the lake's dock (deck top 0.45, from z -5.4 to -12.6 at x 13) and a rowboat;
  - a sea Reflector with foam along the shore;
  - a bedroom (`FRAMES.BED`) and a kitchen (`FRAMES.KIT`).
- Every line is one Daniel close-up from `placeholder.js`: head and shoulders, e -7, r 3.0, fov 40, an 8 % push-in.
- Cues: the dry run writes the `amb` and `lap` beds and footsteps (there are no walkers yet), plus one `boom` at 0.02.
