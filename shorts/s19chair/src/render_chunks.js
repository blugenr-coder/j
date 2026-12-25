// Resumable parallel final render: each PAR_PLAN lane is split into CH chunks; a chunk with a .done marker is skipped,
// so a container restart only loses the chunks in flight. Chunks reuse render_par.js workers (byte-identical frames).
//   PAR_PLAN=build/par_plan.json node src/render_chunks.js 1080 1920 30 [CH=4]
const { spawn, execSync } = require('child_process'); const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'); process.chdir(ROOT);
const [W, H, FPS] = [process.argv[2] || 1080, process.argv[3] || 1920, process.argv[4] || 30]; const CH = +(process.argv[5] || 4);
const OUT = 'build/chunks'; fs.mkdirSync(OUT, { recursive: true });
const R = JSON.parse(fs.readFileSync(process.env.PAR_PLAN || 'build/par_plan.json')).ranges;
const lanes = R.map(([a, b]) => { const per = Math.ceil((b - a) / CH), c = []; for (let x = a; x < b; x += per) c.push([x, Math.min(b, x + per)]); return c; });
const all = lanes.flat(); const name = ([a]) => `${OUT}/c${String(a).padStart(5, '0')}`;
const run = ([a, b]) => new Promise((res, rej) => {
  if (fs.existsSync(name([a]) + '.done')) { console.log(`[skip ${a}-${b}]`); return res(); }
  const env = { ...process.env, PAR_WORKER: `${a},${b}`, PAR_OUT: name([a]) + '.mp4', ...(a === 0 ? { PAR_EVENTS: 'build/events.json' } : {}) };
  const p = spawn(process.execPath, ['src/render_par.js', W, H, FPS, 3], { env, stdio: 'inherit' });
  p.on('close', c => { if (c === 0) { fs.writeFileSync(name([a]) + '.done', ''); res(); } else rej(new Error(`chunk ${a} exit ${c}`)); });
});
const t0 = Date.now();
Promise.all(lanes.map(async l => { for (const c of l) await run(c); })).then(() => {
  fs.writeFileSync(`${OUT}/list.txt`, all.map(c => `file '${path.basename(name(c))}.mp4'`).join('\n') + '\n');
  execSync(`ffmpeg -y -v error -f concat -safe 0 -i ${OUT}/list.txt -c copy build/frames.mp4`);
  console.log(`-> build/frames.mp4  ${all.length} chunks  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}).catch(e => { console.error(e); process.exit(1); });
