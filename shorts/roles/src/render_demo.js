// Portable renderer for web/index.html: serves the repo through Playwright page.route interception (no server, no port).
//   node src/render_demo.js [--demo] [--w 540 --h 960 --fps 30] [--t0 0 --t1 TOTAL] [--jobs 3] [--out build/demo.mp4]
//                           [--frames DIR] [--times 1.0,2.5,...] [--png]
// --demo renders the engine v2 demo reel (?demo=1). Without it the story renders (build/timing.json; if roles/build has none,
// the old cut's timing from ../hollow/build is served read-only so the old shots still boot).
// --times renders only those seconds as stills into --frames (and prints the frame times). --jobs splits the range over
// several browsers (each renders a contiguous block; the engine is stateless, so blocks are independent).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const A = {}; for (let i = 2; i < process.argv.length; i++) { const k = process.argv[i].replace(/^--/, ''); const v = process.argv[i + 1]; if (!v || v.startsWith('--')) A[k] = true; else { A[k] = v; i++; } }
const W = +(A.w || 540), H = +(A.h || 960), FPS = +(A.fps || 30), JOBS = +(A.jobs || 1);
const OUT = path.resolve(A.out || path.join(ROOT, 'build', A.demo ? 'demo.mp4' : 'story.mp4'));
const FR = path.resolve(A.frames || path.join(ROOT, 'build', 'frames_' + (A.demo ? 'demo' : 'story')));
const HOLLOW_TIMING = path.resolve(ROOT, '../hollow/build/timing.json');

async function openPage() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.route('http://engine.local/**', r => {
    const u = new URL(r.request().url()); let p = decodeURIComponent(u.pathname);
    let fp = p.startsWith('/hollow/') ? path.resolve(ROOT, '..', p.slice(1)) : path.join(ROOT, p.replace(/^\/roles\//, '/'));
    if (p === '/hollow/build/timing.json') fp = HOLLOW_TIMING;
    if (!fp.startsWith(path.resolve(ROOT, '..')) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) return r.fulfill({ status: 404, body: '' });
    const ct = fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.html') ? 'text/html' : fp.endsWith('.json') ? 'application/json' : fp.endsWith('.png') ? 'image/png' : fp.endsWith('.jpg') ? 'image/jpeg' : 'application/octet-stream';
    r.fulfill({ body: fs.readFileSync(fp), contentType: ct });
  });
  await page.addInitScript(() => window.addEventListener('unhandledrejection', e => console.error('unhandled: ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason))));
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  page.on('console', m => { if (m.type() === 'error' && !/GL Driver|GPU stall|404/.test(m.text())) console.log('[page]', m.text()); });
  // the page lives at /roles/web/ so that ../../hollow/... resolves to /hollow/...
  await page.goto(`http://engine.local/roles/web/index.html?w=${W}&h=${H}&noev=1${A.demo ? '&demo=1' : ''}${A.q ? '&' + A.q : ''}${A.probe ? '&lab=1' : ''}`);
  await page.waitForFunction('window.READY === true', null, { timeout: 600000, polling: 500 });
  return { browser, page };
}
async function shot(page, t, fmt) {
  return page.evaluate(([t, fmt]) => { const a = performance.now(); window.renderFrame(t); const ms = performance.now() - a;
    return { ms, img: document.getElementById('out').toDataURL(fmt === 'png' ? 'image/png' : 'image/jpeg', 0.94).split(',')[1] }; }, [t, fmt]);
}
(async () => {
  fs.mkdirSync(FR, { recursive: true });
  if (A.times) { // stills
    const { browser, page } = await openPage();
    await shot(page, 0.05, 'jpg'); // throwaway frame: the first render after boot uses a stale shadow map
    for (const t of String(A.times).split(',').map(Number)) {
      const r = await shot(page, t, 'png'); fs.writeFileSync(path.join(FR, `t_${t.toFixed(2)}.png`), Buffer.from(r.img, 'base64'));
      console.log(`t=${t.toFixed(2)} render ${(r.ms / 1000).toFixed(2)} s`);
      if (A.probe) console.log('  probe:', JSON.stringify(await page.evaluate(A.probe)));
    }
    await browser.close(); return;
  }
  const total = await (async () => { const { browser, page } = await openPage(); const T = await page.evaluate('window.TOTAL'); await browser.close(); return T; })();
  const t0 = +(A.t0 || 0), t1 = Math.min(+(A.t1 || total), total), n = Math.round((t1 - t0) * FPS);
  const fmt = A.png ? 'png' : 'jpg', ext = fmt === 'png' ? 'png' : 'jpg';
  const per = Math.ceil(n / JOBS), start = Date.now();
  console.log(`rendering ${n} frames (${t0}-${t1} s) at ${W}x${H} ${FPS} fps with ${JOBS} job(s)`);
  await Promise.all([...Array(JOBS).keys()].map(async j => {
    const a = j * per, b = Math.min(n, a + per); if (a >= b) return;
    const { browser, page } = await openPage(); await shot(page, t0 + a / FPS, fmt);
    let ms = 0;
    for (let f = a; f < b; f++) {
      const r = await shot(page, t0 + f / FPS, fmt); ms += r.ms;
      fs.writeFileSync(path.join(FR, `${String(f).padStart(5, '0')}.${ext}`), Buffer.from(r.img, 'base64'));
      if ((f - a) % 60 === 59) console.log(`job ${j}: ${f - a + 1}/${b - a} frames, ${(ms / (f - a + 1) / 1000).toFixed(2)} s/frame`);
    }
    await browser.close();
  }));
  execSync(`ffmpeg -y -v error -framerate ${FPS} -i ${FR}/%05d.${ext} -frames:v ${n} -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -movflags +faststart ${OUT}`);
  console.log(`wrote ${OUT} (${n} frames) in ${((Date.now() - start) / 1000).toFixed(0)} s`);
})();
