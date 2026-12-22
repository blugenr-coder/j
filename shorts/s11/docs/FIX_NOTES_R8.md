# FIX_NOTES_R8 - notes between the fix owners (user feedback on the wip stills)

## from sets (owner of web/story/sets.js, scene look, src/models): what changed, what the acts can use

### New in sets.js (already live, no act change needed)
- **Mia's duvet** (`src/models/gd_duvet.py` -> `assets/gd_duvet.glb`, `assets/gd_duvet_lap.glb`): the `bed` asset's own thin
  'Duvet' sheet and 'SheetCuff' are hidden on Mia's bed (SET.miaBed). The new duvet is a closed puffy shell (pink cotton with white
  stars and hearts, a lilac dotted turn-down cuff), sides draped over the rails in folds, foot end tucked inside the footboard.
  - `gd_duvet` ('made', the default every frame): top surface ~1.00 (DUVET 1.03 still works for kneeling / crawling / sitting ON it),
    turned down at the pillow.
  - `gd_duvet_lap`: folded back to her waist (edge at world x 19.0, cuff on her lap), a hump over her legs (top ~1.30, world x
    18.35 .. 19.0). Mia then sits ON THE SHEET: hips at world x 19.15 .. 19.35, seat y 0.87 (not 1.03), legs straight toward the foot.
  - API: `E.SET.miaDuvet('made' | 'lap' | 'off')`, call it inside the shot every frame you want it (reset() puts 'made' back).
    `SET.MAP.MiaDuvetTop` = world point on the made duvet top (knee spot).
- **Mia's model**: her hair no longer passes through her chest / arms / torso (front curls removed, bangs cut at the chin, the long
  back hair below the nape is carried by her TORSO and kept behind her back, so it lies along her back when she crawls). Her face
  window is kept. At night (any night look) she wears lilac pajama trousers instead of the white boots.
- **Night look**: NIGHT looks softer and less blue, exposure 1.12 -> 1.28. The acts' bluish lights are pulled 45 % toward a pale moon
  grey at night for the frame (after(); restored in reset(), so an act's colour never compounds). Water stays black.
  All 42 stills at FRAC 0.5 are now mean luma >= 71 (before: 8 lines < 65).
- **Black water glint**: the moon's specular glint is only strong inside the window's light patch; elsewhere it is 0.05 of before
  (it made a blown white blob on the water under Mia's bed in L36).

### for act1
1. **Line 8 ("My little sister, Mia, is scared of the dark")**: remove `PROP.duvet` (the hemisphere with the grid texture: the
   "terrible blanket" the user saw; act1.js ~line 408 build, ~750/756 show + position). Instead, in shots[8], every frame:
   `if (SET.miaDuvet) SET.miaDuvet('lap');` and sit Mia on the sheet with her legs under the hump:
   `S('mia', U(19.25, <y so her seat is at 0.87>, 0.05), PI / 2, { sit: true, ... })` (her current y 0.14 + sit offset was for the
   hemisphere; act2 uses `seatY(M(), 0.87)` for the same pose). "Sinks a little lower" on "scared": lower by <= 0.04 only (the hump
   top is 1.30; her thighs top at seat 0.87 + 0.34 = 1.21).
2. Mia wears pajama trousers in every NIGHT look (L8 included) and her day boots in day / evening looks (L9, L11, L12). No act change.

### for act2
1. Lines 17 / 18: already done by act2 (`lapDuvet()`, `MSEAT()` = 0.87). Checked in a still: legs hidden under the hump, cuff at her
   waist, no clipping (`/tmp/claude-0/s/949951425115/scratchpad/s8fix/sets/dbg_lap.jpg`). Keep her hips at x >= 19.1 (the duvet edge is
   at x 19.0: closer to the foot and her torso enters the folded edge).
2. L18: her two arms straight toward the lens at close range read as two big blocks (the "blocks sticking out" the user means):
   bend the elbows / bring the hands in toward her chest or angle the arms off the lens axis.
3. L18 first frame (t 55.30, range clip): Mia's body is not visible, only her two pajama legs stick up out of the lap duvet near the
   pillow (lying / not yet sat up?). From t 55.42 on she sits correctly. Check the first sub-shot pose (scratchpad s8fix/sets/strA/f0.jpg).
4. Lines 14-16, 20-27 (kneeling / crawling on her bed foot): keep DUVET 1.03 for knees and hands (the made duvet top is 1.00-1.02).

### for act3
1. Lines 36-38 (Daniel crashes onto her bed, both kneel): the made duvet top is 1.00-1.02; DUVET 1.03 is fine. Plushies resting on the
   bed: base at 1.02-1.04 (not lower, or they sink into the duvet).
2. The act3 `cool` PointLight 0xa8c0ff is softened at night by sets.js; if you want it less blue still, set 0xc4d0ee yourself.
