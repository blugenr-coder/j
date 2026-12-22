# Swapping in the user's real recording (s12, "You Go, I Go", video #12; forked from s11's note)

Until the user records, `build/voice.wav` + `build/timing.json` are a **Piper placeholder** (`src/voice_draft.py`,
voices/en_US-ryan-high.onnx, LS=0.63, 117.4 s of voice, timing total 118.0 s, 398 words, 202 wpm, no atempo; docs/VOICE_12.md). The user will read
`../stories/r7/y_1/ELEVENLABS.txt` in ElevenLabs (ONE generation, ~1:50; the bracketed delivery tags are not spoken), and the
main session re-times the video to it. Every shot and cue is authored on words and line fractions, never absolute seconds, so the edit follows the new
voice once `build/timing.json` is replaced. These are the boat2 tools (the same steps that cut the boat voice).

All commands from the project root `/home/user/j/shorts/s12` unless noted.

## 1. Keep the placeholder (for comparison)
```
cp build/timing.json build/timing_piper.json; cp build/voice.wav build/voice_piper.wav
```
Keep `build/lines/pNN.wav` too: `voice_user.py` falls back to them (and their word times in the CURRENT build/timing.json)
for any line the recording does not have, so do not delete build/lines or overwrite build/timing.json before step 4.

## 2. The recording -> build/user/src.wav (44.1 kHz mono: voice_user.py asserts 44100)
```
mkdir -p build/user
ffmpeg -y -i /path/to/elevenlabs_take.mp3 -ac 1 -ar 44100 build/user/src.wav
```
If the user sends several takes, join them first (ffmpeg concat) in script order; a retake of a line can sit after the
original: cut_user_voice.py takes the first match after the previous line, so put the good take first or trim the bad one.

## 3. Word transcript (faster-whisper small.en, cached locally, works offline)
```
HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json
```
It prints one row per segment (start time + text). Check that the whole story is there.

## 4. Map the script onto the words -> build/user/cuts.json
```
cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json; cd ../..
```
Each line of lines.json is found in order in the word stream (80 % of its words must match). Fix every `NOT FOUND` it
prints: usually a word Whisper spelled differently (add the spelling to `words_of()` in cut_user_voice.py, e.g. how
"Danny", "nightlight" (night light), "eleven" (11) or the shouted all-caps lines 18, 22, 30 come out), or a line the user changed or skipped (then that line falls back to the
Piper placeholder, which you will hear: re-record it or edit lines.json AND the shot that keys on its words).

## 5. Cut, clean and time the voice (+ the script's spelling on the words)
```
VOICE=user ./build.sh draft
```
which runs `python3 src/voice_user.py` (cuts each line on real silences, keeps the speaker's own pauses up to 0.45 s
inside a line, 0.18 s between lines + pauses.json, highpass + compressor + loudnorm -15, `TEMPO` env = atempo, default 1.0;
FORMAT.md used 1.05 for a slow read), copies `build/user/voice.wav` + `timing.json` to `build/`, then
`python3 src/align_words.py build/timing.json` (puts the script's words on the recorded times, so captions and word cuts match;
it prints `not heard:` for words it had to squeeze in). Then it renders the draft. To do only the voice:
```
python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json && python3 src/align_words.py build/timing.json
```
Pace check: `python3 -c "import json;t=json.load(open('build/timing.json'));print(t['total'], sum(len(x['words']) for x in t['timing'])/t['total'])"`
(the user's boat read was ~4.2 words/s; the script plans ~1:50 for 398 words, ~3.6 words/s; use TEMPO=1.05 if it is much slower). Every entry should have `src: 'user'`.

## 6. Check the edit on the new timing
- `node src/render.js stills 360 640` -> build/contact.jpg; `T0=.. T1=.. node src/render_range.js video 360 640 24` on busy lines.
- Page errors must be 0. The engine warns `no shot for line i` if lines changed, and wd()/`at:` fall back to a line fraction
  when a keyed word is missing (look for cuts that moved).
- Re-run the head-size lint (docs/ENGINE.md "Zoomed-out camera"): `measure.js` + `python3 src/head_size.py`.
- Listen to the cues: object sounds are placed on words (H.W) or read off the screen, so they move with the voice.
- Then the final: `./build.sh final` (single process, 1080x1920 30 fps) -> out/s12_final.mp4.

Never use Roblox or ElevenLabs credentials, cookies or API keys from here: the user exports the audio file themselves.

## s12 notes (what keys on words in this story)
- The acts are still setup stubs (one placeholder shot per line); when the real acts exist, list here the words they key on.
- Lines to check first after the swap (one-word sentences, quotes and shouts Piper / Whisper handle badly): 11 `It was in purple
  crayon. "Daniel."`, 20 `A purple crayon.`, 21 `Under the back seat... was Mia.`, 22 `"You go, I go," she whispered. "I copy you."`,
  27 `Eyes shut. Shaking.`, 33 `Mia screamed, "MOM!"`, 41 `"Nobody."`:
  `python3 -c "import json;t=json.load(open('build/timing.json'));[print(i,[(w['w'],w['s']) for w in t['timing'][i]['words']]) for i in (11,20,21,22,27,33,41)]"`.
- pauses.json (0-based) adds 0.3-0.7 s after lines 0, 3, 4, 9, 11, 14, 17, 19, 20, 22, 28, 30, 33, 36, 38, 40; voice_user.py keeps them.
- The ElevenLabs text has v3 delivery tags ([whispers], [scared], [shouting] ...): they are not spoken and not in lines.json.
- cut_user_voice.py's words_of() may need spellings if Whisper hears "Mia" as "Mya" / "Maya" or "MOM!" as "Mum".

(The s11 notes this replaced are in /home/user/j/shorts/s11/src/retime_user_voice.md.)
