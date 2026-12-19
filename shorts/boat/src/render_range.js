// Renders the three.js page in headless Chromium.
//   node src/render.js stills [w h]      -> build/stills/shotNN.png (middle of every shot) + contact sheet
//   node src/render.js video [w h fps]   -> build/preview_frames.mp4 (silent), build/preview_events.json
const { chromium } = require('playwright');
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const mode = process.argv[2] || 'stills';
const W = +(process.argv[3] || 540), H = +(process.argv[4] || 960), FPS = +(process.argv[5] || 30);
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '8124'], { cwd: __dirname + '/..', stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://localhost:8124/web/index.html?w=${W}&h=${H}`);
  await page.waitForFunction("window.READY === true", null, { timeout: 60000 });
  const grab = async t => {
    const b64 = await page.evaluate(t => { window.renderFrame(t); return document.getElementById('out').toDataURL('image/jpeg', 0.92).split(',')[1]; }, t);
    return Buffer.from(b64, 'base64');
  };
  fs.mkdirSync('build/stills', { recursive: true });
  const timing = JSON.parse(fs.readFileSync('build/timing.json'));
  if (mode === 'stills') {
    const only = process.env.SHOTS ? process.env.SHOTS.split(',').map(Number) : null;
    const fr = +(process.env.FRAC || 0.5);
    for (let i = 0; i < timing.timing.length; i++) {
      if (only && !only.includes(i)) continue;
      const s = i ? timing.timing[i].start : 0, e = i + 1 < timing.timing.length ? timing.timing[i + 1].start : timing.total;
      const t0 = Date.now(); fs.writeFileSync(`build/stills/shot${String(i).padStart(2, '0')}.jpg`, await grab(s + (e - s) * fr));
      if (i === 0) console.log('frame ms', Date.now() - t0);
    }
    if (!only) execSync(`ffmpeg -y -v error -pattern_type glob -i 'build/stills/shot*.jpg' -vf "scale=180:320,tile=11x3" -frames:v 1 build/contact.jpg`);
  } else {
    const events = await page.evaluate('window.EVENTS'); const total = await page.evaluate('window.TOTAL');
    fs.writeFileSync('build/preview_events.json', JSON.stringify({ total, events }, null, 1));
    const T0=+process.env.T0, T1=+process.env.T1; const n = Math.ceil((T1-T0) * FPS);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', 'build/preview_frames.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = 0; f < n; f++) {
      const buf = await grab(T0 + f / FPS);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 150 === 0) console.log(`frame ${f}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await browser.close(); srv.kill();
})();
