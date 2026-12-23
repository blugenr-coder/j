// s15 "Every Raindrop = 1 Year" - THE RAIN (web/story/m15/rain15.js). Design r1 BLOCKOUT (look proven in proof a / c; the sets
// part refines). EVERYTHING HERE IS A PURE FUNCTION OF STORY TIME (E.T) AND THE CAMERA of the frame: no state carried between frames.
//
// A shot asks for rain with SET.rain15.draw(o) (any time in the shot fn); the instances are written in sets.js after() (the camera
// of THIS frame is known there), and reset() hides everything again. Nothing draws unless a shot asked for it this frame.
//   SET.rain15.draw({ k: 'drizzle' | 'storm' | 0..1 (0.35 = drizzle, 1 = storm; numbers blend), wind: [dx, dz] slant per metre of
//                     fall (default: drizzle [0.04, 0.01], storm [0.26, 0.06]), r: half-size of the field box round the lens
//                     (default 13), splash: 1, ripple: 1, lit: 1 })
//      streaks  thin boxes falling through a world-periodic box that follows the lens (drops are fixed in WORLD space, so a moving
//               camera does not make them swim); near the lens they shrink + fade (s12's near clamp, no white bars); within ~7 m of
//               a practical (SET.rain15.lights) they are tinted warm and brighter (the rain lit by the lamps)
//      splashes a little crown (two crossed quads, additive) where a drop lands; on wet open ground also a RIPPLE ring
//      puddles  SET.rain15.puddle(p, rx, rz, ry): a dark glossy patch; 40 % of the ripples land in puddles
//      roofs    SET.rain15.cover(x0, x1, z0, z1, y): rain stops on that roof (the awnings, the shelter, the house); y >= 50 =
//               no rain at all in that box (the interiors). SET.rain15.edge(x, z0, z1, y): a DRIP CURTAIN along a gutter
//               (dense streams from the roof edge to the ground: the awnings' front edges)
//   SET.rain15.reflect(p, o): a wet-street REFLECTION STREAK under a light at p (a flat additive smear on the ground pointing at
//               the lens each frame, o = { c: 0xffc070, w: 0.6, len: 4.5, k: 1 }); drawn while any rain is drawn, or with SET.rain15.wetOn()
//   SET.rain15.wet(mesh | material, k): the wet look on a ground material (darker albedo, glossy, stronger env fill); static
//   SET.rain15.lightK(dt) the lightning envelope (a double flicker, 0 outside 0..0.9 s); SET.rain15.lightning(dt, o): this frame's
//               flash (SET.flash) + a BOLT in the sky (o = { seed: 0..3, az: heading from the lens (rad), dist: 140 })
//   SET.rain15.glass(o) -> pane: DROPS ON A WINDOW PANE (proof c). o = { c: centre (world), n: normal pointing OUT of the room,
//               w, h (pane size), seed }. pane.set(k) for this frame (k: 'drizzle' | 'storm' | 0..1): beads that sit, grow, then
//               run down in jerks leaving a trail, + a layer of fine droplets that thickens with k (storm: 'thousands of drops')
export function rain15(E, ST) {
  const { THREE, v3, PI, world, SET } = E;
  const H = (a, b) => E.hash(a, b);
  const R = SET.rain15 = { covers: [], edges: [], lights: [], refl: [], panes: [], puddles: [] };
  const fract = x => x - Math.floor(x);
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const canvasTex = (w, h, f) => { const t = E.canvasTex(w, h, f); t.colorSpace = THREE.SRGBColorSpace; return t; };
  R.cover = (x0, x1, z0, z1, y) => { R.covers.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y }); };
  // (review 1) SOLID boxes (walled buildings: the shelter, the houses): a wet-street reflection smear stops at their walls
  R.solids = []; R.solid = (x0, x1, z0, z1) => R.solids.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1) });
  const inSolid = (x, z) => { for (const c of R.solids) if (x >= c.x0 && x <= c.x1 && z >= c.z0 && z <= c.z1) return true; return false; };
  R.edge = (x, z0, z1, y) => R.edges.push({ x, z0: Math.min(z0, z1), z1: Math.max(z0, z1), y });
  R.ground = () => 0;
  R.floor = (x, z) => { let y = R.ground(x, z); for (const c of R.covers) if (x >= c.x0 && x <= c.x1 && z >= c.z0 && z <= c.z1 && c.y > y) y = c.y; return y; };
  R.open = (x, z) => { for (const c of R.covers) if (x >= c.x0 && x <= c.x1 && z >= c.z0 && z <= c.z1) return false; return true; };
  const PRESET = { drizzle: 0.35, storm: 1 };
  const kOf = k => typeof k === 'string' ? PRESET[k] : (k ?? 1);

  // ------------------------------------------------------------------------------------------------ streaks
  const NS = 9000;
  const streakM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false, fog: true });
  streakM.onBeforeCompile = sh => {   // s12's near clamp: a streak near the lens keeps its 8 m screen size and fades out below 1.2 m
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vRainA;')
      .replace('#include <project_vertex>', `vec4 rc = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float rd = length(rc.xyz), rk = clamp(rd / 8.0, 0.0, 1.0);
        vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(transformed * rk, 1.0);
        vRainA = smoothstep(1.2, 3.5, rd);
        gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vRainA;')
      .replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\ndiffuseColor.a *= vRainA;'); };
  streakM.customProgramCacheKey = () => 'rain15near';
  const streakG = new THREE.BoxGeometry(0.02, 1, 0.02);
  const sIM = new THREE.InstancedMesh(streakG, streakM, NS); sIM.name = 'rain15_streaks'; sIM.frustumCulled = false; sIM.visible = false;
  sIM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NS * 3).fill(1), 3); sIM.renderOrder = 6; world.add(sIM);
  // ------------------------------------------------------------------------------------------------ splashes + ripples
  const NP = 2400;
  const crownT = canvasTex(64, 64, (g, w, h) => {   // a little crown of water: a bright rim + flung droplets, alpha in the texture
    g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3;
    g.beginPath(); g.ellipse(32, 56, 18, 5, 0, PI, 2 * PI); g.stroke();
    for (const [x, y, r] of [[14, 40, 3], [22, 30, 2.5], [32, 26, 3], [42, 31, 2.5], [50, 41, 3], [27, 44, 2], [38, 45, 2]]) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.fill(); }
    for (let k = 0; k < 7; k++) { const x = 16 + k * 5.4; g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(x, 44 - Math.abs(k - 3) * 2.5, 1.6, 12); } });
  const crownG = (() => { const a = new THREE.PlaneGeometry(1, 1); a.translate(0, 0.5, 0); const b = a.clone(); b.rotateY(PI / 2); const c = a.clone(); c.rotateY(PI / 4); const d = a.clone(); d.rotateY(-PI / 4);
    const m = new THREE.BufferGeometry(); const parts = [a, b, c, d].map(x => x.toNonIndexed());
    for (const name of ['position', 'uv', 'normal']) { const n = parts[0].attributes[name].itemSize, arr = new Float32Array(parts.reduce((s, p) => s + p.attributes[name].count * n, 0)); let o = 0;
      for (const p of parts) { arr.set(p.attributes[name].array, o); o += p.attributes[name].array.length; } m.setAttribute(name, new THREE.BufferAttribute(arr, n)); }
    return m; })();
  const addM = (map, o = {}) => new THREE.MeshBasicMaterial({ map, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: true, ...o });
  const cIM = new THREE.InstancedMesh(crownG, addM(crownT), NP); cIM.name = 'rain15_splash'; cIM.frustumCulled = false; cIM.visible = false;
  cIM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NP * 3), 3); cIM.renderOrder = 6; world.add(cIM);
  const ringT = canvasTex(128, 128, (g, w) => { g.clearRect(0, 0, w, w); for (const [r, a, lw] of [[58, 0.9, 2.5], [46, 0.3, 1.5]]) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = lw; g.beginPath(); g.arc(64, 64, r, 0, 2 * PI); g.stroke(); } });
  const ringG = new THREE.PlaneGeometry(1, 1); ringG.rotateX(-PI / 2);
  const rIM = new THREE.InstancedMesh(ringG, addM(ringT, { polygonOffset: true, polygonOffsetFactor: -4 }), NP); rIM.name = 'rain15_ripple'; rIM.frustumCulled = false; rIM.visible = false;
  rIM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NP * 3), 3); rIM.renderOrder = 5; world.add(rIM);
  // ------------------------------------------------------------------------------------------------ puddles
  const puddleM = new THREE.MeshStandardMaterial({ color: 0x1c2230, roughness: 0.04, metalness: 0.2, envMapIntensity: 2.2, transparent: true, opacity: 0.88, polygonOffset: true, polygonOffsetFactor: -5 });
  puddleM.userData.r8desat = 1;
  R.puddle = (p, rx, rz, ry = 0) => { const g = new THREE.CircleGeometry(1, 40); const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), a = Math.atan2(y, x), w = 1 + 0.12 * Math.sin(a * 3 + rx * 7) + 0.07 * Math.sin(a * 5 + rz * 3); pos.setXY(i, x * rx * w, y * rz * w); }
    g.rotateX(-PI / 2); const m = new THREE.Mesh(g, puddleM); m.position.set(p.x, (p.y || 0) + 0.035, p.z); m.rotation.y = ry; m.receiveShadow = true; m.name = 'rain15_puddle'; world.add(m);
    R.puddles.push({ p: v3(p.x, (p.y || 0) + 0.04, p.z), rx, rz, ry }); return m; };
  // ------------------------------------------------------------------------------------------------ wet street reflections
  const reflT = canvasTex(64, 256, (g, w, h) => { g.clearRect(0, 0, w, h);
    for (let k = 0; k < 9; k++) { const x = 8 + k * 6 + (k % 3) * 1.5, a = 0.25 + 0.6 * Math.exp(-Math.pow((k - 4) / 2.2, 2));
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.25, `rgba(255,255,255,${a * 0.7})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x, 0, 3 + (k % 2) * 2, h); }
    const rg = g.createRadialGradient(32, 10, 0, 32, 10, 34); rg.addColorStop(0, 'rgba(255,255,255,0.9)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, 50); });
  const reflG = new THREE.PlaneGeometry(1, 1); reflG.rotateX(-PI / 2); reflG.translate(0, 0, 0.5);   // origin at the light's foot, length along +z
  R.reflect = (p, o = {}) => { const m = new THREE.Mesh(reflG, addM(reflT, { color: o.c ?? 0xffc070, opacity: o.k ?? 0.85, polygonOffset: true, polygonOffsetFactor: -6 }));
    m.visible = false; m.name = 'rain15_refl'; m.renderOrder = 4; world.add(m); R.refl.push({ m, p: p.clone(), w: o.w ?? 0.7, len: o.len ?? 4.5 }); return m; };
  R.wet = (o, k = 1) => { const mats = o.isMaterial ? [o] : []; if (o.isObject3D) o.traverse(n => { if (n.isMesh) mats.push(...(Array.isArray(n.material) ? n.material : [n.material])); });
    for (const m of new Set(mats)) { if (!m.isMeshStandardMaterial || m.userData.wet15) continue; m.userData.wet15 = 1;
      m.color.multiplyScalar(1 - 0.5 * k); m.roughness = m.roughness * (1 - k) + 0.16 * k; m.metalness = Math.max(m.metalness, 0.12 * k); m.envMapIntensity = 1 + 1.8 * k; m.needsUpdate = true; } };
  // ------------------------------------------------------------------------------------------------ lightning
  R.lightK = dt => (dt < 0 || dt > 0.9) ? 0 : Math.max(Math.exp(-dt * 22), dt > 0.16 ? 0.85 * Math.exp(-(dt - 0.16) * 14) : 0, dt > 0.42 ? 0.5 * Math.exp(-(dt - 0.42) * 10) : 0);
  const boltM = new THREE.MeshBasicMaterial({ color: 0xe8f0ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
  const bolts = [0, 1, 2, 3].map(seed => { const pts = []; let x = 0, y = 0; const segs = 14;
    for (let i = 0; i <= segs; i++) { pts.push([x, y]); x += (H(seed * 31 + i, 3) - 0.5) * 9; y -= 4.5 + H(seed * 31 + i, 5) * 2.5; }
    const pos = []; const addSeg = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w;
      pos.push(a[0] - nx, a[1] - ny, 0, a[0] + nx, a[1] + ny, 0, b[0] + nx, b[1] + ny, 0, a[0] - nx, a[1] - ny, 0, b[0] + nx, b[1] + ny, 0, b[0] - nx, b[1] - ny, 0); };
    for (let i = 0; i < segs; i++) addSeg(pts[i], pts[i + 1], 0.55 - i * 0.02);
    for (const bi of [4, 8]) { let a = pts[bi]; for (let j = 0; j < 4; j++) { const b = [a[0] + (H(seed + bi, j) - 0.2) * 7, a[1] - 3.5]; addSeg(a, b, 0.3); a = b; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const m = new THREE.Mesh(g, boltM); m.visible = false; m.frustumCulled = false; m.renderOrder = 1; m.name = 'rain15_bolt'; world.add(m); return m; });
  R.lightning = (dt, o = {}) => { const k = R.lightK(dt); if (k <= 0) return 0; if (SET.flash) SET.flash(k); (R.boltReq = R.boltReq || []).push({ k, ...o }); return k; };
  // ------------------------------------------------------------------------------------------------ drops on a window pane
  const dropT = canvasTex(64, 64, (g, w) => { g.clearRect(0, 0, w, w);
    const rg = g.createRadialGradient(30, 28, 2, 32, 32, 30); rg.addColorStop(0, 'rgba(40,52,74,0.55)'); rg.addColorStop(0.72, 'rgba(70,88,120,0.6)'); rg.addColorStop(0.88, 'rgba(225,235,255,0.95)'); rg.addColorStop(1, 'rgba(225,235,255,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(32, 32, 30, 0, 2 * PI); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(23, 21, 6, 4, -0.6, 0, 2 * PI); g.fill();
    g.strokeStyle = 'rgba(255,226,170,0.9)'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 24, 0.35 * PI, 0.85 * PI); g.stroke(); });
  const trailT = canvasTex(32, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(200,215,240,0)'); gr.addColorStop(0.5, 'rgba(200,215,240,0.35)'); gr.addColorStop(1, 'rgba(225,235,255,0.6)');
    g.fillStyle = gr; g.fillRect(9, 0, 14, h); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(11, 0, 2, h);
    for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(230,240,255,0.7)'; g.beginPath(); g.arc(16 + (k % 2 ? 3 : -3), 12 + k * 19, 3.2, 0, 2 * PI); g.fill(); } });
  const fineT = seed => canvasTex(512, 512, (g, w) => { g.clearRect(0, 0, w, w); let s = seed * 7919 + 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 1300; k++) { const x = r() * w, y = r() * w, rad = 1.2 + Math.pow(r(), 3) * 5.5;
      const rg = g.createRadialGradient(x - rad * 0.3, y - rad * 0.3, 0, x, y, rad); rg.addColorStop(0, 'rgba(255,255,255,0.85)'); rg.addColorStop(0.5, 'rgba(120,140,175,0.35)'); rg.addColorStop(0.85, 'rgba(220,232,255,0.7)'); rg.addColorStop(1, 'rgba(220,232,255,0)');
      g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, rad, rad * (1 + r() * 0.25), 0, 0, 2 * PI); g.fill(); } });
  const FINE = [fineT(1), fineT(2), fineT(3)];
  R.glass = (o) => { const ND = 70, grp = new THREE.Group(); grp.name = 'rain15_pane';
    const n = o.n.clone().normalize(), up = v3(0, 1, 0), u = new THREE.Vector3().crossVectors(up, n).normalize();   // u = pane right (seen from inside, looking along +n)
    grp.matrix.makeBasis(u.clone().negate(), up, n.clone().negate()); grp.matrix.setPosition(o.c); grp.matrixAutoUpdate = false; world.add(grp);
    // looking out (along +n) the pane's local +X is screen-right, +Y up, its local +Z faces the room (the lens)
    const dM = new THREE.MeshBasicMaterial({ map: dropT, transparent: true, depthWrite: false, fog: false });
    const tM = new THREE.MeshBasicMaterial({ map: trailT, transparent: true, depthWrite: false, fog: false });
    const q = new THREE.PlaneGeometry(1, 1); const dIM = new THREE.InstancedMesh(q, dM, ND), tIM = new THREE.InstancedMesh(q, tM, ND);
    dIM.renderOrder = 8; tIM.renderOrder = 7; dIM.frustumCulled = tIM.frustumCulled = false; grp.add(tIM); grp.add(dIM);
    const fine = FINE.map((t, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, fog: false }));
      t.wrapS = t.wrapT = THREE.RepeatWrapping; m.position.z = 0.004 + i * 0.001; m.renderOrder = 7; grp.add(m); return m; });
    const _m = new THREE.Matrix4(), _p = v3(0, 0, 0), _q = new THREE.Quaternion(), _s = v3(1, 1, 1);
    const pane = { grp, o, w: o.w, h: o.h, seed: o.seed ?? 1, on: false };
    pane.set = (k = 1) => { k = kOf(k); pane.on = true; grp.visible = true; const T = E.T, W = o.w, Hh = o.h, sd = pane.seed;
      // fine droplets: two of the three layers cross-fade on a 1.6 s beat (new impacts keep appearing), density grows with k
      const ph = T / 1.6, a = fract(ph), i0 = Math.floor(ph) % 3;
      fine.forEach((m, i) => { const w = i === i0 ? 1 - a : i === (i0 + 1) % 3 ? a : 0; m.material.opacity = Math.min(1, (0.25 + 0.75 * k) * (0.55 + 0.45 * w)) * (k > 0.05 ? 1 : 0);
        m.material.map.repeat.set(1.6 - 0.5 * k, (1.6 - 0.5 * k) * Hh / W); m.material.map.offset.set(H(sd, i) , H(sd, i + 7)); });
      const nd = Math.round(ND * (0.35 + 0.65 * k));
      for (let j = 0; j < ND; j++) {
        if (j >= nd) { _m.makeScale(0, 0, 0); dIM.setMatrixAt(j, _m); tIM.setMatrixAt(j, _m); continue; }
        const P = 2.6 + 4 * H(j, sd + 3), lt = T / P + H(j, sd + 5), c = Math.floor(lt), u = fract(lt);
        const s = (0.026 + 0.04 * Math.pow(H(j * 7 + c, sd + 9), 1.5)) * (Math.min(W, Hh) > 1.2 ? 1.3 : 1);
        const x0 = (H(j * 13 + c, sd + 11) - 0.5) * (W - 0.1), y0 = (0.15 + 0.8 * H(j * 17 + c, sd + 13)) * Hh - Hh / 2;
        const sit = 0.35 + 0.3 * H(j, sd + 15);                     // fraction of its life it sits (growing), then it runs down in jerks
        let y = y0, x = x0, grow = Math.min(1, 0.55 + u / sit * 0.45);
        if (u > sit) { const r = (u - sit) / (1 - sit), jerk = r + 0.07 * Math.sin(r * 26 + j); y = y0 - jerk * jerk * (Hh * 1.25) * (0.6 + 0.6 * H(j, sd + 17)); x = x0 + 0.02 * Math.sin(r * 9 + j * 3); }
        const fade = sm(-Hh / 2 - 0.02, -Hh / 2 + 0.05, y) * sm(0, 0.05, u) * sm(1, 0.92, u);
        _p.set(x, y, 0.008); _s.set(s * grow * fade, s * grow * 1.12 * fade, 1); _m.compose(_p, _q, _s); dIM.setMatrixAt(j, _m);
        const tl = Math.max(0, y0 - y);
        if (tl > 0.01 && fade > 0) { _p.set((x0 + x) / 2, (y0 + y) / 2 + s * 0.3, 0.006); _s.set(s * 0.55, tl, 1); _m.compose(_p, _q, _s); }
        else _m.makeScale(0, 0, 0);
        tIM.setMatrixAt(j, _m);
      }
      dIM.instanceMatrix.needsUpdate = tIM.instanceMatrix.needsUpdate = true; };
    grp.visible = false; R.panes.push(pane); return pane; };

  // ------------------------------------------------------------------------------------------------ per frame
  R.draw = (o = {}) => { R.req = { ...o, k: kOf(o.k ?? 1) }; };
  R.wetOn = () => { R.wetReq = 1; };
  R.reset = () => { R.req = null; R.wetReq = 0; R.boltReq = null; sIM.visible = cIM.visible = rIM.visible = false; for (const b of bolts) b.visible = false;
    for (const r of R.refl) r.m.visible = false; for (const p of R.panes) { p.grp.visible = false; p.on = false; } };
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q0 = new THREE.Quaternion(), _p = v3(0, 0, 0), _s = v3(1, 1, 1), _e = new THREE.Euler(), _c = new THREE.Color(), _f = v3(0, 0, 0);
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  R.flush = () => {
    const cp = E.camera.position, T = E.T;
    if (R.boltReq) { R.boltReq.forEach((b, i) => { const m = bolts[(b.seed ?? i) % 4], az = b.az ?? 0, d = b.dist ?? 140; E.camera.getWorldDirection(_f); const h0 = Math.atan2(_f.x, _f.z) + az;
      m.position.set(cp.x + Math.sin(h0) * d, 70, cp.z + Math.cos(h0) * d); m.rotation.set(0, h0 + PI, 0); m.scale.setScalar(1.6); m.visible = true; m.material.opacity = Math.min(1, b.k * 1.2); }); }
    const q = R.req;
    if (!q && !R.wetReq) return;
    // wet reflections (with any rain, or wetOn)
    for (const r of R.refl) { const dx = cp.x - r.p.x, dz = cp.z - r.p.z, d = Math.hypot(dx, dz); if (d < 1.5 || d > 60 || inSolid(r.p.x, r.p.z)) continue;
      let L = Math.min(r.len, d * 0.8);
      for (let q = 1; q <= 16; q++) { const f = L * q / 16; if (inSolid(r.p.x + dx / d * f, r.p.z + dz / d * f)) { L = L * (q - 1) / 16; break; } }   // (review 1) never through a wall
      if (L < 0.3) continue;
      r.m.visible = true; r.m.position.set(r.p.x, R.floor(r.p.x, r.p.z) + 0.045, r.p.z); r.m.rotation.set(0, Math.atan2(dx, dz), 0); r.m.scale.set(r.w, 1, L); }
    if (!q) return;
    const k = q.k, rr = q.r ?? 13;
    E.camera.getWorldDirection(_f); _f.y = 0; if (_f.lengthSq() < 1e-6) _f.set(0, 0, -1); _f.normalize();
    const cx = cp.x + _f.x * rr * 0.75, cz = cp.z + _f.z * rr * 0.75, P2 = 2 * rr, top = Math.max(14, cp.y + 9);
    const wind = q.wind || [0.04 + 0.22 * sm(0.35, 1, k), 0.01 + 0.05 * sm(0.35, 1, k)];
    const len = 0.32 + 0.75 * sm(0.3, 1, k), spd = 8 + 14 * sm(0.3, 1, k), wid = 0.8 + 0.5 * sm(0.35, 1, k);
    streakM.opacity = 0.38 + 0.1 * sm(0.3, 1, k);
    _e.set(wind[1], 0, -wind[0]); _q.setFromEuler(_e);
    const lights = q.lit === 0 ? [] : R.lights.filter(l => Math.abs(l.p.x - cx) < rr + 8 && Math.abs(l.p.z - cz) < rr + 8);
    const cnt = Math.round(Math.min(NS - 1400, 1400 + 6200 * Math.pow(k, 1.3)));
    let j = 0;
    const put = (x, y, z, sl, c) => { _p.set(x, y, z); _s.set(wid, sl, wid); _m.compose(_p, _q, _s); sIM.setMatrixAt(j, _m); sIM.instanceColor.setXYZ(j, c.r, c.g, c.b); j++; };
    const tint = (x, y, z) => { _c.setRGB(0.78, 0.84, 0.95); for (const l of lights) { const d2 = (l.p.x - x) ** 2 + (l.p.y - y) ** 2 + (l.p.z - z) ** 2, r2 = l.r * l.r; if (d2 < r2) { const w = 1 - d2 / r2; _c.r += 1.1 * w * w; _c.g += 0.75 * w * w; _c.b += 0.3 * w * w; } } return _c; };
    for (let i = 0; i < cnt; i++) {
      const x = cx - rr + fract((H(i, 11) * P2 - (cx - rr)) / P2) * P2, z = cz - rr + fract((H(i, 13) * P2 - (cz - rr)) / P2) * P2;
      const fl = R.floor(x, z); if (fl >= top - 0.5) continue;
      const Hh = top - fl, s = spd * (0.85 + 0.3 * H(i, 17)), fall = (T * s + H(i, 19) * 97) % Hh, y = top - fall;
      if (y < fl + len * 0.5) continue;
      // (review 1) the wind slant carries a drop sideways as it falls: test the roofs where it IS, not only where it started, or
      // slanted storm rain drifts in under the arcades / into the shelter (streaks inside the dry room by the door)
      const xw = x + wind[0] * fall, zw = z + wind[1] * fall;
      if (fall > 0.3 && y < R.floor(xw, zw) + len * 0.5) continue;
      put(xw, y, zw, len, tint(x, y, z));
    }
    // drip curtains along the gutters (only the stretch near the field)
    for (const e of R.edges) { if (Math.abs(e.x - cx) > rr + 2) continue; const z0 = Math.max(e.z0, cz - rr), z1 = Math.min(e.z1, cz + rr); if (z1 <= z0) continue;
      const fl = R.ground(e.x, (z0 + z1) / 2), Hh = e.y - fl, step = 0.32 - 0.12 * k;
      for (let z = Math.ceil(z0 / step) * step; z < z1 && j < NS; z += step) { const ii = Math.round(z / step);
        if (H(ii, 23) > 0.35 + 0.6 * k) continue; const s = 6 + 3 * H(ii, 29), fall = (T * s + H(ii, 31) * 40) % Hh, y = e.y - fall, sl = 0.35 + 0.5 * k;
        if (y < fl + sl * 0.5) continue; put(e.x + (H(ii, 37) - 0.5) * 0.06, y, z, sl, tint(e.x, y, z)); } }
    for (let i = j; i < NS; i++) sIM.setMatrixAt(i, ZERO);
    sIM.count = NS; sIM.visible = j > 0; sIM.instanceMatrix.needsUpdate = true; sIM.instanceColor.needsUpdate = true;
    // splashes + ripples: event i lands at a world-periodic spot, lives `per` s; re-placed every cycle (pure function of T)
    const ns = q.splash === 0 ? 0 : Math.round(NP * (0.18 + 0.82 * Math.pow(k, 1.2))), ens = q.ripple === 0 ? 0 : ns;
    const pud = R.puddles.filter(p => Math.abs(p.p.x - cx) < rr + 3 && Math.abs(p.p.z - cz) < rr + 3);
    let nc = 0, nr = 0;
    for (let i = 0; i < ns; i++) {
      const per = 0.42 + 0.3 * H(i, 41), lt = T / per + H(i, 43), cyc = Math.floor(lt), a = fract(lt);
      let x, z, inPud = false;
      if (pud.length && H(i * 3 + cyc, 47) < 0.18) { const p = pud[(i + cyc) % pud.length], an = H(i, cyc + 51) * 2 * PI, rad = Math.sqrt(H(i, cyc + 53)) * 0.9;
        const lx = Math.cos(an) * rad * p.rx, lz = Math.sin(an) * rad * p.rz, c = Math.cos(p.ry), s = Math.sin(p.ry); x = p.p.x + lx * c + lz * s; z = p.p.z - lx * s + lz * c; inPud = true; }
      else { x = cx - rr + fract((H(i * 7 + cyc, 57) * P2 - (cx - rr)) / P2) * P2; z = cz - rr + fract((H(i * 11 + cyc, 59) * P2 - (cz - rr)) / P2) * P2; }
      const fl = R.floor(x, z); if (fl > 40) continue;
      const open = fl < 0.3; if (!open) continue;   // splashes / ripples only on the ground (not on roofs: seen from below they float)
      const dc = Math.hypot(x - cp.x, z - cp.z), near = sm(1.2, 3.5, dc);   // nothing big right under the lens
      if (a < 0.3 && !inPud) { const u = a / 0.3, sc = (0.07 + 0.07 * k) * (0.6 + 0.8 * Math.sin(u * PI)), f = (1 - u) * (0.35 + 0.35 * k) * near;
        _p.set(x, fl + 0.01, z); _q0.setFromAxisAngle(_f.set(0, 1, 0), H(i, cyc) * PI); _s.set(sc * 1.3, sc, sc * 1.3); _m.compose(_p, _q0, _s);
        cIM.setMatrixAt(nc, _m); cIM.instanceColor.setXYZ(nc, f * 0.75, f * 0.8, f * 0.9); nc++; }
      if (nr < ens && (inPud || H(i, 61) < 0.45)) { const r = 0.04 + 0.26 * a * (inPud ? 1.1 : 0.7), f = Math.pow(1 - a, 1.6) * (inPud ? 0.55 : 0.28) * (0.5 + 0.5 * k) * near;
        _p.set(x, fl + 0.045, z); _s.set(r * 2, 1, r * 2); _m.compose(_p, _q0.identity(), _s); rIM.setMatrixAt(nr, _m); rIM.instanceColor.setXYZ(nr, f * 0.8, f * 0.85, f); nr++; }
    }
    cIM.count = nc; rIM.count = nr; cIM.visible = nc > 0; rIM.visible = nr > 0;
    cIM.instanceMatrix.needsUpdate = rIM.instanceMatrix.needsUpdate = true; cIM.instanceColor.needsUpdate = rIM.instanceColor.needsUpdate = true;
  };
  return R;
}
