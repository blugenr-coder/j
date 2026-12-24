# #16 "Hug Before Midnight": STAGING (design r1)

Per line: the action, the R6 poses, the camera idea, the look. Assets are in `docs/ASSETS.md` (ids T*, P*, G*, S*, C*, F*).
The words never change. EVERY key below is a WORD: `W(line, 'word')` (first time of that word in the line, from E.TIMING), or
`W(line, 'word#n')` for the n-th repeat. Never absolute seconds: the Piper placeholder voice is replaced by the user's own
recording later (re-run the voice install, the cut follows).

## 0. Rules that hold in every shot (zero tolerance, the #14 audit)
- **Daniel's glasses are ON** in every Daniel shot (`glasses: true` = dg_ faces), except the flight in 5 (`glasses`), 27
  (`glasses` -> `off`) and 34 (`glasses` -> `off`), and the catch in 35 (Leo holds them; Daniel bare-faced until the end).
- **Mia's PINK MITTENS are visible on her in every Mia shot** (P1; the coat is C2). Continuity (design decision, flag it if the
  director wants it otherwise): LAST YEAR she wears the PAIR until W(7,'slipped'); from then on (9, 15, 16) only the LEFT one, the
  right hand bare (the right mitten is in Leo's fist). THIS YEAR she still wears that one left mitten (her keepsake) and her right
  hand is bare: in 5 / 13 / 14 the left mitten faces the lens and the bare right hand is in the hug / her sleeve (not pointed at);
  19 is the first shot that SHOWS the bare right hand. So a pink mitten is on screen in every Mia shot, and the missing one only
  becomes a clue at 18-19.
- **The reveal is never given away early.** Before line 17 Leo's statue pose reads as POINTING AT THE FIREWORKS: right arm
  straight out ~25° above horizontal, toward the tower, with fireworks bursting over the tower in that direction in every shot
  that shows the arm (11). Before line 18 the pink in his LEFT fist is a SMALL ambiguous pink blob (the mitten crumpled inside
  the fist, only the cuff end poking out: P1 at `sv [3.4, 1.75, 5.2]`): it could be candy. Line 18 shows the whole mitten
  (thumb + cuff + pom-pom visible) for the first time.
- Faces readable and upright (cast14 flipY fix), eyes in the top 30-45 % of the frame, named faces 15-35 % of the frame height;
  no lens inside a head or a wall, no straight-down head tops, no faces cut off by the frame edge.
- Exteriors never empty: crowd (SET.crowd16), string lights, stalls, snow in every exterior frame. Night but readable: mean luma
  >= 65 on every frame (the design looks measure 76-113, see §6).
- Feet on the ground, no T-poses, nothing through anything: hugs are clash-checked (`SET.clash` tol 0.01 + `SET.selfClash`),
  props sit IN hands (statueHold), the mitten is in the fist, not through it.
- R6 convention: **rotY 0 FACES -Z** (the back is +Z). To face a target: `ry = atan2(dx, dz) + PI`.

## 1. The square (world coordinates; +Z = south, the default lens looks north at the tower)

```
 z -52  .  .  . second ring houses / cabins / pines / snowy hills (r 60-260) all round  .  .  .
 z -36        house_a(-28)                                   house_d(28)
 z -33               house_b(-14.5)    [ CLOCK TOWER ]   house_c(14.5)          (north row, facing S)
 z -27                                  (0,0,-27) face S
 z -24  +------------------------------- plaza north edge (kerb) -----------------------------+
 z -19  | lamp  bench                 lamp(-3.5,-21) lamp(3.5,-21)              bench   lamp |
 z -16  | RESTROOM door (-18.6,-16.2)                    DadLY (3,-14.5)    stall(18.5,-17.5)|
 z -14  |   Mr.FENN (-17.2,-14.6)   SNEEZE lady (-3.5,-13.5)              NY TREE (17.5,-12.5)|
 z  -9  | lamp                                                                         lamp |
 z  -6  |                                                LEO statue (8,-6) faces NNW (ry 0.535)|
 z  -3  |        PHONE man (-12,-2)                                       stall(19.8,-3)     |
 z   0  |  picnic(-17.5,0.8)                FIREWORK skid end last year (2.5,0.5)  picnic    |   <- west / east lanes (kerb gaps)
 z   4  | stall(-19.5,4.5)                                                                   |
 z   8  |                      FAMILY hug spot (-5,8)   (Daniel's run: -> Leo, 19.1 m NE)     |
 z  11  | lamp                                                                         lamp |
 z  19  |   stall(-12.5,19.6)        lamp(-7,20.5) paper lanterns lamp(7,20.5)  stall(13.5,19.4)|
 z  22  +---------------------------- plaza south edge, street gap x -4..4 -------------------+
 z  33        house_d(-15)                     (street)                    house_c(15)  (south row, facing N)
        x -31: west row houses (facing E)                                  x +31: east row (facing W)
```
- Anchors: `SET.MAP` Tower, Face (S clock face centre, world ~ (0, 17.8, -24)), Bell (~ (0, 23.9, -27)), Family, Leo, DadLY,
  Fenn, RestroomDoor, Phone, Sneeze, Firework, FwSky (0, 30, -55: the fireworks' area, over and behind the tower), NYTree, Stub (= Family).
- **Why Leo faces NNW:** last year Dad ended up at DadLY (north, near the tower). Leo, at his spot, shoved Mia NNW toward Dad;
  the shove's follow-through left his right arm out and up toward the tower, i.e. toward the fireworks bursting over it. So the
  same pose honestly reads as "pointing at the fireworks" (11) and as "pushing" (17). The fireworks area (FwSky) is chosen for that.
- **Daniel's run (21-23):** from the Family spot (-5, 8) NE to Leo (8, -6), 19.1 m, through the hugging crowd
  (crowd16 `o.path: [[-5, 8, 8, -6, 1.2]]` keeps the line itself clear, the hugs either side of it). He reaches Leo's LEFT side
  (the fist side), so the pointing arm stays free in the climax silhouette.
- **The chain (27-31):** Leo (statue, facing NNW) <- Daniel hugging his left side <- Mia slammed into Daniel's back <- Mom + Dad
  wrapping round Mia + Daniel. The chain runs WSW from Leo: lenses from the SSW (the tower behind, faces toward the lens).
- **The restroom:** a kiosk (T2) at the NW corner, door facing SE (toward the square centre); Mr. Fenn frozen 1.5 m out of it,
  mid-step, toilet paper raised in his right hand, the ribbon trailing back to the door.
- Last year's firework: launched from behind the north houses, it skidded across the cobbles from the NE and burst at
  MAP.Firework (2.5, 0.5), between the family and the tower: smoke bank centred there, drifting west.

## 2. The cast
| who | avatar | notes |
|---|---|---|
| Daniel | av2_daniel (glasses, blue hoodie) | narrator, 12 |
| Mia | av2_sophie x0.76 + PINK COAT (C2) + PINK MITTENS (P1) | 7 |
| Mom / Dad | av2_mom / av2_dad (no #14 apron / brows) | |
| Leo | av2_friend (Daniel's height) | statue pose: `S('leo', MAP.Leo, 0.535, { t: 3, calm, nostance })`, `SET.aim('leo', 'ArmR', 2.02, 0, 0.1)` (out + ~25° up), `SET.aim('leo', 'ArmL', 0.22, 0, -0.04)` (the fist down-forward), mitten in the left fist, `SET.ice('leo', 1, { snow: 0.7 })`. The flashback push (16-17) ends EXACTLY on these joint angles (the match cut) |
| Mr. Fenn | av_gary | ice, mid-step (LegL forward 0.5, LegR back -0.4), ArmR up 2.6 with the toilet paper (P3), face `shock` |
| statues | s_phone av_crowd_20 (ArmR 2.75 / z -0.55 + iced phone at the ear), s_sneeze av_lunchlady (`sneeze` face, headX -0.35, both hands up to the face), s_a / s_b / s_c (older statues: a man waving, a kid mid-jump, a woman with shopping) | all `SET.ice(id, 1, { snow: 0.6 })` |
| s_lone | av_crowd_29 | line 0-1: the man outside the hugs (frost climbs him) |
| s_hugger | av_rosa | line 4: hugs a statue alone, freezes |
| crowd | v0..v35, t1..t6 via `SET.crowd16` | 42 extras, dense in every lens |

## 3. Looks
- `hnight` (this year, the square): deep blue night, warm practicals (lamps, stalls, the festoon canopy, the lit clock face, the
  belfry lamp, the NY tree), moon fill. exp 1.5 (design r2): hook lens luma 83.
- `hflash` (LAST YEAR, Daniel's memory, 6-12): cooler, desaturated (sat 0.8), a soft vignette (looks part), smoke haze. The
  same square: same houses, same tower (11:59 -> 12:00), the Leo spot EMPTY until 10.
- `hmia` (NEW, Mia's flashback 15-18): like hflash but lower (her eye height 1.1), smoke-heavy, a warm firework glow on one side.
- `hday` (13): the square by day, snow, a winter sun low in the SE, the stalls closed, few people, the Leo statue in daylight.

## 4. Per line

Columns: line (Piper s), action + R6 poses, camera (fov 85; ~2 s shots, cuts on sentence starts; crash-ins on the peak words),
look. "W(i,'w')" = word key.

| L | action / poses | camera | look |
|---|---|---|---|
| 0 (3.6 s) "In this town... twelve." HOOK | the clock tower at 11:59 over the full square; the crowd PAIRING into hugs (`crowd16` mode 'pair', k 0 at W(0,'In') -> 1 at W(0,'hug')); s_lone stands alone in the foreground right, looking around (scared) | hook lens (design 0): low (y 2.1) from the south street (3.6, 17.5) up at the tower; push-in 0.8 over the line, a crane up on W(0,'clock') so the face fills more; whip down to s_lone on W(0,'strikes') | hnight |
| 1 (4.3 s) "If you're not, frost climbs up you..." | s_lone: frost k 0.15 at W(1,'frost') -> 0.6 at W(1,'chime') (stepped per chime: the bell ticks), -> 1 at W(1,'twelfth') -> SET.ice at W(1,"ice.") + a white flash; face `scared` -> `shock` | 3/4 on s_lone waist-up, tilt up his body with the frost; crash-in on W(1,'ice.') | hnight |
| 2 (3.7 s) "Our square is full of statues..." | the statues among the hugging crowd; s_phone, s_sneeze | crash-in on W(2,'statues.'); a track sideways past s_phone (W(2,'man')) to s_sneeze (W(2,'lady')) | hnight |
| 3 (4.6 s) "Mr. Fenn ran out of the bathroom..." | Fenn statue at the restroom door, mid-step, the toilet paper raised; the door ajar; a beat of him bursting out (a short 'memory' insert at W(3,'ran'): him running, then frozen at W(3,'Now')) | wide on the door + Fenn, push to the toilet paper on W(3,'toilet') | hnight (insert: hflash-lite) |
| 4 (3.4 s) "And you can't hug a statue free..." | s_hugger hugs statue s_a (SET.hug, statue as 'small'); frost climbs HER k 0 -> 0.8 by W(4,'too.') | 3/4 two-shot, a slow push | hnight |
| 5 (4.8 s) "I'm Daniel... my glasses fall off." | Daniel (glasses) + Mia (pink coat, left mitten facing lens) at the Family spot; she hugs him (SET.hug lift) on W(5,'squeezes'); his glasses pop off on W(5,'glasses') (C8) and land in the snow | Daniel close on W(5,"I'm"), pull to the two-shot on W(5,'midnight'), crash-in on 'glasses' | hnight |
| 6 (1.6 s) "My best friend Leo always hugged with us." | last year: Leo (normal, grin) in the family hug at the same spot | one warm-cool shot, faces | hflash |
| 7 (4.5 s) "Last year, a firework fell into the crowd..." | the firework skids in from the NE and bursts at MAP.Firework (F1 + F2); crowd 'scatter'; Mia's mittened hand slips out of Daniel's (insert on W(7,'slipped')): her right mitten stays, her hand is gone | whip to the burst on W(7,'firework'), shake; low insert on the hands W(7,'Mia's') | hflash |
| 8 (2.2 s) "I screamed her name. The clock was already chiming." | Daniel screaming (`c_scream`), the clock face behind him, the bell swinging (SET.bell on W(8,'chiming.')) | low 3/4 up at Daniel with the tower behind | hflash |
| 9 (4.2 s) "Then Mia came flying out of the smoke..." | Mia shoots out of the smoke bank (fast, a hand barely visible first) into Dad's arms at DadLY; Daniel grabs Mom (SET.hug) | from DadLY looking into the smoke; cut on W(9,'I') to Daniel + Mom | hflash |
| 10 (2.0 s) "But when the smoke cleared, there was a new statue." | smoke drifts off (F2 clear on W(10,'cleared')), Leo's statue shape revealed (pointing pose, NO pink visible yet) | slow push toward the shape; nothing of the fist close | hflash |
| 11 (7.1 s) "Leo. Alone. One arm out, pointing at the fireworks..." | Leo statue; fireworks bursting over the tower in the arm's direction on W(11,'pointing'); Daniel shrugs (palms up) on W(11,'candy.') | W(11,'Leo.') his face; W(11,'arm') tilt along the arm to the fireworks (the arm + the bursts in ONE frame); W(11,'other') crash-in on the fist: the small pink blob (could be candy) on W(11,'pink.'); W(11,'Leo#1') Daniel's shrug | hflash |
| 12 (3.7 s) "I thought he let go of us... never visited him." | Daniel turns his back on the statue and walks away (walk away from the lens); the light goes from night to day (days pass) | over the statue's shoulder at Daniel leaving | hflash -> hday |
| 13 (3.1 s) "But Mia hugs his leg every day..." | day: Mia (coat, one mitten) hugs the statue's LEG (kneel / small hug at the leg); Daniel far away across the square, looking | wide from behind Daniel, then Mia close on the quote | hday |
| 14 (2.9 s) "This year, right before midnight, Mia started crying." | this year 11:58 on the clock; Mia's chin wobbles (`c_worried_open` -> `c_cry`), breath fog | clock insert (11:58) on W(14,'midnight,'), Mia close on W(14,'Mia') | hnight |
| 15 (4.0 s) "It's my fault Leo is ice. Last year, I got lost. Leo found me." | Mia's flashback: alone in the smoke, crying, Leo appears through it (normal Leo, worried face), grabs her hand | Mia's eye height (1.1), Leo emerging on W(15,'Leo#1') | hmia |
| 16 (3.8 s) "He dragged me to Dad and pushed me..." | Leo drags her (holding her hand) toward Dad, shoves her (W(16,'pushed')): she flies to Dad; the crowd ('scatter') closes over Leo; Mia looks back | tracking with the drag; the shove side-on; then Mia's POV back at the closing crowd | hmia |
| 17 (1.7 s) "Leo wasn't pointing. He was pushing." | REVEAL: the flashback push pose (arm out) -> match cut on W(17,'He') to the statue in the SAME pose, same lens angle | crash-in on W(17,'pushing.') | hmia -> hnight |
| 18 (4.1 s) "And the pink thing in his fist?... It came off in his hand." | flashback insert: his left hand closing on her mitten as she flies away (W(18,'came')); the statue fist: the full mitten visible now (cuff + thumb + pom-pom) on W(18,'mitten.') | crash-in on W(18,'pink'), the fist close; second crash-in on W(18,'mitten.') | hnight / hmia insert |
| 19 (1.9 s) "He didn't save himself. He saved my sister." | Daniel looks at Mia's BARE right hand (insert), then up at the statue | over-shoulder to the bare hand, Daniel close | hnight |
| 20 (2.1 s) "Then the clock chimed. BONG. One." | the bell swings on W(20,'BONG.'); BIG "1" (F6) on W(20,'One.'); everyone grabs partners | the bell close on 'BONG', shake; the square on 'One' | hnight |
| 21 (4.2 s) "I pushed Mia to Dad, just like Leo did. And I ran. Two. Three." | Daniel pushes Mia to Dad (mirror of Leo's push: the SAME arm angle), sprints (run) toward Leo; "2" "3" | side-on push (mirror of 16); tracking run | hnight |
| 22 (2.9 s) "Through the crowd. Four. Five. Six." | the run through the hugging crowd (crowd16 'hug' + path); "4" "5" "6" | low tracking lens in front of him, crowd whipping past | hnight |
| 23 (2.5 s) "I hugged Leo. Cold as a freezer. Seven." | Daniel throws his arms round ice Leo from Leo's left side (C7: arms along Leo's front and back, cheek on his shoulder), breath fog; "7" | 3/4 front of both (Leo's face + Daniel's face), crash-in on W(23,'hugged') | hnight |
| 24 (1.6 s) "Frost crawled up my legs. Eight." | SET.frost('dan') 0.1 -> 0.35; "8" | tilt from his shoes up | hnight |
| 25 (3.5 s) "Ice can't hug you back. And nobody was hugging me. Nine. Ten." | Daniel alone with the statue, a clear ring r 6 round them (crowd16 clear), everyone else in hugs at a distance; frost 0.35 -> 0.6; "9" "10" | pull out wide (lonely) on W(25,'nobody') | hnight |
| 26 (1.9 s) "I was going to be the next statue. Eleven." | frost 0.6 -> 0.85, his face pale blue; "11" | Daniel close (face 30 %) | hnight |
| 27 (3.3 s) "Then Mia slammed into my back. So hard, my glasses flew off." | Mia slams into his back (arms round his waist) on W(27,'slammed'), glasses fly (C8) on W(27,'glasses') | crash-in + shake on 'slammed'; the glasses' arc | hnight |
| 28 (2.7 s) "Mom and Dad wrapped around us. BONG. Twelve." | Mom + Dad wrap round (C7); the bell; BIG "12" on W(28,'Twelve.'); the hands at 12:00 | crane up from the chain to the tower on W(28,'BONG.') | hnight |
| 29 (3.7 s) "Mia hugged me. I hugged Leo. Her warmth flowed..." | F3: the golden glow starts at Mia (W(29,'Mia')), travels through Daniel (W(29,'I')), into Leo (W(29,'into')); frost on Daniel recedes 0.85 -> 0.4 | slow lateral track along the chain, Mia -> Daniel -> Leo | hnight |
| 30 (2.4 s) "My frost fell off like snow. And then... CRACK!" | Daniel's frost falls off as snow (frost -> 0 + sprites); crack lines grow on Leo; W(30,'CRACK!') the shell splits | Daniel close, then crash-in on Leo's face on 'CRACK' | hnight |
| 31 (2.3 s) "Leo burst out like a chick from an egg. 'Did I miss midnight?'" | F4 shards fly out; Leo (normal) blinking, confused (`c_sus` / `shock`), the mitten still in his hand | wide on the burst, then Leo close on W(31,'midnight?"') (crash-in) | hnight |
| 32 (4.5 s) "Nobody had ever tried a chain. Now, every midnight, families chain-hug the statues free." | next year: families in chains round the statues (s_phone, s_sneeze, s_a...), statues melting one by one (F8), fireworks | crane wide over the square | hnight (+ fireworks) |
| 33 (2.1 s) "Mr. Fenn finally put down the toilet paper." | Fenn (normal) looks at the roll, sets it down on the bench | medium, push on the hand | hnight |
| 34 (1.8 s) "Mia still hugs so hard my glasses fall off." | Mia hugs Daniel, glasses fly (C8) | two-shot, crash-in on 'glasses' | hnight |
| 35 (1.7 s) "But now, Leo catches them." | Leo catches the glasses (a little smile), hands them back | the catch in his hand, end on the three faces | hnight |

## 5. Crowd (crowd16) per line
'pair' 0 (k on the words), 'hug' 1-5, 14, 19-28 (+ o.path on 21-22, a clear ring on 25), 'scatter' 7, 9, 16 (from MAP.Firework),
'look' 11 (at the fireworks), 32 (next year: chains), none on 13 (day: a few walkers only, the stalls shut).

## 6. Design proof (r2-r4, all 540x960, page errors 0 in every round)
Lenses `web/test/design16.js` (`TEST=design16 STILLS=<dir> SHOTS=... FRAC=0.5 node src/render.js stills 540 960`).
Folder root: /tmp/claude-0/s/949951425115/scratchpad/s16hug/design/
- (a) night square, tower, string lights, crowd: r4/shot00.jpg (hook lens, luma 92.2), r4/shot01.jpg (crowd close, 92.1),
  r3/shot06.jpg (fireworks over the tower, 98.3), r2/shot07.jpg (top view of the layout), r2/shot08.jpg (clock + bell close, 113).
- (b) ice statue next to a normal R6: r4/shot02.jpg (ice Leo + Daniel + Mia with mittens, 98.1), r2/shot03.jpg (phone / sneeze
  statues + a walker, 107.7), r4/shot10.jpg (Leo's fist: the pink mitten blob stays pink knit, not iced, 127.8).
- (c) frost 0 / 0.5 / 1 on R6: r2/shot04.jpg (112.7); r4/shot05.jpg (Daniel at frost 0.55 hugging ice Leo, 111.5).
- (d) a firework lighting the square: r3/shot06.jpg, r3/shot11.jpg (reverse: faces lit, 116.1).
- r4/shot12.jpg: hug check lens (117.0). Contact sheets: r2/contact.jpg, r3/contact.jpg, r4/contact.jpg.

### Open issues the design rounds found (for the parts after design)
- **Adult + adult hug still clashes** (C7): SET.hugAA (crowd16.js) searches spacing / side offset / yaw but its best still has
  arm-arm overlaps up to ~0.24-0.33 studs and both huggers' arms into their own torsos ~0.1-0.15. Adult + kid (SET.hug) is
  clash-free. Needs a proper rig: shoulder joints rotated inward (z) and elbow-less arms ending outside the partner's torso,
  or one partner's arms under, the other's over, with a real depth offset. In wide crowd shots it does not read, in close shots it would.
- Daniel hugging ice Leo (r4/shot05): no clash with Leo; Daniel's own arms touch his torso ~0.1 (rigid R6 arms bent across) -
  acceptable at distance, re-pose (shoulder z) for the close 23.
- Lens 2 composition: Leo partly hidden behind Daniel; for line 11 / 19 shots, put Daniel further left (the fist side) or lower the lens.
- The crowd near-distance is 5.5 m (crowd16 o.near) and the R6 facing convention is fixed in 'look' / 'scatter' / 'pair'.

### Model review 2 (cast / poses / hugs), notes for the acts
- `SET.chainHug(..., { look })`: the chain's faces (Daniel, Mia, Dad) turn to Leo's FRONT side by default (`look: 1`) and Mom stands
  behind the chain, so lenses that see Leo's face (23-26, 29-31) see every face. For the SSW crane with the tower behind (28),
  pass `look: -1` (the faces turn behind Leo, Mom moves to his front side). A SSW lens with the default look sees Mom's and Dad's backs.
- `SET.hug16(..., { lift: true })` now lifts the small one only to the big one's chin (Daniel + Mia ~6 % of his height, a parent + Mia
  ~20 %), so Daniel's face and glasses read over Mia's head in 5 / 34 / 35. From a pure side lens his own near arm still covers his face:
  use a 3/4 lens on his face side.
- `SET.familyHug` (6) v2: Dad in the middle facing the lens, Daniel + Leo side-hugging him (faces to the lens), Mom + Mia in profile
  beyond Daniel. Lens: in front of Dad, ~5 m, Mom + Mia at the frame's left edge.
- Mia's mittens are a deeper hot pink now (tinted on the source material: her mittens, Leo's fist blob / full mitten all match).
- Review sheet: docs/review16_1.jpg; test lenses web/test/rv16cast.js (TEST=rv16cast).
