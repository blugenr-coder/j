# s10 "The Last Street" - cast notes (for the sets / acts agents)

Owner: the cast step. Code: `web/story/cast.js` (everything), `web/story/sets.js` only imports it
(`cast(E)` -> `castAll(E)`, `ASSETS` spreads `CAST_GLB`, `RBX_ASSETS = CAST_AV`, `export * from './cast.js'`).
The full option list is the comment block at the top of `cast.js`; this file is the short manual.

## Who (ids for `S()` / `walk()`)
| id | who | avatar | headwear (default) |
|---|---|---|---|
| dan | Daniel | av2_daniel, glasses on every face (dg_*) | pawn hat to line 26, knight head from line 28; line 27 knight from the word "became" (or pass `hat` / `hat2` yourself around the flash) |
| mia | Mia (6) | av2_sophie x0.88 + s8 hair fix | pawn hat; lilac puffer coat automatically on night looks that are not home looks (`coat: true/false` forces) |
| kyle | Kyle (12) | av2_friend x1.08 (his glasses hidden) | queen crown |
| mom, dad | parents | av2_mom, av2_dad (Dad's rain hat + bag hidden) | none |
| six | line 2's six-year-old | crowd_31 x0.88 | pawn |
| p0..p17 | pawn kids | crowd 00 01 07 09 11 14 17 18 23 24 31 32 33 35 36 37 38 41 | pawn (p7 = line 4's Gate kid: `hat: 'crown'` after) |
| r0..r5 | queens (older kids) | crowd 00 18 36 14 11 23 x1.05 | crown. Same avatars as p0 p7 p14 p5 p4 p8: never put the pair in one frame |
| c0..c18 | grown-ups | crowd 02 03 04 05 08 10 13 16 19 20 22 25 29 34 40 42 43 44 45 | none |

Kids' glasses, red beanies / caps are hidden so Daniel stays the only glasses kid.

## Headwear (assets/ch_*.glb, built by `python3 src/models/ch_wear.py`)
- `hat: 'pawn' | 'knight' | 'crown' | 'none'`, `hatS` scale (flash pop 0.6 -> 1), `hat2` / `hat2S` second piece at the same time
  (the outgoing one during the swap flash). Hair under a hat is a cut + drawn-in copy, so no hair pokes through the rim; the bare
  hair comes back with `hat: 'none'`.
- `crownTilt` (radians, Kyle's crooked crown), `glide` tilts crowns back in the wind.
- Props: `crownProp(E)` one crown, `crownStack(E, n)` nested stack (base y 0, front +Z), `ch_toy_knight` (the toy knight, 0.4 scale).

## Faces
Engine faces plus `laugh`, `dazed`, `frozen` (src/faces_s10.py). Daniel gets `dg_` versions automatically
(`dazed` has no glasses version: do not give Daniel `dazed`, use `worried`/`puff`).

## Poses (S / walk options, all 0..1 weights unless said)
`crouch`, `leap` (+ `air` = feet height), `kneel`, `sitGround` (+ `rub` head), `lie` (engine) / `duck`, `glide`, `bend`,
`hold3` + `stack: n`, `offer` (crown between the hands; `offerCrown: false` = empty), `pointAt: Vector3`, `reachAt` + `reachArm`,
`pump`, `gasp`, `frozenPose: 'wave'|'chat'|'chin'` + `frost` + `face: 'frozen'` + `calm: true`.
The grounded ones put the lowest leg point (whole body for lie/duck/sitGround/kneel) on pos.y, so pass the real floor height.
`ground: true` forces that fix after any pose.

## Piggyback
`piggy(E, pos, ry, { dan: {...S opts}, mia: {...S opts}, off, arms, carryArms })` places both; Mia rides on Daniel's torso joint,
so his crouch / leap / air carry her. Defaults `PIGGY_OFF [0, 0.56, 0.42]`, `PIGGY_ARMS`, `PIGGY_CARRY`, `PIGGY_LEAN 0.42` came
from a clearance search (`TEST=castdbg`): worst overlap 1.8 cm (her shins at his sides), her torso 1.5 cm off his back.
Works with the knight head (its collar is 0.285 so her pawn hat clears it). Call it every frame instead of S('dan')/S('mia').

## Checks
`gaps(a, b)`, `clearance(...)`, `armTip(ch, side)`, `headTop(ch)`, `part(ch, 'ArmL')` for contact checks.
Lineup test: `TEST=cast10 STILLS=<dir> SHOTS=0,1,...,28 FRAC=0.5 node src/render.js stills 540 960` (turnarounds, close-ups,
crowd rows, every pose, piggy from 6 angles, coat/frost at night, top + low views). `TEST=castdbg` = the piggy search (debug).

## Known gaps
- Frost is a material tint only (no glints / frost sparkle).
- The hold3 stack covers Daniel's face from the front: frame it 3/4 or from the side if his face matters.
- Piggy from the front: his hooked arms read a little like wings at 3/4 front; side / back views read best.
