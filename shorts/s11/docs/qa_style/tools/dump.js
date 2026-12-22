// Dumps the cut list (window.CUTS, SEGS) and a dense head-size pass (every STEP s) of the current s8 timeline.
// usage: node dump.js out.json [STEP=0.5]
const { openPage } = require('/home/user/j/shorts/s11/src/page.js');
const fs = require('fs');
const out = process.argv[2], STEP = +(process.argv[3] || 0.5);
(async () => {
  const { browser, page, stats } = await openPage(270, 480, '&lab=1&fps=24');
  const res = await page.evaluate(async (STEP) => {
    const THREE = window.LAB.THREE || await import('/node_modules/three/build/three.module.js');
    const { camera, allChars, scene } = window.LAB;
    const rc = new THREE.Raycaster(), box = new THREE.Box3();
    const isDesc = (o, g) => { while (o) { if (o === g) return true; o = o.parent; } return false; };
    const samp = [];
    for (let t = 0.25; t < window.TOTAL; t += STEP) {
      window.renderFrame(t); camera.updateMatrixWorld(true);
      const chars = [];
      for (const ch of allChars) {
        if (!ch.g.visible || !ch.g.userData.active) continue;
        const hm = ch.P && ch.P.HeadMesh; if (!hm) continue;
        let vis = true, p = ch.g; while (p) { if (!p.visible) { vis = false; break; } p = p.parent; } if (!vis) continue;
        ch.g.updateMatrixWorld(true);
        box.setFromObject(hm); const c = box.getCenter(new THREE.Vector3());
        const vc = c.clone().project(camera); if (vc.z > 1 || vc.z < -1) continue;
        if (!(vc.x > -1 && vc.x < 1 && vc.y > -1 && vc.y < 1)) continue;
        if (!hm.geometry.boundingBox) hm.geometry.computeBoundingBox();
        const gb = hm.geometry.boundingBox.clone().applyMatrix4(hm.matrixWorld); const hw = gb.max.y - gb.min.y, hc = gb.getCenter(new THREE.Vector3());
        const dcam = camera.position.distanceTo(hc), tanv = Math.tan(camera.fov * Math.PI / 360);
        const dist = camera.position.distanceTo(c); rc.set(camera.position, c.clone().sub(camera.position).normalize()); rc.far = dist; rc.camera = camera;
        let occ = false;
        for (const h of rc.intersectObject(scene, true)) { if (h.distance > dist - 0.12) break; const m = h.object; if (!m.visible || m.isSprite || m.isPoints || isDesc(m, ch.g)) continue;
          if (m.material && (m.material.transparent || m.material.blending === THREE.AdditiveBlending)) continue;
          if (m.geometry && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius > 100) continue;
          let v2 = true, q = m; while (q) { if (!q.visible) { v2 = false; break; } q = q.parent; } if (!v2) continue; occ = true; break; }
        chars.push({ id: ch.id, av: ch.o.av, hw: +hw.toFixed(3), head: +(hw / (2 * dcam * tanv)).toFixed(4), hx: +vc.x.toFixed(3), hy: +vc.y.toFixed(3), occ, dist: +dist.toFixed(2) });
      }
      samp.push({ t: +t.toFixed(3), fov: +camera.fov.toFixed(1), chars });
    }
    return { TOTAL: window.TOTAL, CUTS: window.CUTS, SEGS: window.SEGS, samp };
  }, STEP);
  res.errors = stats.errors;
  fs.writeFileSync(out, JSON.stringify(res));
  console.log('samples', res.samp.length, 'cuts', res.CUTS.length, 'page errors', stats.errors);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
