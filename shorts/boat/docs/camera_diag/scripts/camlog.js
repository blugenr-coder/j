// per shot (mid time): camera height, pitch, fov, distance, roll; main visible character's head: height, screen y (0 top..1 bottom), head size (frac of frame h)
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'); const path = require('path');
const ROOT = '/home/user/j/shorts/roles', OUT = process.argv[2], TIMES = JSON.parse(fs.readFileSync(process.argv[3]));
const W = 270, H = 480;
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
  await page.goto(`http://engine.local/roles/web/index.html?w=${W}&h=${H}&noev=1&lab=1`);
  await page.waitForFunction('window.READY === true', null, { timeout: 900000, polling: 500 });
  const res = [];
  for (const t of TIMES) {
    const r = await page.evaluate(t => {
      const L = window.LAB, T = L.THREE; window.renderFrame(t); const c = L.camera; c.updateMatrixWorld(true);
      const fwd = new T.Vector3(); c.getWorldDirection(fwd);
      const pitch = Math.asin(fwd.y) * 180 / Math.PI;
      // roll: angle of camera up vs the world-up projected on the image plane
      const up = new T.Vector3(0, 1, 0).applyQuaternion(c.quaternion), right = new T.Vector3(1, 0, 0).applyQuaternion(c.quaternion);
      const roll = Math.atan2(-right.y, up.y) * 180 / Math.PI;
      const heads = [];
      for (const id in L.CH) { const ch = L.CH[id]; if (!ch.g.visible || !ch.P || !ch.P.Head) continue;
        const hp = ch.P.Head.getWorldPosition(new T.Vector3()); const v = hp.clone().project(c);
        if (v.z > 1 || Math.abs(v.x) > 1.05 || v.y < -1.1 || v.y > 1.3) continue;
        const d = hp.distanceTo(c.position); const hh = ch.sc * 1.2; // approx head height in world
        const top = hp.clone().add(new T.Vector3(0, 0.5 * hh, 0)).project(c), bot = hp.clone().add(new T.Vector3(0, -0.5 * hh, 0)).project(c);
        const feet = ch.g.position.clone().project(c);
        heads.push({ id, d: +d.toFixed(2), hy: +hp.y.toFixed(2), gy: +ch.g.position.y.toFixed(2), sy: +((1 - v.y) / 2).toFixed(3), sx: +((v.x + 1) / 2).toFixed(3), hs: +(Math.abs(top.y - bot.y) / 2).toFixed(3), fy: +((1 - feet.y) / 2).toFixed(3) });
      }
      heads.sort((a, b) => b.hs - a.hs);
      const o = L.CUR.sub;
      return { t, cy: +c.position.y.toFixed(2), pitch: +pitch.toFixed(1), roll: +roll.toFixed(1), fov: +c.fov.toFixed(1), mv: o && o.s.mv || 'push', tag: o && o.s.tag, line: L.CUR.i, heads: heads.slice(0, 3) };
    }, t);
    res.push(r);
  }
  fs.writeFileSync(OUT, JSON.stringify(res));
  await browser.close();
})();
