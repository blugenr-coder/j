// node web/lab/camera/run.js <tests.js> <outdir> [W H] [only,names]
// Serves the repo through page.route interception (no port). Each test: { name, n (frames), fps, body: in-page JS source of
// function (L, f, t) that stages the frame (L = window.LAB) } -> <outdir>/<name>.mp4 + <name>_strip.jpg
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { spawn, execSync } = require('child_process');
const ROOT = '/home/user/j/shorts/roles';
const [TESTS, OUT, W = 270, H = 480, ONLY] = [path.resolve(process.argv[2]), process.argv[3], +(process.argv[4] || 270), +(process.argv[5] || 480), process.argv[6]];
const tests = require(TESTS).filter(t => !ONLY || ONLY.split(',').includes(t.name));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.route('http://cam.local/**', r => { const u = new URL(r.request().url()); let fp = path.join(ROOT, decodeURIComponent(u.pathname)); if (fp === ROOT + '/build/timing.json' && !fs.existsSync(fp)) fp = '/home/user/j/shorts/hollow/build/timing.json'; // read-only: the old story's timing, only so the lab copy boots
    if (!fs.existsSync(fp)) { console.log('404', fp); return r.fulfill({ status: 404 }); } const ct = fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.html') ? 'text/html' : fp.endsWith('.json') ? 'application/json' : 'application/octet-stream';
    r.fulfill({ body: fs.readFileSync(fp), contentType: ct }); });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  page.on('console', m => { if (!/GL Driver|GPU stall/.test(m.text()) && (m.type() === 'error' || m.type() === 'log')) console.log('[page]', m.text()); });
  await page.goto(`http://cam.local/web/lab/camera/index.html?w=${W}&h=${H}&lab=1&noev=1${process.env.CAMV2 ? '&camv2=1' : ''}`);
  await page.waitForFunction('window.READY === true', null, { timeout: 300000 });
  await page.evaluate(fs.readFileSync(__dirname + '/helpers.js', 'utf8'));
  for (const T of tests) {
    const fps = T.fps || 30, dir = `${OUT}/${T.name}_f`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    const t0 = Date.now(); let info = [];
    for (let f = 0; f < T.n; f++) {
      const r = await page.evaluate(([src, f, fps, raw]) => { const L = window.LAB, fn = eval('(' + src + ')'); let inf; if (raw) { window.renderFrame(raw + f / fps); } else L.frame(() => { inf = fn(L, f, f / fps); });
        window.dispatchEvent(new Event('x')); return { inf, img: document.getElementById('out').toDataURL('image/png').split(',')[1] }; }, [T.body.toString(), f, fps, T.raw || 0]);
      fs.writeFileSync(`${dir}/${String(f).padStart(4, '0')}.png`, Buffer.from(r.img, 'base64')); if (r.inf !== undefined) info.push(r.inf);
    }
    execSync(`ffmpeg -y -v error -framerate ${fps} -i ${dir}/%04d.png -c:v libx264 -crf 14 -pix_fmt yuv420p ${OUT}/${T.name}.mp4`);
    const k = Math.max(1, Math.floor(T.n / 8));
    execSync(`ffmpeg -y -v error -i ${OUT}/${T.name}.mp4 -vf "select='not(mod(n\\,${k}))',scale=135:240,tile=8x1" -frames:v 1 ${OUT}/${T.name}_strip.jpg`);
    if (info.length) fs.writeFileSync(`${OUT}/${T.name}_info.json`, JSON.stringify(info));
    console.log(T.name, T.n, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  await browser.close();
})();
