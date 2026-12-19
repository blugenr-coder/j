// Animation lint (FIX_PLAN B12). Poses the whole story every --dt seconds (default 0.1) WITHOUT drawing (stage + lifePass +
// lookPass, the same passes renderFrame runs) and counts what reads as "not Roblox":
//   cadence   every walk cycle <= 0.95 s, every run cycle <= 0.55 s (a cycle = two rising zero crossings of LegR.x - LegL.x;
//             run = ch.verb 'run', else (no verb: an older engine, crowds) root speed > 2.6 u/s). Cast and crowds.
//   headyaw   the head's yaw in the torso's frame > 0.5 rad
//   overshoot a joint (or the root height) passes the value it then holds by > 0.05 rad after travelling > 0.15 rad (springs)
//   sliding   the root moves > 0.3 u/s while neither leg moves (not lying, falling, jumping or being pushed; > 15 u/s counts as
//             a reposition, not a slide)
//   props     a held prop's Grip empty (else its bbox centre) further than 0.15 u from the R6 grip of the holding arm
//   interpen  an arm's axis (Minkowski: the arm's 0.5-stud half width) deeper than 0.08 u in its own or another's torso box
// Portable: Playwright with page.route (no server, no port), swiftshader. 270x480 page, nothing is rendered but one boot frame.
//   node src/lint_anim.js [--dt 0.1] [--t0 0 --t1 TOTAL] [--rev HEAD] [--keep web/lib/moves.js,...] [--scene FILE]
//                         [--weld] [--md OUT.md] [--json OUT.json] [--label after]
// --rev REV serves web/**/*.js and .html from that git revision (a "before" run) except the --keep paths (working copy);
// --scene FILE serves web/scene.js from FILE. --weld patches story/common.js hold() to register the prop with MV.weld
// (FIX_PLAN B7 integration; needs the new web/lib/moves.js).
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path'); const { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const A = {}; for (let i = 2; i < process.argv.length; i++) { const k = process.argv[i].replace(/^--/, ''); const v = process.argv[i + 1]; if (!v || v.startsWith('--')) A[k] = true; else { A[k] = v; i++; } }
const DT = +(A.dt || 0.1), KEEP = new Set(String(A.keep || '').split(',').filter(Boolean));
const LIM = { walk: 0.95, run: 0.55, yaw: 0.5, over: 0.05, travel: 0.15, slide: 0.3, jump: 15, prop: 0.15, pen: 0.08, runV: 2.6 };
const GITROOT = execSync('git -C ' + JSON.stringify(ROOT) + ' rev-parse --show-toplevel').toString().trim();
const REL = path.relative(GITROOT, ROOT);

function serve(fp) {
  const rel = path.relative(ROOT, fp);
  if (A.scene && rel === 'web/scene.js') return fs.readFileSync(A.scene);
  if (A.rev && /^web\//.test(rel) && /\.(js|html)$/.test(rel) && !KEEP.has(rel)) {
    try { return execSync(`git -C ${JSON.stringify(GITROOT)} show ${A.rev}:${REL}/${rel}`, { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) {}
  }
  return fs.readFileSync(fp);
}
const PATCH = { lint: 0, hold: 0 };
function patch(rel, body) {
  let t = body.toString();
  if (rel === 'web/scene.js') { // the lint hook: pose a time without drawing (module scope: stage, lifePass, lookPass, CH, CROWDS)
    const a = 'window.READY = true;';
    if (t.includes(a)) { PATCH.lint++; t = t.replace(a, a + ' window.__LINT = { CH, CROWDS, THREE, poseAt: t => { const r = stage(t); lifePass(); lookPass(); return r ? r.i : 0; } };'); }
  }
  if (rel === 'web/story/common.js') { // record every held prop (and with --weld register it with the engine's weld pass)
    const a = "    return ob;\n  };\n  // a peel hat";
    if (t.includes(a)) { PATCH.hold++; t = t.replace(a, "    (window.__HOLDS = window.__HOLDS || []).push({ ob, key, id, side, off: o.off || null });" + (A.weld ? ' E.MV.weld(ob, id, side, o);' : '') + "\n" + a); }
  }
  return t;
}

async function main() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 270, height: 480 } });
  await page.route('http://engine.local/**', r => {
    const p = decodeURIComponent(new URL(r.request().url()).pathname);
    const fp = path.join(ROOT, p.replace(/^\/roles\//, '/'));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) return r.fulfill({ status: 404, body: '' });
    const rel = path.relative(ROOT, fp), ct = fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.html') ? 'text/html' : fp.endsWith('.json') ? 'application/json' : 'application/octet-stream';
    let body = serve(fp); if (/\.(js)$/.test(fp)) body = patch(rel, body);
    r.fulfill({ body, contentType: ct });
  });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('http://engine.local/roles/web/index.html?w=270&h=480&noev=1');
  await page.waitForFunction('window.READY === true', null, { timeout: 600000, polling: 500 });
  if (!PATCH.lint) throw new Error('could not hook web/scene.js (no "window.READY = true;")');
  const TOTAL = await page.evaluate('window.TOTAL');
  await page.evaluate('window.renderFrame(0.05)'); // one real frame: lazy set-up some shots do on their first draw
  const t0 = +(A.t0 || 0), t1 = Math.min(+(A.t1 || TOTAL), TOTAL);
  const times = []; for (let t = t0; t < t1 - 1e-6; t += DT) times.push(+t.toFixed(3));
  const S = [];
  for (let k = 0; k < times.length; k += 50) S.push(...await page.evaluate(sampleBatch, times.slice(k, k + 50)));
  await browser.close();
  const R = analyse(S);
  R.meta = { label: A.label || (A.rev ? 'rev ' + A.rev : 'working tree'), rev: A.rev || null, keep: [...KEEP], scene: A.scene || null, weld: !!A.weld, dt: DT, t0, t1, samples: S.length, holdPatched: PATCH.hold, pageErrors: [...new Set(errs)].slice(0, 5) };
  const md = toMd(R);
  if (A.md) fs.writeFileSync(A.md, md); if (A.json) fs.writeFileSync(A.json, JSON.stringify(R, null, 1));
  console.log(md);
}

// ---- in the page: one sample per time
function sampleBatch(times) {
  const L = window.__LINT, T = L.THREE, out = [];
  const qa = new T.Quaternion(), qb = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), w = new T.Vector3(), M = new T.Matrix4(), box = new T.Box3();
  const yawOf = q => { e.setFromQuaternion(q, 'YXZ'); return e.y; };
  const r3 = x => Math.round(x * 1000) / 1000;
  const J = ['Torso', 'Head', 'ArmR', 'ArmL', 'LegR', 'LegL'];
  const chars = Object.entries(L.CH);
  // the arm's axis points (arm-local studs) and their depth inside a torso box grown by the arm's half width (studs)
  const AX = { R: [0.5, 0, 0], L: [-0.5, 0, 0] };
  const depth = (ch, side, other) => {
    const arm = ch.P['Arm' + side], tor = other.P.Torso; M.copy(tor.matrixWorld).invert(); let best = -9;
    for (const y of [-0.6, -1.0, -1.4]) {
      arm.localToWorld(v.set(AX[side][0], y, 0)); v.applyMatrix4(M);
      const d = Math.min(1.5 - Math.abs(v.x), 1.5 - Math.abs(v.y), 1.0 - Math.abs(v.z)); if (d > best) best = d;
    }
    return best * other.sc; // scene units (roughly; the torso joint is unscaled studs inside the scaled root)
  };
  for (const t of times) {
    // a pose 1/30 s earlier: the instantaneous leg and root motion for the sliding check (0.1 s steps alias a fast run)
    const pre = {}; if (t >= 0.04) { const i0 = L.poseAt(t - 1 / 30); for (const [id, ch] of chars) pre[id] = { i0, par: ch.g.parent && ch.g.parent.uuid, lr: ch.P.LegR.rotation.x, ll: ch.P.LegL.rotation.x, x: ch.g.position.x, z: ch.g.position.z }; }
    window.__HOLDS = []; const i = L.poseAt(t); const s = { t, i, c: [], cr: [], pr: [] };
    const act = chars.filter(([, ch]) => ch.g.userData.active && ch.g.visible);
    for (const [, ch] of act) ch.g.updateMatrixWorld(true);
    for (const [id, ch] of act) {
      ch.P.Torso.getWorldQuaternion(qa); ch.P.Head.getWorldQuaternion(qb);
      const hy = yawOf(qa.invert().multiply(qb)); // the head's yaw in the torso's frame
      const j = []; for (const n of J) { const r = ch.P[n].rotation; j.push(r3(r.x), r3(r.y), r3(r.z)); }
      let pen = -9, penO = -9, penWho = null;
      for (const sd of ['R', 'L']) {
        pen = Math.max(pen, depth(ch, sd, ch));
        for (const [oid, o] of act) { if (o === ch) continue; if (o.g.getWorldPosition(w).distanceTo(ch.g.getWorldPosition(v)) > 3) continue; const d = depth(ch, sd, o); if (d > penO) { penO = d; penWho = oid; } }
      }
      s.c.push({ id, sc: ch.sc, verb: ch.verb === undefined ? '-' : ch.verb, lie: !!ch._lie, px: r3(ch.g.position.x), py: r3(ch.g.position.y), pz: r3(ch.g.position.z), par: ch.g.parent ? ch.g.parent.uuid : '', hy: r3(hy), j, pen: r3(pen), penO: r3(penO), penWho, pre: pre[id] && pre[id].i0 === i && pre[id].par === (ch.g.parent && ch.g.parent.uuid) ? [r3(pre[id].x), r3(pre[id].z), r3(pre[id].lr), r3(pre[id].ll)] : null });
    }
    for (const [name, C] of Object.entries(L.CROWDS || {})) {
      if (!C || !C.group || !C.group.visible) continue;
      for (const p of C.people) if (p.g.visible && p.lod === 0 && p.P && p.P.LegR) s.cr.push({ k: name + '#' + p.i, sc: p.sc, d: r3(p.P.LegR.rotation.x - p.P.LegL.rotation.x), x: r3(p.g.position.x), z: r3(p.g.position.z) });
    }
    for (const h of window.__HOLDS) {
      const ch = L.CH[h.id]; if (!ch || !h.ob.visible) continue; ch.g.updateMatrixWorld(true); h.ob.updateMatrixWorld(true);
      const g = h.ob.getObjectByName('Grip'); const at = g ? g.getWorldPosition(new T.Vector3()) : box.setFromObject(h.ob).getCenter(new T.Vector3());
      const o = h.off || [0, 0, 0]; const want = ch.P['Arm' + h.side].localToWorld(new T.Vector3((h.side === 'R' ? 0.5 : -0.5) + o[0], -1.5 + o[1], o[2]));
      s.pr.push({ id: h.id, key: h.key, d: r3(at.distanceTo(want)) });
    }
    out.push(s);
  }
  return out;
}

// ---- in node
function analyse(S) {
  const R = { cadence: { walk: [], run: [], cycles: { walk: 0, run: 0 }, over: { walk: 0, run: 0 }, max: { walk: 0, run: 0 } }, headyaw: { n: 0, max: 0, who: {}, ev: [] },
    overshoot: { n: 0, ev: [] }, sliding: { n: 0, seg: [], jumps: 0 }, props: { n: 0, samples: 0, max: 0, who: {} }, interpen: { own: 0, other: 0, maxOwn: 0, maxOther: 0, ev: [] } };
  // series per entity
  const ser = {};
  for (const s of S) {
    for (const c of s.c) (ser[c.id] = ser[c.id] || []).push({ t: s.t, i: s.i, d: c.j[12] - c.j[15], lr: c.j[12], ll: c.j[15], x: c.px, z: c.pz, y: c.py, par: c.par, sc: c.sc, verb: c.verb, lie: c.lie, j: c.j, pre: c.pre, cast: true });
    for (const c of s.cr) (ser[c.k] = ser[c.k] || []).push({ t: s.t, i: s.i, d: c.d, x: c.x, z: c.z, sc: c.sc, verb: '-' });
    for (const c of s.c) {
      if (Math.abs(c.hy) > LIM.yaw) { R.headyaw.n++; R.headyaw.who[c.id] = (R.headyaw.who[c.id] || 0) + 1; if (R.headyaw.ev.length < 60) R.headyaw.ev.push(`${s.t.toFixed(1)} ${c.id} ${c.hy} (${c.verb})`); } R.headyaw.max = Math.max(R.headyaw.max, Math.abs(c.hy));
      if (c.pen > LIM.pen) { R.interpen.own++; if (R.interpen.ev.length < 40) R.interpen.ev.push(`${s.t.toFixed(1)} ${c.id} own ${c.pen}`); } R.interpen.maxOwn = Math.max(R.interpen.maxOwn, c.pen);
      if (c.penO > LIM.pen) { R.interpen.other++; if (R.interpen.ev.length < 40) R.interpen.ev.push(`${s.t.toFixed(1)} ${c.id} in ${c.penWho} ${c.penO}`); } R.interpen.maxOther = Math.max(R.interpen.maxOther, c.penO);
    }
    for (const p of s.pr) { R.props.samples++; if (p.d > LIM.prop) { R.props.n++; const k = p.id + ':' + p.key; R.props.who[k] = Math.max(R.props.who[k] || 0, p.d); } R.props.max = Math.max(R.props.max, p.d); }
  }
  for (const [k, A0] of Object.entries(ser)) {
    // contiguous runs: same shot, consecutive samples
    const runs = []; let cur = [];
    for (const a of A0) { const p = cur[cur.length - 1]; if (p && (a.i !== p.i || a.t - p.t > DT * 1.5 || a.par !== p.par)) { runs.push(cur); cur = []; } cur.push(a); }
    if (cur.length) runs.push(cur);
    for (const r of runs) {
      // gait marker: leg difference swings > 0.5 within +-0.5 s
      const gait = r.map((a, n) => { let lo = 9, hi = -9; for (let m = Math.max(0, n - 5); m <= Math.min(r.length - 1, n + 5); m++) { lo = Math.min(lo, r[m].d); hi = Math.max(hi, r[m].d); } return hi - lo > 0.5; });
      // cadence: rising zero crossings of d
      const X = []; for (let n = 1; n < r.length; n++) if (r[n - 1].d < 0 && r[n].d >= 0) X.push({ t: r[n - 1].t + (r[n].t - r[n - 1].t) * (-r[n - 1].d) / (r[n].d - r[n - 1].d), n });
      for (let q = 1; q < X.length; q++) {
        const a = X[q - 1], b = X[q], P = b.t - a.t; if (P > 2.5) continue;
        let lo = 9, hi = -9, vb = {}; for (let m = a.n - 1; m <= b.n; m++) { lo = Math.min(lo, r[m].d); hi = Math.max(hi, r[m].d); vb[r[m].verb] = (vb[r[m].verb] || 0) + 1; }
        if (hi - lo < 0.5) continue;
        const sp = Math.hypot(r[b.n].x - r[a.n - 1].x, r[b.n].z - r[a.n - 1].z) / (r[b.n].t - r[a.n - 1].t); // u/s
        const verb = Object.entries(vb).sort((u, w) => w[1] - u[1])[0][0];
        const g = verb === 'run' ? 'run' : verb === 'walk' ? 'walk' : sp > LIM.runV ? 'run' : 'walk';
        R.cadence.cycles[g]++; R.cadence.max[g] = Math.max(R.cadence.max[g], P);
        if (P > LIM[g] + 1e-3) { R.cadence.over[g]++; if (R.cadence[g].length < 30) R.cadence[g].push(`${a.t.toFixed(1)} ${k} ${P.toFixed(2)} s (${sp.toFixed(1)} u/s, verb ${verb})`); }
      }
      if (!r[0].cast) continue;
      // sliding
      let seg = null;
      for (let n = 1; n < r.length; n++) {
        const a = r[n - 1], b = r[n]; if (!b.pre) continue; const v = Math.hypot(b.x - b.pre[0], b.z - b.pre[1]) * 30;
        const legs = (Math.abs(b.lr - b.pre[2]) + Math.abs(b.ll - b.pre[3])) * 3, skip = b.lie || ['fall', 'jump', 'push'].includes(b.verb) || gait[n];
        if (v > LIM.jump) { R.sliding.jumps++; continue; } // a reposition inside a shot (a hidden cut) or a vehicle: not a slide
        if (v > LIM.slide && legs < 0.05 && !skip) { R.sliding.n++; if (!seg) seg = { id: k, t0: a.t, t1: b.t, v: 0 }; seg.t1 = b.t; seg.v = Math.max(seg.v, v); }
        else if (seg) { if (R.sliding.seg.length < 40) R.sliding.seg.push(`${seg.t0.toFixed(1)}-${seg.t1.toFixed(1)} ${seg.id} ${seg.v.toFixed(2)} u/s`); seg = null; }
      }
      if (seg && R.sliding.seg.length < 40) R.sliding.seg.push(`${seg.t0.toFixed(1)}-${seg.t1.toFixed(1)} ${seg.id} ${seg.v.toFixed(2)} u/s`);
      // overshoot: at the start of a hold (3 still samples), the window before passed the held value
      const CHN = r[0].j.map((_, c) => c).concat(['y']);
      for (const c of CHN) {
        const val = n => c === 'y' ? r[n].y / r[n].sc : r[n].j[c];
        let still = 0;
        for (let n = 1; n < r.length; n++) {
          if (Math.abs(val(n) - val(n - 1)) < 0.01) still++; else still = 0;
          if (still !== 3) continue;
          const h = n - 3; if (h < 2) continue; const lo = Math.max(0, h - 6); if (gait.slice(lo, n + 1).some(Boolean)) continue;
          const hold = val(h), from = val(lo), trav = hold - from; if (Math.abs(trav) < LIM.travel) continue;
          let ext = 0; for (let m = lo; m <= h; m++) { const past = (val(m) - hold) * Math.sign(trav); if (past > ext) ext = past; }
          if (ext > LIM.over) { R.overshoot.n++; if (R.overshoot.ev.length < 40) R.overshoot.ev.push(`${r[h].t.toFixed(1)} ${k} ${c === 'y' ? 'rootY(studs)' : ['Torso', 'Head', 'ArmR', 'ArmL', 'LegR', 'LegL'][c / 3 | 0] + '.' + 'xyz'[c % 3]} past ${ext.toFixed(2)}`); }
        }
      }
    }
  }
  return R;
}

function toMd(R) {
  const m = R.meta, C = R.cadence, f = x => (+x).toFixed(2);
  const L = [`### lint_anim: ${m.label}`, '', `${m.samples} samples every ${m.dt} s, ${m.t0}-${f(m.t1)} s${m.rev ? `, web/ from ${m.rev}` : ''}${m.keep.length ? ` + working ${m.keep.join(', ')}` : ''}${m.scene ? ` + scene ${path.basename(m.scene)}` : ''}${m.weld ? ', hold() welded' : ''}${m.pageErrors.length ? `; page errors: ${m.pageErrors.join(' | ')}` : ''}`, '',
    '| check | limit | count | worst |', '|---|---|---|---|',
    `| walk cycles over | <= ${LIM.walk} s | ${C.over.walk} / ${C.cycles.walk} | ${f(C.max.walk)} s |`,
    `| run cycles over | <= ${LIM.run} s | ${C.over.run} / ${C.cycles.run} | ${f(C.max.run)} s |`,
    `| head-torso yaw | <= ${LIM.yaw} rad | ${R.headyaw.n} samples | ${f(R.headyaw.max)} |`,
    `| overshoot | none (> ${LIM.over} rad past the hold) | ${R.overshoot.n} | |`,
    `| sliding | root > ${LIM.slide} u/s, legs still | ${R.sliding.n} samples | (${R.sliding.jumps} repositions > ${LIM.jump} u/s not counted) |`,
    `| prop to grip | <= ${LIM.prop} u | ${R.props.n} / ${R.props.samples} samples | ${f(R.props.max)} u |`,
    `| arm in own torso | <= ${LIM.pen} u | ${R.interpen.own} samples | ${f(R.interpen.maxOwn)} u |`,
    `| arm in another's torso | <= ${LIM.pen} u | ${R.interpen.other} samples | ${f(R.interpen.maxOther)} u |`, ''];
  const ls = (h, a) => { if (a && a.length) L.push(`${h}:`, '', ...a.slice(0, 12).map(x => '- ' + x), ''); };
  ls('walk cycles over', C.walk); ls('run cycles over', C.run); ls('overshoot (first)', R.overshoot.ev); ls('sliding', R.sliding.seg);
  ls('props over', Object.entries(R.props.who).map(([k, v]) => `${k} ${v} u`)); ls('interpenetration (first)', R.interpen.ev);
  if (Object.keys(R.headyaw.who).length) ls('head yaw by character', Object.entries(R.headyaw.who).map(([k, v]) => `${k} ${v}`));
  return L.join('\n');
}
main().catch(e => { console.error(e); process.exit(1); });
