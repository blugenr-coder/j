# QA_FIXLIST: independent check of the user's fix list (before the final render)

The user's list, checked again by eye on fresh renders after the glasses, act 1, act 2 and act 3 fixes were in.
Two shots still failed (41b and 48); both are fixed in `web/story/act3.js` and checked again. All renders had
0 page errors (the usual 5 warnings: the cues.js report and GPU ReadPixels stalls).

## How it was checked

- Stills of all 59 lines at FRAC 0.2, 0.5 and 0.8 (540x960, `node src/render.js stills`), put on numbered sheets
  (4 lines x 3 FRACs each). Scratch: `/tmp/claude-0/s/949951425115/scratchpad/boat2/fix/v/s_*.jpg`.
- 24 fps range renders (360x640, `src/render_range.js`) cut into timestamped strips where motion matters:
  25 (55.6-58.5 s, 5 fps), 35-37 (80.3-81.6 s, 8 fps), 40-44 (88.0-95.4 s, 4 fps), 48 (102.6-104.3 s, 8 fps).
- Mean luma of every still, to catch black or white frames.
- A pixel diff of every FRAC 0.5 still against the earlier stills (`peek2`), to see which lines changed. The changed lines are
  1, 3, 11, 12, 24-27, 36, 38, 40-50 and 53-56. I looked at each of them at all three FRACs.
- Final sheets (FRAC 0.5, after the last fixes): `out/fixed_1.jpg` (lines 0-19), `out/fixed_2.jpg` (20-39), `out/fixed_3.jpg` (40-58).

## The list

| item | result | evidence |
|---|---|---|
| Daniel's glasses, everywhere | **pass**. Lenses show in every Daniel frame at 0.2/0.5/0.8: 0, 2, 3, 7, 8, 10-12, 14, 19, 20, 23-26, 28, 30, 35, 38, 40-44, 46, 49, 53, 55. 25 underwater and 26 coming up keep them; the fly-off prop is hidden (`FLY_GLASSES = false`, act2.js). **41b failed** (see below), now fixed | sheets, strips a/c |
| 26, 38, 42, 44, 53, 55 | pass. In 44 the glasses are small with his arm boxes at the frame sides, but clear of his face | s_24, s_36, s_40, s_44, s_52 |
| 1 readable | pass. A sharp serpent silhouette with a cold rim and two glowing eyes, top-down along the trawlers. Dark (mean luma 13-28) but the shape and eyes read at all three FRACs | l1.jpg |
| 3 readable | pass. 3a Daniel at the window, glasses; 3b the night harbour through the glass, no glare blob | s_0 |
| 25 readable | pass. "flew": Daniel big, glasses; "hit": white flash (about 0.2 s, the sting); "freezing": the lit splash at the pier; "black": underwater, glasses on. The FRAC 0.5 still lands in the flash, so it looks washed out on the sheet. In motion it reads | st_a.jpg |
| 27 readable | pass. 27a the family in the gust (dark, busy, unchanged); the tarp billows and flies off; the green boat by "boat" | s_24 |
| 40 readable | pass. Daniel big in the water, glasses, rope up to the right, his reflection | s_40 |
| 24: no occluder | pass. The fisherman counts into the lens; his shirt is the bottom 40 % | s_24 |
| 45: no occluder | pass. 45a Mia with the knife beside her face, 45b the blade on the rope (dark lower half, no hand) | s_44 |
| 47: no occluder | pass. 47b Mia's face clear. 47a (the mayor, crash) is dark under the hat brim, his brows read | s_44 |
| 50: no occluder | pass. 50a Dad's face clear; 50b DANIEL on the hull, D and L close to the edges | s_48 |
| 36 clear | pass. Pier head with the town on its edge, Daniel small and blue in the water, the shadow longer than the dock beside and under it (a fin of the shadow reads as a dark floating ellipse) | s_36, st_b.jpg |
| Mom's face, 11-12 | pass. 11 her face at all FRACs (her arm covers the lower third before the turn); 12 OTS, her face to us. 12@0.8 is Daniel in profile, one lens | s_8, s_12 |
| Act 3 light variety | pass. 40-44 grey-teal storm, 45-46 deep gold, 47-52 pink dusk, 53-56 blue dusk into night with stars, 57-58 night | fixed_3.jpg |

## Fixed in this pass (act3.js only)

1. **41b "she screamed": glasses did not read.** At 0.8 and in the strip (89.25-89.75 s) the camera sat outboard of Daniel while
   his head turned up to Mia, towards the hull, so the shot showed his hair and one lens. A camera on his face side does
   not fit there, because his head is against the hull. Fix: in 41b he looks into the lens (`lookAt: 'cam'` for the `dan` tag) and the
   camera is `faceCam('dan', 15, 14, 1.9)`, in front of him and a little above. Checked at FRAC 0.66/0.75/0.8/0.85/0.97 and on a
   5 fps strip (88.0-90.0 s): both lenses big and clear, his reflection under him, the rope at the left edge and off his face.
   41a (Mia screaming) is unchanged.
2. **48 "Dad ran down the dock": his arm boxed over his mouth.** The act 3 report said this was fixed, but at FRAC 0.2/0.5
   and in the strip (103.10, 103.60 s) his running arm swing still crossed his mouth, and the hat brim shaded his eyes.
   Fix: `amp: 0.55` on his run (a smaller arm swing), he looks into the lens while running (the boat is behind the camera), and the camera
   is a little less low (`a: 150, e: -5`, was 158/-8; still below his eyes). Checked on an 8 fps strip: his face
   (eyes, brows, moustache) is clear in all 14 frames, and the arms stay under his chin. (Tried first: e +4 from above,
   which was worse because the hat brim hid his eyes. Reverted.)

Also: `docs/shotlist.md`'s old continuity note ("no glasses from 25a on") is marked SUPERSEDED, so that nobody puts the
fly-off back by accident. `docs/ASSETS.md` still has the old wording (it is an asset plan, not a rule). I left it.

## Seen, not fixed (not on the list, and the same as before these fixes)

The FRAC 0.5 stills of these lines are unchanged from before the fix list, so none of these is a new regression:
- 15b "pulled the tarp down": Dad's arm boxes cover his face while he pulls the tarp (0.5).
- 29a "That's the deal": Dad's face is hidden behind a yellow box (0.2).
- 32a "My parents did": Mom's face is hidden behind Dad's arm box (0.2).
- 33 at 0.8: Mom's hand-to-mouth box covers half her face (meant: crying on "look"; her eye and glasses show).
- 20b: the guard's face is hidden in the scuffle (the old QA_LOOK note).
- 8: Daniel half out of frame on the left, Mia small.
- 43: the storm spray reads as thick white specks over the whole frame (busy, looks a little like snow).
- 44: Daniel's skin reads tan/brown under the storm look, against peach elsewhere. Same face, glasses and hoodie; only the light.
- 56 at 0.2: a strand of Mia's hair crosses one eye.

## Not verified

- No full-length video was rendered, and nothing at 1080x1920. Only 540x960 stills and 360x640 range previews.
- No sound was listened to. 48 now uses `amp: 0.55`. The footsteps come from the dry run's walker list, which is unchanged,
  but I did not listen to them.
- Blinks (about 0.12 s) were not caught in any frame. Only the glasses version of the blink face image exists.
- Strips cover 25, 35-37, 40-44 and 48. The other lines were checked on stills at three FRACs only, so a short occluder between
  those points can still be missed.
