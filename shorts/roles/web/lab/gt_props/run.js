// node web/lab/gt_props/run.js out.png "f=assets/gt_gold_car.glb&pose=DoorRR:ry:-1.2&cams=..."   (portable: page.route, no port)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary' };
(async () => {
  const [out, q] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1440, height: 640 } });
  await p.route('http://gtp.test/**', r => { const u = new URL(r.request().url()); const fp = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(fp), contentType: MIME[path.extname(fp)] || 'application/octet-stream' }); });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.text().startsWith('#')) console.log(m.text()); });
  await p.goto('http://gtp.test/web/lab/gt_props/index.html?' + q); await p.waitForFunction('window.READY', null, { timeout: 120000 });
  const info = await p.evaluate('window.INFO'); console.log(JSON.stringify({ size: info.size, min: info.min }));
  const vw = await p.evaluate('document.getElementById("c").width'); await p.setViewportSize({ width: vw, height: 640 });
  await p.screenshot({ path: out, clip: { x: 0, y: 0, width: vw, height: +(new URLSearchParams(q).get('h') || 640) } }); await b.close();
})();
