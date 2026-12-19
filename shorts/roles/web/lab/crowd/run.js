// node web/lab/crowd/run.js web/lab/crowd/tests/<test>.js [w h] : serves the repo through page.route (no port), runs the test in the lab page.
// The test file is the body of an async function (L = window.LAB, CR = the crowd module, snap(name) saves a PNG).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../..'), OUT = process.env.OUT || '/tmp/claude-0/s/949951425115/scratchpad/refv/eng_crowd';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.otf': 'font/otf', '.ttf': 'font/ttf', '.webp': 'image/webp' };
(async () => {
  const [test, w = 270, h = 480] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error' || m.text().startsWith('#')) console.log(m.text()); });
  await p.route('http://lab.test/**', async r => { const u = new URL(r.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } }); });
  await p.exposeFunction('saveImg', (name, data) => { fs.mkdirSync(path.dirname(path.join(OUT, name)), { recursive: true }); fs.writeFileSync(path.join(OUT, name), Buffer.from(data.split(',')[1], 'base64')); });
  await p.goto(`http://lab.test/web/lab/crowd/index.html?lab=1&noev=1&w=${w}&h=${h}`); await p.waitForFunction('window.READY', null, { timeout: 180000 });
  const common = path.join(__dirname, 'tests', 'common.js'); // camera/strip helpers, prepended to every test
  const body = (path.basename(test) !== 'common.js' && fs.existsSync(common) ? fs.readFileSync(common, 'utf8') + '\n' : '') + fs.readFileSync(test, 'utf8');
  const r = await p.evaluate(`(async () => { const L = window.LAB, CR = await import('/web/lib/crowd.js?' + Date.now());
    const snap = async n => window.saveImg(n, document.getElementById('out').toDataURL('image/png')); ${body} })()`);
  if (r !== undefined) console.log(JSON.stringify(r));
  await b.close();
})();
