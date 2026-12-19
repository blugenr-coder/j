// A/B stills: the shot as authored vs Roblox lens (fov 70, distance scaled to keep the subject size, zm 0 = pure dolly, roll 0)
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'); const path = require('path');
const ROOT = '/home/user/j/shorts/roles', OUT = process.argv[2], TIMES = process.argv[3].split(',').map(Number);
const W = 540, H = 960;
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.route('http://engine.local/**', r => {
    const u = new URL(r.request().url()); let p = decodeURIComponent(u.pathname);
    let fp = p.startsWith('/hollow/') ? path.resolve(ROOT, '..', p.slice(1)) : path.join(ROOT, p.replace(/^\/roles\//, '/'));
    if (!fp.startsWith(path.resolve(ROOT, '..')) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) return r.fulfill({ status: 404, body: '' });
    const ct = fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.html') ? 'text/html' : fp.endsWith('.json') ? 'application/json' : fp.endsWith('.png') ? 'image/png' : fp.endsWith('.jpg') ? 'image/jpeg' : 'application/octet-stream';
    r.fulfill({ body: fs.readFileSync(fp), contentType: ct });
  });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://engine.local/roles/web/index.html?w=${W}&h=${H}&noev=1&lab=1`);
  await page.waitForFunction('window.READY === true', null, { timeout: 900000, polling: 500 });
  const snap = async (t, mode) => page.evaluate(([t, mode]) => {
    const L = window.LAB; window.renderFrame(t); const o = L.CUR.sub; let info = null;
    if (o && mode) {
      const s = o.s, keep = { fov: s.fov, r: Object.getOwnPropertyDescriptor(s, 'r'), zm: s.zm, roll: s.roll, P: s.P, e: s.e };
      const f0 = s.fov ?? 46, f1 = 70, k = Math.tan(f0 * Math.PI / 360) / Math.tan(f1 * Math.PI / 360);
      s.fov = f1; s.zm = 0; s.roll = undefined;
      if (typeof s.r === 'number' && mode !== 'same') s.r = s.r * k;
      if (mode === 'eye' && typeof s.e === 'number') s.e = Math.max(s.e, 10);
      window.renderFrame(t);
      info = { mv: s.mv, f0, r0: keep.r && keep.r.value, e0: keep.e, cam: L.camera.position.toArray().map(x => +x.toFixed(2)), fov: +L.camera.fov.toFixed(1) };
      s.fov = keep.fov; s.zm = keep.zm; s.roll = keep.roll; s.e = keep.e; if (keep.r) Object.defineProperty(s, 'r', keep.r);
    } else if (o) info = { mv: o.s.mv, tag: o.s.tag, r: o.s.r, e: o.s.e, a: o.s.a, fov: +L.camera.fov.toFixed(1), cam: L.camera.position.toArray().map(x => +x.toFixed(2)) };
    return { info, img: document.getElementById('out').toDataURL('image/jpeg', 0.9).split(',')[1] };
  }, [t, mode]);
  await snap(0.05, null);
  for (const t of TIMES) for (const mode of [null, 'same']) {
    const r = await snap(t, mode); fs.writeFileSync(path.join(OUT, `t${t.toFixed(2)}_${mode || 'orig'}.jpg`), Buffer.from(r.img, 'base64'));
    console.log(t, mode || 'orig', JSON.stringify(r.info));
  }
  await browser.close();
})();
