# s10 "THE LAST STREET": staging (per line: action, poses, positions, contacts)

Companion to `docs/ASSETS.md` (the world map is ASSETS 1b; square names like `d2` are board squares, world centres
x = -42 + 12 f (a..h), z = -42 + 12 (street - 1)). `#` = SCRIPT.md line, `i` = engine index. Forward = +Z; a character facing
forward has `rotY = PI`. Times are line-relative unless marked. The camera acts (drift, snaps, crash-ins); **characters hold
clear poses while the camera moves**, and every action below is short and readable.

## 0. Rules that apply to every shot

### 0.1 Grounded, always
* Every character's foot bottoms are on a surface (board y 0, ring road y -0.12, dais 0.35, LR floor 0) unless mid-jump.
  `y = surface(x, z)`, never a constant; **never pass `p.float`** to a grounded character (it lifts the body). Check in each
  still: crop the feet, a contact shadow must touch the soles.
* A jump reads as a jump: crouch before (0.2-0.25 s), airborne arc with a ground shadow that shrinks with height, crouch on
  landing (0.2 s), a dust puff. Nobody hangs still in the air.
* Lying (Kyle #21-32): `lie` with the body's back on the paving (y of the torso's back face = 0.0-0.02), not sunk, not hovering.
* Sitting (#15-16): `sit` with the seat at `SitL` / `SitR` of `gd_couch` (seat top 0.85): no gap, legs over the seat front.

### 0.2 No T-poses, no arms-straight-out rests
Rest = the R6 `idle` clip (arms down, slight sway). Any "frozen" pose is a mid-gesture with bent intent: one arm raised forward-up
(wave), both arms down and forward 0.2 (chatting), hand-to-chin (arm forward-up 2.2 with roll inward so the arm end is under the
chin, 0.03 off the face), arms crossed is impossible on R6 (do not). Arms never rest horizontally sideways (z roll > 1.2).

### 0.3 Kyle's queen glide (#5 kids, #6, #20)
Feet together on the ground (no walk cycle), torso lean forward 0.25, both arms back 0.5 (behind the body, down), head up,
crown tilted back 4 deg by the wind; a gold streak behind. Speed: 20-25 u/s; he decelerates over 0.4 s into a stop with a
small forward lean that settles (#6). He moves only in straight lines (along a file, a street, a ring road or a diagonal).

### 0.4 The piggyback (#13-14 LR, #33-37 board; WIDE / medium chest-up only, no hand close-ups)
Engine poses: Daniel `carry: 1` (arms hooked back under her knees, lean forward 0.2), Mia `ride: 1` (legs wrap the waist, arms
over the shoulders, `rideLean` toward his left shoulder). Mia is a child of Daniel's group (moves with him in the jumps).
Start values (Daniel-local, his back is local +Z), to be tuned with a clearance check:
* Mia (x0.88) root at **(+0.10, 0.50, +0.50)** so her torso bottom is at Daniel y ~1.10 and her shoulders at ~1.70, just above
  his (1.53): her arms lie ON his shoulders (arm bottoms >= 1.55), going forward past his head's sides (her arm centres at
  x +-0.45, his head x +-0.23: >= 0.07 gap) and ending over the front of his shoulders, never into his chest.
* Her head beside and behind his: her head's front (hair bangs included) >= 0.02 behind his head's back (z 0.23) and his
  knight piece's mane (mane kept at z <= 0.20 below y 2.15, ASSETS 5.4). If the bangs touch, move her +0.05 z or +0.05 x,
  not into him.
* Her legs: thighs forward ~0.9, splayed outward (roll +-0.75) so the knees pass outside his hips (x >= +-0.42); Daniel's
  hooked forearms sit under her thighs (touching, <= 0.01 overlap allowed at the contact only). In front views her shins are
  hidden behind his body (as SCRIPT's production note asks).
* Check before any shot uses it: a 4-angle still (front, back, both sides) and a top view at 540 x 960, cropped 3x on the
  contacts. Report the smallest gaps (vertex sampling or bounding boxes of her head / hair / hat / arms against his head /
  torso / arms / knight head).
* In the jumps (#34) the rig moves as one; Mia's legs swing 0.1 with the take-off and landing (`rideSwing`), her pawn hat
  stays seated (parented to her head).

### 0.5 Holding the crown stack (#7 end, #24, #26)
Three `ch_queen_crown` nested via `StackTop` (1.30 tall), stack centre at Daniel-local **(0, 1.05, -0.50)** (in front of his
chest, the bottom crown's band at y ~0.75). Arms: both forward 0.75, rolled inward so the arm blocks' inner faces touch the
bottom crown's band at x +-0.29 (gap 0.01, no overlap): he hugs the stack from the sides. The stack never enters the torso
(band back at z -0.21 vs chest -0.19). #26: he bends (torso -0.5, legs 0.3) and sets the stack on the paving 0.6 in front of
his feet, its base at y 0.0; then stands; the stack stays there (it is still in frame at #27-28).

### 0.6 Pointing at the Knight medallion (#27)
Right arm `point` aimed at `Medallion_N` (up-forward ~2.4 rad, elevation follows the target), left arm down, head `lookAt` the
medallion, body square to the Gate. The medallion is ~11 u up and 6.5 u ahead: the arm is high but not vertical.

### 0.7 Contacts and clearances
* Nothing through anything: limbs vs bodies, hats vs hair (hair hidden under pawn hats and the knight head, except Mia's,
  which the hat sits on), crowns on hair (seated, not sunk), stone pawns >= one step (2.4 u) from Mia's body, Kyle bounces OFF the
  ring (his front stops 0.05 from the pawn), jumps clear every roof by >= 2 u (ASSETS 6.2), the crowds stand >= 0.3 apart.
* Mom's tap (#36 hug) and Mia's taps (#16 pawn ball, #37 horse cheek) are touches: contact distance 0-0.02, never inside.
* Camera: never inside a building, the Gate pillars, the Fog (z < 74 for any lens), under the board (y >= 0.3), or within 0.3 of
  any surface. No hand / finger close-ups (no shot where a hand is the subject).

---------------------------------------------------------------------------------------------------------------------

## 1. Per line

Positions are world (x, y, z) on the board unless marked LR (living-room local, `LIV` frame: room x -8..8, z -6.5..6.5,
couch against the back wall z -5.2 facing +Z, coffee table at (0, 0, -2.8), floor cushion on the rug at (-1.5, 0, 0.5)).
"Kid spot" on a square = its centre z + 5 (toes 1 u behind the street line ahead, so "one step" crosses the line).

| # (i) | action | who, where, pose | look / light | notes for the camera (fov 85; head % median 8-10) |
|---|---|---|---|---|
| 1 (0) | HOOK: the board from above, push down to a street of kids in pawn hats | **Daniel on f7 kid spot (18, 0, 35)**, facing -Z (up at the lens), idle, a small smile; ~16 kids on rows 2-7 kid spots facing +Z (idle, a few look round), grown-ups on First lawns (z -37.5) idle / chatting (0.2) | `day` | frame 1: Daniel big in the lower third (head ~10 %), the lens in front of him and above, looking down at him with f8 and the Gate behind him; then a 5-6 s unbroken pull/crane up and back over First Street into the down-the-board aerial (street bands stacked up the frame); one dissolve allowed into #2 |
| 2 (1) | First Street grown-ups; a six-year-old hops onto Second | 3 grown-ups on a1-c1 lawns (chatting, one waving at a neighbour); sprinklers; **crowd_31 (x0.88, pawn hat)** on d1's lawn edge (-6, 0, -37) hops forward across the line onto d2 (-6, 0, -34.5): one hop, crouch / air 0.35 s (apex 0.4) / land | `day` | a low medium on the 1ST ST sign blade + grown-ups behind; cut on "You start" to the 2ND ST blade, tilt down to the hop |
| 3 (2) | Midnight (a past year): grown-ups freeze; kids step one street forward together; never back | ~12 kids on kid spots rows 2-7 step one stride forward across the line (all on the same beat, 0.5 s); grown-ups on First frozen mid-gesture (frost tint) | `midnight` | down-the-board high angle for the step (all bands shift up at once), then on "Never back" a snap to the **no-going-back sign** on the 3RD ST post (-50, 0, -22) with a kid stepping past it |
| 4 (3) | the Crown Gate: a kid walks in and comes out a piece | crowd_18 (pawn hat) walks from e8 (6, 0, 44) up the dais steps into the veil (0, 0.35, 53), turns inside the flash, walks out in a queen crown | `day` | Gate whole (12 u) in frame: from (0, 2.5, 30) looking +Z, head ~3 %; the flash peak on "any piece" |
| 5 (4) | every kid picks Queen; queens zoom in straight lines | 4 crowned kids come down the dais steps and glide away along files a, c, f, h (straight -Z) with streaks (0.3) | `day` | high angle from behind the Gate: four straight gold lines down the board |
| 6 (5) | I'm Daniel; Kyle went Queen; tonight I reach Last Street | **Daniel f7 kid spot (18, 0, 35)** facing +Z, then turns 3/4 to the lens on "I'm Daniel" (talk off, small smile); the 8TH ST post at (50, 0, 38) and f8 open ahead; **Kyle** glides in along the +X ring road / across g7 and stops at (20.5, 0, 34.5) beside him, grin | `day` | medium on Daniel (head 9 %), whip-pan-free: eased snap to the two-shot as Kyle arrives |
| 7 (6) | Mom got me a crown; Dad; Kyle | three quick mediums on f7: Mom (in front of him, (18, 0, 33.2), facing +Z) holding a crown at chest height out to him (both arms forward 1.1, crown between the arm ends, 0.01 gaps) -> cut; Dad same -> cut; Kyle same -> cut; final: Daniel holding the 3-crown stack (0.5), deadpan / puff face | `day` | no close-up of hands: each giver framed waist-up with the crown and Daniel's face in frame; the stack shot slightly low to make it tall |
| 8 (7) | a hundred years ago: the chess game against the Fog | nobody | `greyday` | crane up from the chess clock plaque (-24, 1.6, 52.6) to a high wide from (0, 45, 20) looking +Z: town near, balustrade, grey board, the Fog with its eyes |
| 9 (8) | nobody's finished; the Fog moves too | nobody | `greyday` | medium-wide on the chess clock: the Fog-side plunger clacks down on "moves", the Fog behind rolls forward 2 u |
| 10 (9) | its stone pawns ring the newest kid on Second; Mia, six | the 12 pawns in their row on the Fog's board (z 66); cut to **Mia on d2 (-6, 0, -30)**, facing +Z down the board, then turning to wave at the lens with both arms up (`armsUp` wave, small), Mom on d1 lawn behind her (idle, smiling) | `greyday` then `day` for Mia | crash-in x2 onto Mia on "Mia" (medium-wide, her whole figure + Mom: head ~6-8 %, no hand close-up) |
| 11 (10) | twelfth chime -> stone for a year | nobody | `greyday` | tower face with the ring: bulb 12 glows red; then a medium on one pawn's `FaceA` (sleepy) |
| 12 (11) | stone pawns used to be kids; nothing gets through stone | nobody (the ball enters from frame left) | `greyday` | side view along the pawn row; the ball bounces back hard off a pawn (CLONK) |
| 13 (12) | Horsey at home: Mia rides my back, I jump the couch (cushion) | LR: Daniel carrying Mia (0.4) hops over the floor cushion: crouch, hop apex 0.6 over the cushion top 0.29 (feet clear it by >= 0.25), land; both `laugh` | `evening` | WIDE (full figures, head ~5 %): couch, lamp, window |
| 14 (13) | "Horses jump over stuff, Danny! With me on top!" | LR: piggyback, standing after a hop at (-0.5, 0, 1.6), Mia `laugh` / talk-free, Daniel `dg_laugh` | `evening` | MEDIUM chest-up two-shot from a front 3/4 (both faces, Mia's head to his left shoulder); the cushion behind |
| 15 (14) | "nobody picks the horse; the baby piece" / "Again, Danny!" | LR: Daniel steps out from under her (cut), flops into a `sit` on `SitL`, head back; Mia standing on the rug at (1.2, 0, -3.6), arms up "again" (`armsUp` 0.6), then (wide) walking toward his back | `evening` | open on the coffee table with **`ch_toy_knight` on its side** sharp in the foreground (a table-top medium, no hands), Daniel on the couch behind; cut to the wide for "Again, Danny!" |
| 16 (15) | "I'll always come back for you." / "You can't, Danny. Pawns can't go back." | LR: both sitting on the couch (`SitL` Daniel, `SitR` Mia: her seat matches her scale), both in pawn hats; Daniel smiling at her; Mia matter-of-fact, reaches up and taps the ball of his hat (right arm up 2.4 toward his hat, arm end 0.02 from the ball; the hat ball bobs 0.03) | `evening` | medium two-shot from the coffee table side, head ~9 %; the tap is read from the hat bob in a medium, not a close-up |
| 17 (16) | Midnight. Mia on Second, Mom frozen behind her | **Mia d2 centre (-6, 0, -30)** facing +Z (toward the Gate, the lens behind / beside her), idle small, glancing at Mom; **Mom (-6, 0, -37.5)** frozen mid-wave (right arm forward-up 2.6, head toward Mia), Dad (6, 0, -37.5) frozen chatting | `midnight` | from (+5, 1.6, -20) looking -Z at Mia with Mom behind her and the lit First Street houses: mean luma >= 65; empty Second Street both sides |
| 18 (17) | DONG one; I stepped onto Last Street | Daniel from f7 kid spot (18, 0, 35) takes one stride across the line to (18, 0, 37.2), plants, looks up at the Gate; kids on rows 3-7 step too (in the background) | `midnight` | low angle at his feet then up: the 8TH ST blade beside him, the Gate glowing ahead; tower + bulb 1 in a cutaway or in the background |
| 19 (18) | stone pawns rolled out and ringed Mia | pawns tip over the balustrade's west end (-56, 0, 58), roll down the -X ring road (x -53) and in along Second (z -30), lock into the ring r 3.4 round (-6, -30) (ASSETS 6.6); **Mia** at the centre turns her head following them, `scared`, arms in toward her chest (0.5) | `midnight` | one quick shot of the pawns coming out of the Fog, then high angle down on Second as they arrive; crash-in x2 onto the closed-up ring on "ringed" (Mia inside, head ~6 %) |
| 20 (19) | DONG two; Kyle zoomed down to save her | **Kyle** from the +X ring road (54, 0, 30) glides the diagonal toward (6, -18)... and on to the ring (0.3), crown on | `midnight` | high 3/4 angle so the diagonal is clearly straight across the square corners; follow him |
| 21 (20) | he hit that ring like a bird hits a window | Kyle hits the NE pawn of the ring flat-on (stops 0.05 short of the stone: contact sells via the ripple), bounces back along his path: airborne 0.45 s (apex 1.0, body tipping back), lands on his back on e3 at (5.5, 0, -16.5), head toward +Z, `dazed`; crown stays on | `midnight` | the ONE camera shake (0.3 s) on the hit; crash-in x1.8 onto the impact then snap pull-out to see him land |
| 22 (21) | "A queen goes far... just not through stone" | Kyle sits up (`sit` on the ground: legs forward, torso up), crown crooked 12 deg, right arm up to the side of his head (arm end 0.03 from the head, "rubbing"), groan face | `midnight` | medium on Kyle (head 9 %) with the ring and Mia soft behind him |
| 23 (22) | DONG three; the Gate lit up: Queen, Rook, Bishop, Knight | Daniel at the Gate (3, 0, 46.5) facing +Z, holding the crown stack (0.5), looking up | `midnight` | Gate whole with Daniel small at its foot; the medallions light on each name (Knight last, smallest, right end) |
| 24 (23) | kids chanted QUEEN | Eighth kids on a8, b8, c8, g8, h8 (standing at z 44-46, Eighth's front half; the dais edge is z 48.6) and on the dais steps pump fists (`cheer`, alternating arms, never both straight out); Daniel holds the stack, looks at them | `midnight` | medium-wide over the kids to Daniel; the stack in his arms reads |
| 25 (24) | DONG 4, 5, 6; then, tiny: "Danny?" | the chimes: tower bulbs 4, 5, 6 (cutaways or background); **Mia** in the ring looks up toward the Gate, small, `worried`; Daniel at the Gate turns toward the board | `midnight` | the far shot: from behind Daniel's shoulder (3.5, 2.2, 48.5) looking -Z down the whole board: Mia a speck in the grey ring under her lamp; then crash-in x2.5 onto Daniel's face on "Danny?" |
| 26 (25) | Horses jump over stuff | Daniel `c_brave` (close); then he bends and sets the crown stack down (0.5) | `midnight` | close on his face (glasses clear); a 0.6 s dissolve to the #13 couch hop and back (memory echo, same LR frames); a medium for the crowns going down |
| 27 (26) | DONG seven; "Knight," I said; the baby piece | Daniel points at the Knight medallion (0.6), the crowns at his feet | `midnight` | low angle past his raised arm to the small Knight medallion flaring |
| 28 (27) | my pawn hat became a horse head; the chanting stopped | gold flash at Daniel's head, `ch_pawn_hat` -> `ch_knight_head` on the flash peak; Daniel stands tall, arms down; the kids stop mid-cheer: arms lowering, `c_gasp` faces, a beat of stillness | `midnight` | crash-in x2.2 onto the reveal (horse head whole + his face with glasses), snap out to the silent kids |
| 29 (28) | knights jump in an L: two streets, one house over | Daniel walks to the e8 kid spot (6, 0, 44) facing -Z (down the board), crouches ready (legs 0.4, torso -0.3, arms back 0.5) | `midnight` | top-down / high from over e7 so e8, e7 (bakery), e6, d6 are all in frame (ASSETS 1c "top-down over a jump"); the dotted L draws on the two-streets part on "two streets" and the one-over part on "one house over" |
| 30 (29) | DONG eight; back to Sixth, over the bakery | jump 1 along the L: (6, 0, 44) -> straight -Z over the bakery roof (clearance >= 2.7) -> hook to d6 (-6, 0, 18); lands crouched facing -Z | `midnight` | side angle from (30, 6, 30) so the bakery roof and his clearance read; the shadow sweeps across the roof |
| 31 (30) | DONG nine; back to Fourth, over the school | jump 2: d6 (-6, 18) -> over the school (cupola clearance >= 2) -> hook to e4 (6, 0, -6) | `midnight` | top-down 40 u up: the second L completes; or a low angle with the school's roof edge and him above it |
| 32 (31) | DONG ten; back to Second; over Kyle, over the stone, into the ring | jump 3: e4 -> over Kyle on e3 (Kyle flat on his back again, both arms over his face: duck) -> hook west over the ring's east pawns (clearance >= 4) -> lands inside at (-5.1, 0, -30), 0.9 east of Mia, facing her | `midnight` | high 3/4 from the south-east: Kyle, the ring, Mia and the landing all in one frame |
| 33 (32) | Mia climbed on my back; "Horsey?" "Horsey." | inside the ring: Daniel turns his back to Mia and crouches (legs 0.5, torso -0.35); Mia steps behind him and is lifted into the piggyback (0.4) over 0.8 s (she rises with his stand-up: a blend from her standing pose to `ride`, never passing through him: her body stays >= 0.02 behind his back during the blend) | `midnight` | WIDE: the whole ring and both of them (head ~4-5 %), Mom frozen beyond |
| 34 (33) | DONG eleven; one jump, back over the stone | KEY SHOT: the escape along the L: d2 -> straight +Z over the north pawns (clearance >= 4 under Mia's feet and the horse head) -> d4 -> hook west to c4 (-18, 0, -6); lands crouched, Mia still on | `midnight` | WIDE side-on from the west (-35, 5, -18): the ring, the arc with both of them, the landing square; crash-in x1.7 at the apex on "stone", snap out for the landing |
| 35 (34) | DONG twelve; the ring closed on nothing | Daniel and Mia on c4 turn to watch (Mia on his back); the pawns slam to r 2.55 on the empty square (CLACK, dust); first fireworks | `midnight` + fireworks | the ring in the foreground, the two of them on c4 beyond it; or high angle on the empty closed ring |
| 36 (35) | the Fog took nobody; it slid back a street | the Fog's front moves 78 -> 90, eyes narrow; grown-ups thaw (frost fades, breathing back); **Mom** runs from d1 (-6, -37.5) round the closed ring's west side to c4 and stops 0.4 in front of them, arms out low (a hug that does not enter Mia: her arms stop 0.03 from Daniel's sides) | `midnight` + fireworks | high wide toward +Z: board, Gate, the Fog sliding back; then a wide of Mom reaching them |
| 37 (36) | Mia laughed: "You picked the baby piece, Danny." | piggyback on c4, Mia `laugh`, she reaches her right arm forward to pat the horse head's cheek (arm end 0.02 from the piece, never inside) | `midnight` + fireworks | MEDIUM chest-up front 3/4 (both faces, the horse head whole); no hand close-up |
| 38 (37) | "I came back, didn't I?" | Daniel smiling (`grin`), head turned toward Mia over his shoulder | `midnight` + fireworks | close / medium on Daniel, fireworks behind; crash-in x1.7 on "didn't I?" |
| 39 (38) | pawns can't go back; horses can | Daniel with Mia on his back standing on c4, idle; Mom beside; the closed ring; kids gathering at a distance | `midnight` + fireworks | crane up to the aerial: the white horse head with a small pawn hat on its back, the faint gold Ls from e8 to d2 and back to c4, the lit board, fireworks; cut to black |

## 2. Continuity sheet (midnight, #17-39)
* Mia: d2 centre until #33, then on Daniel's back to the end. Pawn hat on throughout.
* Daniel: f7 kid spot -> f8 (#18) -> the Gate (3, 0, 46.5) (#23-28) -> e8 kid spot (#29) -> d6 (#30) -> e4 (#31) -> d2 ring
  (#32-33) -> c4 (#34-39). Pawn hat to #28, knight head from #28. Crowns: held #23-25, on the paving at (3, 0, 45.9) from #26.
* Kyle: +X ring road (54, 30) to #19; e3 lying from #21 (sitting up #22, lying with arms over his face for #32), sitting /
  standing at e3 later (#35-39, cheering at #36+).
* Mom: frozen on d1 lawn #17-35 (mid-wave), runs #36, beside Daniel and Mia on c4 #37-39. Dad: frozen on e1 to #35, then
  walks toward them (#36+).
* Ring: open r 3.4 #19-34, closed r 2.55 #35-39, at d2.
* Clock: bulbs lit = chimes so far (1 at #18 ... 12 at #35); hands 12:00.
* Fog front: z 78 to #35, z 90 from #36. The L dots: drawn #29-34, faint after.
* Fireworks: from #35.
