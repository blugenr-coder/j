
## hunt2 (lines 12-23; act2.js + act1.js line 12 only)
- **hunt2 CLAIMS (09:32) a shared fix in cast16.js MITTENS:** Mia's mitten (an ellipsoid) does not contain the R6 hand box: the arm's
  corners poke through the knit from y -1.1 to -1.5 (pink / skin mottling = z-fight look, in every Mia close-up: L13-L19 and later).
  hunt2 adds a knit-pink cover box round the hand inside the mitten (same material, same visibility). Nobody else edit MIT / mitOf please.
- hunt2 adds web/test/h2p.js + h2p_list.js (TEST=h2p lens probes, preview only) and exposes SH / W / sub on window.A2 (act2.js).
- **hunt2 (09:50): act2.js had a SYNTAX ERROR from ~09:31 to 09:49** (a comment swallowed a `});`). Any render of yours in that window
  that loaded act2 has a page error / never booted: please re-run it. Sorry. Fixed; checked with node --check now.
- **hunt2 (10:20) shared fix in cast16.js SET.fistMitten:** the fist mitten ('blob' / 'mitten', not the ice statue's) was placed at
  x = s * 0.5 = one stud INBOARD of the hand (the left arm block spans x -1..0): the pink thing hung in front of Leo's hip, not in his
  fist (act2 L16 / L18 memory, **act3 L30-L31 thawed Leo** too). Now x = the hand end (-0.5 left) + ice16's offsets, exactly what
  SET.statueHold does for the statue. hunt3: your L30-31 Leo shots change (the mitten moves into his left fist): re-check them.
- hunt2 (10:00) cast16.js MITTENS cover box: done (MitCover16, child of each mitten; Dad's gloves get it in grey too).

## hunt1 (lines 0-11; act1.js)
- **hunt1 shared fix in m16/ice16.js SET.ice (one line, the head-map hand-back):** statue FACES were frame-order dependent. resetChar's
  setFace('normal') wrote the normal face onto the ICE material (ice still on at reset); the shot then set the real face on m0, and
  SET.ice moved the stale ice map onto m0 -> from the 2nd rendered frame on the sneeze lady showed 'normal' (O O eyes) instead of the
  >< sneeze face (phone / Fenn / Leo the same whenever their face is not 'normal'); the 1st frame of a chunk was right = chunk renders
  differ. Now the ice map is handed back only if the ice material is on the mesh, else dropped. Checked: 12.93 -> 10.43 -> 12.93 same face.
- **hunt1 load-time change in act1.js (affects every act): Dad's body texture recoloured.** av2_dad's body map is #14's YELLOW raincoat; it
  showed as a yellow band between his navy puffer sleeve and his mitten whenever he reached (L9 catch, also L16-L18, L28). act1 recolours
  the yellow texels of the dad_body map to the puffer navy ONCE at construction (guard window.__dadNavy16). Deterministic.
- act1.js lens / staging fixes (lines 2, 5, 6, 7, 8, 9, 10, 11): see the hunt1 report; no other shared file edited.
- hunt1 renders with a stubbed act2 (route override in its scratch opener) while act2 had the syntax error; final checks with the real act2.
- **hunt2 (act1.js, line 12 only, S27 'never'):** 3 day extras added behind Daniel (v15 + v20 chatting past the statue, v30 crossing):
  the day square read empty. Nothing else in act1 touched.
- hunt1 act1.js changes (all word-keyed, nothing in seconds): L2 S06 statues wide re-lensed + crowd corridors to the statues (the old
  crash landed on a fire pit, no statue read); L2 S08 sneeze lens frontal at head height (was a head top); L5 S14 squeeze without lift +
  lens over his right shoulder (her head hid his face / the glasses pop); L6 S15 family lens 5.6 -> 4.3 m + the kids' front arms onto
  Dad's waist (were sticks at the lens); L7 S18 hands insert restaged side by side facing the lens (the hands never read); L8 S19
  scream lens closer, no D0 push on a far look point (it drove the lens into his chest and cut his head); L9 S20 side-on fly, Mia
  turned 3/4 so her mitten reads; L10 S22 smoke clears ON "smoke cleared" (was gone before the cut); L11 S24 bursts on the arm's line
  (were behind the tower) + Leo's head kept in frame; L11 S25 a real fist close-up above the caption (the pink was hidden by it).

## act3 glitch hunt (lines 24-35, web/story/act3.js only; no shared file edited)
Probe images: /tmp/claude-0/s/949951425115/scratchpad/s16hug/hunt3/ (r1 = before, rF = after, fr1/fr3 = 24 fps frames around cuts).
Fixed in act3.js:
- L29b/L30a Daniel's black hair went BLOND/brown: ice16's warmth gold rim on his hair. act3 now scales Daniel's own uWarm by 0.6
  and fades it out from "into" to "him"+0.4 (`damp`); motes and Leo's glow are untouched.
- L30 "CRACK" crash-in: the shards hid Leo's face (lens 1.75 m). The lens is now further back with a softer crash.
- L27 the glasses left the tight crash-in in 1 frame (they flew straight up). Now a low 2.4 m/s pop toward the lens (G27), and the
  same options in 27-31 so they lie in the snow in front of Leo in L30/L31.
- L33 the toilet-paper roll teleported to the snow on "down" and the arm snapped 0.3 rad. Now the arm lowers smoothly and the roll
  drops from his hand in 0.22 s. Roll size 2.4 (the statue's), not the 1.25 default.
- L34/L35 restaged: Leo was cut off by the L34 frame edge, with Daniel's hug arm running into him, and he had his back to the L35
  lens (no face, glasses hidden). He now stands on Daniel's left. The L35 lens is on Daniel's left front: both boys' faces show,
  with the catch in front of Leo's chest. The 1.6 s glasses flight plays as a slow-mo 0.75 s arc. The L35 camera height had a bug
  (orb y added to MID35.y = 3.5 m).
- L25b pull-out 1.8 -> 1.45 (Daniel was ~2 % of the frame). L32a lens closer and aimed lower (heads sat at 45-50 %).
- Next year (L32-35): Mia wears the mitten PAIR (Leo gave hers back). Before, only 'left'.
Not fixed: see the act3 report (S28a Mom's face hidden; S32c sneeze lady read; Mia's mittens hidden in L32a/L34/L35 by the hug).

### hunt2 (later, ~10:50)
- cast16.js: Dad's gloves (glovesOf) hide the MitCover16 box (it is only for Mia's knit mitten). Mia's mittens are unchanged.
- act2: S32 OTS lens closer + wipe 0.4; S34 hands 0 + left arm out; S47 end lens on Dad's front-left (f 1.6).
- Not fixed: L21 S47/S48 end (~85-87 s): the lift hug still shows Dad's BACK (hug16 turns him to face -fw). The lens needs to be
  on his far side; left as is.
