# #20 "I Was Too Big For The Door" (at twelve, the Old Door turns you into one of four bodies so you can fight the Stompers, rock giants that come down the mountain every full moon; Daniel comes out with nothing and gets laughed at; the twist: there was a FIFTH role, GIANT, and it was too big to fit through the door, so it got stuck inside; Kyle the bully works it out and breaks the frame; button: the town builds a door twice as big, Mia walks through, and it starts creaking.)
Lines: lines.json (38). Tags: tags.json. Pauses: pauses.json. Paste text: ELEVENLABS.txt (~1:55-2:05 with the voice sped up ~5%; 440 words without tags; ~2,680 characters with tags). Spine: draft A (both judges' winner), with grafts from B and C and every must_fix applied (see the bottom).

## Story
In a blocky mountain town, every kid walks through the Old Door on their twelfth birthday. The Old Door is a lone wooden arch in the town square, and it changes your body, because every full moon the Stompers come down the mountain. They are rock giants as big as houses, and one already flattened a house so only the welcome mat survived. The Door gives one of four bodies. Red is BRICK: you are boulder-proof, and the Brick kids ARE the town wall (they sleep standing up in it). Green is STILT: three-storey legs. Purple is STRETCH: rubber arms. Yellow is PUFF: you balloon up and float little kids to safety. Carved over the arch are four figures plus a fifth that is only two giant feet, because the rest runs off the top ("the carver ran out of room"). 12-year-old Daniel's mom buys his blue hoodie three sizes too big: "You'll grow into it." On his birthday, Kyle goes first and comes out Brick. Daniel, the shortest kid in line, somehow bonks his head on the top of the frame, and comes out exactly the same. Kyle: "He got DOOR! His power is walking through doors!" The square laughs, the Mayor hands him a mop, and someone draws a door on his forehead. On the half moon a Stomper reaches over the wall; Daniel runs to help, and a Puff kid mistakes him for a lost little kid and floats him into the fountain. Behind him the Door creaks and a nail pops ("Old wood," says the Mayor). Next day the Door is bulging, light leaking out, warm and humming, and a Stilt kid steps over Daniel without noticing. On the three-quarter moon two Stompers hit the wall, the Bricks crack, and a footstep buries Daniel in sandbags. The Door spits three nails, its light pulsing with the footsteps and with Daniel's heartbeat, and his sleeves look shorter. On the full moon, five Stompers: the wall shatters, Stilts fall like bowling pins, Stretches get knotted, Puffs get popped, and a Stomper lifts Kyle toward its glowing mouth. Everyone screams "DOOR BOY, RUN!" Daniel runs AT it. Behind him the Door blazes white and throws his shadow across the cobbles, and the shadow is a GIANT. From inside the fist, Kyle sees the carving's two giant feet and Daniel's shadow matching them: "THE FIFTH ONE DIDN'T FIT!" He snaps off a brick knuckle and throws it at the Door. The frame explodes, a column of white light hits Daniel, and he grows past the roofs and past the Stompers, until his hoodie is a crop top. He plucks Kyle out with two fingers and throws the Stomper over the mountain, and the other four run. "My role was too big for the door. Mom was right. I grew into it." Now Daniel is the wall, with Kyle riding his shoulder. The town has built a new door, twice as big. Last week Mia walked through it just to try, and it started creaking.

## Sets
1. TOWN SQUARE (main set): grey cobbles, a round stone FOUNTAIN in the middle (water spout particles), boxy pastel houses around it (2-3 storeys, flat roofs that can hold kids), lamp posts, bunting. At one side, alone on a low stone step, the OLD DOOR: a freestanding wooden arch (dark oak planks, iron straps, big round-head nails), no wall behind it, so you see it is "just a door in the open". Above the arch, a carved stone LINTEL with five relief figures (see "The carving"). The Door needs these states: (a) normal; (b) one nail popped (a missing nail + a nail prop on the cobbles); (c) BULGING: the plank group scaled 1.08 on the depth axis with a slight bow (a tween), thin emissive white strips in the plank gaps; (d) three more nails missing, emissive strips pulsing (a scalar driven by a heartbeat curve); (e) WHITE-HOT: full emissive, light rays; (f) EXPLODED: plank fragments flying out (physics debris) + a white light column (emissive cylinder, additive) that bends across the square into Daniel; (g) the button: a NEW door twice as tall, fresh light wood, same carving copied bigger.
2. TOWN WALL: a low stone wall at the edge of the square, already HALF RUBBLE (gaps, fallen blocks). Brick kids stand IN the gaps as part of the wall (their red brick texture matches the wall). Sandbag stacks behind it.
3. MOUNTAIN RIDGE BACKDROP: a jagged grey mountain behind the town, in EVERY outdoor shot. The Stompers stand on it as silhouettes, a bit lower and closer each scene. The MOON is a sphere with a phase decal swap: the full moon in the hook flashback, then strictly half (night 1) -> three-quarter (night 2) -> full (night 3 and the button morning has a pale daytime moon, full).
4. THE FLATTENED HOUSE: a boxy house squashed flat into a slab with a giant three-toed footprint pressed in, a WELCOME mat poking out of the front edge.
5. DANIEL'S HOUSE: a bedroom with a mirror (the hoodie try-on with Mom).
6. MORNING: the same square and wall at sunrise, warm light, rubble cleared, the new giant door.

## Characters (R6)
- Daniel (12, narrator): glasses ALWAYS (they scale with him in the grow), blue hoodie, jeans, sneakers. The hoodie has three swaps: BAGGY (sleeves past his hands, hem at mid-thigh; lines 9-27), NORMAL fit (mid-grow), CROP TOP (belly showing; lines 32-37). Night 2 tell: the baggy sleeve mesh scaled shorter (the sleeves end at the wrists) and his rig scaled 1.05 (line 23). Skin: default beige. A marker DOOR drawn on his forehead from line 15 to line 22 (a decal, fading).
- Kyle (12, the bully who solves it): spiky red hair, black T-shirt, a smirk. After the Door: full red BRICK texture (skin is bricks, hair stays), a cracked-knuckle anim with gravel particles. In the button: on Daniel's shoulder holding a tiny thermos, friendly.
- Mom (one line, quoted): apron, brown bun, holding the huge hoodie up against Daniel.
- The Mayor (unnamed): top hat, sash, grey mustache, round belly. Laughs, pats Daniel's head, hands him a MOP. Says "Old wood."
- Mia (7, little sister, button only and as a background cameo in the square crowd at the birthday): yellow outfit, two pigtails, big grin.
- Role extras (clear silhouettes and colours, one look + one power):
  - BRICK (red): red brick texture over the whole body.
  - STILT (green): green shirt; leg parts scaled to 3 storeys (hip at roof height), slow long steps.
  - STRETCH (purple): purple shirt; arms as long chains of segments (8-12 parts) that shoot out and retract.
  - PUFF (yellow): yellow shirt; torso scaled into a round ball (2.5x), floats with a bob tween.
- Named in the narration: Daniel, Mia, Kyle, Mom (+ "the Mayor" as a title). Max 4 names respected.

## Threat: THE STOMPERS (for the modelers)
- House-sized (about 3x a house's height in the payoff) grey rock giants built from chunky grey blocks (an R6/box rig scaled up: a boulder torso, block arms, short thick legs, a small head that is just a block with a horizontal glowing CRACK for a mouth and two crack eyes).
- ORANGE emissive crack decals all over the body (lava-glow, a slow pulse). In night silhouettes, only the cracks read.
- Slow and heavy. EVERY footstep: camera shake (0.25 s), dust puff, cobbles jumping, a low BOOM. Signature detail: their feet are three-toed blocks, the same print as the flattened house.
- Anims: walk (slow, heavy), reach-over-wall (night 1), stomp, fist-grab (closes around Kyle, Kyle's head and one arm stick out), lift-to-mouth (the mouth-crack glows brighter as he gets closer), swat (flat hand, pops Puffs), knot-tie (takes two Stretch arms and ties them), get-thrown (tumbles over the ridge, dust plume on the far side), look-at-each-other + turn-and-RUN (comedy run, arms pumping, up the mountain).
- Always visible: on the ridge in the background of every outdoor shot, closer each scene. The moon is the clock.
- Originality guard: no lava monsters with fire, no golem runes, no faces with teeth. They are simple grey blocks with orange cracks, more like walking boulders.

## The carving (key prop, it pays off)
- A carved stone lintel over the arch, same relief style for all five: a Brick figure (square, arms crossed), a Stilt figure (long legs), a Stretch figure (wavy arms), a Puff figure (round), and a FIFTH panel at the end showing only two giant FEET and ankles in the SAME style, cut off by the top edge of the stone (the legs clearly continue up off the stone). Line 8: a 1 s hold, a slow push on the feet.
- Line 37 / payoff insert: the light traces the fifth figure, the stone outline extends UP past the lintel into the sky as a glowing line drawing of a full GIANT (a 12-year-old with glasses).

## On-screen beats per line
0. HOOK. Daytime square: a kid in a line steps through the Old Door and comes out with a flash as a red BRICK kid, flexing. Hard cut to night: the mountain ridge, three Stompers stand up, their orange cracks lighting, under a FULL moon (the "last time" flashback). One footstep: camera shake.
1. The flattened house: a slab with a three-toed footprint, the WELCOME mat poking out. A slow push-in on the mat.
2. The Old Door in the square, kids lined up, four coloured flashes in a row as kids step through (red, green, purple, yellow).
3. BRICK: a boulder smashes into a red brick kid and crumbles to gravel. He brushes off his shoulder.
4. STILT: a green kid steps OVER a two-storey house in one stride.
5. STRETCH: a toddler falls off a balcony; purple arms shoot across the square and catch him.
6. PUFF: a yellow kid balloons up and floats a row of little kids (holding hands) up onto a roof.
7. Gag: the wall at night, Brick kids standing in its gaps, asleep standing up (Zzz, one snoring, a pigeon on his head).
8. PLANT 1: tilt up the Door to the carving: four figures, then the fifth panel with only giant feet running off the top. Hold 1 s. A grown-up shrugs at the camera.
9. PLANT 2: Daniel's bedroom mirror. Mom holds the huge blue hoodie on him: sleeves hang a foot past his hands, hem at his knees. Daniel's flat face. Mom beams.
10. Birthday: the line in the square, banners, a crowd (Mia in yellow waving). Kyle steps through: red flash, BRICK, knuckles crack with gravel.
11. PLANT 3: Daniel walks to the arch. He is clearly the shortest kid; the arch has plenty of room above him... BONK, his head hits the top of the frame as if it were low. His glasses fly off. A wood dust puff.
12. He steps out the other side: no flash. Beige, sleeves flapping. Puts his glasses back on. Dead silence (a cricket SFX).
13. Kyle points: "He got DOOR!" He mimes walking through a door.
14. The crowd laughs (all bouncing), the Mayor laughs hardest, pats Daniel's head, and hands him a MOP.
15. Quick insert: a kid draws a little door on Daniel's forehead with a marker. One beat: Daniel's trembling lip. CUT.
16. NIGHT 1, half moon. A Stomper's giant block arm comes over the wall; Brick kids push it back. Daniel runs toward the wall, sleeves flapping, mop in hand.
17. A Puff girl scoops him up by the hood like a lost toddler, floats away with him, pats his head, and drops him in the fountain. SPLASH. The forehead door is dripping.
18. In the background, behind the fountain: the Door CREAKS and one nail pops out, PING, landing at the Mayor's feet. The Mayor glances at it and shrugs.
19. DAY 2: Daniel mopping the cobbles near the Door. The planks are bowed outward (bulge), thin white light in the gaps. The Stompers on the ridge, visibly closer.
20. Close-up: Daniel's palm on the planks. A low hum, a faint warm glow on his hand. Then a Stilt kid's giant leg steps over him and the bucket, not noticing; the bucket rocks.
21. NIGHT 2, three-quarter moon. Two Stompers pound the wall, red Brick kids in the gaps cracking (crack decals on them). Daniel stacking sandbags behind it; a footstep BOOM shakes the stack down on top of him: only his glasses poke out.
22. Behind him, the Door: three nails fire out like bullets (ping ping ping, one sticks in a lamp post). The light in the cracks pulses to each footstep BOOM... then the heartbeat SFX joins in and the pulse matches it.
23. Daniel digs out of the sandbags and looks at his arms: the sleeves now end at his wrists. He frowns. (5% rig bump, the rewatch tell.)
24. NIGHT 3, FULL moon. Five Stompers come down the ridge at once, cracks blazing. Four hard footstep shakes.
25. Four hard cuts, under 1 s each, one per clause: the wall shatters (Bricks fly, Kyle tumbling); Stilts knocked down like bowling pins (STRIKE); a Stomper ties two Stretch kids' arms in a knot; a swat pops a Puff back to normal size (POP, she drops into a hay cart).
26. A Stomper's fist closes around Kyle (head and one arm sticking out) and lifts him toward its glowing mouth-crack, which brightens.
27. The crowd, hiding behind the fountain: "DOOR BOY, RUN!" Daniel looks at them. Beat. Then he sprints AT the Stomper, the shortest kid in the square, sleeves flapping, mop dropped.
28. MUST-FIX shadow shot: low wide shot from behind the Door. The Door blazes WHITE-HOT behind Daniel as he runs, and throws his shadow far across the cobbles; the shadow is far too big and GIANT-shaped (it climbs the house fronts).
29. Kyle's POV from inside the fist (swung out over the square, the Door in the background): the carving, the two giant stone feet, pan down: the two feet of Daniel's shadow on the cobbles, the SAME shape. A match-cut overlay of feet onto feet.
30. Kyle yells. He snaps a brick knuckle off his free hand (crack, gravel) and throws it; it arcs down across the square and smacks into the white-hot frame.
31. The frame EXPLODES (planks flying). A white light column blasts out, bends across the square and hits Daniel in the chest. He is lifted onto his toes.
32. THE GROW, 1x to 25x over about 3 s, the camera low and tilting up: hoodie baggy -> fits -> CROP TOP, glasses scaling with him, he passes the roofs, then his head clears a Stomper's head (the size beat lands BEFORE the crop-top joke, both on screen).
33. Giant Daniel plucks Kyle out of the fist with two fingers and sets him gently on the cobbles. Then he picks up that Stomper and throws it over the mountain: it tumbles out of sight; a dust plume rises on the far side.
34. The other four Stompers look up at him, look at each other, then turn and RUN up the mountain, arms pumping.
35. Wide shot under the full moon: a 12-year-old giant in glasses and a crop-top hoodie standing where the wall used to be. Insert: the carving, the light tracing the fifth figure up past the stone into a full glowing GIANT. Back on Daniel: a sheepish grin, tugging the crop top down.
36. MORNING: Daniel sits at the edge of town as the wall, legs crossed. Kyle on his shoulder, holding a tiny thermos, offering him a sip. The Stompers far away, small.
37. The square: the NEW Old Door, twice as big. Mia in yellow, pigtails bouncing, skips through it "just to try" (no flash). Behind her the new door CREAKS... and one nail pops out: PING (SFX, the nail spinning onto the cobbles). Hold 1 s on Mia's grin with no narration. Cut to black.

## Planted details -> payoffs
- The carving: four bodies and a fifth that is "just two giant feet" (8) -> Daniel's giant shadow has the same feet (28-29) -> the light traces the fifth figure into a full GIANT (35).
- Mom's hoodie, three sizes too big, "You'll grow into it." (9) -> sleeves shorter (23) -> the hoodie fits, then is a crop top (32) -> "Mom was right. I grew into it." (35).
- The shortest kid bonks his head on the top of the frame (11) -> his real size didn't fit; the role was stuck in the door.
- He "came out exactly the same" (12) -> the role never came out; it stayed inside the Door and leaked out all week.
- The Door's decline: a creak + nail ping, "Old wood." (18) -> bulging, light leaking, warm and humming (19-20) -> three nails fire out, the light pulsing with the footsteps and Daniel's heartbeat (22) -> white-hot (28) -> exploded (31).
- "His power is walking through doors" (13) -> the door literally couldn't contain him.
- The Brick kids ARE the wall (7) -> the wall cracks (21), shatters (25) -> "Now I'm the wall." (36).
- Kyle cracking his brick knuckles (10) -> he snaps off a brick knuckle to throw it at the Door (30).
- The Puff kid carrying Daniel off like a little kid (17), the Stilt kid stepping over him (20) -> Daniel, the biggest thing in town, carries Kyle with two fingers (33) and Kyle rides his shoulder (36).
- The Stompers' three-toed footprint on the flattened house (1) -> the Stomper thrown over the mountain (33).
- Line 0's "at twelve, the Old Door changes your body" -> line 37: Mia is SEVEN, walks through "just to try" and the new door creaks and pings, the same tell as Daniel's (loop + comment bait: what is Mia going to be?).

## Fixes from the judges (applied)
- Spine: draft A (both judges' winner). The densest middle (I ran to help -> fountain, the Stilt kid stepping over him, the sandbags, the nails) and the payoff scale cue ("Past the roofs. Past the Stompers.") are kept.
- ROLE COLOURS: B's grammar, "The Door gives you one of four bodies." + "Red is Brick" / "Green is Stilt" / "Purple is Stretch" / "Yellow is Puff", so the colour is clearly the Door's result, not a kid's colour from before.
- STOMPER DEFINED FAST: line 1 opens "Rock giants." (from B; "big as houses" cut in the critic pass, the flattened-house shot shows the scale).
- TOWN GAG: C's "Brick kids are our wall. They sleep standing up." (7) replaces the mailbox and helmet gags; it also sets up the wall cracking and "Now I'm the wall".
- SHADOW LOGIC fixed: a new line 28 "Behind me, the Door blazed. My shadow stretched across the square... huge." The white-hot Door is staged behind him and throws a giant-shaped shadow, so Kyle's match (29) is earned.
- SOLVE PHRASING from C/B: "From that fist, Kyle saw the carving. Two giant feet. Then my shadow... matching them." (carving first, then shadow).
- KYLE'S THROW fixed: "He snapped off a brick knuckle and threw it at the Door." The Stomper has swung him out over the square with the Door in view; the brick chunk arcs down (30).
- "So I ran. At it." delivery from B (27), with the pause before "At it".
- [laughs] before "Mom was right. I grew into it." (35), from B.
- LINE 25 PACING: four hard cuts, one per clause, each under 1 s, [shouting].
- MOON CONTINUITY: the hook ridge is the FULL moon of "last time"; from night 1 the moon goes strictly half -> three-quarter -> full.
- CARVING READ: the fifth figure is in the same style, feet + ankles running off the top edge, a 1 s hold (8).
- PAYOFF SCALE: "Past the roofs. Past the Stompers." kept with [excited]; his head clears a Stomper's head before the crop-top joke (32).
- LAST LINE: ends on "...and it started creaking", then a visible and audible nail PING and a 1 s hold on Mia's grin, no more narration.
- Line 0 is one sentence with the rule and the danger ("...changes your body... so come out strong, because every full moon, the Stompers come down the mountain.").
- Word budget: 440 words without tags (cap 440), 38 lines (cap 38). Cuts to pay for the grafts: the mailbox and Grandma gags, "across the square", "mopping", "I touched it" (shown, not said), "Shrugged" (shown).

## Suggested pinned comment
"Which of the five would YOU get? 🧱🦒🖐️🎈🦶 (and what do you think Mia is going to be... 👀)"

## Critic pass (applied)
- Line 1 shortened to "Rock giants. One stepped on a house. Only the welcome mat survived." so the concrete scare lands in about 3 s.
- Line 13: [laughs] removed. Daniel narrating his own humiliation should not laugh; Kyle's line carries the joke, the crowd laugh is on screen (14).
- Line 17: "thought I was lost" -> "thought I was a lost toddler" (the joke was unclear; it is the "small things get carried off" gag).
- Line 18: "The Mayor: \"Old wood.\"" -> "The Mayor said, \"Old wood.\"" (a colon reads badly in TTS).
- Line 20: "right" cut to pay for the words above.
- Line 37: "my sister Mia" -> "my little sister Mia", so viewers who just heard "at twelve" catch that she is too young AND the door still creaks (the comment bait).
- Totals unchanged: 38 lines, 440 words (cap). Pauses unchanged (no lines added or removed).
- Originality watch: a town wall + giants + a kid who becomes a giant can remind people of Attack on Titan. Keep the Stompers as round grey boulders with orange cracks (never human-shaped, no skin, no teeth), keep Daniel's grow clean and funny (crop-top hoodie, glasses), and never show steam, nape or blades.
