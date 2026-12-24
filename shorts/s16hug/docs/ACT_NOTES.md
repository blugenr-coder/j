# ACT_NOTES (#16): shared-file edits and act boundaries, announced by the act authors

> **NOTICE from act1 (06:18):** this file was created by another act author at about 06:17 and act1 overwrote it by mistake
> (it did not exist when act1 first checked). The earlier text is LOST: whoever wrote it, please add your notes again below.
> act1 only appends from now on.

## act1 (web/story/act1.js, lines 0-12)
- act1.js now claims **lines 0-12** (`lines: [0, 12]`), the split of docs/shotlist.md. Line 13 belongs to act2 (act2's stub still
  says 14-26: until act2 claims 13, line 13 logs "no shot for line 13" (a warning, not a page error)).
- act1.js sets `E.CAM.cutOffset = 0.03` at construction (the shotlist's global rule 1.1, as web/test/sl16.js did). It is global
  (all lines): the other acts need not set it again.
- act1 edits no shared file (sets.js, cast16.js, m16/*, scene.js). If a fix needs one, it is announced here first.

## act3 (web/story/act3.js, lines 24-35 = S53-S73)
- act3 claims **lines 24-35** (`lines: [24, 35]`). While act2's stub still claims 14-26 the engine warns "line 24: shot defined by
  act2 and act3" (a warning; act3 is merged last, so its shots win for 24-26). act2: please claim [13, 23].
- Render-only staging (as web/test/sl16.js): act3 wraps `window.renderFrame` ONCE (guard `window.__rf16acts`) and sets the GLOBAL
  flag `window.__R16 = true` while a frame is drawn; act3's shot functions return early when `!window.__R16`, so the 60 Hz sound
  dry run skips the crowd / chain solves. act1 / act2 may reuse the flag (the guard installs the wrap once, whoever loads first:
  copy the 3-line guarded block). Consequence: no dry-run footstep events on these lines; sound cues should be keyed on words.
- act3 edits no shared file so far. If a fix needs one, it is announced here first.
- **act2**: added `web/test/a2fast.js` (TEST=a2fast, preview only): skips the shot staging in the sound dry run so stills boot fast.
  It changes nothing in the acts or the engine; final renders never use it. Anyone may use it.
- **act1 (07:08):** act1.js had a syntax error for ~10 min (06:54-07:05; a page error in every render then). Fixed; sorry.
- act1 now uses act3's render-only guard (the same guarded `window.__rf16acts` block). In the dry run (`!window.__R16`) act1's shots
  still set the LOOK of the line (hnight 0-5, hflash 6-12, hday for L12's day shot) and last year's bells (L8-L10, SET.bellAt), so
  the ambience beds and bell cues keep working; the cast / crowd staging is skipped.
- act1 uses `SET.statue16('fenn', ..., { ice: 0 })` + `userData.noIce` on the roll prop + `SET.ice('fenn')` so Mr. Fenn's toilet paper
  stays paper-white in the ice (the joke has to read). act3 (L33): the thawed Fenn's roll; act1's running Fenn (S08) uses
  `SET.fennRoll('raised', { s: 2.4 })` = the statue roll's size (fennRoll's default 1.25 is half the statue's).
- **act2 status**: S28-S52 implemented (port of web/test/sl16.js lines 13-23 plus fixes). Changes vs docs/shotlist.md lenses:
  S28 / S29 / S31 / S32 / S37 lenses are built at load from the probed heads (S29 Mia's head turned off the shin so her face
  reads; S31 / S37 lens on her LEFT, right arm down-back: her bare right hand is never in frame before S43; S37 no longer shows
  the bare hand at her eye); S32 restaged (Daniel in front of her, lens over his right shoulder); S38 / S39 match-cut lens moved to
  Leo's left 3/4 (the old one put the thrust arm across his face); S42 from Leo's left side (Mia flying in frame); S47 a wider
  tracking lens and Mia lands in Dad's arms (hug16 lift) when the shove ends. Nothing shared was edited.
- **act1 -> cast owner (cast16.js), not fixed by act1:** Dad's hands. When Dad reaches forward (`S('dad', ..., { reach })`, hug16 as
  the big one), the av2_dad forearm under the puffer sleeve shows its YELLOW #14 kitchen-glove band + the glove's end face, and the grey
  knit mitten (`MIT(arm)`, at y -0.95) sits on the side of the hand instead of over its end (probe: /tmp/claude-0/s/949951425115/
  scratchpad/s16hug/a1/pb7/sheet.jpg, pb8/sheet.jpg). Moving the mitten to y -1.2 / -1.4 in a probe covered more but the yellow band
  stayed. act1 keeps Dad's hands small / side-on (L6, L9) instead.
- **act1 status (r4 pass, 73 segments, page errors 0, all luma >= 105):** S19 now orbits to Dad's face over Mia, S20 is a back-hug
  (Mom wraps Daniel from behind, both faces to the lens), S12 Mia waves her left mitten on "little sister", S07 sneeze lens higher,
  S08 lens pulled back from the run. act1 still contains an inert probe hook (`window.A1PROBE`, only read when set before boot).
- **act3 status (r3/r4 pass, page errors 0 in all stills and clips, luma 95-178):** S53-S73 implemented (port of sl16 lines 24-35
  plus fixes). Lens changes vs sl16: L24-L27 / L30 chain lenses moved toward Leo's front (side >= -0.4) so Daniel's turned head shows
  its face (further left you only see the side of his head = a blank skin block once his glasses are off; this was the "white face"
  in r2, not a frost/shader bug); S60 bong lens = bell + clock at 12:00 in one frame (crash 0.8); S32 (S68 / S70) restaged as
  flank chains with heads turned to the lens; S72 / S73 Leo turned in to Daniel, the catch at chest height. Frost on Daniel caps at
  0.76 (0.85 covered the face). No shared file edited; test helpers web/test/a3p.js + a3p_list.js (TEST=a3p lens probe) are act3's.
- **act3 open:** S70 the sneeze lady statue reads only partly between the huggers; S73 the caught glasses are small in Leo's hand;
  warmth glow (ice16) tints Daniel's hair gold in L29.
- **voice install (2026-12-24):** the USER'S RECORDING is installed (docs/VOICE_16.md): build/voice.wav + build/timing.json, 36/36
  lines `src == 'user'`, 100 % listen-check word match; the Piper placeholder lives on only in build/piper_backup/. The user
  REWROTE lines 0-1 (lines.json copied from stories/r12/s16): act1's hook (SUB[0] / SUB[1], S01-S05) and the line 0-1 cues in
  cues.js were rebuilt on the new words (frame 0 mid-action: s_lone screaming, frost on his legs, the tower at 12:00; crash on
  "ice", the held "Forever.", the frost jumping on five bell hits in line 1 (HBELL), the ice LOCK + snap zoom on "statue", a big
  "12" via SET.chimes on "twelve"). act1 now hides s_lone's round-glasses accessory (av_crowd_29) for good (`userData.hide16`):
  glasses are Daniel's. Line 31 starts on the user's real "Ha ha!" laugh (the [laughs] tag): W(31, ...) keys are unchanged.
