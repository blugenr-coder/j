// Camera lint (FIX_PLAN A6-A12, REFERENCE_V2 §12.1): framing checks on every authored sub-shot, no render.
//   node src/lint_cam.js [--demo] [--lines 0-19] [--times 25.5,41.6] [--us 0.02,0.5,0.98] [--json out.json] [--q extra=1]
// Portable like render_demo.js (Playwright page.route, no server, no port). For each sub-shot it poses the frame at
// u = 0.02 / 0.5 / 0.98 and calls window.CAMLINT(t) (scene.js): head size (% of H), head y, head cut by the frame,
// occluders between the lens and the hero, characters within 1.2 u of the lens, through-geometry, void, overhead
// readability, insert box, camera height. Then the shot-list grammar (CAMV2.lintShots). Exit code 1 if anything FAILs.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const A = {}; for (let i = 2; i < process.argv.length; i++) { const k = process.argv[i].replace(/^--/, ''); const v = process.argv[i + 1]; if (!v || v.startsWith('--')) A[k] = true; else { A[k] = v; i++; } }
const HOLLOW_TIMING = path.resolve(ROOT, '../hollow/build/timing.json');
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; };
const q = (a, f) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.min(b.length - 1, Math.floor(f * b.length))] : NaN; };

(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 270, height: 480 } });
  await page.route('http://engine.local/**', r => {
    const u = new URL(r.request().url()); const p = decodeURIComponent(u.pathname);
    let fp = p.startsWith('/hollow/') ? path.resolve(ROOT, '..', p.slice(1)) : path.join(ROOT, p.replace(/^\/roles\//, '/'));
    if (p === '/hollow/build/timing.json') fp = HOLLOW_TIMING;
    if (!fp.startsWith(path.resolve(ROOT, '..')) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) return r.fulfill({ status: 404, body: '' });
    const ct = fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.html') ? 'text/html' : fp.endsWith('.json') ? 'application/json' : fp.endsWith('.png') ? 'image/png' : fp.endsWith('.jpg') ? 'image/jpeg' : 'application/octet-stream';
    r.fulfill({ body: fs.readFileSync(fp), contentType: ct });
  });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://engine.local/roles/web/index.html?w=270&h=480&noev=1${A.demo ? '&demo=1' : ''}${A.q ? '&' + A.q : ''}`);
  await page.waitForFunction('window.READY === true', null, { timeout: 600000, polling: 500 });
  const shots = await page.evaluate(() => window.CAMSHOTS().map(o => ({ line: o.line, k: o.k, tag: o.tag, T0: o.T0, T1: o.T1 })));
  const [l0, l1] = A.lines ? String(A.lines).split('-').map(Number) : [-1, 1e9];
  const us = String(A.us || '0.02,0.5,0.98').split(',').map(Number);
  const probes = [];
  if (A.times) for (const t of String(A.times).split(',').map(Number)) probes.push({ t });
  else for (const s of shots) if (s.line >= l0 && s.line <= (l1 ?? l0)) for (const u of us) probes.push({ t: s.T0 + u * (s.T1 - s.T0), shot: s });
  const R = [];
  for (const p of probes) { const r = await page.evaluate(t => window.CAMLINT(t), p.t); R.push(r); }
  const grammar = await page.evaluate(() => window.CAMLINT.shots());
  await browser.close();

  // ---- per sub-shot table (worst of its probes) ----
  const key = r => `${r.line}.${r.k}`, by = {};
  for (const r of R) (by[key(r)] = by[key(r)] || []).push(r);
  const rows = Object.values(by).map(L => {
    const hs = L.filter(r => r.head).map(r => r.head.size), hy = L.filter(r => r.head).map(r => r.head.y);
    return { id: `L${L[0].line}.${L[0].k}`, t: L[0].t, tag: L[0].tag, mv: L[0].mv, fov: L[0].fov, hero: L[0].hero, size: med(hs), y: med(hy),
      fails: [...new Set(L.flatMap(r => r.fails))], warns: [...new Set(L.flatMap(r => r.warns))], near: Math.max(...L.map(r => r.near)), sky: Math.max(...L.map(r => r.sky)) };
  });
  const pad = (x, n) => String(x).padEnd(n).slice(0, n);
  console.log(pad('shot', 8), pad('t', 7), pad('tag', 9), pad('mv', 7), pad('fov', 5), pad('hero', 9), pad('head', 6), pad('y', 6), 'issues');
  for (const r of rows) console.log(pad(r.id, 8), pad(r.t.toFixed(2), 7), pad(r.tag, 9), pad(r.mv, 7), pad(r.fov, 5), pad(r.hero || '-', 9), pad(isNaN(r.size) ? '-' : r.size.toFixed(3), 6), pad(isNaN(r.y) ? '-' : r.y.toFixed(2), 6),
    [...r.fails.map(f => 'FAIL ' + f), ...r.warns.map(w => 'warn ' + w)].join('; '));
  // ---- summary (FIX_PLAN §5 "done when") ----
  const sz = rows.filter(r => !isNaN(r.size)).map(r => r.size), yy = rows.filter(r => !isNaN(r.y)).map(r => r.y), n = rows.length || 1;
  const S = {
    subshots: rows.length, withHero: sz.length,
    headMedian: +med(sz).toFixed(3), headQ25: +q(sz, 0.25).toFixed(3), headQ75: +q(sz, 0.75).toFixed(3),
    ecuShare: +(sz.filter(x => x > 0.20).length / (sz.length || 1)).toFixed(3), over12: +(sz.filter(x => x > 0.12).length / (sz.length || 1)).toFixed(3),
    headYMedian: +med(yy).toFixed(3), captionBand: yy.filter(y => y > 0.62 && y < 0.72).length,
    cut: rows.filter(r => r.fails.some(f => /cut by/.test(f))).length,
    occluder: rows.filter(r => r.fails.some(f => /occluder/.test(f))).map(r => `${r.id}@${r.t.toFixed(1)}`),
    lens: rows.filter(r => r.fails.some(f => /from the lens/.test(f))).map(r => `${r.id}@${r.t.toFixed(1)}`),
    through: rows.filter(r => r.fails.some(f => /through-geometry/.test(f))).map(r => `${r.id}@${r.t.toFixed(1)}`),
    void: rows.filter(r => r.fails.some(f => /void/.test(f))).map(r => `${r.id}@${r.t.toFixed(1)}`),
    offFrame: rows.filter(r => r.fails.some(f => /off frame/.test(f))).map(r => `${r.id}@${r.t.toFixed(1)}`),
  };
  const gate = [];
  if (S.headMedian > 0.12) gate.push(`head median ${S.headMedian} > 0.12`);
  if (S.ecuShare > 0.06) gate.push(`ECU share ${S.ecuShare} > 0.06`);
  if (!(S.headYMedian >= 0.34 && S.headYMedian <= 0.40)) gate.push(`head y median ${S.headYMedian} outside 0.34-0.40`);
  console.log('\nsummary', JSON.stringify(S, null, 1));
  const { fails: gf, errors: ge, warns: gw, ...gm } = grammar;
  console.log('\nshot grammar', JSON.stringify(gm));
  for (const f of gf) console.log('  FAIL', f); for (const e of ge) console.log('  ERROR', e); if (A.v) for (const w of gw) console.log('  warn', w); else console.log(`  (${gw.length} warnings, --v to list)`);
  for (const g of gate) console.log('  FAIL', g);
  const nf = rows.reduce((a, r) => a + r.fails.length, 0);
  console.log(`\n${nf} framing FAILs on ${rows.filter(r => r.fails.length).length}/${rows.length} sub-shots, ${gf.length + gate.length} gate FAILs, ${ge.length} grammar errors`);
  if (A.json) fs.writeFileSync(path.resolve(A.json), JSON.stringify({ summary: S, grammar, rows, probes: R }, null, 1));
  process.exit(nf + gf.length + gate.length + ge.length ? 1 : 0);
})();
