const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'); const path = require('path');
const ROOT = '/home/user/j/shorts/roles';
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 90, height: 160 } });
  await page.route('http://engine.local/**', r => {
    const u = new URL(r.request().url()); let p = decodeURIComponent(u.pathname);
    let fp = p.startsWith('/hollow/') ? path.resolve(ROOT, '..', p.slice(1)) : path.join(ROOT, p.replace(/^\/roles\//, '/'));
    if (!fp.startsWith(path.resolve(ROOT, '..')) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) return r.fulfill({ status: 404, body: '' });
    const ct = fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.html') ? 'text/html' : fp.endsWith('.json') ? 'application/json' : 'application/octet-stream';
    r.fulfill({ body: fs.readFileSync(fp), contentType: ct });
  });
  await page.goto(`http://engine.local/roles/web/index.html?w=90&h=160&noev=1&lab=1`);
  await page.waitForFunction('window.READY === true', null, { timeout: 900000, polling: 500 });
  const out = await page.evaluate(() => { const R = []; for (const k of Object.keys(window.SUBS)) { const s0 = window.shotStart(+k);
    for (const o of window.SUBS[k]) { const s = o.s, g = {}; for (const key of ['mv','tag','push','pan','roll','fov','fov1','zm','r','e','a','de','dy','ez','shake','auto']) { try { const v = s[key]; if (v !== undefined && typeof v !== 'function') g[key] = v; } catch (e) {} }
      g.hasL = !!Object.getOwnPropertyDescriptor(s, 'L'); g.hasP = s.P !== undefined; R.push({ line: +k, T0: +(s0 + o.t0).toFixed(3), T1: +(s0 + o.t1).toFixed(3), ...g }); } }
    return R; });
  fs.writeFileSync(process.argv[2], JSON.stringify(out)); await browser.close();
})();
