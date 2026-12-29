// s12 FIT CHECK runner (docs/MODELS_12.md section 11): opens the page in lab mode, runs web/test/fit12.js fitRun(E) on the
// scene graph (rest pose, no rendering) and prints the list of fit problems.
//   node src/fit12.js [out.json]          FIT_TOL=0.05  FIT_ONLY=<regexp on object labels>  FIT_RAW=1 (print every item)
// The printed list is filtered by web/test/fit12_ok.json (items that were checked and justified: see MODELS_12.md 11); the
// JSON keeps everything.
const fs = require('fs'), path = require('path');
const { openPage, ROOT } = require('./page.js');
process.chdir(ROOT);
(async () => {
  const { browser, page, stats } = await openPage(180, 320, '&lab=1');
  const R = await page.evaluate(async o => { const m = await import('/web/test/fit12.js?' + Date.now()); return m.fitRun(window.LAB.E, o); },
    { tol: process.env.FIT_TOL ? +process.env.FIT_TOL : undefined, only: process.env.FIT_ONLY || null });
  const out = process.argv[2] || 'build/fit12.json'; fs.writeFileSync(out, JSON.stringify(R, null, 1));
  const okf = path.join(ROOT, 'web/test/fit12_ok.json'); const OK = !process.env.FIT_RAW && fs.existsSync(okf) ? JSON.parse(fs.readFileSync(okf)) : {};
  const ok = (sec, s) => (OK[sec] || []).some(r => new RegExp(r.re).test(s));
  const show = (sec, items, fmt) => { const keep = items.filter(x => !ok(sec, fmt(x))); console.log(`\n== ${sec}: ${keep.length} open` + (items.length - keep.length ? ` (+${items.length - keep.length} justified)` : ''));
    keep.forEach(x => console.log('  ' + fmt(x))); return keep.length; };
  console.log(R.log.join('\n'));
  let n = 0;
  n += show('floating', R.floating, f => `${f.objs.join(' + ')}  pieces ${f.pieces} size ${f.size.toFixed(2)}  gap ${f.gap} to ${f.nearest}  at ${f.at}`);
  n += show('penetration', R.penetration, e => `${e.a}  INTO  ${e.b}  depth ${e.depth}  (${e.verts} verts, ${e.pieces} pieces)  at ${e.at}`);
  n += show('barkNearMiss', R.barkNearMiss, e => `${e.obj}  stops ${e.gap} short of  ${e.tree}  (piece ${e.size})  at ${e.at}`);
  n += show('support', R.support, e => `${e.obj}  ymin ${e.ymin}  gap median ${e.median} min ${e.min} max ${e.max}  nothing below ${e.nothingBelow}/${e.samples}`);
  n += show('ends', R.ends.filter(e => /NOTHING|no deck/.test(JSON.stringify(e)) || (typeof e.plankTopVsDeck === 'number' && Math.abs(e.plankTopVsDeck) > R.tol)), e => `${e.what}  ${JSON.stringify(e)}`);
  n += show('zfight', R.zfight, e => `${e.a} / ${e.b}  [${e.meshes}]  ${e.faces} faces${e.down === e.faces ? ' (all facing down)' : ''}  at ${e.at}`);
  console.log('\n== ground layers'); R.groundLayers.forEach(g => console.log('  ' + JSON.stringify(g)));
  console.log('\n== all ends'); R.ends.forEach(e => console.log('  ' + JSON.stringify(e)));
  console.log(`\nOPEN ITEMS: ${n}   page errors: ${stats.errors}`);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
