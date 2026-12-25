# #19 glitch hunt notes (append only; one section per hunter)

## hunt1 (lines 0-12, S01-S25) - edits ONLY in web/story/act1.js. No shared file edited.
- Temporary dev hook web/test/h1dev19.js + an H1CAM override line in act1.js were used and are REMOVED.
- !! FOR act3 (fmem) and anyone deriving a look with mkLook: sets.js line 305 sets the environment map only for looks in
  `MINE` (the looks sets.js itself defines), so a DERIVED look (fflash, fmem, ...) renders a room ~15 % DARKER and greyer
  (measured: froom luma 148 -> fflash 125 in the same frame, even with bri 1.3). act1 dropped fflash (S11 uses froom). act3's
  fmem inserts (L27) are affected the same way (check their luma / add the env to the look in sets.js if it is wanted).
- The hook sitter is now v18 (curly hair, red cap, grey tee, NO glasses) instead of tman (round glasses + blue top = read as
  Daniel, who is introduced 20 s later). tman is no longer used by act1.
- Cast observations (cast19, not changed): Mia's default eyes (big white rings with dark outlines) read as GLASSES at 540 px;
  Daniel's glasses are a face decal, so in a pure profile (L7 shout) they vanish: act1 turns him 3/4 to the lens instead.

## act2 hunt (lines 13-25) - only web/story/act2.js edited, no shared file
Stills 20/50/80 % of all 24 sub-shots + 7 frames (24 fps) around every cut + 1/24 s frames through the L18 gulp. Page errors 0.
Fixed: L13 teacher lens closer/higher; L14 `nope` from beside the toilet (was the back of his head); L16 lens (Dad's hat/bags cut,
swing hidden) + scrape crash 0.78 -> 0.88 (the hat was cut by the top); L17 wider (Mia cut, Daniel's head at the edge); L18 Dad
sits only from "slid" (was in mid-air 0.5 m off the seat), the hat pops off his head and lands beside the swing (it hid the gulp and
was blown up in the foreground), slide lens from the front of the swing (the open mouth now reads), Daniel/Mia a step in (Mia
was behind the post); L19 `roll` lens (the swing was cut by the bottom edge); L20 higher (Mia's face behind the hat); L21 `sneak`
and L22 `step` from in front (were their backs, 5 % of the frame); L23 `every` higher (lower half was asphalt).

## hunt3 (lines 26-37, S50-S79): edits ONLY in web/story/act3.js. No shared file edited. Dev hook was in a scratch copy only (none in act3.js).
- !! act3.js had a SYNTAX ERROR left by an interrupted hunt3 pass (a `// hunt3:` comment swallowed `return { o }; }, subs: [` in LN[32]): fixed.
- !! act1.js (22:08) has the SAME kind of syntax error at line ~213: the `// (hunt1 r2) ...` comment on sp('shout') swallowed
  `{ drift: D0, beats: [B.crashI...`. The page throws "Unexpected token ']'". NOT fixed by me (not my file). My final pass used hunt1's act1_r2start.js as an override.
- Lens fixes: S52 eye (hair cut by top), S54 mem6 (Mia cut by right edge), S55 mem12 (closer, flipped chairs readable), S58 flipit
  (both heads cut by top), S59 stool (dark foreground), S60 bench (side view, Mia hidden behind bench), S61 highc (higher), S66 point (Daniel
  cut by right edge, chair by left: now framed on Daniel + the tipping chair's feet), S73 coins (hair cut by the push), S75 sign (the lens
  drifted INTO sitter v2, striped pajamas filled the frame), S79 (drop 0.15).
- Not fixed: S67 THOOM has no townspeople at the legs (heaveTeams runs only in L31 'point'); S71 Dad seen top-down in a crowded hug;
  the caption "up" stays ~0.4 s over the black end card (captions = shared); the end SCRAPE needs CAM.tail (sound hunter's note).

## hunt1 round 2 (lines 0-12, S01-S25) - edits ONLY in web/story/act1.js (no shared file). Dev hook (H1CAM/H1X lines) REMOVED.
Stills 20/50/80 % of all 25 sub-shots (2 full passes), 5 frames (1/24 s) around every cut, 1/24 s through both gulps, page errors 0.
- S01/S02 hook: the r1 sitter v18 (cap brim + long curls) never showed a face from any angle -> sitter is now **v7** (short orange
  hair, eyes shut, no cap, no glasses); midSit gets `fwd: 0.8*(1-k)` (0 at the touch) so a gap shows between his butt and the open
  lid; the lens sits a touch in front of the chair's left side. NB v7 is also in act3's DAZED cough-up group (a free payoff).
- S03/S04: the one shoe was the pink GLB sneaker while the sitter wears yellow: act1 tints ITS OWN shoe1 copy (materials cloned).
- S07 climb: lens moved out/side-on (the small armchair on the Big Chair's seat reads against the sky; r1 looked up from under it).
- S09 bus: lens 2 m behind Mia (the kids were ~5 % of the frame); Mia, Daniel, the standing driver and the padlocked seats read.
- S12 dinner: high behind Dad's left shoulder (standing at the table -> face into the potatoes, Mom gasping, the creeping stool in
  front). Every lens that sees Dad's FACE looks south through the kitchen's open side at the painted backdrop (set hole) - so no face.
- S15 shout: Mia was cut by the left edge -> in frame. S18 catch: lens from the west (stool, gap, ribbon going in readable; r1 had
  Daniel's back over the stool). S19: Daniel turned 3/4 to the lens. S20 + S22: Daniel / Mia cut by the edges -> wider, Daniel a step
  in on the 'back' tag, crash 0.62 -> 0.78 (and z 4.5 had looked through the shop-window glass: washed out).
- NOT fixed / for others: the faint arc in the sky in S08 (raycast hits only the sky sphere: it is in the sky texture/shader, shared);
  R6 profiles of Mia/Daniel read as backs of heads (hair) in S17/S18 - cast limitation; L7 'sad' Mia's reachTo pat and the L4 bus extra
  v30 are commented out (an r1 comment swallowed them; left as is, the shots read without them).
