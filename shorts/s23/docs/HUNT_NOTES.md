# #23 glitch hunt notes

## hunt13: lines 13-25 (web/story/act2.js L13-L24, web/story/act3.js L25 only)

Scope: act2.js (L12-24) plus the L25 block of act3.js (L26+ belongs to another hunter and was not touched). **No shared file was
edited** (cast23.js, world23.js, creature23.js, scene.js, qa22 untouched). docs/ACT_NOTES.md got a CONT CONTRACT note (below).
Tools were in RAM (`/dev/shm/h13/`, because the disk was full): srv.js = one page kept open, clr.js = parrot-vs-strung-net
clearance probe, sheet.py = PIL contact sheets. A temporary `window.__H13L` lens override hook was used in act2's install while
tuning lenses. It is removed: `grep __H13L web/story/act2.js web/story/act3.js` finds nothing.

### Checks run
- `LINES=13-25 STEP=0.0333 node src/qa22.js` (every frame, 1141 probes, 44.17-82.19 s).
  - Before the hunt: FLAGGED 0. Below the threshold: L14 48.07 shoe|mia.LegL and parrot|dan.Head (1 frame, the release); L19 63.60
    dan.feet sink; L24 77.03 parrot|v8; L25 80.47 parrot|dan.ArmL.
  - Mid-hunt run: FLAGGED 5, all from hunt changes (crew moves, the new net drop, the L17 lens). All fixed, see the table.
  - Final run (after every fix): **FLAGGED 0, nothing below the threshold, page errors 0** (info only: autofix gpa.ArmR 53.27-53.97 d 0.033, the rip).
- Stills at 0.2 / 0.5 / 0.8 of all 23 shots, then sheets of every changed shot (3-6 stills per shot) after each fix.
- Parrot vs strung net (clr.js, every 0.1 s over L23-L24): min clearance 0.13 m under the net (was -10 m: the dive went through it).

### Glitches found and fixed (line, film time, what, fix)
| # | line / time (s) | what | fix |
|---|---|---|---|
| 1 | L13 44.17-45.96 'spin' | The parrot was a headless red belly blob filling the top; the kids small over empty cobbles. | Lens back + up, aimed at head height: the parrot's face over the kids, the hand grab readable. |
| 2 | L13 45.96-47.22 'clang' | Talons + belly only; the strike beside Mia was hidden. | Low lens from the east: the whole parrot, the talons striking beside Mia with sparks, both kids. |
| 3 | L14 48.27-50.18 'shoe' | A drain-cover rim blurred over the bottom 40 %; the held shoe cut by the left edge. | Lens to the side, higher: Daniel whole, the shoe in his hand, the cover a sharp set piece. |
| 4 | L15 50.18-52.75 'pov' | Mia a 20 px speck under the parrot's belly (POV from the street, fov 60). | A tracking shot from below-side flying with the carry (fov 36): Mia's hair, overalls and pink shoe big in the talons, the parrot over her. |
| 5 | L16 52.75-53.99 'rip' | Grandpa's back + an arm block filled the frame (he faced the wall). | Grandpa turned 32 degrees off the wall (`RIPRY`), lens from the east along the wall: his face, the net coming off the hook rail in his fists. |
| 6 | L16 53.99-56.08 'crew' | A crew head cut by the left edge. | Lens back + higher; the crew placed in a readable arc (`CREW16`). |
| 7 | L17 56.08-59.29 'me' | Profile, the pointing arm a block, heads cut. | 3/4 front from the side away from Grandpa: face + glasses, the hand at his chest, the shoe in his pocket. |
| 8 | L18 61.34-63.59 'roofs' | The crew + net were not readable. | Lens from the east roof behind the prone crew, the net beside them. |
| 9 | L19 63.59-66.69 | Daniel cut / missing in bakery, mailbox, sign shots. | Three new lenses that walk with him past the BAKERY, the red MAILBOX, the DON'T TURN sign. |
| 10 | L20 66.69-69.14 'legs' | The drain cover's blurred rim filled the bottom 40 %; 1 m dust polyhedra between lens and boy. | Lens off the cover, fov 46: sneakers + knees + face; the dust puffs moved behind his heels. |
| 10b | L21 69.14-70.30 'front' | The drain cover behind him filled the bottom of the frame. | arc azimuth 12 -> 38 degrees: Daniel larger, the roof crew behind him. |
| 10c | L14 48.07 (release) | One frame: the freed shoe still inside Mia's LegL, his head in the talons (qa22 below-threshold prop). | The shoe SLIPS: he leaves her sole at 3.8 m/s then g (`V14`, landing time solved for it), one frame ahead; her kick waits 0.1 s. |
| 10d | L25 80.47 | One frame: the lunging beak touched Daniel's ArmL. | `DAN25` 0.15 m further south, stumble 0.75 m (he still ends at L26's 103.5). |
| 11 | L23 74.67-76.63 | The spread-wing dive (10-14 m tall) went through the strung net. | `STOOP` pose (wings folded, head up, face to the lens) + a flatter glide under the net. |
| 12 | L24 76.63-78.11 'net' | The border rope cut through the parrot while falling; the head poked through the dropped dome. | net23 `drape` over the parrot, border pinned only once landed; PAR.pose before netDrop. |
| 13 | L24 78.11-79.76 'got' | The cheering crew's faces pointed at the slates (prone: the head clamp stops a prone figure looking up). | `roofSit`: the crew SITS UP on the pitch (cheer arms) from the cut; lens across the street at roof height. |
| 14 | L25 79.76-82.19 'claw' | The claw hidden behind the parrot's head; the head poked through the plain dome. | Draped net (the reaching leg skipped = through the mesh); low front-3/4 lens outside the net. |

Fixes for issues the mid-hunt qa22 run caught (caused by the changes above):
- L16 overlap dan|v8 then v8|v12: `CREW16` respaced (v8 2.5/2.2, v12 3.0/3.4).
- L17 near-clip into Grandpa's arm (crowd_20 = gpa) at the end of the push: lens pulled back off him.
- L19 dan.feet sink 65.10-65.23: his left foot stepped on the raised drain-cover lids at x 0; his walk line x -1.15 -> -1.5 (lenses re-aimed).
- L24 'lie' sink 76.93-77.03: the dropping net border went down through the heads of the prone crew peering over the eaves. Now the
  border pulls in fast (ease-out over the first 0.4 of the drop) while the net only starts to fall; the prone crew lie 0.9 m up the
  pitch (was 0.5); roof heights cached per figure (ROOFY).

### For other hunters / act owners
- **act3 L26-30 (not mine):** they still pose `pinned(t)` under a plain `net23({c:NETC(), dome:4.6})`. The pinned parrot's head pokes
  up through that dome (pinned top 4.98 m vs dome 4.65 m). Use the drape: `net23({c:NETC(), dome:4.6, drape:{target:PAR.root, pad:0.2}})`.
- `SET.roofCrew23(t, 1)` now SITS the crew up (it was prone + chin up). act3's baker +0.15 m hack in the claw sub still holds.
- got24 lens changed in both acts (ACT_NOTES CONT CONTRACT).

### Frame strips + luma
- 245 frames at 24 fps (540x960 stills from the page): +-3 frames round all 22 cuts and every frame of the contact beats (L13 grab,
  L13 clang, L14 release, L16 rip, L17 point, L22, L24 net drop, L25 claw), read in strips. Luma: min 92.7 (dusk, day bar 80); the only
  frame-to-frame jumps > 25 are at cuts (75.69, 79.76): no flash.

### Not fixed / limits
- L25 'claw': the parrot's reach ends at z 98.3 (leg length), Daniel stands at 103.4, so the claw reads as talons pushing out of the
  mesh under the beak, not as a near miss. A bigger reach needs a creature23 change (shared file), so it was left alone.

<!-- hunt13: hunt3's section below copied verbatim from its scratchpad notes_section.md (04:30), in case hunt13's
     first write of this file (04:35) replaced a copy hunt3 had already put here. If it appears twice, delete one. -->


## hunt3: lines 26-36 (act3.js), glitch hunt

Checks run: qa22 L26-36 every frame (STEP 1/30) before and after; stills at 0.2/0.5/0.8 of every shot (540x960), viewed in sheets and at full size;
a 360x640 24 fps clip of 82.19-124.53 s, viewed frame by frame at every cut (+-4 frames) and across the contact beats (L29 claw, L31 grab, L32 snap);
probes of the contacts qa22 excuses (Daniel's fists on the talon L31-L32: 0.000 m from the hang point the whole time; Pike carried at a constant
0.28 m from the torso centre L34; the worm mouth stays below Daniel's soles after 'air'; the beak stays 2.8 m off the baker's head L35). Page errors 0.

| line | what was wrong | fix (act3.js unless noted) |
|---|---|---|
| 27 | 'bigger' close-up: the worm read as a pale flower, the mouth unreadable (bend clamped by RMIN) | two subs: 'all' tracks WORM.mouthC() close (crash on 'mouth'), 'bigger' a low wide from the south-west |
| 28 | 'hole' lens hung 0.65 m above the net dome: thick blurred ropes filling the lower third | lens moved outside the net to the south-east (hole, worm, Daniel, netted parrot) |
| 29 | the narrated "reaching" claw was never on screen (the leg was hidden under the chest) | partial surge pose (ks29) + draped net from L29; 'claw' lens low south-east ending on the open toes, Daniel's arm clear |
| 30 | the 'pike' flashback showed Pike as a headless slab cut by the frame | replays the act1 hook at 0.3x from a south-east high lens, Pike whole |
| 31 | the lunge was weak (rise only shrank the worm) | lunge31: an arch (lean -1.2 -> -3.6 m) over Daniel, >= 0.27 m clear of him |
| 32 | (a) a net ridge stood in the empty street after the parrot left; (b) the snap happened off screen; (c) the closing teeth touched his dangling legs for 2 frames (qa22 below threshold); (d) the 'bites' crane cut Daniel's head | (a) the drape pad settles flat; (b) the snap shuts ON 'air' and the 'bites' lens is a crane following his feet; (c) the target is 0.5 m further under his soles, eased in; (d) the crane aims 0.8 m over the soles from 7 m out |
| 33 | the 'nest' faces were tiny | lens closer on Mia and Zoe |
| 35 | 'bread': the baker shown from behind, the loaf a blob | low lens from the south-west: her face, the loaf held up under the bowing beak, Pike beside her |
| 36 | (a) the 'turn' faces were small; (b) Mia's bunny went into Daniel's right arm for 2 frames (qa22 below threshold); (c) after (b), Daniel's head touched the frame edge | (a, c) lens re-aimed and widened; (b) the kids walk 2.0 m apart (was 1.7) |

**Shared-file edit (announced here):** web/story/cues.js, two L32 cues: the worm 'snap' moves from ['bites', 0.15] to ['air', 0.0], and the
'sink' from ['bites', 0.5] to ['air', 0.35], because the act3 snap is now keyed to 'air'. Nothing else shared was touched.
For ACT_NOTES: the net is in DRAPE mode from L29 on (it was a dome until L31). L25's cont contract with act2 is unchanged.

Accepted as is: the L32 'whoosh' worm stub at the hole looks a little like a cake; the L29 claw is seen through the net ropes.
Final qa22 (L26-36, every frame, after all edits and with the dev hook removed): FLAGGED 0, nothing below threshold, page errors 0 (it was FLAGGED 0 with 4 below-threshold items before).

Housekeeping note: when / was full (0 bytes, filled by other agents' transcripts), hunt3 moved
/tmp/claude-0/s/949951425115/scratchpad/s23/cast (135 MB, an earlier step's scratch, unmodified since 20:46) to /dev/shm/s23_offload/cast,
checked with diff -rq (no differences), and left a symlink at the old path. /dev/shm is lost on reboot: copy it back if it is still needed.


## hunt1: lines 0-12 (web/story/act1.js; L12 in act2.js checked only), glitch hunt

Files edited: `web/story/act1.js` only. **No shared files edited** (contact23.js, creature23.js, cast23.js and scene.js untouched; act2.js not
edited: L12 checked and reads OK). A temporary dev hook `web/test/hunt23h.js` (TEST=hunt23h, exposed SHOTS/SUB for hot-swap) was used and DELETED.

| line | problem found | fix (act1.js) |
|---|---|---|
| L0/L2 grabs | toes 14-24 cm into Pike's arms while closing; a toe flipped 0.5 m in one frame on the hover; (qa22 excuses all of this: qaHeldBy) | pikeGrab: `stable: true, closeAt: tG + 0.25, liftAt: tG + 0.55, personW: ramp(tG, 0.25)`; hover toes plain open (no grip box); g0 drop solved with close 1 (the same drop as the grab) |
| L2 | "He turned" unreadable and the wife never shown; Pike turned on 'Peter' | `pikeTurnA` (turns on 'turned', eased 0.45 s, L2 only); 'side' lens behind Pike with the bakery awning; 'he' lens re-staged; sweep from 7 m up-street and 3.5 m up, starting 0.55 s before 'he' (S04 looks the other way) so it stays under the qa22 snap limit |
| L2 | briefcase 16 cm into his limp leg | case flung at 3.6/1.1 m/s (was 2.8/0.8) |
| L4 | brace too small | 'tank' lens: closer arc on GP4 |
| L5 | twitch too small; kids k6/k7 merging behind the heads | 'dan' hArc 14 m; 'twitch' arc 2.7 m between the heads; k6/k7 moved |
| L7 | crown cut by the top edge | 'choose' L y raised |
| L9 | open beak unreadable frontally | perch look [0.35, 0.6] (3/4 head) |
| L10 | 2nd spark burst off an empty disc; Zoe ~5 % of the frame; claws 9-27 cm into her while she rose 0.7 m off the claws | tS2 at the push-off; 'grab' lens side-on from the east; zoeGrab `liftAt tG+0.7, stable, closeAt tG+0.45, personW ramp(tG+0.35, 0.35)`; grabSeq keeps the toes on the current grip box during the blend |
| L11 | backpack a tiny blob; the worn pack was 23 cm into her dangling legs at the release | 'pack' lens closer; `packT = max(hit - 0.62, zoeGrabT() + 0.5)` |

New grabSeq options (act1-local; act3 copies act1 helpers such as PIKE/grabSeq, so mirror them if needed): `o.liftAt`, `o.stable`, `o.closeAt`,
`o.openMax`, `o.personW` (the victim's blend weight; at 0 the grab is still solved for the parrot), `o.bump`.

Checks: the official `LINES=0-12 STEP=0.0333 node src/qa22.js` run gave FLAGGED 10, all the L2 sweep snap. After the fix, `LINES=2-2` gave FLAGGED 0.
The in-page every-frame scans of 0-44.17 were clean apart from three 1-frame floats below threshold. Page errors 0.

Residual (documented, not hidden): during Pike's toe close (L0 2.92-3.02 and L2 9.87-9.97, 4 frames each) the open hallux tip sits 2-9 cm inside
his limp right arm by OBB measure. Every ordering tried (earlier close, later close, earlier limp, a higher bump, half-open toes) made it worse
(10-40 cm). Fixing it needs a change to the shared `_wrap` toe solver (m23/creature23.js), which this hunt did not touch.


## qagate1: QA gate round 1 (independent review of the whole film)

Checks: `LINES=0-36 STEP=0.0333 node src/qa22.js` (3736 probes): FLAGGED 0, page errors 0. A 360x640 24 fps clip of 0-124.53 s
(/dev/shm/s23_qagate1/full_frames.mp4, RAM: / is full), 1 fps sheets + +-4-frame strips at all ~75 cuts, 540x960 stills of suspects.

| line | bug | fix |
|---|---|---|
| 26-28 | the netted parrot's head poked up OUT of the plain dome net (hunt13 had flagged it for act3; L29+ were already draped) | act3.js L26/L27/L28: `net23({ c: NETC(), dome: 4.6, drape: { target: PAR.root, pad: 0.2 } })` |
| 35 | the baker held the loaf straight over her head: it sat ON her head like a hat and hid her toque | cast23.js `holdUp23` options `armUp` / `armIn` (defaults unchanged); act3 L35 passes `armUp: 2.1, armIn: 0.1` (loaf held up at forehead height between the hands, toque + face visible). 1.75 / 1.35 hid her face from the low lens; armIn 0.2 hit her torso (qa22 limb + autofix snaps) |
| 8 | at the end of the window zoom (fov 15) a sliver of Daniel's hair sat in the bottom-left corner as a black blob (27.9-29.8) | act1.js L8 'window' lens: P rises 0.23 m and moves 0.15 m east early in the zoom |

Re-probes after the fixes: L8 FLAGGED 0; L26-28 FLAGGED 0; L35 FLAGGED 0 (page errors 0).

STILL OPEN (not fixed by qagate1):
- L0 2.90-3.03 / L2 9.87-10.00: hunt1's residual, re-measured (clashWorld, tol 0): the closing toes up to 9.6 cm into Pike's ArmR (4-5 frames each).
  Tried Pike's arms splayed out (a function `arms` -> the toes then wrap the torso only): 30-68 cm, much worse; reverted. Needs the
  shared toe solver (`_wrap`, m23/creature23.js) or a different grab.
- L27 85.1-86.0 (rise start) and L32 103.9-104.1 ('up', the stub at the hole): low out of the hole the worm reads as a pale stacked cake /
  marshmallow, not a creature (hunt3 "accepted" it: under the gate rules it is a bug). Needs a worm model / rise change.
- Judged, not changed: L25 claw (talons pushing out of the mesh toward him read as "clawing through the net"); L18 'roofs' (the prone crew
  seen from behind, soles first: legible as people lying on the roof, no faces).


## qagate2: QA gate round 2 (independent review of the whole film)

Checks: `LINES=0-36 STEP=0.0333 node src/qa22.js` before any edit: FLAGGED 0, page errors 0. 360x640 24 fps clip of the whole film,
1 fps sheets and per-cut strips (all looked at), 540x960 stills of every suspect, exact vertex-in-part penetration of the parrot meshes
into Pike (a scratch tool, stricter than qa22's qaHeldBy-excused grab check). Work in /dev/shm/s23_qagate2 (/ is full).

| line | bug | fix (file) |
|---|---|---|
| 0-2 | from behind, Pike's bare scalp under a thin black hair band read as a blindfolded face (6.9-9.9 s) | src/models/t23_cast.py: pk_hair runs down the back of the head to the nape (straight edges along the shell grid, no staircase); assets/t23_cast.glb rebuilt |
| 0, 2 | hunt1/qagate1 residual: open back toe 6.5 cm (L0) / 4.7 cm (L2) into Pike's ArmR while he blended limp | act1.js pikeGrab: `PW0 = 0.06` (he goes limp 0.06 s before contact). Now max 2.7 / 4.5 cm, 1 frame. (0.12 lifted his feet 11-17 cm for 3 frames: rejected) |
| 2 | with PW0 the case was still dropped at tG: 0.59 m one-frame jump + 23 cm into his leg (qa22 FLAGGED 2) | act1.js L2: case leaves the hand at tD = tG - PW0 |
| 2 | 'he' lens: a green tree sat right behind Peter's head (green hair) | act1.js L2 'he': lens 0.7 m higher |
| 10 | 'sparks' (36.4-36.8) held an empty cover / house | act1.js L10 'sparks': the look point follows the lifting feet (TILT10 0.6) |
| 17 | 'me' (56.3-59.3): a crew member's grey bun sat on Daniel's crown (grey hair on Daniel) | act2.js L17 'me': lens lower + forward, at(1.5, -2.0, 1.5) |
| 27, 31, 32 | the worm stub in the hole read as a stacked cake / cupcake crown (qagate1 OPEN) | creature23.js `riseOut({ burst })` (ease-out rise) + the 16 lip lobes at 0.45 size (the fangs now show: open = a ring of fangs, shut = fangs clenched); act3.js L27 burst, L31 ducks back down the hole after the lunge, L32 hidden until 'the' then bursts up under his soles |
| 34 | act3's stale grabSeq/pikeGrab copies: claw 9.6 cm into Pike's ArmL (114.27-114.37) | act3.js: grabSeq + pikeGrab re-synced with act1 (max 4.5 cm, 1 frame); worm / cover beats keyed to the new lift time tL = tG + 0.55 (on the old keys the worm went 30 cm into his legs) |
| 36 | 'wave' (122.5-124.5): Daniel half out of the left edge, his waving arm cut | act3.js L36 'wave': lens centred |

Re-probes after all edits (every frame): L0-3 FLAGGED 0 (1-frame floats 5.7 / 3.3 / 3.9 cm), L10 0, L17 0, L27 0, L31-32 0, L34 0, L36 0; page errors 0.

STILL OPEN / judged:
- L27 rise start (85.1-85.4): the first ~0.3 s the worm is a short pale ringed column before it is tall; much shorter than before, still
  the weakest creature read in the film. A real fix is the worm model (segment look), not timing.
- L10 'sparks': the claws lift off past the DON'T TURN sign; only a few sparks are in frame (the burst is at the cover, under the lens).
- Grab toes 2-4.5 cm into Pike's ArmR for 1-3 frames (L0 2.90, L2 9.83, L34 114.20): under the 5 cm gate, not zero; zero needs the shared `_wrap` solver.


## qagate3: QA gate round 3 (independent review of the whole film)

Checks: `LINES=0-36 STEP=0.0333 node src/qa22.js` before any edit (3736 probes): FLAGGED 0, page errors 0 (below threshold: 1-frame
floats pike 2.77 / 8.00 / 114.10, mia 12.87, zoe 28.83). A 360x640 24 fps clip of the whole film (/dev/shm/s23_qagate3/full.mp4, RAM:
/ is full), 1 fps sheets, +-4-frame strips at every logged cut, full-size grids of every suspect; luma every 0.25 s (min 80.6 at 114.0).
After the fixes: a 360x640 clip of 82-116 s (v2_frames.mp4) + 540x960 stills of every changed shot. Work in /dev/shm/s23_qagate3.

| line | bug (seen as the user would) | fix (file) |
|---|---|---|
| 27-32, 34 | THE WORM still read as cake / tyres: risen, a stack of white tyres with a flat rim-flared top; low in the hole (L27 rise, L32 'the worm bites ... under my sneakers' 104.1-105.5) a white drum with pink beads and an upright ring of white fangs = a birthday cake with candles; shut, a frosted rosette | m23/creature23.js worm rig only (GLB untouched): the head TAPERS to a snout when shut (0.6x) and flares from a NECK when open (a trumpet, not a drum); grooves shallower (bulge 0.075 -> 0.05) but SHADED (vertex colours: grey-pink creases between rings, a pinker head end); wet skin (roughness 0.3); lips 0.45 -> 0.62 size in raw gum-red flesh; ivory fangs, each with its own slant (deterministic jitter), open a little outward. `mouthR()` follows the head scale |
| 17 | 'me' (56.1-59.3): Grandpa's held net bundle + cane filled the bottom-left quarter as a blurred brown / orange blob next to the lens | act2.js L17 'me' lens at(1.5, -2.0, 1.5) -> at(1.15, -1.9, 1.5) (a crew member is further out: at(0.95, -2.55) put the lens inside him) |
| 10 | (qagate2 OPEN) ON 'sparks' the frame held 2-3 stray sparks | act1.js: a third spark burst keyed to W(10,'sparks') - 0.12 off the iron; TILT10 0.6 -> 0.35 (the cover stays in the bottom of the frame) |
| 14-36 | Mia's bare foot (her left shoe kept by Daniel) wore cast17's PINK sock: in the nest it read as a second, pink shoe (continuity with the yellow shoe in his pocket) | cast23.js: her socks recoloured white (as the cast23 header already said) |

Re-probes after the fixes (every frame): L10 FLAGGED 0, L17 FLAGGED 0, L26-34 FLAGGED 0 (one 1-frame float pike 114.10); page errors 0.
(The L26-34 re-probe was run again after the last worm change (neck flare + fang slants): FLAGGED 0, page errors 0.)

STILL OPEN (counted as bugs, not fixed by qagate3):
- Grab toes 2-4.5 cm into Pike's ArmR for 1-3 frames (L0 2.90, L2 9.83, L34 114.20): unchanged; below the qa22 gate and not visible at
  phone size, but not zero. Needs the shared `_wrap` toe solver (creature23.js) to treat the victim's arms as `avoid` boxes during the
  limp blend; not attempted here (hunt1 / qagate1 / qagate2 report every act-side ordering made it worse).
- THE WORM, improved but still the weakest read: the first ~0.2 s out of the hole (L27 85.1-85.3, L32 104.1-104.3) it is a short pale
  stub, and shut (L32 104.8-105.5) the top is a rounded pale cylinder with a pink puckered tip. The open maw (L27 'mouth', L31) now reads
  as a creature. A further step is the worm model itself (less regular rings, a head shape in the GLB).
- Judged, not changed: the in-world NEVER LOOK BACK banner still hangs over the square in the Second Look ending (L35-36), above the
  kids who now turn and wave (the shotlist keeps it as the in-world title; reads as irony, flag for the user).
