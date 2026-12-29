# Voice #23 ("Never Look Back")

## NOW: a PIPER PLACEHOLDER (not for shipping)
The user records their own voice later. Every camera key / action in the acts and every sound cue MUST be keyed to words
(`W(line, 'word', n)` on `E.TIMING.timing[i].words`), never to absolute seconds, so the edit follows the new voice once
`build/voice.wav` + `build/timing.json` are replaced by the steps below. The line starts listed here WILL MOVE: never type them
into a shot.

## The placeholder (made in setup, 2026-12-27), exactly as #22 (VOICE_22.md) did it
- `LS=0.52 GAP=0.40 SENT=0.37 COMMA=0.30 python3 src/voice_draft.py` (= `VOICE=draft ./build.sh ...`, whose defaults are these
  knobs). s22's script, changed for #23 only in: the header, NAMES (Mia, Daniel, Zoe, Peter, Pike, Mr, Mom, Grandpa, Parrot,
  Bakery), the Whisper name prompt, **"Mr." is never a sentence end** (no split / no 0.37 s pause inside "Mr. Pike"), ALL-CAPS
  contractions read as one word ("DON'T TURN" -> "don't turn", not "don'T"), and a new step 6b: a word left 0 s long inside a real
  gap takes the gap (line 5 "Mia": 0.00 s -> 18.342-18.582; else its caption never shows). WHISPER_X 1.06 on the lines tagged
  `whispers` in tags.json (7, 19, 29, 34); voices/en_US-ryan-high.onnx; pauses.json kept as the EXTRA over a 0.18 s base gap.
  Caches in `build/lines/cache`. Log: `/tmp/claude-0/s/949951425115/scratchpad/s23/setup/voice_draft.log`.
- PACE: same knobs as #19-#22 (their placeholder pace matched the user's real pace). #23: **timing.json total 135.16 s (2:15),
  voice 134.56 s, 433 words, 193 wpm over the voice.** SCRIPT.md aims at ~2:00-2:10. To re-pace faster:
  `LS=0.45 GAP=0.24 SENT=0.25 COMMA=0.27 python3 src/voice_draft.py`; every shot is word-keyed, nothing else changes.
- How the shouted / one-word sentences are read: ALL-CAPS words are read as words ("DON'T TURN", "CLANG!", "CRASH!", "GOT IT!",
  "WAS", "WHOOSH.") ; runs of short sentences are read as one comma list ("Bakery, mailbox." "Wings, talons." "Zoe, Mr. Pike, all
  alive."). The script's spelling and case come back in build/timing.json (align_words.py), so keys work on either voice.
- W keys: `normW` = lower case, everything but a-z 0-9 and the apostrophe stripped. So `W(13, 'clang')`, `W(24, 'crash')`,
  `W(24, 'got')`, `W(28, 'was')`, `W(32, 'whoosh')`, `W(2, 'peter')` ("\"Peter!\""), `W(9, 'zoe')`, `W(12, 'mia')` (the 1st "Mia"
  of line 12 is the narration's "Mia heard": the bubble "Mia! Cookies!" is `W(12, 'mia', 1)`), `W(21, 'daniel')`, `W(2, 'mr')`,
  `W(34, "pike's")`, `W(19, "don't")`, `W(4, "don't")`; repeats are 0-based: `W(14, 'shoe', 1)` ("Just her shoe."),
  `W(22, 'turn', 1)` ("I turn." - the turn on purpose), `W(10, 'talons')`, `W(33, 'mia')`.
- NB the line-start keys: a W on a line's first word is the line start; `E.shotStart(i)` too.

## Placeholder result
- `build/voice.wav` 134.56 s, `build/timing.json` total **135.16 s**, 37/37 lines `src == 'piper'`, 433 words, every line's words
  equal lines.json word for word (0 mismatched lines). No word shorter than 60 ms (after the step-6b fix of 5 "Mia"). Line 7 "the"
  ("on the steeple") was not heard by Whisper and was squeezed between neighbours (0.11 s): do not key a beat on `W(7, 'the')`.
  Copy kept in `build/piper_backup/` (voice.wav + timing.json, both with the 5 "Mia" fix).
- Listen check (faster-whisper small.en via src/transcribe.py on build/voice.wav vs lines.json): **97.2 %** (433 words, 421
  matched). Misses are Piper slurs, harmless for a placeholder but audible: "parrots copy" (6) -> "parrot's happy", "classmate"
  -> "classmates", "CLANG!" (13) -> "Playing", "too" -> "two", "\"Me." (17) -> "Mia,", "The net" (24) -> "Then net", "I'd have"
  (28) -> "I have", "Mr. Pike" (33, 34) -> "Mr. Hike", "bread." (35) -> "breath". Transcript:
  `/tmp/claude-0/s/949951425115/scratchpad/s23/setup/listen/listen.txt` (+ tr.json).
- INSTALL REHEARSAL (steps 5-7 below run on the placeholder's own transcript, in a scratch copy of the project:
  `/tmp/claude-0/s/949951425115/scratchpad/s23/setup/rehearse/proj/`): cut_user_voice.py finds **37/37 lines**, 0 ALIGNED,
  0 PARTIAL, 0 NOT FOUND (after the s23 JOIN for Whisper's split "DON" + "'T"); voice_user.py (TEMPO=1.05) + align_words.py ->
  37/37 `src: 'user'`, words == lines.json, total 125.9 s.
- Peak words (placeholder times, they WILL MOVE): 0 "takes" 2.71; 2 "\"Peter!\"" 8.50 / "turned." 9.37 / "Gone." 10.12;
  7 "Choosing." 27.20; 9 "beak" 31.26 / "\"Zoe!" 33.61; 10 "turned." 35.27 / "Talons." 36.88 / "sparks" 39.21; 11 "backpack" 40.41;
  12 "\"Mia!" 46.40; 13 "spun" 48.28 / "grabbed" 49.19 / "CLANG!" 50.18; 14 "shoe." 53.48; 17 "\"Me." 62.46; 20 "shaking." 75.38;
  21 "\"Daniel!" 77.76; 22 "turn." (2nd) 81.90; 23 "drops" 82.84; 24 "falls." 85.21 / "CRASH!" 85.96 / "\"GOT" 86.64; 26 "open."
  93.74; 27 "worm" 95.11 / "mouth." 96.40; 28 "WAS" 98.66; 29 "save" 103.84; 30 "stops" 107.00; 31 "lunges." 109.47 / "grab"
  111.79; 32 "WHOOSH." 112.74 / "bites" 114.51; 33 "Mia!" 117.42 / "alive." 119.90; 34 "drain." 126.62; 35 "bolted," 128.25 /
  "bread." 130.07; 36 "turn" 133.79 / "wave." 134.33 (last word, ends 134.474).
- Line starts (s, placeholder): 0 0.15 | 1 3.91 | 2 6.69 | 3 11.21 | 4 13.99 | 5 17.18 | 6 21.52 | 7 24.62 | 8 28.33 | 9 31.07 |
  10 35.10 | 11 40.32 | 12 43.30 | 13 48.11 | 14 51.81 | 15 55.25 | 16 57.79 | 17 61.97 | 18 65.45 | 19 69.75 | 20 73.69 |
  21 76.30 | 22 80.23 | 23 82.55 | 24 84.96 | 25 87.53 | 26 91.19 | 27 94.60 | 28 98.41 | 29 101.79 | 30 104.84 | 31 109.24 |
  32 112.74 | 33 116.62 | 34 122.86 | 35 127.66 | 36 130.95. THESE WILL MOVE: never type them into a shot.
- The end: the engine timeline is the last word end + CAM.tail (1.7 s, sets.js) = 136.17 s on this timing (N = ceil(x 30) =
  4086 frames). Line 36's wave + the Parrot's idle call must fit: the act part raises CAM.tail if needed (and then render_par.js,
  par_measure.js FILM_TAIL, par_plan.py `+ 1.7` too: docs/FINAL_STEPS_22_ref.md "The end").
- The copied voices ("Peter!", "Zoe! Dinner!", "Mia! Cookies!", "Daniel! Help!", "Daniel!"): in the placeholder they are Piper's
  narrator voice. SCRIPT.md: the user voices them as each character with a slight squawk at the end of each word; the sound part
  may add a squawk tail on those words (`W(2, 'peter')`, `W(9, 'zoe')` .. `W(9, 'dinner')`, `W(12, 'mia', 1)` ..
  `W(12, 'cookies')`, `W(21, 'daniel')` .. `W(21, 'help')`); line 36 has no spoken "Daniel!" (the bubble is visual only).

## Installing the user's recording (all from /home/user/j/shorts/s23)
The user reads `docs/story23/ELEVENLABS.txt` (= lines.json; the bracketed delivery tags [scared] [laughs] [whispers] [shouting]
[sad] [excited] are NOT spoken), one take, in order.

1. Keep the placeholder as the fallback base (voice_user.py falls back to `build/lines/pNN.wav` + the CURRENT build/timing.json
   for any line the recording lacks, and for a PARTIAL line's missing words; so do NOT delete build/lines or overwrite
   build/timing.json first): `mkdir -p build/piper_backup && cp -n build/timing.json build/voice.wav build/piper_backup/` (already
   done once in setup).
2. The recording -> 44.1 kHz mono (voice_user.py asserts 44100):
   `mkdir -p build/user && ffmpeg -y -i /path/to/recording.(wav|mp3|m4a|mp4) -ac 1 -ar 44100 build/user/src.wav`
   (several takes: concat them in script order first, e.g.
   `ffmpeg -i a.wav -i b.wav -filter_complex "[0][1]concat=n=2:v=0:a=1" -ac 1 -ar 44100 build/user/src.wav`;
   a retake after the original: cut_user_voice takes the first match, so cut the bad take out first; leading / trailing
   chatter: trim with `-ss` / `-to` after `-i`).
3. TRANSCRIBE (faster-whisper small.en, offline; the #23 name prompt in src/transcribe.py: Daniel, Mia, Zoe, Mom, Grandpa,
   Mr. Pike, Peter!, the baker, the Parrot, the church steeple, DON'T TURN sign, neck brace, Zoe! Dinner!, Talons, Mia! Cookies!,
   CLANG!, fishing net, Sunset, Bakery Street, Bakery, Mailbox, Daniel! Help!, CRASH!, GOT IT!, drain cover, worm, WHOOSH,
   sneakers, bolted):
   `HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json` -- check the whole story is there (the
   printout lists every segment with its start time; ~1-2 min for 2:10 of audio).
4. **THE SHORT / SHOUTED WORDS (check before step 5).** Whisper can DROP a short shouted word or glue it to its neighbour. For
   #23 check in build/user/tr.json: "Gone." (2), "\"Peter!\"" (2), "Choosing." (7), "Wings. Talons." (10), "CLANG! Talons." (13:
   the placeholder's CLANG was heard as "Playing"), "Sunset." (18), "Bakery. Mailbox." (19), "\"Me." (17), "I turn." (22),
   "CRASH! \"GOT IT!\"" (24), "All mouth." (27), "WHOOSH." (32), "Mia! Zoe! Mr. Pike!" (33), and the copied-voice calls (2, 9, 12,
   21: a squawky delivery may be mis-heard). If a word is missing, find it in the waveform and INSERT it into tr.json at its real
   time (a `[start, end, " Clang!"]` entry in that segment's `w` list, in time order). To find it:
   - the printout of step 3 gives the segment start; the word sits in the gap Whisper left before / after its neighbours;
   - `python3 -c "import soundfile as sf,numpy as np;x,sr=sf.read('build/user/src.wav');a,b=<t0>,<t1>;s=x[int(a*sr):int(b*sr)];r=[20*np.log10(np.sqrt(np.mean(s[k:k+441]**2))+1e-9) for k in range(0,len(s)-441,441)];print(' '.join(f'{a+k*0.01:.2f}:{v:.0f}' for k,v in enumerate(r) if v>-35))"`
     lists the loud 10 ms frames between t0 and t1 (a shouted word is a ~0.25-0.5 s loud run between two quiet gaps);
   - or render the stretch as an image: `ffmpeg -y -ss <t0> -t 3 -i build/user/src.wav -filter_complex showwavespic=s=1200x200 /tmp/claude-0/s/949951425115/scratchpad/s23/wave.png`
     and look at it.
5. CUT: map the script onto the words:
   `cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json; cd ../..` -> build/user/cuts.json
   (+ partial.json: `{}` when every line was found whole). Fix every `NOT FOUND` / `PARTIAL` (80 % of a line's words must match
   in order): add Whisper's spelling to `words_of()` in src/cut_user_voice.py (the alias tables), a two-word spelling to the `JOIN`
   table, a one-word-for-two to `SPLIT`, a multi-word mishearing to `SEQ`.
   s23 changes to the matcher (already in; the s18-s22 tables stay, script and transcript go through the same maps):
   - the s23 alias table: mister -> mr; pikes -> pike's; pyke / pique / bike -> pike; zoey / zo (a stripped "Zoë") / zoie /
     joey / zowie -> zoe; pieter / petah -> peter; parot / parrott / perrot / parret / carrot / pirate -> parrot (parots / carrots
     -> parrots: line 6 has "parrots"); steeples / steeble / stipple -> steeple; clank / klang / clanged / clong -> clang; woosh /
     wush / swoosh -> whoosh; talon / talents / tallons / salons / balloons -> talons; twitch / twitched -> twitches; robot ->
     robots; sneaker / snickers -> sneakers; lunge / lunged / lunches -> lunges; bate -> bait; boulted / bolded -> bolted;
     cookie -> cookies; classmates -> classmate; mailboxes -> mailbox; male -> mail; gotcha / gotit -> got it; danielle /
     daniels -> daniel; warm / werm / worms -> worm; yanks / yanked -> yank;
   - JOIN: class mate, mail box, sun set, in to, every thing, every one, back pack, steep le, wh oosh, cl ang, bak ery, and
     Whisper's split shout "DON" + "'T" -> don't (found in the rehearsal, line 4);
   - NB s22's 'backpack' -> 'backpacks' maps the script's "backpack" (11) the same way (harmless); s21's 'grounds' -> 'crowns'
     does not touch the script's "ground" (10).
   - the s22 in-order alignment fallback (one inserted / dropped word) prints `ALIGNED i (k/n words in order)`: check those
     lines by ear after step 6.
   - Known matcher limit: a line's range ends on its n-th matched transcript word; if Whisper splits the LAST word in two, the
     range can stop before the second half. After step 6 listen to line ends (10 "flew.", 24 "IT!\"", 36 "wave.") and, if
     clipped, fix the word in tr.json (merge the two tokens) and re-run step 5.
   A line the user changed or skipped falls back to Piper (audible): re-record it, or edit lines.json AND the shots that key on
   its words (THE WORDS DO NOT CHANGE without the user's say-so).
6. TEMPO + ALIGN: cut, clean, speed and time it (TEMPO=1.05 as #13-#22), then put the script's spelling on the recorded word times:
   `TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json && python3 src/align_words.py build/timing.json`
   (= `VOICE=user ./build.sh draft` without the render). voice_user.py keeps the speaker's pauses up to 0.45 s inside a line,
   0.18 s between lines + pauses.json, highpass + compressor + loudnorm -15, the s15 line-boundary fix. align_words prints
   `not heard:` for squeezed words.
7. Checks:
   - every entry `src == 'user'` (37/37) and the words match lines.json:
     `python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()],[x['i'] for x in t['timing'] if 'placeholder_tail' in x])"`
   - no 0-length words (the captions skip them) and the peak words each have their own time:
     `python3 -c "import json;t=json.load(open('build/timing.json'));print([(x['i'],w['w']) for x in t['timing'] for w in x['words'] if w['e']-w['s']<0.06]);[print(i,[(w['w'],w['s'],round(w['e']-w['s'],2)) for w in t['timing'][i]['words']]) for i in (0,2,9,10,12,13,14,21,22,24,26,27,28,31,32,33,36)]"`
   - listen check: re-transcribe build/voice.wav with src/transcribe.py and compare with lines.json (#21 99.8 %).
   - stills + clips on the new timing (`STILLS=... SHOTS=... FRAC=0.5 node src/render.js stills 540 960`,
     `T0= T1= node src/render_range.js video 360 640 24`): page errors 0; the engine warns `no shot for line i` if lines changed,
     and word keys fall back to a line fraction when a word is missing (look for "cut word missing" / "beat word missing").
   - then the par plan + 1080 render as docs/FINAL_STEPS_22_ref.md (par_measure.js -> par_plan.py -> render_chunks.js;
     out/s23_final.mp4). After the install, NEVER run `VOICE=draft` (it overwrites build/voice.wav with Piper).
Never use any ElevenLabs / Roblox credentials from here: the user exports the audio file themselves.
