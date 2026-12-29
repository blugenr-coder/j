// s24 sound: the sound events WITHOUT rendering a frame, and the cue report (every cue vs the words).
// Opens the page (the same dry run render.js uses for build/events.json), reads window.EVENTS + the cues.js report window.SND24, writes
// the events file for src/audio.py and prints every cue with its line, the nearest word and its time, the music gate and the silences.
//   TEST=sl24 node src/snd24_report.js [events.json] [report.txt]     (default build/events_snd24.json, build/snd24_report.txt)
//   then: python3 src/audio.py build/events_snd24.json <out.wav>
// build/events.json itself is written by the real render (src/render.js video): this tool never touches it, build/voice.wav or
// build/timing.json.
const fs = require('fs');
const { openPage, ROOT } = require('./page.js');
process.chdir(ROOT);
const OUT = process.argv[2] || 'build/events_snd24.json', REP = process.argv[3] || 'build/snd24_report.txt';
(async () => {
  const { browser, page, stats } = await openPage(360, 640);
  const r = await page.evaluate(() => ({ total: window.TOTAL, events: window.EVENTS, rep: window.SND24 || [], hooves: window.SND_HOOVES || null,
    missing: window.SND_MISSING_WORDS || [], ignored: (window.SND_ACT_IGNORED || []).length, cuts: window.CUTS || [] }));
  fs.writeFileSync(OUT, JSON.stringify({ total: r.total, events: r.events }, null, 1));
  const T = JSON.parse(fs.readFileSync('build/timing.json')).timing;
  const L = [];
  L.push(`#24 sound report: ${r.events.length} events, total ${r.total.toFixed(2)} s, hard cuts ${r.cuts.filter(c => !c.dis).length}, TEST=${process.env.TEST || '-'}`);
  L.push(`rig data: ${JSON.stringify(r.hooves)}`);
  L.push(`missing words: ${r.missing.length ? r.missing.join(' ') : 'none'};  act cues ignored: ${r.ignored}`);
  const cnt = {}; for (const e of r.events) cnt[e.id] = (cnt[e.id] || 0) + 1;
  L.push('event counts: ' + Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '));
  let line = -1;
  for (const x of r.rep) {
    if (x.line !== line && x.line !== undefined) { line = x.line; const tl = T[line]; if (tl) L.push(`\n-- L${line} [${tl.start.toFixed(2)}-${tl.end.toFixed(2)}] ${tl.words.map(w => w.w).join(' ')}`); }
    if (x.status === 'rig (hoof plant)') continue;   // summarised per line below
    L.push(`  ${x.t.toFixed(3).padStart(8)}  ${String(x.id).padEnd(30)} ${String(x.kind || '').padEnd(9)} near ${String(x.word).padEnd(22)} ${x.key ? '[' + x.key + '] ' : ''}${x.status}`);
  }
  const hl = {}; for (const x of r.rep) if (x.status === 'rig (hoof plant)') (hl[x.line] = hl[x.line] || []).push(`${x.t.toFixed(2)}${x.kind && x.kind !== 'near' ? ':' + x.kind : ''}`);
  L.push('\n-- hoof drum hits per line (rig plants: t[:kind]):');
  for (const [k, v] of Object.entries(hl)) L.push(`  L${k} (${v.length}): ${v.join(' ')}`);
  L.push(`\npage errors: ${stats.errors}  warnings: ${stats.warnings}`);
  fs.writeFileSync(REP, L.join('\n') + '\n');
  console.log(L.slice(0, 4).join('\n')); console.log(`-> ${OUT}, ${REP}`); console.log(`page errors: ${stats.errors}  warnings: ${stats.warnings}`);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
