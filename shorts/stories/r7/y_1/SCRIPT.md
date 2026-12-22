# YOU GO, I GO (y_1)

**Rule (the only one):** In this town, once a year on Lake Night, the mayor pulls one kid's name from a bowl, and that kid rows out on the lake at midnight and never comes back. While it happens, nobody looks: not the grown-ups, not the kid (3). Nothing else is added: no unless, no except, no loophole. Line 4 ("Nobody knows what happens if you look.") is a question, not a rule, and it is what the climax answers.

**The pick (one picture):** The mayor unfolds one slip in front of the whole square: "Daniel", in purple crayon (12). Daniel stuffed the bowl with his own name to protect Mia, so the pick is his own doing, and the purple crayon tells Mia she helped.

**Twist in one sentence:** Mia, who copies everything Daniel does, has stowed away under the back seat of his boat ("You go, I go"), and when Daniel sees her sitting eyes-shut and shaking exactly like him, he understands every kid before them sat like that while the town looked away, so he breaks the rule and looks.

**Challenge / climax action (one picture):** Two kids standing up in a little rowboat at midnight, holding a lantern up at a giant eye. When it keeps coming, Mia screams "MOM!", and the whole town turns around and raises its lanterns at it. It blinks, sinks and never comes back.

**Callback:** The bowl and the purple crayon (1, 8, 12) pay off next year: one slip Mia snuck in, purple crayon, and the mayor reads "Nobody." (40-42). "She copies everything I do." (9) pays off three times: the crayon slips (8), the stowaway (23), standing up (31).

**Stats:** 42 lines, 398 words, ElevenLabs text 2,385 characters with tags (limit 2,900), about 1:50. One part. Linear: a few nights at the kitchen table, then one Lake Night, then a one-line jump to next year. Nobody hurt. Daniel says his name at line 5. Mia is on screen at 5. The pick is at 11-12, the twist at 20-23, the challenge at 27-31, the climax at 32-37. Explanation lines after the climax: none.

## Why this shape (from the stories the user liked)
- Like #1 Lake (the favourite): the same lake town, lake night, lanterns, the mayor, and a "don't look" rule. It is a new story, not a copy: here the kid looks and wins.
- Like #6 Dad's New Boat, #8 Mia's Guards and #11 Rainy Mia: family at the centre, Mia is the heart, and the twist is about what someone does for someone they love, not about how rules work.
- No loophole and no rule-lawyering (the problem with #9). Stuffing the bowl is a plain big-brother move a kid gets at once, not a trick on the rules, and it is not what wins: looking is.
- The twist is fair: "She copies everything I do." (9) is planted as a cute line and is the reason she is in the boat.
- Not The Lottery or a Hunger Games reaping: there is no stoning, no arena and no volunteering on stage. The pick is something Daniel caused himself, and the challenge is breaking "nobody looks".

## Cast
| Who | Avatar | Notes |
|---|---|---|
| Daniel (12), narrator | av2_daniel | glasses, blue hoodie; holds a lantern and an oar; rows (R6 row clip); stands up in the boat at 30; glasses fall off at 38 (bt_glasses prop dropped onto the dock) |
| Mia (7), little sister | av2_sophie | copies Daniel's poses (same clips, mirrored timing); purple crayon in hand; curled under the back seat at 22 (crouch/sit pose, fully inside the boat); WIDE and MEDIUM shots only, no hand close-ups |
| Mom | av2_mom | grabs Daniel (13); whispers the rule (17); first to turn around with her lantern (35); the hug (38) |
| Dad | av2_dad | goes white (13, face swap); turns second (36) |
| The mayor | av2_mayor | pulls the slip from the bowl (1, 11-12, 39-42); hands over lantern and oar (16) |
| Townspeople | av_crowd_* | stand, turn their backs, turn around, raise lanterns. Only those three actions; no running crowd |
| The lake thing | bt_monster_eye + bt_monster_jaws (existing) | eye scaled to boat size, rises and sinks, one squint (lid scale) and one blink; jaws open/close at the waterline. No body, no tentacles |
| Props (existing) | bt_name_bowl, bt_lantern, bt_oar, fs_rowboat, bt_dock, bt_glasses, fs_torch, fs_lantern_string, fs_bell_post, fs_stall, fs_banner_pole, cl_square_clock, bt_kitchen, bt_bedroom | |
| Props (NEW, 2 tiny) | purple crayon; folded paper slips (one readable slip with "Daniel", one with "Nobody", plus a stack) | flat boxes with a texture; no physics |

## Sets (5, all from the lake town)
1. Town square at night with the town hall, square clock, lantern strings and the name bowl on a table (1, 10-15, 39-42) (KEY SET)
2. Kitchen (bt_kitchen) and Daniel's bedroom (bt_bedroom) (5-9)
3. The dock with torches and the waiting rowboat (16-18, 35-38)
4. The rowboat on the black lake (19-34, 37) (KEY SET)
5. The far shore seen from the boat: a row of townspeople and lanterns (3, 18, 29, 35-36)

## Production notes (proven assets only)
- No new characters and no new creature: the eye and jaws are the existing bt_monster_eye and bt_monster_jaws, just scaled up and moved on a curve. Test them at boat scale before the full render (the eye's native size is about one avatar).
- Simple actions only: walk, run (Mia at 15), sit, stand up, point, row, hold a lantern, turn around, raise a lantern, hug. Mia's copying is the same clip on both avatars, a few frames apart.
- Night look = the proven lake night grade, but every key shot has a warm light source (lanterns, torches, square lamps) so faces read. The lake is black, the boat sits in a warm pool of lantern light.
- No floating and no clipping: Daniel and Mia sit on the boat seats with feet on the planks; Mia under the back seat must be fully inside the hull (no legs through the boards). The hug at 38 is arms around shoulders with bodies not overlapping.
- The town turning around (18, 35-36) is a staggered rotation of crowd avatars; lanterns raised with one arm clip.
- Readable text: "DANIEL" (12) and "NOBODY" (42) are large purple-crayon textures on the slip, held on screen long enough to read.

## Lines and shots (pauses.json index is 0-based = number - 1)
Delivery tags are ElevenLabs v3 audio tags (not spoken, not in lines.json). "-" means none.

| # | Line | Visible shot | Delivery tag |
|---|---|---|---|
| 1 | In this town, once a year on Lake Night, the mayor pulls one kid's name from a bowl. | Night aerial over the lake town, lanterns on strings across the square; push in to the mayor on the town hall steps lifting a slip out of the name bowl (bt_name_bowl on the bell post table). Caption: ONCE A YEAR. | - |
| 2 | That kid rows out on the lake at midnight. And never comes back. | Square clock at 12; wide on the black lake: an empty rowboat (fs_rowboat) with one lantern drifting away from the dock into the dark. Slow push. | [whispers] before "And never comes back." |
| 3 | The rule: nobody looks. Not the grown-ups. Not the kid. | Row of townspeople (av_crowd) on the dock with their backs to the water; cut to a kid in a boat with eyes shut. Caption: NOBODY LOOKS. | - |
| 4 | Nobody knows what happens if you look. | Slow push on the still black water; a faint ripple, nothing else. | [whispers] |
| 5 | I'm Daniel. This year, my little sister Mia turned seven. Old enough for the bowl. | Daniel (glasses, blue hoodie) in the kitchen; Mia blowing out a cake with a 7 candle. Name card DANIEL. Daniel's smile drops as he looks at the town hall poster. | - |
| 6 | But if the bowl was stuffed with MY name, it would pick me, not her. | Daniel at his bedroom desk, determined, pointing at himself. Caption: MY NAME. | - |
| 7 | Every night at the kitchen table, I wrote "Daniel" on slip after slip. | Kitchen at night (bt_kitchen), one lamp: Daniel writing on paper slips (new prop), a growing pile. Medium shot, no hand close-up. | - |
| 8 | And Mia sat next to me with her purple crayon, writing "Daniel" too. | Mia on the next chair copying his exact pose, purple crayon (new prop) in hand, tongue out. | - |
| 9 | She copies everything I do. | Quick triple: Daniel scratches his head, Mia scratches hers; he yawns, she yawns; he pushes his glasses up, she pushes up nothing. | [softly] |
| 10 | Then I dumped our whole pile into the bowl. | Town square by day: Daniel tips a huge stack of slips into the name bowl; Mia beside him, proud. | - |
| 11 | On Lake Night, the mayor pulled out one slip. | Lake Night: square full of lanterns and townspeople; the mayor's hand goes into the bowl. Clock near midnight. | - |
| 12 | It was in purple crayon. "Daniel." | The mayor unfolds the slip and turns it to the crowd: DANIEL in big purple crayon. Freeze. | [whispers] |
| 13 | Mom grabbed me. Dad went white. | Mom pulls Daniel into her side; Dad's face goes pale (face swap: scared). | [scared] |
| 14 | Mia stared at her crayon. She thought it was her fault. | Mia looks down at the purple crayon in her hand, then up at Daniel, lip shaking. | [sad] |
| 15 | She ran off crying. Mom said she'd hide at home. | Mia runs out of the square into the dark street; Mom reaches after her, then says it to Dad. | [sad] |
| 16 | At the dock, they gave me a lantern and an oar. | The dock (bt_dock) at night, torches (fs_torch) along it: the mayor hands Daniel a lantern (bt_lantern) and an oar (bt_oar). Rowboat waiting. | - |
| 17 | Mom whispered, "Sit still. Close your eyes. Don't look." | Mom kneels to Daniel's height on the dock, whispering. Medium two-shot. | [whispers] |
| 18 | Then every grown-up turned their back. | Wide from the water: the whole town on the shore turns around, one by one, lanterns facing away. Mom last. | [softly] |
| 19 | At midnight, I rowed out onto the black lake, my lantern low. | Square clock hits 12. Daniel rows (R6 row clip) away from the dock, lantern on the boat floor, small pool of light. | [softly] |
| 20 | Something rolled along the boat's bottom and hit my shoe. | Low angle inside the boat: something small rolls across the planks and bumps his shoe. Daniel freezes. | [scared] |
| 21 | A purple crayon. | Lantern light on the boat floor: the purple crayon. Hold. | [whispers] |
| 22 | I lifted my lantern. Under the back seat... was Mia. | Daniel raises the lantern: under the back seat, curled up small, Mia looking back at him. | [whispers] |
| 23 | "You go, I go," she whispered. "I copy you." | Mia crawls out and sits facing him, holding up her crayon. Medium two-shot in lantern light. | [whispers] |
| 24 | The water started bubbling. | Wide: bubbles and rings rising around the little boat on the black lake. | [scared] |
| 25 | A giant eye, big as our boat, rose up beside us. | Beside the boat, the monster eye (bt_monster_eye, scaled to boat size) rises out of the water, lit by the lantern. | [scared] |
| 26 | Under it, jaws with teeth like fence posts slid open. | Below the eye, the jaws (bt_monster_jaws, scaled) open slowly at the waterline; the boat tiny beside them. | - |
| 27 | I did what Mom said. I sat still. I closed my eyes. | Daniel sits stiff in the boat, eyes shut (face: scared), lantern in his lap. | [softly] |
| 28 | Then I peeked at Mia. She sat exactly like me. Eyes shut. Shaking. | Daniel opens one eye: Mia sits in exactly his pose, eyes shut, trembling (small shake loop). | [sad] |
| 29 | Every kid before us must have sat like this, while the town looked away. | Slow pull back: the boat beside the eye, the town on the far shore with their backs turned. Quiet. | [sad] |
| 30 | So I stood up, lifted my lantern, and looked right at it. | Daniel stands up in the boat and holds the lantern high toward the eye. Low angle, hero shot. | - |
| 31 | And Mia stood up and did it too. | Mia stands up next to him and copies him, holding her crayon up like a lantern. | - |
| 32 | The eye stopped. It squinted in our light. | Close on the eye: the lid (eye mesh scale on Y) narrows in the lantern light. | [whispers] |
| 33 | Then it slid closer anyway. The jaws opened wider. | The eye and jaws glide toward the boat; the jaws open wider. The boat rocks. | [scared] |
| 34 | Mia screamed, "MOM!" | Mia screams toward the shore, both hands cupped. Caption shakes: MOM! | [shouting] |
| 35 | On the dock, one lantern turned around. Mom's. | Far shore: in the row of turned backs, one person turns around and raises a lantern. It's Mom. | [whispers] |
| 36 | Then Dad's. Then the whole town's. Every light on it. | Dad turns, then the whole town turns, every lantern raised. The light reaches across the water onto the eye. | [excited] |
| 37 | The eye blinked, sank, and never came back. | The eye blinks, then eye and jaws sink; the water goes flat. | [sighs] |
| 38 | Mom hugged us so hard my glasses fell off. | Back on the dock: Mom hugs both kids; Daniel's glasses (bt_glasses) drop onto the planks. Dad behind them. | [laughs] |
| 39 | Next year, the mayor still brought out the bowl. | Next Lake Night, square in lantern light: the mayor carries the name bowl to the table. | - |
| 40 | Inside was one slip Mia had snuck in. Purple crayon. | Into the bowl: a single folded slip with purple crayon showing. Mia in the crowd, grinning, Daniel next to her. | [softly] |
| 41 | He unfolded it. The whole town held its breath. | The mayor unfolds it slowly. The crowd leans in. | [whispers] |
| 42 | "Nobody." | The slip turned to camera: NOBODY in purple crayon. Mia and Daniel grin. Lanterns all over the lake, nobody rowing. | - |

Pauses (pauses.json, 0-based): 0: 0.3, 3: 0.6 (end of the hook, "Nobody knows what happens if you look."), 4: 0.3, 9: 0.3 (slips in the bowl), 11: 0.6 (the pick, "Daniel."), 14: 0.4, 17: 0.4 (backs turned), 19: 0.4 (before "A purple crayon."), 20: 0.5 (before the twist, Mia under the seat), 22: 0.4 ("I copy you."), 28: 0.5 (before he stands up), 30: 0.4, 33: 0.4 ("MOM!"), 36: 0.5 (it sinks), 38: 0.3, 40: 0.7 (before the last line, "Nobody.").

## Clock (escalation)
Midnight on Lake Night: Mia turns seven (5) -> nights of writing slips (7) -> the pick, clock near midnight (11) -> the dock (16) -> the clock hits 12 (19) -> the water bubbles (24) -> the eye rises (25) -> it slides closer and the jaws open wider (33). Every beat is closer to the jaws.

## Clue -> payoff
| Clue (line) | Reads first as | Payoff (line) |
|---|---|---|
| "Nobody looks. Not the grown-ups. Not the kid." (3) | The scary rule | 30-31: the kids look; 35-36: the grown-ups look |
| "Nobody knows what happens if you look." (4) | Spooky hook | 32: it squints in their light; 37: it sinks and never comes back |
| Daniel stuffs the bowl with his own name (6-7, 10) | Brave big-brother plan | 12: it works, so it's him in the boat |
| Mia's purple crayon (8) | Cute detail | 12: the slip is in purple crayon; 21: the crayon in the boat; 40-42: "Nobody." |
| "She copies everything I do." (9) | Sister joke | 23: "You go, I go. I copy you."; 28: she sits exactly like him; 31: she stands up too |
| "Mom said she'd hide at home." (15) | Explains where Mia went | 22: she's under the back seat |
| "My lantern low." (19) | Detail | 22: he only sees her when he lifts it; 30, 35-36: lanterns are the weapon |
| "Every grown-up turned their back." (18) | The ritual | 35-36: Mom turns first, then the whole town |

## Cold-listener check
- Who/what/why: every year one kid's name is drawn and that kid rows onto the lake at midnight and never comes back, and nobody watches. Daniel stuffs the bowl with his own name to save his little sister. It picks him. Mia hides in his boat. When the giant eye comes, he sees Mia sitting still like every kid before, stands up and looks at it, and when it keeps coming, Mia screams for Mom and the whole town turns its lanterns on it. It sinks forever.
- Why does looking matter? Nobody had ever looked (3-4), and it squints in the light (32). Two lanterns weren't enough; the whole town's were (33-37).
- Why is Mia there? She copies him (9, 23).
- Why does the town turn around? Mia's scream: Mom didn't know she was out there (15, 34-35).
- Is anyone hurt? No. The other kids "never came back" is said, not shown.

## Safety
Kid-friendly spooky: the danger is a giant eye and jaws in the dark, no one is shown hurt, and it ends with a family hug and a joke slip. The message is brave and warm (look at the scary thing, together). No meanness, no adults hurt anyone, no gore.
