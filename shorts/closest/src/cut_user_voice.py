# Cut the user's narration recording down to the condensed 33-line script.
# Each line = list of phrases; each phrase is located in the Whisper word stream (in order)
# and the source range [first word start, last word end] is kept.
import json, re, sys
TR = sys.argv[1] if len(sys.argv) > 1 else 'tr.json'
W = [(s, e, re.sub(r"[^a-z0-9']", '', w.lower())) for seg in json.load(open(TR)) for (s, e, w) in seg['w']]
W = [w for w in W if w[2]]
norm = lambda t: [x for x in [re.sub(r"[^a-z0-9']", '', x.lower()) for x in t.replace("p.m.", "p m").split()] if x]
LINES = [
 ["In this town, nobody is allowed to look at the lake after sunset"],
 ["because sometimes when you look at the water, you see someone standing behind you, and when you turn around, there's nobody there."],
 ["Every evening at exactly 8 p.m., the mayor sounds the town bell.", "Everyone closes their curtains, locks their doors,"],
 ["The lake is beautiful during the day.", "It's perfectly still,"],
 ["But at night, something changes.", "The reflections stop matching.", "If you wave, your reflection doesn't wave back."],
 ["My dad used to be the town's lake inspector.", "Never look at the lake after dark, no matter what you hear."],
 ["He'd been gone for three years."],
 ["I was sitting in my bedroom when I heard him outside.", "Daniel?", "Daniel, come here.", "It's Dad."],
 ["I almost opened the curtains.", "Then I remembered the rule."],
 ["The next morning, I ran to the mayor", "He just said, if you hear someone you love calling from the lake, they're not calling you.", "They're trying to remember you."],
 ["A little girl named Sophie disappeared.", "she heard her brother calling her from the lake.", "But Sophie didn't have a brother."],
 ["They found her shoes on the shore.", "Nothing else."],
 ["every house received a special bell.", "If you heard three knocks on your front door, you were supposed to ring it.", "Never open the door.", "Never answer.", "Just ring the bell."],
 ["Until last night.", "At exactly 8 p.m., I heard three knocks.", "Knock, knock, knock."],
 ["I grabbed the bell and rang it as hard as I could.", "Daniel?", "It's Sophie. Sophie."],  # Whisper doubled "Sophie"; the audio says it once
 ["It was her.", "She was standing on my doorstep, completely dry, smiling.", "Her feet weren't touching the ground."],
 ["she started knocking again.", "But this time, she wasn't outside.", "She was knocking from inside my house."],
 ["There was an old photograph hanging behind his desk.", "It showed the entire town standing beside the lake.", "Every single person in the photograph was looking away from the camera.", "Except one.", "A little girl standing in the water.", "It was Sophie."],
 ["I asked the mayor how long she'd been there.", "He said, since the beginning."],
 ["A photograph of my father.", "Behind him in the water was another version of himself.", "But it was smiling."],
 ["He hadn't fallen into the lake.", "He'd seen his reflection.", "And something had seen him back."],
 ["Tomorrow was the town's annual lake festival.", "That night I went to the lake.", "I broke the biggest rule in town."],
 ["I stood on the bridge and looked down.", "Then I saw him.", "My father.", "Standing directly beneath me.", "he was holding a piece of paper.", "Don't let them ring the bell."],
 ["Suddenly, every church bell in town started ringing.", "It wasn't 8 p.m.", "It was midnight."],
 # ---- second recording (the ending) ----
 ["one by one they were walking towards the lake, hundreds of them.", "He stood at the edge of the water and raised both arms.", "The festival has begun!"],
 ["But the reflections weren't copying them anymore.", "They were climbing out.", "One by one, pale hands reached over the edge."],
 ["for the first time I noticed his eyes.", "They were completely black.", "We've been waiting a very long time for you."],
 ["My reflection was standing in the water,", "Then it smiled, and it started waving.", "Then it opened its mouth, and I heard my father's voice.", "Daniel, don't let them take your place."],
 ["I ran all the way home and locked every door.", "My bedroom mirror was covered in water.", "And on the other side, someone was knocking.", "Knock, knock, knock.", "Then I heard a voice.", "My own voice.", "Can you let me out?"],
 ["My mother no longer remembers my birthday.", "My best friend doesn't recognize his own dog.", "And tomorrow, everyone is supposed to look at the water together."],
 ["Nobody believes me.", "Because apparently, I disappeared three years ago."],
 ["And the person living in my house now isn't me."],
 ["So if you ever visit our town, remember one thing.", "Never look at the lake after dark."],
]
pos = 0; out = []
for li, phrases in enumerate(LINES):
    rngs = []
    for ph in phrases:
        q = norm(ph); n = len(q); best = None
        for i in range(pos, len(W) - n + 1):
            sc = sum(1 for k in range(n) if W[i + k][2] == q[k])
            if sc >= n * 0.8 and (best is None or sc > best[1]): best = (i, sc)
            if best and sc == n: break
        if not best: print('NOT FOUND', li, ph); continue
        i = best[0]; rngs.append([W[i][0], W[i + n - 1][1], ' '.join(w[2] for w in W[i:i + n])]); pos = i + n
    out.append(rngs)
json.dump(out, open('cuts.json', 'w'), indent=0)
tot = sum(e - s for r in out for s, e, _ in r)
print('lines', len(out), 'speech kept %.1fs' % tot, ' + pauses ~%.1fs' % (0.12 * sum(len(r) for r in out) + 0.25 * len(out)))
