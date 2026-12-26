// s17 "Silent After Dark" - FOG17: camera-facing soft puffs (billboards) + the FACE-AVOIDING BREATH FOG.
// Lifted from s16hug's web/story/m16/world16.js ("billboards (smoke + breath)" + "breath fog"), made self-contained: the same
// puff texture, the same instanced billboard shader, the same SET.breath maths (the #16 hook-review fix: breath never washes a
// FACE out). Pure function of t + this frame's camera; nothing carried frame to frame.
//
// Install (sets.js build(), after the world): fog17(E, ST). Then reset(E, t, i) calls ST.fogReset() and after(E, t, i) calls
// ST.fogAfter(E, t, i) (after the shot has set the lens and staged every character).
//
// API
//   SET.breath(id, t, o)       a puff of breath from id's mouth every o.period (2.3 s, phase per id) or at o.at (list of absolute
//                              story times); o.k strength (1), o.fwd / o.up mouth offset (head-local, x body scale). Up to 48
//                              puffs a frame. When the head looks toward the lens the puff curls off to the side of the view, and
//                              any puff between the lens and ANY face (< 14 m) fades out.
//   SET.billboards(name, MAX, o)  a new puff layer (InstancedMesh-like): o.col, o.near (fade-in distance from the lens),
//                              o.ground (fade toward world y 0 .. ground), o.order. Returns { U, mesh, clear(), add(x, y, z, size,
//                              rot, alpha, shade) }. Call clear() in reset (layers made here are cleared by ST.fogReset() when
//                              registered with o.auto = true). Use it for the Hark's dust puffs off the shingles, chimney smoke.
//   SET.puffTex                the shared puff texture (r = top-lit shade, g = density, a = alpha).
export function fog17(E, ST) {
  const { THREE, v3, SET, scene, CH } = E;
  const H = (a, b) => E.hash(a, b);
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const idHash = id => (E.idHash ? E.idHash(id) : 0);

  // ---------------------------------------------------------------------------------------------- the puff texture
  const puffTex = E.canvasTex(128, 128, (c, w) => { const img = c.createImageData(w, w), d = img.data;
    const blobs = Array.from({ length: 26 }, (_, k) => { const r = Math.sqrt(H(k, 4)) * 0.26, a = H(k, 5) * 6.283; return [0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r, 0.09 + 0.13 * H(k, 3) * (1 - r)]; });
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / w; let a = 0;
      for (const [bx, by, br] of blobs) { const q = Math.hypot(u - bx, v - by) / br; a += Math.max(0, 1 - q * q) ** 1.5; }
      const edge = Math.max(0, 1 - Math.hypot(u - 0.5, v - 0.5) * 2); a = sm(0.05, 1.2, a * 0.75) * Math.min(1, edge * 2.0);
      let up = 0; for (const [bx, by, br] of blobs) { const q = Math.hypot(u - bx, v - (by - br * 0.35)) / br; up += Math.max(0, 1 - q * q) ** 2; }
      const shade = Math.min(1, 0.35 + 0.65 * (1 - v) * 0.8 + 0.25 * Math.max(0, up - a * 1.4));
      const i = (y * w + x) * 4; d[i] = Math.round(255 * shade); d[i + 1] = Math.round(255 * Math.min(1, a * 1.5)); d[i + 2] = 255; d[i + 3] = Math.round(255 * a); }
    c.putImageData(img, 0, 0); });
  puffTex.colorSpace = THREE.NoColorSpace;
  SET.puffTex = puffTex;

  // ---------------------------------------------------------------------------------------------- billboard layers
  const AUTO = [];
  const billboards = (name, MAX, o = {}) => {
    const g = new THREE.InstancedBufferGeometry(); const pl = new THREE.PlaneGeometry(1, 1);
    g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv);
    const iP = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3), iS = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
    g.setAttribute('iP', iP); g.setAttribute('iS', iS); g.instanceCount = 0;
    const U = { uMap: { value: puffTex }, uCol: { value: new THREE.Color(o.col ?? 0xffffff) }, uLit: { value: new THREE.Color(0xffa060) }, uLitP: { value: v3() }, uLitK: { value: 0 },
      uNear: { value: o.near ?? 2.2 }, uGround: { value: o.ground ?? 0.9 } };
    const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false,
      vertexShader: `attribute vec3 iP; attribute vec4 iS; varying vec2 vUv; varying float vA; varying float vSh; varying float vWy; varying float vD; varying vec3 vW;
        void main() { vUv = uv; vA = iS.z; vSh = iS.w;
          vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          float c = cos(iS.y), s = sin(iS.y); vec2 q = vec2(c * position.x - s * position.y, s * position.x + c * position.y) * iS.x;
          vec3 w = iP + R * q.x + Up * q.y; vW = w; vWy = w.y; vec4 mv = viewMatrix * vec4(w, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uMap; uniform vec3 uCol; uniform vec3 uLit; uniform vec3 uLitP; uniform float uLitK; uniform float uNear; uniform float uGround;
        varying vec2 vUv; varying float vA; varying float vSh; varying float vWy; varying float vD; varying vec3 vW;
        void main() { vec4 tx = texture2D(uMap, vUv); float a = tx.a * vA * smoothstep(0.0, uGround, vWy) * smoothstep(uNear * 0.45, uNear, vD);
          if (a < 0.004) discard;
          float rim = 1.0 - tx.g;
          float li = uLitK / (1.0 + 0.04 * dot(vW - uLitP, vW - uLitP));
          vec3 c = mix(uCol * 0.62, uCol * 1.12, tx.r) * (0.88 + 0.24 * vSh) + uLit * li * (0.35 + 0.9 * rim);
          gl_FragColor = vec4(c, a); }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.name = name; mesh.renderOrder = o.order ?? 3; scene.add(mesh);
    let n = 0;
    const L = { U, mesh, clear() { n = 0; g.instanceCount = 0; },
      add(x, y, z, size, rot, a, sh) { if (n >= MAX) return; iP.setXYZ(n, x, y, z); iS.setXYZW(n, size, rot, a, sh); n++; g.instanceCount = n; iP.needsUpdate = iS.needsUpdate = true; } };
    if (o.auto !== false) AUTO.push(L);
    return L;
  };
  SET.billboards = billboards;
  const BRE = billboards('Breath17', 48, { col: 0xf2f6ff, near: 0.35, ground: 0.2, order: 4 });

  // ---------------------------------------------------------------------------------------------- breath fog (s16 as is)
  ST.breQ = [];
  SET.breath = (id, t, o = {}) => {
    const ch = CH[id]; if (!ch || !ch.P.Head) return;
    ch.g.updateMatrixWorld(true);
    const hd = ch.P.Head, hp = hd.getWorldPosition(v3()), q = hd.getWorldQuaternion(new THREE.Quaternion()), sc0 = ch.sc || 1;
    let fwd = v3(0, 0, -1).applyQuaternion(q); const up = v3(0, 1, 0).applyQuaternion(q);
    const rf = v3(0, 0, -1).applyQuaternion(ch.g.getWorldQuaternion(new THREE.Quaternion())); if (fwd.dot(rf) < 0) fwd.negate();
    const mouth = hp.clone().addScaledVector(fwd, (o.fwd ?? 0.7) * sc0).addScaledVector(up, (o.up ?? 0.42) * sc0);
    const per = o.period ?? 2.3, ph = (idHash(id) % 997) / 997 * per;
    const times = o.at || (() => { const L = []; const k0 = Math.floor((t - ph) / per); for (let k = k0 - 1; k <= k0; k++) L.push(ph + k * per); return L; })();
    const q0 = { hp, fwd, mouth, sc0, odd: (idHash(id) & 1), k: o.k ?? 1, puffs: [] };
    for (const T of times) { const ag = t - T; if (ag < 0 || ag > 1.3) continue;
      for (let j = 0; j < 3; j++) { const a = ag - j * 0.06; if (a >= 0) q0.puffs.push([a, j]); } }
    if (q0.puffs.length) ST.breQ.push(q0);
  };
  const breathPut = () => { if (!ST.breQ.length) return;
    const cp = E.camera.position, heads = [];
    for (const k in CH) { const c = CH[k]; if (!c || !c.P || !c.P.Head || !c.g.visible) continue; const q = c.P.Head.getWorldPosition(v3());
      if (q.distanceTo(cp) < 14) heads.push([q, 0.34 * (c.sc || 0.4) / 0.4]); }
    const faceMask = (p, rp) => { let m = 1; const dp = p.clone().sub(cp), lp = dp.length();
      for (const [q, R] of heads) { const dq = q.clone().sub(cp), lq = dq.length(); if (lp > lq + 0.15) continue;
        const perp = dp.clone().sub(dq.clone().multiplyScalar(dp.dot(dq) / (lq * lq))).length() * (lq / Math.max(lp, 0.2));
        m = Math.min(m, sm(R + 0.15 * rp, R + 0.55 * rp + 0.12, perp)); }
      return m; };
    for (const { hp, fwd, mouth, sc0, odd, k, puffs } of ST.breQ) {
      const toC = cp.clone().sub(hp).normalize(), facing = Math.max(0, fwd.dot(toC));
      const vside = v3().crossVectors(toC, v3(0, 1, 0)); if (vside.lengthSq() < 1e-6) vside.set(1, 0, 0); vside.normalize();
      if (vside.dot(fwd) < -0.05 || (Math.abs(vside.dot(fwd)) <= 0.05 && odd)) vside.negate();
      for (const [a, j] of puffs) {
        const d = (0.25 + 1.5 * a) * sc0, p = mouth.clone().addScaledVector(fwd, d * (0.8 + 0.2 * j) * (1 - 0.55 * facing)).add(v3(0, (-0.25 * a + 0.35 * a * a) * sc0 + 0.03 * j, 0))
          .addScaledVector(vside, facing * (0.3 + 1.2 * a) * sc0 * 1.4);
        const s = (0.5 + 1.3 * a) * sc0 * (1 - 0.15 * j);
        const al = k * 0.62 * sm(0.04, 0.25, a) * (1 - a / 1.3) ** 1.5 * faceMask(p, s);
        if (al > 0.01) BRE.add(p.x, p.y, p.z, s, a * 0.8 + j, al, 0.5); } }
    ST.breQ.length = 0; };

  // ---------------------------------------------------------------------------------------------- per frame
  ST.fogReset = () => { for (const L of AUTO) L.clear(); ST.breQ.length = 0; };
  ST.fogAfter = () => { breathPut(); };
  return { billboards, BRE };
}
