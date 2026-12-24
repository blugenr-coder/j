# Prints the sound cues against the words of the voice (s16 sound part).
#   python3 src/cue_table.py [events.json] [timing.json]     (defaults: build/events.json, build/timing.json)
# One row per word-keyed cue (beds, fireworks, footsteps and the engine's cut sounds are summarised at the end): the cue time,
# the line, the word being spoken at that time (or the next word), the offset from that word's start, the cue id and why.
import json, sys
ev = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'build/events.json'))
tm = json.load(open(sys.argv[2] if len(sys.argv) > 2 else 'build/timing.json'))
words = [(i, w['w'], w['s'], w.get('e', w['s'] + 0.3)) for i, L in enumerate(tm['timing']) for w in L.get('words', [])]
def near(t):
    best = min(words, key=lambda w: abs(w[2] - t)); return best
SUM = {'h_fw', 'h_whistle', 'step', 'cut_hit', 'cut_air', 'riser', 'music_cfg', 'amb'}
print(f'{"time":>8}  {"line":>4}  {"word (start)":<26}{"dt":>7}  {"cue":<12} why')
for e in ev['events']:
    if e['id'] in SUM: continue
    i, w, s, _ = near(e['t'])
    extra = (' dur %.2f' % e['dur']) if 'dur' in e else ''
    kind = (' [%s]' % e['kind']) if 'kind' in e else ''
    print(f'{e["t"]:8.2f}  L{i:<3}  {w + " (%.2f)" % s:<26}{e["t"] - s:+7.2f}  {e["id"] + kind:<12} {e.get("why", "")}{extra}')
c = {}
for e in ev['events']: c[e['id']] = c.get(e['id'], 0) + 1
print('\nsummary:', ', '.join(f'{k} {c[k]}' for k in sorted(c) if k in SUM))
beds = [e for e in ev['events'] if e['id'] == 'amb']
print('beds:', ' | '.join(f'{e["kind"]} {e["t"]:.2f}-{e["t"] + e["dur"]:.2f}' for e in beds))
fw = [e['t'] for e in ev['events'] if e['id'] == 'h_fw']
if fw: print(f'fireworks: {len(fw)} booms {min(fw):.2f}..{max(fw):.2f} s; whistles {c.get("h_whistle", 0)}; steps {c.get("step", 0)}')
