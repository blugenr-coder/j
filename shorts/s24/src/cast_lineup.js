// Usage: node src/cast_lineup.js [out=build/cast_lineup.png] [names=daniel,dad,mayor,sophie,mom,friend]
// Renders web/cast_lineup.html (old av_* vs new av2_* main cast, faces painted from the meta_cast_v2.json face plan) to a PNG.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..');
(async () => {
  const [out = 'build/cast_lineup.png', names = 'daniel,dad,mayor,sophie,mom,friend'] = process.argv.slice(2);
  const W = 2400, H = 1600;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.route('http://preview.local/**', r => { const u = new URL(r.request().url()); const fp = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!fs.existsSync(fp)) return r.fulfill({ status: 404 }); const ct = fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.html') ? 'text/html' : fp.endsWith('.json') ? 'application/json' : fp.endsWith('.png') ? 'image/png' : 'application/octet-stream';
    r.fulfill({ body: fs.readFileSync(fp), contentType: ct }); });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
  await p.goto(`http://preview.local/web/cast_lineup.html?w=${W}&h=${H}&names=${names}`);
  await p.waitForFunction('window.READY', null, { timeout: 180000 });
  await p.screenshot({ path: path.resolve(ROOT, out) }); await b.close(); console.log('->', out);
})();
