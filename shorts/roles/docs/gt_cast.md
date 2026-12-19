# Video #4 "The Golden Ticket": cast

Code: `web/lib/gt_cast.js` (`GT_CAST`, `GT_CROWDS`, `GT_PROPS`, `GT_AVATARS`, `gtMakeOpts`, `gtDress`, `gtCrowdProps`).
Props: `src/models/gt_cast_props.py` writes `assets/gt_*.glb`. Line-up: `node src/gt_cast_lineup.js` writes `build/gt_cast_lineup.png`
(portable Playwright with page.route; to pick bases: `"mode=cand&names=av_crowd_02,..."`).

## Install (story installer, scene.js context)
```js
import { GT_CAST, GT_CROWDS, GT_PROPS, GT_AVATARS, gtMakeOpts, gtDress, gtCrowdProps } from './lib/gt_cast.js';
// boot: load RBX[a] for every GT_AVATARS entry (av2_daniel/av2_sophie/av2_mom already load; crowd ones load with the crowds)
//       and G[n] = assets/<n>.glb for every GT_PROPS entry
for (const id of Object.keys(GT_CAST)) { makeChar(id, gtMakeOpts(id)); gtDress({ THREE, G, AV_SCALE, AVMETA }, CH[id]); }
CROWDS.poor = buildCrowd(crowdDeps(), { ...GT_CROWDS.poor, n: 60, seed: 3, ground: gy, layout });
CROWDS.line = buildCrowd(crowdDeps(), { ...GT_CROWDS.line, n: 24, layout });            // the kids' line at the gate
CROWDS.rich = buildCrowd(crowdDeps(), { ...GT_CROWDS.rich, n: 18, layout }); gtCrowdProps({ THREE, G, AV_SCALE }, CROWDS.rich);
```
- `gtMakeOpts(id)` gives `{ av, face, scale?, skin? }`. `o.scale` is applied by the engine's pose (`ch.g.scale`).
- `gtDress` repaints the body atlas once per person (cached; uses crowd.js's now-exported `uvMap`). It also tints or hides hair and
  attaches the props to the joints: scale `1/AV_SCALE`, `rotation.y = PI`, as the watch does. `ch.gt.props[name]` holds each prop.
- Faces: any `faces/*.png` name works in `S(...{ face, faces })`. The sets below are what each person uses. All are house style
  (big eyes), except where a `c_` file is named.

## Cast

| id | who | avatar | scale | outfit / tints | props | face set (key: file) | caption |
|---|---|---|---|---|---|---|---|
| `dan` | Daniel, narrator, 12 | `av2_daniel` | 1 | own: glasses, **blue hoodie**, the most saturated thing in every frame (the line-up checks this) | - | base neutral, talk talk, fear terror, shock shock, sad sad, worried worried, happy happy, grin grin, determined c_brave, cry cry | `#7CCBFF` sky blue |
| `mia` | Mia, 8 | `av2_sophie` | 0.97 | painter `mia`: best dress in dusty pink `#F0A3B4`, white collar, rose sash `#C9566E`, puff sleeves, white tights, cherry shoes | `gt_kid_bag` (Torso; cream purse, rose flap, gold clasp, brown strap) | base happy, talk talk, fear terror, shock shock, sad cry, cry c_cry, worried worried, happy grin, asleep sleep | `#FF92C8` pink |
| `mom` | Mom (poor side) | `av2_mom` | 1 | own lilac hoodie; the jeans are repainted worn brown (`deblue: 'legs'`) | - | base neutral, talk talk, fear worried, shock shock, sad sad, cry cry, worried worried, happy happy | `#FFB27A` salmon |
| `doctor` | the doctor | `av_crowd_26` (doctor body, neat brown hair, round glasses) | 1.15 (about 1.27 tall, the tallest) | painter `doctor` (flat shading): long white coat with tails, grey shirt, **gold tie**, gold badge, charcoal trousers | `gt_stethoscope` (Torso; **gold**) | base happy (calm smile), talk talk, listen blank, evil evil, shout c_angry_open, shock shock | `#FFC93C` gold |
| `pale` | the pale rich girl, about 9 | `av_crowd_21` (lily body, buns) | 0.92 | skin `#f3eeee` paper-white, platinum hair tint `#fff4dc`, painter `pale`: white nightgown | `gt_blanket` (Torso; thick cream wool, rolled collar, gold hem) | base blank (the cold point), sad sad, asleep sleep, shock shock, worried worried | `#DCE8FF` (no lines) |
| `richmom` | her mom | `av_crowd_05` (blonde, sunglasses up on her hair) | 1 | painter `richmom`: champagne dress, gold belt + neckline, gold bracelets, gold heels | `gt_necklace` (pearls + gold pendant with a green gem) | base neutral, talk talk, smile happy, smug evil, shock shock, fear terror | `#C8A8FF` lavender |
| `nurse` | the nurse (juice box) | `av_crowd_02` (dark bun) | 1 | painter `nurse` (flat): white uniform, gold V piping, name pin, white trousers | `gt_nurse_cap` (Head; white, gold cross) | base happy, talk talk, smile happy, shock shock, evil evil | `#8FE8C8` mint (no lines) |
| `guard1` | gate guard ("Ticket kids only") | `av_crowd_04` (moustache) | 1.04 | painter `guard`: black uniform, gold buttons, epaulettes, cuffs, belt; hair hidden | `gt_guard_cap` (Head; black, gold band + badge) | base blank, talk c_talk, shout c_angry_open, angry c_angry, shock shock | `#FF6B5E` red |
| `guard2` | hospital guard | `av_crowd_45` (beard) | 1.02 | same as guard1 | `gt_guard_cap` | same as guard1 | `#FF6B5E` |

Narration captions stay white. The doctor's "Stop those kids!" is gold, Daniel's "Mia, wake up! Run!" is sky blue, and so on.

## Crowds (`GT_CROWDS`, new roles in `lib/crowd.js` ROLES)
- `poor`: roles `poor_dull` 0.45 (own clothes faded toward warm grey, blue turned brown), `poor_coat` 0.3 (worn brown/olive coats),
  `poor_apron` 0.25. Kids 0.35. The named cast's crowd avatars are excluded. Never blue.
- `line`: the same palette with kids 1 (the gate line on ticket day).
- `rich`: **old only, kids 0**. Avatars are the grey/white-haired ones (crowd 06, 15, 20, 29, weighted x2), plus 39 and 28. Roles:
  `rich_coat` 0.55 (cream / pastel coats with gold buttons) and `rich_jog` 0.45 (white/gold tracksuits). `gtCrowdProps` puts
  `gt_headband` on the joggers.
- crowd.js change (additive): a role can name a painter with `kind`, there is a new `dull` painter, `torso` may be a list
  (chosen per variant), and `uvMap` is exported. The old roles render exactly as before.

## Props (`assets/gt_*.glb`, joint-local, scene units, front -Y)
gt_stethoscope 2.4k tris, gt_necklace 2.0k, gt_kid_bag 0.8k, gt_blanket 1.2k, gt_guard_cap 1.6k, gt_nurse_cap 0.6k, gt_headband 0.4k.
Material names: GtGold, Pearl, Gem, BagBody, BagFlap, BagStrap, BlanketWool, BlanketTrim, CapBlack, CapWhite, Terry.

## Faces needed: all present in faces/
terror, shock, c_cry (and the house-style cry), happy, sad, worried, evil (the doctor's evil-ish smile), sleep (Mia and the pale
girl asleep), blank, grin, talk, c_brave, c_talk, c_angry, c_angry_open. Mouth flaps (`faceVar 'm'`) open the mouth on the
house faces automatically.

## Known limits
- The blanket is a rigid shell on the Torso joint. A pointing arm comes out through its front, which reads fine. Do not make
  her walk or run with it on.
- The doctor's body atlas had a grey stethoscope and an ID card printed on it. Flat shading reduces them to faint coat creases,
  and the gold prop is the one you see.
- The rich crowd repeats 4 old avatars, so keep it at mid or far distance or keep it small (n of 18 or fewer).
