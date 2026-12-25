// PARALLEL final render, byte-identical to src/render.js video (proved on s11: a chunk started at 60 s == the same frames
// rendered from 0, 60/60 identical JPEGs). Each worker renders GLOBAL frames f = a..b-1 with grab(f / FPS) exactly like
// render.js, encodes them with the same x264 settings, then the chunks are joined with the concat demuxer (no re-encode).
//   node src/render_par.js [w h fps] [K]     -> build/frames.mp4 + build/events.json (same outputs as render.js video)
//   env PAR_PLAN=build/par_plan.json: use its measured-cost ranges (K = their count)
//   env PAR_TEST="a,b": render only global frames a..b-1 per worker split (for checks), OUTDIR=build/par
const { spawn, execSync } = require('child_process');
// s19 verify: the film's frame count follows the engine's TOTAL = max(timing total, last word end + CAM.tail) (web/story/sets.js
// CAM.tail 1.7: the black + the 1 s SCRAPE over black), not the bare timing.json total (that cut the end scrape)
const FILM_TAIL = 1.7;
function filmTotal(tm) { const lw = tm.timing[tm.timing.length - 1], we = lw.words && lw.words.length ? lw.words[lw.words.length - 1].e : lw.end; return Math.max(tm.total, we + FILM_TAIL); }
const fs = require('fs'), path = require('path');
const { openPage, ROOT } = require('./page.js');
process.chdir(ROOT);
const W = +(process.argv[2] || 1080), H = +(process.argv[3] || 1920), FPS = +(process.argv[4] || 30), K = +(process.argv[5] || 3);
const OUTDIR = process.env.OUTDIR || 'build/par';
if (process.env.PAR_WORKER) {   // ---- worker: frames [a, b)
  const [a, b] = process.env.PAR_WORKER.split(',').map(Number), out = process.env.PAR_OUT;
  (async () => {
    const { browser, page, grab, stats } = await openPage(W, H, `&fps=${FPS}`);
    if (process.env.PAR_EVENTS) { const events = await page.evaluate('window.EVENTS'), total = await page.evaluate('window.TOTAL'); fs.writeFileSync(process.env.PAR_EVENTS, JSON.stringify({ total, events }, null, 1)); }
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    // s17 verify: a FRESH page's first frame can differ from the same frame rendered in sequence (frame 2721 of #17: the bus-stop
    // light pool missing on the first grab), so a worker first renders the WARM (PAR_WARM, default 2) frames before its range and
    // throws them away: its frame a then matches src/render.js byte for byte. Frame 0 has no frames before it (same as render.js).
    for (let f = Math.max(0, a - +(process.env.PAR_WARM ?? 2)); f < a; f++) await grab(f / FPS);
    const t0 = Date.now();
    for (let f = a; f < b; f++) {
      const buf = await grab(f / FPS);
      if (process.env.PAR_JPG) fs.writeFileSync(`${process.env.PAR_JPG}/f${String(f).padStart(5, '0')}.jpg`, buf);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - a) % 150 === 0) console.log(`[w ${a}-${b}] frame ${f - a}/${b - a}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log(`[w ${a}-${b}] done ${((Date.now() - t0) / 1000).toFixed(0)}s page errors: ${stats.errors}`);
    await browser.close(); process.exit(stats.errors ? 2 : 0);
  })().catch(e => { console.error(e); process.exit(1); });
} else {                         // ---- coordinator
  fs.mkdirSync(OUTDIR, { recursive: true });
  const total = filmTotal(JSON.parse(fs.readFileSync('build/timing.json')));
  let A = 0, Bn = Math.ceil(total * FPS);           // same frame count as render.js
  if (process.env.PAR_TEST) [A, Bn] = process.env.PAR_TEST.split(',').map(Number);
  const per = Math.ceil((Bn - A) / K), parts = [];
  for (let k = 0; k < K; k++) { const a = A + k * per, b = Math.min(Bn, a + per); if (a < b) parts.push([a, b]); }
  // PAR_PLAN=build/par_plan.json: the measured-cost ranges instead of equal frame counts (they must tile A..Bn exactly)
  if (process.env.PAR_PLAN && !process.env.PAR_TEST) { const R = JSON.parse(fs.readFileSync(process.env.PAR_PLAN)).ranges;
    if (R[0][0] !== A || R[R.length - 1][1] !== Bn || R.some((r, i) => i && r[0] !== R[i - 1][1])) throw new Error(`PAR_PLAN ranges do not tile 0..${Bn}`);
    parts.length = 0; parts.push(...R); }
  const t0 = Date.now();
  Promise.all(parts.map(([a, b], k) => new Promise((res, rej) => {
    const env = { ...process.env, PAR_WORKER: `${a},${b}`, PAR_OUT: `${OUTDIR}/part${k}.mp4`, ...(k === 0 && !process.env.PAR_TEST ? { PAR_EVENTS: 'build/events.json' } : {}) };
    const p = spawn(process.execPath, [__filename, W, H, FPS, K], { env, stdio: 'inherit' });
    p.on('close', c => c === 0 ? res() : rej(new Error(`worker ${k} exit ${c}`)));
  }))).then(() => {
    fs.writeFileSync(`${OUTDIR}/list.txt`, parts.map((_, k) => `file 'part${k}.mp4'`).join('\n') + '\n');
    const dst = process.env.PAR_TEST ? `${OUTDIR}/test_frames.mp4` : 'build/frames.mp4';
    execSync(`ffmpeg -y -v error -f concat -safe 0 -i ${OUTDIR}/list.txt -c copy ${dst}`);
    console.log(`-> ${dst}  ${parts.length} workers  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }).catch(e => { console.error(e); process.exit(1); });
}
