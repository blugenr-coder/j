# s22stand setup ("We Sleep Standing Up", video #22)

Project: `/home/user/j/shorts/s22stand`, a fork of `/home/user/j/shorts/s21push` (the newest engine). It has:
- the #15 cast with the face flip fix, plus the #17 / #18 / #19 / #20 / #21 cast layers (cast21.js is the active layer);
- kit12.js and the m12 / m14 / m15 / m17 / m18 / m19 / m20 / m21 libraries;
- render_par.js with PAR_WARM + filmTotal(), page.js (idle wait + 900 s READY timeout), render_chunks.js, par_measure.js /
  par_plan.py;
- captions only, the voice install tools, and audio.py (default music = the user track music/user_bg.wav).

Story: `/home/user/j/shorts/stories/r12/s22` (lines.json 37 lines / 440 words, pauses.json, tags.json). THE WORDS DO NOT CHANGE.
SCRIPT.md is `docs/SCRIPT.md`: story, sets, characters with looks, the Long Man + prop designs, sound note, per-line on-screen beats,
clues -> payoffs, rule check. SCRIPT.md + ELEVENLABS.txt + TITLE.md are also in `docs/story22/`. READ SCRIPT.md FULLY.

NO UI except the one-word captions (standing user rule). SCRIPT.md line 0's 'Title text "WE SLEEP STANDING UP"' and line 13's
"diagram-style shot" (do it with the set + lens, not overlays) are NOT drawn. In-world text that is part of the set is fine (the
carved stone, the painted DOWN, the CLEAR YOUR DESK note, shop signs, the BOARDS FOR SALE / TRIPLE STRAPS banners).

## 1. What was copied (from s21push, `cp -a`, symlinks kept as symlinks: 337 links, same as s21push)
- Everything except `build/`, `out/` (both start empty here, apart from the voice below), `p0/` (none in s21), `docs/` (only the
  engine docs + refs below) and s21's lines / pauses / tags. Copied: `.gitignore`, `anims`, `assets` (incl. t12_* .. t21_* GLBs and
  the symlinks into lake / boat2 / s7: **before changing an asset that is a symlink, copy it into s22stand/assets and replace the
  link**), `faces`, `fonts`, `music` (user_bg.wav), `sfx`, `textures`, `package.json`, `build.sh`, `src` (all tools + `models/` with
  the bpy scripts t12_* .. t21_*), `web` (scene.js, story/cast12..cast21.js, kit12.js, m12..m21, rig15.js, dragons14*, proto/,
  web/test/), `node_modules -> /home/user/j/shorts/lake/node_modules`, `voices -> /home/user/j/shorts/lake/voices`.
- Docs kept: ENGINE.md, ENGINE_R8.md, FORMAT.md, LAKE_STYLE.md, LENS_R8.md, LOOK_R8.md, MODELS_12.md, STAGING.md,
  PARALLEL_RENDER.md, ASSETS_12/14/15/17/18/19/20_ref.md, shotlist_12/13/14/15/17/18/19/20_ref.md.
  New refs: **`docs/shotlist_21_ref.md`** (= s21push/docs/shotlist.md) and **`docs/ASSETS_21_ref.md`** (= s21push/docs/ASSETS.md).
- Not copied (read in place in /home/user/j/shorts/s21push/docs): SETUP_21, VOICE_21, **FINAL_STEPS_21 (the 1080 par-render
  recipe: reuse it at the end)**, ACT_NOTES, HUNT_NOTES, story21, review*. The quality audit to read: 
  /home/user/j/shorts/strategy/BUG_AUDIT_19_21.md.
- The s21 story files (act1-3, cues, sets, stub) are in `/tmp/claude-0/s/949951425115/scratchpad/s22stand/setup/s21_story_orig/`;
  the originals are still in s21push.
- Reference frame sheets (1 frame / 4 s, 180x320 tiles) in `/tmp/claude-0/s/949951425115/scratchpad/s22stand/setup/`:
  **`ref_s21_final.jpg`** (new, looked at), and `ref_s20_final.jpg`, `ref_s19_final.jpg`, `ref_s18_final.jpg`, `ref_s15_final.jpg`,
  `ref_s13_final.jpg` (copied from s21's setup). What #21 shows: the camera always moving; wide-ish framings with characters + set
  readable, eyes in the upper third; one lower-case word caption at ~66 % height; the threat in most backgrounds; low wides with the
  giant filling the top half; interiors framed with the table / window in the foreground.

## 2. Renames and tools
- `build.sh`: s22 header, `out/s22_draft.mp4` / `out/s22_final.mp4`; the **VOICE=draft** path is back (as #19: `VOICE=draft
  ./build.sh` = `LS=0.52 GAP=0.40 SENT=0.37 COMMA=0.30 python3 src/voice_draft.py`) and VOICE=user (TEMPO=1.05 voice_user.py +
  align_words); docs/VOICE_22.md.
- `src/par_plan.py`: project 's22stand'.
- `src/voice_draft.py`: #22 header, NAMES (Mia, Daniel, Danny, Dad, Mom), the #22 Whisper name prompt, "I'M" read as "I'm".
- `src/transcribe.py`: the #22 Whisper name prompt (Daniel, Mia, Danny, the Mayor, the baker, the Long Man, Fresh today!, Thud,
  eyeless, Yep, CRASH, I'm... fine, DOWN, TELL THE TRUTH!, I'M SCARED TOO!, the bakery awning, AT NIGHT, IF YOU LIE, Tap, OKAY!
  GRANDPA PAINTED IT! TO SELL BOARDS!).
- `src/cut_user_voice.py`: the alias tables are kept (s18-s21) + an s22 table (longman / 'long man' / lawman, yep / yup, okay / ok,
  grandpa variants, crash variants, thud, tap, danny, mia's, eyeless, awning / yawning, cell -> sell, babies, backpacks) + s22 JOINs
  (eye less, under neath, no body, sun rise, roof tops, o k, back packs, on to, long men) + a NEW in-order alignment fallback for a
  line with one inserted / dropped word (docs/VOICE_22.md step 5).
- `src/voice_user.py`: no story hacks (checked the whole file: only generic line / partial / placeholder logic; one comment changed).
  `src/align_words.py`, `src/audio.py`, `src/render*.js`, `src/page.js`, `src/par_measure.js`: unchanged.

## 3. Voice: docs/VOICE_22.md
A **PIPER PLACEHOLDER** (the user has not recorded yet), made exactly as #19: `build/voice.wav` (140.77 s) + `build/timing.json`
(total 141.37 s), 37/37 lines `src: 'piper'`, 440 words == lines.json word for word; copy in `build/piper_backup/`. Listen check
94.8 % (Piper slurs listed in VOICE_22.md). The install steps for the user's real recording (transcribe -> cut_user_voice ->
TEMPO=1.05 voice_user.py -> align_words) are in VOICE_22.md and were REHEARSED on the placeholder's own transcript: 37/37 lines cut
(1 PARTIAL from a Piper slur), voice_user + align_words -> 37/37 user lines, words == lines.json.
EVERY camera key / action / cue must be keyed with W(line, 'word'): the timing will move when the user's voice comes in.

## 4. Story files (web/story)
- **`sets.js`** (from s21push's, which was still the setup version + cast21):
  - header rewritten for #22 (what is kept, what to reuse, the #22 to-do list in the set block);
  - NEW lazy `LIB21` (street21 / world21 / kings21: not built, not imported at boot). LIB / LIB14 / LIB15 / LIB17 / LIB18 / LIB19 /
    LIB20 unchanged (lazy, not called). REUSE: LIB18 (street18 houses / lamp posts, rooms18 kitchen), LIB19 (town19 square, rooms19
    bakery, world19 bedroom / kitchen), LIB20 (square20), LIB21 (street21 houses, world21: the t17_bakery with its STRIPED AWNING,
    town hall + the Mayor's crate t21_crate + megaphone, kitchen). Crowd extras: cast14 TOWN + VILLAGERS v0-v35, cast17-cast21
    extras (s19chair / s20door / s21push crowds are all in EXTRAS already).
  - kept: `CAM { fov: 85, tail: 1.7 }`, buildKit, SET.lantern, fog17 (SET.billboards: puffs for mist / bonfire smoke), the r8
    image fill, SET.desatWorld, SET.flash, home(), the sky-follows-lens boot(), reset / after; cast() = the #21 cast layer.
  - `CAPCFG.keep` = Daniel, Mia, Danny, Mom, Dad, Long, Man, I / I'm / I'd / I'll / I've ("the Mayor" lower case; Long + Man occur
    only in "the Long Man"). Checked in the stills: "Mia's" keeps its capital, every other caption is lower case.
  - **LOOKS** (PLACEHOLDERS, luma-checked on the stub only): `fnight` (MOONLIGHT, most of the film), NEW `fdawn` (pre-dawn deep blue
    + low warm sun: 12, 31-33), `fday` (the daytime square 4-5, 9, 16), `fdusk` (Monday dusk at the door, 7), `froom` (a lit
    interior), `fgold` kept (world18 reads it). `fstorm` / `fsun` (#21) removed. The design part makes the real moonlit night
    (cool blue, faces lit, >= 60), the night bedroom, the sunrise flood (12), the bonfire light.
  - ASSETS unchanged.
- **`stub.js` + `act1.js` (lines 0-12), `act2.js` (13-25), `act3.js` (26-36)** are SETUP STUBS (the s21 street21 / kings21 / world21
  acts are gone): one shot per line (Daniel, + Mia / Dad / the Mayor on some lines) at SET.MAP.Stub, the look per line from
  STUB_TABLE, r8 sub-shot, fov 85, eased orbit. Replace them wholesale; real shots key on W(line, 'word').
- **`cues.js`**: a stub with only ambience() (fnight / fdawn -> 'c19_night', froom -> 'f18_room', else 'f18_day'); no dry() /
  beats(). NB `src/audio.py` still runs s21's `s21_finish()` block in the mix (the user's track gated by s21's 'push21' schedule
  event, which this stub never sends). The sound part must replace it with an s22 block (crickets, distant THUD steps + glass
  jingle, tik on the taps, the glass explosion on CRASH, birdsong + sting on the sunrise, BOING on the awning, the bonfire, the
  music plan: pulse Mon -> Thu, near-silence 18-19, hit on 20, silence on 27, piano from 34) before any mix. Not run in setup.
- STUB SET (setup only, sets.js build()): SET.MAP.Stub = (0, 0.12, 0); grass disc, a COBBLESTONE road, concrete sidewalks, 8
  houses, picket fences, a parked car, an oak, a bush, a hydrant. Remove it when the real sets come in.
- Not changed: scene.js, kit12.js, cast12..cast21.js, m12..m21/*, rig15.js, web/test/*. No dev hooks were added.

## 5. Verified
- `STILLS=/tmp/claude-0/s/949951425115/scratchpad/s22stand/setup/stills SHOTS=0,2,4,6,7,12,13,19,20,26,31,36 FRAC=0.5 node src/render.js stills 540 960`
  - **page errors 0**; 14 warnings (cast-layer height logs + SwiftShader "GPU stall due to ReadPixels"). Log: `.../setup/stills.log`.
    cast20 reports "lines 37".
  - Mean luma: 0 123.7 (fnight), 2 152.2 (froom), 4 163.4 (fday), 6 139.8, 7 125.8 (fdusk), 12 103.1 (fdawn), 13 140.5, 19 137.0,
    20 146.8, 26 125.7, 31 110.7 (fdawn), 36 124.1.
  - Contact sheet: `/tmp/claude-0/s/949951425115/scratchpad/s22stand/setup/stills_contact.jpg` (looked at): glasses on Daniel in
    every still, his own blue hoodie, hair dark under night / dawn / day; faces upright; feet on the sidewalk; textured cobbles /
    sidewalk / grass; one word caption; the moon + stars on fnight.
  - Seen in the stub stills (the stub framing is NOT the target): tight framing, Dad's head cut by the top edge in 2 and 7 (the real
    shots must be zoomed-out: heads never cut); fdawn on the stub reads as night (the sky dome is the engine 'night' one): the design
    part adds the deep-blue horizon / the orange sunrise flood.
- No clip render was made in setup (stills only).

## 6. INCIDENT (setup, 19:38:58 UTC) - shared assets clobbered and RESTORED
While listing s21push's symlinks I ran `... | xargs -I{} sh -c 'echo {} -> $(readlink {})'`: the unquoted `>` was a shell redirect,
so it OVERWROTE the targets of 49 symlinks (the real files in `/home/user/j/shorts/lake/assets`, `boat2/assets`, `s7/assets`, e.g.
house.glb, bt2_kitchen_counter.glb, bt_lantern_post.glb, nt_oak.glb, cw_kitchen_room.glb, st_gate.glb, 8 *.qa.json) with one line of
text. Detected by the first still render's page error (`"./assets/b"... is not valid JSON`). All 49 were restored with
`git checkout HEAD -- <files>` (they are tracked in /home/user/j; git status clean for them afterwards; every .glb starts with the
glTF magic again, every .json parses). The list: `/tmp/claude-0/s/949951425115/scratchpad/s22stand/setup/clobbered_files.txt`.
The files were broken from 19:38:58 to ~19:50 UTC: **any render by another agent in that window that loaded one of them may have a
page error or missing props and should be re-run.** Nothing was committed.

## 7. Not done here (next parts)
Everything of the story (SCRIPT.md):
- **THE LONG MAN**: bpy `src/models/t22_longman.py` -> `assets/t22_longman.glb` (~25-30 m, very thin blocky limbs, matte black + a
  faint blue rim at night, eyeless smooth head, extremely long 3-joint fingers), and the rig as pure functions of t keyed on words:
  slow long-stride walk, lean-down, window reach (fingers bending through a window), grab, squeeze, fingers-open release, the
  one-finger shoulder tap.
- **Props**: the STANDING BOARDS (wood, leather straps + buckles; snapped-strap, triple-strap, the Mayor's GOLD board with red velvet
  straps, a tiny dog board, hanging baby backpacks), THE CARVED STONE (carved AT NIGHT, IF YOU LIE, THE LONG MAN TAKES YOU + the
  crooked bright-white painted DOWN with a drip; scratched / flaking variant; moonlit glowing variant), the green fuzzy bread (+ fly
  particles), the CLEAR YOUR DESK box (plant, stapler, note readable on a phone), the white paint bucket + brush, the BOARDS FOR SALE
  stall + TRIPLE STRAPS banner, the bonfire of boards, two real beds, the Mayor's crate + megaphone (t21 assets exist).
- **Sets**: the family BEDROOM at night (two boards side by side, the window with a visible SILL at the boards' head height,
  curtains, rooftops outside, Mom + Dad's boards on the side wall, the dog board), the TOWN SQUARE (cobbles, the stone on its plinth,
  the bakery + striped awning, the stall, the row of houses with the seven empty windows), the bakery's upstairs window, the
  friend's house window, the ROOFTOPS from above at night (the flight), the awning landing, the bonfire square, the ending bedroom
  with beds. Textured ground everywhere.
- **Cast**: Daniel's pyjama shorts at night, Mia's stuffed bunny + the wide-open eyes / trembling / sobbing faces, the baker's flour
  face, the friend's dad (loosened tie, big grin), the Mayor's nightcap + gold board, Mom + Dad asleep upright (unnamed, background),
  the strapped-to-a-board pose (back + heels ON the board, straps across), lying flat on the floor, the dangling grab / ankle-hold
  poses, the mid-air hug, the landing on the awning.
- **Looks**: the real moonlit night (>= 60, faces lit by moonlight), dawn / sunrise, day (>= 80); Daniel's hair dark under every one.
- **Shots**: all staging + shots in the #15 + #13 + #18 + #19 + #20 + #21 grammar (docs/shotlist_*_ref.md). Frame 0 = already
  mid-action: a long black hand sliding through a window toward a sleeper on a board, the Long Man's scale readable.
- **Sound**: an s22 block in audio.py replacing s21_finish + the cues (SCRIPT.md sound note), every cue on a word.
