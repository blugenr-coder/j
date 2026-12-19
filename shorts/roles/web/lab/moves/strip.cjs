// node strip.cjs <test> <t0> <t1> <nframes> <outdir> [dump]
// Serves the project via page.route interception (no port), renders frames at 270x480 as JPEGs.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), path = require('path');
const ROOT = '/home/user/j/shorts/roles';
const [test, a, b, n, out, dump] = process.argv.slice(2);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.otf': 'font/otf' };
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await br.newPage({ viewport: { width: 270, height: 480 } });
  page.on('pageerror', e => console.log('[pageerror]', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
  await page.route('http://lab.invalid/**', r => { const u = new URL(r.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } }); });
  await page.goto(`http://lab.invalid/web/lab/moves/test.html?test=${test}&w=270&h=480`);
  await page.waitForFunction('window.READY === true || window.ERR', null, { timeout: 120000 });
  const err = await page.evaluate('window.ERR'); if (err) { console.log(err); process.exit(1); }
  if (dump) console.log(await page.evaluate('window.DUMP()'));
  fs.mkdirSync(out, { recursive: true });
  const N = +n;
  for (let i = 0; i < N; i++) {
    const t = +a + (+b - +a) * (N > 1 ? i / (N - 1) : 0);
    const b64 = await page.evaluate(t => { window.renderFrame(t); return document.getElementById('out').toDataURL('image/jpeg', 0.9).split(',')[1]; }, t);
    fs.writeFileSync(`${out}/${test}_${String(i).padStart(3, '0')}.jpg`, Buffer.from(b64, 'base64'));
  }
  await br.close();
})();
