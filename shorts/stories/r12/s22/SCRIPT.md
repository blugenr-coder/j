# #22 "Stay In The Light" (the first "Second Look" short: the town hops from one pool of lamplight to the next because the dark "takes you". The twist is that the lamps are the monsters. They wake with a double flicker, drool, lean in and bite with glass jaws. The Dark is the protector: its soft arms pull people out of the light a split second before the bite. Daniel breaks the rule on purpose, throws Mia and himself into the dark, and saves the whole street. Button: "Now, in this town, we walk home in the dark.")
Lines: lines.json (38). Tags: tags.json. Pauses: pauses.json. Paste text: ELEVENLABS.txt (about 2:05-2:10 with the voice sped up ~5%; 436 words without tags; ~2,560 characters with tags). Line 0 is 13 words. Spine: draft A (both judges' winner), with grafts from B and C and every must_fix applied (see the bottom).

## Story
In this town every street is a chain of round pools of lamplight with black gaps between them, and everyone knows the rule: step out of the lamplight and the dark takes you. The first shot shows it happen to a stranger. A man with a grocery bag stands under a lamp, the lamp flickers twice, a clear drop lands on his shoulder, and he drops an orange that rolls into the black. He steps one foot after it and black arms yank him away. Only the orange rolls back. People live with the rule: kids hop the gaps holding their breath, the mailman delivers with a fishing rod, and birthday parties are one kid per lamp, passing the cake fast. Weirdly, even the moths stay away from the lamps. Tonight Dad is late, so 7-year-old Mia waits under the lamp by the school gate, hugging the post and doing exactly what the rule says. Daniel (12) is on the porch, five lamps away, and lamp three between them is dead, which leaves the Long Dark, ten steps of black. Then Mia's lamp does the same double flicker as the grocery man's. The town shouts from the windows, "Stay in the light, Daniel!" Mia whispers that she's scared of the dark. "Me too." Daniel steps out on purpose and crosses, counting out loud. Black arms curl around his hood, sleeve and glasses but never close; one whips across his feet and he stumbles; at seven Mia's lamp flickers again, so he runs. At "Ten. Lamp!" the arms stop exactly at the edge of the light. He jumps to the school gate just as Mia's flicker stops. The post creaks and bends down over her like a neck, and the glass head splits into a ring of white teeth, drooling. "Danny... the lamp is looking at me." The rule says stay in the light, but the dark never grabbed him, so he grabs her and throws them both out of it. CLACK: the jaws snap on nothing. The arms catch them, soft as a blanket, and carry them home. Daniel yells up the street, "GET OUT OF THE LIGHT!", and everyone hops into the black while every lamp leans down and bites empty air. Out of the dark walks the grocery man with his orange, and behind him everyone the dark ever "took", alive and safe; they were too scared to walk back into the light. He hands Mia the orange, and she says thank you to the dark. Then Daniel sees shot 1 again, from above: the flicker was the lamp waking up, the drop was drool, the post was leaning in, and the dark pulled the man out of the lamp's mouth. The lamps were the monsters. Even the moths knew. Now, in this town, we walk home in the dark.

## Sets
1. NIGHT STREET (main set, reuse the existing town street with dark ambience): pastel blocky houses with lit windows, sidewalks, an alley between two houses. 6-8 lamp posts, each casting a round pool of light (radius ~3 studs) with true black between pools. Ground has faint floor ticks in the gaps so the 10 steps of the Long Dark can be counted.
2. THE PATH (must match the narration exactly, left to right): Daniel's PORCH LAMP -> LAMP 1 -> LAMP 2 -> LAMP 3 (DEAD, the Long Dark, 10 ticks) -> LAMP 4 -> GATE LAMP (Mia's). "Five lamps away" = lamps 1, 2, 3, 4 and the gate lamp. Spoken crossing: "Lamp. Lamp. Dark." (hops to lamp 1, lamp 2, then into the dead stretch) ... "Ten. Lamp!" (lamp 4) ... "One more jump. The school gate."
3. SCHOOL GATE: iron gate, brick pillars, a small "SCHOOL" plaque, Mia's lamp just inside the pool by the gate.
4. Family PORCH: steps, railing (the orange sits on the rail at the end), a porch lamp.
5. Painted TOWN SIGN (reusable series prop): wooden board on two posts at the street corner; the final text "WALK HOME IN THE DARK" is painted on it for line 37.
6. Window row: houses along the street with faces pressed to the glass (lines 12, 30).

## Characters (R6)
- Daniel (12, narrator): glasses ALWAYS, blue hoodie (the hood matters: an arm curls around it), jeans, sneakers.
- Mia (7, little sister): yellow outfit, two pigtails, a small purple backpack. Under her lamp she hugs the post with both arms (lines 8, 10). Says two lines, both whispered.
- The grocery man (unnamed stranger): green cap, brown jacket, brown paper GROCERY BAG with ORANGES on top. Must be recognizable when he returns (line 31) holding the same orange.
- Dad: only mentioned ("Dad is late"); not on screen, no danger to him.
- Extras: kids hopping with puffed cheeks; the mailman (blue uniform, cap, a fishing rod with a letter dangling); a birthday party (5 kids each under their own lamp, party hats, a cake passed hand to hand across the gaps); faces at windows; a crowd of "taken" people walking out of the dark at the end (slightly dusty, smiling, simple outfits).
- Named in the narration: Daniel, Mia, Dad. Max 4 named characters respected.

## Threat design (for the modelers)
THE LAMPS (the real monster):
- 3-segment hinged post (dark green metal cylinders, joints at 1/3 and 2/3 height) topped by a CUBE GLASS HEAD (pale yellow emissive cube, thin dark frame) with a point light inside.
- Rig: (a) IDLE: straight. (b) LEAN: the whole post tilts 5-8 degrees toward the person under it (subtle; present for the entire shot 1). (c) FLICKER: the double flicker is an intensity keyframe: on-off-on-off-on in 0.6 s, with a very faint metal creak (backup tell if test viewers miss the drool). (d) DROOL: a small clear glossy sphere forms under the head and falls (0.4 s). (e) BEND: the joints fold so the head curves down over the target "like a neck" (1.2 s, creak). (f) BITE: the cube head splits horizontally into two hinged halves; the inner faces are lined with WHITE WEDGE TEETH in a ring; clear drool strings (thin stretched cylinders) between the halves; snap shut = 0.15 s with a loud glassy CLACK.
- Rules for the reveal: NEVER show the teeth before line 23. In shot 1 the camera is low at the man's height and the lamp head is cropped out of frame or blown out by glare, so the jaws opening (which happens on the same timeline) are never visible until the overhead replay.
- The moths: tiny grey moth props. A moth flies toward a lamp, U-turns sharply and flutters off into the dark (line 5 close-up, and again in the overhead replay).
THE DARK (the protector):
- Black stretched, boneless cylinders (5-7 segments, smooth bending) with a soft dark-blue emissive rim so they read against the black. They live only in the unlit gaps.
- Motion language: fast when yanking someone out of a lamp's reach, but SOFT everywhere else: slow curls, gentle wraps, no claws, no mouths, no eyes. They touch Daniel's hood, sleeve and glasses edge and visibly STOP short of grabbing (hold at least 1.5 s, line 17). They stop exactly at the edge of a light pool and pull back (line 20), as if the light is a wall. This is why the Dark cannot simply save Mia: someone has to bring her out of the light.
- Carrying: several arms form a cradle and slide Daniel and Mia down the alley to their porch (line 28). At the end, Mia waves at the dark and one arm waves back.
- Originality guard: no tentacled faces, no shadow-person; the lamp monster is a plain street lamp with a glass-tooth head.

## Sound design
- Shot 1: 0.5 s of near silence (crickets, lamp hum), then the double flicker buzz, the drip, the orange rolling, the whoosh of the yank, then dead silence while the orange rolls back. Line 0 starts over the orange.
- Lamp hum is the constant ambience in lit pools; it drops out in the dark.
- Every CLACK is the same glassy SFX (lines 27, 30 x3, replay).
- Music: the user's own track, low under the setup, out during the crossing count (only footsteps, breath and the count), back in warm at line 31.

## On-screen beats per line
SHOT 1 (0:00-0:03, no text, no VO for the first 0.5 s): night street, LOW camera at the man's chest height. The grocery man stands in a pool of light; the post (only its lower half in frame) already leans a few degrees toward him. The light double-flickers, a clear drop lands on his shoulder, he flinches, an orange rolls into the black gap. He steps one foot out; black arms whip out and yank him away. Silence. The orange rolls back into the light.
0. Over the orange rolling back into the pool. Hold on the empty light circle.
1. Smash cut: Mia (7) alone under the lamp at the school gate, hugging her backpack; the lamp flickers (single dim pulse here, not the double).
2. Drone pull-back up the street: a chain of light pools with black gaps between.
3. Kids hop pool to pool, cheeks puffed, holding their breath; a three-tick gap, one hop. Hold this shot so no gag plays before ~0:15.
4. The mailman on his lamp dangles a letter on a fishing rod across a gap into a waiting hand. Cut: a birthday party, one kid per lamp in party hats, the cake passed fast across the gaps (a candle wobbles).
5. PLANT: close-up, a moth flies at a lamp, U-turns sharply and flutters into the dark.
6. Daniel (glasses, blue hoodie) on his porch under the porch lamp. Camera pans along the path: lamp 1, lamp 2, dead lamp 3, lamp 4, the gate lamp with tiny Mia.
7. Mia under her lamp at the gate, checking the street for Dad. No Dad in sight.
8. PLANT (rewatch irony): Mia hugs the lamp post tight with both arms and smiles bravely at Daniel.
9. Lamp 3: a dead post, its head dark. The gap between lamp 2 and lamp 4 is a long black stretch with 10 floor ticks. On-screen label: "THE LONG DARK".
10. Mia's lamp does the EXACT double flicker from shot 1 (same timing, same faint creak).
11. 0.5 s insert of shot 1 (the man yanked into the dark), then back to Mia's flickering lamp.
12. Windows up and down the street fill with faces; everyone shouts.
13. Mia, small under the flickering light, whispering.
14. Daniel steps off his porch, out of the porch light, into the black. On purpose.
15. One continuous present-tense crossing begins: hop to lamp 1, hop to lamp 2, then into the Long Dark. Count numbers pop on screen (1-10).
16. Soft black arms curl out of the gap around his hood, his sleeve and the edge of his glasses.
17. SECOND FAIR CLUE: hold 1.5 s+: the arms visibly stop short; they touch but never close. Daniel keeps walking.
18. NEAR-MISS: an arm whips across his feet, he stumbles to one knee at 5.
19. He gets up at 6, counting. At 7, a cut to Mia's lamp: a third double flicker (same timing, faint creak). Daniel breaks into a run.
20. He lands in lamp 4's pool. THIRD CLUE: the arms stop exactly at the edge of the light circle and pull back, as if it is a wall.
21. One more hop: the school gate. Mia's flicker stops; her light goes steady and bright.
22. THE TURN: the 3-segment post creaks and bends down over Mia, slowly, like a neck.
23. The glass head splits into two hinged halves: a ring of white teeth, drool stringing down. First time the teeth appear.
24. Mia looks straight up, eyes huge, still hugging the post.
25. Close on Daniel's face, lit from above by the open mouth; he glances at the black gap beside them. 0.5 s flash insert of line 17 (the arms touching his hood and stopping short): he connects the clue.
26. DECISIVE ACT: Daniel grabs Mia and dives with her out of the light into the black gap.
27. The jaws snap shut on empty air where Mia's head was: CLACK. Drool splats.
28. The black arms catch them like a blanket and carry them down the alley to their porch.
29. Daniel on the porch rail, shouting up the street.
30. TOWN-WIDE SAVE: a row of people under lamps hop into the gaps at once; every lamp above them leans down and bites nothing: CLACK. CLACK. CLACK.
31. QUIET BEAT (warm, music back): out of the dark walks the grocery man, holding his orange.
32. Behind him a crowd of "taken" people walks out of the unlit streets, safe, blinking at the town.
33. He kneels and hands Mia the orange. Mia waves at the dark; one black arm waves back.
34. THE SECOND LOOK: "Then I saw it again." Shot 1 replays OVERHEAD, from above the lamp's head.
35. Same timeline from above: the double flicker (the lamp waking), the drop is drool from the glass, the post bends toward the man.
36. The jaws open over him as he reaches for the orange; the Dark yanks him clear a split second before the CLACK. A moth veers away from the lamp.
37. FINAL: Daniel and Mia hand in hand walking down a black street. The painted town sign "WALK HOME IN THE DARK" shows for 1 s inside the line. The dead lamps hang their heads. The orange sits on the porch rail (regulars' prop).

## Planted details -> payoffs
- Shot 1 double flicker (reads as "the bulb is dying") -> line 10 the same flicker on Mia's lamp -> line 35 "the flicker was the lamp waking up."
- Shot 1 clear drop (reads as rain) -> line 23 drool stringing from the teeth -> line 35 "the drop was drool."
- Shot 1 post leaning a few degrees toward the man -> line 22 the post bends "like a neck" -> line 35 "the post was leaning in."
- Line 1 "Mia's lamp is flickering out" (misdirect: the light is dying, the dark will get her) -> the turn: the flicker stops because the lamp is awake.
- Line 5 "Even the moths stay away from our lamps" (sounds like a gag) -> line 36 "Even the moths knew."
- Line 8 Mia hugging her lamp post (heroic on first watch) -> line 22 the post she hugged bends over her.
- Line 11 "Right before the dark took him" (aims blame at the dark) -> line 36 "The dark didn't take him. It saved him."
- Lines 16-17 the arms touch but never close -> line 28 the arms catch them "soft as a blanket".
- Line 20 the arms stop at the edge of the light -> why Daniel has to throw Mia out himself; line 32 the taken were "too scared to walk back into the light."
- Shot 1 orange rolling back into the light -> line 31 the man returns holding it -> line 33 he gives it to Mia -> final shot: the orange on the porch rail.
- Line 0 "step out of the lamplight, and the dark takes you" -> line 37 "Now, in this town, we walk home in the dark."

## Signature checklist
- Title is the rule as a command ("Stay In The Light", same pattern as "Stay Off The Floor"), no hashtags: pass.
- Stranger broken-rule taking at second 0, no opening text: pass.
- Line 0 has 13 words with rule and cost; Mia in danger by line 1 through obedience (Dad is only late): pass.
- One body rule (where your feet stand), visible in every frame: pass.
- First gag at ~0:15 (line 4), and it is inside the rule; the moth gag is a plant: pass.
- Middle: one continuous present-tense crossing, the count 1-10 spoken in full, a near-miss at 5: pass.
- Daniel breaks the rule on purpose (line 14 and line 26) and makes the decisive act himself: pass.
- Town-wide save (lines 29-30): pass.
- Fair clue in shot 1, revealed by the overhead replay: pass.
- Flip: "the safe thing is the trap / the feared thing protects": pass.
- Final line repeatable by a 9-year-old, shown on the painted sign inside the line: pass.
- No parent dies or betrays: pass. Named characters: Daniel, Mia, Dad: pass.
- 38 lines, 436 words: pass.

## Applied from the judges
- Spine: draft A (both judges' winner).
- Cut A's "Nobody crosses the Long Dark. Not even the mailman." (repeat/filler).
- From B: "She hugs her lamp post tight. She smiles at me. So brave." (line 8), "Every rule I know says stay in the light." (line 25, since tightened, see critic pass), "CLACK. CLACK. CLACK." town save (line 30), the one-kid-per-lamp birthday gag (replaces the pizza stick).
- From C: Mia's "Danny... I'm scared of the dark." (line 13), "Me too. So I step out. On purpose." (line 14), the plain thesis "The lamps were the monsters." merged with A's "Even the moths knew." (line 36).
- Must-fixes: the arms stop at the edge of the light (line 20, also a third clue); the taken were "too scared to walk back into the light" (line 32); shot 1 framed low with the lamp head cropped/glared so it never contradicts the replay; teeth never before line 23; the "never close" beat held 1.5 s+; the path of posts matches "five lamps away" and the spoken crossing; re-tagged (Six! Seven! is [excited], the bend is [whispers], the throw is [shouting], CLACK untagged, 7 [whispers] total); the count 1-10 is spoken in full; the moth U-turn shown in close-up and again in the replay.

## Critic pass (adversarial review)
- Line 19 was a no-escalation beat ("I keep counting"): now Mia's lamp flickers a third time mid-crossing and Daniel runs, so the threat on Mia rises while he is still in the Long Dark.
- Line 25 made the decisive act a leap ("Every rule I know... So I grab her"): now "The rule says stay in the light. But the dark never grabbed me." The choice is earned by the clue Daniel saw himself (lines 17 and 20), and the twist stays for the replay.
- Line 32 logic hole (why didn't the taken just walk home?): now they were "too scared to walk back into the light", because they saw what the lamps are.
- TITLE.md: emoji removed from every title (checklist point 1: no hashtags, no emoji, no spoiler).
- Known deviation accepted by the brief: the title is 4 words ("Stay In The Light"), the same shape as "Stay Off The Floor", while the checklist says 2-3.
