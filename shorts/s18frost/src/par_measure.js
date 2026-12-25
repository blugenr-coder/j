// Measures the render cost along the film for build/par_plan.json (the s16hug verify method), 540x960, ONE chromium.
//   node src/par_measure.js [STEP=2] -> build/par_measure.json, then python3 src/par_plan.py -> build/par_plan.json
// Fresh page; every STEP s: grab(t) first (first-visit cost, ignored), then the mean of the WARM grab(t+1/30), grab(t+2/30).
// Relative cost only (other CPU work on the machine shifts the absolute numbers).
const fs = require('fs'), os = require('os');
const { openPage, ROOT } = require('./page.js');
process.chdir(ROOT);
const STEP = +(process.argv[2] || 2);
(async () => {
  const { browser, grab, stats } = await openPage(540, 960, '&fps=30');
  const total = JSON.parse(fs.readFileSync('build/timing.json')).total;
  const warm = {}, first = {}, load0 = os.loadavg()[0];
  for (let t = 0; t < total; t += STEP) {
    let a = Date.now(); await grab(t); first[t] = Date.now() - a;
    a = Date.now(); await grab(t + 1 / 30); await grab(t + 2 / 30); warm[t] = Math.round((Date.now() - a) / 2);
    if (t % 20 === 0) console.log('t', t, 'warm ms', warm[t]);
  }
  fs.writeFileSync('build/par_measure.json', JSON.stringify({ total, step_s: STEP, warm, first, page_errors: stats.errors, load0, load1: os.loadavg()[0] }, null, 1));
  console.log(`-> build/par_measure.json  page errors: ${stats.errors}`); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
