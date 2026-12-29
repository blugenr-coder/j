# s8 engine: "Mia's Guards" in the lake engine (a fork of s7, which is a fork of boat2)

s8 is a fork of **s7** ("The Claw", `../s7`, final `../s7/out/s7_final.mp4`), made the same way s7 was forked from boat2. s7 is a
fork of **boat2** ("Dad's New Boat", `../boat2`), which is the **lake** engine (video #1, `../lake`). The user liked the lake best and
LIKES boat2; s7 is the base look of this video. Everything of that look is kept unchanged in `web/scene.js` (copied from s7 with
its additive fixes: the s7 story faces of `src/faces_new.py`, the `cut` field on cues, `?snd=all`, the `?lab=1` head-size lab): the
`day`, `night`, `dusk`, `fog`, `indoor`, `office` and `morning` looks, the painted skies, the lights, the 2D grade, bloom, split
tone and vignette, the Reflector water, the Town-Story-Engine faces, Daniel's glasses on every face (`glasses: true`, `faces/dg_*`,
`src/faces_glasses.py`), the R6 clips and the spring pose animation, the camera and sub-shots, the one-word captions, and the fixed
mixer (`src/audio.py`, s7's cues still in it). `docs/FORMAT.md` and `docs/LAKE_STYLE.md` (+ `docs/lake_style/`) are the law: cuts
on words (median ~1.3 s), linear push-ins, low angles, over-the-shoulder shots, dramatic light, detailed Creator-Store-style sets.

**s7's zoomed-out camera stays the rule:** the same lens as boat2 (never widen the fov), about 50 % farther, median head ~13-15 %
of the frame height, close-ups <= ~20 % (at most 2-3 extreme close-up inserts), faces >= ~8 % when they matter, every camera placed
by hand so nothing blocks it, `PULL` left at 1. See "Zoomed-out camera" at the end.

Read with this file (in s7 / boat2, read only): `../s7/docs/QA_LOOK.md` (the head-size method + the s7 fix list: do not repeat
those faults), `../s7/docs/QA_STORY.md`, `../s7/docs/shotlist.md` (how a shot list for this engine is written),
`../boat2/docs/QA_FIXLIST.md`.

The story is `docs/SCRIPT.md` (copied from `../stories/r4/c_6`: cast, sets, line-by-line shots, the clue -> payoff table),
`lines.json` (42 lines, 427 words) and `pauses.json` (0-based keys). Acts (0-based line indices; SCRIPT.md numbers lines from 1):
**act1 = lines 0-13, act2 = 14-27, act3 = 28-41.**

**Fixed rules.** Daniel (`av2_daniel`, glasses, blue hoodie, `glasses: true`) is the first-person narrator and main character and
must be readable. Mia is `av2_sophie`. If a sound comes from an object, that object is on screen when it sounds. The FINAL is the
normal single-process renderer at 1080x1920 30 fps. Never use Roblox / ElevenLabs credentials, cookies or API keys.

**The key visual** (SCRIPT.md): the night floor (glossy black water, slow ripples, bubbles only under a foot, objects bobbing and
tipping like pool toys, moonlight from the hall window) must read instantly; the stuffed-animal "guards" path must be clearly
visible as evenly spaced items down the hallway in the plant lines (11-13) and again in the twist (38-39). Build it with the engine's
`makeWater()` Reflector (its `WATER_LOOKS` / a sets.js `waterLook` palette: near-black deep and shallow, a cool moon glint) laid over
each room's floor at night, furniture standing dry on it.

Opt-in extras kept from video #2 (`../closest`), used only when a shot asks: the `morning` look and `dawn` sky, the `word#n` cut syntax, the pose options `pedal kick drag walker carry ride lookPh lookSgn`, `CUR.memory`, `CUR.fill`, `stage()`, captions that keep "8:00"-style times.

## How s8 was forked (from s7, 2026-12-21)
- Copied from s7: `src/` (all tools incl. `faces_new.py`, `faces_glasses.py`, `src/models/*.py` as reference; no `__pycache__`),
  `web/` (`scene.js`, `index.html`, the lineup / preview pages), `faces/` (incl. every `dg_*` and s7's new faces), `fonts/`,
  `sfx/`, `anims/`, `textures/`, `build.sh`, `package.json`, `.gitignore` (+ `assets/rbx7`, a symlink here), `docs/FORMAT.md`,
  `docs/LAKE_STYLE.md`, `docs/lake_style/`. `music/user_bg.wav` is a copy (gitignored).
- Symlinks as in s7: `node_modules -> ../lake/node_modules`, `voices -> ../lake/voices` (the 116 MB Piper model is not copied).
- `assets/` is a REAL folder of symlinks, one per entry of `../s7/assets`, each resolved to its real target (lake files ->
  `../lake/assets`, `bt2_*` -> `../boat2/assets`, s7's `cw_*` -> `../s7/assets`), plus `assets/rbx -> ../lake/assets/rbx` and
  `assets/rbx7 -> ../s7/assets/rbx7` (both gitignored). **New s8 GLBs go into `s8/assets/` as real files** next to the symlinks;
  never write into another project's assets.
- `web/story/*` are new minimal placeholders (see "Placeholder state"). s7's real acts / sets / cues stay in `../s7/web/story/`
  as the reference for how a real act is written.
- Renamed: the page host `http://s8.local/` (`src/page.js`), `out/s8_draft.mp4` / `out/s8_final.mp4` (`build.sh`), the package
  name, the Whisper name prompt (Daniel, Mia, Danny, Mom, Dad, guards, nightlight...) in `src/voice_draft.py` and `src/transcribe.py`.
- The voice: `src/voice_draft.py` (s7's method, unchanged) -> `build/voice.wav` + `build/timing.json` (a Piper placeholder).

## File layout
```
web/index.html            page (import map: three from node_modules)
web/scene.js              ENGINE (s7's, only the header comment changed): renderer, lights, sky, looks, grade, bloom, water,
                          place/props, rooms, characters, R6 clips + pose layers, camera + sub-shots, captions, timeline, boot,
                          sound dry run
web/story/sets.js         SETS author: world, interiors (FRAMES), cast, per-frame prop reset, footstep surfaces   (PLACEHOLDER)
web/story/act1.js         ACT 1 author: lines 0-13  (shots + sub-shots + sound beats)                             (PLACEHOLDER)
web/story/act2.js         ACT 2 author: lines 14-27                                                              (PLACEHOLDER)
web/story/act3.js         ACT 3 author: lines 28-41                                                              (PLACEHOLDER)
web/story/cues.js         sound: object sounds read off the screen, ambience overrides, global beats             (empty)
web/story/placeholder.js  FORK PLACEHOLDER (one zoomed-out Daniel medium shot per line); delete when the acts are real
src/render.js             stills / full video (the FINAL render: single process)
src/render_range.js       quick preview of a time range (+ the voice under it)
src/page.js               headless Chromium + file routing (http://s8.local/, no port: parallel PREVIEW renders are safe)
src/audio.py              SFX + music + voice mix (the lake/closest mixer, + boat2's and s7's cues)
src/voice_draft.py        the PLACEHOLDER voice: Piper per line + pauses.json -> build/voice.wav + build/timing.json (word times by
                          faster-whisper small.en offline, then align_words.py)
src/retime_user_voice.md  how to swap in the user's real recording (transcribe.py, cut_user_voice.py, voice_user.py, align_words.py)
src/head_size.py          head-size lint for the zoomed-out camera (reads docs/lake_style/tools/measure.js output)
src/faces_new.py, src/faces_glasses.py   s7's story faces and Daniel's glasses versions (faces/dg_*)
src/models/*.py           the lake's, boat2's and s7's Blender models (reference; new s8 models go in src/models/ too)
assets/                   a real folder of symlinks (see above) + assets/rbx, assets/rbx7 (gitignored avatars)
build/voice.wav, build/timing.json   PLACEHOLDER Piper voice (101.4 s of voice, timing total 101.97 s, 427 words, 4.2 words/s)
build/lines/              the per-line Piper takes (NN.wav raw, tNN.wav trimmed, pNN.wav processed)
lines.json, pauses.json, docs/SCRIPT.md   the story (from ../stories/r4/c_6)
music/user_bg.wav         the user's music (gitignored)
```
The `bt_*`, `gt_*` and `kv3_*` files in assets/ are the boat-v2 kit_v3 toy models the user disliked: do not use them for the
look. `bt2_*` are boat2's harbour and kitchen models, `cw_*` s7's (e.g. `cw_fridge`, `cw_backpack`, `cw_kitchen_room`,
`cw_kitchen_chair`, `cw_bear`): reuse what fits, build the rest (hallway, bedrooms, beds, the stuffed animals, pizza boxes,
sneakers, pillow, nightlight, couch) in Blender into `s8/assets/`.

**Avatars.** Daniel is `av2_daniel` made with `glasses: true` and must stay readable. Mia is `av2_sophie` (as in s7, with boat2's
hair face-window fix in `cast()`). Mom `av2_mom`, Dad `av2_dad`. The neighbour (lines 5-6) is `nbr` = `av_crowd_09` for now, a
stand-in. Daniel's pajama bottoms at night (SCRIPT.md) are not made yet.

## Commands
```
T0=0 T1=6 node src/render_range.js video 360 640 24      # preview -> build/preview.mp4 (with voice), _frames.mp4, _events.json
OUT=build/a2 T0=45 T1=60 node src/render_range.js video 360 640 24   # one OUT per author: no clobbering
STILLS=build/a1_stills SHOTS=0,1,2 FRAC=0.3 node src/render.js stills 540 960   # one still per line (FRAC through it)
node src/render.js stills 360 640                         # every line -> build/stills/ + build/contact.jpg (10x6)
./build.sh draft                                          # 540x960 full film -> out/s8_draft.mp4
./build.sh final                                          # 1080x1920 30 fps, single process -> out/s8_final.mp4
VOICE=draft ./build.sh draft                              # remake the Piper placeholder voice first (src/voice_draft.py)
VOICE=user ./build.sh final                               # cut the user's recording first (src/retime_user_voice.md)
node docs/lake_style/tools/measure.js /home/user/j/shorts/s8 8771 /tmp/.../s8_measure.json 270 480 && python3 src/head_size.py /tmp/.../s8_measure.json
```
**How the final pipeline runs:** `./build.sh final` runs three steps.
1. `node src/render.js video 1080 1920 30` writes `build/frames.mp4`. Before the first frame it also writes `build/events.json`, the cue list from the dry run.
2. `python3 src/audio.py build/events.json build/mix.wav` mixes the sound.
3. ffmpeg muxes the picture and the mix into `out/s8_final.mp4`.

The script runs **no TTS** by default. `VOICE=draft` remakes the Piper placeholder, `VOICE=user` cuts the user's recording (`src/retime_user_voice.md`). **The voice is a placeholder until the user records**, so every cut and cue must be line- or word-relative: sub-shot `at: 'word'` / `'word#n'` / `u`, `wd()` in shots, `H.W(i, 'word')`, `H.at(i, f)`, `H.sub(i, k)` in events. Never type absolute seconds. The timeline is `timing.total + 1.6` (the engine's tail, as in boat2).

**How audio.py takes its cue list:** `python3 src/audio.py [events.json] [out.wav]` (defaults: `build/events.json`, `build/mix.wav`).
- The input is `{ total, events: [{ t, id, g?, dur?, kind?, ... }] }`, with `t` in absolute seconds.
- Ids it does not know are skipped and printed as `unknown cues (skipped)`.
- The voice comes from `build/voice.wav`. The music is `music/user_bg.wav`, looped with 2 s crossfades and ducked under the voice (`1 - 0.55 * voice envelope`). The loudness is set to about -13.5 LUFS with a limiter. These are the lake's mixing rules (closest's levels).

Known cue ids:
`alarm amb bark bell bells bike bodyfall boom cheer chime clamp clunk creak curtain door_close door_open drip drone fire gasp gate handbell_hit hit iron kids knock knock_glass knock_in lap leash lift lock murmur pole_bell rumble shuffle splash splash_s splat stampede step sting swell swish tick tick1 whisper whoosh zoom`.
- `amb` takes `kind` = day / night / dusk / fog / room_night / room_day, plus `dur`.
- `lap`, `murmur`, `drone`, `shuffle` and `tick` take `dur`.
- `step` takes `s` = wood / stone / grass, `g`, `run`.


audio.py also has boat2's sea cues (waves, gulls, rope, tarp, monster...; boat2's key-ring `jingle` is renamed `keyring`) and
**s7's cues** (synthesized, in `ONE` / `GAIN`): `clink rattle whine squeak slide zip jingle buzzer moo burp clap scrape tink scream
trickle`, the amb kinds `claw arcade kitchen cloud`, `cheer` / `drip` with `dur`, and `cut` (seconds) on any cue: the sound is cut
there with a 0.12 s fade (an object's sound ends with its shot). Of these, `squeak` (the duck, line 14), `zip`, `clap`, `door_open`
(line 19), `bodyfall` (the faceplant 14, the crash onto her bed 36), `splash_s` / `drip` (toys on the black water) and `scream`
fit s8. **s8 still needs its own cues** in audio.py + `web/story/cues.js`: the black water's slow lap / gurgle in the hall, a soft
"plop" + bob for a toy landing on it, a sinking glug (the three-second sink), the nightlight's click-out, a pillow / backpack thud.
- The user's rule: the object is on screen when it sounds. s7's cues.js checks it in the dry run (`H.inView`, a ray from the lens);
  copy that gate (`../s7/web/story/cues.js`: `SRC`, `srcSeen()`, `ptsSeen()`, `occluded()`) when the s8 cues are written.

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

Story handles live on `E.SET` (in s8 now: `SET.hall`, `SET.danRoom`, `SET.miaRoom`, `SET.living`, `SET.kitchen`, `SET.MAP`). sets.js fills it and the acts read it.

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
- `makeChar(id, { av, face, fmap, pale, reflOnly, glasses })`. `glasses: true` (Daniel) swaps every face for its `faces/dg_<file>.png` version, so he wears his round glasses on EVERY expression (the round-eye faces get a bridge, the dot-eye `f_c_*` faces and the blink get the same lenses drawn in). Rebuild them with `python3 src/faces_glasses.py` after changing `faces/`. The s8 cast is: `dan` (av2_daniel, the narrator, must stay readable), `mia` (av2_sophie), `mom` (av2_mom), `dad` (av2_dad), `nbr` (the neighbour, av_crowd_09 stand-in). No townsfolk are made yet (`crowdAv(i)` gives the lake's order if a shot needs them).
- `S(id, pos, ry, pose)` shows a character this frame. `ry = 0` faces -Z, and `face2(from, to)` gives a heading toward a point.
- `walk(id, a, b, u, t, { speed, ...pose })` keeps the stride locked to the ground, and the sound dry run hears its footsteps.
- Pose options: `t talk hold reach point waveR waveL armsUp ring knock scared cower fall climb cheer clap sit lie float look sad run sneak headX headY calm lookAt ('cam' | 'near' | Vector3) lookW face noRefl pedal kick drag walker carry ride act emote`.
- `act: [[t0, 'clip', { upper: true | 'T', only, loop, hold, w, s, rate }], [t1, null]]` plays real R6 clips (`E.CLIPS`, from `anims/r6.json`) cross-faded over 0.2 s.
- Weights can come from `snap()`, so they spring in with a small overshoot (the lake's pose-to-pose animation).
- Faces: `normal blank scared sad closed smile` (**the evil grin**), `happy` (the friendly smile), `worried grin talk shock black hollow`, and every `f_<file>` in `faces/`. That includes the added Town-Story-Engine-style `f_c_scream f_c_terror f_c_brave f_c_tears f_c_gasp f_c_wail f_c_angry_open f_c_sad_open f_c_talk_open f_c_worried_open f_c_cry_smile f_cry f_scream`.
- Each avatar's own face plan (`meta_cast_v2.json`) maps `normal`, `talk`, `scared`, `sad`, `happy` and `smile` to their files.
- Measured heights: Daniel's eye line is about 1.78 above his feet (his head spans 1.48–2.15). Mia's head is about 1.54, Mom's 2.04, Dad's 2.16, the mayor's 2.22.

**Editing.** Line `i` gets `sub[i] = [ ...sub-shots ]`. The cuts land on words (the placeholder's now, the user's recording later: same words, so the edit carries over). Fields of a sub-shot:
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

## Worked example (one line, lake style; the s7 / boat2 example: names and line numbers are not s8's)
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
- `web/story/sets.js` is an almost empty world: a grass plane and four of the lake's houses on the +X/+Z side of the origin (the
  outdoor stand-in for line 0), and five of the lake's `room()`s (12 x 10 x 6, open toward +Z) far away: `FRAMES.HALL` (300, 0, 0)
  with a window and the night-garden backdrop in the back wall, `FRAMES.DANR` (340, 0, 0), `FRAMES.MIAR` (380, 0, 0),
  `FRAMES.LIV` (420, 0, 0, with a window), `FRAMES.KIT` (460, 0, 0). `LOOKS` is empty, `reset` / `after` do nothing, and
  `surface()` gives wood indoors, grass outside. The cast is `dan`, `mia`, `mom`, `dad`, `nbr` (only Daniel is shown).
  None of the SCRIPT's sets exist yet: no black-water floor, no hallway, no beds, no stuffed animals.
- Every line is one zoomed-out Daniel medium shot from `placeholder.js` (spots `town`, `hall`, `danr`, `miar`, `liv`, `kit`; looks
  dusk / office / indoor by the SCRIPT's sets and time of day; a face per line): r 4.6, e -6, fov 40, aimed at his chest, a 7 %
  push-in. Outdoors the lens stands on the low dusk sun's side so his face is lit. Measured with measure.js + head_size.py:
  Daniel's head median 14.2 % (p10 13.9, p90 14.6, max 14.6 %), 0 sub-shots over 20 %, 0 occluded.
- `web/story/cues.js` is empty (exports dry / ambience / beats doing nothing): only the engine's ambience beds and footsteps play.
- The placeholder voice is Piper (`src/voice_draft.py`): 42 lines, atempo 1.21, 4.21 words/s overall. Piper runs the staccato
  lists together (26, 27, 32: "Frog." got a 0 s word, 29's "Two." was not heard and was squeezed in by align_words.py), so the
  word cuts there are only approximate until the user's recording replaces it (`src/retime_user_voice.md`).

## Zoomed-out camera (the user's change for s7, kept for s8)

The user asked: "make the camera in every scene more zoomed out", and chose **option B** on the test sheet `../boat2/out/zoom_test.jpg`: the camera about **50 % farther** from its subject than in boat2, with the **same lens**. Do not widen the fov (boat-v2's 70-degree wide lens was disliked; keep the lake's fov 30-56, median ~44).

**Targets** (head = the head mesh's angular height, no hair or hat, as a fraction of the frame height; the metric of `docs/LAKE_STYLE.md` §3):
- boat2 measured a median head of **21.6 %**. Here the median is **about 13-15 %** (the lake's Daniel was 15 %).
- Close-ups no bigger than **~20 %**. At most **2-3 extreme close-up inserts** for big moments (an eye, a hand, a sign: in s8 e.g. the last shoe sinking in 29, the bed edge under Mia's hand in 21, the open fingers in 41).
- Wide establishing shots are allowed (in s8: the aerial town at sunset in 0, the long moonlit hall in 20 / 24 / 38, the top-down hall in 38).
- When a face matters, the head is **>= ~8 %** so it reads on a phone. Daniel (glasses) must stay readable.
- Characters' upper bodies and the place around them are visible.

**How to author it.** With fov 40, the head (0.46 units for Daniel) is about 14 % at r ~4.6 from the look point at chest height; boat2's close-up was r 3.0 (~21 %). For another fov the distance for a head fraction h is about `d = 0.46 / (2 h tan(fov / 2))` (fov 44: d = 4.1 for 14 %; fov 34: d = 5.4). **Place every camera by hand.** The test showed that just multiplying the distance puts the camera behind walls, rails and props, so:
- outdoors, keep the 4-7 m in front of the subject free of props, or move the subject;
- interiors must be big enough (build rooms at least ~14 m deep and ~12 m wide), or keep the camera inside the room's open side; never put the lens behind a wall;
- check every shot with the occlusion raycast below.

**The engine's global `PULL`** (query `pull`, env `PULL`, in `scene.js` `cam()`) multiplies every camera's distance from its look point. It was only for the test sheet. **Do not rely on it for the final**: author the distances in the sub-shots and leave PULL at 1 (`src/page.js` only passes it when the env var is set).

**How to measure.**
```
node docs/lake_style/tools/measure.js /home/user/j/shorts/s8 8771 /tmp/claude-0/s/949951425115/scratchpad/s8/m.json 270 480
python3 src/head_size.py /tmp/claude-0/s/949951425115/scratchpad/s8/m.json      # add -v for a per-sub-shot table
```
`measure.js` (port is any free one) opens the page with `?lab=1`, renders 3 frames (12 / 50 / 88 %) of every authored sub-shot, projects each visible character's head mesh, and raycasts from the lens to the head centre to flag occluders. `head_size.py` prints the median head of the main character (the largest unoccluded head in frame) and of Daniel, the share of samples above 20 % and below 8 %, the sub-shots over 20 % (keep these to the 2-3 inserts), and every occluded head. `python3 docs/lake_style/tools/analyze.py` gives the full LAKE_STYLE table (shot classes ECU/CU/MCU/MS/FS/WS, angles, pitch). Measured on the s8 placeholder: median 14.2 %, max 14.6 %, 0 occluded. Then LOOK at the frames (stills at FRAC 0.2/0.5/0.8, `node src/render.js stills`) – the numbers do not show a prop half across a face.

**s8 hall note.** The hallway is the key set and a long, narrow space: build it wide enough (or with its walls hideable per shot,
as s7's `hideNow`) that the lens can stand 4-7 m from a subject and still see the evenly spaced guards and the black floor; use the
long axis for the wides (Daniel's door -> Mia's door) and keep every camera inside the walls.
