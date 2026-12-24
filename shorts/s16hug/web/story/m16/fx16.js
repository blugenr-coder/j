// s16 "Hug Before Midnight" - FIREWORKS (design part, docs/ASSETS.md F1). A pure function of story time t.
//   SET.fireworks(t, list, o)  draws every burst of `list` alive at t. A burst: { t0 (burst time, absolute s), p: [x, y, z] (burst
//       centre, world), col (hex), col2 (hex, the fade colour; default col), kind: 'peony' | 'willow' | 'ring' | 'crackle',
//       r (radius, default 9), n (sparks, default 110), from: [x, z] (launch point on the ground / a roof: a rising rocket trail for
//       the 1.1 s before t0; default straight below p), seed }.
//     Each spark is a streak (7 samples along its own past path, fading), white-hot at the burst, then the burst colour, drag +
//     gravity, a long fade; crackle twinkles; a soft halo sprite lights the smoke round the burst.
//     o.light (default true): the square is LIT by the bursts: one PointLight (warm-tinted colour of the brightest burst, at the
//     burst, 200 range) + the sky fill (E.hemi) nudged toward the colour, both scaled by the burst's flash envelope (peak at t0,
//     decay ~1.3 s). o.lightK scales it.
//   SET.fwList(seed, t0, t1, o)  a deterministic show: bursts every ~o.every s (default 0.55) between t0 and t1 over the area
//       o.area = [x0, x1, y0, y1, z0, z1], colours from o.cols.
export function fx16(E, ST) {
  const { THREE, SET, scene, v3 } = E;
  const MAXP = 9000;
  const pos = new Float32Array(MAXP * 3), col = new Float32Array(MAXP * 4), siz = new Float32Array(MAXP);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setAttribute('size', new THREE.BufferAttribute(siz, 1));
  const spark = E.canvasTex(64, 64, (c, w) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,0.9)'); r.addColorStop(0.45, 'rgba(255,255,255,0.25)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, w, w); });
  const U = { uMap: { value: spark }, uH: { value: 960 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `attribute vec4 color; attribute float size; uniform float uH; varying vec4 vC;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vC = color;
        gl_PointSize = clamp(size * uH / max(-mv.z, 0.5), 1.0, 96.0); }`,
    fragmentShader: `uniform sampler2D uMap; varying vec4 vC; void main() { float a = texture2D(uMap, gl_PointCoord).a * vC.a; if (a < 0.004) discard; gl_FragColor = vec4(vC.rgb * a, a); }` });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.name = 'Fireworks'; pts.renderOrder = 6; scene.add(pts);
  pts.onBeforeRender = () => { U.uH.value = E.HEIGHT; };
  // halos (soft glow round each live burst, also over the smoke)
  const haloT = E.glowTex([[0, 'rgba(255,255,255,0.55)'], [0.3, 'rgba(255,255,255,0.18)'], [1, 'rgba(255,255,255,0)']]);
  const halos = Array.from({ length: 8 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    s.visible = false; s.renderOrder = 4; scene.add(s); return s; });
  const light = new THREE.PointLight(0xffffff, 0, 240, 2); light.name = 'FireworkLight'; scene.add(light);
  const light2 = new THREE.PointLight(0xffffff, 0, 240, 2); light2.name = 'FireworkLight2'; scene.add(light2);
  const H = (a, b) => E.hash(a, b), C = new THREE.Color(), C2 = new THREE.Color(), W = new THREE.Color(1, 0.97, 0.9);
  // review16_0: sparks were too fine at the show's distance (read as dust): bigger streak heads + a white core flash per burst
  const K = { peony: { n: 150, life: 2.4, drag: 1.7, g: 3.2, sz: 1.3 }, willow: { n: 110, life: 3.6, drag: 2.4, g: 2.6, sz: 1.05 },
    ring: { n: 110, life: 2.1, drag: 1.8, g: 2.8, sz: 1.3 }, crackle: { n: 150, life: 2.0, drag: 1.6, g: 3.4, sz: 1.0 } };
  let np = 0;
  const put = (x, y, z, c, a, s) => { if (np >= MAXP) return; pos[np * 3] = x; pos[np * 3 + 1] = y; pos[np * 3 + 2] = z;
    col[np * 4] = c.r; col[np * 4 + 1] = c.g; col[np * 4 + 2] = c.b; col[np * 4 + 3] = a; siz[np] = s; np++; };
  const flashEnv = age => age < 0 ? 0 : Math.exp(-age * 2.2) * Math.min(1, age * 20 + 0.2);
  SET.fireworks = (t, list, o = {}) => {
    np = 0; let best = [], hk = 0;
    for (const b of list) {
      const k = K[b.kind || 'peony'], age = t - b.t0, n = b.n ?? k.n, R = b.r ?? 9, sd = b.seed ?? Math.round(b.t0 * 97 + b.p[0] * 13);
      const P0 = b.p, from = b.from || [P0[0], P0[2]];
      // the rocket (1.1 s before the burst): a rising spark with a trail, a slight wobble
      if (age < 0 && age > -1.1) { const u = 1 + age / 1.1, y0 = b.fromY ?? 2;
        for (let j = 0; j < 10; j++) { const uu = Math.max(0, u - j * 0.025), e = 1 - (1 - uu) * (1 - uu);
          put(from[0] + (P0[0] - from[0]) * e + Math.sin(uu * 20 + sd) * 0.15, y0 + (P0[1] - y0) * e, from[1] + (P0[2] - from[1]) * e, W, (1 - j / 10) * 0.9, 0.35 * (1 - j / 14)); } }
      if (age < 0 || age > k.life + 0.4) continue;
      C.setHex(b.col); C2.setHex(b.col2 ?? b.col);
      const fe = flashEnv(age); if (fe > 0.02) best.push([fe, b]);
      if (age < 0.4) { const cf = Math.exp(-age * 9); put(P0[0], P0[1], P0[2], W, cf, R * 0.55 * (0.6 + 0.4 * Math.min(1, age * 12))); put(P0[0], P0[1], P0[2], C.clone().lerp(W, 0.3), cf * 0.6, R * 1.1); }
      for (let i = 0; i < n; i++) {
        // direction: even sphere (fibonacci) with jitter; rings flatten to a tilted circle
        let dx, dy, dz;
        if (b.kind === 'ring') { const a = i / n * 2 * Math.PI, tl = H(sd, 3) * 0.9; dx = Math.cos(a); dy = Math.sin(a) * Math.cos(tl); dz = Math.sin(a) * Math.sin(tl); }
        else { const yy = 1 - 2 * (i + 0.5) / n, rr = Math.sqrt(1 - yy * yy), ph = i * 2.39996 + H(sd, i) * 0.4; dx = Math.cos(ph) * rr; dy = yy; dz = Math.sin(ph) * rr; }
        const sp = R * k.drag * (0.86 + 0.28 * H(i, sd + 1));
        const life = k.life * (0.75 + 0.35 * H(i, sd + 2));
        for (let j = 0; j < 7; j++) {
          const a = age - j * (b.kind === 'willow' ? 0.09 : 0.045); if (a < 0) break;
          const e = (1 - Math.exp(-k.drag * a)) / k.drag, gy = k.g * (a / k.drag - e / k.drag) * 1.6;
          const x = P0[0] + dx * sp * e, y = P0[1] + dy * sp * e - gy, z = P0[2] + dz * sp * e;
          const lf = a / life; if (lf > 1) continue;
          let al = (1 - j / 7) * (lf < 0.55 ? 1 : 1 - (lf - 0.55) / 0.45);
          if (b.kind === 'crackle' && lf > 0.45) al *= H(i * 7 + Math.floor(t * 18), sd) > 0.55 ? 1.6 : 0.1;
          const cc = C.clone().lerp(C2, Math.min(1, lf * 1.4));
          if (a < 0.18) cc.lerp(W, 1 - a / 0.18);
          put(x, y, z, cc, Math.min(1, al), k.sz * (1 - j * 0.08) * (b.kind === 'willow' ? 1.1 : 1));
        }
      }
    }
    for (let i = np; i < Math.min(MAXP, np + 2000); i++) col[i * 4 + 3] = 0;   // clear the tail of the last frame
    g.setDrawRange(0, np); g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.size.needsUpdate = true;
    // halos + the light
    best.sort((a, b) => b[0] - a[0]);
    halos.forEach((s, k) => { const e = best[k]; if (!e) { s.visible = false; return; } const [fe, b] = e; s.visible = true;
      s.position.set(...b.p); s.scale.setScalar((b.r ?? 9) * 3.2); s.material.color.setHex(b.col).multiplyScalar(0.25 + 0.75 * fe); s.material.opacity = 1; });
    const LK = o.lightK ?? 1;
    if (o.light !== false) {
      [[light, best[0]], [light2, best[1]]].forEach(([l, e]) => { if (!e) { l.intensity = 0; return; } const [fe, b] = e;
        l.position.set(b.p[0], b.p[1] - 2, b.p[2]); l.color.setHex(b.col).lerp(W, 0.35); l.intensity = (o.lightI ?? 14000) * fe * LK; });
      if (best[0]) { const fe = best[0][0]; C.setHex(best[0][1].col); E.hemi.color.lerp(C, 0.35 * fe * LK); E.hemi.intensity *= 1 + 0.9 * fe * LK; }
    }
  };
  SET.fwList = (seed, t0, t1, o = {}) => { const out = [], ev = o.every ?? 0.55, A = o.area || [-30, 30, 22, 38, -70, -40];
    const cols = o.cols || [[0xff4060, 0xffb0c0], [0x40c0ff, 0xe0f4ff], [0xffd040, 0xff8020], [0x60ff90, 0xd0ffe0], [0xc070ff, 0xffb0ff], [0xffffff, 0xffd090]];
    const kinds = o.kinds || ['peony', 'peony', 'willow', 'ring', 'crackle'];
    let k = 0; for (let t = t0; t < t1; t += ev * (0.6 + 0.8 * E.hash(seed, k)), k++) {
      const h = j => E.hash(seed + k * 3.7, j), c = cols[Math.floor(h(1) * cols.length)];
      out.push({ t0: t, p: [A[0] + (A[1] - A[0]) * h(2), A[2] + (A[3] - A[2]) * h(3), A[4] + (A[5] - A[4]) * h(4)], col: c[0], col2: c[1],
        kind: kinds[Math.floor(h(5) * kinds.length)], r: (o.r ?? 9) * (0.75 + 0.5 * h(6)), seed: seed * 100 + k }); }
    return out; };
  ST.fxReset = () => { light.intensity = 0; light2.intensity = 0; halos.forEach(s => s.visible = false); g.setDrawRange(0, 0); };
}
