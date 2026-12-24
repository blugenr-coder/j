# LENS_R8 - project lens for video #8 (r8 style)

Decision: the project default is **fov 85** (vertical fov, 9:16 frame). That is an hFOV of 54.5 deg.
It is set in `web/story/sets.js` with `export const CAM = { fov: 85 };`. scene.js merges SETS.CAM into its CAM
before boot (scene.js:69). Every shot with no `fov` of its own uses it.
`head` framing (headR) keeps the subject size at any fov, so a wider lens changes the background and the perspective, not the size of the face.

Reference: STYLE_REF8.md gives the reference hFOV as 52-65 deg, which is fov 82-97. It suggests 85 as the default and 90-95 for rooms, top-downs and crashes.
Conversion: tan(v/2) = tan(h/2) * 16/9. So fov 85 = h 54.5, fov 90 = h 58.7, fov 95 = h 63.0.

## Rules for shot authors

| use | fov |
|---|---|
| default (all shots) | 85 (leave `fov` out) |
| room wides, top-downs, crash CUs | 90-95, only with faces inside the middle 60 % of the frame width |
| never | above 95 (R6 blocks stretch at the edge, see the edge test) |
| long lens | only as a short, deliberate insert. The old 25-44 values in the current shot list are pre-r8 and should go |

Note: right now the shot list still gives explicit fov 25-44 on almost every line (final run: 14 lines at 40, 6 at 44, others 26-38).
Those shots get the r8 lens only when the shot authors drop or change their `fov` values. sets.js only sets the default.

## Tests (540x960 stills, frozen timing snapshot, page errors 0 in all runs)

1. **fov sweep 40/60/75/90**, same subject size (`LENS`/`LENSK` preview). Four moments: hall wide, bedroom with Mia, Daniel close-up, black-water hall.
   Sheet: `docs/lens_r8/lens_sheet1.jpg`.
   As the fov widens, the background opens up: the hall shows its doors and the runner, and the bedroom shows the bed and the window together. Near limbs grow a little.
   40 reads flat and telephoto, not like the reference. 75-90 matches the reference's room depth. No holes appear at 90.
2. **85 vs 95, all 17 night moments** (LENSK 1.8 to push the camera in). Sheets: `docs/lens_r8/lensB_1.jpg`, `lensB_2.jpg`, `lensB_zoom.jpg`.
   There are no set holes or open backs at either lens. In the kitchen, the 95 lens shows a strong ceiling-lamp glow at the top edge.
3. **R6 edge distortion** (Daniel at head 8 %, moved to the left frame edge, fov 85/95/105). Sheet: `docs/lens_r8/edge_sheet.jpg`.
   At 85 the blocks at the edge look fine. At 95 there is a slight horizontal stretch of the head and torso. At 105 the stretch is clearly visible. This gives the cap of 95, with faces kept in the middle 60 % at 90-95.
4. **Set coverage at fov 95** (camera at each room centre, 6 directions). Sheets: `docs/lens_r8/cover.jpg` (before the fix), `cover2.jpg` (after).
   The only hole was the **kitchen**. Its front wall (`WallFront`) was hidden, so looking toward +Z showed the void.
   Fix in sets.js: the wall is now shown whenever the camera is inside the kitchen box (x +-8.3, z < +6.3, y < 5.5) and hidden from outside, so outside shots still see in.
   All other rooms (hall, Mia, Daniel, living, parents) are closed on all sides. Two notes for the shot authors:
   - Looking straight down in the hall at night puts the moon glint from the window on the black floor as one big bright blob.
   - The kitchen night window ("LitOutside" panel) reads pale at 95.

## Files
- `web/story/sets.js`: `CAM` export, kitchen front wall toggle in after().
- Sheets: `docs/lens_r8/*.jpg`.
- Scratch tools (may be cleared): /tmp/claude-0/s/949951425115/scratchpad/s8r/look/{lk.js,edge.js,cover.js}.
