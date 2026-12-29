// s22 sound report: opens the page (no frames rendered: the engine's dry run builds window.EVENTS at READY), prints every cue of
// web/story/cues.js against the words (window.SND22: time, line, id, kind, the nearest word + its time, the anchor, how it was
// placed), the Long Man's steps read off the rig, and checks the peak cues (CRASH, SMASH, the taps, the awning) against their words.
//   node src/snd22_report.js        (TEST=sl22 for the shot-list test; OUT=<dir> also writes <dir>/events.json for
//                                    `python3 src/audio.py <dir>/events.json <dir>/mix.wav`)
const fs = require('fs');
const { openPage, ROOT } = require('./page.js');
process.chdir(ROOT);
(async () => {
  const { browser, page, stats } = await openPage(360, 640, '&fps=24');
  const r = await page.evaluate(() => ({ total: window.TOTAL, events: window.EVENTS, rep: window.SND22 || [], steps: window.SND_STEPS || [], miss: window.SND_MISSING_WORDS || [], ign: (window.SND_ACT_IGNORED || []).length, ms: window.SND_MS, cuts: window.CUTS || [] }));
  if (process.env.OUT) { fs.mkdirSync(process.env.OUT, { recursive: true }); fs.writeFileSync(process.env.OUT + '/events.json', JSON.stringify({ total: r.total, events: r.events }, null, 1)); fs.writeFileSync(process.env.OUT + '/report.json', JSON.stringify(r.rep, null, 1)); }
  const pad = (s, n) => String(s ?? '').padEnd(n).slice(0, n);
  console.log('    t     line  cue                     kind      nearest word             anchor                                     placed');
  for (const x of r.rep) console.log(`${x.t.toFixed(3).padStart(8)}  L${pad(x.line, 3)} ${pad(x.id, 23)} ${pad(x.kind, 9)} ${pad(x.word, 24)} ${pad(x.key, 42)} ${x.status}`);
  const TM = JSON.parse(fs.readFileSync('build/timing.json')).timing, nw = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const words = (i, w) => TM[i].words.filter(o => nw(o.w) === w).map(o => o.s);
  const ev = r.events, chk = (id, i, w, k, dt = 0) => words(i, w).forEach((s, n) => { const e = ev.filter(e => e.id === id && (!k || e.kind === k)).map(e => e.t + (e.pre || 0)).sort((a, b) => Math.abs(a - s - dt) - Math.abs(b - s - dt))[0];
    console.log(`check L${i} '${w}'#${n} @ ${s.toFixed(3)}: ${id}${k ? ':' + k : ''} at ${e === undefined ? 'NONE' : e.toFixed(3) + ` (${((e - s) * 1000).toFixed(0)} ms from the word)`}`); });
  chk('smash22', 20, 'crash', 'in'); chk('smash22', 15, 'smashed', 'out'); chk('tik22', 12, 'tapped', 'glass'); chk('tik22', 32, 'tap', 'shoulder'); chk('awning22', 30, 'awning');
  chk('strap22', 11, 'snapped', 'snap'); chk('step22', 18, 'thud'); chk('yank22', 21, 'yanked'); chk('squeeze22', 24, 'squeezed'); chk('release22', 30, 'opened');
  console.log(`Long Man steps (WALKS): ${r.steps.length}: ` + r.steps.map(s => `${s.t.toFixed(2)}(${s.key} ${s.kind})`).join(' '));
  if (process.env.QA) {   // QA=1: stage each plant after READY: a foot of the rig must come DOWN into it and STOP there
    const chkp = await page.evaluate(steps => { const L = window.LAB, E = L.E, LM = (E.SET.T22 && E.SET.T22.LM) || (E.T22 && E.T22.LM) || E.SET.LM22, out = [];
      const feet = t => { L.stage(t); LM.root.updateMatrixWorld(true); return ['L', 'R'].map(s => LM.N['Foot' + s].getWorldPosition(new E.THREE.Vector3())); };
      for (const s of steps) { const a = feet(s.t - 0.12), b = feet(s.t + 0.005), c = feet(s.t + 0.1), vis = LM.root.visible;
        const k = [0, 1].map(j => ({ drop: a[j].y - b[j].y, after: b[j].distanceTo(c[j]) })), best = k[0].drop > k[1].drop ? 0 : 1;
        out.push({ t: s.t, key: s.key, vis, foot: best ? 'R' : 'L', drop: +k[best].drop.toFixed(3), after: +k[best].after.toFixed(3) }); }
      return out; }, r.steps);
    for (const c of chkp) console.log(`plant ${c.key} @ ${c.t.toFixed(3)}: rig visible ${c.vis}, foot ${c.foot} came down ${c.drop} m in the last 0.12 s, moved ${c.after} m in the next 0.1 s -> ${c.vis && c.drop > 0.05 && c.after < 0.01 ? 'OK' : 'CHECK'}`);
  }
  const cnt = id => ev.filter(e => e.id === id).length;
  console.log(`cut sounds: cut_hit ${cnt('cut_hit')}, cut_air ${cnt('cut_air')}, cutmute ${cnt('cutmute17')}; hard cuts ${r.cuts.filter(c => !c.dis).length}, dissolves ${r.cuts.filter(c => c.dis).length}`);
  const beds = ev.filter(e => e.id === 'amb').map(e => `${e.t.toFixed(2)}+${e.dur.toFixed(2)} ${e.kind}`); console.log('beds: ' + beds.join(' | '));
  const sch = ev.find(e => e.id === 'stand22') || {}; for (const w of sch.mus || []) console.log(`music ${w[2].padEnd(6)} ${w[0].toFixed(3)} .. ${w[1].toFixed(3)}`); for (const w of sch.sw || []) console.log(`silence ${w[2]} ${w[0].toFixed(3)} .. ${w[1].toFixed(3)} = ${(w[1] - w[0]).toFixed(2)} s`);
  console.log(`events ${ev.length}, report ${r.rep.length}, missing words ${JSON.stringify(r.miss)}, act cues ignored ${r.ign}, cues.js ${r.ms} ms, page errors ${stats.errors}`);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
