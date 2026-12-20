// Usage: node src/bt_cast_lineup.js [out=build/bt_cast_lineup.png] [query=mode=cast] [WxH=2400x1600]
// Renders web/bt_cast_lineup.html (video #5 cast, web/lib/bt_cast.js) to a PNG. Portable: files are served through page.route
// (no server, no fixed port). Candidate bases: node src/bt_cast_lineup.js out.png "mode=hair&cands=av_crowd_03:hair,av_ben:hair"
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..');
(async () => {
  const [out = 'build/bt_cast_lineup.png', query = 'mode=cast', size = '2400x1600'] = process.argv.slice(2);
  const [W, H] = size.split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.route('http://preview.local/**', r => { const u = new URL(r.request().url()); const fp = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!fs.existsSync(fp)) return r.fulfill({ status: 404 }); const ct = fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.html') ? 'text/html' : fp.endsWith('.json') ? 'application/json' : fp.endsWith('.png') ? 'image/png' : 'application/octet-stream';
    r.fulfill({ body: fs.readFileSync(fp), contentType: ct }); });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => ['error', 'warning'].includes(m.type()) && console.log('CONSOLE', m.text()));
  await p.goto(`http://preview.local/web/bt_cast_lineup.html?w=${W}&h=${H}&${query}`);
  await p.waitForFunction('window.READY', null, { timeout: 240000 });
  await p.screenshot({ path: path.resolve(ROOT, out) }); await b.close(); console.log('->', out);
})();
