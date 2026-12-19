// node web/lab/gtsetsb/run.js shots.json outdir [W H]  -- portable (page.route, no port). shots.json = [{name, ...SHOT spec}]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const [SH, OUT, W = 270, H = 480] = [process.argv[2], process.argv[3], +(process.argv[4] || 270), +(process.argv[5] || 480)];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await b.newPage({ viewport: { width: W, height: H } });
  await page.route('http://gtb.local/**', r => { const fp = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!fs.existsSync(fp)) return r.fulfill({ status: 404 });
    r.fulfill({ body: fs.readFileSync(fp), contentType: fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://gtb.local/web/lab/gtsetsb/index.html?w=${W}&h=${H}`); await page.waitForFunction('window.READY === true');
  for (const S of JSON.parse(fs.readFileSync(SH, 'utf8'))) {
    const img = await page.evaluate(s => window.SHOT(s), S); fs.writeFileSync(`${OUT}/${S.name}.png`, Buffer.from(img, 'base64')); console.log(S.name);
  }
  await b.close();
})();
