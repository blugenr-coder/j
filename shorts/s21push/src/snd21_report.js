// s21 sound report: opens the page (no frames rendered: the engine's dry run builds window.EVENTS at READY), prints every cue of
// web/story/cues.js against the words (window.SND21: time, line, id, kind, the nearest word + its time, the anchor, how it was
// placed) and checks the four BOOMs / three CRACKs / BONK against the words they belong to.
//   node src/snd21_report.js                 (OUT=<dir> also writes <dir>/events.json for `python3 src/audio.py <dir>/events.json <dir>/mix.wav`)
const fs = require('fs');
const { openPage, ROOT } = require('./page.js');
process.chdir(ROOT);
(async () => {
  const { browser, page, stats } = await openPage(360, 640, '&fps=24');
  const r = await page.evaluate(() => ({ total: window.TOTAL, events: window.EVENTS, rep: window.SND21 || [], miss: window.SND_MISSING_WORDS || [], ign: (window.SND_ACT_IGNORED || []).length }));
  if (process.env.OUT) { fs.mkdirSync(process.env.OUT, { recursive: true }); fs.writeFileSync(process.env.OUT + '/events.json', JSON.stringify({ total: r.total, events: r.events }, null, 1)); }
  const pad = (s, n) => String(s ?? '').padEnd(n).slice(0, n);
  console.log('    t     line  cue                     kind      nearest word             anchor                                     placed');
  for (const x of r.rep) console.log(`${x.t.toFixed(3).padStart(8)}  L${pad(x.line, 3)} ${pad(x.id, 23)} ${pad(x.kind, 9)} ${pad(x.word, 24)} ${pad(x.key, 42)} ${x.status}`);
  const TM = JSON.parse(fs.readFileSync('build/timing.json')).timing, nw = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const words = (i, w) => TM[i].words.filter(o => nw(o.w) === w).map(o => o.s);
  const ev = r.events, chk = (id, i, w, k) => words(i, w).forEach((s, n) => { const e = ev.filter(e => e.id === id && (!k || e.kind === k)).map(e => e.t + (e.pre || 0)).sort((a, b) => Math.abs(a - s) - Math.abs(b - s))[0];
    console.log(`check L${i} '${w}'#${n} @ ${s.toFixed(3)}: ${id}${k ? ':' + k : ''} hits at ${e === undefined ? 'NONE' : e.toFixed(3) + ` (${((e - s) * 1000).toFixed(0)} ms)`}`); });
  chk('notch21', 3, 'boom'); chk('notch21', 13, 'boom'); chk('notch21', 17, 'boom'); chk('notch21', 20, 'boom'); chk('polesnap21', 24, 'crack', 'crack'); chk('bonk21', 30, 'bonk');
  const sw = (ev.find(e => e.id === 'push21') || {}).sw || []; for (const w of sw) console.log(`silence ${w[2]} ${w[0].toFixed(3)} .. ${w[1].toFixed(3)} = ${(w[1] - w[0]).toFixed(2)} s`);
  console.log(`events ${ev.length}, report ${r.rep.length}, missing words ${JSON.stringify(r.miss)}, act cues ignored ${r.ign}, page errors ${stats.errors}`);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
