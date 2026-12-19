// Usage: node src/look_lineup.js <specs.json> <outdir>
// Renders src/look/lineup.html panels (docs/LOOK_CHARS.md section 6). Portable: Playwright + page.route, no server, no port.
// specs.json = { "<name>": { w, h, fov, cam, look, bg, chars: [{ av, x, face, skin, scale, hide, flatten, hue, pose }] }, ... }
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..');
(async () => {
  const [specFile, out = 'build/look'] = process.argv.slice(2); const specs = JSON.parse(fs.readFileSync(specFile, 'utf8')); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  await p.route('http://look.local/**', r => { const u = new URL(r.request().url()); const fp = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) return r.fulfill({ status: 404, body: '' });
    const ct = fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.html') ? 'text/html' : fp.endsWith('.json') ? 'application/json' : fp.endsWith('.png') ? 'image/png' : 'application/octet-stream';
    r.fulfill({ body: fs.readFileSync(fp), contentType: ct }); });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && !/GL Driver|GPU stall/.test(m.text()) && console.log('CONSOLE', m.text()));
  await p.goto('http://look.local/src/look/lineup.html'); await p.waitForFunction('window.READY', null, { timeout: 180000 });
  for (const [name, spec] of Object.entries(specs)) {
    const url = await p.evaluate(s => window.panel(s), spec); fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(url.split(',')[1], 'base64')); console.log('->', path.join(out, name + '.png'));
  }
  await b.close();
})();
