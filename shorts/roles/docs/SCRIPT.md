# SCRIPT.md: video #4, "The Rock"

**Title:** In This Town, a Rock Picks Your Job
(alternatives: "In This Town, Nothing Came Out" / "The Breaker")

**Pitch.** In this town, a Rock picks your job: at twelve you pull one of four tools out of the crack in its top, and that tool is
your job in the fight against the Grey, a crawling crust that turns whatever stands still to stone. Daniel pulls nothing, the
Rock's crack seals shut over the tools, and the town blames him when no kid gets a tool again. On the longest night the Grey
comes for his little sister. Then Daniel finds out he was a Needle (a healer) all along, much stronger than any other, and that
healing means pulling the hurt into yourself.

**One-breath retell (QA: a 10-year-old must be able to say this back):** the Rock gives you a tool to fight the Grey, and the
tools grow in its crack. Daniel's hands fix things, so when he grabbed the Rock he healed the crack shut and locked the tools in.
Fixing pulls the hurt into the fixer: the sick kid's sickness went into him, Mom's stone went into his fingertips, and at the end
all of the Grey went into him. Now he is the statue, and Mia waits for him to wake up.

Source: the winning draft 1, with grafts from drafts 2 and 3 (see `scorecard.md`), revised after the pass-3 cold read (see
`coldread.md` and §9). Narration = `../lines.json` (96 lines, 725 words); pauses = `../pauses.json` (0-based line index).
Line numbers in this file are **1-based** (line N = `lines.json[N-1]`).

---

## 1. Cast (4 named; Daniel's blue hoodie is the most saturated thing in every frame)

| who | avatar | look (one visual tag) | caption colour |
|---|---|---|---|
| **Daniel** (12, narrator) | `av2_daniel` | glasses, blue hoodie. Fingertips with a grey stone decal that grows: tips (line 46), wrist (70), elbows (79), chin (89), all of him (89b). Statue version: whole rig in the stone material, glasses kept; a blue knitted scarf from line 93 | `#7cc8ff` |
| **Mia** (7, his sister, the loved one) | `av2_sophie` re-dressed | **yellow raincoat**, two pigtails, a gap-tooth face; the smallest rig | `#ffd84a` |
| **Mom** (a Needle) | `av2_mom` | statue: the matte stone material, hair bun, right arm out, open hand, a knitted coral scarf, a needle case carved on the belt. Awake: coral cardigan | `#ff9ec4` |
| **Old Gus** (a Lantern) | `av2_dad` re-dressed | white beard, long brown coat, a lantern. A statue on his tower, sitting mid-yawn | `#b8f0a0` |
| The Keeper of the Rock (unnamed) | `av2_mayor` | tall, dark-green coat, grey beard, a ring of keys; always stands beside the Rock (seen in lines 2, 23, 31) | `#b8f0a0` |
| a sick kid (unnamed) | `av2_friend` | pale face decal, in a cot | |
| crowd (≤ 60) | `av_crowd_*` | role costumes below; **never blue** | crowd/Lantern lines `#b8f0a0` |

## 2. The 4 roles (a tool, a costume colour, a job you can see)

| tool | role | costume | what we SEE them do | against the Grey |
|---|---|---|---|---|
| hammer | **Hammers** | orange vests | slap new stones onto the top of the wall, in rhythm | keep the wall higher than the Grey can climb |
| lantern | **Lanterns** | navy coats, a lit lantern | swing lanterns on the towers all night | spot it coming |
| pickaxe | **Pickaxes** | brown aprons, yellow helmets | hack grey crust off the wall; chunks tumble outside | knock it back |
| needle | **Needles** | white aprons, a pink armband, a forearm-long needle and thread | stitch the Pickaxes' cuts | fix whoever gets hurt |

## 3. The Rock and the Grey

- **The Rock:** a waist-high grey boulder with **one big crack across its top**; the 4 tools stick out of the crack, handles up
  (readable at 160x290). **When a tool is pulled, a new one pushes up out of the crack** (line 9, shown once). After Daniel's pull
  the crack has healed shut, smooth, with only the tips of the 4 handles showing. It is the hero prop: one locked **top-down
  turntable** framing (TD-S), used in lines 7, 9, 30, 73.
- **The Grey** (the one threat; **no creature rig**): a matte grey stone crust with fine crack lines and low grey dust at its
  edge. It moves as a front: a shader threshold sweeps over the ground and objects, and everything behind it switches to the stone
  material with a 0.2 s crackle. **The one rule (line 12): it only climbs what stands still.** Moving feet shed it (the stomps);
  a person who sits or freezes is climbed (Gus, Mia, Daniel). Normal nights it crawls (slow front); on the longest night it runs
  (a wave). Sound: ice cracking on a pond, captioned as the spoken word "Crick." Line 17 says out loud what the sound is, and the
  same SFX must play on every "Crick" (16, 55) so the word and the sound are one thing.
- **Hands framing (H):** one locked insert, low side angle, a hand at frame centre. Used in lines 22, 42, 63, 69, 85, 87, 94, 96.
  Together with the Rock framing, these inserts carry the whole twist with no text on screen.

## 4. Sets (6 looks in 5 builds; no location over ~25% of the runtime)

| # | set | looks | lines |
|---|---|---|---|
| L1 | **The Rock steps**: the Rock on the town hall steps (`townhall.glb`), cobbles, crowd space | DAY bright | 1-3, 7-9, 23-32, 72-73 |
| L2 | **The statue square**: three rows of statues in knitted scarves, pigeons, one warm lamp post | MORNING gold; **NIGHT darkest** (luma 35-55, one warm lantern); DAWN/DAY for the end | 4, 18-22, 41-44, 58-80, 82, 85-89, 91-96 |
| L3 | **The wall and towers**: a stone wall, wooden towers | DUSK; NIGHT blue moonlight | 10-12, 14-17, 33, 45-46, 51-57, 81 |
| L4 | **The mountain slope** outside the wall: grey-green grass, dead trees | DUSK; NIGHT; DAWN | 5-6, 49-50, 90 |
| L5 | **Home**: the kids' bedroom (two beds, a window), the front door. Re-dressed as **the sick room** (3 cots, white curtains) | WARM (R-B ≥ +45); sick room = cool daylight | 13, 34-40, 47-48, 57b, 84 |

**Grade arc:** bright day (setup) → warm home (the pact) → dusk/blue night (the attack) → darkest night square (the set piece
and the twist) → the colour-spread money shot → pale dawn (the cost).
**Music arc (v3):** a light bed; the bass enters on Gus's "Crick." (line 16) and returns for the longest night (49); **it drops
out on the 0.6 s pause after line 66**; a swell under the money shot (78-82); near silence for the last 10 s; a boom on the
loop whip.

---

## 5. Beat map (times at 4.4 words/s plus the marked pauses; ≈ 167 s)

| # | beat | lines | time | what it does |
|---|---|---|---|---|
| 1 | **Hook**: rule + stakes | 1-4 | 0-9 s | **the premise in 1.8 s** ("In this town, a Rock picks your job."); "nothing came out" at 5 s; Mia named and in danger at 8 s; he caused it ("that's why") |
| 2 | **The Grey, the 4 roles, the one rule** | 5-17 | 9-34 s | the Grey defined **in the very next line** (5-6); the tools grow in the crack (9, the logic the twist needs); the 4 jobs in 2 lines; **the rule: it only climbs what stands still** (12) → the stomp hello (13) → Gus sits down → **first "Crick." at 31 s**, and the sound is named (17) |
| 3 | **The statues** | 18-22 | 34-42 s | statues kept in the square in scarves **"in case they woke up cold"** (the hope plant); Mom, third row, a Needle, reaching (plant) |
| 4 | **Daniel's ritual** | 23-36 | 42-66 s | the public pull; nothing; the laugh; **oddity 1** (the crack closed over the tools) explained away as "He broke it!"; no more tools → no new Hammers or Lanterns (plants the short wall); "Daniel, nothing"; "the Breaker" |
| 5 | **The loved person + the pact** | 37-44 | 66-77 s | Mia: seven, the whistle, the nightly hand-hold; **the pact** "Don't let go till I'm asleep" / "Promise"; **oddity 2** (Mom's stone fingers closed on his), explained away |
| 6 | **Life with no role** (one fast beat) | 45-48 | 77-85 s | **oddity 3** (grey fingertips = "cement"); **oddity 4** (he sat with a sick kid, next day *he* threw up; we are NOT told the kid got better); "Germ magnet", kicked out |
| 7 | **The problem** | 49-57 | 85-99 s | the longest night; the wall is short **because of him**; the roles fail (wall, towers, Pickaxes: "Crick. Crick. Crick."); "No Needle could fix stone." (the claim the twist breaks); Mia's bed is empty |
| 8 | **Suspense set piece** (slowest cutting, darkest grade) | 58-66 | 99-113 s | Mia at Mom's stone feet, turning grey; the stomp rule fails ("I can't move!"); the pact said for real; her whistle goes quiet; **0.6 s pause, music out** |
| 9 | **The turn** | 67-76 | 113-129 s | the Grey slides back down into his hand; "I knew that feeling."; "Everyone always said I broke the Rock. Nobody ever asked why its crack was gone."; "I was a Needle, like Mom. Just much stronger." |
| 10 | **Daniel's act + money shot** | 77-82 | 129-139 s | he puts both hands on the ground and pulls: "this time, everything came out"; the Grey pours into his arms; the statues crack; Gus sneezes; **Mom's** scarf slides off |
| 11 | **"That's why..."** | 83-85 | 139-147 s | 3 payoffs over callback framings, about 2.5 s each: grey fingertips ("It was never cement"), the sick kid got better (**new information**, withheld at 47), Mom's hand |
| 12 | **The cost + last line** | 86-96 | 147-167 s | Mom wakes still reaching "For me"; Daniel turns fully to stone; he stands where Mom stood; "Daniel, Needle"; "Mom says stone people can wake up. She would know."; the pact reversed; loops into line 1 |

## 6. Clue → payoff

| # | plant (line) | explained away as | payoff (line) | callback shot (same framing as the plant) |
|---|---|---|---|---|
| 1 | The tools stick out of the crack (7); **pull one and a new one grows back** (9); after his pull **the crack closed over the tools** (30) | "He broke it!" the Keeper yelled (31) | "Nobody ever asked why its crack was gone. I didn't break it. I healed it shut, like a cut." (73-74). The crack was a wound; he healed it, and a healed crack grows no tools | TD-S turntable: crack (7) → a tool regrowing (9) → sealed (30) → sealed (73) |
| 2 | Mom's stone hand, open, reaching (22); one morning **her fingers had closed around mine** (42) | "Stone doesn't move," I said (44). Mia was right: "She's holding back!" (43) | "That's why Mom's hand closed. I was fixing her, one morning at a time." (85); "Mom woke up still reaching. For me." (86); "Her warm hand closed around my grey one." (87) | Hands framing H: open (22) → closed on his (42) → colour flooding into it (85) → her warm hand on his grey one (87) |
| 3 | **My fingertips were always grey** (46) | the cement from his job mixing for the Hammers (45) | "My fingers went grey. Then my wrist. I knew that feeling." (70-71); "That's why my fingertips were grey. It was never cement." (83); grey to the chin, then stone (89) | the CU of his hands on the cement trough (46) → the same CU, grey past the wrist (70) → the same CU over the trough (83) |
| 4 | **I sat with a sick kid once. Next day, I threw up.** (47) | "Germ magnet," the Needles said (48) | "I pull the hurt into me." (76); "That's why the sick kid got better, and I didn't." (84): the kid's recovery is shown only here | sick-room bedside 2-shot (47a) → the same 2-shot, now with the grey mist flowing into Daniel (84) |

**Setups and callbacks (not oddities):**
- "When I pulled, nothing came out." (3) → "So I put both hands on the ground, and pulled. And this time, everything came out." (77-78)
- "And that's why the Grey came for my little sister Mia." (4) → paid by 51-52 ("Because of me."), which "No new Hammers. No new
  Lanterns." (33) sets up.
- "She was a Needle." (21) + "I wanted to be like Mom." (24) → "I was a Needle, like Mom. Just much stronger." (75)
- "No Needle could fix stone." (56) → a Needle fixes the whole town's stone (75-80).
- **The one rule:** "The Grey only climbed you if you stood still." (12) → the two-stomp hello (13) → Gus sits "just for a second"
  (14-16) → "Stomp it off!" "I can't move!" (61-62) → people stomp twice at his statue (92)
- "Then your name and your tool." (13) → "Daniel, nothing." (34) → "Daniel, Needle." (92)
- "Crick." (16) + "That's the sound of a person turning to stone." (17) → "Crick. Crick. Crick." (55)
- Old Gus on his tower (14-17) → "Up on his tower, Old Gus sneezed." (81), the one laugh in the climax
- "We gave them scarves, in case they woke up cold." (19) → "Danny, my feet are cold" (59) → "Mom's scarf slid off" (82) → Mom
  ties a blue scarf on Daniel's statue while "Mom says stone people can wake up. She would know." (93)
- "My mom was in the third row." (20) → "Now I stand in the third row, where Mom stood." (91)
- "Her hand was still reaching out. For me." (22) → "Mom woke up still reaching. For me." (86)
- The pact's broken night: "I ran home to hold Mia's hand." (57). He was at the wall mixing cement, so for the first time she
  went to sleep without him, and went to Mom instead.
- Mia's whistle (37) → "Her whistle went quiet." (66); the voice puts the whistle back on the "s" of "letting" in the last line
- **The pact:** "Don't let go till I'm asleep." / "Promise." (39-40) → "Don't let go." / "I won't. Promise." (64-65, the nightly
  pact now said for real) → reversed and handed to Mia: "I'm not letting go till you wake up." (96)
- **Loop:** "...till you wake up." → whip → "In this town, a Rock picks your job."

---

## 7. Numbered lines with shot ideas

Notation: `push +13%` = the default constant-speed linear dolly-in, already moving on frame 1; `pull −50%` = a dolly out;
**★** = a big linear move; `TD` = top-down; `orbit 15°` = yaw while moving; `face: x @word` = the face decal snaps in 1 frame on
that word (faces: `c_neutral c_happy c_grin c_sad c_worried c_shock c_cry c_angry c_smug c_sus c_talk terror sleep`).
`a)/b)` = 2 shots in that line (cut 1-3 frames before the clause). Every shot moves. 0 text inserts.
Dialogue words take the speaker's caption colour; tag words stay white.


### Beat 1: Hook (fastest cutting) (0-9 s)
| # | t | line | shot |
|---|---|---|---|
| 1 | 0.0 | In this town, a Rock picks your job. | **First frame:** L1 DAY, Daniel MED behind the Rock, both hands on the needle's handle, the 4 tools readable, the crowd soft behind · push +15% · face: c_worried. b) on "job": a girl yanks a hammer out with one tug, the crowd's arms go up · push +12% |
| 2 | 1.8 | At twelve, you pull a tool out of it. That's your job, forever. | The girl, now in an orange vest, is led by the Keeper toward the wall in the distance · pan 12° |
| 3 | 4.8 | When I pulled, nothing came out. | Daniel pulling with his whole weight, the needle doesn't move · push +12%, roll 3° · face: c_angry @pulled, c_shock @nothing |
| 4 | 6.1 | And that's why the Grey came for my little sister Mia. | a) L2 NIGHT: a grey crust sweeping across the cobbles toward a small yellow raincoat at a statue's feet · push +18%. b) Mia's face, front-on, grey dust rising past it · ★ push +40% · face: terror @Mia |

### Beat 2: The Grey, the 4 roles, the one rule (9-34 s)
| # | t | line | shot |
|---|---|---|---|
| 5 | 8.6 | The Grey crawled down the mountain every night. | ★ L4 DUSK: the Grey's front crawls down the slope toward camera, grass greying in a wipe · **pull −50%** in 1.2 s |
| 6 | 10.5 | Whatever it touched turned to stone. Grass. Birds. People. | a) a fence post goes grey bottom to top · tilt up. b) 3 × 0.5 s on "Grass. Birds. People.": grass blades grey; a bird on a fence greys mid-hop; a villager outside the wall greys from the boots up (cut at the waist, no face) · each push +25% |
| 7 | 12.5 | Four tools stuck out of a big crack in the Rock. | **TD-S** turntable on the Rock: the big crack across its top, 4 handles up · push +10%, orbit 15° |
| 8 | 15.0 | A hammer, a lantern, a pickaxe, a needle. | 4 inserts × 0.45 s, one per tool word, each push +20% |
| 9 | 16.8 | When a kid pulled one, a new one grew back. | **TD-S** (same framing): a kid's hand pulls the hammer; a fresh hammer handle pushes up out of the crack in its place · push +20% |
| 10 | 19.1 | Hammers built the wall. Lanterns kept watch. | a) L3 DUSK: orange vests slapping stones onto the wall top in rhythm · pan 15°. b) L3 NIGHT: a Lantern swings his light into the dark from a tower · tilt up 10° |
| 11 | 20.7 | Pickaxes knocked the Grey back. Needles fixed the hurt. | a) brown aprons hack grey crust off the wall top, chunks tumble outside · push +12%. b) a Needle (white apron, pink armband) stitching a Pickaxe's arm; he winces · push +15% · face: c_shock |
| 12 | 22.7 | The Grey only climbed you if you stood still. | L3 foot of the wall: a Hammer marches on the spot while the crust creeps to his boot and slides off; the shovel stuck in the ground beside him greys to the top · push +15% |
| 13 | 24.8 | So even hello was two stomps, then your name and your tool. | L5 front door: a neighbour stomps twice (grey dust puffs off his boots), taps the hammer on his belt, mouth moving; Daniel stomps back · push +12% · face: c_happy |
| 14 | 27.5 | Old Gus, a Lantern, sat down on his tower once. | L3 NIGHT: Old Gus yawns, sits on a stool on his tower, puts his feet up · push +12% · face: sleep |
| 15 | 29.8 | "Just for a second," he said. | Gus MCU, eyes closing, lantern on his knee · push +15% · face: c_talk |
| 16 | 31.1 | Crick. | Insert: the grey crust creeps over the tower edge onto his boot and up · push +30%, 0.5 s · **SFX: a clear stone-crackle (ice on a pond) + low thump, the same sound every time "Crick" is said** · bass enters |
| 17 | 31.7 | That's the sound of a person turning to stone. | MORNING: Gus a grey statue on his tower, mid-yawn, lantern dark; townspeople look up from below · pull −25% |

### Beat 3: The statues (34-42 s)
| # | t | line | shot |
|---|---|---|---|
| 18 | 33.7 | Our other stone people stood in the square. | L2 MORNING: wide over three rows of statues, pigeons walking between them · TD tilt, pull −30% |
| 19 | 35.5 | We gave them scarves, in case they woke up cold. | A woman wraps a bright knitted scarf round a statue's neck and tucks it in, like dressing a child · push +15% |
| 20 | 37.8 | My mom was in the third row. | Track along the third row of statue faces until it stops on Mom (coral scarf) · truck 20% of the width |
| 21 | 39.4 | She was a Needle. | Mom's statue MED, the needle case carved on her belt · push +15% |
| 22 | 40.3 | Her hand was still reaching out. For me. | **Hands framing H #1:** her stone hand, open, reaching toward the lens · push +20% |

### Beat 4: Daniel's ritual (42-66 s)
| # | t | line | shot |
|---|---|---|---|
| 23 | 42.1 | On my birthday, the whole town watched. | L1 DAY: the crowd (≤ 60) ringed round the Rock on the town hall steps, Daniel stepping up, Mia on tiptoe in front · TD orbit 20°, push +10% |
| 24 | 43.7 | I grabbed the needle. I wanted to be like Mom. | Daniel MED wraps both hands round the needle's handle · push +15% · face: c_happy @Mom |
| 25 | 46.0 | I pulled. It didn't budge. | a) he yanks; his body jerks back; the needle stays · push +12%. b) CU: the needle, unmoved · push +25%, 0.5 s · face: c_shock @budge |
| 26 | 47.1 | The hammer. The lantern. The pickaxe. Nothing. | 3 × 0.45 s: he tugs each tool, faster each time · each push +20%, roll alternating ±4° |
| 27 | 48.7 | "Pull harder, Danny!" Mia yelled. | Mia in the front row, fists up · push +15% · face: c_grin @harder |
| 28 | 49.8 | I put my feet on the Rock and pulled till my glasses flew off. | ★ Comic wide: Daniel braced with both feet on the Rock, pulling the needle like a rope; his glasses fly off · **push +40%** in 1.1 s · face: c_angry |
| 29 | 53.0 | Somebody laughed. Then everybody did. | a) one man snorts behind his hand · push +15% · face: c_grin. b) the laugh ripples round the ring · pull −20%, leaving Daniel small at the Rock |
| 30 | 54.2 | When I let go, the crack had closed over the tools. | **TD-S** (the framing of 7): the crack has sealed, smooth stone over the tools, only the tips of the handles showing · push +15%, orbit 15° · Daniel's cut-in face: c_sus |
| 31 | 56.7 | "He broke it!" the Rock's Keeper yelled. | The Keeper (tall, green coat, keys of the Rock on his belt) MCU, a finger on the smooth seam, then pointing at Daniel · push +15% · face: c_angry @broke |
| 32 | 58.3 | After me, no kid ever got a tool again. | a) another kid, another birthday, pulling: nothing · push +12%. b) a third kid; the parents' faces fall · pan 10° · face: c_sad |
| 33 | 60.3 | No new Hammers. No new Lanterns. | L3: the Hammers' line on the wall with gaps in it; a tower with an empty stool · pan 15° |
| 34 | 61.7 | So when I said hello, it was "Daniel, nothing." | L5 door: Daniel stomps twice and says it; the neighbour looks away · push +15% · face: c_sad @nothing |
| 35 | 63.7 | Everybody called me the Breaker. | Daniel walks a street with a sack; kids point and shout · track with him, pan 15° · face: c_sad |
| 36 | 64.8 | Everybody except Mia. | Mia runs into frame and takes his hand; they walk on · truck along them · face: Daniel small smile c_happy |

### Beat 5: The loved person + the pact (66-77 s)
| # | t | line | shot |
|---|---|---|---|
| 37 | 65.5 | She's seven. Her missing tooth makes her whistle. | Mia MCU, a big gap-tooth grin · push +18% · face: c_grin @whistle |
| 38 | 67.3 | Every night, she fell asleep holding my hand. | L5 WARM: Mia in bed, Daniel on the floor beside it, her hand in his · push +12% |
| 39 | 69.2 | "Don't let go till I'm asleep," she'd say. | Mia MCU on the pillow, eyes half closed · push +15% · face: sleep → c_talk |
| 40 | 71.0 | "Promise," I'd say. | Daniel MCU front-on, warm lamp light · push +15% · face: c_happy @Promise |
| 41 | 71.7 | Every morning, I held Mom's stone hand. | L2 MORNING: the two of them walk up the third row; Daniel takes Mom's hand, Mia hugs Mom's legs · pull −15% |
| 42 | 73.3 | One morning, her fingers had closed around mine. | **Hands framing H #2:** the stone fingers now CLOSED around Daniel's · push +25% |
| 43 | 75.1 | "She's holding back!" Mia whispered. | Mia MED beaming up at the statue · push +15% · face: c_happy @holding |
| 44 | 76.2 | "Stone doesn't move," I said. | Daniel MED gently pulls his hand free, not looking up · push +12% · face: c_neutral |

### Beat 6: Life with no role (77-85 s)
| # | t | line | shot |
|---|---|---|---|
| 45 | 77.3 | With no tool, I mixed cement for the Hammers. | L3 foot of the wall: Daniel stirring a trough of grey cement with a paddle while the Hammers work above · tilt up 12% |
| 46 | 79.4 | My fingertips were always grey. | CU on his fingertips over the trough, grey to the first knuckle (plant framing for 70 and 83) · push +20% |
| 47 | 80.5 | I sat with a sick kid once. Next day, I threw up. | a) L5 sick room, cool day: bedside 2-shot, a pale kid in a cot, Daniel holding his hand (plant framing for 84) · push +12%. b) next morning, home: Daniel goes green and grabs a bucket (the kid is NOT shown) · pan 10% · face: c_worried @threw up |
| 48 | 83.3 | "Germ magnet," the Needles said, and kicked me out. | a) two Needles, arms folded, front-on · push +15% · face: c_smug @magnet. b) one steers Daniel out of the sick room by the hood · push +12% |

### Beat 7: The problem (85-99 s)
| # | t | line | shot |
|---|---|---|---|
| 49 | 85.3 | A year later came the longest night. | L4 NIGHT: a huge pale moon over the mountain · push +10% · bass returns |
| 50 | 86.9 | The Grey didn't crawl. It ran. | ★ The Grey pours down the slope like a wave, swallowing dead trees · **fast truck** following the front, ~60% of the width in 1 s |
| 51 | 88.3 | Our wall was too short. Our towers were half empty. | a) the wall, clearly lower than the oncoming wave · pull −20%. b) a tower with one Lantern where there should be three · push +12% |
| 52 | 90.5 | Because of me. | Daniel at the foot of the wall, cement paddle in hand, MCU, looking up at the low wall · push +18% · face: c_sad @me |
| 53 | 91.5 | "It's over the wall!" a Lantern screamed. | A Lantern on the wall swinging his light, screaming · push +20%, shake (peril 1 of 2) · face: terror @wall |
| 54 | 93.1 | It ran up the Pickaxes' handles. | A Pickaxe swings; the grey runs up the handle to his hands · push +25% · face: c_shock |
| 55 | 94.5 | Crick. Crick. Crick. | 3 × 0.3 s: three Pickaxes each greying mid-swing, the Crick SFX + a low thump under each word · each push +30%, shake (peril 2 of 2) |
| 56 | 95.4 | No Needle could fix stone. | A Needle kneeling by a grey Pickaxe, needle in hand, nothing to stitch · pull −30% · face: c_cry @stone |
| 57 | 96.6 | I ran home to hold Mia's hand. Her bed was empty. | a) Daniel drops the paddle and runs (track with him) · pan 15%. b) L5: he bursts in; Mia's bed empty, blanket thrown back, window open, curtain moving · push +20% · face: c_shock @empty |

### Beat 8: Suspense set piece (darkest grade, shots 1.4-1.6 s) (99-113 s)
| # | t | line | shot |
|---|---|---|---|
| 58 | 99.1 | She was in the square, hugging Mom's stone legs. | L2 DARKEST NIGHT, one warm lantern: Daniel sprints in (follow truck), stops; Mia clinging to Mom's statue's legs · slow push +10% |
| 59 | 101.1 | "Danny, my feet are cold," she said. | Mia MCU front-on, shivering · push +12% · face: c_worried |
| 60 | 102.7 | Her boots were grey. Then her knees. | Her yellow boots grey, the line crawling over her knees · tilt up |
| 61 | 104.3 | "Stomp!" I yelled. "Stomp it off!" | Daniel MED stamping both feet to show her · push +15% · face: c_angry @Stomp |
| 62 | 105.7 | "I can't move!" she cried. | Mia straining to lift a grey leg; it won't move · push +12% · face: c_cry @move |
| 63 | 106.8 | So I grabbed her hand. | **Hands framing H #3:** Daniel's hand grabs Mia's · push +20% |
| 64 | 107.9 | "Don't let go," she whispered. | Mia CU · push +12% · face: c_cry |
| 65 | 109.1 | "I won't. Promise," I said. | Daniel CU front-on · push +12% · face: c_cry |
| 66 | 110.2 | It climbed to her chest. Her whistle went quiet. | ★ Grey up to Mia's chest; her mouth still · **push +40%** into her face in 1.5 s · the whistle SFX stops · **0.6 s pause: the music drops out** |

### Beat 9: The turn (113-129 s)
| # | t | line | shot |
|---|---|---|---|
| 67 | 112.9 | And then it stopped. | The grey line on Mia's chest, still · push +5% (the slowest move in the film) |
| 68 | 113.8 | It slid back down. Off her chest. Off her knees. | a) the line slides DOWN her body · tilt down 15%. b) colour returns to her yellow raincoat · push +20% |
| 69 | 116.0 | Into my hand. | **Hands framing H #4:** a grey vein crawling from her fingers into his · push +20% |
| 70 | 116.7 | My fingers went grey. Then my wrist. | CU of his hands (the framing of 46): grey past the wrist · push +20% · cut-in face: c_shock @wrist |
| 71 | 118.3 | I knew that feeling. | Daniel MCU front-on, staring at his grey hand; c_shock → c_sus (recognition: the sick-kid feeling) · push +15% · face: c_sus @knew |
| 72 | 119.2 | Everyone always said I broke the Rock. | Callback: the Keeper, "He broke it!" (the framing of 31) · push +12% |
| 73 | 120.8 | Nobody ever asked why its crack was gone. | Callback: **TD-S** on the sealed Rock (the framing of 30) · push +15%, orbit 15° |
| 74 | 122.6 | I didn't break it. I healed it shut, like a cut. | Daniel MCU front-on, looking at his grey hand · push +15% · face: c_shock → c_neutral @fixed |
| 75 | 124.2 | I was a Needle, like Mom. Just much stronger. | Mom's statue above him, the needle case on her belt, Daniel small at the bottom of the frame · low angle, push +12% |
| 76 | 126.3 | I don't need a needle. I pull the hurt into me. | Daniel front-on MED, flexing his grey hand · push +15% · face: c_angry (determined) @into me |

### Beat 10: Daniel's act + money shot (129-139 s)
| # | t | line | shot |
|---|---|---|---|
| 77 | 128.8 | So I put both hands on the ground, and pulled. | ★ Daniel kneels and slaps both palms flat on the cobbles, Mia behind him · **push +45%** in 1 s · face: c_angry @pulled |
| 78 | 131.0 | And this time, everything came out. | ★ **MONEY SHOT (the one eased move):** TD crane-up from his hands: a ring of COLOUR spreads across the dark square (cobbles, scarves, statues) while grey veins run INTO his arms · **pull −70%** over 2.5 s, orbit 20° · music swell |
| 79 | 132.4 | The Grey poured off the whole town, into my arms. | a) 2 × 0.6 s: grey peeling off the wall top and off Gus's tower, streaming along the ground toward the square like smoke · each push +20%. b) Daniel MED front-on, grey to the elbows and climbing · push +15% · face: c_cry (pain) @arms |
| 80 | 134.7 | All over the square, statues cracked. | Wide: the rows of statues cracking, stone shell flaking off · pull −20% |
| 81 | 136.0 | Up on his tower, Old Gus sneezed. | L3: Gus on his tower: the shell drops, he sneezes, the lantern flicks back on · push +20% · face: c_shock @sneezed |
| 82 | 137.6 | In the third row, Mom's scarf slid off. | ★ The third row: Mom's coral scarf slides off her shoulders as her shell cracks; her fingers twitch · **push +40%** onto the scarf |

### Beat 11: "That's why..." (139-147 s)
| # | t | line | shot |
|---|---|---|---|
| 83 | 139.5 | That's why my fingertips were grey. It was never cement. | Callback of 46, the same CU: his fingertips grey over the cement trough, then the paddle dropping into the empty trough · push +20% |
| 84 | 141.7 | That's why the sick kid got better, and I didn't. | Callback of 47a, the same 2-shot, now with what we never saw: grey mist flowing from the kid's hand into Daniel's; the kid sits up, pink-cheeked · push +12% |
| 85 | 144.0 | That's why Mom's hand closed. I was fixing her, one morning at a time. | a) callback of 42: Daniel's hand in hers, a little colour seeping into her fingertips · push +20%. b) **Hands framing H #5:** colour flooding into her fingers now · push +20% |

### Beat 12: The cost + last line (near silence from about 156 s) (147-167 s)
| # | t | line | shot |
|---|---|---|---|
| 86 | 147.2 | Mom woke up still reaching. For me. | Mom (coral cardigan) stumbles out of her shell, Mia hugging her legs, her arm still out toward camera (toward Daniel) · push +15% · face: c_shock @me |
| 87 | 148.8 | Her warm hand closed around my grey one. | **Hands framing H #6** (the framing of 42, reversed): her warm, coloured hand closes around his grey one · push +20% |
| 88 | 150.6 | "Danny?" Mom said. | Mom MCU, Mia in her arm, looking toward camera (at Daniel) · push +15% · face: c_worried @Danny |
| 89 | 151.3 | But I was grey to my chin. Then I was stone. | a) reverse: Daniel MED, grey to his chin, one eye still blinking behind his glasses · push +12% · face: c_neutral. b) on "stone": the grey closes over his face; the blink stops · push +8% |
| 90 | 153.8 | The Grey never came back. It's all in me. | L4 DAWN: the mountain slope green again, birds landing on grass · pull −30% · **0.5 s pause** |
| 91 | 156.3 | Now I stand in the third row, where Mom stood. | ★ L2 DAY: the third row; Daniel is a statue in Mom's old spot, glasses on · **crane pull −60%** up and back; the square full of moving townspeople, all moving except him |
| 92 | 158.6 | People stomp twice and say, "Daniel, Needle." | A passer-by in an orange vest stomps twice at his statue and taps her chest · truck past · face: c_happy |
| 93 | 160.2 | Mom says stone people can wake up. She would know. | Mom (coral cardigan) wraps a blue knitted scarf round his statue's neck and tucks it in (the framing of 19) · push +15% · face: Mom c_happy (a sad-sure smile) |
| 94 | 162.5 | Every night, Mia falls asleep holding my stone hand. | NIGHT, warm lantern: Mia curled asleep at his statue's feet, her hand in his stone hand (Hands framing H #7) · push +10% |
| 95 | 164.5 | She whispers, | Mia CU, eyes closing · push +12% · **0.6 s pause** |
| 96 | 165.6 | "I'm not letting go till you wake up." | **Hands framing H #8:** his stone fingers curled around hers; music near silence · push +20%, ≤ 3 s · **motion-blur whip into shot 1** (boom on the whip) |

**Totals:** 96 lines → about **128 shots** (the a/b and multi-shot rows). Big moves ★: 4b, 5, 28, 50, 66, 77, 78 (eased), 82,
91. That is 9; the spec wants 4-7, so drop 4b's push to +20% and 82's to +25% if the lint flags it. Peril shake: 53 and 55
only. Top-down: 7, 9, 18, 23, 30, 73, 78. Hero in frame: Daniel in about 65% of the shots after line 23.

## 8. Engine cost (REFERENCE_V2 §10)

- **No creature** (saves 2-3 days). The Grey = a threshold-wipe material plus edge dust particles: **cheap-medium**, about 1 day.
- **Statues** = the existing R6 rigs with a stone material and a shell-crack effect (rigid flakes falling): **cheap-medium**.
- **The colour-spread money shot** = the same threshold run in reverse from Daniel's hands: reuses the Grey shader.
- **The regrowing tool (line 9)** = one hammer prop translated up out of the crack: cheap.
- **Two-person interactions:** holding hands (×8 inserts in one locked framing), hugging legs, wrapping a scarf (19, 93), being
  led by the hand: **costly**, about 1 day. Shoot the hands as inserts (two hand meshes) wherever possible.
- **Sets:** the Rock steps (from `townhall.glb`), the statue square, the wall and towers, the slope (from `nt_*` trees and
  grass), the bedroom/sick room (from `bed.glb`, `in_*`): 5 builds, **3-4 days**.
- **Props:** the Rock (a boulder with a crack and 4 tool props, plus a sealed variant), cement trough and paddle, lanterns,
  knitted scarves (coral, blue).
- Estimate ≈ **9-11 days**.

---

## 9. Pass 3: cold-read fixes (5 simulated viewers; full table in `coldread.md`)

All 5 readers finished it (overall 8/10 each, hook 7-8, ending 8-9). Everything below was raised by 2 or more readers, or is a
clear logic hole. Line numbers here are the NEW 1-based lines.

1. **Hook in 2 s.** Line 1 is now "In this town, a Rock picks your job." (8 words, 1.8 s; it is also the title). The pull rule
   moves to line 2.
2. **"The Grey" unexplained** (4 readers): it is defined in the very next line (5-6, moved up from old 8-9), before the tools.
3. **"Crick." unclear** (5 readers): line 17 says what it is: "That's the sound of a person turning to stone." The SFX is locked
   to the word (§3).
4. **Why did Gus turn to stone by sitting?** (2 readers, and the stomp rule "came out of nowhere", 3): one rule now explains Gus,
   the stomps, Mia's "I can't move!" and Daniel's ending: "The Grey only climbed you if you stood still." (12).
5. **The rules dump (old 10-11, 16-19; boring for all 5):** 4 role lines became 2 (10-11); the stomp hello and "name and tool" are
   one line (13) that follows from the rule; "Nobody could carry him down" (confused 2) is cut.
6. **Scarves on statues** (4-5 readers): "We gave them scarves, in case they woke up cold." (19), a hope plant that pays at 59, 82
   and 93.
7. **Why the crack mattered / why no more tools / why healing it stops the tools** (all 5): line 9 "When a kid pulled one, a new one
   grew back." and line 30 "the crack had closed over the tools", so a healed crack grows nothing. "No new Hammers. No new
   Lanterns." (33) makes "Because of me" (52) obvious.
8. **"Mortar"** (3 readers + the brief's kid test): now **cement** (45, 83).
9. **Twist guessed at old 49 by 4 of 5** and the "That's why" triple re-explaining it (4 readers): line 47 now only says he threw
   up after sitting with a sick kid; that the kid got better is held back until 84, so the triple delivers new information. The
   triple is shorter (83 lost "always").
10. **The mocking montage (old 45-50, boring for all 5):** 6 lines → 4; the Lanterns' "Breakers break things" is cut; the Needles'
    two beats are one line (48).
11. **The roles failing (old 55-59, boring for 3-4):** "The Hammers built fast..." is cut (the short wall already says it);
    "Stone doesn't bleed" (confused 2) is now "No Needle could fix stone." (56), which also sets up the twist.
12. **"Somebody dropped her scarf"** (2 readers): now "Mom's scarf slid off." (82).
13. **The streets/wall/towers list (old 82-83, boring 2):** one line (79).
14. **Is he dead? / "Third row" too slow** (4 readers): "Then I was stone." (89); "Now I stand in the third row, where Mom stood."
    (91); and "Mom says stone people can wake up. She would know." (93) answers it with hope (the Part 2 hook) without promising.
15. **Gus's location** (1 reader, a logic snag): "Up on his tower, Old Gus sneezed." (81); "Our other stone people" (18).
16. **"The Keeper"** (1 reader, cheap fix): "the Rock's Keeper" (31).

Kept on purpose: the length (the creative director's 680-730 word band; all 5 readers flagged ~2:45 as long, so the cuts went
into the boring stretches and the freed words into clarity); "I knew that feeling" (1 reader); Mom's hand closing (1 reader
called it a spoiler, 1 said it was the first clue that worked); the "Daniel, Needle" greeting at the statue (1 reader, then
liked it); "Germ magnet" (1 non-native reader; the next words explain it); "if he wakes, does the Grey come back?" (1 reader;
left open on purpose as comment bait). Final: **96 lines, 725 words, ≈ 167 s** at 4.4 words/s plus 2.6 s of marked pauses
(≈ 162 s at the ElevenLabs speed 1.03).

## 10. Pass 2 history (adversarial review; line numbers are the OLD pass-2 lines)

1. "Stone" was a homophone trap: the ritual object is **the Rock**; "stone" only ever means what the Grey does.
2. Tense: story-state lines are past tense because the narrator speaks from after the climax.
3. Old Gus no longer contradicts the statue custom.
4. The "That's why" triple pays three different oddities, not the turn again.
5. Mom's ending pays her own plant ("still reaching. For me.").
6. "A year later came the longest night." makes the short wall and empty towers credible.
7. Daniel was at the wall that night, so the pact was broken and Mia went to Mom.
8. Untagged dialogue fixed ("I won't. Promise," I said. / "Danny?" Mom said.).
9. "I pulled. It didn't budge." instead of v2's "I pulled it. Nothing."
10. Shot mismatches fixed (a villager, not a scarecrow; "on the ground", not "on the square").
