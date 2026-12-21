// Renders the three.js page in headless Chromium (single process: the FINAL render is this one).
//   node src/render.js stills [w h]      -> build/stills/shotNN.jpg (FRAC of every line, default the middle) + build/contact.jpg
//                                           SHOTS=3,4,5 renders only those lines; STILLS=dir writes there instead
//   node src/render.js video [w h fps]   -> build/frames.mp4 (silent), build/events.json (the sound cues for src/audio.py)
const { spawn, execSync } = require('child_process');
const fs = require('fs'), path = require('path');
const { openPage, ROOT } = require('./page.js');
process.chdir(ROOT);
const mode = process.argv[2] || 'stills';
const W = +(process.argv[3] || 540), H = +(process.argv[4] || 960), FPS = +(process.argv[5] || 30);
(async () => {
  const { browser, page, grab, stats } = await openPage(W, H, `&fps=${FPS}`);
  const timing = JSON.parse(fs.readFileSync('build/timing.json'));
  if (mode === 'stills') {
    const dir = process.env.STILLS || 'build/stills'; fs.mkdirSync(dir, { recursive: true });
    const only = process.env.SHOTS ? process.env.SHOTS.split(',').map(Number) : null;
    const fr = +(process.env.FRAC || 0.5);
    for (let i = 0; i < timing.timing.length; i++) {
      if (only && !only.includes(i)) continue;
      const s = i ? timing.timing[i].start : 0, e = i + 1 < timing.timing.length ? timing.timing[i + 1].start : timing.total;
      const t0 = Date.now(); fs.writeFileSync(`${dir}/shot${String(i).padStart(2, '0')}.jpg`, await grab(s + (e - s) * fr));
      if (i === 0) console.log('frame ms', Date.now() - t0);
    }
    if (!only) execSync(`ffmpeg -y -v error -pattern_type glob -i '${dir}/shot*.jpg' -vf "scale=180:320,tile=10x6" -frames:v 1 ${dir === 'build/stills' ? 'build/contact.jpg' : dir + '/contact.jpg'}`);
  } else {
    const events = await page.evaluate('window.EVENTS'); const total = await page.evaluate('window.TOTAL');
    fs.writeFileSync('build/events.json', JSON.stringify({ total, events }, null, 1));
    const n = Math.ceil(total * FPS);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', 'build/frames.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = 0; f < n; f++) {
      const buf = await grab(f / FPS);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 150 === 0) console.log(`frame ${f}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  console.log(`page errors: ${stats.errors}  warnings: ${stats.warnings}`);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
