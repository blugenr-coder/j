// s23 sound report: opens the page (no frames rendered: the engine's dry run builds window.EVENTS at READY), prints every cue of
// web/story/cues.js against the words (window.SND23: time, line, id, kind, the nearest word + its time, the anchor, how it was placed),
// checks the peak cues against their words, and (QA=1) measures the rig events the cues are keyed to (the prop landings, the covers
// shutting, the net landing, the worm's snap) against the cue times.
//   node src/snd23_report.js        (TEST=sl23 for the shot-list test; OUT=<dir> also writes <dir>/events.json for
//                                    `python3 src/audio.py <dir>/events.json <dir>/mix.wav`)
const fs = require('fs');
const { openPage, ROOT } = require('./page.js');
process.chdir(ROOT);
(async () => {
  const { browser, page, stats } = await openPage(360, 640, '&fps=24');
  const r = await page.evaluate(() => ({ total: window.TOTAL, events: window.EVENTS, rep: window.SND23 || [], miss: window.SND_MISSING_WORDS || [], ign: (window.SND_ACT_IGNORED || []).length, ms: window.SND_MS, cuts: window.CUTS || [] }));
  if (process.env.OUT) { fs.mkdirSync(process.env.OUT, { recursive: true }); fs.writeFileSync(process.env.OUT + '/events.json', JSON.stringify({ total: r.total, events: r.events })); fs.writeFileSync(process.env.OUT + '/report.json', JSON.stringify(r.rep)); }
  const pad = (s, n) => String(s ?? '').padEnd(n).slice(0, n);
  console.log('    t     line  cue                     kind      nearest word             anchor                                     placed');
  for (const x of r.rep) console.log(`${x.t.toFixed(3).padStart(8)}  L${pad(x.line, 3)} ${pad(x.id, 23)} ${pad(x.kind, 9)} ${pad(x.word, 24)} ${pad(x.key, 42)} ${x.status}`);
  const TM = JSON.parse(fs.readFileSync('build/timing.json')).timing, nw = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const words = (i, w) => TM[i].words.filter(o => nw(o.w) === w).map(o => o.s);
  const ev = r.events, chk = (id, i, w, k, dt = 0) => words(i, w).forEach((s, n) => { const e = ev.filter(e => e.id === id && (!k || e.kind === k)).map(e => e.t + (e.pre || 0)).sort((a, b) => Math.abs(a - s - dt) - Math.abs(b - s - dt))[0];
    console.log(`check L${i} '${w}'#${n} @ ${s.toFixed(3)}: ${id}${k ? ':' + k : ''} at ${e === undefined ? 'NONE' : e.toFixed(3) + ` (${((e - s) * 1000).toFixed(0)} ms from the word)`}`); });
  chk('talon23', 0, 'takes', 'grab'); chk('talon23', 2, 'gone', 'grab'); chk('clang23', 10, 'hit', 'strike'); chk('clang23', 13, 'clang', 'strike'); chk('net23', 24, 'crash', 'crash');
  chk('slide23', 26, 'slides'); chk('worm23', 27, 'giant', 'rise'); chk('worm23', 27, 'mouth', 'mouth'); chk('worm23', 31, 'worm', 'lunge'); chk('burst23', 32, 'whoosh'); chk('worm23', 32, 'bites', 'snap');
  for (const [i, w] of [[2, 'peter'], [9, 'zoe'], [9, 'dinner'], [12, 'cookies'], [21, 'daniel'], [21, 'help']]) { const o = TM[i].words.filter(x => nw(x.w) === w).pop(); const e = ev.filter(e => e.id === 'squawk23' && e.kind === 'tail').map(e => e.t).sort((a, b) => Math.abs(a - o.e) - Math.abs(b - o.e))[0];
    console.log(`check squawk tail L${i} '${w}' ends ${o.e.toFixed(3)}: squawk at ${e === undefined ? 'NONE' : e.toFixed(3)}`); }
  if (process.env.QA) {   // QA=1: the prop landings behind the cues (SET.drop23 wrapped: the prop's height per staged frame; landing = its first low point)
    const q = await page.evaluate(() => { const L = window.LAB, E = L.E, SET = E.SET, T = E.TIMING.timing, nw = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
      const W = (i, w) => T[i].words.find(o => nw(o.w) === w).s; let cap = {}; const orig = SET.drop23;
      SET.drop23 = (kind, P0, Q0, t, t0, o) => { const obj = orig(kind, P0, Q0, t, t0, o); cap['n_' + kind] = (cap['n_' + kind] || 0) + 1; if (!obj) cap['null_' + kind] = true; if (obj) { obj.updateMatrixWorld(true); cap[kind] = { y: new E.THREE.Box3().setFromObject(obj).min.y, t0 }; } return obj; };
      const land = (kind, a, b) => { let prev = null, t0 = null, calls = 0, nulls = 0; for (let t = a; t <= b; t += 1 / 240) { cap = {}; L.stage(t); calls += cap['n_' + kind] || 0; nulls += cap['null_' + kind] ? 1 : 0; const c = cap[kind]; if (!c) continue; t0 = c.t0;
        if (prev && t > c.t0 + 0.02 && c.y >= prev.y - 1e-4 && prev.y < prev.y0 - 0.05) return { t0: +c.t0.toFixed(3), land: +prev.t.toFixed(3), fall: +(prev.t - c.t0).toFixed(3) };
        prev = { t, y: c.y, y0: prev ? prev.y0 : c.y }; } return { t0, land: null, calls, nulls }; };
      const out = { briefcase: land('briefcase', W(2, 'gone') - 0.2, W(2, 'gone') + 1.5), pack: land('pack', W(10, 'flew'), W(10, 'flew') + 1.8) };
      SET.drop23 = orig; return out; });
    console.log('rig (QA): ' + JSON.stringify(q));
    const cueAt = id => ev.filter(e => e.id === id).map(e => e.t);
    for (const [k, id] of [['briefcase', 'case23'], ['pack', 'pack23']]) if (q[k] && q[k].land) console.log(`QA ${k} lands ${q[k].land} (let go ${q[k].t0}, fall ${q[k].fall} s): ${id} at ${cueAt(id).map(x => x.toFixed(3))} -> ${cueAt(id).some(x => Math.abs(x - q[k].land) < 0.06) ? 'OK' : 'CHECK'}`);
  }
  const cnt = id => ev.filter(e => e.id === id).length;
  console.log(`cut sounds: cut_hit ${cnt('cut_hit')}, cut_air ${cnt('cut_air')}, cutmute ${cnt('cutmute17')}; hard cuts ${r.cuts.filter(c => !c.dis).length}, dissolves ${r.cuts.filter(c => c.dis).length}`);
  const beds = ev.filter(e => e.id === 'amb').sort((a, b) => a.t - b.t).map(e => `${e.t.toFixed(2)}+${e.dur.toFixed(2)} ${e.kind}`); console.log('beds: ' + beds.join(' | '));
  const sch = ev.find(e => e.id === 'look23') || {}; for (const w of sch.mus || []) console.log(`music ${w[2].padEnd(8)} ${w[0].toFixed(3)} .. ${w[1].toFixed(3)}`); for (const w of sch.sw || []) console.log(`silence ${w[2]} ${w[0].toFixed(3)} .. ${w[1].toFixed(3)} = ${(w[1] - w[0]).toFixed(2)} s`);
  console.log(`events ${ev.length}, report ${r.rep.length}, missing words ${JSON.stringify(r.miss)}, act cues ignored ${r.ign}, cues.js ${r.ms} ms, page errors ${stats.errors}`);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
