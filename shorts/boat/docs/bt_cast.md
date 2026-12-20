# Video #5 "Dad's New Boat": cast

Code: `web/lib/bt_cast.js` (`BT_CAST`, `BT_CROWDS`, `BT_ROLES`, `BT_AVATARS`, `BT_CROWD_AVATARS`, `btMakeOpts`, `btDress`, `BT_COL`).
Line-up still: `docs/bt_cast_lineup.png` (= `build/bt_cast_lineup.png`), rendered by `node src/bt_cast_lineup.js build/bt_cast_lineup.png mode=cast 2400x1600`
(portable Playwright + page.route, no port; `web/bt_cast_lineup.html`; the engine's day rig: ACES 1.1, hemi, low sun from +x,
RoomEnvironment 0.12, on a plank dock). Hair candidates: `node src/bt_cast_lineup.js out.png "mode=hair&cands=av_crowd_05:hair:6a4028,av_crowd_03:hair"`.
Written to `LOOK_CHARS.md` §5 and REFERENCE_V2 §13. Shots: `docs/bt_shotlist.md`.

## Install (story installer, scene.js context)
```js
import { BT_CAST, BT_CROWDS, BT_ROLES, BT_AVATARS, BT_CROWD_AVATARS, btMakeOpts, btDress } from './lib/bt_cast.js';
import { ROLES } from './lib/crowd.js'; Object.assign(ROLES, BT_ROLES);            // once, before any buildCrowd
// boot: load RBX[a] for every BT_AVATARS entry (includes the hair donor av_crowd_05) and every BT_CROWD_AVATARS entry
for (const id of Object.keys(BT_CAST)) { makeChar(id, btMakeOpts(id)); btDress({ THREE, RBX, AV_SCALE, AVMETA }, CH[id]); }
CROWDS.dock = buildCrowd(crowdDeps(), { ...BT_CROWDS.dock, n: 60, seed: 5, ground: gy, layout });       // the town on the dock
CROWDS.fishers = buildCrowd(crowdDeps(), { ...BT_CROWDS.fishers, n: 10, seed: 2, ground: gy, layout }); // quay / boats (line 5)
```
- `btMakeOpts(id)` = `{ av, face, skin? }`. No extra scale is needed: the avatars' meta heights already give LOOK_CHARS 5.1.5 against
  Dad (1.18): Daniel 0.94 = **0.80**, Mia 0.84 = **0.71**, Mom 1.12 = **0.95**, mayor 1.22 = 1.03; the crowd ones are 0.98-1.2.
- `btDress` repaints the body atlas once per cast id (flat colours, cached; uses crowd.js's `uvMap`), levels painted folds on the
  pixels it keeps (`flatten` 0.65, the `src/look/lineup.html` prototype), recolours the baked skin to `#f1dcc0` for the family, hides
  accessories by name (`hide`), tints them (`accTint`, `hairTint`), repaints a hue window of an accessory texture (`accHue`, the
  mayor's hat band cyan -> red), and gives Mia a donor's hair (`hair: { from, match, tint }`: a donor hair mesh is a child of its
  Head mesh with an identity transform, so it is cloned onto Mia's Head mesh as is). GLTFLoader turns spaces in node names into
  `_`; the name matching ignores that.
- Faces: every name below is a `faces/*.png` (the pass-2 set) and is now registered in `web/lib/faces.js` (`FACE_FILES_V5`: the 9
  new pass-2 names and the 44 `dn_` copies; MOUTH pairs added for `c_stern c_furious c_joy c_squeeze c_bored blank worried` and
  every `dn_` pair). Before this, `dn_*`, `c_stern`, `c_squeeze*`, `c_joy`... would have fallen back to a blank procedural face.

## Cast

| id | who | avatar | look (what btDress does) | face set (key: file; 1-frame swaps) | caption |
|---|---|---|---|---|---|
| `dan` | **Daniel**, 12, narrator + hero | `av2_daniel` | repainted: ONE flat saturated blue hoodie `#1f78e0`, two white strings, a slightly darker hood edge and cuffs, plain black trousers; skin `#f1dcc0`. The most saturated thing in every frame; nobody else wears blue. Glasses are DRAWN (the `dn_` faces) | base `dn_c_neutral`, talk `dn_talk` (pair `dn_neutral/dn_talk`; `dn_happy/dn_grin` when he smiles), worried `dn_worried`, sad `dn_sad`, fear `dn_c_terror`, scream `dn_scream`, shock `dn_c_shock`, happy `dn_happy`. **After line 26 his glasses fly off**: from shot 57 the same keys use the plain set (`c_scream`, `c_squeeze`/`c_squeeze_open` coughing, `c_shock`, `c_terror`, `c_brave`, `c_sad`, `c_happy`, `c_grin`) | `#7CCBFF` |
| `mia` | **Mia**, 8 (day) | `av2_sophie` | the long fringe hid both eyes: ponytail hidden, **auburn bob from `av_crowd_05`** (tint `#6a4028`), eyes clear. Coral jacket `#e8574a` with a white collar (the one detail), charcoal trousers, brown shoes | base `happy`, talk `talk`, worried `worried`, fear `c_terror`, scream `c_scream`, shout `c_furious` (pair `c_furious/c_angry_open`), brave `c_brave`, laugh `c_grin`, shock `c_shock` | `#FF92C8` |
| `mia_pj` | Mia at night (lines 8-11, shots 21-26) | `av2_sophie` | same hair; the same coral as pyjamas with white dots (one pattern), bare feet | base `worried`, talk pair `c_worried/c_worried_open`, calm `c_neutral` | `#FF92C8` |
| `mom` | **Mom** | `av2_mom` | own lilac hoodie, folds levelled flat; the blue jeans repainted dark plum-grey `#4a4250`, white shoes; bun + thin glasses kept (eyes show) | base `neutral`, sad `c_sad` (talk pair `c_sad/c_sad_open` for "I'm sorry"), `sad`, worried `worried`, tears `c_tears`, cry `c_cry` | `#FFB27A` |
| `dad` | **Dad** | `av2_dad` | the only yellow: rain hat + yellow raincoat (levelled), charcoal trousers, black boots; **bag hidden, 3D moustache hidden** (LOOK_CHARS 5.1.8: no moustache over a drawn mouth) | base `neutral`, talk `talk`, sad `sad`, joy `c_joy`, stern `c_stern`, shock `c_shock`, yell `c_furious`, worried `c_worried` | `#FFE066` |
| `mayor` | **the mayor** | `av2_mayor` | v2-style mayor: top hat (band repainted red), dark suit `#1c1f2a`, white shirt V + dark red tie, **ONE red sash** shoulder to hip (front and back), gold buttons and cuffs; moustache hidden (he speaks). Stern, never grinning | base `c_stern` (talk pair `c_stern/c_angry_open`), sus `c_sus`, smug `c_smug`, angry `c_angry`, yell `c_furious`, shock `c_shock` | `#FF6B5E` |
| `fish1` | fisherman A (holds the arms, counts "One, two, three!") | `av_crowd_19` | olive oilskin with dark toggles and collar, brown trousers, black wellies; red cap repainted **navy**; moustache hidden | base `blank`, talk `c_talk`, stern `c_stern`, grin `c_grin`, shock `c_shock`, fear `c_terror` | `#8FE8C8` |
| `fish2` | fisherman B (holds the legs) | `av_crowd_10` | slate-grey knit jumper, light roll collar, two cream stripes, brown trousers, black wellies; black curly hair, full beard (the beard covers the mouth, so he never flaps: `c_stern` held) | base `c_stern`, shock `c_shock`, fear `c_terror` | `#8FE8C8` |
| `guard` | the guard who grabs Daniel (Mia bites him) | `av_crowd_28` | the mayor's man: charcoal coat, gold buttons, black belt, **red armband** (ties him to the mayor); curly hair tinted dark brown. No cap (`gt_guard_cap` FAILs the gate) | base `c_stern`, pain `c_squeeze_open` (on "bit"), angry `c_angry`, shock `c_shock` | (no lines) |

Narration captions stay white. Quoted words take the speaker's colour (hard swap), the tag words ("she said") go back to white:
Dad line 7, Mia lines 10 and 42, Daniel line 11, the mayor lines 20 ("Daniel") and 48, Mom line 23, the fishermen line 25.

Colour ownership in every frame: blue = Daniel only (the tarp is a flat dull mid-blue `#3a5f96`, never beside him in a close
shot), yellow = Dad only, red = the mayor (sash, hat band) and his guard's armband, coral = Mia. Everyone else is earth/muted.

## Crowds (`BT_CROWDS`, roles `BT_ROLES` merged into crowd.js `ROLES`)
- `dock` (Picking Day, about 60): `bt_oil` 0.34 (olive / brown / grey / dark-green oilskins, dark buttons), `bt_knit` 0.30 (tan /
  olive / plum-grey / brown jumpers with one cream stripe), `bt_apron` 0.14 (fishmonger aprons), `bt_dull` 0.22 (own clothes muted,
  blue -> brown). Kids 0.18. Avatars: 05 16 36 (pass on face and outfit) + 00 14 17 18 23 37 41 (repainted by every role). Never
  01 02 03 (outfits), never 38 (red cap), never the "hair hides the eyes" list, never the named cast's bodies (`exclude`).
- `fishers` (quay and boats, line 5; the bell ringer): `bt_oil` 0.6, `bt_knit` 0.4, no kids; avatars 00 18 23 36 15.
- Faces: `neutral c_neutral worried blank` by day; **all `c_shock`** once the creature shows (shot 77 on), `c_scream` on the snap.

## Faces needed: all present in `faces/` and now loaded
`dn_c_neutral dn_talk dn_neutral dn_happy dn_grin dn_worried dn_sad dn_c_terror dn_scream dn_c_shock`, `c_scream c_squeeze
c_squeeze_open c_shock c_terror c_brave c_sad c_happy c_grin c_neutral`, `happy talk worried c_worried c_worried_open c_furious
c_angry_open c_tears c_cry c_sad_open neutral c_joy c_stern c_sus c_smug c_angry blank c_talk c_talk_open`. Per person this is 4-8
in use (LOOK_CHARS asks 3-6; Daniel uses more because he carries every beat and loses his glasses halfway).

## Line-up (what was checked on `docs/bt_cast_lineup.png`, at full size)
Panel 1 (front): fish2, guard, mayor, Dad, Mom, Daniel, Mia, Mia pyjamas, fish1. Eyes visible on all nine; Daniel the only
saturated blue; Dad the only yellow; Mia's new bob clears her eyes; Dad's bag and moustache are gone; fish1's cap is navy;
the mayor's sash and red hat band read at 20 px. Panel 2 (3/4 back): hair from behind, the sash continues on the back.
Panel 3: the dock crowd and the fishermen in earth colours, no blue, no yellow, no pink hair. Panel 4: the beat faces on the
heads (`dn_c_terror` with the drawn glasses, `c_furious`, `c_tears`, `c_squeeze_open`, `c_grin`...).

## Known limits / requests
- `faces.js` was edited (additive only: `FACE_FILES_LOOK`, `FACE_FILES_DN`, `FACE_FILES_V5` appended to `FACE_FILES`, and the
  extra MOUTH pairs). 53 more 256 px PNGs load at boot.
- The scene's `faceVar('m')` auto mouth (dark ellipse + pink tongue) is off-style (LOOK_CHARS §7.2): every face this cast flaps
  with in `bt_shotlist.md` has a MOUTH pair (checked: every pair's faces are in FACE_FILES), so it is never used here. Give `say`
  only to faces with a pair; `c_terror_cry` maps to itself (no flap).
- The guard has no cap: a `bt_cap` (kit_v3, gate PASS) would make him read as a guard at a glance; the red armband + charcoal coat
  stand in for it.
- `bt_glasses` (round black wire frames, for the 1-shot fly-off at line 26) must be built by the props agent and pass the gate.
- Hair donors: `av_crowd_05` must be in `RBX` before `btDress('mia')` (it is in `BT_AVATARS`). The crowd also uses 05 with its own
  blonde hair, so Mia's auburn version never looks like a crowd double.
- Crowd shading: the crowd painter keeps a little of the atlas shading (crowd.js); at mid/far distance it reads flat.
