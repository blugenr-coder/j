// s15 WORD CLOCK: every camera move, cut, action and sound in #15 is keyed to a WORD of the narration, never to absolute
// seconds, so the user's own recording can be swapped in later (docs/VOICE_15.md) with only a re-check.
//   const { W, LS, LE, WE } = words(E, 'act1');
//   W(line, 'word', n = 0, off = 0)   start time (s) of the n-th occurrence of `word` in line `line` (+ off); words are compared
//                                     lower-case with punctuation stripped ("Mia's" -> "mia's", "twenty-two" -> "twentytwo",
//                                     "Ten." -> "ten"). Throws (page error) if the word is not in that line: a typo cannot slip by.
//   WE(line, 'word', n = 0, off = 0)  the same word's END time
//   LS(line) / LE(line)               the line's start / end
// Sub-shots take `at: 'word'` (the engine's own word keying inside the line); shot functions get T0 (story time) and compare
// it with W(...). Built on build/timing.json (E.TIMING), which align_words.py fills with the SCRIPT's words.
export function words(E, who = 'act') {
  const TM = E.TIMING.timing;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const find = (i, w, n) => { const key = norm(w); let k = n;
    for (const x of TM[i].words) if (norm(x.w) === key && k-- === 0) return x;
    throw new Error(`${who}: no word '${w}' (#${n}) in line ${i}`); };
  const W = (i, w, n = 0, off = 0) => find(i, w, n).s + off;
  const WE = (i, w, n = 0, off = 0) => find(i, w, n).e + off;
  const LS = i => TM[i].start, LE = i => TM[i].end;
  return { W, WE, LS, LE, norm };
}
