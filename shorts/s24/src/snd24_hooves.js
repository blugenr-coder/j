// s24 sound: THE RAM'S HOOF PLANTS read off the rig, for web/story/cues.js (the hoof drum hits).
// The engine's sound dry run (web/scene.js buildEvents) runs BEFORE READY, and the #24 shots skip their poses there (only the lens
// is staged: web/test/sl24.js `dry = !window.READY`), so the Ram cannot be heard in the dry run itself. This tool opens the page
// (QA=1 exposes window.LAB), stages every frame at 60 Hz AFTER READY (no render), and records each moment a Ram hoof comes down and
// stops in the world (creature24's planted-hoof gait: a hoof is fixed in the world while it is down), with its line, sub-shot, the
// impact speed, the distance to the lens and whether it is in view. It writes build/hooves24.json; cues.js imports it (top-level
// fetch) and places one 'hoof24' drum hit per plant. Re-run it after ANY change to the Ram's staging (sl24.js / the acts /
// creature24.js) or to the cut; cues.js reports the file's stamp (TEST, cut signature) and flags a cut mismatch.
//   TEST=sl24 node src/snd24_hooves.js            (the acts: leave TEST unset once act1-3.js stage the Ram)
//   T0= T1= limit the range (default the whole film). Writes build/hooves24.json (OUT= to write elsewhere).
const fs = require('fs');
const { openPage, ROOT } = require('./page.js');
process.chdir(ROOT);
process.env.QA = '1';
(async () => {
  const { browser, page, stats } = await openPage(360, 640);
  const T0 = +(process.env.T0 || 0), T1 = process.env.T1 ? +process.env.T1 : null;
  const res = await page.evaluate(([T0, T1]) => {
    const L = window.LAB, E = L.E, SET = E.SET || {}, RAM = SET.RAMG24, TOTAL = window.TOTAL, DT = 1 / 60;
    if (!RAM) return { err: 'no SET.RAMG24 (the Ram is not built: TEST=sl24 or real acts?)' };
    const K = ['FL', 'FR', 'BL', 'BR'], out = [], prev = {}, steps = [], feet = {}, lastStep = {}, foot = new E.THREE.Vector3();
    const THREE = E.THREE, frustum = new THREE.Frustum(), pm = new THREE.Matrix4();
    const tEnd = T1 === null ? TOTAL : Math.min(TOTAL, T1);
    let n0 = Math.round(T0 / DT), lastKey = '', vis = 0;
    for (let n = n0; n * DT < tEnd; n++) {
      const t = n * DT; const { i } = L.stage(t); const key = i + ':' + (L.CUR.k ?? 0);
      const cam0 = L.camera; cam0.updateMatrixWorld(true); pm.multiplyMatrices(cam0.projectionMatrix, cam0.matrixWorldInverse); frustum.setFromProjectionMatrix(pm);
      // the PEOPLE's steps (the engine's own heel-strike rule, web/scene.js buildEvents: the foot furthest forward in the stride, the
      // nearest 5 visible characters, not within 0.2 s of that character's last step)
      const vis5 = Object.values(L.CH || {}).filter(ch => ch.g && ch.g.visible && ch.g.parent && ch.P && ch.P.LegL && !(/[A-Z]$/.test(ch.id) && L.CH[ch.id.slice(0, -1)]))
        .map(ch => ({ ch, dist: ch.g.position.distanceTo(cam0.position) })).sort((a, b) => a.dist - b.dist).slice(0, 5);
      for (const { ch, dist } of vis5) { ch.g.updateMatrixWorld(true);
        for (const leg of ['LegL', 'LegR']) { foot.set(0, -2, 0); ch.P[leg].localToWorld(foot); ch.g.worldToLocal(foot);
          const f = -foot.z, k2 = key + ':' + ch.id + ':' + leg, F = feet[k2];
          if (F && F.n === n - 1) { const df = f - F.f, mx = Math.max(F.mx, Math.abs(f)), last = lastStep[key + ch.id] ?? -9;
            if (F.df > 0 && df <= 0 && f > 0.4 * mx && f > 0.03 && t - last > 0.2) {
              steps.push({ t: +t.toFixed(3), line: i, sub: L.CUR.k ?? 0, id: ch.id, leg: leg === 'LegL' ? 0 : 1, dist: +dist.toFixed(2), inView: frustum.containsPoint(ch.g.position) ? 1 : 0, stride: +mx.toFixed(2) });
              lastStep[key + ch.id] = t; }
            feet[k2] = { f, df, n, mx }; } else feet[k2] = { f, df: 0, n, mx: 0.1 }; } }
      const root = RAM.root; root.updateMatrixWorld(true);
      const on = root.visible && root.position.y > -100;
      if (!on) { for (const k of K) delete prev[k]; lastKey = key; continue; }
      vis++;
      const cam = L.camera; cam.updateMatrixWorld(true); pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); frustum.setFromProjectionMatrix(pm);
      for (const k of K) {
        const p = RAM.hoofP(k).clone(), P = prev[k];
        if (P && P.n === n - 1 && key === lastKey) {
          const d = p.distanceTo(P.p), vy = (p.y - P.p.y) / DT;
          const moving = d > 1e-3, still = d < 2.5e-4;
          const sw = moving ? (P.sw || 0) + 1 : (still ? 0 : P.sw || 0);
          const vmax = moving ? Math.max(P.vmax || 0, d / DT) : (P.vmax || 0), vdown = moving ? Math.max(P.vdown || 0, -vy) : (P.vdown || 0);
          const hist = (P.h || []).concat([{ t, p }]).slice(-40);
          if (still && (P.sw || 0) >= 3) {   // a swing of >= 3 frames ends: the hoof is down
            // the CONTACT is earlier than the first dead-still frame (the gait eases the sole into its spot): back-date to the first
            // frame of the run that is already within 3 cm (height) / 6 cm (ground) of where the hoof comes to rest
            let tc = t; for (let q = hist.length - 1; q >= 0; q--) { const h = hist[q]; if (Math.abs(h.p.y - p.y) < 0.03 && Math.hypot(h.p.x - p.x, h.p.z - p.z) < 0.06) tc = h.t; else break; }
            const dist = p.distanceTo(cam.position);
            out.push({ t: +tc.toFixed(3), tStill: +t.toFixed(3), line: i, sub: L.CUR.k ?? 0, tag: (L.CUR.s && L.CUR.s.tag) || '', leg: k, v: +vmax.toFixed(2), vd: +vdown.toFixed(2),
              dist: +dist.toFixed(2), inView: frustum.containsPoint(p) ? 1 : 0, y: +p.y.toFixed(2) });
            prev[k] = { p, n, sw: 0, vmax: 0, vdown: 0, h: [] };
          } else prev[k] = { p, n, sw, vmax: still ? 0 : vmax, vdown: still ? 0 : vdown, h: still ? [] : hist };
        } else prev[k] = { p, n, sw: 0, vmax: 0, vdown: 0, h: [] };
      }
      lastKey = key;
    }
    return finish();
    function finish() {
    const cuts = (E.CUTS || []).map(c => +c.t.toFixed(3));
    return { plants: out, steps, vis, cuts, sig: cuts.length + ':' + cuts.slice(0, 6).join(',') + ':' + cuts.reduce((a, b) => a + b, 0).toFixed(2), total: TOTAL };
    }
  }, [T0, T1]);
  if (res.err) { console.error(res.err); await browser.close(); process.exit(1); }
  const outF = process.env.OUT || 'build/hooves24.json';
  const doc = { made: new Date().toISOString(), test: process.env.TEST || '', range: [T0, T1], total: res.total, cutSig: res.sig, framesWithRam: res.vis, plants: res.plants, steps: res.steps };
  fs.writeFileSync(outF, JSON.stringify(doc, null, 1));
  const byLine = {}; for (const p of res.plants) byLine[p.line] = (byLine[p.line] || 0) + 1;
  console.log(`hooves24: ${res.steps.length} people steps, ${res.plants.length} plants in ${res.vis} frames with the Ram (TEST=${doc.test || '-'}), per line ${JSON.stringify(byLine)} -> ${outF}`);
  console.log(`page errors: ${stats.errors}  warnings: ${stats.warnings}`);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
