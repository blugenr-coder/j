// Usage: node src/crowd_lineup.js [out.png] [cols] [meta=assets/rbx/meta_crowd.json]
// Renders web/crowd_lineup.html (all crowd avatars in rows with painted faces) to a PNG.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..');
(async () => {
  const [out = 'build/crowd_lineup.png', cols = '12', meta = 'assets/rbx/meta_crowd.json'] = process.argv.slice(2);
  const W = 2400, H = 1500;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.route('http://preview.local/**', r => { const u = new URL(r.request().url()); const fp = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!fs.existsSync(fp)) return r.fulfill({ status: 404 }); const ct = fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.html') ? 'text/html' : fp.endsWith('.json') ? 'application/json' : fp.endsWith('.png') ? 'image/png' : 'application/octet-stream';
    r.fulfill({ body: fs.readFileSync(fp), contentType: ct }); });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
  await p.goto(`http://preview.local/web/crowd_lineup.html?cols=${cols}&w=${W}&h=${H}&meta=${encodeURIComponent(meta)}`);
  await p.waitForFunction('window.READY', null, { timeout: 180000 });
  await p.screenshot({ path: path.resolve(ROOT, out) }); await b.close(); console.log('->', out);
})();
