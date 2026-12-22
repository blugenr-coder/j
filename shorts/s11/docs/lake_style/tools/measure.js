// usage: node measure.js <projectDir> <port> <out.json> [w h]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const { spawn } = require('child_process'); const fs = require('fs');
const [dir, port, outF] = process.argv.slice(2); const W = +(process.argv[5] || 270), H = +(process.argv[6] || 480);
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', port, '--bind', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 1000));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://127.0.0.1:${port}/web/index.html?w=${W}&h=${H}&lab=1`);
  await page.waitForFunction('window.READY === true', null, { timeout: 300000 });
  const res = await page.evaluate(async () => {
    const THREE = window.LAB.THREE || await import('/node_modules/three/build/three.module.js');
    const { camera, allChars, scene } = window.LAB; const SUBS = window.SUBS, shotStart = window.shotStart, TOTAL = window.TOTAL;
    const lines = Object.keys(SUBS).map(Number).sort((a, b) => a - b);
    const shots = [];
    for (const i of lines) for (let k = 0; k < SUBS[i].length; k++) { const o = SUBS[i][k]; shots.push({ i, k, a: shotStart(i) + o.t0, b: shotStart(i) + o.t1, s: o.s }); }
    const rc = new THREE.Raycaster(), box = new THREE.Box3(), v = new THREE.Vector3(), out = [];
    const isDesc = (o, g) => { while (o) { if (o === g) return true; o = o.parent; } return false; };
    for (const sh of shots) {
      const samp = [];
      for (const f of [0.12, 0.5, 0.88]) {
        const t = sh.a + (sh.b - sh.a) * f; window.renderFrame(t);
        camera.updateMatrixWorld(true);
        const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
        const pitch = Math.asin(dir.y) * 180 / Math.PI;
        const chars = [];
        for (const ch of allChars) {
          if (!ch.g.visible || !ch.g.userData.active) continue;
          let hm = ch.P.HeadMesh; if (!hm) continue;
          ch.g.updateMatrixWorld(true);
          box.setFromObject(hm); const c = box.getCenter(new THREE.Vector3());
          const vc = c.clone().project(camera); if (vc.z > 1 || vc.z < -1) continue;
          let y0 = 9, y1 = -9, x0 = 9, x1 = -9;
          for (let q = 0; q < 8; q++) { v.set(q & 1 ? box.max.x : box.min.x, q & 2 ? box.max.y : box.min.y, q & 4 ? box.max.z : box.min.z).project(camera); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); }
          if (!hm.geometry.boundingBox) hm.geometry.computeBoundingBox();
          const gb = hm.geometry.boundingBox.clone().applyMatrix4(hm.matrixWorld); const hw = gb.max.y - gb.min.y, hc = gb.getCenter(new THREE.Vector3());
          const dcam = camera.position.distanceTo(hc), tanv = Math.tan(camera.fov * Math.PI / 360);
          const headA = hw / (2 * dcam * tanv), headAll = (box.max.y - box.min.y) / (2 * dcam * tanv);
          const inFrame = vc.x > -1 && vc.x < 1 && vc.y > -1 && vc.y < 1;
          // body: top of head box to the feet, at the head's x/z
          const feet = new THREE.Vector3(c.x, ch.g.position.y, c.z).project(camera), top = new THREE.Vector3(c.x, box.max.y, c.z).project(camera);
          const bodyH = (top.y - feet.y) / 2; // fraction of frame height (can exceed 1)
          let visFromTop = null; if (top.y <= 1 && top.y > -1) visFromTop = Math.min(1, (top.y + 1) / Math.max(1e-6, top.y - feet.y));
          // occlusion of the head centre
          const dist = camera.position.distanceTo(c); rc.set(camera.position, c.clone().sub(camera.position).normalize()); rc.far = dist; rc.camera = camera;
          let occ = false; for (const h of rc.intersectObject(scene, true)) { if (h.distance > dist - 0.12) break; const m = h.object; if (!m.visible || m.isSprite || m.isPoints || isDesc(m, ch.g)) continue; if (m.material && (m.material.transparent || m.material.blending === THREE.AdditiveBlending)) continue; if (m.geometry && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius > 100) continue; let vis = true, p = m; while (p) { if (!p.visible) { vis = false; break; } p = p.parent; } if (!vis) continue; occ = true; break; }
          chars.push({ id: ch.id, av: ch.o.av, head: +headA.toFixed(4), headAll: +headAll.toFixed(4), headBox: +((y1 - y0) / 2).toFixed(4), hw: +hw.toFixed(3), hx: +vc.x.toFixed(3), hy: +vc.y.toFixed(3), inFrame, occ, bodyH: +bodyH.toFixed(3), visTop: visFromTop === null ? null : +visFromTop.toFixed(3), camDy: +(camera.position.y - c.y).toFixed(3), dist: +dist.toFixed(2), face: ch.face });
        }
        samp.push({ t: +t.toFixed(3), f, fov: +camera.fov.toFixed(2), pitch: +pitch.toFixed(1), cam: camera.position.toArray().map(x => +x.toFixed(2)), look: window.LOOKNAME ? window.LOOKNAME() : null, fog: scene.fog ? scene.fog.color.getHexString() : null, exp: +window.LAB.renderer.toneMappingExposure.toFixed(2), chars });
      }
      out.push({ i: sh.i, k: sh.k, a: +sh.a.toFixed(3), b: +sh.b.toFixed(3), spec: sh.s, samp });
    }
    return { TOTAL, out };
  });
  fs.writeFileSync(outF, JSON.stringify(res));
  await browser.close(); srv.kill(); console.log('shots', res.out.length);
})();
