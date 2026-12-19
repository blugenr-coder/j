// Automated model QA: geometry checks (src/model_qa_geo.py) + a turntable sheet next to an R6 avatar (web/model_qa.html).
//   node src/model_qa.js assets/gt_gold_car.glb [more.glb ...]      one or more GLBs
//   node src/model_qa.js --all gt_                                  every assets/gt_*.glb
//   options: --out build/qa  --pw 360 --ph 480  --no-render  --av assets/rbx/av2_daniel.glb  --avs 0.407
//            --view az,el,x,y,z,dist [--overlay]   one diagnostic close view (model space, three.js Y-up) instead of the sheet
//            --gate   FIX_PLAN C4: every style-rule WARN (metal, BLEND, double-sided, z-fight, floating, texel < 32 px/stud,
//                     grunge, UV stretch, < 16-sided rounds, degenerate tris, missing Grip, size) is a FAIL; writes
//                     assets/<name>.qa.json (verdict + sha1 of the GLB) for files in assets/
//            --look   render the sheet the way the video shows it: the engine's day look (web/lib/looks.js rig + the
//                     PMREM environment) with the runtime material normaliser applied
// Prints PASS/FAIL per model (+ the issues) and writes build/qa/<name>.json + <name>_sheet.jpg (4 angles, close-up, issue overlay).
// Exit code 1 if any model FAILs. Portable: Playwright with page.route (no server, no port). Heavy sets take ~10-30 s each.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const A = { _: [] }; for (let i = 2; i < process.argv.length; i++) { const a = process.argv[i];
  if (a.startsWith('--')) { const k = a.slice(2), v = process.argv[i + 1]; if (!v || v.startsWith('--') || ['gate', 'look', 'overlay', 'no-render'].includes(k)) A[k] = true; else { A[k] = v; i++; } } else A._.push(a); }
const OUT = path.resolve(A.out || path.join(ROOT, 'build', 'qa')); fs.mkdirSync(OUT, { recursive: true });
const AV = A.av || 'assets/rbx/av2_daniel.glb', AVS = A.avs || '0.407';
let files = A._.map(f => path.resolve(f));
if (A.all) files = files.concat(fs.readdirSync(path.join(ROOT, 'assets')).filter(f => f.startsWith(A.all) && f.endsWith('.glb')).sort().map(f => path.join(ROOT, 'assets', f)));
if (!files.length) { console.log('usage: node src/model_qa.js FILE.glb ... | --all PREFIX'); process.exit(2); }
const rel = f => path.relative(ROOT, f).split(path.sep).join('/');

(async () => {
  let browser = null, page = null, fails = 0; const table = [];
  if (!A['no-render']) {
    browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    page = await browser.newPage({ viewport: { width: 1200, height: 1100 } });
    page.on('pageerror', e => console.log('[pageerror]', e.message));
  }
  for (const f of files) {
    const name = path.basename(f, '.glb'), js = path.join(OUT, name + '.json');
    const py = spawnSync('python3', ['-I', path.join(__dirname, 'model_qa_geo.py'), f, '--json', js, '--avatar', path.join(ROOT, AV), '--av-scale', AVS, ...(A.gate ? ['--gate'] : [])], { encoding: 'utf8', maxBuffer: 64 << 20 });
    process.stdout.write(py.stdout); if (py.status !== 0 && py.status !== 1) { console.log(py.stderr); fails++; continue; }
    const qa = JSON.parse(fs.readFileSync(js, 'utf8')); if (qa.verdict === 'FAIL') fails++;
    if (A.gate && path.dirname(f) === path.join(ROOT, 'assets')) {
      const sha1 = require('crypto').createHash('sha1').update(fs.readFileSync(f)).digest('hex');
      fs.writeFileSync(path.join(ROOT, 'assets', name + '.qa.json'), JSON.stringify({ asset: name, verdict: qa.verdict, gate: true, sha1,
        fails: qa.issues.filter(i => i.sev === 'FAIL').map(i => i.kind), stats: qa.stats }, null, 1));
    }
    table.push([qa.verdict, name, qa.issues.filter(i => i.sev === 'FAIL').map(i => i.kind).join(','), qa.issues.filter(i => i.sev === 'WARN').map(i => i.kind).join(',')]);
    if (!page) continue;
    // serve ROOT read-only through page.route; the qa json lives in OUT (may be outside ROOT)
    await page.unroute('http://qa.local/**').catch(() => {});
    await page.route('http://qa.local/**', r => {
      const p = decodeURIComponent(new URL(r.request().url()).pathname);
      let fp = p === '/__qa.json' ? js : p === '/__model.glb' ? f : path.join(ROOT, p);
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) return r.fulfill({ status: 404, body: '' });
      const ct = fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.html') ? 'text/html' : fp.endsWith('.json') ? 'application/json' : 'application/octet-stream';
      r.fulfill({ body: fs.readFileSync(fp), contentType: ct });
    });
    const q = `name=${name}&glb=__model.glb&qa=__qa.json&av=${encodeURIComponent(AV)}&avs=${AVS}&pw=${A.pw || 360}&ph=${A.ph || 480}${A.view ? '&view=' + A.view : ''}${A.overlay ? '&overlay=1' : ''}${A.look ? '&look=1' : ''}`;
    // the page sits in /web/, so '../x' resolves to '/x'
    await page.goto(`http://qa.local/web/model_qa.html?${q}`);
    try { await page.waitForFunction('window.READY === true', null, { timeout: 300000, polling: 300 }); }
    catch (e) { console.log('  render timeout', name); continue; }
    const img = await page.evaluate(() => window.SHEET);
    const sp = path.join(OUT, name + '_sheet.jpg'); fs.writeFileSync(sp, Buffer.from(img, 'base64')); console.log('  sheet ->', sp);
  }
  if (browser) await browser.close();
  if (table.length > 1) { console.log('\nSUMMARY'); for (const [v, n, fl, wa] of table) console.log(`${v.padEnd(5)} ${n.padEnd(24)} FAIL[${fl}]  WARN[${wa}]`); }
  console.log(fails ? `\n${fails} model(s) FAIL` : '\nall PASS'); process.exit(fails ? 1 : 0);
})();
