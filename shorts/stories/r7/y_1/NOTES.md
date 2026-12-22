# NOTES - story #12, YOU GO, I GO (y_1)

The brief was: "Make story 12 a really good story, something about once a year something happens and the main character is picked and challenges it." The production rule came with it: "The models were bad of the last one, there were ALOT of mistakes in both, the only thing i liked was the camera movements", so this story is staged with the already-built models and R6 animations of video #1 (the lake) in /home/user/j/shorts/lake/assets, keeping that video's camera work.

## Premise
- **Rule (one sentence):** Once a year on Lake Night, the mayor pulls one kid's name from a bowl, and that kid rows out on the lake at midnight and never comes back. Nobody looks, not the grown-ups and not the kid. "Nobody knows what happens if you look."
- **Setup:** Daniel's little sister Mia just turned seven, old enough for the bowl. Daniel writes "Daniel" on slip after slip every night so the bowl picks him, not her. Mia sits next to him with her purple crayon writing "Daniel" too, because she copies everything he does. He dumps the whole pile in.
- **The pick:** On Lake Night the mayor pulls one slip: "Daniel", in purple crayon. Mom grabs him, Dad goes white, and Mia thinks it's her fault and runs off. Mom thinks she's hiding at home.
- **Twist:** Out on the black lake a purple crayon rolls against his shoe. Mia is under the back seat: "You go, I go. I copy you."
- **Challenge:** The giant eye and jaws rise. Daniel does what Mom said and shuts his eyes, then peeks at Mia sitting exactly like him, eyes shut and shaking, the way every kid before them must have sat while the town looked away. So he stands up, lifts his lantern and looks right at it, and Mia copies him.
- **Climax:** The eye squints in their light, then keeps coming. Mia screams "MOM!" One lantern on the dock turns around (Mom's), then Dad's, then the whole town's. The eye blinks, sinks and never comes back. Mom hugs them so hard Daniel's glasses fall off.
- **Callback:** Next year the bowl holds one slip Mia snuck in, in purple crayon. The mayor unfolds it: "Nobody."

## Why this one won
- **It is exactly the brief:** one yearly event, one kid picked by a method a kid gets instantly (a name from a bowl), the main character picked, and the main character challenging it (he breaks "nobody looks" and wins).
- **It shares what the liked stories share:** the lake town, lake night and "don't look" feel of #1 (the favourite), and the Mia-centred family heart of #8 and #11. The twist is about love (she followed him), not about rules.
- **It avoids what sank #9 and #10:** one rule, no sub-rules, no lore and no loophole. Stuffing the bowl is a plain big-brother sacrifice, and it succeeds rather than tricking anything.
- **The twist is planted and feels inevitable:** "She copies everything I do." (9) and the purple crayon (8, 12) set up both the stowaway (21-23) and Mia standing up too (31).
- **Highest-scoring finalist:** it beat the runner-up on clarity and engagement in every round (see below), and it reached a pass in three of the five rounds; the runner-up did in one.
- **Production fit (the user's main complaint):** almost everything already exists in the lake assets: the town square, town hall and clock, the name bowl, the dock, rowboat, lanterns, oar, torches, kitchen and bedroom interiors, glasses, the R6 cast (av2_daniel, av2_sophie, av2_mom, av2_dad, av2_mayor) and av_crowd townspeople, and the existing monster eye and jaws. The only new props are a purple crayon and paper slips. Actions are walk, run, sit, stand, row, hold or raise a lantern, turn around and hug.
- **Length:** 42 lines, 398 words, about 1:50. Daniel says his name at line 5.

## Listener scores per round
c = clarity, e = engagement (out of 10), s = safe for kids, sh = would share. Four cold listeners per round.

| Round | L1 | L2 | L3 | L4 | All pass |
|---|---|---|---|---|---|
| 1 | no, c8 e8, s, sh | no, c7 e8, s, sh | no, c7 e8, s, sh | no, c8 e8, s, sh | no (0/4) |
| 2 | no, c8 e9, s, sh | no, c8 e8, s, sh | pass, c9 e8, s, sh | no, c8 e7, s, sh | no (1/4) |
| 3 | no, c8 e8, s, sh | no, c8 e8, s, sh | no, c8 e8, s, sh | pass, c9 e8, s, sh | no (1/4) |
| 4 | no, c8 e9, s, sh | no, c8 e8, s, sh | no, c8 e8, s, sh | pass, c9 e8, s, sh | no (1/4) |
| 5 | no, c8 e8, s, sh | no, c8 e8, s, sh | no, c8 e8, s, sh | no, c8 e8, s, sh | no (0/4) |

It never passed all four listeners in one round. Clarity settled at 8 for almost everyone (up from 7 in round 1), engagement at 8-9, and every listener in every round marked it safe and shareable. This is weaker than #11 (Rainy Mia passed all listeners first time with clarity 9), so treat the risks below seriously.

## Runner-up
**Danny Always Comes Back** (/tmp/claude-0/s/949951425115/scratchpad/story12/w1/draft_v5.md). Once a year one kid rows out with a lantern and the youngest kid in town picks who goes. Mia, six, picks Daniel ("You always come back") because she has secretly tied Dad's longest tug-of-war rope under his boat, and she holds on from the dock when the jaws open. Scores: round 1 c7/7/7/8 (one listener not shareable), round 2 c8 throughout, round 3 two passes (c9), rounds 4-5 c8 e7-8, no passes. It lost on clarity (a six-year-old choosing who dies is harder to accept), on the rope logic (tied on unseen), and on engagement (one listener stuck at e7 every round).

## Remaining risks
1. **Clarity stuck at 8.** The likely weak spots are why looking works (32: it "squinted in our light") and why it still keeps coming (33). If a cold listener is still confused, the fix is a shot, not a line: make the squint huge and make the town's light visibly flood the eye at 36.
2. **The monster parts are the boat story's (bt_ assets).** The user said the models of the last video had "ALOT of mistakes". The eye and jaws passed QA (bt_monster_eye.qa.json, bt_monster_jaws.qa.json), but the eye's native size is about one avatar and it must be scaled to boat size. Render the eye, jaws and boat together and check them before anything else.
3. **Mia under the seat (22).** The one pose that can clip: she must be fully inside the hull. Block it first.
4. **"Never comes back" is dark.** The other kids' fate is only said, never shown, and the ending is warm. Keep the lake shots spooky, not gory.
5. **Night readability.** Most of the video is night. Use the proven lake night grade with warm lantern light on every face, or the eye shots will go muddy.
6. **Crowd turning (18, 35-36).** Many av_crowd avatars rotating at once: stagger them and keep them in place (no walking), or feet may slide.
7. **Mia's age.** She is seven here (old enough for the bowl). In #11 she was six; that is fine, a year later.
8. **Too close to known stories?** Name-from-a-bowl is a familiar device (The Lottery, reaping). The rule, the stowaway and the "look at it" win are original, but before publishing, search ItsBaseplate's channel for "lake", "bowl" and "picked".
9. **Audio tags.** There are 28 tags on 42 lines, mostly [whispers]/[softly]/[scared]. If v3 whispers too much in 17-23, drop some to plain.

## Files
- /home/user/j/shorts/stories/r7/y_1/SCRIPT.md
- /home/user/j/shorts/stories/r7/y_1/lines.json
- /home/user/j/shorts/stories/r7/y_1/pauses.json
- /home/user/j/shorts/stories/r7/y_1/ELEVENLABS.txt
- /home/user/j/shorts/stories/r7/y_1/TITLE.md
- Source draft: /tmp/claude-0/s/949951425115/scratchpad/story12/w2/draft_v5.md
