# The Golden Ticket (#4): shot list

Generated from `build/timing.json` (the user's real voice, 59 lines, 128.88 s) and checked by the lint at the end. Every cut sits **0.06 s before** the onset of the word named in the "cut" column (`word#1` = its 2nd occurrence in the line). Shot 1 starts at 0.00. The last shot runs to 128.88 s and whips out into shot 1 (the loop seam). Source data and the lint script: `/tmp/claude-0/s/949951425115/scratchpad/gt/` (`shots.py` + `patch.py` -> `build.py` -> `md.py`); the camera lint is the engine's own `CAMV2.lintShots` (`web/lib/camera.js`).

## The story on one watch: every rule and clue is a picture
| idea the viewer must get | the image that carries it | shots |
|---|---|---|
| the wall is huge and splits rich from poor | Daniel tiny at the foot of a grey cliff (big scale pull), then a top-down orbit with gold roofs on one side and mud shacks on the other | line 0 |
| the golden ticket = a poor kid goes over forever | the past winner jumps, the dolly rides into the ticket ("GOLDEN TICKET"), he walks into gold light and the gate booms shut | line 1 |
| the rich never get sick / never die (clue 1) | very old rich people jogging, doing jumping jacks, sprinting | line 4 (and callback line 57) |
| winners never write (clue 2) | Mom opens an empty mailbox; pull out to a row of empty mailboxes | line 6 (callback line 42) |
| the check is heart-only (clue 3) | the doctor pushes aside a kid's broken arm in a sling, ignores the cough, listens only to the chest | lines 9-10 (callback line 41) |
| the pale girl chose Mia (clue 4) | eased tilt-up to the wall top, CU of a paper-white face, she points, BIG dolly down her arm-line onto Mia | lines 14-16 |
| the way back exists (the truck) | from Daniel's window: the trash truck rolls through the gate at night | line 21 |
| no kids on the rich side (clue 5) | one empty swing swaying, big crane pull over an empty park | line 30 |
| the juice box puts Mia to sleep | insert of the juice box, then she slumps and it rolls away | lines 32-33 |
| the twist | the pale girl in the bed next to Mia; the sign "NEW HEART: TOMORROW / FROM: MIA"; Daniel's terror CU | lines 35-38 |
| the payoff | kids in next year's line open Mia's letters: "DON'T TAKE THE TICKET" | lines 54-56 |

## Cast, caption colours, sets
| who | avatar | visual tag | caption colour (quoted words only; tags stay white) |
|---|---|---|---|
| Daniel (12), narrator | av2_daniel | glasses, **blue hoodie = the most saturated thing in every frame** (never in front of a blue crowd) | `#7cc8ff` |
| Mia (8) | av2_sophie | best dress -> hospital gown + socks | `#ffe066` |
| Mom | av2_mom |  | `#ff9ec4` |
| the doctor | crowd body in a white coat | gold stethoscope (hero prop: 6 shots) | `#ff6a5a` |
| the guard | big crowd body in uniform |  | `#b8f0a0` |
| the pale girl | crowd kid, skin tinted paper white | grey blanket, dark rings, no lines | - |
| the pale girl's mom | crowd adult, pearls | one line | `#c8b6ff` |

Narration captions are white. One word per caption, hard swap, no pop, at 72% (79% when a face or the sign is low in frame).

| set | what | look | runtime share |
|---|---|---|---|
| WALL | The wall + the gate (both faces, the wall top, the gate road, the mud road) | day (hook, morning on the gate road: `morning`); wall top `cold` | 24.8% |
| SQUARE | The ticket square in front of the gate (banners, the line) | day, festive | 21.5% |
| HOME | Poor-side home (kitchen, kids' bedroom + window on the gate, mailbox, front door, kitchen table) | night (real blue) / hope at the end | 14.1% |
| RICH | Rich side (lawns, gold-roofed street, empty playground, hospital front steps) | day, warmest (gold), R-B >= +45 | 9.1% |
| HOSP | Hospital interior (white lobby, hallway, the two-bed room with the small door window) | interior white -> suspense at the sign; red alarm light events | 22.5% |
| TRUCK | The trash-truck run (hospital back lot, truck bed, poor-side dump) | night (real blue), dawn-blue at the dump | 8.0% |

Text inserts (3 of the 4 allowed): the ticket (line 1), the sign (line 38, plus its one punch-in), the letter (line 56). No other text, no numbers.

Sound: a continuous bed 6-9 dB under the voice; a heavier low layer enters at the sign (line 38) and stays through the escape; the bed **drops out** for "They can't." (only the heart monitor beeps), returns staccato on the smash, swells on "And alive.", and thins to near silence for the last line. Every SFX below names its on-screen source.

## Shots
Columns: **#**, **cut** (word @ onset), **time** (start-end, length), **framing**, **camera** (ENGINE_V2 `mv` and push = subject scale change; pan / roll in degrees), **WHO DOES WHAT** (verbs in caps are ENGINE_V2 moves / interactions / crowd states), **faces** (snap on the named word; flaps on quoted words), **set**, **sound source**. "still" in the # column = no visible body motion in the shot.

### Line 0 — 0.15-3.92 s — In this town, a giant wall splits the rich side from the poor side.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 1 | In @0.16 | 0.00-1.32 (1.32) | MED, eye level, Daniel centred, the wall a grey cliff behind him | `push` +0.16 | Daniel (blue hoodie) WALKS toward camera along the mud road, the wall filling the top of frame | c_worried base | WALL | boots in mud (Daniel) |
| 2 | giant @1.38 | 1.32-1.98 (0.66) | WIDE, low angle from Daniel's feet up the wall (top 60% wall, Daniel tiny at bottom centre) | `scale` -0.45, roll +4° — BIG PULL 1: scale of the wall | Daniel STOPS and tilts his head back to look up; crows lift off the wall top | c_gasp on "giant" | WALL | crows flapping (on wall top) |
| 3 | splits @2.04 | 1.98-2.52 (0.54) | TOP-DOWN over the wall: gold roofs left, mud shacks right | `orbit` +0.16, pan +18° | the town from above: a gold car rolls on the left, poor kids run on the right | - | WALL | wind |
| 4 | rich @2.58 | 2.52-3.30 (0.78) | WIDE, eye level, rich side: gold roofs, green lawn, sprinklers | `truck` +0.00 | an old rich man in a tracksuit JOGS past; camera trucks beside him | - | RICH | sprinkler hiss (sprinkler in frame) |
| 5 | poor @3.36 | 3.30-4.15 (0.85) | WIDE, eye level, poor side: mud, tin shacks, washing lines | `push` +0.15 | poor kids RUN after a ball through a puddle; Mia (8) among them, laughing | Mia c_happy | WALL | splash (kids in puddle) |

### Line 1 — 4.10-7.71 s — Once a year, one poor kid wins a golden ticket to live over there forever.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 6 | Once @4.21 | 4.15-4.83 (0.68) | WIDE, high angle, the gate in the wall (huge gold doors) | `push` +0.14, roll -3° | a crowd of poor kids WALKS toward the gate in one direction (crowd walk) | - | SQUARE | crowd footsteps |
| 7 | one @4.89 | 4.83-6.67 (1.84) | MED -> INSERT: a past winner (crowd kid), the dolly ends on the ticket in his raised fist | `dolly` +0.45 — BIG MOVE 1 | a boy JUMPS with both fists up as the crowd cheers (MV.cheer, crowd cheer); the dolly rides into the golden ticket in his fist **TEXT 1: the ticket reads "GOLDEN TICKET"** | boy c_happy on "wins" | SQUARE | cheer (crowd in frame), paper flick |
| 8 | live @6.73 | 6.67-7.85 (1.18) | FULL, behind the boy, gate doors opening on gold light | `follow` +0.12 | the boy WALKS through the gate into the gold light, turns and WAVES, the doors swing shut | boy c_happy | WALL | gate doors creak + boom (gate in frame) |

### Line 2 — 7.89-9.72 s — This year, it was my little sister, Mia.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 9 | This @7.91 | 7.85-8.81 (0.96) | MED, eye level, Mia centred, Daniel at frame edge | `push` +0.16, roll +6° | Mia JUMPS up and down holding the golden ticket over her head | Mia c_happy | SQUARE | crowd cheer (crowd behind) |
| 10 | little @8.87 | 8.81-9.85 (1.04) | MED two-shot, Daniel 3/4 front, Mia beside him | `push` +0.18 | Daniel TURNS his head to Mia (1-frame turn); she HUGS the ticket to her chest and SPINS once | Daniel c_gasp on "sister", Mia c_happy on "Mia" | SQUARE | - |

### Line 3 — 9.90-12.37 s — And this is how I found out what that ticket is really for.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 11 still | And @9.91 | 9.85-10.93 (1.08) | MCU, Daniel front-on, looking past the lens at the wall | `push` +0.14 | Daniel watches; the wall's shadow slides over his face as clouds move | Daniel c_worried | WALL | bed drops a layer |
| 12 | what @10.99 | 10.93-11.63 (0.70) | INSERT, low angle, the ticket in Mia's small hand, the gate behind | `pull` -0.15 | Mia's hand SWINGS the ticket as she skips toward the gate | - | WALL | - |
| 13 | really @11.69 | 11.63-12.67 (1.04) | MED, the gold gate doors closing toward camera | `push` +0.18, roll -5° | the gate doors SWING SHUT; the gold seal fills frame | - | WALL | gate boom (doors in frame) |

### Line 4 — 12.72-16.06 s — On the rich side, nobody ever gets sick. Nobody ever dies.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 14 | On @12.73 | 12.67-14.97 (2.30) | WIDE, rich-side lawn, morning sun | `truck` +0.00 | an old rich woman JOGS fast across a green lawn while two grandparents do JUMPING JACKS behind her; camera trucks alongside | woman smile | RICH | sprinkler, birds (on lawn) |
| 15 | Nobody#1 @15.03 | 14.97-16.22 (1.25) | FULL, low angle, a very old man | `panf` +0.08 | a white-bearded man SPRINTS past camera; camera pans after him | old man grin | RICH | footsteps |

### Line 5 — 16.24-17.84 s — Every winner promises to write home.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 16 | Every @16.28 | 16.22-18.03 (1.81) | MED, eye level, at the gate | `push` +0.15, roll +4° | last year's winner HUGS her mom goodbye (IX hug), then turns and MIMES writing in the air, pinky up | winner c_happy, her mom c_tears on "promises" | SQUARE | - |

### Line 6 — 18.02-19.22 s — Not one ever has.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 17 | Not @18.09 | 18.03-19.35 (1.32) | INSERT top of a dented poor-side mailbox, empty | `pull` -0.35 | Mom OPENS the mailbox: empty; pull out to a row of empty mailboxes, flaps hanging open | Mom c_sad | HOME | mailbox squeak (the flap) |

### Line 7 — 19.40-21.59 s — They're too happy to remember us, Mom said.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 18 | They're @19.41 | 19.35-20.11 (0.76) | MED, Mom 3/4 front in the kitchen | `push` +0.14 | Mom TALKS (flap) while scrubbing a pot, a tight smile | Mom c_talk; flap on quoted words (pink) | HOME | pot scrub (Mom) |
| 19 | remember @20.17 | 20.11-21.73 (1.62) | OTS from behind Daniel to Mom | `ots` +0.09 | Mom PATS Daniel's head and turns back to the sink | Mom c_sad on "us"; Daniel c_sus | HOME | - |

### Line 8 — 21.77-23.95 s — On ticket day, every kid lined up at the gate.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 20 | On @21.79 | 21.73-23.01 (1.28) | TOP-DOWN, the line of kids snaking to the gate | `orbit` +0.16, pan +20° | kids STREAM in from the alleys and SHUFFLE into one line snaking to the gate (crowd walk -> stand) | - | SQUARE | - |
| 21 | lined @23.07 | 23.01-24.08 (1.07) | FULL, eye level, Daniel and Mia | `truck` +0.00, roll -3° | Daniel and Mia WALK hand in hand (IX hands) into the line; Mia skips | Mia c_happy, Daniel c_worried | SQUARE | - |

### Line 9 — 24.13-26.84 s — A doctor with a gold stethoscope listened to every kid's heart.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 22 | A @24.14 | 24.08-25.46 (1.38) | MED, the doctor (white coat, gold stethoscope) walking down the line | `truck` +0.00 | the doctor WALKS along the line, the gold stethoscope SWINGING and glinting on his chest; kids lean back | doctor smile | SQUARE | shoes on stone, stethoscope clink |
| 23 | listened @25.52 | 25.46-26.93 (1.47) | MED -> CU: the doctor kneeling, the stethoscope on a boy's chest (heart side) | `push` +0.15 | the doctor KNEELS (MV.kneel), presses the stethoscope to a boy's chest (IX reach), shakes his head; the boy WALKS off | boy c_worried | SQUARE | heartbeat (from the stethoscope) |

### Line 10 — 26.94-28.79 s — Just the heart, nothing else.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 24 | Just @26.99 | 26.93-28.13 (1.20) | MED, a kid with an arm in a sling coughing | `push` +0.14, roll +6° | the kid HOLDS OUT his sling arm, the doctor PUSHES it aside and listens only to the chest | kid c_sad | SQUARE | cough (the kid) |
| 25 | Nothing @28.19 | 28.13-29.02 (0.89) | MED, Daniel front-on in the line | `pull` -0.12 | Daniel LEANS out of the line to see, the line revealed around him | Daniel c_sus on "Nothing" | SQUARE | - |

### Line 11 — 28.97-31.35 s — At Mia, he listened for a really long time.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 26 | At @29.08 | 29.02-30.34 (1.32) | MED, the doctor and Mia | `push` +0.14 | the doctor KNEELS at Mia and puts the stethoscope to her chest | Mia c_worried | SQUARE | - |
| 27 | really @30.40 | 30.34-31.54 (1.20) | CU, the doctor's face, eyes closed, Mia's shoulder in the foreground | `push` +0.12, roll -5° | the doctor CLOSES his eyes and TILTS his head, listening; Mia holds her breath | doctor calm (eyes shut), Mia c_worried | SQUARE | heartbeat louder (stethoscope) |

### Line 12 — 31.53-33.23 s — This one is perfect, he said.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 28 | This @31.60 | 31.54-33.44 (1.90) | MED, low angle, the doctor rising | `push` +0.16 | the doctor STANDS UP fast, POINTS at Mia and TALKS (flap), then LIFTS her arm like a champion (IX grab) | doctor c_happy on "perfect"; flap (red) | SQUARE | - |

### Line 13 — 33.41-34.58 s — The whole town cheered.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 29 | The @33.50 | 33.44-34.73 (1.29) | WIDE, high, the whole square | `crane` -0.30 | the crowd CHEERS, arms pumping (crowd cheer); crane up off the square | - | SQUARE | crowd cheer |

### Line 14 — 34.76-37.77 s — On top of the wall, a rich girl was watching, wrapped in a blanket.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 30 | On @34.79 | 34.73-35.67 (0.94) | TILT-UP reveal, from the cheering crowd up the wall face to its top | `reveal` (tilt, push +0.25), ez snap — tilt-up, the one EASED move (snap curve), push 0.25 so it is not a big move | up the wall to a tiny figure sitting on the top edge | - | WALL | wind on the wall top |
| 31 | a @35.73 | 35.67-36.99 (1.32) | MED, low angle telephoto, the pale girl on the wall top, her rich mom standing beside | `push` +0.15, roll +4° | the pale girl in a grey blanket SLOWLY TURNS her head down toward the square (MV.turn); her mom adjusts the blanket | girl c_sad | WALL | wind (blanket flaps) |
| 32 | wrapped @37.05 | 36.99-37.92 (0.93) | MCU, the girl | `push` +0.16 | she PULLS the blanket tighter, shivering | c_sad | WALL | - |

### Line 15 — 37.95-39.29 s — Her face was white as paper.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 33 | Her @37.98 | 37.92-39.42 (1.50) | CU, the girl's face front-on, paper white, dark rings | `push` +0.20 | she COUGHS once, her shoulders jerk | c_sad, blink on "paper" | WALL | small cough (the girl) |

### Line 16 — 39.47-40.85 s — And she pointed right at Mia.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 34 | And @39.48 | 39.42-40.24 (0.82) | MED, low angle, the girl | `push` +0.18, roll -3° | she RAISES her arm and POINTS down (MV.pointShout, no shout) | girl calm, eyes on target | WALL | - |
| 35 | at @40.30 | 40.24-41.15 (0.91) | from the wall top down her arm-line into the crowd onto Mia | `dolly` +0.60 — BIG MOVE 2 | the crowd TURNS to look up (crowd look); Mia is the only one who freezes | Mia c_worried on "Mia" | WALL | crowd murmur |

### Line 17 — 41.20-43.37 s — I thought nobody over there gets sick, I said.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 36 | I @41.21 | 41.15-42.85 (1.70) | MED, Daniel front-on | `push` +0.15 | Daniel POINTS up at the wall and TALKS (flap) to Mom | Daniel c_worried_open; flap (blue) | SQUARE | - |
| 37 | I#1 @42.91 | 42.85-43.55 (0.70) | MED two-shot, Mom and Daniel | `push` +0.14, roll +6° | Mom GRABS Daniel's pointing arm and pulls it down (IX grab, tug) | Mom c_worried | SQUARE | - |

### Line 18 — 43.55-45.45 s — She's just cold, honey, Mom said.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 38 | She's @43.61 | 43.55-44.87 (1.32) | MED, Mom front-on, tight smile | `push` +0.14 | Mom TALKS (flap) while TURNING Mia away by the shoulders and walking her off (walk + IX hands) | Mom smile; flap (pink) | SQUARE | - |
| 39 | Mom @44.93 | 44.87-45.60 (0.73) | OTS from behind the pale girl on the wall top down to the square | `pull` -0.15 | below, Mom, Mia and Daniel WALK away; Daniel looks back up | Daniel c_sus (looking back) | WALL | - |

### Line 19 — 45.63-47.66 s — That night, Mia packed one little bag.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 40 | That @45.66 | 45.60-46.34 (0.74) | WIDE, poor-side house at night, wall black behind with gold glow above it, stars | `pull` -0.15, roll -5° | a window light FLICKS ON (light event) and a dog trots past | - | HOME | dog paws (dog in frame), crickets |
| 41 | Mia @46.40 | 46.34-47.79 (1.45) | MED, the kids' bedroom, Mia at her bed | `push` +0.15 | Mia STUFFS a teddy and a pencil into one little bag (gesture loop), Daniel sits on his bed watching | Mia c_happy, Daniel c_sad | HOME | zip (the bag) |

### Line 20 — 47.84-50.18 s — I'll write you every day, she said. Promise.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 42 | I'll @47.85 | 47.79-49.03 (1.24) | MCU, Mia front-on | `push` +0.18 | Mia TALKS (flap) and holds up her pinky | Mia c_happy; flap (yellow) | HOME | - |
| 43 | she @49.09 | 49.03-50.31 (1.28) | MED | `push` +0.18, roll +4° | Daniel and Mia HOOK PINKIES (IX hands); on "Promise" Mia HUGS him hard (IX hug) | Mia c_cry_smile on "Promise", Daniel c_tears | HOME | - |

### Line 21 — 50.36-53.18 s — But out my window, I saw their trash truck rumble through the gate.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 44 | But @50.37 | 50.31-51.65 (1.34) | MED from outside the bedroom window, Daniel behind the glass | `push` +0.14 | Daniel SITS UP in bed, SLIDES to the window and presses his hands on the glass | Daniel c_gasp on "saw" | HOME | engine rumble begins (truck is next shot) |
| 45 | trash @51.71 | 51.65-53.31 (1.66) | WIDE, OTS past Daniel's shoulder in the window, the gate at night | `panf` +0.08 | the trash truck RUMBLES up, the gate OPENS for it, headlights sweep, it ROLLS through and the gate swings shut | - | HOME | truck engine, gate creak + clang (both in frame) |

### Line 22 — 53.36-54.16 s — And I made a plan.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 46 | And @53.37 | 53.31-54.29 (0.98) | CU, Daniel front-on at the window, headlight sweep across his glasses | `dolly` +0.35, roll -3° — BIG MOVE 3 (his ritual moment) | Daniel CLENCHES his fist against the glass | Daniel c_brave on "plan" | HOME | bed swells |

### Line 23 — 54.34-57.03 s — In the morning, Mia climbed into the gold car.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 47 | In @54.35 | 54.29-55.65 (1.36) | TOP-DOWN, the gate square at morning | `orbit` +0.16, pan +18° | a long gold car ROLLS into the square; the crowd PARTS for it (crowd part) | - | WALL | gold car engine |
| 48 | Mia @55.71 | 55.65-57.17 (1.52) | FULL, eye level, the car door, Mom at frame edge | `push` +0.15 | Mia, in her best dress, CLIMBS into the gold car (step up); Mom WAVES and wipes her eyes in the foreground | Mia c_happy, Mom c_tears | WALL | car door (car in frame) |

### Line 24 — 57.21-58.92 s — Come with me, Daddy. She whispered.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 49 | Come @57.23 | 57.17-58.37 (1.20) | MCU, Mia leaning out of the car window | `push` +0.18 | Mia WHISPERS (flap, small) and REACHES her hand out to Daniel (gesture open) | Mia c_worried; flap (yellow) | WALL | - |
| 50 | she @58.43 | 58.37-59.24 (0.87) | FULL, Daniel | `follow` +0.12, roll +6° | Daniel STEPS toward the car (walk) | Daniel c_brave | WALL | - |

### Line 25 — 59.10-60.91 s — Ticket kids only, the guard said.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 51 | Ticket @59.30 | 59.24-60.18 (0.94) | MED, low angle, a huge guard steps into frame | `push` +0.16 | the guard STEPS between them, palm up, TALKS (flap) | guard c_angry; flap (mint) | WALL | guard boots |
| 52 | the @60.24 | 60.18-61.13 (0.95) | FULL, Daniel and the guard | `pull` -0.15 | the guard SHOVES Daniel back (IX push, mode stumble) | Daniel c_gasp | WALL | - |

### Line 26 — 61.09-63.63 s — So when the gate opened, I slid under the gold car

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 53 | So @61.19 | 61.13-62.15 (1.02) | WIDE, the gate | `push` +0.18, roll -5° | the gate doors SWING OPEN, gold light floods the square (light event), the car starts to ROLL | - | WALL | gate creak, engine |
| 54 | I @62.21 | 62.15-63.65 (1.50) | FULL, low side angle, ending at ground level under the car's gold belly | `follow` +0.12 | Daniel SPRINTS three steps and SLIDES feet-first on his back under the moving car (run -> fall land:back); camera drops with him | Daniel c_brave | WALL | gravel slide (Daniel) |

### Line 27 — 63.66-65.45 s — and grabbed on with both hands.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 55 | and @63.71 | 63.65-65.58 (1.93) | MED, under the car, Daniel's hands and face | `push` +0.16 | both hands GRAB the chassis bar (IX by hand), Daniel LIFTS his back off the ground; guard's boots WALK past behind | Daniel c_brave on "grabbed", c_worried on "both" | WALL | metal clunk (bar), guard boots |

### Line 28 — 65.63-67.77 s — It dragged me all the way to the rich side.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 56 | It @65.64 | 65.58-66.24 (0.66) | LOW, alongside under the car, ground rushing | `truck` +0.00, roll +4° | the car DRAGS Daniel along, his hood flapping, the road streaming past | Daniel c_scream (silent) | WALL | engine, rushing gravel |
| 57 | all @66.30 | 66.24-68.00 (1.76) | TOP-DOWN on the gate line: mud below, gold road above | `orbit` +0.16, pan +18° | the gold car CROSSES from mud to gold road through the gate | - | WALL | - |

### Line 29 — 67.95-69.67 s — Gold roofs, green grass,

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 58 | Gold @68.06 | 68.00-69.80 (1.80) | WIDE, rich street: gold roofs, green lawns, sprinklers | `truck` +0.00 | the gold car GLIDES past gold-roofed houses; an old man JOGS alongside; sprinklers spin | - | RICH | engine, sprinkler hiss |

### Line 30 — 69.85-71.71 s — but not one kid playing anywhere.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 59 | But @69.86 | 69.80-70.70 (0.90) | WIDE, an empty playground, one swing | `crane` -0.45 — BIG PULL 2: emptiness | one empty swing still SWAYS; crane up and back over a whole empty park | - | RICH | swing chain creak (the swing) |
| 60 | playing @70.76 | 70.70-71.85 (1.15) | MCU, Daniel peeking out from under the car | `push` +0.18, roll -3° | Daniel TURNS his head left, right (1-frame turns), looking for kids | Daniel c_sus | RICH | - |

### Line 31 — 71.89-73.83 s — The car stopped at a giant white hospital.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 61 | The @71.91 | 71.85-72.75 (0.90) | LOW, the car's tyres | `push` +0.16 | the tyres STOP in front of white steps | - | RICH | brake squeak (car) |
| 62 | giant @72.81 | 72.75-73.97 (1.22) | WIDE, low angle, the giant white hospital, the car tiny at the bottom | `scale` -0.55 — BIG PULL 3: the hospital scale | Mia STEPS out of the car and WALKS up the steps with a nurse, tiny | - | RICH | car door |

### Line 32 — 74.01-75.58 s — A nurse gave Mia a juice box.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 63 | A @74.03 | 73.97-74.93 (0.96) | MED, white lobby, Mia on a chair | `push` +0.15, roll +6° | a nurse WALKS in and HANDS Mia a juice box (IX by hand) | Mia c_happy | HOSP | nurse shoes squeak |
| 64 | juice @74.99 | 74.93-75.73 (0.80) | INSERT, the juice box in Mia's hands | `push` +0.22 | Mia POKES the straw in | - | HOSP | straw pop (juice box) |

### Line 33 — 75.76-77.17 s — Two sips later, she was asleep.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 65 | Two @75.79 | 75.73-77.30 (1.57) | MED, Mia on the lobby chair | `push` +0.16 | Mia SIPS twice swinging her legs, then SLUMPS sideways asleep (MV.slump); the juice box DROPS and rolls | Mia c_happy, eyes shut on "asleep" | HOSP | slurp, juice box hits floor |

### Line 34 — 77.35-78.80 s — I snuck in and found her room.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 66 | I @77.36 | 77.30-78.93 (1.63) | FULL, white hallway | `truck` +0.00 | Daniel SNEAKS low along the white hallway past a nurse's back and PEEKS through a door's small window, then slips in | Daniel c_worried, c_sus on "found" | HOSP | sneaker squeak, door click |

### Line 35 — 78.98-81.40 s — In the bed next to her was the pale girl from the wall.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 67 | In @78.99 | 78.93-80.11 (1.18) | WIDE, the room: two beds, white curtains | `pull` -0.15, roll -5° | Daniel CREEPS toward camera to Mia asleep in the first bed | Daniel c_worried | HOSP | monitor beep (monitor in frame) |
| 68 | pale @80.17 | 80.11-81.01 (0.90) | from Mia's bed across to the second bed | `dolly` +0.45 — BIG MOVE 4 (the clue pays off) | the pale girl in the grey blanket TURNS her head on the pillow toward camera | girl c_sad | HOSP | monitor beep |
| 69 | wall @81.07 | 81.01-81.55 (0.54) | MCU, Daniel front-on | `push` +0.20 | Daniel FLINCHES back a step (MV.recoil) | Daniel c_gasp on "wall" (x blink) | HOSP | - |

### Line 36 — 81.58-83.94 s — Tomorrow you'll feel brand new. Her mom said.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 70 | Tomorrow @81.61 | 81.55-82.97 (1.42) | MED, the girl's rich mom at the bedside | `push` +0.14, roll +4° | her mom STROKES the girl's hair (IX reach) and TALKS (flap) | mom c_happy; flap (lavender) | HOSP | - |
| 71 | her @83.03 | 82.97-84.09 (1.12) | MED, Daniel behind a white curtain | `push` +0.15 | Daniel DUCKS behind the curtain and claps a hand over his mouth (gesture) | Daniel c_worried | HOSP | curtain swish |

### Line 37 — 84.12-86.05 s — Then I saw the sign taped to the girl's bed.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 72 | Then @84.15 | 84.09-84.87 (0.78) | FULL, low, floor between the beds | `follow` +0.12 | Daniel CRAWLS (MV.crawl) under Mia's bed to the foot of the girl's bed | Daniel c_worried | HOSP | - |
| 73 | taped @84.93 | 84.87-86.18 (1.31) | MED, Daniel rising at the foot of the bed | `push` +0.18, roll -3° | Daniel RISES on his knees and LOOKS UP at a paper sign taped to the bed rail | Daniel c_sus -> c_gasp on "bed" | HOSP | - |

### Line 38 — 86.23-88.58 s — New heart, tomorrow from Mia.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 74 | New @86.24 | 86.18-87.32 (1.14) | INSERT, the sign on the bed rail | `dolly` +0.50 — BIG MOVE 5 | the sign: NEW HEART: TOMORROW **TEXT 2: "NEW HEART: TOMORROW / FROM: MIA" (the whole sign, top line legible first)** | - | HOSP | monitor beep only; bed drops out |
| 75 | From @87.38 | 87.32-87.98 (0.66) | INSERT, same sign, closer on "FROM: MIA" (the 1 punch-in) | `push` +0.20 | the paper FLUTTERS in the air vent **(same insert #2, punch-in)** | - | HOSP | vent hum (vent in frame) |
| 76 still | Mia @88.04 | 87.98-89.13 (1.15) | CU, Daniel front-on, 50% width | `push` +0.10 | Daniel's breath catches; his glasses slip (held for the 0.6 s pause) | Daniel c_terror on "Mia" | HOSP | near silence, beep |

### Line 39 — 89.18-90.77 s — The golden ticket was never for Mia.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 77 | The @89.19 | 89.13-90.90 (1.77) | TOP-DOWN, Mia asleep in the bed | `orbit` +0.16, pan +18° | Mia asleep; the golden ticket SLIPS from her fingers and FLUTTERS to the floor as the camera turns | Mia eyes shut | HOSP | paper flutter (ticket), monitor beep |

### Line 40 — 90.95-91.78 s — It was for her heart.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 78 | It @90.96 | 90.90-91.96 (1.06) | CU, Mia's chest under the blanket | `push` +0.25 | her chest RISES and FALLS; the heart line on the monitor beside her jumps | - | HOSP | heartbeat + monitor beep (monitor in frame) |

### Line 41 — 91.96-93.60 s — That's why the doctor only listened to hearts.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 79 | That's @92.02 | 91.96-92.80 (0.84) | MED, the hallway through the door window | `truck` +0.00, roll +6° | the doctor WALKS down the hallway toward the room, gold stethoscope swinging | doctor smile | HOSP | shoes on tile |
| 80 | listened @92.86 | 92.80-93.75 (0.95) | MED -> CU, the stethoscope on a chest -- same framing as line 9 "listened" (callback) | `push` +0.20 | callback, day look: the stethoscope PRESSES on Mia's chest at the gate | - | SQUARE | heartbeat |

### Line 42 — 93.78-95.56 s — And that's why nobody ever writes home.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 81 | And @93.81 | 93.75-94.83 (1.08) | INSERT, the empty mailbox -- same framing as line 6 (callback) | `pull` -0.20 | callback, night look: the mailbox flap SWINGS in the wind, empty | - | HOME | flap creak (mailbox) |
| 82 | writes @94.89 | 94.83-95.69 (0.86) | MCU, Daniel front-on in the hospital room | `push` +0.18 | Daniel's lip shakes, a tear runs | Daniel c_tears on "writes" | HOSP | monitor beep |

### Line 43 — 95.74-96.37 s — They can't.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 83 still | They @95.75 | 95.69-96.98 (1.29) | WIDE, high angle: the two beds, Daniel small between them | `hold` +0.06 — the only near-static shot (slow push +6%), 1.29 s incl. the 0.6 s pause | near-silence HOLD: Daniel stands still between the beds; only the monitor line moves | Daniel c_tears | HOSP | music OUT; only the beep |

### Line 44 — 96.97-99.10 s — I grabbed a fire extinguisher and smashed the window.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 84 | I @97.04 | 96.98-98.22 (1.24) | MED -> FULL, Daniel at the wall by the room door | `push` +0.18, roll -5° | Daniel YANKS a red fire extinguisher off its hook (IX by hand) and SWINGS it back over his shoulder | Daniel c_brave on "grabbed", c_angry_open on "extinguisher" | HOSP | clank (bracket) |
| 85 | smashed @98.28 | 98.22-99.37 (1.15) | MED, the door window from the hall side | `dolly` +0.40, **shake 0.6** — BIG MOVE 6, peril shake 1 | the extinguisher SMASHES the door window; glass bursts (FXS.chips glass) | Daniel c_scream | HOSP | glass smash (the window) |

### Line 45 — 99.28-100.53 s — Alarms started screaming.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 86 | Alarms @99.43 | 99.37-99.85 (0.48) | LOW, ceiling, red alarm light | `push` +0.18 | the red alarm light SPINS and floods red (light event) | - | HOSP | alarm siren (the light/speaker in frame) |
| 87 | screaming @99.91 | 99.85-100.68 (0.83) | WIDE, hallway in red | `pull` -0.18, roll +4° | nurses RUN toward camera down the red hallway (crowd run) | - | HOSP | alarm, running feet |

### Line 46 — 100.71-102.83 s — Mia, wake up! Run! I yelled.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 88 | Mia @100.74 | 100.68-101.16 (0.48) | MED, Daniel at Mia's bed | `push` +0.18 | Daniel SHAKES Mia by the shoulders (IX grab, tug) and YELLS (flap) | Daniel c_scream; flap (blue) | HOSP | alarm |
| 89 | wake @101.22 | 101.16-101.78 (0.62) | MCU, Mia | `push` +0.18 | Mia's eyes SNAP open; she SITS UP | Mia c_gasp on "wake" | HOSP | - |
| 90 | Run @101.84 | 101.78-103.19 (1.41) | FULL | `follow` +0.12, roll -3° | Daniel PULLS Mia off the bed by the hand and they RUN out of the door (IX hands, run) | Daniel c_brave on "Run", Mia c_terror | HOSP | feet, alarm |

### Line 47 — 103.01-104.91 s — Stop those kids! The doctor yelled.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 91 | Stop @103.25 | 103.19-104.11 (0.92) | MED, low angle, the doctor at the end of the hall | `push` +0.20 | the doctor POINTS and YELLS (flap, MV.pointShout) | doctor c_angry_open; flap (red) | HOSP | alarm |
| 92 | the @104.17 | 104.11-105.05 (0.94) | WIDE, hallway | `pull` -0.20, **shake 0.4** — peril shake 2 | two guards CHARGE toward camera (run), the camera retreating | guards c_angry | HOSP | boots |

### Line 48 — 105.09-107.34 s — Out back, the trash truck was rolling toward the gate.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 93 | Out @105.11 | 105.05-105.61 (0.56) | FULL, the back door bursting open, night | `follow` +0.12, roll +6° | Daniel and Mia BURST out the back door hand in hand and RUN (IX hands) | both c_terror | TRUCK | door bang (door in frame) |
| 94 | the @105.67 | 105.61-107.48 (1.87) | WIDE -> FULL, alongside the trash truck in the back lot, real blue night | `truck` +0.00, **shake 0.5** — peril shake 3 | the trash truck ROLLS toward the gate; Daniel and Mia SPRINT after it and draw alongside | - | TRUCK | truck engine, feet |

### Line 49 — 107.52-109.28 s — We jumped into the garbage and held our breath.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 95 | We @107.54 | 107.48-108.38 (0.90) | FULL, behind the truck | `follow` +0.12 | Daniel boosts Mia and both JUMP (MV.jump, fwd) into the garbage | both c_scream | TRUCK | garbage squelch (landing) |
| 96 | and @108.44 | 108.38-109.48 (1.10) | MCU two-shot inside the garbage | `push` +0.18, roll -5° | they PINCH their noses and PUFF their cheeks, ducking down | both c_worried | TRUCK | engine |

### Line 50 — 109.46-110.92 s — Nobody ever checks the garbage.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 97 | Nobody @109.54 | 109.48-110.44 (0.96) | MED, two guards at the gate | `push` +0.15 | a guard holds his nose and WAVES the truck through; the gate opens | guard c_sus | TRUCK | gate creak |
| 98 | garbage @110.50 | 110.44-111.09 (0.65) | TOP-DOWN, the truck bed: only garbage, a blue sleeve barely visible | `orbit` +0.16, pan +20° | the truck ROLLS through the gate beneath camera | - | TRUCK | engine |

### Line 51 — 111.10-114.19 s — The truck dumped us out on our side, covered in banana peels.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 99 | The @111.15 | 111.09-113.11 (2.02) | TOP-DOWN, the pile | `orbit` +0.16, pan -18° | the truck bed TILTS up; Daniel and Mia TUMBLE out with the garbage (MV.fall, land back) onto the pile | both c_scream | TRUCK | hydraulic whine, garbage thump |
| 100 | covered @113.17 | 113.11-114.42 (1.31) | MED, both sitting up | `push` +0.15 | they SIT UP; a banana peel SLIDES off Daniel's head (FXS.chips banana) | Mia c_gasp -> giggle, Daniel c_cry_smile | TRUCK | peel slap |

### Line 52 — 114.37-115.08 s — And alive.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 101 | And @114.48 | 114.42-115.38 (0.96) | MED, the two hugging on the pile, first sun on them | `pull` -0.25, roll +4° | they HUG (IX hug), laughing and crying | Mia c_cry_smile on "alive", Daniel c_cry_smile | TRUCK | bed swells, birds |

### Line 53 — 115.43-118.20 s — I didn't write home, Mia said. I came home.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 102 | I @115.44 | 115.38-117.24 (1.86) | MED, the poor-side front door, Mia front-on | `push` +0.16 | Mom OPENS the door; Mia in hospital socks, banana peel on her shoulder, TALKS (flap) | Mia c_cry_smile; flap (yellow); Mom c_gasp | HOME | door (Mom) |
| 103 | I#1 @117.30 | 117.24-118.40 (1.16) | MED | `pull` -0.15 | Mom DROPS to her knees and HUGS Mia (IX hug + kneel); Daniel walks into the hug | Mom c_cry_smile, Mia c_tears | HOME | - |

### Line 54 — 118.38-120.88 s — Now she writes letters to every kid in next year's line.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 104 | Now @118.46 | 118.40-120.06 (1.66) | MED, the kitchen table, warm morning light | `push` +0.14, roll -3° | Mia WRITES fast, FOLDS the letter and slaps it on a growing stack of envelopes | Mia c_brave | HOME | pencil scratch, paper rustle |
| 105 | next @120.12 | 120.06-121.01 (0.95) | WIDE, next year's ticket line at the gate | `truck` +0.00 | Mia WALKS down the line handing each kid a letter | Mia c_brave | SQUARE | crowd murmur |

### Line 55 — 121.06-122.40 s — They all say the same thing.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 106 | They @121.07 | 121.01-122.55 (1.54) | MED -> MCU, kids in the line, one kid front-on | `push` +0.16 | kids TEAR open envelopes; one kid READS and LOOKS UP at the gate | kid c_shock on "same" | SQUARE | envelopes tearing |

### Line 56 — 122.58-123.66 s — Don't take the ticket.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 107 | Don't @122.61 | 122.55-123.80 (1.25) | INSERT, the letter in kid handwriting | `dolly` +0.45 — BIG MOVE 7 | the kid's hands HOLD the letter up; it shakes **TEXT 3: the letter: "DON'T TAKE THE TICKET"** | - | SQUARE | paper |

### Line 57 — 123.84-126.37 s — Because on the rich side, nobody ever dies.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 108 | Because @123.86 | 123.80-125.18 (1.38) | WIDE, rich side lawn -- same framing as line 4 (callback) | `truck` +0.00, roll +6° | the old rich woman JOGS past again, smiling | - | RICH | sprinkler hiss |
| 109 | nobody @125.24 | 125.18-126.51 (1.33) | crane up and back over the wall: rich gold left, the line of kids right | `crane` -0.30 — normal pull (the last wide of the town) | the whole town from above; a new kid in a blanket sits on the wall top watching the line | - | WALL | wind; music thins to near silence |

### Line 58 — 126.55-127.48 s — Now I know why.

| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |
|---|---|---|---|---|---|---|---|---|
| 110 | Now @126.57 | 126.51-128.88 (2.37) | MCU, Daniel front-on, the wall behind, gold glow on his glasses | `push` +0.22 | Daniel LOOKS UP at the wall top, then straight into the lens; whip-blur out to shot 1 (loop seam) | Daniel c_brave on "know" | WALL | boom on the whip |

## Lint
| measure | this list | target (REFERENCE_V2) | ok |
|---|---|---|---|
| shots | 110 | ~112 for 129 s (130-140 per 160 s) | yes |
| median shot | 1.15 s | 1.15 s (1.05-1.25) | yes |
| mean shot | 1.17 s | 1.15-1.25 | yes |
| p10 / p90 | 0.70 / 1.76 | 0.72 / 1.75 | yes |
| shots < 0.8 s | 16% | 10-18%, in runs | yes |
| shots >= 2 s | 2.7% | <= 6% | yes |
| longest | 2.37 s (the last line) | <= 3.3 s, on the payoff | yes |
| hook median (shots starting < 12 s) | 0.96 s | <= 0.95 s | **no** |
| escape median (97-111 s) | 0.92 s | staccato, below the film median | yes |
| cuts per 10 s (min / mean / max) | 6 / 8.54 / 11 | 6-11, mean 8-9 | yes |
| words per shot (median) | 4.0 | 5 (p10 3, p90 8); our read is 4.3 words/s | yes |
| shots with visible body / object motion | 97% | >= 50% | yes |
| push-in share (`lintShots`) | 75% | 65-80% | yes |
| median push | +0.16 | +0.13 measured = push ~0.16-0.18 with zm 0.5 (camera.js note) | yes |
| pull-out share | 15% | 12-16% | yes |
| static share | 0% | <= 5% | yes |
| pan share (pans >= 6° + follow/truck/panf) | 24.5% | 20-25% | yes |
| roll share | 28% | 25-30%, sign alternating | yes |
| big moves (push >= 0.30) | 7 | 4-7 | yes |
| big pulls (<= -0.40) | 3 | 2-3 | yes |
| eased moves | 1 | <= 1 | yes |
| shake shots | 3 | <= 3, peril only (escape) | yes |
| top-down shots | 7 (6%), all rotating 18-20° | 8-12%, half rotating | **no** |
| text inserts | 3 | <= 4 | yes |
| locations | 6, max share 24.8% | 4-6, <= 25% each | yes |

`CAMV2.lintShots` fails: none.

**Per camera class** (shot count / share): `push` 56 (51%), `pull` 12 (11%), `truck` 11 (10%), `orbit` 7 (6%), `dolly` 7 (6%), `follow` 7 (6%), `crane` 3 (3%), `scale` 2 (2%), `panf` 2 (2%), `ots` 1 (1%), `reveal` 1 (1%), `hold` 1 (1%).
Grouped: push-in (push, dolly, ots, hold) 65 (59%), track (follow, truck, panf) 20 (18%), top-down orbit 7 (6%), pull-out (pull, crane, scale) 17 (15%), tilt reveal 1 (1%). (`lintShots` counts follow/truck-with-push and orbits as push-ins and the 11 trucks as lateral, push 0, which is why its push share is 75%.)

**Big moves register.** Dollies: 1 the ticket (line 1), 2 down the pale girl's arm onto Mia (16), 3 Daniel's plan (22), 4 the pale girl in the next bed (35), 5 the sign (38), 6 the smash (44), 7 the letter (56). Big pulls: the wall (0), the empty park (30), the hospital (31). Eased: the tilt-up to the wall top (14). Shake: the smash, the guards charging, the sprint beside the truck (44, 47, 48).

**Deviations, known.** (1) The hook median is 0.96 s (target 0.95): the first 12 s hold 13 shots; adding one more breaks the 11-cuts-per-10-s ceiling. (2) Top-down shots are 7 (6%) against 8-12%; the high-angle WIDEs of the square (line 13), the two-bed room (43) and the crane over the wall (57) are high but not straight down. (3) The motion share is the authored intent (a character, crowd or vehicle moves in the shot); the render must be checked with `python3 -I src/motion_qa.py <render> --words build/timing.json` (target >= 50% with residual > 2 px). (4) Lines 41-42 are two one-shot callbacks to earlier framings (the stethoscope at the gate, the empty mailbox) in their original looks; they are cuts, not dissolves. (5) The only near-static shot is "They can't." (shot 83), a +6% push held through the 0.6 s pause with the bed out.
