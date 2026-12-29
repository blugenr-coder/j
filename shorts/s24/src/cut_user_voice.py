# Cut the user's narration recording to the script in lines.json (one entry per line).
# Usage (from build/user): python3 ../../src/cut_user_voice.py tr.json ../../lines.json
# Each line = list of phrases; each phrase is located in the Whisper word stream (in order)
# and the source range [first word start, last word end] is kept.
import json, re, sys
TR = sys.argv[1] if len(sys.argv) > 1 else 'tr.json'
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def say(n):  # 212 -> two hundred twelve (how the script spells numbers)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('' if n % 10 == 0 else ' ' + ONES[n % 10])
    return ONES[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' ' + say(n % 100))
def words_of(tok):  # one transcript/script token -> list of normalized words ("11:30" -> eleven thirty, "212" -> two hundred twelve)
    t = tok.lower().replace('$', '')
    m = re.fullmatch(r"\W*(\d{1,2})[:.](\d{2})\W*", t)
    if m: return [*say(int(m[1])).split(), *([] if m[2] == '00' else say(int(m[2])).split())]
    m = re.fullmatch(r"\W*(\d{1,3})\W*", t)
    if m: return say(int(m[1])).split()
    t = re.sub(r"[^a-z0-9']", '', t.replace('-', ' '))
    if t.endswith("'ve"): return [t[:-3], 'have']  # would've == would have
    t = {"it's": 'its', 'smoothy': 'smoothie', 'sprinkels': 'sprinkles', 'grandmother': 'grandma', 'granma': 'grandma', 'hubscotch': 'hopscotch', 'hopscotsch': 'hopscotch', 'paperboys': 'paperboy',
         'gulp': 'gulp', 'glup': 'gulp', 'gulps': 'gulp', 'gulped': 'gulp', 'scrapes': 'scrape', 'scraped': 'scrape', 'scrap': 'scrape', 'scrape': 'scrape',
         'thoom': 'thoom', 'thooom': 'thoom', 'thum': 'thoom', 'thoomp': 'thoom', 'whoom': 'thoom', 'thume': 'thoom', 'thoum': 'thoom', 'tume': 'thoom', 'thewm': 'thoom', 'boom': 'thoom', 'voom': 'thoom', 'doom': 'thoom',
         'maya': 'mia', 'mya': 'mia', 'mea': 'mia', 'flipers': 'flippers',
         # s20 ("I Was Too Big For The Door"): the "12" digit is handled above (say(12) = twelve); "three quarter" / "three-quarter"
         # are split alike; the rest are Whisper spellings of the script's words
         'roll': 'role', 'rule': 'role', 'threequarter': 'three quarter', 'doorboy': 'door boy', 'doorboys': 'door boy',
         'bonk': 'bonked', 'bunked': 'bonked', 'banked': 'bonked', 'bonged': 'bonked', 'bonkt': 'bonked', 'bonkd': 'bonked',
         'pinged': 'ping', 'pling': 'ping', 'pings': 'ping', 'pin': 'ping', 'peng': 'ping',
         'stomper': 'stomper', 'stamper': 'stomper', 'stompa': 'stomper', 'stompers': 'stompers', 'stampers': 'stompers', 'stompas': 'stompers', 'stompors': 'stompers',
         'kile': 'kyle', 'kyles': 'kyle', 'kail': 'kyle', 'kial': 'kyle', 'kylie': 'kyle', 'kai': 'kyle',
         'puffs': 'puffs', 'puf': 'puff', 'stilts': 'stilts', 'stilt': 'stilt'}.get(t, t)  # s18 + s19 + s20: Whisper spellings
    # s21 ("Never Stop Pushing"): the script's sound words + names as Whisper may spell them (applied after the s18-s20 table, so
    # BOOM / BONK are their own words again here, not s19's "thoom" / s20's "bonked"; script and transcript go through the same map)
    t = {'boom': 'boom', 'booms': 'boom', 'bum': 'boom', 'boum': 'boom', 'thoom': 'boom', 'voom': 'boom', 'doom': 'boom', 'whoom': 'boom', 'vroom': 'boom',
         'bonked': 'bonk', 'bonks': 'bonk', 'bunk': 'bonk', 'bonnk': 'bonk', 'bong': 'bonk', 'boink': 'bonk', 'honk': 'bonk',
         'cracks': 'crack', 'crak': 'crack', 'krack': 'crack', 'crac': 'crack',
         'grounds': 'crowns', 'crowds': 'crowns', 'clowns': 'crowns', 'crown': 'crown',
         'liners': 'leaners', 'leaders': 'leaners', 'leaners': 'leaners', "leaner's": 'leaners', 'leeners': 'leaners', 'lieners': 'leaners', 'lenders': 'leaners',
         'greatgreatgrandpa': 'great great grandpa', 'greatgrandpa': 'great grandpa',
         'mia': 'mia', 'meah': 'mia'}.get(t, t)
    # s22 ("We Sleep Standing Up"): the script's names / sound words as Whisper may spell them (script and transcript go
    # through the same map; NB the s20 entry 'rule' -> 'role' maps the script's "rule" (lines 4, 17) the same way, harmless)
    t = {'longman': 'long man', 'longmen': 'long man', 'longmans': 'long man',
         'yep': 'yep', 'yup': 'yep', 'yeep': 'yep', 'yap': 'yep', 'yepp': 'yep', 'yip': 'yep',
         'okay': 'okay', 'ok': 'okay', 'okey': 'okay', 'okayy': 'okay',
         'grandpa': 'grandpa', 'grampa': 'grandpa', 'granpa': 'grandpa', 'grandpas': 'grandpa', 'gramps': 'grandpa', 'grandad': 'grandpa', 'granddad': 'grandpa',
         'crash': 'crash', 'crashed': 'crash', 'crashes': 'crash', 'krash': 'crash', 'crush': 'crash',
         'thud': 'thud', 'thudd': 'thud', 'thuds': 'thud', 'thug': 'thud', 'thut': 'thud',
         'tap': 'tap', 'taps': 'tap', 'tapp': 'tap',
         'danny': 'danny', 'dany': 'danny', 'dani': 'danny', 'danni': 'danny', 'denny': 'danny',
         "mias": "mia's", "maya's": "mia's", 'eyeless': 'eyeless', 'eyless': 'eyeless',
         'awnings': 'awning', 'owning': 'awning', 'awnin': 'awning', 'yawning': 'awning',   # (the script has "yawned", never "yawning")
         'lawman': 'long man', 'longmann': 'long man', 'dang': 'danny', 'cell': 'sell', 'sel': 'sell', "baby's": 'babies', 'babys': 'babies', 'backpack': 'backpacks'}.get(t, t)
    # s23 ("Never Look Back"): the script's names / sound words as Whisper may spell them (script and transcript go through the
    # same map; NB the s22 entry 'backpack' -> 'backpacks' maps the script's "backpack" (line 11) the same way, harmless;
    # "parrots" (line 6) stays its own word; a non-ASCII "Zoë" is stripped to "zo" above)
    t = {'mister': 'mr', 'mr': 'mr', 'pikes': "pike's", 'pyke': 'pike', 'pyke\'s': "pike's", 'pique': 'pike', 'bike': 'pike',
         'zoey': 'zoe', 'zo': 'zoe', 'zoie': 'zoe', 'zoee': 'zoe', 'joey': 'zoe', 'zowie': 'zoe',
         'pieter': 'peter', 'petah': 'peter', 'peeter': 'peter',
         'parot': 'parrot', 'parrott': 'parrot', 'perrot': 'parrot', 'parret': 'parrot', 'paret': 'parrot', 'carrot': 'parrot', 'pirate': 'parrot',
         'parots': 'parrots', 'carrots': 'parrots',
         'steeples': 'steeple', 'steeble': 'steeple', 'steple': 'steeple', 'stipple': 'steeple', 'steepl': 'steeple',
         'clank': 'clang', 'klang': 'clang', 'clangs': 'clang', 'clanged': 'clang', 'klank': 'clang', 'clong': 'clang',
         'woosh': 'whoosh', 'wush': 'whoosh', 'whush': 'whoosh', 'swoosh': 'whoosh', 'whooshh': 'whoosh', 'whooosh': 'whoosh',
         'talon': 'talons', 'talents': 'talons', 'tallons': 'talons', 'talans': 'talons', 'talens': 'talons', 'salons': 'talons', 'balloons': 'talons',
         'twitch': 'twitches', 'twiches': 'twitches', 'twitchs': 'twitches', 'twitched': 'twitches',
         'robot': 'robots', 'robbots': 'robots', 'sneaker': 'sneakers', 'snickers': 'sneakers',
         'lunge': 'lunges', 'lunged': 'lunges', 'lunches': 'lunges', 'lunchs': 'lunges',
         'bate': 'bait', 'baite': 'bait', 'boulted': 'bolted', 'bolded': 'bolted',
         'cookie': 'cookies', 'cookys': 'cookies', 'classmates': 'classmate', 'mailboxes': 'mailbox', 'male': 'mail',
         'gotcha': 'got it', 'gotit': 'got it', 'danielle': 'daniel', 'daniels': 'daniel', 'warm': 'worm', 'werm': 'worm', 'worms': 'worm',
         'yanks': 'yank', 'yanked': 'yank', 'drane': 'drain', 'brace': 'brace', 'braces': 'brace'}.get(t, t)
    # s24 ("Get To The Bank"): the script's names / unusual words as Whisper may spell them (script and transcript go through the
    # same map; "rams" (line 28), "flat" (10, 32) and "rule" (30; s20 maps it to 'role' on both sides) stay their own words)
    t = {'plat': 'platt', 'platte': 'platt', 'plath': 'platt', 'platts': 'platt', 'plaat': 'platt', 'blatt': 'platt', 'pratt': 'platt', 'platz': 'platt', 'blat': 'platt',
         'doves': 'dove', 'duv': 'dove', 'dov': 'dove', 'missus': 'mrs', 'misus': 'mrs', 'missis': 'mrs', 'mrs': 'mrs',
         'ramm': 'ram', 'wram': 'ram', "ram's": 'ram',
         'haircuts': 'haircut', 'hair-cut': 'haircut', 'icecream': 'ice cream', 'icecreams': 'ice cream',
         'barbor': 'barber', 'barbar': 'barber', 'barbers': 'barber', 'bakary': 'bakery', 'bakerie': 'bakery', 'bakeries': 'bakery',
         'boulder': 'boulders', 'bolders': 'boulders', 'boulter': 'boulders', 'squeeky': 'squeaky', 'squeekie': 'squeaky', 'squeakie': 'squeaky', 'squeaki': 'squeaky',
         'canvass': 'canvas', 'canvis': 'canvas', 'sniffs': 'sniff', 'snif': 'sniff', 'snorts': 'snort', 'snorrt': 'snort',
         'dulest': 'dullest', 'dullist': 'dullest', 'polish': 'polishes', 'polishs': 'polishes', 'pollishes': 'polishes', 'polished': 'polishes',
         'bananna': 'banana', 'bananas': 'banana', 'skid': 'skids', 'skidds': 'skids', 'rumblin': 'rumbling', 'rumbeling': 'rumbling',
         'woll': 'wool', 'wools': 'wool', 'headphone': 'headphones', 'awnin': 'awning', 'awnings': 'awning'}.get(t, t)
    return t.split() if ' ' in t else ([t] if t else [])
# s18: a hyphenated Whisper word is split like the script's ("mid-sprint" -> mid, sprint), and the two-word spellings of the
# script's one-word compounds are merged back ("hop scotch" -> hopscotch, "seat belt" -> seatbelt, "eye brows" -> eyebrows)
W = [(s, e, x) for seg in json.load(open(TR)) for (s, e, w) in seg['w'] for tok in w.replace('-', ' ').split() for x in words_of(tok)]
JOIN = {('hop', 'scotch'): 'hopscotch', ('seat', 'belt'): 'seatbelt', ('eye', 'brows'): 'eyebrows', ('grand', 'ma'): 'grandma', ('sea', 'belt'): 'seatbelt',
        ('paper', 'boy'): 'paperboy',
        # s19: "upside-down" is split by words_of like any hyphen; "PUT IT BACK" / "put it back" needs nothing (case and
        # punctuation are ignored); Whisper may split the sound word ("tho om") or expand the contraction ("whoever is")
        ('tho', 'om'): 'thoom', ('th', 'oom'): 'thoom', ('whoever', 'is'): "whoever's", ('dent', 'ist'): 'dentist',
        # s20: "Stompers" heard as two words
        ('stomp', 'ers'): 'stompers', ('stomp', 'er'): 'stomper', ('stomp', 'pers'): 'stompers',
        # s22: compounds Whisper may split ("eye less", "under neath", "no body", "sun rise", "roof tops")
        ('eye', 'less'): 'eyeless', ('i', 'less'): 'eyeless', ('under', 'neath'): 'underneath', ('no', 'body'): 'nobody',
        ('sun', 'rise'): 'sunrise', ('roof', 'tops'): 'rooftops', ('every', 'body'): 'everybody', ('o', 'k'): 'okay',
        ('back', 'packs'): 'backpacks', ('on', 'to'): 'onto', ('long', 'men'): 'long man',
        # s23: compounds Whisper may split ("class mate", "mail box", "sun set", "in to", "every thing"); the s22 'backpacks'
        # entry also catches "back pack" via the alias above
        ('class', 'mate'): 'classmate', ('mail', 'box'): 'mailbox', ('sun', 'set'): 'sunset', ('in', 'to'): 'into',
        ('every', 'thing'): 'everything', ('every', 'one'): 'everyone', ('back', 'pack'): 'backpacks', ('steep', 'le'): 'steeple',
        ('wh', 'oosh'): 'whoosh', ('cl', 'ang'): 'clang', ('bak', 'ery'): 'bakery',
        # s23: Whisper writes the shouted "DON'T" as two tokens " DON" + "'T" (the Piper rehearsal, line 4)
        ('don', "'t"): "don't", ('don', 't'): "don't", ('won', "'t"): "won't",
        # s24: compounds / contractions Whisper may split ("hair cut", "head phones", "ice cream" is two words on both sides,
        # "whoever is" exists above, "mountain is", "dull est", "every body" / "no body" exist above)
        ('hair', 'cut'): 'haircut', ('head', 'phones'): 'headphones', ('mountain', 'is'): "mountain's", ('dull', 'est'): 'dullest',
        ('bar', 'ber'): 'barber', ('ba', 'nana'): 'banana', ('can', 'vas'): 'canvas'}
_w = []
for x in W:
    if _w and JOIN.get((_w[-1][2], x[2])): _w[-1] = (_w[-1][0], x[1], JOIN[(_w[-1][2], x[2])])
    else: _w.append(x)
W = _w
# s19: "1987" spelled out by Whisper ("nineteen eighty-seven") -> the script's one token; "100 years" -> say() gives
# "one hundred" but the script reads "a hundred" (the script has no "one hundred")
_w = []
for x in W:
    if len(_w) >= 2 and [y[2] for y in _w[-2:]] + [x[2]] == ['nineteen', 'eighty', 'seven']: _w[-2:] = [(_w[-2][0], x[1], '1987')]
    elif _w and _w[-1][2] == 'one' and x[2] == 'hundred': _w[-1] = (_w[-1][0], _w[-1][1], 'a'); _w.append(x)
    else: _w.append(x)
W = _w
# s19: one Whisper word for two script words, split by the word after it (the Piper rehearsal: line 30 "Every one went limp."
# -> "Everyone went limp." (line 31's "Everyone!" stays one word), line 5 "Face in the mashed potatoes." -> "facing the")
SPLIT = {('everyone', 'went'): ['every', 'one'], ('facing', 'the'): ['face', 'in']}
_w = []
for k, x in enumerate(W):
    nx = W[k + 1][2] if k + 1 < len(W) else ''
    sp = SPLIT.get((x[2], nx))
    if sp: m = (x[0] + x[1]) / 2; _w += [(x[0], m, sp[0]), (m, x[1], sp[1])]
    else: _w.append(x)
W = _w
# s21: multi-word mishearings replaced by the script's words (times shared out evenly over the original span):
# "I gotta see." / "I got a see." == "I got a C."
SEQ = [(['gotta', 'see'], ['got', 'a', 'c']), (['got', 'a', 'see'], ['got', 'a', 'c']), (['gotta', 'c'], ['got', 'a', 'c']), (['got', 'to', 'see'], ['got', 'a', 'c'])]
_w = []; k = 0
while k < len(W):
    for a, b in SEQ:
        if [x[2] for x in W[k:k + len(a)]] == a:
            s0, e0 = W[k][0], W[k + len(a) - 1][1]; d = (e0 - s0) / len(b)
            _w += [(s0 + j * d, s0 + (j + 1) * d, b[j]) for j in range(len(b))]; k += len(a); break
    else: _w.append(W[k]); k += 1
W = _w
norm = lambda t: [x for tok in t.replace('-', ' ').split() for x in words_of(tok)]
# the script, one entry per line, each line kept as ONE range: the voice's own pauses inside a line stay
# untouched (splitting into sentences cut into words the voice runs together, e.g. "Go, run" -> chopped "Go")
LINES = [[l] for l in json.load(open(sys.argv[2] if len(sys.argv) > 2 else '../../lines.json'))]
pos = 0; out = []; PARTIAL = {}
for li, phrases in enumerate(LINES):
    rngs = []
    for ph in phrases:
        q = norm(ph); n = len(q); best = None
        for i in range(pos, len(W) - n + 1):
            sc = sum(1 for k in range(n) if W[i + k][2] == q[k])
            if sc >= n * 0.8 and (best is None or sc > best[1]): best = (i, sc)
            if best and sc == n: break
        if not best:
            # s22: the positional score above counts word k of the line against word i+k of the transcript, so ONE inserted or
            # dropped word ("green, fuzzy bread" heard as "green. For the bread") shifts the rest of the line and the whole line
            # fails (the Piper rehearsal: line 7 NOT FOUND, 3 / 15 / 30 / 33 / 35 PARTIAL). Fallback: align the line against a
            # window of n+3 transcript words starting at the line's first or second word (difflib, in order); >= 80 % of the
            # line's words must be matched; the range ends on the last matched transcript word. The earliest best start wins.
            import difflib
            for i in range(pos, len(W)):
                if W[i][2] not in q[:2]: continue
                win = [x[2] for x in W[i:i + n + 3]]
                bl = [b for b in difflib.SequenceMatcher(None, q, win, autojunk=False).get_matching_blocks() if b.size]
                sc = sum(b.size for b in bl)
                if sc >= n * 0.8 and (best is None or sc > best[1]):
                    best = (i, sc); end = bl[-1].b + bl[-1].size
                    if sc == n: break
            if best:
                i = best[0]; n2 = end
                rngs.append([W[i][0], W[i + n2 - 1][1], ' '.join(w[2] for w in W[i:i + n2])]); pos = i + n2
                print('ALIGNED', li, f'({best[1]}/{n} words in order)', repr(' '.join(w[2] for w in W[i:i + n2])))
                continue
        if not best:
            # s15: the recording may stop inside a line (line 41: the last sentence "But only toward each other." was not
            # recorded). Try the line's longest run of leading sentences; the rest is written to partial.json and
            # voice_user.py puts the Piper placeholder of ONLY those words after the user's part (TO BE REPLACED).
            ss = [x for x in re.split(r'(?:(?<=[.!?])|(?<=[.!?]["\u201d]))\s+', ph) if x]
            for m in range(len(ss) - 1, 0, -1):
                q = norm(' '.join(ss[:m])); n = len(q)
                for i in range(pos, len(W) - n + 1):
                    sc = sum(1 for k in range(n) if W[i + k][2] == q[k])
                    if sc >= n * 0.8 and (best is None or sc > best[1]): best = (i, sc)
                    if best and sc == n: break
                if best:
                    PARTIAL[li] = {'user': ' '.join(ss[:m]), 'missing': ' '.join(ss[m:])}
                    print('PARTIAL', li, 'recorded:', repr(' '.join(ss[:m])), ' MISSING (Piper placeholder):', repr(' '.join(ss[m:])))
                    break
        if not best: print('NOT FOUND', li, ph); continue
        i = best[0]
        # s19: a line with a dropped / merged word ("Grab a leg!" heard as "rabbit light") is matched over n transcript words,
        # so its window runs one word into the next line and swallowed line 32's "THOOM." (the Piper rehearsal). Give back
        # trailing words that do not match this line's own last words but DO start the next line's script.
        nq = norm(LINES[li + 1][0]) if li + 1 < len(LINES) else []
        while n > 1 and nq and W[i + n - 1][2] != q[n - 1] and W[i + n - 1][2] in nq[:2]: n -= 1
        rngs.append([W[i][0], W[i + n - 1][1], ' '.join(w[2] for w in W[i:i + n])]); pos = i + n
    out.append(rngs)
json.dump(out, open('cuts.json', 'w'), indent=0)
json.dump(PARTIAL, open('partial.json', 'w'), indent=1)  # {line: {user, missing}}; {} when every line was recorded whole
tot = sum(e - s for r in out for s, e, _ in r)
print('lines', len(out), 'speech kept %.1fs' % tot, ' + pauses ~%.1fs' % (0.12 * sum(len(r) for r in out) + 0.25 * len(out)))
