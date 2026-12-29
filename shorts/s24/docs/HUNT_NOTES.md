# HUNT NOTES — video 24 "Get To The Bank"

## hunt1: lines 0-12 (0.00-45.76 s)

Only file edited: `web/story/act1.js` (lens / staging of the act's own shots, every key on `W(line,'word')`).
No shared file touched (cast24 / kit12 / engine / qa22 / cues / voice / timing untouched). The words did not change.

### Checks run
- qa22 `LINES=0-12 STEP=0.0333` (every frame at 30 fps): before = FLAGGED 2; after = **FLAGGED 0, page errors 0**
  (`/tmp/claude-0/s/949951425115/scratchpad/s24/hunt1/qa2/qa.json`).
- Stills at 0.2 / 0.5 / 0.8 of all 24 shots (540x960) before and after, contact sheets with luma.
- 24 fps frame strips (540x960 from the live page) of +-3 frames around every cut and through every contact beat:
  scoop on 'takes' (2.6-3.7), Mrs. Dove's flight on 'bus' (4.3-6.4), BOOM on 'steps'/'bank' (7.2-8.5),
  Daniel's hop on 'running' (14.0-14.9), Platt's turn on 'most' (25.25-26.0), replay grab + slam (27.7-29.9),
  night butts on 'hit'/'door' (32.3-34.45).

### Fixes
| line / shot | problem | fix |
|---|---|---|
| L1 'bus' | lens from z 163 put the west banner pole + awning in front of the Ram's head: "bigger than a bus" never showed its face; first retry sat inside the Bank24 west block (qa22 cam-inside, 40 fr) | low lens at the west end of the steps (x -9.4, z 174.6 -> 174.2), south of the pole and outside Bank24 (x < -10.2, z > 171 is inside): the whole Ram over the lens, horn + yellow eye on 'bus', Mrs. Dove flipping over its back |
| L2 'family' | orbit framed too wide, family small | orbit centre / radius / fov tightened (fov 74) |
| L4 'crowd' | crowd lens too high, faces small | lens lowered + nearer |
| L4 'half' | Half's face at 58 % of frame height (high lens) | level lens further back: face at ~45 %, cape + both halves of the head, street + gate behind |
| L5 'over' | bank small behind Daniel | telephoto (fov 40) from behind: bank big behind him |
| L6 'wipe' + 'bored' | 'bored' crash-in pushed on the BACK of Platt's head: his bored face never on screen (R6 face decal only reads from the front) | Platt wipes the door (rag reads on the steel), then on 'most' turns from the door (mix22 over 0.6 s, PLATT_BRY) to a frontal 3/4 'bored' lens: bored face, earbuds, tie, key ring |
| L6 turn | qa22 prop Rag24 through platt.Torso 25.57-25.83 (8 fr): rag lerped in a straight line through his chest during the turn | rag rides the blended hand (offset lerp) and the second rag is hidden: verified clean in the 24 fps strip and qa22 |
| L7 'replay' | on 'grabs' Mrs. Dove + the horn were ~5 % of the frame | crash-in on 'grabs' (k 0.6), same as S02's crash on 'takes' |

### Left as is (looked at, accepted)
- Hook frame 0 (S01): Mrs. Dove is small and the Ram is horn + eye at t=0 (11 m between them). Every alternative lens
  tried (head-relative, rear telephoto, fov 70-78) lost the banner or the Ram. HOOKLENS kept unchanged, so the act2 L24
  and act3 copies of the hook stay consistent.
- qa22 below-threshold items (1-3 frames, same 10 as the act author's run, extras' feet/legs in the crowd and Daniel's hop
  legs) and info `air dad` 34.9-36.6 (Dad behind the bank window in L9, only his head is meant to show).
- Page log: `cues.js: build/hooves24.json was made on another cut ... re-run src/snd24_hooves.js` -- sound part, shared
  file, not in this hunt's scope: flagged for whoever owns sound.

## hunt3: lines 26-37 (82.39-125.75 s)

Edited: `web/story/act3.js` (staging / lenses / props of the act's own shots, every key on `W(line,'word')`). The words did not change.
**Shared-file edit (announced here): `web/story/cues.js`, one line (138)**: the L31 jump swish moved from `['jump', -0.15]` to
`['jump', 0.15]`, because act3's jumpYank24 now starts at `'jump' + 0.15` (he runs in to the latch first, see below).
Nothing else shared was touched (cast24 / creature24 / world24 / engine / qa22 / voice.wav / timing.json untouched).
A temporary dev hook `web/test/hunt24h3.js` was used for live grabs and has been **deleted**.

### Checks run
- qa22 `LINES=26-37 STEP=0.0333`: before = FLAGGED 0 (below threshold: 91.27 limb, 101.57/101.70 float); after the staging
  changes it found FLAGGED 7 (my new L31 run, fixed) and roller/torso touches in L36 (fixed); **final FLAGGED 0, nothing below threshold, page errors 0**
  (`build/qa22/82.39_125.75/qa.json`).
- Stills at 0.2 / 0.5 / 0.8 of every sub-shot (84 stills, 540x960), before and after; 24 fps frame strips around every cut
  and through every contact beat (shove, jump-yank, dash, awning drop, skid + sparks, sniff/snort, scoop, roller turn, lie down).

### Fixes
| line / shot | problem | fix |
|---|---|---|
| hook copy (L34 replay) | act3's copy of the hook was older than act1's | re-copied from act1 (bagsAt, openAt, RUNPATH, flight spin, BOOM), the ACT_NOTES contract |
| L28 flashes 2/3 | Ram head / shiny truck not readable; the truck Reflector mirrored the shop signs (CAFE backwards) | new lenses; truck mirror off (`mirror: 0`), the shiny truck + the Ram's head in one wide |
| L29 'top' | top-down lens had south at the top: "BANK" upside down | lens north of its target: bank at the top, BANK reads right way up |
| L30 -> L31 | Daniel + Mia stood at the door centre in L30 and were 7 m east (shove spot) one frame later; the L30 lens stood behind the banner pole | L30 staged at the L31 shove spots; lens moved west of the pole |
| L31 shove -> jump | after the shove he stood at the shove spot to the cut and appeared 11.5 m west at the latch one frame later | he turns and runs west after the shove (out of frame by the cut), is seen running in to the latch in the 'jump' lens, jumps from 'jump' + 0.15; run along one tread (a diagonal crossed a riser mid-stride: qa22 float); lower-only grounding in the blends |
| L31 'shove' | the shove too small | closer lens |
| L33 | the snort never shown; 'home' lens inside the Ram's wool | new 'snort' sub on the Ram's head; 'home' a wide from the north-east |
| L34 'behind' / 'mrs' | Mrs. Dove ~3 % of frame | tighter lens (fov 56): her body readable before the scoop |
| L35 'banana' | her legs pointed at the lens | 3/4 view from her right front |
| L36 | Platt seen only from behind, "He loves it" not shown; the old `SET.prop24('tray', {p})` call had the wrong signature (NaN) and no 'tray' exists | he turns to the lens on 'he' (mix22 0.8 s), happy face, new 'loves' sub; roller turned ABOUT THE GRIP (handle never leaves his fist), its nap steered forward -> out right -> down at his side in his own frame (earlier versions swept it through his chest/head, qa22 prop; `rotation.y` flipped near PI after the slerp, yaw now taken from his facing); door band 0.6 -> 0.95 brown; bad prop24 call removed |
| L37 'door' | the Ram never lay down (a `//` comment had swallowed the code) | lie from 'door' + 0.2 over 1.2 s |
| L26-29 reveal (91.27) | slow-mo stride brushed Daniel's knees (qa22 limb LegL\|LegR, 2 fr, d 0.03) | legs splayed 3 deg out after runHand24 |
| L31 dash up the steps (101.57-101.70) | per-frame grounding popped him a riser (0.19-0.28 m) in one frame and left a foot on a stair nose (qa22 float) | body rides a smooth stair profile along the path (the highest tread within 0.5 m, eased over 0.5 m): he bounds up the riser, feet never below a tread, qa22 told 'air' only while he is above the per-leg ground |

### Left as is (looked at, reported)
- info only: autofix dan ArmL/ArmR 98.47-98.57 (4 samples, d 0.054): at the shove contact cast24 `shove24`'s `palmOn` (t <= t0 + 0.12)
  lays his palms flat on Mia and his arms come 5 cm into his own torso; cast22's net swings them out, so no rendered frame shows it.
  The source is the shared helper (only act3 uses it); act-side tries (Mia 10 cm farther) did not change it. For the cast24 owner.
- L28 flash 1: Mrs. Dove on the Ram's back is not visible in the night flash (the Ram fills it; the flash is the Ram).
- L34: the Ram's head cannot appear in the door's reflection from behind the Ram (geometry); the BOOM at film 117.95 falls after the line.
- For act1: `SET.prop24('orange'+k, {p: ...})` uses the wrong signature (`prop24(kind, P, Q, o)`): NaN positions, the oranges
  may be invisible. act3's copy runs with `bags: false`, so it does not show here.
- Page log `build/hooves24.json was made on another cut ... re-run src/snd24_hooves.js`: sound owner (warning, not an error).

## QA gate round 1 (independent review of the whole film)

Edited (shared files, announced here and in ACT_NOTES): `web/story/m24/world24.js`, `web/story/cast24.js`; act file `web/story/act3.js`.
Regenerated `build/hooves24.json` with `node src/snd24_hooves.js` (the open "made on another cut" item from hunt1 / hunt3: the hoof
drum hits were placed for an older cut; after the re-run the page log no longer reports it). build/voice.wav / build/timing.json untouched.

### Checks run (reports in /tmp/claude-0/s/949951425115/scratchpad/s24/qa1/)
- qa22 whole film STEP 0.25 (`full/`) and STEP 0.0333 = every frame (`fine/`, 3772 probes): FLAGGED 0, page errors 0 (20 sub-threshold
  1-3 frame leg brushes / floats of runners, the same kinds the hunts accepted). After the fixes: L21 and L34 every frame FLAGGED 0
  (`q21/`, `q34/`), whole film STEP 0.25 again FLAGGED 0, page errors 0 (`full2/`).
- 360x640 24 fps clip of the whole film (`film.mp4`), 1 fps sheets `fps1_0..3.jpg`, per-cut 4-frame strips `cuts_0..6.jpg` (all 74 cuts),
  full-size grids of every suspect beat (`g1..g17.jpg`); after-fix clips + strips `sheet_c34.jpg`, `sheet_c02.jpg`, `sheet_c21b.jpg`,
  `sheet_c09.jpg` and stills `probe/`.

### Fixed
| where | bug | fix |
|---|---|---|
| L34 Second Look (109.8-113.2) | the replay's door was ajar (the hook's openAt 0.3 until HIT - 1): the steel faced ~26 deg off the street and mirrored the plaza houses; the Ram NEVER appeared in its own reflection, the payoff of the twist was missing | act3 LN[34] stage: door held at `open: 0.03` (constant over the line, no step). The Ram's reflection (wool, lowered horns, eye) now fills the door on 'huge' (`sheet_c34.jpg`) |
| L21 Platt at the wheel (66.8-69.0) | his head was IN the wheel's plane (0.04 m from it, probe), among the spokes under the hub: the hub was drawn over his head | world24 door24: wheel + axle 0.6 m lower on the inner face, hub set back 0.15 m; cast24 wheel24: grips +-0.7 (was +-0.95), stroke 0.45 (was 0.7) and the stance solved once for the whole stroke (per frame he slid 0.26 m to and from the wheel). Head now 0.54 m in front of the wheel, qa22 L21 every frame FLAGGED 0 |
| bank hall (L2-3, L9, L21-22, seen through the door / window) | bare: a glowing plaster wall + the counter; the build comment promised a clock that was never built; the hanging lamp globe floated | world24: lamp stem + canopy, wainscot + rail, a wall clock (tick marks, hands, no numerals), two framed mountain paintings, a brass rail on the teller grille, two potted plants. No text added |
| sound | build/hooves24.json from an older cut | re-generated (141 plants) |

### Open (seen, NOT fixed in this round)
- Frame 0 / hook (0-2.4 s, and its copies in L24 'last'): Mrs. Dove is ~5 % of the frame height (target 15-35 %), the Ram reads as a horn +
  eye at the right edge, the door haulers are not readable. Accepted by hunt1 after tries; a new HOOKLENS would have to be re-copied into
  act2 L24 and act3 L28/L34.
- L22 'jams' inside shot (70.1-72.4): Dad from behind with both arms held out stiffly to the sides for 2.3 s; the gap arm reads weakly.
- L21: from the 5-12 deg lens behind him the spokes seem to radiate from Mr. Platt's head (he is clear of them now, it is the composition).
- L13-L14 (45.8-51.7): Mia's book hold relies on cast22's arm net every frame (qa22 autofix ArmL/R d 0.07-0.09): her hands pinch the
  book's edges with the arms splayed out (nook24 / holdBook21 targets inside her torso).
- L34 112.9: in the now-clear reflection a shop facade with red lettering is visible mirrored (small, half-blurred by the glint).

## QA gate round 2 (independent review of the whole film)

Edited: `web/story/act1.js` (L3 lens), `web/story/act2.js` (L22 'jam' lens + Dad's free arm), `web/story/act3.js` (L36 'paint' lens start).
cast24.js, world24.js, voice.wav, timing.json untouched (a cast24 nook24 change was tried and reverted: identical to before).
Reports / images: /tmp/claude-0/s/949951425115/scratchpad/s24/qa2/ (full/, fine/, q3/, q22/, q36/, film.mp4, fps1_*.jpg, cuts_*.jpg, sheet_c3/c22/c36.jpg).

### Checks run
- qa22 whole film STEP 0.25 and every frame (3772 probes): FLAGGED 0, page errors 0 (same 20 sub-threshold 1-3 frame items as round 1).
- 360x640 24 fps clip of the whole film, 1 fps sheets + 4-frame strips at all 74 cuts, full-size grids of suspect beats.
- After the fixes: qa22 every frame on L2-3, L22, L36: FLAGGED 0, page errors 0; clips + strips of the three ranges.

### Fixed
| where | bug | fix |
|---|---|---|
| L2 -> L3 (12.94) | jump cut: L3's lens repeated L2's family framing (same composition, the family jumps) | L3 lens 2-3 m nearer Daniel ('I'm Daniel' is his shot), run lens continuous (z - 4.2) |
| L36 start (118.5-119.0) | the lens started 1.5 m from the west column: its rope ring + the awning rope crossed the frame edge as a big brown ridged "horn" | 'paint' starts at tn(-4.0, 3.1, 171.6), east of the column |
| L22 'jams' (70.1-72.4) | Dad from behind with both arms out as a stiff T | the free left arm braced down (after gapArm24), lens nearer + lower |

### Still open (NOT fixed)
- Frame 0 / hook (and its L24 copy): Mrs. Dove ~5-7 % of the frame. Measured: Ram head -> Mrs. Dove 11 m, Mrs. Dove -> door 19.5 m; with fov 84 in 9:16 any lens that holds the Ram, her and the door keeps her 16-19 m away. Three alternative lenses tried, none better. Needs a restage (her nearer the door at t 0, or a 2-shot hook), not a lens.
- L22 'jams': the gap arm still reads only fairly (seen from behind, the hand ends at the ring / steel edge); the left arm still swings a little out.
- L13-14: Mia's book arms are clear only through cast22's net (autofix d 0.07-0.09). The rendered pose is right (hands on the covers). Clearing it in nook24 failed: no candidate clears inside the pose function (the post-look state differs), and opening the arms left the book floating. Reverted.
- L21: spokes still seem to radiate from Mr. Platt's head (not touched).
- L34 112.9: mirrored shop lettering in the reflection (a true mirror image; not changed).
- L37 122.85: Daniel half cut by the left frame edge for a few frames (not touched).


## QA gate round 3 (independent reviewer)

Checks (all under /tmp/claude-0/s/949951425115/scratchpad/s24/qa3): qa22 whole film STEP 0.25 (full/ before the edits, full2/ after them), and every frame (STEP 0.0333) on 0-125 before the edits (fine/). After the edits, every frame on 0-9.2, 12.9-16.2, 27-30.7, 75.9-79.0, 89-92.3, 109.6-114.5 and 121.4-123.2 (pf_*, p_*). Every run: FLAGGED 0, page errors 0. A 360x640 clip of the whole film (film_frames.mp4) with 1 fps sheets and cut sheets (fps1_*.jpg, cuts_*.jpg), plus the grabs in h/.

Fixed:
- Frame 0 hook (act1 + act3 copy): the Ram was 11 m behind Mrs. Dove and showed only as a horn at the edge, and she was about 5 % of the frame. Now vR 5 and a new HOOKLENS (fov 80): the Ram's face, eye and horn loom over her, she is about 13 %, and the bank door and banner are in frame.
- Mrs. Dove ran BACKWARDS (ry 0, facing the Ram) in the hook. She now runs downhill (ry PI) and spins to face the Ram in the last 0.5 s before the scoop, so the hold and toss geometry is unchanged.
- Hook lift: the lift table (kTable) now spans the hold from HC, and clear34 uses SET.clashWorld. No horn clash and no snap (the earlier tries had a 0.95-1.73 m snap at 4.2 s).
- L24 (act2): the echo HOOKLENS matches the new frame-0 framing, and the look is raised so the kids run below the caption line.
- L3 'dan' (act1): centred on Daniel, fov 62. Mom's and Dad's heads had been half cut by the side edges (13.0-14.6).
- L34 'behind' (act3): aimed 2.2 m east. With the Ram nearer, Mrs. Dove had been a cut lilac arm in the bottom-right corner (109.8-110.3). She now stays out of frame below the horns, seen only in the door's reflection, until the 'mrs' sub.
- L37 'walk' (act3): the truck move is smaller (x 1.4 -> 0.7). Daniel's side had been cut by the left frame edge (122.6-122.9).

Still open:
- 3.8-4.5 s: Mrs. Dove on the horn is small and partly behind the banner pole and awning.
- L3 run move (~14.2 s): Mom's head briefly crosses the left frame edge, and the parents' bodies are at the side edges with their heads out of frame.
- L22 'jams': the gap arm still reads only fairly.
- L21: the spokes still seem to radiate from Mr. Platt's head.
- Dad's chin-curtain beard reads grey and odd at the L9 night window and from behind at L22.
- L34 110-112: the shot is a horn plus the door, and Mrs. Dove is seen only small in the reflection.
- L13-14: Mia's book arms are clear only through the autofix (info only).
- The full film was not re-rendered after the last L3, L24, L34 and L37 lens edits; those were checked only with 540x960 grabs and the probe.


## Fix pass fix24 (the QA gate r3 open list)

Work dir /tmp/claude-0/s/949951425115/scratchpad/s24/fix (before/ and after/ 540x960 grab sheets, qa_*.log). Voice + timing untouched
(sha256 checked after the pass). No 1080 render.

Fixed:
- Hook 3.6-5.2 (act1 + act3 copy, H.lunge 2.5 -> 5.0, tl 0.55 -> 0.8): the Ram now stops 2.5 m further up the plaza, so the scoop +
  lift happen in open air north of the banner (she had been lifted into the banner plane z 170.2, behind its pole and the awning). A new
  SCOOPL lens (act1; a copy in act3) on 'it'..'bus' (L0 'takes' + a `cont` entry in L1): 5-7 m north-west of her, riding up with her
  torso. Measured her screen height 0.34-0.53 of the frame (was ~0.08-0.13), no blockers but her own horn hold. Frame 0 keeps its
  layout (Ram / Dove / lens unchanged; the bank + banner sit ~2.5 m farther). L7 replay and L34 'mrs' use SCOOPL on their replay clock.
- L31 'alley': Mia sits up as she lands (tumble24 o.up 0, new o.upDur 0.5) and the 'shove' lens ends high in front of the pile
  (P 10.4, 3.5, 170.7 -> L 11.2, 1.45, 173.8): her face reads from 99.45 (h 0.27-0.43, unobstructed). The corner pillar no longer covers her.
- L22 'jams': a new insert sub 'jamin' ('jams'..'my'): close on the hand + plaid cuff squeezed between the steel edge and the ring, then
  the old over-shoulder 'jam' from 'my'.
- L21: the 'wheel' lens moved to the plaza side, off his right: the spokes no longer fan out from his head.
- Dad's beard: dad_beard colour 0x3a2516 (dark brown), roughness 1. The grey ring seen from behind at L22 was NOT the beard: it was a grey
  patch in the av2_dad shirt texture at the top of the back; cast24 paints it over at load with the plaid itself (2 pattern periods left).
- L9 window: lens pulled back (h + (-0.35, 0.35, -3.6)), lmax 5: the head is no longer huge behind the bars.
- L6 'wipe' + L29 'rag': wipe24 now takes twist / headYaw (0.35 / 0.6): Mr. Platt turns his head and chest toward the lens while wiping,
  and the lens sits on his left at z 175.4: his whole face reads in every frame.
- L10: a new 'crushed' sub: a high 3/4 move on the flattened truck from 'crushed' to the line end.

Checked, not changed: 'air dad' (qa22 info, d 1.175, 34.9-78.9): he stands on the hall floor (PLAT, gyHall), which the probe's street
raycast does not see; no visible float in L9 / L21 / L22 grabs.
- qa22 STEP 0.0333 on LINES 0-1, 6-7, 9-10, 21-22, 28-29, 31-34: FLAGGED 0, page errors 0 on every range (the first L22 insert lens
  stood in line with the banner's west pole against the inner column, cam-inside 'boxed in' 70.57-71.13: moved 0.45 m east, re-run clean).
- build/hooves24.json regenerated (cut is now 76 shots; 132 plants). Old file kept as build/hooves24.pre-fix24.json.

## QA gate after fix24 (independent reviewer)

Work dir /tmp/claude-0/s/949951425115/scratchpad/s24/gate (qa_all/, st_10|50|90/, fine/, final/, v/ sheets). qa22 whole film
STEP 0.0333 (before the gate edits): FLAGGED 0, page errors 0 (21 sub-threshold 1-3 fr items, info air dad as before).

Fixed in this gate (camera only, keys unchanged):
- SCOOPL (act1 + act3 copy): +2.0 m higher. The awning's front rail ran exactly into the Ram's eye on screen (hook 3.9-4.6, L7 29.0,
  L34 114.3-114.9: read as a pole skewering the eye). Now the rail passes behind the horn/forehead; Mrs. Dove still large.
- L1 'bus': P z -1.4 m. The lens stood 0.4-0.6 m from the bank's west portico column (blurred grey slab down the right edge, 5.1-5.4;
  pre-existing, worse before).
- L29 'rag': L.z 175.55 -> 175.3, P 0.15-0.2 m farther east: Mr. Platt's face was cut by the right frame edge (92.6-94.4).
- L6 'wipe': L.z 175.5 -> 175.3: his face touched / was cut by the right edge late in the shot (24.4-25.5).
Re-probed (STEP 0.0333): LINES 0-7, 6, 29-34: FLAGGED 0, page errors 0. Stills re-made: out/screens_user/01-18 + sheet.jpg,
docs/review/final_sheet.jpg, out/sheet_1-3.jpg. Luma min 83.2 (L37 90 %).

Seen, accepted: the awning pull cord shows behind Platt's head in L6/L29 (in-world, sets up L31); L21 shows Platt from behind
(face not visible, spokes clear); L22 'jamin' is a hand-only insert; Mrs. Dove's feet line up with a column top for a moment in the lift.
