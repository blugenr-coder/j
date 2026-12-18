# Narration with the free Microsoft neural voice (edge-tts), one file per line, with exact word timings.
# Output: build/lines/NN.mp3 + build/lines/NN.words.json  ([[word, start_s, dur_s], ...])
# Note: edge-tts uses Microsoft Edge's online read-aloud service (no account). Not an official API.
import asyncio, json, os, sys
try:  # inside this cloud sandbox the HTTPS proxy needs its own CA bundle
    import certifi
    if os.path.exists('/root/.ccr/ca-bundle.crt'): certifi.where = lambda: '/root/.ccr/ca-bundle.crt'
except ImportError: pass
import edge_tts
VOICE = os.environ.get('VOICE', 'en-US-AndrewNeural'); RATE = os.environ.get('RATE', '+8%')
lines = json.load(open('lines.json')); os.makedirs('build/lines', exist_ok=True)
async def one(i, text):
    c = edge_tts.Communicate(text, VOICE, rate=RATE, boundary='WordBoundary')
    audio, words = b'', []
    async for ch in c.stream():
        if ch['type'] == 'audio': audio += ch['data']
        elif ch['type'] == 'WordBoundary': words.append([ch['text'], ch['offset'] / 1e7, ch['duration'] / 1e7])
    open(f'build/lines/{i:02d}.mp3', 'wb').write(audio)
    json.dump(words, open(f'build/lines/{i:02d}.words.json', 'w'))
async def main():
    for i, t in enumerate(lines): await one(i, t)
asyncio.run(main()); print('voice lines', len(lines), VOICE, RATE)
