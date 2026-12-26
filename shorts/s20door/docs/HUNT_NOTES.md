# #20 glitch hunt notes

## hunt3 (lines 26-37, web/story/act3.js only)
- SHARED FILES: none edited. All fixes are lenses / staging inside act3.js. One structural change: line 30 now has THREE
  sub-shots (yell / throw 'he' / NEW 'arc' on 'threw'), so the timeline has 78 camera segments (was 77). NB for everyone: the
  engine's drift direction is hashed from the segment id, so any added / removed sub-shot changes the drift of every LATER
  segment (that is how act3's L32 lenses drifted into a house roof after the split; re-check later acts after such a change).
- Dev hook used while hunting: web/test/h3dev.js (TEST=h3dev, window.H3RELOAD) + a window.H3OV lens override line in act3's
  install loop. BOTH REMOVED. The final check is a clean boot without TEST.
- Fixed (act3.js):
  - L37 end card: the black card let the (transparent) pale day moon draw over it: A3Black is now in the transparent queue
    (transparent: true, opacity 1, renderOrder 10000) so nothing draws after it.
  - L26 grab: lens closer on Kyle's side (his face + arm out of the fist on 'grabbed'; the old low SW lens saw the back of the fist).
  - L27 scream: lens over the fountain basin onto the crowd's faces (the west-flank lens showed their backs / the rim).
  - L28 shadow: the old lens sat on top of the Door's lintel at the 'huge' crash-in. Now high behind the Door looking east;
    giantShadow20 power 40 (power 10 cast no visible shadow), ambient 0.2, a narrow cone (angle 0.4) so the Stomper is not
    bleached. The shadow now reads as a long streak across the square; it still does NOT read as a giant figure on a house front.
  - L30: the single 'throw' shot whipped from Kyle to the Door in ~0.2 s past the Stomper's body -> 'throw' holds Kyle, a new
    'arc' sub cuts on 'threw' to a smooth wide onto the white-hot Door.
  - L31 boom: over Daniel's shoulder (the crash-in slid the lens past him: a cut-off sleeve at the frame edge); beam: side-on and
    closer (the old lens hung over the fountain basin, Daniel ~5 % of frame).
  - L32 grew / stompers: lenses moved off the west / south house rows (drift + ground clamp put the lens on a roof: a white slab /
    a grey roof plane in frame); the 'grew' tilt follows his head (it was cut by the top edge).
  - L33 pluck: the giant's hand target sat ON Kyle (Kyle was inside the giant's hand block); the hand now stops above Kyle's
    head, lens pushes from a wide (face + hand + fist) in to Kyle pulled out on 'fingers'. throw: high + far over the south row:
    the whole giant + the Stomper's arc over the mountain (his head was cut by the frame top).
  - L34 look / run: high wide from the SW: the giant (face in frame) + the four on the meadow (the low lens showed only his hand).
  - L35 trace: front-on from the square: the traced GIANT outline rises off panel 5 in front of the real giant.
  - L36 ride: close on Kyle on the shoulder (he was a ~1 % dot).
  - L37 Mia: the lens clamp was ON the new door's step (half the frame was step): clamp moved south of the step.
  - Clip pass (360x640 24 fps, 90.7-139 s, clean boot, page errors 0): L33 the giant's hand jumped 4.3 m in one frame at the pluck
    (now continuous); L37 the Mia lens popped up one frame when she stepped onto the step (lens now on her xz only); L34 'run'
    end widened (his head was cut at the right edge). No single-frame flickers found elsewhere.
  - NOT fixed: L28 shadow is a streak, not a giant figure on a house front, and the Stomper is still bleached by the spot;
    L29 'matching them' shadow is normal-sized; L29 the push onto panel 5 is weak; L30 the knuckle chunk is too small and no
    gravel is visible; L33 Kyle hidden in the fist before the pluck; L34 the run motion barely reads in ~1 s; L36 Daniel's face
    is only a cheek in 'ride'; L37 bunting passes close to the lens around 134.3 s; giant feet hover about 0.3 m (per log).

## hunt act1 (L0-L12) - web/story/act1.js only, NO shared file edited
- Dev hook web/test/h1dev.js (TEST=h1dev, window.A1RELOAD / __H1E) used while hunting and REMOVED.
- Every key is still a word key W(line,'word'); no absolute seconds added.
- L0 hook: the cut to the night Stompers now lands on 'body' (2.75 s, was 'so' 3.44 s: the danger was outside the 3 s hook);
  the brick kid flexes on 'changes'; the rise is keyed to 'body'. S03 'step' lens is closer/lower (it was a jump cut: same angle
  as 'rise', ~10 % closer).
- L1 stomp: lens from the square's NW corner so the foot comes down ON the flattened slab in view (the -6 house hid it); the 'mat'
  push starts high over the three-toed footprint and ends on the WELCOME mat.
- L2: the Stilt kid's legs grew while he was still under the lintel; they now grow from k 0.74 to 1 (clear of the arch), his fan
  spot moved to (-1.5, -9.4) so his head stays in frame.
- L3: the boulder clone hides the t15_rock PackedDirt plate (it flew like a saucer); the gravel bursts away from the lens (a rock
  chunk filled the last frames of the shot).
- L4: the raised Stilt leg went INTO the 3-storey house at (-33, 6). Now: the kid stands at (-15.5, -6), 11 m in front of the
  2-storey house (roof 8.2), swings the leg forward (aim pitch < 0 = forward; the old +1.32 swung it BACKWARD) over its roof line;
  the foot stays out of the house the whole arc. NB: a straight-legged R6 with 12 m legs cannot really straddle a house.
- L5: restaged by the balcony (the toddler was a speck 42 m away): the Stretch kid at (22, 9), the toddler teeters, falls from
  'catch'-0.6, is caught mid-air ON 'catch' and reeled in; profile lens from the NW, soft crash on 'catch'. Removed a 0.55 m pop
  of the toddler when he left the balcony.
- L6: the end lens is closer to the roof (the kids set on it were specks).
- L8: grandma's shrug no longer spreads the arms near-horizontal (T-like); the 'shrug' lens is centred on her (cut by the edge).
- L9: bedroom lenses at eye level (from 2.2 m they looked down on Daniel's hair: his face was hidden); both faces read.
- L11/L12: the bonk walk is slower so L12 picks Daniel up in the doorway (he walked out of the Door twice across the cut); L12
  he trudges on through the whole line; 'sleeves' is a low side view following him (it was a jump cut from 'out').
- NOT fixed (shared / set): the dark 'S20Setts' plane in front of the Door (m20/square20.js) reads like a big shadow in the
  Door shots; Stilt leg lengths differ between shots (8.4 m L2, 12 m L4).

## act2 hunt (lines 13-25, web/story/act2.js only)
- SHARED FILES: none edited. All fixes are lenses / staging / poses inside act2.js, marked `(hunt)`. Sub-shot list and
  `at` words unchanged (77/78-segment timeline unaffected); one new beat: crash-in on L22 'three'.
- Temporary dev hook (web/test/a2hunt.js, window.__A2E) removed.
