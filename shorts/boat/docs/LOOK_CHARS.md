# LOOK_CHARS.md: how characters and faces look in the 5 inspirations, what ours got wrong, and the cast rules for video #5

Written after looking at every 0.5 s frame of the 4 reference videos (1,332 frames, contact sheets), the 115 surviving stills of
the 5th, 261 frames of our `golden_ticket_final.mp4`, 90 cropped reference faces and 28 cropped faces of ours.
The 5th video survives only as 160x293 stills, so it informs bodies, palette and the crowd, not face detail.
Tags: **[seen]** = visible in the crops below, **[measured]** = measured in pixels on a frontal crop, **[rule]** = what we do.

Pictures (all in `docs/look_chars/`):

| file | what |
|---|---|
| `faces_ref_v1.jpg` … `faces_ref_v4.jpg` | 90 reference faces, each labelled with video, frame and time |
| `faces_ours_golden_ticket.jpg` | 28 faces cropped from our last video |
| `faces_ref_vs_ours.jpg` | 24 triplets: reference face / our old PNG on Daniel's head / the new PNG on the same head |
| `faces_pass2_on_head.jpg`, `faces_pass2_daniel_glasses.jpg` | all 44 faces (pass 2) on a rendered head, without and with Daniel's glasses. `faces_new_*.png` are pass 1 |
| `crowd_clear_face_17.png` | the 17 clear-face crowd avatars as loaded: shows the outfit problem |
| `look_compare_specs.json` | panel specs for `src/look_lineup.js` |
| `face_pngs_before.png` | the 35 old PNGs (now `faces/*_old.png`) |
| `ref_bodies.jpg` | 12 full reference frames chosen for bodies and outfits |
| `cast_lineup_before.png`, `cast_lineup_after.png`, `crowd_lineup_after.png` | our cast and crowd, before and after the face swap |
| `heads_all_avatars.jpg` | every avatar's head with the new `happy` face: shows which hair hides the eyes |

---------------------------------------------------------------------------------------------------------------------------

## 0. Pass 2: verification against full-size frames (read this first)

Checked again on every 0.5 s frame of v1-v4 at full size (1,332 frames), the 115 stills of #5 and a new render of our cast.
The sheet is `docs/look_compare.jpg` (reference left, ours right: main kid, faces, adults, extras). What changed:

| finding | action |
|---|---|
| **Pass-1 faces were too small and too thin.** Measured on v2 9 s, 31 s, 94 s, 116 s and v1 24 s, 30 s, 112 s as a share of the head width W: eye 0.12 x 0.19 (ours was 0.09 x 0.16), stroke 0.055-0.065 (ours 0.042), smile 0.31-0.33 wide and **0.20-0.21 deep** (ours 0.13: a shallow arc, where the references draw a deep U), scream mouth 0.38 x 0.43 (ours 0.26 x 0.30). | **All 44 faces and the 44 `dn_` copies were redrawn** to the measured sizes (section 4). Pass 1 is kept in `faces/_pass1/`, the golden-ticket files stay `*_old.png`. |
| **The hero's angry face is asymmetric**: one arched brow over a whole eye, one thick bar pressed onto a half eye, plus the deep frown (v1 80 s, v2 30 s, 31 s, 94 s). Symmetric V brows appear only on the v4 teacher. | `c_angry` and `c_stern` are now that face. The symmetric one is the new `c_furious` (also `c_angry_open`, `c_brave`, `evil`). |
| Scared eyes have **no pupil** and no brows; the sweat drop and the wavy mouth appear in no reference. | Removed. `terror` = white eyes + sad brows + small frown, `c_terror` = white eyes + short flat mouth. |
| **Row 11 of section 3 was wrong.** Our bodies are plain R6 boxes with one classic shirt-and-trousers texture each (checked in the GLBs: 5 limb meshes + `body` image, no layered meshes). What looks puffy is **painted quilting and folds inside the texture**. The references' hero and most leads wear flat graphic textures; some v3 extras do wear painted jackets. | Rule 5.1.4 now says "level the folds". A load-time prototype is in `src/look/lineup.html` (`flatten`), see section 7. |
| The 17 "clear-face" crowd avatars were picked by hair only. Their **outfits** break rule 5.5: a NASA suit, doctor scrubs, pink jumpers, a green and a yellow hoodie, a red plaid with a pink bear cap (`look_chars/crowd_clear_face_17.png`). | Section 5.2 crowd row now lists the avatars that pass on outfit as well, and the repaint rule for the rest. |
| Dad's and the fishermen's **3D moustache sits on top of the drawn mouth** (sheet row 3). In v4 the moustached teacher has no drawn mouth line under it. | New rule 5.1.8. |

Verdict after pass 2, and the gaps that are left: section 8.

---------------------------------------------------------------------------------------------------------------------------

## 1. What the reference characters look like

### 1.1 Body [seen]
- **Plain R6 blocks, no exceptions.** Torso 2x2x1, four 1x2x1 limbs, sharp box corners, no bevels, no body meshes, no layered
  3D clothing. Arms and legs are exactly half a torso wide. Hands are the square end of the arm, in skin colour.
- **The classic round-edged head** (a cylinder with rounded top and bottom), about 0.62 of the torso width. It is the same
  head mesh on everybody. We already use it, so head shape is not our problem.
- **Clothes are flat classic shirt and pants textures painted on the boxes**: stripes, a varsity jacket with buttons, a
  trench coat with belt and lapels, a plaid shirt, a uniform with a red sash. The detail is drawn, never modelled. Skin shows
  only at the hands, and at short sleeves.
- **Skin**: mostly very light cream (about `#f1dcc0` to `#f6e7cf`), a few tan and brown extras in the crowds. Flat colour.
  v1 and v2 turn skin **grey** as a story effect (fear, the cold).
- **Size by age**: all adults are the same height. Kids are the same model scaled down as a whole: the hero is about 0.75-0.8
  of an adult (v3 16 s next to his adult friend, v2 46 s), a "little" kid about 0.7 (v1 Otis, v2 "the littlest").

### 1.2 The main kid [seen]
The same avatar leads all four videos: **spiky blond hair that sits on top of the head like a cap, a yellow and black
striped sweater, plain black trousers, cream skin.** What makes him work:
- He is **the most saturated, highest-contrast thing in every frame**. Nobody else wears yellow.
- **Two colours and one pattern**, readable at 20 px tall in a crowd of 300 (v3 0 s, v2 80 s).
- **The whole face is visible**: the hair ends above the eyes. There is no fringe over the eyes, no hat brim, no glasses.
- He never changes clothes.

### 1.3 Sidekicks, adults, extras, villains [seen]
| role | look | examples |
|---|---|---|
| sidekick or little kid | one strong colour block that contrasts with the hero: red and white varsity jacket, red curly hair, smaller scale | v1 Otis 0 s; v2 "littlest" 46 s |
| friend adult | brown: suede jacket, scarf, tan cargo trousers, brown messy hair, a drawn goatee | v3 6 s |
| authority adult | dark navy uniform with a red sash and gold buttons, or a brown suit with a red tie; brown side-parted hair; the face is one raised brow plus a frown | v2 mayor 56 s, 94 s; v4 teacher 54 s |
| kind old adult | bald with grey side hair, khaki trench coat, white collar, black tie | v3 20-22 s |
| shopkeepers, parents | brown or burgundy suit, cardigan, apron; grey hair bun or round wire glasses | v2 30 s, 42 s, 46 s |
| crowd | muted earth colours: tan, brown, olive, grey, dark navy, some burgundy, a little plaid. Never the hero's colour. Hair is brown, black, grey or white. Many have **no face detail beyond two dots and a line** | v3 0 s (about 300 people), v2 80 s, 5th video (all extras are skin-coloured blocks with `- -` faces) |
| villain | **never a person with an evil face.** It is a creature built from parts: a giant hand, white frog-things with ringed eyes, a grey paper giant, a mouth in the road, a tower made of people | v1 60 s, v2 4 s, v4 0 s, v3 140 s, 5th |

Distinct designed looks per video: about 10 (v1), 12 (v2), 15 (v3), 12 (v4). Everybody else is crowd.

Hair is always a **standard catalog hair that leaves the face clear**: spiky blond, brown side part, red curls, messy brown,
ponytail, bun, bald with side hair, a beanie with a pompom. Accessories are rare and small: round wire glasses, a scarf, a
moustache, a beanie. Hand props carry the story instead (flashlight, chain, battery, book).

### 1.4 Palette [seen]
Hero yellow + black. One red character. Everything else brown, tan, olive, grey, navy. Sets are more colourful than people.

---------------------------------------------------------------------------------------------------------------------------

## 2. Reference faces

### 2.1 Style [seen + measured]
- **Black marker on skin.** One line weight for everything, round caps, no gradients, no shading, no teeth, no nose.
- **Eyes are two solid black upright ovals**, about 0.12 of the head width wide and 0.19 tall, 0.29 of the head width
  apart, with their centre 0.37-0.40 down the head [measured in pass 2 on v2 9 s, 31 s, 94 s; v1 30 s]. Adults with a
  "big" face go up to 0.14 x 0.25 (the v2 mayor).
- **The mouth is one stroke.** The smile is a **deep U**: 0.31-0.33 of the head width wide and 0.20 deep, with upright
  ends. The frown is the same U upside down (0.28-0.42 wide). Stroke weight is 0.055-0.065 of the head width, up to
  0.085 on the mayor. The mouth's middle is about 0.70 down the head.
- **The face is one bold cluster in the middle of the head.** Eyes, brows and mouth together cover about 50% of the head's
  width and 50% of its height, with skin all round.
- Only three colours are ever added: **red** inside an open mouth, **white** inside scared eyes and inside a scream, **cyan** tears.

### 2.2 Vocabulary (every face type found in the 90 crops)
| emotion | how it is drawn | reference frames |
|---|---|---|
| neutral | ovals + flat line | v2 6 s, 82 s; v3 30 s; v4 94 s |
| happy | ovals + U smile | v1 4 s, 30 s; v4 96 s; v2 116 s |
| joy | `^ ^` eyes + U smile, or + open red mouth | v4 24 s, 30 s; v3 22 s |
| talking, cheering | ovals + red D-shaped open mouth | v2 130 s; v4 58 s; v1 114 s |
| sad | thin slanted brows (inner end up) + ovals + frown | v1 0 s, 90 s; v2 54 s; v3 40 s |
| worried, pleading | sad brows + ovals + small red open mouth | v1 82 s, 118 s; v2 158 s |
| annoyed, angry (kid and adult) | **one arched brow over a whole eye + one thick bar pressed on a half eye** + deep frown | v1 80 s; v2 30 s, 31 s, 94 s |
| furious | both brows thick, slanting down to the nose and cutting the top off both eyes + frown | v4 54 s |
| determined | angry brows + flat line | v1 58 s; v2 60 s |
| stern adult | one raised arched brow + one pressed brow + frown | v2 56 s, 76 s, 94 s; v4 54 s |
| bored, side-eye | half-closed eye + slanted line | v4 62 s |
| scared | **white** oval eyes with a thin outline, no pupil, two lash ticks on the outer side + small or flat mouth | v4 108 s, 120 s; v3 156 s |
| scream | white eyes + a tall arch-shaped mouth, white inside, thick outline | v1 24 s, 146 s; v2 4 s; v4 66 s |
| wince, yell | `> <` eyes + flat line or the tall mouth | v3 50 s; v4 60 s |
| eyes shut | two lids curving down + frown or line | v1 84 s; v2 112 s |
| crying | cyan streaks from both eyes ending in a drop, over sad, shut-eyed, screaming or smiling faces | v1 104, 112, 136, 138-144, 158 s |
| dazed (sleepwalkers) | white ovals with no pupil + flat line | v3 44-46 s |

### 2.3 How expressions change [seen]
The face is swapped whole, in one frame, on the word. A character goes through 3 to 6 faces in a video. Talking is the
mouth swapping between closed and red-open (v4) or between whole faces (v3). There is no blinking tween and no morph.

---------------------------------------------------------------------------------------------------------------------------

## 3. Ours against theirs: every difference

Sources: `faces_ours_golden_ticket.jpg`, `cast_lineup_before.png`, `face_pngs_before.png`.

| # | ours in the golden ticket video | reference | status |
|---|---|---|---|
| 1 | **Two face styles in one video**: a "house" set with big white googly eyes (the crowd, 122 s; the pale girl, 40 s) and a thin "c_" set (Daniel, Mia, Mom) | one style for everyone | **fixed**: all 35 names redrawn in one style |
| 2 | c_ eyes were hairline slits, 9 px wide, sitting right under the hairline | fat ovals in the middle of the head | **fixed** (20x34 px at y=102 of 256) |
| 3 | The face was stretched over the whole head: eyes at the top, a huge mouth at the chin (18 s, 48 s) | compact cluster in the middle | **fixed** |
| 4 | Mouths were a different drawing each time: a gradient gaping mouth covering the lower half of the head (44 s, 74-82 s), a white toothy grin (8 s, 32 s), a tooth grid (88 s), dark mouths with a pink tongue | one stroke, or flat red, or white | **fixed** |
| 5 | Brows were hairlines | brows are as heavy as the mouth when angry | **fixed** |
| 6 | Tears were thin pale lines | fat cyan streaks with a drop | **fixed** |
| 7 | Fear was drawn with the same dot eyes plus a sweat drop, or the googly set | white eyes + tall white mouth | **fixed** |
| 8 | **Hair covers the eyes.** Mia's fringe hides her eyes in every shot (8 s, 48 s, 74 s); so does the hair of about 17 of the 46 crowd avatars | hair never covers the eyes | **open**: needs a hair change, see 5.2 and section 7 |
| 9 | Daniel had **no glasses** in the video, although the character has them | (the hero has none; glasses in the refs are thin round wire frames, v2 46 s, v4 40 s) | **fixed as a face set**: `dn_*` = same faces with round wire frames |
| 10 | Skin was tan with soft shading; the pale girl was paper white | light cream, flat | rule 5.1; skin is set in the cast file |
| 11 | (corrected in pass 2) The bodies are plain R6 boxes with classic textures, like the references. But the textures carry **painted quilting, folds and pockets** (Daniel's hoodie, Mom's hoodie, Dad's coat), the hair meshes are fine-stranded and long, and Mom's glasses are a thick 3D pair | flat graphic textures (stripes, buttons, a sash); chunky hair | **open**: level the folds at load or repaint, section 7 |
| 12 | Crowd wore pink buns, cyan pigtails, bear beanies, orange logo hoodies | muted earth colours, plain hair | rule 5.5 |
| 13 | The villain was a doctor with an evil toothy smile | villains are creatures; bad adults are stern, not grinning | rule 5.4 |
| 14 | Heads, R6 proportions, relative heights (Daniel 0.80 of Dad, Mia 0.71) | same | already right |

---------------------------------------------------------------------------------------------------------------------------

## 4. What was changed in `faces/`

- `src/faces/gen_faces_ref.py` draws the whole set (`python3 src/faces/gen_faces_ref.py`; drawn at 4x, saved 256x256 RGBA).
- **All 35 existing names were redrawn in the reference style** and keep their names, so every cast file, face plan and
  crowd picks the new look without a code change. The old files are kept as `faces/<name>_old.png`.
- **9 new names**: `c_joy`, `c_stern`, `c_furious` (pass 2), `c_bored`, `c_closed`, `c_dazed`, `c_squeeze`, `c_squeeze_open`,
  `c_terror_cry`.
- **44 `dn_<name>.png`**: the same faces with Daniel's round wire glasses drawn on.
- The new names and the `dn_` set are not loaded by the engine yet (section 7, request 1).

Geometry (pass 2), in the 256 px texture. The head front covers x 21..235, y 20..232 (measured with a grid on
`av2_daniel`), so the head is W = 214 px wide:

| part | value | as a share of W | reference |
|---|---|---|---|
| eye centres | (97, 98) and (159, 98) | 0.29 apart, 0.37 down | 0.29, 0.37-0.40 |
| eye | 26 x 42 solid oval | 0.12 x 0.20 | 0.12 x 0.19 |
| white scared eye | 28 x 44, 5 px outline, no pupil, two lash ticks | 0.13 x 0.21 | 0.10 x 0.17 |
| mouth middle | (128, 166) | 0.69 down | 0.70 |
| smile | U, 70 x 44 outside | 0.33 x 0.21 | 0.31-0.33 x 0.20 |
| frown | U upside down, 72 x 43 | 0.34 x 0.20 | 0.28-0.42 x 0.20-0.28 |
| scream mouth | 74 x 80, white inside, 10 px outline | 0.35 x 0.37 | 0.38 x 0.43 |
| main stroke | 12 px; sad brows 8; arched brow 10; glasses 4.6 | 0.056 | 0.055-0.065 |
| colours | ink `#111111`, red `#de3034`, white `#f8f8f6`, tear `#7edcd6` with a `#2e96a0` edge | | |

The set keeps `scene.js faceVar()` working. A Python copy of its blob test was run on all 88 files: every dot-eyed face
has exactly 2 eye blobs for the blink, brows stay 2.5 px clear of the eyes, and every mouth is one blob below y=141. White-eyed,
shut-eyed and `^ ^` faces have no blink, which is what we want. Known and harmless: on `dn_scream`, `dn_c_scream` and
`dn_c_terror_cry` the tall mouth touches the glasses, so they have no `#m` variant (they are open mouths anyway).

### 4.1 Face per emotion (use these names in shot specs)
| emotion | face | talking pair (closed / open) | copies |
|---|---|---|---|
| neutral, listening | `neutral` | `neutral` / `talk` | v2 6 s |
| deadpan, guard | `blank` | `c_talk` / `c_talk_open` | v3 30 s |
| content (default for a happy kid) | `c_neutral` | `c_neutral` / `c_talk_open` | v4 52 s |
| happy | `happy` | `happy` / `grin` | v1 30 s, v4 96 s |
| very happy | `c_joy` (new) | `happy` / `grin` | v2 116 s |
| laughing, cheering | `c_grin` (`^ ^` + smile), `c_happy` (`^ ^` + red mouth) | `c_grin` / `c_happy` | v4 24 s, v3 22 s |
| sad | `sad` (brows), `c_sad` (no brows) | `sad` / `cry`, `c_sad` / `c_sad_open` | v1 0 s, v3 40 s |
| worried, pleading | `worried`, `c_worried` | `c_worried` / `c_worried_open` | v1 118 s |
| angry, annoyed (the default) | `c_angry` (one brow up, one pressed) | `c_angry` / `c_angry_open` | v1 80 s, v2 31 s |
| furious, yelling | `c_furious` (new, both brows pressed) | `c_furious` / `c_angry_open` | v4 54 s |
| determined | `c_brave` | `c_brave` / `c_angry_open` | v1 58 s |
| stern adult (mayor) | `c_stern` (new) | `c_stern` / `c_angry_open` | v2 56 s |
| doubtful | `c_sus`, `c_bored` (new) | `c_sus` / `c_talk_open` | v4 62 s |
| smug | `c_smug`; bad-guy smile `evil` (use rarely) | `c_smug` / `c_talk_open` | |
| startled | `shock`, `c_shock` | `c_shock` / `c_gasp` | v4 108 s |
| scared | `terror`, `c_terror` | `terror` / `scream` | v4 120 s |
| screaming | `scream`, `c_scream`, `c_gasp` (smaller) | `c_gasp` / `c_scream` | v1 24 s, v4 66 s |
| screaming in tears | `c_terror_cry` (new) | | v1 146 s |
| wince, hit, yell | `c_squeeze`, `c_squeeze_open` (new) | `c_squeeze` / `c_squeeze_open` | v3 50 s, v4 60 s |
| tears | `c_tears` | `c_tears` / `cry` | v1 136 s |
| sobbing | `c_cry` (eyes shut) | `c_cry` / `c_wail` | v1 138-144 s |
| happy tears | `c_cry_smile` | | v1 112 s |
| asleep | `sleep`; eyes shut awake `c_closed` (new) | | v2 112 s |
| hypnotised | `c_dazed` (new) | | v3 44 s |

Daniel uses the same names with the `dn_` prefix.

---------------------------------------------------------------------------------------------------------------------------

## 5. Cast rules for video #5, "Dad's New Boat"

### 5.1 Rules for everybody [rule]
1. **One face style**: only files from section 4. Never a `*_old.png`.
2. **The eyes are always visible.** Pick hair by `heads_all_avatars.jpg`. If the hair covers the eye line, change the hair.
3. **Skin**: family `#f1dcc0`. Extras may be `#e8c39e`, `#c98f62`, `#8d5a3c`. Flat, no blush, no make-up.
4. **Outfit = 2 colours and at most one pattern**, with drawn detail (buttons, a belt, a collar), plain trousers in a dark
   neutral. No logos, no text. **Painted folds are levelled**: a texture with quilting or wrinkle shading is flattened at
   load (`flatten` 0.65 in `src/look/lineup.html`) or repainted, so the cloth reads as flat colour.
5. **Scale by age** (`scale` in the cast, adult = Dad): adults 1.0, teen 0.9, Daniel 0.80, Mia 0.70. Never scale only the head.
6. **Colour ownership**: saturated blue is Daniel's. Nobody else, and no large prop next to him, is blue. One other
   saturated colour per scene at most (Dad's yellow).
7. **3 to 6 faces per character per video**, swapped in one frame on the word.
8. **A 3D moustache or beard replaces the drawn mouth.** Give that character faces whose mouth the hair does not cross, or
   hide the accessory: never both a 3D moustache and a drawn smile under it (Dad, fishermen 10, 15, 19).

### 5.2 The cast
| who | avatar | scale | look | faces |
|---|---|---|---|---|
| **Daniel**, 12, hero and narrator | `av2_daniel` | 0.80 of Dad (meta 0.94 vs 1.18 already gives this) | Keep his identity: **blue hoodie, black trousers, black hair, round glasses.** Style it like the reference hero: hoodie one flat saturated blue (about `#1f78e0`) with white strings as the only detail, trousers plain black, skin `#f1dcc0`. He must be the most saturated thing in every frame. Glasses come from the `dn_` faces, so do not add a 3D pair. His hair already clears the eyes. | `dn_c_neutral` base, `dn_talk`, `dn_happy`, `dn_sad`, `dn_worried`, `dn_c_brave`, `dn_scream`, `dn_c_tears`, `dn_c_cry_smile` |
| **Mia**, 8 | `av2_sophie`, **with new hair** | 0.70 | Her long fringe hides both eyes: replace it with a hair that clears the eyes (`ben_hair`, the brown curly bob of `av_crowd_03`, or a ponytail). One warm colour that contrasts with Daniel: red or coral top with one white detail, plain dark skirt or trousers. No purse, no sash. | `happy` base, `grin`, `talk`, `c_grin`, `worried`, `c_shock`, `c_tears`, `c_cry`, `sleep` |
| **Mom** | `av2_mom` | 0.95 | Lilac top is fine as her one colour; make it flat and plain. Her 3D glasses are thick: acceptable, because the eyes show through them. | `neutral`, `talk`, `happy`, `worried`, `c_worried_open`, `c_tears`, `c_cry_smile` |
| **Dad** | `av2_dad` | 1.0 | Yellow raincoat and hat, moustache, dark trousers: already a reference-style adult and right for a boat story. Take the bag strap off. Keep the hat brim above the eyes. He is the only yellow. | `neutral`, `talk`, `happy`, `c_joy`, `c_brave`, `c_worried`, `scream`, `sad` |
| **Mayor** | `av2_mayor` | 1.0-1.03 | Copy the v2 mayor: dark navy or black suit, one red sash or red tie, gold buttons. Keep the top hat only if the brim stays above the eyes. He is stern, not grinning. | `c_stern` base, `c_angry`, `c_angry_open`, `c_sus`, `c_smug`, `c_shock` |
| **Fishermen** (2-4) | `av_crowd_19` (red cap, moustache), `av_crowd_10` (beard), `av_crowd_15` (white beard), `av_crowd_00`, `av_crowd_18` | 1.0 | Repaint in navy, olive, grey and brown: jumper, braces or oilskin, drawn. A beanie or cap, a beard or moustache. No yellow, no blue. | `blank`, `c_talk`, `c_sus`, `c_angry`, `c_shock`, `c_grin` |
| **Crowd** | pass on face **and** outfit as they are: **05, 16, 19, 28, 36**, plus 22 (teal, one per shot). Clear face but loud outfit, use only with the earth repaint (`earth` in `src/look/lineup.html`): 00, 14, 17, 18, 23, 37, 38, 41. Never: 01 (pink bear cap), 02 (scrubs), 03 (NASA suit). Red caps are repainted navy or brown. | adults 1.0, kids 0.75 | Earth colours as in v3. Tint hair to brown, black, grey or blonde: no pink, no cyan. | `neutral`, `blank`, `c_neutral`, `happy`, `sad`, `worried`; all `shock` or `scream` when the threat arrives |

Do not use these avatars until their hair is changed (eyes hidden): crowd 04, 06, 07, 08, 09, 13, 21, 24, 30, 31, 32, 33, 34,
35, 40, 43, 45.

### 5.3 Do / don't
| do | don't |
|---|---|
| Faces as in `faces_new_on_head.png` | Any face in `face_pngs_before.png`: googly eyes, teeth, gradient mouths |
| Hair as a cap above the eyes (`faces_ref_v1.jpg`, any tile) | Mia at 8 s, 48 s and 74 s in `faces_ours_golden_ticket.jpg` |
| Hero in one bold colour, everyone else muted (`ref_bodies.jpg`, tiles 3 and 9) | A crowd as colourful as the hero (`crowd_lineup_after.png`, the pink and cyan hair) |
| A stern adult: `c_stern` (`faces_ref_v2.jpg` 56 s) | A grinning evil human (our doctor, 24 s and 32 s) |
| Fear as white eyes + tall white mouth (`faces_ref_vs_ours.jpg`, row 1 column 6) | Fear as a tooth grid (88 s) |
| Tears as fat cyan streaks | Hairline tears (50 s, 114 s) |
| Kids as the adult model scaled to 0.7-0.8 | Big-headed or differently built kids |

### 5.4 Villain rule
If the story needs a threat, build it from parts as a creature or a thing (the sea, the boat, a storm). People who do wrong
get `c_stern`, `c_angry` or `c_smug`.

### 5.5 Crowd rule
At least 70% of a crowd wears tan, brown, olive, grey or navy. No crowd member wears Daniel's blue or Dad's yellow.

---------------------------------------------------------------------------------------------------------------------------

## 6. How to check

```
python3 src/faces/gen_faces_ref.py                         # redraw faces/ (faces/_pass1 and *_old.png are never overwritten)
node src/look_lineup.js docs/look_chars/look_compare_specs.json <work>/ours   # our panels: portable, no server, no port
python3 -I src/look/compare_sheet.py <work> docs/look_compare.jpg             # the reference / ours sheet
```
`src/look/lineup.html` is a stand-alone stage (the engine's `day` rig copied in, no engine import), so it renders while `web/`
is being edited. A panel spec lists avatars with `face`, `skin`, `scale`, `hide`, `tint`, `flatten`, `earth`. `<work>` needs
`f_v1..f_v4/NNNN.jpg` (`ffmpeg -vf fps=2` of each reference), `r5/` (the 115 stills) and `h3/o_<face>.png` (head close-ups).
It passes when, on the sheet, each of our tiles could be swapped into the reference half without standing out: face weight,
skin, flat cloth, eyes visible, the hero first.

---------------------------------------------------------------------------------------------------------------------------

## 7. Open items for the owners of other files (nothing here was edited)

1. **`web/lib/faces.js` (animation)**: add the 9 new names and the 44 `dn_` names to `FACE_FILES`, or they will not load.
   Point `EXPR` at section 4.1 (`scream: 'f_scream'`, `terror: 'f_terror'`, `shock: 'f_c_shock'`). Add `MOUTH` pairs for
   `c_stern`, `c_squeeze` and every `dn_` face.
2. **`scene.js faceVar('m')`** paints a dark ellipse with a pink tongue. That is off-style now: use the `MOUTH` pairs.
3. **Cast file for video #5 (coordinator)**: Daniel's face map should point at `dn_*`; set `skin: '#f1dcc0'` for the family.
4. **Hair (models, `src/import_cast_v2.py` / `import_crowd.py`)**: new hair for `av2_sophie`; re-pick hair for the 17 crowd
   avatars listed in 5.2.
5. **Outfits (models)**: flat classic-style torso and limb textures instead of layered hoodies. The largest remaining gap to
   the references after this change is the puffy 3D clothing and the long hair meshes.
6. `roles/docs/gt_cast.md` still describes the "house style (big eyes)". That style now exists only as `*_old.png`.
7. **Body textures (coordinator or models)**: apply rule 5.1.3 and 5.1.4 at load. `bodyTex()` in `src/look/lineup.html` is a
   working prototype on a canvas copy of the `body` image: `skin` recolours the baked skin (hands, arms, legs) to match the
   head, `flatten` levels painted folds, `earth` pulls loud crowd cloth to brown / olive / navy / burgundy. Without `skin`
   the head and the hands end up two different colours as soon as the cast file sets `skin`.
8. **`web/lib/faces.js`**: `EXPR.angry` can stay `f_c_angry` (it is now the reference angry face); add `furious: 'f_c_furious'`.

---------------------------------------------------------------------------------------------------------------------------

## 8. Verdict after pass 2 (sheet: `docs/look_compare.jpg`)

**Would a fan take ours for the same kind of video? The faces: yes now. A still of the hero: not yet.**

| area | state | why |
|---|---|---|
| faces | **match** | same sizes, weight, deep U mouth, asymmetric angry, white scream, mint tears (row 2 of the sheet) |
| body build, scale by age | **match** | same R6 boxes, same head, kids scaled as a whole |
| hero read | **gap** | the reference hero is two flat colours and a pattern with a bare face. Daniel is one blue block with painted folds, a pocket and strings, plus glasses: at 20 px he reads "blue", which is fine, but close up he reads as a modern catalog avatar. Levelling helps (row 1, tiles 1 and 4). A flat blue top with one graphic detail (two white chest stripes or a white collar) would close it. |
| glasses | **gap, a director's call** | no reference lead wears glasses. The wire frames put 2 more rings round already large eyes and crowd the scream and the tears. Options: keep (identity), or thinner frames, or drop them for this video. |
| hair | **gap** | reference leads have chunky low-detail hair in one flat colour. Ours is fine-stranded with shading. Mia's fringe still hides both eyes: she cannot act until the hair is changed. |
| skin and shading | **gap (look, not cast)** | references: pale cream, almost unshaded heads. Ours under ACES and the day rig: a soft grey-beige gradient across the head. Skin `#f1dcc0` is right, the lighting on characters is flatter in the references. |
| adults | **partly** | the Mayor (black suit, top hat, `c_stern`) and Dad (yellow coat) are in family. The moustache-over-mouth clash and Mom's thick 3D glasses are not. No adult has the references' drawn detail (sash, gold buttons, belt). |
| extras | **gap** | only 5 of 46 crowd avatars pass face and outfit unchanged. With the earth repaint and navy caps the crowd reads like v3 (row 4, tile 1 against tile 2), but the variety is thin: about 14 usable looks where v3 shows hundreds. |
| poses in the sheet | not judged | all of ours stand in the rest pose. Posing is the animation package's. |

