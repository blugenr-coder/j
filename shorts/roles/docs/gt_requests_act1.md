# The Golden Ticket: requests from act 1 (lines 0-19)

act1.js works around every item below, so nothing here blocks the act. Each item lists the workaround now in act1.js.

1. **Engine: the camera is computed before SHOTS.** `shoot(lt)` runs before the staging function in stage(), so `trk:` and
   ctx `pos` read the characters' reset positions (at the origin). Any follow or truck that relies on them frames empty
   ground. Request: run the camera after SHOTS, or call shoot() again after staging.
   Workaround: spec getters (`get L(){ MV.pathWalk(PATH, CUR.lt, opts) }`) and an explicit `path:` on follow/truck/panf.
2. **Cast: the pale girl (av_crowd_21).** Her 'wispy_messy_space_buns' hair covers her eyes, and her glasses
   (Accessory_(MeshPart)) sit over her mouth, so her face does not read at any distance. At the GIRL spot (2,28,-42.2) she
   also stands behind the railing. Request: fix this in gt_cast or gtDress for every act.
   Workaround in act1: paleFace() lifts the hair 0.12 world units (z +0.03), scales it 1.04 and hides the glasses each frame,
   and STAGE_RESET restores them. GIRL.y is raised 0.45 to clear the railing.
3. **Look: the morning sun is behind the wall** (on the rich side), so every face on the poor side is backlit.
   Workaround: sunAt(f, [-30,78,58]) moves E.sun and its target per shot. A front-sun variant of LOOK.morning would help.
4. **Crowds: the fixed layouts overlap the staging areas** (cheer x±11 z -29..-19, line x±1.1 z -36..-18, poor lane
   x±3.25 z -9..25). Named actors standing inside these boxes intersect crowd members. Request: a crowd option such as
   `clear: [[x,z,r],...]` that hides members near named actors.
   Workaround: those shots run without a crowd, or the actors are moved out of the boxes.
5. **Extras are created inside act1** through temporary GT_CAST entries (ids a1boy, a1kid, a1sling, a1girl, a1gmom, a1old,
   a1old2; deblue 'all'). If other acts need the same kids (the winner, the sling kid), these could move to gt_cast.
6. **Props:** act1 builds its own ball, 5 mailboxes with opening flaps (in the square at z -20.5), the pot and the teddy, and
   hides them per frame. The mailboxes stand in the square, not in the lane, so a later act may want them as set dressing.
7. `wd('word#1')` is not parsed (only SUB `at` parses '#n'). Act1 uses `wd('word', n)`. A note in common.js would help.
8. **Grade: saturation fails motion_qa.** On a 30 fps render of act 1, motion_qa reports 49.8% highly saturated pixels
   (target ≤40) and 68% of shots over 40% saturated (target ≤10). Most of it comes from the warm morning look (the
   orange/brown share is 65%) plus the gold props, so the blue hoodie is not the most saturated thing in frame.
   Request: lower the saturation of LOOK.morning (ground, wall, sky) in common or the grade. This is not fixable from inside
   one act.
9. motion_qa note: a clip rendered at 12 fps measures 0% in-frame motion, because the 30 fps re-encode duplicates frames.
   Run QA renders at 30 fps.

## Animation life pass (act1.js only; cut timing unchanged: no SUB `at` words moved)
10. **Act 3 asks for a mailbox asset** (gt_requests_act3.md 1). Act 1 builds 5 mailboxes with hinged flaps (line 6, z -20.5)
    inside act1.js. Request: move `MB` from act1.js into common.js (e.g. `C.MAIL[k]` with `.userData.flap`) so act 3 can
    reuse them. Not done here because acts must not edit common.js.
11. **Fixed geometry entries found while watching the strips:** the line-0 scale pull sank under the lane at its end (camera
    y -0.05; now `zm 0.75, camY 1.5`); the line-13 crane rose into the wall face over its last 3 frames (now from a 20, e 18,
    rising away from the wall; it also started inside a crowd head at e 4); the line-14 tilt opened on a rusty shack roof
    that read as red splatter (now a -8, e 9).
12. **Engine note:** a shot that changes bones after `S()` must use `E.addRot(J, x, y, z)` (premultiplies the quaternion);
    act1 now does so for leans (Dan line 10, the sling kid, Mom's scrub, the pale girl's cough and point).
