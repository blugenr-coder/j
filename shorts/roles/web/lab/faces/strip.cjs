// node strip.cjs <test.json> <outdir>
// Serves /home/user/j/shorts/roles through page.route interception (no port; build/timing.json comes from hollow/build because
// roles/ has no narration yet), boots web/lab/faces/index.html at 270x480 and renders the frames a test asks for.
// test.json: { words: [[word, dur, gapAfter], ...] (synthetic line, starts at 1000 s), spk, setup (JS run per frame; T, i, lt are
//   in scope), label: 'dan,mia', t0, t1, n (frames), fps (if set: n = (t1 - t0) * fps), sheet: cols }
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), path = require('path');
const ROOT = '/home/user/j/shorts/roles', TIMING = '/home/user/j/shorts/hollow/build/timing.json';
const [spec, out] = process.argv.slice(2), T = JSON.parse(fs.readFileSync(spec, 'utf8'));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.otf': 'font/otf' };
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await br.newPage({ viewport: { width: 270, height: 480 } });
  page.on('pageerror', e => console.log('[pageerror]', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
  await page.route('http://lab.invalid/**', r => { const u = new URL(r.request().url()); let f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (u.pathname === '/build/timing.json') f = TIMING;
    if (!(f.startsWith(ROOT) || f === TIMING) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } }); });
  await page.goto('http://lab.invalid/web/lab/faces/index.html?w=270&h=480&lab=1&noev=1');
  await page.waitForFunction('window.READY === true', null, { timeout: 300000 });
  fs.mkdirSync(out, { recursive: true });
  const info = await page.evaluate(T => { let t = 1000; const words = T.words.map(([w, d, g]) => { const o = { w, s: t, e: t + d }; t += d + (g || 0.02); return o; });
    const i = window.FACELAB.line(words, T.spk); return { i, words }; }, T);
  console.log('line', info.i, info.words.map(w => `${w.w}@${(w.s - 1000).toFixed(2)}`).join(' '));
  const n = T.fps ? Math.round((T.t1 - T.t0) * T.fps) : T.n;
  for (let k = 0; k < n; k++) {
    const t = 1000 + T.t0 + (T.fps ? k / T.fps : (T.t1 - T.t0) * (n > 1 ? k / (n - 1) : 0));
    const b64 = await page.evaluate(([t, i, setup, label, st]) => { window.FACELAB.frame(t, i, setup, label, st); return document.getElementById('out').toDataURL('image/jpeg', 0.9).split(',')[1]; }, [t, info.i, T.setup, T.label || '', T.stage || 0]);
    fs.writeFileSync(`${out}/f_${String(k).padStart(3, '0')}.jpg`, Buffer.from(b64, 'base64'));
  }
  await br.close();
})();
