# Act 3 (lines 35-58): requests for files act 3 does not own

Act 3 works around every item below inside web/story/act3.js. These are the cleaner fixes, for whoever owns each file.

## Timing / captions (build/timing.json, the voice step)
1. **Line 41 `"Climb, Daniel!" she screamed.`** and **line 47 `"Stop them!" the mayor yelled.`**: the timing words have no
   quote marks, so `quoteWords()` treats the whole line as spoken. Act 3 limits the `say` flap to the time before
   `wd('she')` / `wd('the')` by hand. Please keep the quote marks on the timing words when the real voice is aligned, so
   the captions and mouth flaps stop at the quote on their own.

## common.js
2. **The storm and dusk sea read near-black at 270x480** (SEA.storm 0x2c3e50, SEA.dusk 0x2e3a56). Act 3 sets the sea
   colour after each `C.LOOK.*()` call (0x4a6478 storm, 0x4b5878 dusk). Suggestion: lift SEA.storm / SEA.dusk to about those values.
3. **The sea material's specular** puts a blown-out glint blob under every lens near water level in the low dusk sun
   (camera 0.4-0.6 above the water, looking toward the sun). Act 3 sets `roughness 0.92, metalness 0` on the sea material
   for its own frames and puts the old values back in its STAGE_RESET hook. Suggestion: a matte sea in `seaCol()` for the
   storm and dusk looks.
4. **Insert props and pure camera inputs**: `scene.js shoot()` runs before the shot function, so an insert's `prop: () => C.MOV.x`
   gets the box from the reset/previous frame. Act 3 only passes pure boxes (`nameBox(q)`, `BED_BOX`). Worth a note
   in bt_scaffold.md ("SUB getters and insert boxes must be functions of time, not of the posed scene").

## Sound (src/audio.py, story/sound.js)
5. These SFX ids would fit act 3 better than the stand-ins it uses now (each source is on screen):
   - `rope_whip`: the throw rope flying out (now `whoosh`, 95.6 s, 90.2 s)
   - `jaws_snap`: the jaws shutting (now `boom`, 103.0 s)
   - `sail_fill`: the sail filling with a cloth whump (now `creak`, 109.2 s)
   - `saw`: the knife on the mooring line (now `scratch`, 106.8 s)
   - `key_drop`: the key on the planks (now `clunk`, 129.8 s)
   - `sea` ambience (gulls off, small waves): act 3 uses `amb night` for the storm escape and `amb dawn` for the sunset sea.

## Lints (src/lint_anim.js)
6. **Sliding false positives on the moving boat**: the kids stand or sit on the deck while the boat moves (0.3-3.3 u/s),
   so the root moves while the legs are still. This is riding, not sliding. These are the 331 "sliding" samples in
   108.3-135.1 s. Suggestion: skip when the character's feet are on a vehicle that moves at the same speed (e.g. an
   `S(..., { ride: true })` flag or a `ch._ride` set by C.boat users).
