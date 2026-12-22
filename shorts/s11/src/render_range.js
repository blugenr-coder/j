// Quick preview of a time range:  T0=0 T1=6 node src/render_range.js video 360 640 24
//   -> build/preview_frames.mp4 (silent) + build/preview_events.json (the whole film's cues) + build/preview.mp4 (with the
//      user's voice for that range). OUT=build/a1 writes build/a1_frames.mp4 / _events.json / .mp4 instead (one OUT per author).
//   node src/render_range.js stills [w h]   same as render.js stills (STILLS=dir, SHOTS=..., FRAC=...)
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const { openPage, ROOT } = require('./page.js');
process.chdir(ROOT);
const mode = process.argv[2] || 'video';
const W = +(process.argv[3] || 540), H = +(process.argv[4] || 960), FPS = +(process.argv[5] || 30);
const OUT = process.env.OUT || 'build/preview';
(async () => {
  const { browser, page, grab, stats } = await openPage(W, H, `&fps=${FPS}`);
  const timing = JSON.parse(fs.readFileSync('build/timing.json'));
  if (mode === 'stills') {
    const dir = process.env.STILLS || 'build/stills'; fs.mkdirSync(dir, { recursive: true });
    const only = process.env.SHOTS ? process.env.SHOTS.split(',').map(Number) : null, fr = +(process.env.FRAC || 0.5);
    for (let i = 0; i < timing.timing.length; i++) {
      if (only && !only.includes(i)) continue;
      const s = i ? timing.timing[i].start : 0, e = i + 1 < timing.timing.length ? timing.timing[i + 1].start : timing.total;
      fs.writeFileSync(`${dir}/shot${String(i).padStart(2, '0')}.jpg`, await grab(s + (e - s) * fr));
    }
  } else {
    const events = await page.evaluate('window.EVENTS'); const total = await page.evaluate('window.TOTAL');
    fs.writeFileSync(`${OUT}_events.json`, JSON.stringify({ total, events }, null, 1));
    const T0 = +(process.env.T0 || 0), T1 = Math.min(+(process.env.T1 || 6), total); const n = Math.ceil((T1 - T0) * FPS);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', `${OUT}_frames.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = 0; f < n; f++) {
      const buf = await grab(T0 + f / FPS);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 150 === 0) console.log(`frame ${f}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    // the user's voice under the same range (no music / sfx: run src/audio.py for those)
    execSync(`ffmpeg -y -v error -i ${OUT}_frames.mp4 -ss ${T0} -t ${T1 - T0} -i build/voice.wav -c:v copy -c:a aac -b:a 160k -shortest ${OUT}.mp4`);
    console.log(`-> ${OUT}.mp4  (${T0}-${T1} s, ${n} frames, total timeline ${total.toFixed(2)} s)`);
  }
  console.log(`page errors: ${stats.errors}  warnings: ${stats.warnings}`);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
