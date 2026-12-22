# QA_STORY - #10 "The Last Street", first-time-viewer story read

Pass date: 2026-12-22. Line numbers are 0-based, as in lines.json and build/timing.json (SCRIPT.md counts from 1, so line 25
here is SCRIPT #26). Acts: act1 = lines 0-12, act2 = 13-25, act3 = 26-38.

The narration is the user's own recording (build/voice.wav + build/timing.json, see docs/VOICE_10.md and USER_VOICE_10.md).
It was not touched. Captions in the stills are the engine's own one-word captions. **No 1080 render was made and no audio
was listened to.** The (replaced) older text of this file was the s8 story QA, copied in by the fork.

## Method

- **Stills:** `node src/render.js stills 540 960` at FRAC 0.15 / 0.5 / 0.85 of all 39 lines (117 stills), before (r0) and
  after (r1) the fixes. They are laid out in sheets of 6 lines; each cell is labelled with the line, the time, the word being
  spoken at that instant (from timing.json) and the mean luma.
  - before: `/tmp/claude-0/s/949951425115/scratchpad/s10/qs/r0_sheet_00..06.jpg`
  - after: `/tmp/claude-0/s/949951425115/scratchpad/s10/qs/r1_sheet_00..06.jpg`
- **Strips** at 3-5 fps (360x640, the engine page through a scratch copy of the shotlist's `shoot.js`), labelled with the
  word, for every line that looked weak on the sheets:
  - before: `qs/sA_L02, L04, L07, L08, L11, L14, L19, L22, L26, L28, L29, L30, L31, L35.jpg`
  - after the fixes (iterations B, C, D): `qs/sB_*.jpg`, `qs/sC_*.jpg`, `qs/sD_*.jpg`
- I looked at full-size frames and crops where the sheet was too small (line 7/8 Fog, line 14 toy knight, line 16 Mia's
  face, line 26 medallions): `qs/full_a.jpg`, `qs/crop_b.jpg`, `qs/strB/L07_36.43.jpg`, `qs/probe/`.
- The sound-cue report (`window.SND_REPORT`) was checked after the fixes: every cue on a line I changed is still pushed
  (line 4 whoosh, line 8 chessclock + fogroll, line 22 gatelit + 4 medal ticks, line 26 medal, line 35 fogroll).
- Page errors were 0 in every run (render.js and shoot.js).

## What did not read, and the fixes

Every fix is a camera change in the act file that owns the shot, marked `QA_STORY` in the code. No staging, set, cast, engine,
fov or timing was changed. Backups of the three act files as they were before this pass:
`/tmp/claude-0/s/949951425115/scratchpad/s10/qs/act{1,2,3}.orig.js`.

| line | did not read on one watch (before) | fix | file |
|---|---|---|---|
| **4** "Queens zoom in straight lines." (the Queen move; it is what fails at Kyle's ring) | The `zoom` sub-shot was a ground lens at (0.6, 2.8, 33) facing the dais. The four queens glided straight at it and passed it in ~0.9 s, so on "straight lines" the frame was an empty dais. | `zoom` is now high over the dais front looking down the board: P (-3, 13, 49.5), L (-3, 0, 28). The crowned queens shoot out under the lens and race away in parallel lanes on "zoom ... straight lines". | act1 sub[4] |
| **7** "...a chess game against the Fog, a grey cloud past Last Street." (the antagonist's first appearance) | The "grey" crane aimed at (-22, 5, 72): the new ground fog read as an overcast sky, and the Fog's two eye glows were off the right edge. Nothing on screen was "someone" across the board. | "grey" lookTo -> (-11, 6, 78), and `SET.fogEyes(1.3, 1)` in shots[7]. Now: the clock on the dais, the balustrade, the fog bank beyond it, and the two eye glows in the bank on "cloud ... Last Street". | act1 shots[7], sub[7] |
| **8** "Every New Year's, the Fog moves too." | A close on the chess clock for the whole line; the Fog's roll on "moves" happened behind the clock and was 2 u. | On "Every" the lens rises and pulls back over the clock to the bank (P (-27, 5.5, 43), lookTo (-12, 5, 78)), then eases in on "moves". The roll is 6 u (`fogRoll(3 * ...)`), eyes 1.3. The plunger still clacks on "moves" in the same frame (small). | act1 shots[8], sub[8] |
| **2** "...every kid steps one street forward" (the rule) | The crane on "and" went to y 30: the kids' one-street step was specks. | Crane to P (4, 17, -39) looking at (6, 0, -8): rows 2-5 nearer. **Still weak**, see below. | act1 sub[2] |
| **22** "The Gate lit up. Queen. Rook. Bishop. Knight." (the menu; Knight last and smallest) | Pushes from ~18 u: the four medallions were ~6 % of the width; their one-by-one light-up and the small Knight did not read. | A cut on "Queen." (a sentence start) to a close of the medallion row (P (0.4, 8.4, 44.6), L (-0.2, 10.3, 52.4)): queen, rook, bishop, knight icons big and clear, a push per name, the last onto the small Knight. | act2 sub 22 |
| **26** "'Knight,' I said. The baby piece." (THE CHOICE) | From behind Daniel at the Gate; he points, but the Knight icon is one of four small alike medallions, so which piece he picked rested only on the voice. | A cut on "The baby piece." (sentence start) to a close of the Knight medallion alone (P (-3.3, 9.6, 48.4), L (-3.55, 10.45, 52.03)), push on "baby". The shot before still has him turning and pointing at it. | act3 sub[26] |
| **31** "Over Kyle. Over the stone. Into the ring." | The push on "over" lost Daniel off the top/left edge at the apex of the jump over the stone (114.9-115.4 s). | The push is replaced by a tilt up to his arc on "over" (lookTo (3, 7, -24)); he stays in frame for the whole jump and drops into the ring. (A pull-back was tried first and put a First Street roof in the foreground; not used.) | act3 sub[31] |
| **35** "It slid back a street." (the Fog's defeat) | The high wide flew toward the Fog while the front retreated, so the two cancelled and no slide was visible. | A cut on "It" (sentence start) to the dais facing the bank: P (-25, 7, 41), L (-11, 4.5, 80), the chess clock in the corner. The front pulls back and the grey board squares come out of it. (A first try at (-5, 4.6, 41) had the Crown Gate filling the frame; moved west.) | act3 sub[35] |

Three cuts were added (22 "Queen", 26 "The", 35 "It"); all three are hard cuts on sentence starts, and the shots before
them stay >= 2.2 s. The new shots are 0.8-1.9 s.

## Line-by-line read (after the fixes)

**Reads on one watch:** 0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 27, 29,
31, 32, 33, 34, 35, 36, 37, 38.

**The five things a first-time viewer must get:**

- **The rule.** 0 (the chessboard town, Daniel in his pawn hat in frame 1), 1 (grown-ups on First, the six-year-old hops onto
  Second), 2 (midnight, frozen grown-ups, kids step forward, the "never back" sign), 3 (the Gate, a kid goes through), 4
  (queens zoom in straight lines, fixed), 5 (Daniel, Kyle in a crown).
- **The plant.** 12-13: the Horsey piggyback and the hop over the cushion; Mia on his back on "With me on top". 14: he holds
  the toy knight at his chest on "baby piece" (clear at full size, small on a phone sheet). 15: the pact on the couch.
- **The crisis.** 9 (the stone pawn row in the fog, crash-in on Mia), 10 (the tower's 12, a pawn with a sleeping child's
  face), 11 (the ball bounces off the stone on "through"), 18 (the pawns roll in and ring Mia), 20 (Kyle bounces off and lands
  flat), 21 (Kyle rubbing his head, then the ring with Mia inside), 24 ("Danny?": Mia small in the ring).
- **The twist.** 25 (crash-in on his face on "jump", the crowns go down), 26 (he points; the Knight medallion close, fixed),
  27 (the pawn hat becomes a horse head in a flash; the kids stop chanting), 29-31 (three jumps back down the board, over
  the stone into the ring), 32 (Mia climbs on his back: "Horsey?"), 33 (the escape jump with Mia), 34 (the ring closes on
  nothing).
- **The callback.** 35 (the Fog slides back, fixed), 36 ("You picked the baby piece": Mia on his back, both faces), 37 ("I came
  back, didn't I?": crash-in on his grin), 38 (the board from above; the ring empty, the family small in the middle).

**Weak but readable** (left as they are; a fix would mean restaging or a new prop, not a camera change):

- **2 "every kid steps one street forward":** only ~17 kids stand on 48 squares, so any frame that is big enough to see a
  2.6 u step holds 2-3 kids, and a frame that holds them all makes the step invisible. The words carry it. A real fix is more
  kids on rows 2-4 in act1 `kids()` (staging) or a bigger stride.
- **19 "Kyle zoomed down":** the lens tracks him, so he holds still in frame and the board slides by. No speed streak shows
  at 360x640. It reads as moving in motion, not as a zoom.
- **22 the light-up:** the icons now read, but the per-name glow (medal 1.0 -> 1.9) barely changes their colour at night.
- **28 "Knights jump in an L. Two streets, one house over.":** no jump on this line (he walks to e8 and crouches), then a
  high aerial where he is ~1 % of the frame. The L shape itself is only seen in the three jumps that follow (29-31), and
  there it is not obvious as an L. No in-world dotted L by design (shotlist §1, no 2D).
- **29 / 30 "over the bakery / over the school":** the tracked lens keeps Daniel mid-air, but the building under him is only
  partly in frame (29: the bakery's blank back wall; 30: the school roof edge). "Back to Sixth / Fourth" rests on the words.
- **31 "Over Kyle":** Kyle lies flat at the far side of a wide; Daniel is ~1 % of the frame. "Over the stone, into the ring"
  now reads.
- **4:** the bakery's blank grey back wall is at the right edge of the new queens shot (a known set gap, shotlist §7).
- **16:** Mia wears her lilac night coat (CAST_NOTES), not the yellow stripes of line 9; at the wide her face is ~3 % of the
  frame. The words "Mia on Second" and her pawn hat carry it.

## Checks

- **Luma:** the lowest still was 90.6 before (line 34 at 15 %) and 90.4 after (the same frame); no still is under 65.
- **Page errors:** 0 in every render.js and shoot.js run.
- **Sound cues:** every cue on a changed line is still placed, except one: line 4 has two `whooshby` cues for the queens,
  and the first (20.62 s, as they start, before they enter the new high frame) is now dropped as off-screen; the second
  (20.89 s) plays. Pre-existing and not touched: the tower DONG cue is dropped
  as "not in frame" on lines 19, 26, 29 and 33 (chimes 2, 7, 8 and 11), so those chimes are only in the voice.

## Not done

- No 1080 render, no 360x640 range clip of the changed shots; motion was checked only with 3-5 fps strips.
- Line 2 (the kids' step), 19, 28, 29, 30 are weak as listed above; they need staging changes, not a camera move.
- docs/shotlist.md still lists the old camera keys for S03, S06, S12, S13, S30, S36, S42 and S48 and does not have the three
  new cuts. The `QA_STORY` comments in the act files are the record.
