# #24 THE RAM: the modelled creature + rig (creature part)

Model `src/models/t24_ram.py` -> `assets/t24_ram.glb` (bpy; PIL textures in build/tex_t24). Rig `web/story/m24/creature24.js`
(`ram24g(E, { hide })`, keeps the block-out `m24/ram24.js` pose API as a superset). Proof harness `web/test/creature24.js`
(`TEST=creature24`). Everything is a pure function of its arguments: acts pass word times, `t0 = W(line, 'word')`.

## Look / sizes (RAM.DIM, measured at load)
11.1 m to the horn tops, 16.1 m nose to rump, 5.8 m wide. It has:
- block-segment off-white fleece (rows of soft puff blocks, a curl texture), a bib and a mane;
- grey legs with wool "pants", knee and hock knobs, a tendon, fetlock balls and cloven two-toe black hooves (flat sole, dew claws);
- a long grey Roman-nosed face with brow ridges, cheeks, a dark nose pad with nostrils (they flare), a jaw with a tongue and teeth;
- yellow eyes with HORIZONTAL bar pupils, a lid on each eye and an eye ring;
- leaf ears;
- two ridged brown spiral horns (24 growth rings) curling down past the cheeks.

Rest pose: it faces -z, its right side is +x, and the root is the ground point between the hooves. `ry = PI` charges south
(toward the bank).

## Pose
`RAM.pose(o)` takes these fields:
- `p`, `ry`, `bodyY`, `lift`, `pitch` (+ nose down), `roll`
- `neck [pitch, yaw]`, `head [pitch, yaw, roll]`
- `jaw`, `lidAll` or `lid {L, R}`
- `lookAt` (world point; clamped) or `look [x, y]`
- `ear`, `flare`, `tail`
- `ground (x, z) -> y` or `gy`
- `legs { FL | FR | BL | BR: { at (world sole target, 2-bone IK), tip } | { hip, knee, hoof } (FK) }`. A leg left out stands on the
  ground under its hip.

**Eyes: always pass `lookAt` = the door or the target, never a person.**

## Motions (each returns a pose: mix, then `RAM.pose`)
| need | call | notes |
|---|---|---|
| any locomotion | `RAM.gait({ gait: 'walk'\|'gallop'\|'bound', from, ry \| path, s, s0, sEnd, ground })` | PLANTED hooves: footprints are a function of distance `s` only, so any `s(t)` (slowing, backing up) never slides. `s0` / `sEnd` start / end in a STAND (stances that touch the stand are cut short, so the hooves stay in reach). Measured slide <= 5 mm/frame (IK rounding) |
| charge / gallop, head LOWERED, horns forward | `RAM.charge(o)` | gait gallop + HEADLOW |
| calm walk home | `RAM.walkHome(o)` | lids half shut, ears soft |
| turn + bound up the mountain | `RAM.boundHome({ path: RAM.arcPath({ from, ry0, r, ang }), s, s0: 0 })` | `ang` + = to its left |
| horn-hook -> flip -> carry (1, 34) | `RAM.hook(u)` (+ `dPitch` / `dLift` to ADD) over >= 3.4 s; `RAM.hookP('R')`; `RAM.toss(w, { c0L, seatOff, apex, out })`; `RAM.seatFrame()` | see "the hook recipe" |
| headbutt the door | `RAM.buttAt(t, tHit)` | forehead / head front meets the door plane AT `tHit` (strike root measured: the root z 165.98, head front 175.676 vs door face 175.68) |
| repeated butts (8) | `RAM.buttLoop(t, t0, { strikeRoot, ry, ground, period })` | returns `{ pose, hits }` (the BOOM times) |
| bleat-roar (15) | `RAM.bleatAt(t, t0, dur)` | mix it over the gallop, keep the gait's legs |
| stomp the book (20) | `RAM.plants(o, 'FR', sa, sb)` gives the gallop's own planted spots: put the book ON one | the hoof lands on it with no extra motion. `RAM.stomp(t, t0, o)` is for a stand-still stomp |
| skid stop + sparks (33) | `RAM.skid(t, t0, { endP, ry, v0, dur, ground })`, `RAM.sparks(t, t0, same)` | braced hooves slide on purpose with sparks; once stopped, each hoof is LIFTED back under its hip |
| nose on the canvas | per frame: bisect the head pitch so the nose tip sits 0.015 m off the plane | harness `noseSolve`. The stop point comes from `RAM.noseTo` |
| sniff / snort | `RAM.sniffAt(t, t0, dur)`, `RAM.snort(t, t0)` | flare + ear flick. Snort jerks the nose 0.3 m off |
| glance down / yawn / lie (37) | `RAM.glance(u)`, `RAM.yawnAt(t, t0, dur)`, `RAM.lie(u, { p, ry, ground })` | lie folds the legs by IK, each hoof lifted in an arc |

All ramps are smoothsteps of >= 0.25 s.

## The hook recipe (proof: web/test/creature24.js `hook34`; qa22 zero flags)
1. **Approach.** The ram runs at 7 m/s with `RAM.hook(u)`, `u = (t - tC) / 3.4 + 0.31`. The grazing-low dip puts the right
   horn's curl ~1.0-1.9 m up, and the head stays >= 0.5 m off the ground. The gallop head bob is faded out during the hook.
2. **Placing Dove.** Dove runs ahead at 4 m/s. Her spot is solved once: the smallest distance ahead of `hookP('R')` that is
   clear over the last 0.6 s of the approach. Use SET.aim arms out to the sides: the R6 run clip swings them through her torso,
   and the arm safety net then snaps them.
3. **Contact (tC).** Fade her run out over 0.45 s. She is carried RIGIDLY in the horn's frame until the release at
   `u = 0.76`, when the toss is at the top of its plateau. Arms go up.
4. **Release.** Take `c0L` in BODY space with the ram posed AT the release (taking it later leaves her behind, inside the horn).
   The flight is `RAM.toss` over 2.4 s with the time eased by smoothstep: `out` 2.8 m to the side first, `apex` 3.2 m, one back
   flip in w 0.3..0.8.
5. **Landing.** She lands on `seatFrame()` + 1.3 m back (clear of the mane), raised to 0.1-0.16 m clearance. The sit is
   faded in through the act weight. While she is on it, set `RAM.root.userData.qaHeldBy = 'dove'`.

## Contacts measured (qa22, STEP 0.0333)
Lines 0-25 and 31-34 of TEST=creature24 report 0 flagged and 0 page errors. These include:
- the turn + bound with the rider
- the butt and the butt loop
- the charge
- the gate burst + bleat
- the stomp
- the walk home
- the glance / yawn / lie
- the skid + nose on the canvas + sniff / snort
- the hook + toss + carry

## Open (other parts)
- The door DENT and the BOOM: no dent parameter exists on SET.door24 (town part), and sound is the acts / audio part's.
- The red book here is a proof stand-in box (the props part owns the real one).
