// Usage: node src/preview.js assets/<model>.glb out.png [scale] [focusX,focusY,focusZ]
// Renders front / 3-4 / close-up views (three.js coords, Y up) with a 2.4-tall reference box; prints size + node names.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..');
(async () => {
  const [f, out, sc = 1, focus = ''] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1440, height: 640 } });
  await p.route('http://preview.local/**', r => { const u = new URL(r.request().url()); const fp = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!fs.existsSync(fp)) return r.fulfill({ status: 404 }); const ct = fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.html') ? 'text/html' : 'application/octet-stream';
    r.fulfill({ body: fs.readFileSync(fp), contentType: ct }); });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(`http://preview.local/web/preview.html?f=${encodeURIComponent(f)}&s=${sc}&focus=${focus}`); await p.waitForFunction('window.READY', null, { timeout: 90000 });
  console.log(JSON.stringify(await p.evaluate('window.INFO'))); await p.screenshot({ path: out }); await b.close();
})();
