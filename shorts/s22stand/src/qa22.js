// s22 AUTOMATED QA (docs/QA_22.md). One page boot (~3 min), then probes over a time range. Never renders a film frame to disk and
// never changes one: it opens the page with ?qa=1 (window.LAB) and loads web/qa22probe.js into it.
//
//   LINES=18-21 node src/qa22.js                 geometry probes every STEP s over lines 18..21 + the pose-snap check on every frame
//   T0=60 T1=64 STEP=0.25 node src/qa22.js       the same over a time range
//   IMG=1 LINES=18-21 node src/qa22.js           + renders every frame of the range (360x640) for the flash + overexposure checks
//   VIDEO=build/a3_frames.mp4 VT0=60 node src/qa22.js   the flash + overexposure checks on a clip made by render_range.js (VT0 = the
//                                                clip's first frame time on the film timeline; no extra rendering)
//   OUT=build/qa22/l18_21   where qa.json + qa.txt go (default build/qa22/<T0>_<T1>)
//   TEST=roots22 / FIX22=0 pass through (src/page.js) to probe a test scene or the BEFORE state.
// Checks (thresholds in QA22.CFG / below, all overridable by env: OVERLAP GAP SINK SNAP_ROT SNAP_POS FLASH CLIP):
//   overlap   people vs people, part boxes (SAT) deeper than 5 cm, lasting > 2 frames (qaAllow22 whitelists an intended touch)
//   limb      an arm / leg through the own torso / head / other limbs (cast12 selfClash tolerance), > 2 frames
//   prop      a person vs a moving prop (userData.qaProp; its holder's arms excepted), deeper than 5 cm, > 2 frames
//   float / sink   feet (or the seat / lying body / back on a board: SET.qaState22) more than 3 cm off / into the surface below,
//             float lasting >= 4 frames (a run's flight phase is shorter), sink >= 2 frames; resting props (userData.qaRest) too
//   cam-inside / near-clip / cam-outside-room   the lens inside a mesh, a mesh across the near plane, outside the room bounds
//             (SET.qaRoom22, or open sides) in an indoor look: > 1 frame
//   r6        head yaw past the clamp, a torso bend > 0.9 rad shot head-on
//   snap      a joint turning > SNAP_ROT (0.7 rad) or a body / prop jumping > SNAP_POS (0.5 m) between two frames of the SAME sub-shot
//   flash     a rendered frame (or two) differing sharply from both neighbours that match each other (shakes / stings whitelisted)
//   overexp   > 15 % of the pixels clipped white (all channels >= 250)
//   autofix   (info) cast22's arm net had to pull an arm out of a body: fix the hand target at its source
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const { openPage, ROOT } = require('./page.js');
process.chdir(ROOT);
const env = process.env, num = (k, d) => (env[k] !== undefined ? +env[k] : d);
const FPS = num('FPS', 30), STEP = num('STEP', 0.25), DT = 1 / FPS;
const CFG = { overlap: num('OVERLAP', 0.05), prop: num('OVERLAP', 0.05), gap: num('GAP', 0.03), sink: num('SINK', 0.03) };
const MIN = { overlap: 3, limb: 3, prop: 3, float: 4, sink: 2, 'cam-inside': 2, 'near-clip': 2, 'cam-outside-room': 2, r6: 2 };
const SNAP_ROT = num('SNAP_ROT', 0.7), SNAP_POS = num('SNAP_POS', 0.5), FLASH = num('FLASH', 18), CLIP = num('CLIP', 0.15);
const W = 360, H = 640;
(async () => {
  const t00 = Date.now(); process.env.QA = '1';
  const { browser, page, stats } = await openPage(W, H, `&fps=${FPS}`);
  await page.evaluate(() => import('http://s8.local/web/qa22probe.js'));
  const meta = await page.evaluate(() => window.QA22.meta());
  let T0 = num('T0', 0), T1 = num('T1', Math.min(meta.total, 6));
  if (env.LINES) { const [a, b] = env.LINES.split('-').map(Number); T0 = meta.starts[a]; T1 = (b ?? a) + 1 < meta.starts.length ? meta.starts[(b ?? a) + 1] : meta.total; }
  T1 = Math.min(T1, meta.total);
  const OUT = env.OUT || `build/qa22/${T0.toFixed(2)}_${T1.toFixed(2)}`; fs.mkdirSync(OUT, { recursive: true });
  const fr = t => Math.round(t * FPS), tf = f => +(f / FPS).toFixed(4);
  const f0 = fr(T0), f1 = Math.max(f0, fr(T1) - 1);
  console.log(`QA22 ${T0.toFixed(2)}-${T1.toFixed(2)} s (frames ${f0}-${f1}), step ${STEP} s${env.FIX22 === '0' ? '  [FIX22=0: the BEFORE state]' : ''}${env.TEST ? '  [TEST=' + env.TEST + ']' : ''}`);
  const probe = async f => page.evaluate(([t, cfg]) => window.QA22.probe(t, { cfg }), [tf(f), CFG]);
  // ---- geometry: coarse samples, then every issue's run measured frame by frame around its sample
  const cache = new Map(); const P = async f => { if (!cache.has(f)) cache.set(f, await probe(f)); return cache.get(f); };
  const stepF = Math.max(1, Math.round(STEP * FPS)), runs = [], info = new Map();
  for (let f = f0; f <= f1; f += stepF) {
    const r = await P(f);
    for (const x of r.info) { const k = x.key; const o = info.get(k) || { ...x, frames: 0, t0: r.t, t1: r.t }; o.frames++; o.t1 = r.t; info.set(k, o); }
    for (const is of r.issues) {
      if (runs.some(R => R.key === is.key && f >= R.f0 && f <= R.f1)) continue;
      let dmax = is.d || 0; const has = async g => { const q = await P(g); const m = q.issues.find(x => x.key === is.key); if (m) dmax = Math.max(dmax, m.d || 0); return !!m; };
      // the same issue's run from the previous sample: extend it frame by frame if it is unbroken up to here
      const R0 = runs.filter(R => R.key === is.key && R.f1 >= f - 2 * stepF).pop();
      if (R0) { let b = R0.f1; while (b + 1 <= f1 && b + 1 - f <= 2 * stepF && await has(b + 1)) b++;
        if (b >= f) { R0.f1 = b; R0.t1 = tf(b + 1); R0.frames = b - R0.f0 + 1; R0.d = Math.max(R0.d, +(+dmax).toFixed(3)); R0.flagged = R0.frames >= R0.need; continue; } }
      // a new run: grown both ways, one frame at a time (inside the range), while the same issue key is present
      let a = f, b = f;
      while (a - 1 >= f0 && f - (a - 1) <= 2 * stepF && await has(a - 1)) a--;
      while (b + 1 <= f1 && (b + 1) - f <= 2 * stepF && await has(b + 1)) b++;
      const n = b - a + 1, need = MIN[is.kind] || 2;
      runs.push({ kind: is.kind, key: is.key, f0: a, f1: b, t0: tf(a), t1: tf(b + 1), line: r.i, frames: n, d: +(+dmax).toFixed(3), flagged: n >= need, need, parts: is.parts });
    }
    if ((f - f0) % (stepF * 40) === 0) console.log(`  t ${tf(f).toFixed(2)}  probes ${cache.size}  ${((Date.now() - t00) / 1000).toFixed(0)} s`);
  }
  // ---- snaps: every frame (stage only)
  const snaps = []; let prev = null;
  for (let f = f0; f <= f1; f++) { const r = await page.evaluate(t => window.QA22.pose(t), tf(f));
    if (prev && prev.i === r.i && prev.k === r.k) {
      for (const [id, a] of Object.entries(r.ch)) { const b = prev.ch[id]; if (!b) continue;
        const dp = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); let worst = 0, wj = '';
        const J = ['root', 'Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
        for (let j = 0; j < 7; j++) { const o = 3 + 4 * j; const d = Math.abs(a[o] * b[o] + a[o + 1] * b[o + 1] + a[o + 2] * b[o + 2] + a[o + 3] * b[o + 3]); const ang = 2 * Math.acos(Math.min(1, d)); if (ang > worst) { worst = ang; wj = J[j]; } }
        if (worst > SNAP_ROT || dp > SNAP_POS) snaps.push({ kind: 'snap', key: `snap ${id}${worst > SNAP_ROT ? '.' + wj : ''}`, t0: prev.t, t1: r.t, line: r.i, rot: +worst.toFixed(3), pos: +dp.toFixed(3), flagged: true }); }
      for (const [n, a] of Object.entries(r.props)) { const b = prev.props[n]; if (!b) continue; const dp = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        if (dp > SNAP_POS) snaps.push({ kind: 'snap', key: `snap prop:${n}`, t0: prev.t, t1: r.t, line: r.i, pos: +dp.toFixed(3), flagged: true }); } }
    prev = r; }
  // ---- images: flash + overexposure (rendered here with IMG=1, or read from VIDEO)
  let frames = null;
  if (env.IMG === '1') { frames = []; for (let f = f0; f <= f1; f++) { const r = await page.evaluate(t => window.QA22.img(t), tf(f)); frames.push({ t: r.t, i: r.i, luma: r.luma, clip: r.clip, g: Buffer.from(r.g, 'base64') });
      if ((f - f0) % 60 === 0) console.log(`  img ${r.t.toFixed(2)}  ${((Date.now() - t00) / 1000).toFixed(0)} s`); } }
  else if (env.VIDEO) { const VT0 = num('VT0', T0); const raw = execSync(`ffmpeg -v error -i ${env.VIDEO} -vf scale=90:160 -f rawvideo -pix_fmt gray -`, { maxBuffer: 1 << 30 });
    const big = execSync(`ffmpeg -v error -i ${env.VIDEO} -vf scale=270:480 -f rawvideo -pix_fmt rgb24 -`, { maxBuffer: 1 << 31 });
    const n = raw.length / (90 * 160), nb = 270 * 480 * 3; frames = [];
    for (let q = 0; q < n; q++) { const g = raw.subarray(q * 14400, (q + 1) * 14400); let clip = 0, sum = 0; const B = big.subarray(q * nb, (q + 1) * nb);
      for (let p = 0; p < B.length; p += 3) { sum += 0.2126 * B[p] + 0.7152 * B[p + 1] + 0.0722 * B[p + 2]; if (B[p] >= 250 && B[p + 1] >= 250 && B[p + 2] >= 250) clip++; }
      const t = +(VT0 + q / FPS).toFixed(4); frames.push({ t, i: null, luma: +(sum / (nb / 3)).toFixed(1), clip: +(clip / (nb / 3)).toFixed(4), g }); } }
  const flashes = [], overexp = [];
  if (frames) {
    const d = (a, b) => { let s = 0; for (let q = 0; q < a.length; q++) s += Math.abs(a[q] - b[q]); return s / a.length; };
    const okWin = t => meta.shakes.some(T => t >= T - DT && t <= T + (meta.shakeFrames + 1) * DT) || meta.stings.some(T => Math.abs(t - T) < 3 * DT)
      || (env.FLASH_OK || '').split(',').filter(Boolean).some(w => { const [a, b] = w.split('-').map(Number); return t >= a && t <= b; });
    for (let q = 1; q + 1 < frames.length; q++) { const A = frames[q - 1], B = frames[q], C = frames[q + 1];
      const ab = d(A.g, B.g), bc = d(B.g, C.g), ac = d(A.g, C.g);
      if (ab > FLASH && bc > FLASH && ac < 0.5 * Math.min(ab, bc)) flashes.push({ kind: 'flash', key: `flash 1f @${B.t}`, t0: B.t, t1: +(B.t + DT).toFixed(4), d: +Math.min(ab, bc).toFixed(1), back: +ac.toFixed(1), flagged: !okWin(B.t), note: okWin(B.t) ? 'whitelisted (shake / sting)' : '' });
      if (q + 2 < frames.length) { const D = frames[q + 2], bc2 = d(B.g, C.g), cd = d(C.g, D.g), ad = d(A.g, D.g);
        if (ab > FLASH && cd > FLASH && bc2 < 0.5 * Math.min(ab, cd) && ad < 0.5 * Math.min(ab, cd) && !(bc > FLASH && ac < 0.5 * Math.min(ab, bc)))
          flashes.push({ kind: 'flash', key: `flash 2f @${B.t}`, t0: B.t, t1: +(C.t + DT).toFixed(4), d: +Math.min(ab, cd).toFixed(1), back: +ad.toFixed(1), flagged: !okWin(B.t) }); } }
    let run = null; for (const F of frames) { if (F.clip > CLIP) { if (run) { run.t1 = +(F.t + DT).toFixed(4); run.frames++; run.d = Math.max(run.d, F.clip); } else run = { kind: 'overexp', key: `overexp @${F.t}`, t0: F.t, t1: +(F.t + DT).toFixed(4), frames: 1, d: F.clip, flagged: true }; }
      else if (run) { overexp.push(run); run = null; } } if (run) overexp.push(run);
  }
  // ---- report
  const all = [...runs, ...snaps, ...flashes, ...overexp].sort((a, b) => a.t0 - b.t0);
  const flagged = all.filter(x => x.flagged), lineOf = t => { let i = 0; while (i + 1 < meta.starts.length && meta.starts[i + 1] <= t) i++; return i; };
  const out = { range: [T0, T1], fps: FPS, step: STEP, fix22: env.FIX22 !== '0', test: env.TEST || null, probes: cache.size, cfg: { ...CFG, MIN, SNAP_ROT, SNAP_POS, FLASH, CLIP },
    flagged, below: all.filter(x => !x.flagged), info: [...info.values()], frames: frames ? frames.map(F => ({ t: F.t, luma: F.luma, clip: F.clip })) : null, pageErrors: stats.errors };
  fs.writeFileSync(`${OUT}/qa.json`, JSON.stringify(out, null, 1));
  const byKind = {}; for (const x of flagged) byKind[x.kind] = (byKind[x.kind] || 0) + 1;
  const L = [`QA22 ${T0.toFixed(2)}-${T1.toFixed(2)} s  fix22 ${out.fix22 ? 'on' : 'OFF'}${out.test ? '  test ' + out.test : ''}  probes ${cache.size}  page errors ${stats.errors}`,
    `FLAGGED ${flagged.length}: ` + (Object.entries(byKind).map(([k, n]) => `${k} ${n}`).join(', ') || 'none')];
  for (const x of flagged) L.push(`  [${x.kind}] L${x.line ?? lineOf(x.t0)} ${x.t0.toFixed(2)}-${x.t1.toFixed(2)} s  ${x.key}${x.d !== undefined ? '  d ' + x.d : ''}${x.rot !== undefined ? '  rot ' + x.rot : ''}${x.pos !== undefined ? '  pos ' + x.pos : ''}${x.frames ? '  ' + x.frames + ' fr' : ''}${x.note ? '  ' + x.note : ''}${x.parts ? '  [' + x.parts.slice(0, 4).join(', ') + (x.parts.length > 4 ? ' +' + (x.parts.length - 4) : '') + ']' : ''}`);
  const below = out.below; if (below.length) { L.push(`below the duration threshold (${below.length}, not flagged):`); for (const x of below.slice(0, 30)) L.push(`  (${x.kind}) ${x.t0.toFixed(2)} s ${x.key} ${x.frames ?? ''} fr${x.note ? ' ' + x.note : ''}`); }
  if (out.info.length) { L.push('info:'); for (const x of out.info.slice(0, 40)) L.push(`  ${x.key}  samples ${x.frames}  ${x.t0}-${x.t1}${x.d !== undefined ? '  d ' + x.d : ''}${x.ok === false ? '  NOT CLEARED' : ''}`); }
  if (frames) { const lm = frames.map(F => F.luma); L.push(`frames ${frames.length}: luma min ${Math.min(...lm).toFixed(1)} mean ${(lm.reduce((a, b) => a + b, 0) / lm.length).toFixed(1)}  max clip ${Math.max(...frames.map(F => F.clip)).toFixed(3)}`); }
  L.push(`-> ${OUT}/qa.json  (${((Date.now() - t00) / 1000).toFixed(0)} s)`);
  fs.writeFileSync(`${OUT}/qa.txt`, L.join('\n') + '\n'); console.log(L.join('\n'));
  await browser.close();
  process.exit(flagged.length ? 2 : 0);
})().catch(e => { console.error(e); process.exit(1); });
